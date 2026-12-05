# Revisão dos nomes das entidades

O nome de uma entidade deve permitir inferir sua responsabilidade sem abrir o dicionário. A revisão usa `snake_case`, substantivo no singular, contexto explícito e nomes que descrevem o registro persistido. Abreviações de negócio só são aceitas quando aparecem na documentação oficial e são acompanhadas por uma descrição.

## Correções aplicadas

| Nome anterior | Nome atual | Motivo |
|---|---|---|
| `lotacao` | `alocacao_usuario` | deixa claro que registra a alocação institucional de um usuário em uma secretaria ou unidade |
| `configuracao_versao` | `versao_configuracao_municipal` | identifica que a tabela guarda versões de parâmetros da prefeitura/unidade |
| `territorio` | `unidade_territorial` | explicita que a tabela representa uma unidade espacial municipal |
| `territorio_versao` | `versao_unidade_territorial` | deixa explícito que a versão pertence a uma unidade territorial |
| `vinculo_territorial` | `relacao_unidade_territorial` | descreve que a tabela relaciona unidades territoriais |
| `imovel_versao` | `versao_cadastro_imovel` | identifica que a versão é do cadastro do imóvel |
| `imovel_territorio` | `associacao_imovel_territorio` | descreve diretamente a associação entre imóvel e território |
| `acao_controle` | `registro_acao_controle` | diferencia a ação executada do catálogo de ações disponíveis |
| — | `catalogo_acoes_controle` | define as opções de ações permitidas para uma prefeitura |
| `produto_versao` | `produto_insumo` | elimina versionamento desnecessário e explicita cadastro e estoque do insumo |
| — | `bairro` | entidade própria para a divisão territorial que agrupa quarteirões |
| — | `quarteirao` | entidade própria para a divisão numerada pertencente a um bairro |

## Nomes mantidos por serem suficientemente específicos

`prefeitura`, `secretaria`, `unidade_organizacional`, `prefeitura_modulo`, `unidade_modulo`, `compartilhamento_autorizado`, `vinculo_usuario`, `concessao_papel`, `papel_permissao`, `versao_unidade_territorial`, `relacao_unidade_territorial`, `versao_cadastro_imovel`, `classificacao_territorial_imovel`, `modalidade_versao`, `item_planejamento`, `pendencia_campo`, `categoria_deposito_versao`, `observacao_deposito`, `alvo_controle`, `carga_produto`, `aplicacao_produto`, `recipiente_coleta`, `movimento_amostra`, `resultado_analise`, `decisao_gerencial`, `encaminhamento_ocorrencia`, `evento_tarefa`, `evento_tratativa`, `politica_visibilidade`.

Esses nomes já indicam o objeto, o vínculo ou o evento registrado. A descrição no agrupamento ajuda a leitura, mas não substitui o nome.

## Nomes curtos que exigem contexto, mas não devem ser trocados sem ganho claro

| Entidade | Responsabilidade explícita | Por que o nome foi mantido |
|---|---|---|
| `plataforma` | produto que consome a API | é o termo central do ecossistema |
| `municipio` | referência geográfica oficial | termo legal e utilizado pelo IBGE |
| `usuario` | identidade global | é a nomenclatura comum de autenticação |
| `modulo` | capacidade habilitável | seu escopo é definido pelos vínculos `prefeitura_modulo` e `unidade_modulo` |
| `papel` | perfil de autorização | complementado por `concessao_papel` |
| `permissao` | ação autorizável | complementado por `papel_permissao` |
| `territorio` | unidade territorial municipal | o campo `tipo` diferencia bairro, setor e quarteirão |
| `imovel` | cadastro municipal de imóvel | o domínio da aplicação já usa esse termo oficial |
| `ciclo` | período operacional de trabalho | o dicionário define sua modalidade e vigência |
| `planejamento` | plano de trabalho de um ciclo | suas ações ficam em `item_planejamento` |
| `atribuicao` | distribuição de trabalho | o vínculo com ciclo, território e usuário completa o significado |
| `expediente` | dia de trabalho do agente | é o agregado temporal das visitas |
| `visita` | atendimento/tentativa em imóvel | a relação com imóvel e expediente define o escopo |
| `amostra` | material coletado | seu fluxo é detalhado pelas entidades de recipiente, custódia e resultado |
| relatórios derivados | consulta de registros por período | não exigem entidade persistente; os filtros e o template ficam na requisição |
| `ocorrencia` | situação ou risco registrado | o encaminhamento e a tratativa especificam sua natureza |
| `tarefa` | atividade de tratamento | eventos e encaminhamentos registram sua execução |
| `anexo` | arquivo associado a um registro | a origem e o tipo do anexo definem sua finalidade |

## Regras para novas entidades

- Evitar nomes genéricos como `dados`, `registro`, `config`, `item` e `evento` sem um complemento do domínio.
- Usar `versao_...` quando a tabela representa uma versão de outro objeto; usar `..._versao` apenas quando esse padrão já estiver consolidado no domínio.
- Usar `..._usuario`, `..._prefeitura`, `..._secretaria` ou `..._imovel` quando o sujeito da relação não for evidente.
- Não colocar o nome do usuário, ACE ou gestor em tabelas distintas quando a diferença for apenas o papel.
- Toda alteração de nome deve atualizar o dicionário, grupos, visões modulares, PUML consolidado, HTML e SVG.

O inventário atual permanece com 53 entidades. A camada futura de modelos, datasets, previsões e comunicação foi retirada da primeira entrega. Cidadãos futuros usarão `usuario`/`vinculo_usuario`; chamados podem reutilizar `ocorrencia` e `tarefa`.

## Jornada diária

`expediente` é o agregado de trabalho diário do usuário. Cada visita, coleta, movimentação de amostra ou análise deve guardar `expediente_id`. Assim, uma consulta ao expediente recupera tudo que o profissional realizou naquele dia, independentemente de ser ACE, laboratorista ou digitador. O tipo da atividade fica em `tipo_expediente` e a identidade em `vinculo_usuario_id`.
