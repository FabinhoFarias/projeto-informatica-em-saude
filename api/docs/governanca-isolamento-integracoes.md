# Governança, isolamento e integrações futuras da API

## Objetivo

Este documento define os cuidados necessários para evoluir a API como uma caixa-preta segura, multi-institucional e preparada para integrações externas. Ele deve ser consultado antes de criar novas rotas, alterar contratos ou conectar um banco persistente.

## Estado atual

**Revisado em 07/12/2026.** O isolamento municipal, por secretaria e por
unidade foi implementado nos mocks e coberto por testes HTTP. Todo endpoint
protegido está sob `/v1/:municipalityId`; o middleware responde `404` se o
segmento divergir do município do JWT. O JWT contém as secretarias e unidades
concedidas à identidade. Imóveis, territórios, usuários, visitas e os dados
derivados são filtrados pelo contexto. A suíte cobre Lagoa de Itaenga, Recife,
um terceiro tenant vazio, uma conta de gestor limitada a uma unidade e uma
secretaria de Obras sem acesso aos dados da Saúde.

A API possui uma base de autenticação e autorização:

- Express com TypeScript;
- rotas versionadas em `/v1`;
- JWT com assinatura, expiração, emissor e audiência;
- perfis e permissões por rota;
- CORS, Helmet e rate limit;
- contexto autenticado com `municipalityId`, `secretariaIds` e `unidadeIds`;
- porta `IdentityProvider` com adaptador de demonstração sem banco;
- tokens web, mobile e integração com tipo de cliente, escopos, validade e `jti`;
- escopos de integração fixados no cadastro server-side, não no payload do cliente;
- logs estruturados de acesso, com referência pseudonimizada do ator;
- repositórios e casos de uso de imóveis que exigem o município explicitamente;
- rotas protegidas com prefixo municipal validado contra o JWT.

### Sessão do navegador e chamadas API

O navegador autentica pelo BFF Next (`/api/auth/login`): o JWT vai somente em
cookie `HttpOnly`, `SameSite=Lax` e `Secure` em produção. O JSON e o
`localStorage` não recebem o token. A sessão não é criada automaticamente em
renderização server-side: sem cookie, `apiServerFetch` falha fechado. As
respostas da API e as chamadas autenticadas não usam cache compartilhado.
Endpoints não são secretos: chamadas feitas pelo navegador podem ser vistas no
DevTools. O BFF mantém a URL do servidor fora do bundle; as páginas atuais
consultam os domínios no lado servidor do Next.

O login web passa pelo BFF e valida `Origin`. Mobile recebe Bearer curto; cliente
servidor usa `client_credentials`. CORS só regula navegadores. Todos os clientes
precisam autenticar e passar por autorização e escopo em cada chamada.

O limite de cinco falhas por IP em 15 minutos aplica bloqueio progressivo de
15, 30, 60 minutos e assim por diante, até 24 horas, quando ciclos de abuso se
repetem. O evento `identity_rate_limited` é registrado no logger de auditoria.
O limite usa `LoginAttemptStore`. O adaptador presente é em memória e só protege uma instância. A porta aceita um store compartilhado,
mas ele ainda não foi ligado; antes de autenticação real em produção, injetar e
testar Redis ou proteção equivalente na borda. Revogação de JWT também é local
ao processo e requer persistência compartilhada para efeito imediato em várias
instâncias.

Os mocks têm dados apenas para Lagoa de Itaenga e Recife. Essa lista limita os
dados de demonstração, mas não o contrato da API: qualquer prefeitura vinculada
por um provedor de identidade confiável pode usar as mesmas rotas. Se ainda não
houver registros para ela, as consultas retornam coleções vazias. Os escopos de
secretaria e unidade hoje são fixtures de teste e serão substituídos por
vínculos persistentes e concessões administrativas quando o banco e a
identidade de produção forem conectados.

## Riscos identificados

### Identidade municipal de produção ainda não conectada

