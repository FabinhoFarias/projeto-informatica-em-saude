# Plano de correção da API mockada

**Revisão:** 07/12/2026. **Base:** 65 requisitos do sistema integrado, 65 requisitos do protótipo, rotas de `app/api/server/app.ts`, segurança em `security.ts`, repositórios em `backend/`, testes em `tests/api.test.ts` e documentação da API. Este documento registra lacunas, não declara implementação.

## Estado verificado

A API Express expõe leituras demonstrativas para imóveis, visitas, usuários, cobertura, laboratório, estoque, planejamento, saneamento, mapas e relatórios. Existem mutações em memória para visitas, ocorrências, anexos, retornos, atribuições, sincronização e resultado laboratorial. `GET /health` é público; as demais rotas `/v1` usam JWT e permissões de perfil. A memória da API é perdida quando o processo reinicia. O código não possui `prisma/schema.prisma` nem adaptador PostgreSQL operacional.

O front consulta parte desses contratos, mas algumas telas mantêm regras ou dados locais. Os documentos `README.md` e `integracao-front-pendencias.md` da API não refletem integralmente os endpoints e fluxos atuais. A API demonstrativa não deve ser confundida com a implementação dos requisitos do sistema integrado.

## P0 — isolamento de dados e autorização por recurso

### 1. Contexto de prefeitura obrigatório

**Problema:** `municipalityId` é incluído no JWT, mas diversas rotas leem diretamente `mockApiData` ou `aceMemoryStore` sem filtrar os registros pelo município autenticado. Como os mocks se concentram em uma prefeitura, um teste simples de navegação não revela o vazamento que surgirá quando outra prefeitura entrar.

**Alteração:** criar um contexto de requisição validado com plataforma, prefeitura, secretaria/unidade, usuário, papel e escopos. Não aceitar `prefeituraId` do corpo ou da query como fonte de autorização. Toda consulta e mutação deve receber o contexto; registros sem prefeitura conhecida devem falhar fechados. A API deve rejeitar tokens sem prefeitura válida.

**Critério de aceite:** duas prefeituras com IDs distintos e dados de mesma forma; cada token só lista, consulta e altera dados da própria prefeitura. IDs conhecidos de outra prefeitura retornam `404` ou `403` conforme contrato, sem revelar conteúdo. Cobertura, relatórios, histórico, mapas, anexos e buscas obedecem à mesma regra.

### 2. Autorização por registro e atribuição

**Problema:** `requirePermission` valida o perfil, mas `GET /v1/visitas/:id`, ocorrências, anexos, retornos e várias mutações precisam conferir o dono e a atribuição do recurso. `POST /v1/visitas` registra o autor do token, porém não valida em todas as camadas que o imóvel pertence à prefeitura, ao setor e ao ACE autorizado naquele ciclo. `POST /v1/atribuicoes` encaminha o corpo ao armazenamento em memória.

**Alteração:** resolver o recurso no escopo da prefeitura antes de agir. Para ACE, conferir atribuição vigente do quarteirão/imóvel e ciclo. Para gestor, limitar ao conjunto de unidades sob sua gestão; consulta ao histórico de outro ACE exige vínculo hierárquico comprovado. Reaplicar a checagem nos recursos filhos: ocorrência, anexo, retorno, amostra e resultado.

**Critério de aceite:** matriz de testes com ADMIN, GESTOR, ACE, LABORATORISTA, DIGITADOR e EPIDEMIOLOGISTA; acesso próprio, acesso de colega da mesma prefeitura sem permissão, de outra unidade e de outra prefeitura. Negar tanto GET quanto POST indevidos.

### 3. Isolamento de cache e token

**Problema:** `app/api/client.ts` conserva um cache de tokens por papel e permite login do renderizador quando não encontra cookie. GETs pequenos usam revalidação de 20 segundos. Dados sensíveis não podem ser compartilhados entre sessões por uma chave de cache que não represente usuário, prefeitura e autorização.

