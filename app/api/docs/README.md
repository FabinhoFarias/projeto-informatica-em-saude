# API do VIGIA+

**Status:** primeira versão mockada, executável localmente e preparada para receber persistência real.

> **Estado revisto em 08/12/2026:** consulte também [`integracao-front-pendencias.md`](./integracao-front-pendencias.md), que lista por rota as chamadas efetivamente feitas pelo front, separando leituras e escritas conectadas daquelas que só existem no Express. A existência de um método em `services.ts` ou de uma rota Express não significa que a tela a consuma. Leituras usam fixtures/repositórios mockados; algumas gravações alteram memória do processo e não sobrevivem a reinícios. Erros da API Express usam `error.code`, `error.message` e `error.request_id`; respostas também incluem `X-Request-Id`. O `request_id` ainda não foi padronizado nos handlers BFF do Next.

Este documento descreve o que já está implementado na API, como executar e quais decisões do planejamento anterior foram preservadas. A API é uma porta de acesso independente do front-end: futuramente outros aplicativos (web, celular ou integrações municipais) poderão consumir os mesmos contratos.

## 1. Visão arquitetural

O planejamento registrado em [`docs/arquitetura/frontDDD.md`](../../../docs/arquitetura/frontDDD.md), no modelo de banco e nos diagramas de consulta Web → API previa:

- um front-end separado da camada de dados;
- API versionada em `/v1`;
- autorização por usuário, perfil, prefeitura e unidade;
- uma futura combinação de BFF, serviços de API, PostgreSQL/PostGIS, Redis e workers;
- contratos que permitam substituir mocks por adaptadores reais sem reescrever as telas.

A implementação atual mantém essa direção, com uma API Express/TypeScript mockada e um BFF same-origin no Next.js para autenticação do navegador. Rotas protegidas recebem o município na URL e comparam esse valor com o município do JWT. Os repositórios e casos de uso que consultam imóveis também exigem `municipalityId`. O banco, Prisma, Redis compartilhado, filas e autenticação municipal real ainda não foram conectados.