O login atual é demonstrativo. `MockIdentityProvider` usa senha compartilhada e
papel escolhido no login, portanto não autentica usuários reais. A porta
`IdentityProvider` permite trocar a implementação por OIDC/IdP confiável; esse
provedor deve resolver a prefeitura a partir de vínculo administrativo, nunca
de uma escolha livre do cliente.

### Validação de payload e auditoria persistente pendentes

O usuário e o município das gravações são derivados do JWT; referências a
imóvel, ciclo, ACE, visita e amostra são verificadas no escopo municipal.
Ainda falta padronizar a validação de payload de todos os POSTs e enviar os
eventos de auditoria estruturados para um repositório durável com retenção,
controle de acesso e monitoramento antes de operar com dados reais.

Rotas como `POST /v1/visitas` e `POST /v1/atribuicoes` não devem confiar em `aceId`, `municipalityId`, `autorId`, `status` ou `origem enviados pelo front-end.

### Materializar os escopos no banco antes de dados reais

Os mocks já vinculam usuários, imóveis, territórios e produtos a secretarias e
unidades. Ao migrar, o banco precisa persistir esses vínculos e as concessões
do gestor. As consultas devem manter os filtros compostos e receber também
RLS, FKs compostas e testes com dois municípios, duas secretarias e duas
unidades. Não se deve converter automaticamente os arrays do JWT em acesso
amplo: a sessão precisa ser revogada ou atualizada quando a concessão mudar.

### Revisar cada endpoint novo contra a política central de escopo

O mock usa verificações comuns de recurso e aplica-as nos handlers existentes.
Cada rota nova ainda precisa de teste de permissão e escopo, especialmente para
novas entidades filhas, exportações e agregações. Não retornar dados só porque
o usuário tem a permissão nominal do domínio.

## Modelo obrigatório de contexto

Após autenticar o token, cada requisição deve possuir um contexto:

```ts
type RequestContext = {
  userId: string;
  role: ApiRole;
  municipalityId: string;
  secretariaIds: string[];
  unidadeIds: string[];
  permissions: ApiPermission[];
};
```

Todos os casos de uso e repositórios devem receber esse contexto. Nenhuma consulta de domínio deve ser executada sem escopo.

## Escopo obrigatório dos repositórios

Evitar:

```ts
repository.list();
```

Preferir:

```ts
repository.list({
  municipalityId: context.municipalityId,
  secretariaIds: context.secretariaIds,
  unidadeIds: context.unidadeIds,
});
```

O filtro deve ocorrer no caso de uso ou repositório, nunca somente no front-end.

## Campos de isolamento

As entidades persistentes devem possuir, conforme o domínio:

```text
municipalityId
organizationId
secretariaId
unidadeId
territorioId
createdBy
updatedBy
```

Visitas, amostras, relatórios, ocorrências, estoque e atribuições devem carregar o município e a organização responsáveis.

## Regras por operação

### Visitas

- O ACE é obtido do token autenticado.
- `aceId` enviado pelo cliente deve ser ignorado ou rejeitado.
- Gestor só pode registrar em nome de outro ACE com permissão explícita.
- O imóvel, ciclo e território devem pertencer ao mesmo município.

### Atribuições

Validar:

- quarteirão pertencente ao município;
- ACE pertencente à organização;
- ciclo válido e ativo;
- gestor autorizado para aquela unidade;
- ausência de conflito de atribuição.

### Relatórios

Aplicar sempre:

```ts
reportsService.generate({
  municipalityId: context.municipalityId,
  unidadeId: context.unidadeId,
  aceId: context.role === "AGENTE_CAMPO" ? context.userId : requestedAceId,
});
```

### Organizações parceiras

Credenciais de integração devem estar associadas a:

```text
organizationId
applicationId
allowedMunicipalities
scopes
```

Uma organização parceira não deve acessar diretamente o banco.

## Escopos e permissões

Exemplos de escopos:

```text
territory:read
properties:read
visits:read
visits:write
reports:read
laboratory:read
laboratory:write
maps:read
```

A autorização deve combinar permissão com escopo de recurso. Ter `visits:read` não significa poder ler visitas de todos os municípios.

## Validação de entrada

Toda rota de escrita deve validar o payload com Zod ou biblioteca equivalente:

```ts
const visitSchema = z.object({
  imovelId: z.string(),
  cicloId: z.string(),
  formulario: formularioSchema,
});
```

Campos derivados do contexto do servidor não devem ser aceitos do cliente.

## Auditoria

Criar uma tabela ou serviço de auditoria:

```text
audit_log
- id
- user_id
- organization_id
- municipality_id
- method
- route
- resource_type
- resource_id
- action
- status_code
- ip
- user_agent
- created_at
```

Registrar leituras sensíveis, alterações, exclusões, exportações e falhas de autorização.

## Integrações externas

Antes de liberar parceiros:

1. publicar OpenAPI;
2. criar sandbox com dados fictícios;
3. emitir credenciais por aplicação;
4. usar OAuth2/OIDC ou client credentials;
5. aplicar scopes e limites de uso;
6. criar webhooks com assinatura;
7. definir política de compatibilidade e depreciação;
8. disponibilizar SDKs e exemplos;
9. homologar segurança e LGPD;
10. monitorar uso e incidentes.

## Ordem recomendada de implementação

1. Formalizar um `RequestContext` compartilhado após autenticação; hoje o
   contexto mockado já inclui município, papel, secretarias e unidades; falta
   mover sua resolução para a identidade e os vínculos persistentes.
2. **Concluído para imóveis:** repositório e casos de uso exigem
   `municipalityId`; os demais domínios também filtram pelo município do JWT.
3. **Concluído na API mockada:** todas as rotas protegidas exigem o prefixo
   municipal, conferido contra o JWT, e as leituras GET são testadas por tenant.
4. **Concluído na API mockada:** escritas usam o tenant autenticado e validam
   referências municipais nos domínios cobertos.
5. **Concluído na API mockada:** IDs sensíveis de visita usam o usuário
   autenticado ou são verificados dentro do município.
6. Implementar auditoria persistente.
7. **Concluído para a API mockada:** testes negativos cobrem mismatch no
   caminho, referências cruzadas, tenant sem dados, matriz dos seis perfis e
   limites por secretaria/unidade.
8. Publicar OpenAPI e sandbox.
9. Integrar banco persistente e RLS sem alterar os contratos públicos.

## Testes obrigatórios

Cada novo domínio deve testar:

- usuário sem token recebe `401`;
- usuário sem permissão recebe `403`;
- usuário de outro município não encontra o recurso;
- ACE não acessa imóvel de outro ACE;
- gestor não acessa unidade fora das concessões;
- secretaria não acessa recursos de outra secretaria;
- parceiro não acessa município não autorizado;
- payload com `municipalityId` falso é rejeitado;
- relatório respeita o escopo do usuário;
- credencial revogada não funciona.

## Classificação atual

| Área                                     | Situação               |
| ---------------------------------------- | ---------------------- |
| JWT                                      | Implementado           |
| Perfis                                   | Implementado           |
| Permissões                               | Implementado           |
| Isolamento por município na API mockada  | Implementado e testado |
| Isolamento por secretaria na API mockada | Implementado e testado |
| Isolamento por unidade na API mockada    | Implementado e testado |
| Isolamento de visitas na API mockada     | Implementado e testado |
| Isolamento de relatórios na API mockada  | Implementado e testado |
| Auditoria persistente                    | Pendente               |
| Persistência e RLS multi-tenant          | Pendente               |
| OpenAPI público                          | Pendente               |

## Próxima etapa para produção

O P0 da API mockada está implementado. Antes de usar dados reais, substituir a
resolução de escopos de demonstração por vínculos persistidos, aplicar FKs
compostas e RLS no PostgreSQL, guardar concessões revogáveis e adicionar testes
com dados persistidos de duas prefeituras, secretarias e unidades. O mock não
substitui essa etapa.

## Regra de governança

Nenhuma nova rota deve ser considerada pronta sem autenticação, autorização, filtro de município, validação de entrada, auditoria adequada e testes de isolamento.