**Alteração:** usar exclusivamente a sessão autenticada para chamadas do usuário; separar cache por prefeitura, unidade, usuário/escopo e filtros, ou desativar cache compartilhado nas rotas sensíveis até haver chave segura e invalidação. Remover o login implícito por papel do fluxo protegido quando a autenticação real for conectada.

**Critério de aceite:** alternar usuários, papéis e prefeituras em requisições consecutivas não expõe resposta armazenada para outro contexto; logout/expiração não reutiliza credencial anterior.

### 4. Validação e auditoria das mutações

**Problema:** o login usa Zod, mas vários POSTs passam `request.body` diretamente a `aceMemoryStore`. Não há auditoria persistente das alterações e a implementação mock pode retornar sucesso sem representar uma gravação durável, como em `POST /v1/amostras/:id/resultado`.

**Alteração:** esquemas de entrada por endpoint; rejeitar campos inesperados/IDs incompatíveis e quantidades negativas; derivar autor e prefeitura do token; registrar ator, prefeitura, recurso, ação, resultado e ID de requisição sem incluir payload sensível no log. Definir idempotência para visita e sincronização.

**Critério de aceite:** payload inválido retorna erro estruturado; tentativa entre prefeituras não altera memória; operação repetida não duplica visita; auditoria registra sucesso e rejeição sem vazar dados clínicos.

## P1 — concluir fluxos da primeira versão

| Requisitos | Lacuna encontrada | Contrato e aceite necessários |
|---|---|---|
| RF-018, RF-019, RF-012 | Leituras de território, atribuições e ciclos existem; publicação e revisão de planejamento são incompletas. | Criar/editar/publicar ciclo, ações e atribuições por quarteirão; ACE vê somente a atribuição vigente. |
| RF-013, RF-020, RF-021, RF-022, RNF-016 | Visita/retorno/sincronização funcionam em memória; falta persistência, validação completa e resolução segura de conflito. | Salvar ficha e tentativas por ciclo, preservar autoria e histórico, reenvio idempotente e resposta de conflito explícita. |
| RF-023 | A fila de amostras é mockada e o POST de resultado apenas espelha o corpo enviado. | Registrar recebimento, responsável, análise, resultado e vínculo com visita/imóvel; histórico consultável. |
| RF-029, RF-025, RF-027, RF-039, RNF-018 | Há relatórios de leitura, mas transcrição manual e reprodutibilidade documental não estão fechadas. | Origem `PAPEL` registrada por API; filtros por ACE/data/semana/ciclo; versão do template, parâmetros e identificador na resposta de impressão. |
| RF-030 | GETs de estoque, movimentação e consumo existem; lançamentos e conferência não fecham saldo. | Entrada, saída e ajuste com produto, unidade, responsável e trilha; saldo derivado e nunca negativo sem regra explícita. |
| RF-037, RF-038, RF-040 | Há leitura demonstrativa de saneamento/ocorrência; falta ciclo completo de tratativa e encaminhamento. | Criar ocorrência, atribuir responsável, prazo, eventos, encerramento e consulta do histórico por escopo. |
| RF-034 | POST de anexo grava metadados mockados, sem arquivo armazenado. | Upload com tipo/tamanho permitidos, armazenamento privado e autorização na leitura. |
| RF-002, RF-001, RF-015 | Geocodificação/ingestão são demonstrativas; processamento no navegador não valida origem nem qualidade no servidor. | Importação validada, relatório de divergências, conferência e registro da origem antes de atualizar território. |
| RF-041, RNF-002, RNF-006, RNF-008, RNF-019, RNF-020 | Há configuração e perfis demonstrativos, sem governança multicliente persistente. | Plataforma/prefeitura/secretaria/unidade no banco, permissões por escopo, compartilhamento aprovado, auditoria e configuração versionada. |

## P2 — contratos, infraestrutura e capacidades futuras

