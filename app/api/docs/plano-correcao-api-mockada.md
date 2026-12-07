# Plano de correção da API mockada

**Revisão:** 07/12/2026. **Base:** requisitos do sistema e do protótipo, rotas de `app/api/server/app.ts`, segurança em `security.ts`, repositórios em `backend/`, testes em `tests/api.test.ts` e documentação da API. Este documento separa o que foi implementado no mock do que ainda falta para produção.

## Estado verificado

A API Express expõe leituras demonstrativas para imóveis, visitas, usuários, cobertura, laboratório, estoque, planejamento, saneamento, mapas e relatórios. Existem mutações em memória para visitas, ocorrências, anexos, retornos, atribuições, sincronização e resultado laboratorial. `GET /health` é público; as demais rotas `/v1` usam JWT e permissões de perfil. A memória da API é perdida quando o processo reinicia. O código não possui `prisma/schema.prisma` nem adaptador PostgreSQL operacional.

O front consulta parte desses contratos, mas algumas telas mantêm regras ou dados locais. Os documentos `README.md` e `integracao-front-pendencias.md` da API não refletem integralmente os endpoints e fluxos atuais. A API demonstrativa não deve ser confundida com a implementação dos requisitos do sistema integrado.

## P0 — isolamento de dados e autorização por recurso

### 1. Contexto municipal obrigatório — implementado nos mocks

**Estado:** rotas protegidas recebem `/v1/:municipalityId`; o valor precisa corresponder ao município assinado no JWT. Repositórios e handlers usam o município autenticado, e IDs de outra prefeitura não retornam os dados do recurso. Lagoa de Itaenga, Recife e um terceiro tenant vazio são exercitados na suíte.

**Limite:** a prova usa armazenamento em memória. Ao migrar para PostgreSQL, as FKs compostas, os filtros obrigatórios dos repositórios e uma política RLS precisam preservar o mesmo contrato.

**Critério validado:** GETs, consultas por ID e mutações não atravessam prefeituras nos cenários cobertos pelos testes.

### 2. Autorização por registro e atribuição

**Estado:** implementado para os recursos mockados. A autenticação inclui no JWT as secretarias e unidades concedidas à identidade. A API valida perfil e escopo em usuários, imóveis, quarteirões, atribuições, visitas, cobertura, relatórios, saneamento, estoque, amostras, mapas de ACEs, sincronização e recursos filhos de visita. Um ACE fica restrito às próprias atribuições e registros; um gestor só alcança unidades incluídas no token. A associação de um imóvel e de seu quarteirão a uma unidade/secretaria está representada nos mocks.

**Comportamento de negação:** recurso fora do escopo responde `404`; perfil sem permissão para a operação responde `403`. A atribuição de quarteirão valida unidade do destino e unidade do ACE. Valores de município, secretaria, unidade e autoria usados para persistir sincronização são derivados do JWT, não aceitos como autoridade do corpo.

**Critério validado:** testes percorrem os seis perfis e verificam acesso a uma unidade rural, bloqueio de imóvel e histórico de ACE urbanos, bloqueio de atribuição entre unidades e isolamento de uma secretaria de Obras em relação aos dados da Saúde.

**Limite:** essa matriz é uma implementação de demonstração em memória. A fonte das concessões ainda precisa vir do cadastro persistente e de uma identidade administrativa confiável; também devem ser adicionadas FKs compostas e RLS na camada PostgreSQL antes de dados reais.

### 3. Isolamento de cache e token — mitigado no BFF atual

**Estado:** `app/api/client.ts` lê o JWT da sessão HttpOnly e não cria login implícito por papel. As chamadas server-side usam `cache: no-store`, portanto não compartilham respostas autenticadas no Data Cache do Next. Não há cache de token por papel. Isso evita misturar respostas entre usuário, prefeitura e escopo, ao custo de consultar a API em cada requisição.

**Critério validado:** chamadas sem cookie não autenticam; o segmento municipal é derivado da identidade assinada; resposta autenticada não entra no cache compartilhado do Next.

**Limite:** otimização de cache por identidade pode ser avaliada depois com chave que inclua usuário, prefeitura, secretaria/unidade, permissões e filtros, mais invalidação. Não se deve reintroduzir cache compartilhado genérico.

### 4. Validação e auditoria das mutações — parcial

**Estado:** login e algumas mutações (por exemplo, atribuição e resultado de amostra) validam com Zod. Visita, ocorrência, anexo, retorno e sincronização ainda precisam de schemas completos e de erros uniformes. `X-Request-Id` e logs JSON existem no middleware de auditoria das requisições autenticadas, mas não há envelope `request_id` uniforme em todo erro nem trilha durável.

**Próxima alteração:** esquemas dedicados por endpoint; rejeitar campos inesperados, IDs incompatíveis e quantidades negativas; derivar autoria e prefeitura do token. Propagar um request ID em toda resposta e erro; registrar ação/resultado sem payload sensível. Definir idempotência para visita e sincronização.

**Critério de aceite:** payload inválido retorna erro estruturado com request ID; tentativa entre prefeituras não altera memória; operação repetida não duplica visita; logs não vazam dados clínicos.

## P1 — concluir fluxos da primeira versão