```text
Navegador ── HTTPS + cookie HttpOnly ──► BFF Next.js (`/api/auth/*`)
                                             │ server-side Bearer JWT
                                             ▼
app/api/server        composição HTTP, middlewares e rotas
              │
              ▼
backend/application   casos de uso
backend/domain        entidades e interfaces (ports)
              │
              ▼
backend/infrastructure repositórios mockados
              │
              └── futuro: Prisma/PostgreSQL/PostGIS, sem alterar os casos de uso
```

### Organização do código

- `app/api/server/app.ts`: cria o Express, registra middlewares, autenticação e rotas.
- `app/api/server/main.ts`: ponto de entrada do servidor HTTP.
- `app/api/server/security.ts`: JWT, perfis, permissões e middlewares de autorização.
- `app/api/server/request-audit.ts`: auditoria estruturada e pseudonimizada.
- `backend/application/ports/identity-provider.ts`: contrato do provedor de identidade.
- `backend/application/ports/login-attempt-store.ts`: contrato para rate limit compartilhado.
- `app/api/server/mock-identity-provider.ts`: adaptador de identidade demo sem banco e cadastro mock de clientes; implementa a porta da aplicação.
- `backend/domain/entities/`: entidades do domínio, atualmente com `Property`.
- `backend/domain/repositories/`: contratos (`PropertyRepository`).
- `backend/application/use-cases/`: casos de uso (`ListPropertiesUseCase` e `GetPropertyUseCase`).
- `backend/infrastructure/repositories/`: implementação mockada dos repositórios.
- `backend/infrastructure/mock-data.ts`: dados fictícios identificáveis pela origem `MOCK`.

A inversão de dependência fica na aplicação: os casos de uso recebem interfaces do domínio; `createApi(repository, identityProvider, loginAttemptStore)` injeta repositório, autenticação e proteção contra tentativas sem mudar os handlers. Quando Prisma, IdP ou armazenamento compartilhado forem adotados, seus adaptadores substituem os mocks na composição.

## 2. Execução local

Instale as dependências e suba a API:

```bash
npm install
npm run api:dev
```

Por padrão, o servidor escuta em `http://localhost:4000`. A porta pode ser alterada com `API_PORT`.

Teste o estado da API:

```bash
curl http://localhost:4000/health
```

`npm run dev` inicia o front-end e a API Express juntos; `npm run api:dev` inicia somente a API.

## 3. Variáveis de ambiente

Nunca versionar arquivos `.env*`. Em desenvolvimento, use um arquivo local:

```dotenv
API_PORT=4000
API_JWT_SECRET=uma-chave-local-com-pelo-menos-32-caracteres
API_ALLOWED_ORIGINS=http://localhost:3000
SENHA_DEMO=vigia-demo-local
API_MOCK_INTEGRATION_CLIENTS_JSON=[]
```

Em produção:

- `API_JWT_SECRET` é obrigatório e deve possuir pelo menos 32 caracteres;
- se o login demo estiver habilitado, `SENHA_DEMO` também precisa estar configurada e ter pelo menos 16 caracteres;
- `API_ALLOWED_ORIGINS` deve conter somente origens reais autorizadas, separadas por vírgula;
- o login mockado fica desabilitado por padrão; `API_DEMO_MODE=true` o habilita temporariamente para demonstração, inclusive no ambiente publicado, e não deve ser usado com dados reais;
- a API exige HTTPS em produção mesmo quando o login demo está habilitado, considerando `x-forwarded-proto` quando executada atrás de proxy;
- `SENHA_DEMO` serve apenas para o ambiente de demonstração e não substitui o provedor de identidade real;
- `API_MOCK_INTEGRATION_CLIENTS_JSON` é uma lista opcional de clientes de integração demonstrativos; segredos reais devem ficar somente no ambiente seguro da API;
- `API_JWT_SECRET` deve ter o mesmo valor no Next.js e no processo da API que verifica o JWT;
- `TRUST_PROXY_HOPS` deve corresponder ao número real de proxies confiáveis à frente da API. Em Vercel, o padrão é um salto; não habilite confiança genérica em cabeçalhos de proxy.

## 4. Autenticação e autorização

`GET /health` é público. O navegador autentica-se pelo BFF `POST /api/auth/login`. O provedor de identidade emite a sessão e o BFF entrega o JWT somente em cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção e com expiração de 30 minutos. O JSON de login contém somente dados públicos de sessão, nunca o token. A rota também valida `Origin` e limita a cinco falhas por IP em uma janela de 15 minutos. Repetir ciclos de falha aumenta o bloqueio progressivamente (15, 30, 60 minutos, até 24 horas); sucesso limpa a contagem daquele IP.

No ambiente demonstrativo, a tela de login permite escolher o perfil inicial. Depois de autenticado, `POST /api/auth/switch-role` troca o perfil sem solicitar a senha novamente: exige o cookie de sessão válido, valida a origem, emite outro token com as permissões do novo perfil e substitui o cookie `HttpOnly`. Em produção, esse fluxo permanece disponível somente enquanto `API_DEMO_MODE=true`; não representa a troca de papel de uma identidade real.

O Express mantém `POST /v1/auth/login` para clientes web de desenvolvimento e testes; também emite o JWT somente em cookie, não no JSON. Em produção, o navegador não deve chamar diretamente esse endpoint nem conhecer `API_BASE_URL`; os dados das páginas passam por chamadas server-side do Next. Endpoints HTTP não são secretos e continuam visíveis para qualquer cliente que os consuma: a proteção é autenticação, autorização, escopo e validação, não ocultação de URL.

```http
POST /v1/auth/login
Content-Type: application/json

{"email":"gestor@demo.local","password":"vigia-demo-local","role":"GESTOR"}
```

Resposta (o JWT está no cabeçalho `Set-Cookie`, não no corpo):

```json
{
  "data": {
    "user": {
      "id": "u-2",
      "email": "gestor@demo.local",
      "role": "GESTOR",
      "municipalityId": "lagoa-de-itaenga"
    },
    "expiresIn": 1800
  }
}
```

As rotas Express protegidas exigem internamente:

```http
Authorization: Bearer <accessToken>
```

O navegador não armazena o token em `localStorage` nem consegue lê-lo via JavaScript. O Next lê o cookie no servidor e encaminha o token à API pelo cabeçalho Bearer. Chamadas sem cookie agora falham; não existe mais autenticação automática por credencial demo no servidor. Respostas autenticadas usam `Cache-Control: private, no-store`, e o cliente server-side usa `cache: no-store` para impedir que respostas por usuário/escopo entrem no Data Cache compartilhado do Next.

O JWT é assinado com HS256, possui emissor e audiência fixos, e carrega `sub`, `email`, `role`, `clientType`, `scopes`, `municipalityId`, `secretariaIds`, `unidadeIds`, `clientId` quando aplicável e `jti`. O token web dura 30 minutos; tokens mobile e de integração duram 15 minutos. A API rejeita token ausente, inválido, expirado, revogado ou com algoritmo/issuer/audience incorretos. A revogação atual usa memória do processo e é demonstrativa; em infraestrutura multi-instância, precisa de armazenamento compartilhado.

### Mobile e integrações de terceiros

Aplicativos móveis não usam cookie do navegador. No mock, autenticam-se em `POST /v1/auth/mobile/login` e recebem um Bearer token curto no JSON, junto com `expires_in`, `scope` e `municipality_id`. O app deve guardar esse token no Keychain (iOS) ou Android Keystore/armazenamento seguro equivalente, nunca em preferências sem proteção ou logs. `POST /v1/{municipalityId}/auth/logout` revoga o token no processo atual. Não há refresh token no mock; depois que expirar, o cliente autentica novamente.

Integrações servidor-servidor usam o fluxo mockado `client_credentials` em `POST /v1/auth/token`:

```json
{
  "grant_type": "client_credentials",
  "client_id": "parceiro-relatorios",
  "client_secret": "SEGREDO_CONFIGURADO_FORA_DO_REPOSITORIO"
}
```

O cadastro vem exclusivamente de `API_MOCK_INTEGRATION_CLIENTS_JSON`, configurado no ambiente da API. Exemplo de estrutura (não copie credenciais reais para Git):

```json
[
  {
    "clientId": "parceiro-relatorios",
    "clientSecret": "<segredo-aleatorio-com-mais-de-24-caracteres>",
    "municipalityId": "lagoa-de-itaenga",
    "secretariaIds": ["li-saude"],
    "unidadeIds": ["li-vigilancia-urbana"],
    "scopes": ["reports:read"]
  }
]
```

O cliente não escolhe prefeitura, secretaria, unidade ou escopos na requisição. A inicialização valida a estrutura organizacional e cada token recebe apenas os escopos cadastrados. A resposta também informa `municipality_id` para o cliente montar o segmento de rota sem decodificar o token. Cada endpoint continua exigindo Bearer, confere `municipalityId` no caminho e executa `requirePermission`; CORS regula navegadores, mas não substitui autorização para apps móveis, scripts ou servidores.

O provedor mock implementa a porta `IdentityProvider` em `backend/application/ports/identity-provider.ts`. Ele permite manter os contratos enquanto a autenticação de produção não é escolhida; a senha compartilhada e a seleção de papel pertencem somente à demonstração.

### Limites do rate limit

O limite de autenticação é de cinco falhas por IP em 15 minutos, com bloqueio progressivo após ciclos repetidos (máximo de 24 horas). A porta `LoginAttemptStore` em `backend/application/ports/login-attempt-store.ts` permite injetar Redis, armazenamento compartilhado ou um limitador de borda. O adaptador presente (`InMemoryLoginAttemptStore`) serve para desenvolvimento, testes e instância local; **não é distribuído nem durável**. Em Vercel/serverless, instâncias e reinicializações podem ter contadores independentes. A proteção compartilhada precisa ser ligada na composição de produção antes de usar autenticação real ou dados reais. Erros do store injetado fazem a autenticação falhar com `503`.

### Auditoria

As requisições autenticadas geram logs JSON com método, rota parametrizada, status, duração, prefeitura, tipo de cliente, ID do cliente de integração e referência pseudonimizada do ator. O middleware não registra IP, token, query string, corpo, e-mail ou senha. Os eventos seguem para o logger do processo; retenção, controle de acesso e envio para armazenamento de auditoria durável precisam ser definidos na hospedagem antes de operação real.

### Perfis e permissões

| Perfil            | Acesso principal                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `ADMIN`           | usuários, território, visitas, laboratório, relatórios, estoque, planejamento, mapas, priorização e diagnóstico |
| `GESTOR`          | gestão territorial, visitas, laboratório, relatórios, estoque, planejamento, mapas, priorização e diagnóstico   |
| `AGENTE_CAMPO`    | leitura territorial, imóveis/visitas, registro de visita e mapas                                                |
| `LABORATORISTA`   | território, fila/amostras, resultados e exportação de relatórios                                                |
| `DIGITADOR`       | território, visitas, digitação e relatórios                                                                     |
| `EPIDEMIOLOGISTA` | território, relatórios, mapas, priorização e diagnóstico                                                        |

O middleware `requirePermission` retorna `403` quando o perfil não possui a permissão. Após validar a permissão, os handlers também validam o escopo do recurso: secretaria e unidade precisam constar no contexto autenticado; gestores só consultam unidades concedidas; ACEs só listam imóveis, quarteirões, visitas e relatórios da própria atribuição. IDs fora do escopo respondem `404` para não revelar sua existência. A mesma regra é aplicada a agregações e recursos filhos, como anexos, ocorrências, retornos e amostras relacionadas a imóveis.

## 5. Proteções HTTP implementadas

Todas as rotas protegidas usam o identificador da prefeitura no caminho:
`/v1/{municipalityId}/...`. Por exemplo,
`GET /v1/lagoa-de-itaenga/configuracao-municipal`. O middleware compara esse
identificador com o `municipalityId` do JWT validado; divergências retornam 404. Portanto, escolher outro ID na URL não concede acesso aos dados de outra
prefeitura. O login (`POST /v1/auth/login`) não tem esse prefixo porque ocorre
antes da autenticação; `/health` é uma verificação técnica global.

Os caminhos na tabela abaixo são apresentados sem o segmento variável para
facilitar a leitura. Em chamadas HTTP, acrescente `/v1/{municipalityId}` antes
do caminho, exceto para login e health. O cliente server-side do Next faz essa
inserção a partir do token autenticado.

- `helmet` para cabeçalhos de segurança;
- CORS com allowlist de `API_ALLOWED_ORIGINS`, sem wildcard;
- limite de requisições de 120 por minuto por origem/IP;
- limite de corpo JSON de 1 MB;
- HTTPS obrigatório em produção;
- respostas de autorização sem expor detalhes internos;
- segredo JWT gerado aleatoriamente quando não está em produção e não foi configurado;
- escopo municipal validado tanto no JWT quanto no segmento `{municipalityId}` da rota.
- escopo de secretaria/unidade carregado no JWT e validado nos recursos e coleções mockadas.

Os escopos secretaria/unidade atuais vêm de fixtures em memória. Antes de produção, ainda são necessários vínculos e concessões persistidos, identidade municipal confiável, RLS e FKs compostas no banco, refresh/revogação de sessão, auditoria, CSRF para BFF com cookie e validação uniforme dos payloads.

## 6. Endpoints disponíveis

O contrato OpenAPI 3.1 está publicado em [`../openapi-v1.json`](../openapi-v1.json). Ele acompanha os métodos e caminhos montados em Express, documenta autenticação, filtros de relatório e DTOs de escrita derivados dos schemas Zod. `tests/openapi-contract.test.mjs` compara as rotas com a especificação e verifica contratos críticos. Os envelopes de sucesso usam `data`; erros incluem `code`, `message` e `request_id`. Os schemas de resposta ainda são deliberadamente amplos para os formatos mockados e devem ser estreitados antes de estabilizar uma API pública versionada.

Todas as respostas, salvo `204`, usam o envelope `{ "data": ... }`. Erros usam `{ "error": "..." }`. Os endpoints abaixo são mockados e retornam dados demonstrativos ou aceitam gravações apenas em memória.

### Autenticação e administração

| Método | Rota                               | Permissão                  | Situação                                  |
| ------ | ---------------------------------- | -------------------------- | ----------------------------------------- |
| `POST` | `/v1/auth/login`                   | pública em desenvolvimento | implementado; login demo                  |
| `POST` | `/v1/auth/mobile/login`            | pública em demonstração    | Bearer curto; sem cookie                  |
| `POST` | `/v1/auth/token`                   | client credentials         | mock; município e escopos da configuração |
| `GET`  | `/v1/{municipalityId}/auth/me`     | token                      | implementado                              |
| `POST` | `/v1/{municipalityId}/auth/logout` | token                      | revoga token no store atual               |
| `GET`  | `/v1/usuarios`                     | `users:read`               | mock                                      |
| `GET`  | `/v1/usuarios/aces`                | `users:read`               | mock                                      |
| `GET`  | `/v1/permissoes`                   | `users:read`               | mock                                      |
| `GET`  | `/v1/configuracao-municipal`       | `territory:read`           | mock                                      |

### Território, atribuições e cobertura

| Método | Rota                        | Permissão        | Situação                                                 |
| ------ | --------------------------- | ---------------- | -------------------------------------------------------- |
| `GET`  | `/v1/territorios`           | `territory:read` | bairros mockados de Lagoa de Itaenga                     |
| `GET`  | `/v1/quarteiroes`           | `territory:read` | 30 quarteirões demonstrativos                            |
| `GET`  | `/v1/atribuicoes`           | `territory:read` | atribuições mockadas, com alterações em memória via POST |
| `GET`  | `/v1/cobertura`             | `reports:read`   | cobertura geral do ciclo                                 |
| `GET`  | `/v1/cobertura/aces`        | `reports:read`   | cobertura por ACE demonstrativa                          |
| `GET`  | `/v1/cobertura/territorios` | `reports:read`   | cobertura por território demonstrativa                   |
| `GET`  | `/v1/imoveis`               | `visits:read`    | filtros `busca`, `quarteirao` e `aceId`                  |
| `GET`  | `/v1/imoveis/:id`           | `visits:read`    | imóvel individual com escopo do ACE                      |

### Operação de campo

| Método | Rota                          | Permissão      | Situação                                                                                                                       |
| ------ | ----------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/v1/visitas`                 | `visits:write` | cria visita em memória; suporta `Idempotency-Key` ou `operationUuid`                                                           |
| `GET`  | `/v1/visitas/:id`             | `visits:read`  | consulta mock                                                                                                                  |
| `GET`  | `/v1/visitas`                 | `visits:read`  | lista visitas com filtros mockados                                                                                             |
| `GET`  | `/v1/visitas/:id/ocorrencias` | `visits:read`  | lista ocorrências em memória                                                                                                   |
| `POST` | `/v1/visitas/:id/ocorrencias` | `visits:write` | cria ocorrência em memória                                                                                                     |
| `GET`  | `/v1/visitas/:id/anexos`      | `visits:read`  | lista metadados de anexos em memória                                                                                           |
| `POST` | `/v1/visitas/:id/anexos`      | `visits:write` | valida nome, extensão, MIME declarado e tamanho (máx. 5 MiB); cria referência privada simulada em memória, sem armazenar bytes |
| `GET`  | `/v1/retornos`                | `visits:read`  | lista retornos mockados                                                                                                        |
| `POST` | `/v1/retornos`                | `visits:write` | grava retorno em memória                                                                                                       |
| `POST` | `/v1/sincronizacao`           | `visits:write` | grava operação mock; repetição idempotente e conflito `409`                                                                    |

### Laboratório, estoque e relatórios

| Método | Rota                           | Permissão          | Situação                                                                                       |
| ------ | ------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------- |
| `GET`  | `/v1/amostras`                 | `laboratory:read`  | fila mockada                                                                                   |
| `GET`  | `/v1/amostras/:id`             | `laboratory:read`  | consulta amostra                                                                               |
| `POST` | `/v1/amostras/:id/recebimento` | `laboratory:write` | registra recebimento em memória                                                                |
| `POST` | `/v1/amostras/:id/analise`     | `laboratory:write` | inicia análise em memória                                                                      |
| `POST` | `/v1/amostras/:id/resultado`   | `laboratory:write` | conclui análise em memória                                                                     |
| `GET`  | `/v1/estoque`                  | `stock:read`       | saldo de larvicidas e tubitos                                                                  |
| `GET`  | `/v1/estoque/movimentacoes`    | `stock:read`       | movimentações demonstrativas                                                                   |
| `POST` | `/v1/estoque/movimentacoes`    | `stock:manage`     | entrada, saída e ajuste mock; rejeita saldo negativo                                           |
| `GET`  | `/v1/estoque/consumo`          | `stock:read`       | consumo derivado das visitas                                                                   |
| `GET`  | `/v1/relatorios/diario`        | `reports:read`     | ficha e totais calculados; filtros `data`, `cicloId`, `aceId`; inclui metadados da geração     |
| `GET`  | `/v1/relatorios/semanal`       | `reports:read`     | totais e agrupamento diário; filtros `semana` ISO, `dataInicio`, `dataFim`, `cicloId`, `aceId` |
| `GET`  | `/v1/relatorios/ciclo`         | `reports:read`     | totais e cobertura derivados do ciclo; filtros `cicloId`, `aceId`                              |

Os relatórios são respostas calculadas sob demanda sobre visitas, imóveis, retornos e amostras do repositório mockado. A API não armazena o documento impresso. Cada resposta identifica horário, UUID de geração, versão do template e parâmetros aplicados. O front pode renderizar/imprimir as linhas retornadas; não deve recalcular indicadores a partir de mocks locais.

### Planejamento, mapas e análise

| Método  | Rota                                   | Permissão             | Situação                                    |
| ------- | -------------------------------------- | --------------------- | ------------------------------------------- |
| `GET`   | `/v1/planejamento/ciclos`              | `planning:read`       | ciclos mockados                             |
| `GET`   | `/v1/planejamento/ciclos/:id/acoes`    | `planning:read`       | ações mockadas                              |
| `POST`  | `/v1/planejamento/ciclos`              | `planning:manage`     | cria ciclo em memória                       |
| `PATCH` | `/v1/planejamento/ciclos/:id`          | `planning:manage`     | edita ciclo não encerrado                   |
| `POST`  | `/v1/planejamento/ciclos/:id/publicar` | `planning:manage`     | publica ciclo mockado                       |
| `POST`  | `/v1/planejamento/ciclos/:id/acoes`    | `planning:manage`     | registra ação no ciclo                      |
| `GET`   | `/v1/mapas`                            | `maps:read`           | referência municipal mockada                |
| `GET`   | `/v1/hotspots`                         | `maps:read`           | contrato mock                               |
| `GET`   | `/v1/ocorrencias`                      | `visits:read`         | ocorrências mock                            |
| `GET`   | `/v1/saneamento`                       | `territory:read`      | ocorrências de saneamento mock              |
| `POST`  | `/v1/saneamento`                       | `territory:manage`    | abre ocorrência ambiental                   |
| `PATCH` | `/v1/saneamento/:id/status`            | `territory:manage`    | atualiza status e histórico                 |
| `POST`  | `/v1/fichas-manuais`                   | `visits:write`        | transcreve ficha em papel e atribui autoria |
| `GET`   | `/v1/ingestao`                         | `territory:manage`    | status da ingestão mock                     |
| `GET`   | `/v1/priorizacao`                      | `prioritization:read` | contrato mock                               |
| `GET`   | `/v1/diagnostico`                      | `diagnosis:read`      | contrato mock                               |

## 7. Filtros e exemplo de consulta

```bash
TOKEN="..."
curl -H "Authorization: Bearer $TOKEN" \
"http://localhost:4000/v1/lagoa-de-itaenga/imoveis?quarteirao=10&busca=Rua%20das%20Palmeiras"
```

Os casos de uso de imóveis validam busca por número, nome de logradouro e número do quarteirão. A resposta contém `data` com os imóveis e metadados do mock. Paginação, cursor, ordenação e filtros avançados ainda devem ser definidos antes da integração com o banco de 996 imóveis.

## 8. Contratos futuros preservados

Os diagramas em `docs/arquitetura/preview/` continuam sendo a referência para a evolução: leituras de risco devem usar snapshots publicados, filtros territoriais devem respeitar tenant/unidade, respostas devem evoluir para DTOs versionados com `request_id`, `ETag` e flags de qualidade, e simulações/exportações devem ser jobs assíncronos com idempotência.

O modelo lógico em `docs/arquitetura/banco/` permanece uma especificação, não uma migration executável. A futura persistência deve preservar `cliente_id`, vigência de atribuições, histórico de visitas, versões documentais, auditoria, identidade offline e relações com laboratório/estoque.

## 9. Lacunas verificadas nesta revisão

- persistência Prisma/PostgreSQL/PostGIS;
- dados reais de prefeitura, CNES, SisPNCD, mapas e imóveis;
- operações não ligadas ao front (entre elas mutações de planejamento, estoque, laboratório e saneamento); veja a matriz por rota;
- schemas Zod para endpoints de escrita que ainda não possuem mutação; os fluxos mockados cobertos já validam login, atribuição, visita, ocorrência, anexo, retorno, sincronização e resultado de amostra;
- propagação de `request_id` e envelope de erro nos handlers BFF do Next;
- paginação/cursor consistente e documentada nos endpoints de coleção;
- rate limit distribuído, revogação compartilhada entre instâncias, MFA e auditoria durável;
- armazenamento privado durável, inspeção dos bytes reais e autorização de download de fotos/anexos; o mock valida apenas os metadados declarados pelo cliente;
- fila, workers e endpoints de jobs para simulações/exportações;
- provedor de identidade real e sessão revogável compartilhada entre instâncias;
- proteção CSRF para todas as futuras mutações via BFF e políticas CSP compatíveis com Google Maps;
- login integrado ao provedor de identidade da prefeitura.

Por isso, esta API está pronta para demonstrar os fluxos e validar contratos, mas ainda não deve ser usada para dados pessoais ou operação de saúde em produção.

## 10. Critério para substituir os mocks

1. Definir e validar o schema Prisma conforme o modelo lógico documentado.
2. Implementar adaptadores de repositório em `backend/infrastructure`.
3. Substituir cada rota mock por um caso de uso validado, sem acessar Prisma diretamente no controller.
4. Persistir e aplicar `municipalityId`, secretaria, unidade, perfil e escopo territorial em todas as consultas; manter RLS no banco como segunda camada.
5. Adicionar validação de entrada, auditoria, testes de autorização e testes de contrato.
6. Publicar OpenAPI e conectar o front por um cliente tipado.
7. Só então habilitar identidade real, uploads, jobs e dados de produção.

Essa sequência preserva o desenho anterior e evita que o protótipo acabe acoplado ao banco ou a um único front-end.

## 11. Fluxo ACE integrado em memória

A versão atual possui um armazenamento em memória atrás da API para validar o fluxo completo sem antecipar o schema Prisma. Foram acrescentados:

- `POST /v1/visitas` e `GET /v1/visitas/:id`;
- `GET /v1/imoveis/:id/visitas`;
- `GET /v1/usuarios/aces/:id/historico`;
- `GET /v1/usuarios/aces/:id/imoveis`;
- `GET/POST /v1/retornos` e `GET /v1/imoveis/:id/retornos`;
- `GET/POST /v1/visitas/:id/ocorrencias`;
- `POST /v1/visitas/:id/anexos`;
- `GET/POST /v1/atribuicoes`;
- `POST /v1/sincronizacao` e `GET /v1/sincronizacao/:operationUuid`;
- relatórios diário, semanal e por ciclo calculados a partir das visitas em memória.
- idempotência em memória para visitas e sincronizações: mesma chave, autor e payload reaproveitam a resposta; conteúdo ou autor divergente responde `409 IDEMPOTENCY_CONFLICT`.

O armazenamento está em `backend/infrastructure/stores/ace-memory-store.ts`. Os dados sobrevivem à navegação enquanto o processo da API estiver ativo, mas são apagados quando o servidor reinicia. A futura implementação Prisma deve substituir esse adaptador mantendo os contratos HTTP e casos de uso.

Para garantir idempotência no cliente, envie uma chave estável em `Idempotency-Key` ou em `operationUuid` no JSON. Não gere uma chave nova ao repetir a mesma operação. O controle atual é local ao processo e se perde após reinício; uma implantação multi-instância precisa de restrição única/transação no banco ou armazenamento compartilhado.