- **Persistência:** implementar schema revisado, migrations e repositórios PostgreSQL/PostGIS. Revisar o DER antes de traduzir entidades em tabelas. Aplicar FKs compostas de prefeitura e RLS; não depender só do filtro na aplicação.
- **Identidade:** provedor real, revogação/renovação de sessão e política para dispositivos pessoais/compartilhados (RNF-017). O login demo com `API_DEMO_MODE=true` é apenas para demonstração.
- **Contrato público:** publicar OpenAPI, DTOs versionados e erros estruturados com `request_id`; definir paginação/cursor, limites de payload e filtros. Testar cada contrato independentemente do front.
- **Operação:** métricas, logs estruturados sem dados pessoais, backup/restore e retenção; medir disponibilidade e tempo de resposta com carga representativa (RNF-003/011/021).
- **Análise futura:** RF-005/006/007/008/009/010/011/016/017/033 e RNF-012/014 precisam de ingestão auditável, modelos validados, versão da previsão e publicação controlada. Os GETs atuais de mapas, priorização e diagnóstico demonstram formato, não esse fluxo.
- **Integrações externas:** prontuário, CNES, SisPNCD e demais fontes exigem acordos, finalidade, autorização e testes de qualidade; não considerar a presença de uma rota mock como integração real.

## Documentos a reconciliar

1. `app/api/docs/README.md`: a execução conjunta e o efeito de `API_DEMO_MODE=true` foram corrigidos; atualizar a lista de endpoints e os exemplos restantes conforme os contratos vigentes.
2. `app/api/docs/integracao-front-pendencias.md`: confrontar cada página com chamadas atuais; há textos antigos sobre paginação, sessão e fluxos de visita.
3. `docs/arquitetura/preview/Denguinhos_03_Consulta_Web_API.puml`: marcar como arquitetura futura. Mostra FastAPI, Redis, BFF de risco e endpoint `/v1/risk`, enquanto a API executável usa Express.
4. `docs/documento_de_requisitos_mock.md`: rever evidências que ainda mencionam `sessionStorage` para fichas, pois a API já recebe visitas em memória. Manter separado do status do sistema integrado.
5. `docs/arquitetura/banco/modelo_completo.puml` é a fonte única do diagrama; o editor HTML lê este arquivo diretamente. O consolidator antigo foi removido após a eliminação dos recortes `DER/`.

## Sequência sugerida para a branch de isolamento

**Primeiro bloqueio implementado:** enquanto todos os mocks pertencem apenas a Lagoa de Itaenga, a API rejeita qualquer token com outra prefeitura antes de executar rotas `/v1`. A autenticação também rejeita tokens sem papel ou prefeitura válidos. O teste cobre leituras de imóveis, visitas e usuários e uma tentativa de atribuição. Isso é uma contenção temporária: ainda faltam dados com `prefeitura_id`, autorização por recurso, segundo tenant de teste e filtros em todas as consultas.

1. Criar mocks de **duas prefeituras** com unidades, usuários, quarteirões, imóveis, visitas e amostras sem IDs sobrepostos acidentais.
2. Introduzir contexto autenticado obrigatório e interfaces de repositório que exigem prefeitura no argumento.
3. Filtrar e autorizar todos os GETs, inclusive agregações, mapas, relatórios e recursos filhos.
4. Validar prefeitura, atribuição e unidade em todos os POSTs; derivar autoria do token.
5. Corrigir cache por identidade e remover autenticação implícita de renderização protegida.
6. Adicionar testes de isolamento por rota, perfil, prefeitura e unidade; conferir também payloads vazios e IDs de outro município.
7. Atualizar a documentação e só então trocar a memória por persistência, mantendo os testes de isolamento como contrato.

**Condição de conclusão da branch:** nenhum endpoint retorna ou altera dados de outra prefeitura; nenhum ACE acessa imóvel de outro agente sem permissão; relatórios e coberturas usam o mesmo contexto; testes automatizados reproduzem essas situações.