| Requisitos                                          | Lacuna encontrada                                                                                                         | Contrato e aceite necessários                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-018, RF-019, RF-012                              | Leituras de território, atribuições e ciclos existem; publicação e revisão de planejamento são incompletas.               | Criar/editar/publicar ciclo, ações e atribuições por quarteirão; ACE vê somente a atribuição vigente.                                          |
| RF-013, RF-020, RF-021, RF-022, RNF-016             | Visita/retorno/sincronização funcionam em memória; falta persistência, validação completa e resolução segura de conflito. | Salvar ficha e tentativas por ciclo, preservar autoria e histórico, reenvio idempotente e resposta de conflito explícita.                      |
| RF-023                                              | A fila de amostras é mockada e o POST de resultado apenas espelha o corpo enviado.                                        | Registrar recebimento, responsável, análise, resultado e vínculo com visita/imóvel; histórico consultável.                                     |
| RF-029, RF-025, RF-027, RF-039, RNF-018             | Há relatórios de leitura, mas transcrição manual e reprodutibilidade documental não estão fechadas.                       | Origem `PAPEL` registrada por API; filtros por ACE/data/semana/ciclo; versão do template, parâmetros e identificador na resposta de impressão. |
| RF-030                                              | GETs de estoque, movimentação e consumo existem; lançamentos e conferência não fecham saldo.                              | Entrada, saída e ajuste com produto, unidade, responsável e trilha; saldo derivado e nunca negativo sem regra explícita.                       |
| RF-037, RF-038, RF-040                              | Há leitura demonstrativa de saneamento/ocorrência; falta ciclo completo de tratativa e encaminhamento.                    | Criar ocorrência, atribuir responsável, prazo, eventos, encerramento e consulta do histórico por escopo.                                       |
| RF-034                                              | POST de anexo grava metadados mockados, sem arquivo armazenado.                                                           | Upload com tipo/tamanho permitidos, armazenamento privado e autorização na leitura.                                                            |
| RF-002, RF-001, RF-015                              | Geocodificação/ingestão são demonstrativas; processamento no navegador não valida origem nem qualidade no servidor.       | Importação validada, relatório de divergências, conferência e registro da origem antes de atualizar território.                                |
| RF-041, RNF-002, RNF-006, RNF-008, RNF-019, RNF-020 | Há configuração e perfis demonstrativos, sem governança multicliente persistente.                                         | Plataforma/prefeitura/secretaria/unidade no banco, permissões por escopo, compartilhamento aprovado, auditoria e configuração versionada.      |

## P2 — contratos, infraestrutura e capacidades futuras

- **Persistência:** implementar schema revisado, migrations e repositórios PostgreSQL/PostGIS. Revisar o DER antes de traduzir entidades em tabelas. Aplicar FKs compostas de prefeitura e RLS; não depender só do filtro na aplicação.
- **Identidade:** provedor real, revogação/renovação de sessão e política para dispositivos pessoais/compartilhados (RNF-017). O login demo com `API_DEMO_MODE=true` é apenas para demonstração.
- **Contrato público:** publicar OpenAPI, DTOs versionados e erros estruturados com `request_id`; definir paginação/cursor, limites de payload e filtros. Testar cada contrato independentemente do front.
- **Operação:** métricas, logs estruturados sem dados pessoais, backup/restore e retenção; medir disponibilidade e tempo de resposta com carga representativa (RNF-003/011/021).
- **Análise futura:** RF-005/006/007/008/009/010/011/016/017/033 e RNF-012/014 precisam de ingestão auditável, modelos validados, versão da previsão e publicação controlada. Os GETs atuais de mapas, priorização e diagnóstico demonstram formato, não esse fluxo.
- **Integrações externas:** prontuário, CNES, SisPNCD e demais fontes exigem acordos, finalidade, autorização e testes de qualidade; não considerar a presença de uma rota mock como integração real.

## Documentos a reconciliar

1. `app/api/docs/README.md`: a lista de rotas deve permanecer alinhada com `app/api/server/app.ts`; o inventário front-end contém a matriz de chamadas por tela.
2. `app/api/docs/integracao-front-pendencias.md`: revisado em 07/12/2026 para separar GET/POST efetivamente chamados do catálogo de serviços e da persistência em memória.
3. `docs/arquitetura/preview/Denguinhos_03_Consulta_Web_API.puml`: marcar como arquitetura futura. Mostra FastAPI, Redis, BFF de risco e endpoint `/v1/risk`, enquanto a API executável usa Express.
4. `docs/documento_de_requisitos_mock.md`: rever evidências que ainda mencionam `sessionStorage` para fichas, pois a API já recebe visitas em memória. Manter separado do status do sistema integrado.
5. `docs/arquitetura/banco/modelo_completo.puml` é a fonte única do diagrama; o editor HTML lê este arquivo diretamente. O consolidator antigo foi removido após a eliminação dos recortes `DER/`.

## Próxima etapa: transportar as garantias para persistência

O P0 mockado descrito acima foi concluído e tem testes cobrindo duas
prefeituras, duas unidades, duas secretarias, os seis perfis, consultas por ID,
agregações e escritas representativas. Para produção, ainda é necessário:

1. Persistir secretaria, unidade, vínculo de usuário e concessões de gestor no
   banco revisado.
2. Adicionar FKs compostas que impeçam associar imóvel, visita, usuário e
   atribuição a escopos incompatíveis.
3. Aplicar políticas PostgreSQL RLS como segunda camada de isolamento.
4. Substituir o login de demonstração por identidade confiável e carregar as
   concessões atuais/revogáveis no contexto da requisição.
5. Reexecutar os testes de isolamento sobre os repositórios PostgreSQL, mantendo
   casos negativos e agregações como contratos de regressão.

**Condição para dados reais:** nenhuma consulta ou mutação pode depender apenas
do filtro de um handler; os escopos devem ser impostos pela identidade,
repositórios e banco, com auditoria persistente.
