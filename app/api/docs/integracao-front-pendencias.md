# Integração do front-end com a API

**Revisado em:** 07/12/2026

**Escopo:** chamadas do App Router e contratos mockados do Express.

Este inventário foi conferido com as páginas em `app/(dashboard)`, as Server Actions e `app/api/services.ts`. “Integrado” aqui significa que a tela consulta ou grava pela API executável. Não significa persistência em banco: os repositórios e fluxos operacionais ainda usam mocks em memória, que são apagados quando o processo reinicia.

## Regra de dependência do front

```text
app/(dashboard)/.../page.tsx ou actions.ts
        ↓
app/api/client.ts e app/api/services.ts
        ↓
API Express /v1/:municipalityId/...
        ↓
caso de uso/repositório mockado
        ↓
componente recebe props e emite eventos
```

As consultas devem ser iniciadas na página/ação correspondente, quando a rota ou operação for solicitada. Componentes de `components/` não devem chamar URLs, fazer `fetch` ou acessar repositórios. Imports de tipos de `lib/` não são consultas nem fonte dos registros; ainda existem alguns imports de tipos nas páginas e precisam ser movidos para contratos compartilhados quando essa limpeza arquitetural for priorizada.

## Estado por rota

| Rota                       | GET executado pelo front                                                                                                                             | Escrita executada pelo front                                              | Estado real no código                                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/painel`                  | cobertura, territórios, ACEs, quarteirões, imóveis, relatório diário, visitas, sincronizações, atribuições, ciclos, retornos e histórico de cada ACE | —                                                                         | Leitura integrada à API mockada. Há agregações/normalizações na página.                                                                                                                          |
| `/visitas`                 | imóveis (`limit=1000`)                                                                                                                               | —                                                                         | Lista integrada; consulta de ciclos/status pode não estar completa.                                                                                                                              |
| `/visitas/[idImovel]`      | estoque e imóvel por ID                                                                                                                              | `POST /visitas` via Server Action                                         | Ficha principal gravada na API em memória. Ocorrência, anexo e retorno têm métodos catalogados, mas esta tela não os chama por `apiServices`.                                                    |
| `/visitas/historico`       | histórico do usuário e ciclos                                                                                                                        | —                                                                         | Consulta integrada; filtro é enviado na query string.                                                                                                                                            |
| `/usuarios`                | usuários e territórios                                                                                                                               | —                                                                         | Leitura integrada; ações de cadastro/edição permanecem locais ou não estão ligadas a mutações da API.                                                                                            |
| `/usuarios/ace/[id]`       | lista de ACEs, histórico do ACE e imóveis atribuídos                                                                                                 | —                                                                         | Leitura integrada.                                                                                                                                                                               |
| `/territorio-conferencia`  | ACEs, territórios, quarteirões, atribuições e imóveis                                                                                                | —                                                                         | Leitura integrada; a troca de atribuição não chama a Server Action/método de criação atualmente catalogado.                                                                                      |
| `/laboratorio`             | amostras                                                                                                                                             | —                                                                         | Fila consultada pela API. A API agora oferece recebimento, início de análise e resultado; a interface ainda não envia essas mutações.                                                            |
| `/estoque`                 | saldo, movimentações e consumo                                                                                                                       | —                                                                         | Consultas integradas. A API agora oferece entrada, saída e ajuste mockados; a interface ainda não envia essas mutações.                                                                          |
| `/planejamento`            | ciclos                                                                                                                                               | —                                                                         | Leitura integrada. A API agora oferece criação, edição, publicação e ações; a interface ainda não envia essas mutações.                                                                          |
| `/digitacao-relatorios`    | fichas de papel, relatórios diário/semanal/ciclo e imóveis                                                                                           | Server Action para filtros semanais, mensais, epidemiológicos e por ciclo | Consolidados agora exibem resultados/metadados da API; o formulário de transcrição ainda não envia o POST de ficha manual. Os templates diários consultam o BFF `/api/relatorios/resumo-diario`. |
| `/mapas`                   | mapas, hotspots, posições de ACE e imóveis                                                                                                           | —                                                                         | Leituras integradas; posições e limites ainda são demonstrativos.                                                                                                                                |
| `/hotspots`                | —                                                                                                                                                    | —                                                                         | Redireciona para `/mapas`.                                                                                                                                                                       |
| `/saneamento`              | saneamento                                                                                                                                           | —                                                                         | Leitura integrada. A API agora oferece abertura e atualização de status/histórico; a interface ainda não envia essas mutações.                                                                   |
| `/priorizacao-territorial` | priorização                                                                                                                                          | —                                                                         | Leitura integrada; decisões permanecem demonstrativas.                                                                                                                                           |
| `/diagnostico`             | diagnóstico                                                                                                                                          | —                                                                         | Leitura integrada; indicadores são mockados.                                                                                                                                                     |
| `/ingestao`                | status de ingestão                                                                                                                                   | —                                                                         | Consulta integrada; processamento/importação continua fora do fluxo de gravação da API.                                                                                                          |
| `/simulacao`               | territórios e cobertura                                                                                                                              | —                                                                         | Leituras integradas; simulação é local/demonstrativa.                                                                                                                                            |
| `/configuracao-municipal`  | configuração e permissões                                                                                                                            | —                                                                         | Leituras integradas; alterações não estão conectadas a mutações.                                                                                                                                 |

## Métodos existentes no catálogo que não são chamados pelas páginas

Os métodos abaixo existem em `app/api/services.ts`, mas a busca de referências no front encontrou apenas suas declarações, sem chamada em página ou Server Action:

| Método do serviço                                      | Endpoint                                               | Próxima ligação esperada                                      |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------- |
| `createAssignment`                                     | `POST /v1/:municipalityId/atribuicoes`                 | salvar a atribuição selecionada na conferência territorial    |
| `visitOccurrences` / `createOccurrence`                | `GET/POST /v1/:municipalityId/visitas/:id/ocorrencias` | carregar e salvar ocorrência vinculada à ficha                |
| `visitAttachments` / `createAttachment`                | `GET/POST /v1/:municipalityId/visitas/:id/anexos`      | listar e enviar metadados/arquivo de anexo                    |
| `createReturn`                                         | `POST /v1/:municipalityId/retornos`                    | registrar retorno, recusa ou imóvel fechado conforme contrato |
| `synchronize` / `synchronizations` / `synchronization` | `POST/GET /v1/:municipalityId/sincronizacao...`        | exibir e atualizar estado de sincronização                    |

Outros GETs disponíveis, como `GET /amostras/:id`, `GET /estoque/consumo`, relatórios e ações de ciclo, podem estar sendo chamados por uma página como leitura inicial; isso não implica que as operações de gravação correspondentes estejam implementadas.

## Contratos do backend disponíveis

As rotas executáveis são declaradas em `app/api/server/app.ts`. Após autenticação, o caminho contém o identificador da prefeitura e o cliente BFF o acrescenta a partir do token. Rotas de login e `/health` não usam esse segmento.

| Grupo                   | Contratos principais                                                   | Situação do armazenamento                                          |
| ----------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| identidade              | login web/mobile, client credentials, `auth/me`, logout                | provedor demonstrativo e estado local em memória                   |
| usuários e configuração | usuários, ACEs, permissões, configuração municipal                     | fixtures mockadas                                                  |
| território              | territórios, quarteirões, imóveis, atribuições e cobertura             | fixtures/repositório mockado; atribuições gravadas em memória      |
| campo                   | visitas, ocorrências, anexos, retornos, histórico e sincronização      | visitas e operações gravadas em memória                            |
| laboratório             | fila e consulta de amostras, resultado                                 | amostras mockadas; resultado atualizado na fixture em memória      |
| estoque                 | saldo, movimentações e consumo derivado das visitas                    | dados demonstrativos; ainda sem ciclo completo de movimentação     |
| planejamento            | ciclos e ações                                                         | fixtures; sem CRUD completo                                        |
| relatórios              | diário, semanal e ciclo                                                | calculados sobre dados mockados, sem geração documental persistida |
| mapas e análise         | mapas, hotspots, ACEs, saneamento, ingestão, priorização e diagnóstico | respostas mockadas/demonstrativas                                  |
| fichas em papel         | listagem de visitas cuja origem é `PAPEL`                              | leitura derivada das visitas em memória                            |

## Pendências reais de integração

1. Ligar os métodos de mutação já catalogados às páginas/Server Actions: atribuições, ocorrências, anexos, retornos e sincronização.
2. Ligar formulários de laboratório, estoque, planejamento, saneamento, digitação e configuração aos contratos de escrita definidos para cada fluxo.
3. Substituir transformações e valores fixos nas páginas por DTOs explícitos fornecidos pela API; eliminar fallbacks que transformem resposta ausente em contagem inventada.
4. Fechar os contratos de filtros e paginação. Algumas consultas passam `limit`, mas a API/repositório deve definir claramente o limite máximo, total e cursor/página.
5. Adicionar persistência e transações ao substituir o armazenamento em memória; isso é uma etapa de banco, não uma lacuna de chamada entre front e API.
6. Mover os tipos de domínio hoje importados de `lib/` para contratos compartilhados da API/aplicação sem levar fixtures para os componentes.

## Como verificar uma tela

1. Encontrar `page.tsx`/`actions.ts` sob `app/(dashboard)`.
2. Confirmar que cada leitura/gravação usa `apiServerFetch` ou `apiServices`.
3. Confirmar que o componente recebe os dados por props e só renderiza/aciona callbacks.
4. Verificar em `app/api/server/app.ts` o método, validação, permissão, escopo municipal e comportamento do repositório.
5. Consultar testes de contrato/autorização. Um status HTTP 200 isolado não prova que o payload tem os dados esperados.

**Conclusão:** as leituras iniciais da maioria das rotas de gestão já atravessam a API demonstrativa. O fluxo de visita possui uma gravação real em memória. Ainda falta ligar várias ações do front, e a persistência de negócio segue inexistente. Não tratar as funções catalogadas nem as fixtures do servidor como integração completa com banco.
