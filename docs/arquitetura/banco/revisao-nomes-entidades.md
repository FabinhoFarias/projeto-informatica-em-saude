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
| `imovel_territorio` | `classificacao_territorial_imovel` | explica que a relação classifica o imóvel dentro do território |
| — | `bairro` | entidade própria para a divisão territorial que agrupa quarteirões |
| — | `quarteirao` | entidade própria para a divisão numerada pertencente a um bairro |

## Nomes mantidos por serem suficientemente específicos

`prefeitura`, `secretaria`, `unidade_organizacional`, `prefeitura_modulo`, `unidade_modulo`, `compartilhamento_autorizado`, `vinculo_usuario`, `concessao_papel`, `papel_permissao`, `versao_unidade_territorial`, `relacao_unidade_territorial`, `versao_cadastro_imovel`, `classificacao_territorial_imovel`, `modalidade_versao`, `item_planejamento`, `pendencia_campo`, `operacao_sync`, `categoria_deposito_versao`, `observacao_deposito`, `acao_controle`, `alvo_controle`, `produto_versao`, `carga_produto`, `aplicacao_produto`, `recipiente_coleta`, `amostra_recipiente`, `movimento_amostra`, `resultado_analise`, `contagem_especime`, `item_consolidacao`, `indicador_consolidado`, `evento_conferencia`, `documento_emitido`, `envio_documento`, `decisao_gerencial`, `encaminhamento_ocorrencia`, `evento_tarefa`, `evento_tratativa`, `pessoa_fonte`, `vinculo_residencia`, `registro_saude`, `dataset_versao`, `dataset_lote`, `modelo_versao`, `execucao_modelo`, `previsao_territorial`, `cenario_simulacao`, `politica_visibilidade`, `publico_autorizado`, `agenda_predicao`, `horario_agenda`, `destinatario_agenda`, `entrega_predicao`, `comunicacao_equipe`, `destinatario_comunicacao`.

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
| `jornada` | dia/expediente do agente | é o agregado temporal das visitas |
| `visita` | atendimento/tentativa em imóvel | a relação com imóvel e jornada define o escopo |
| `amostra` | material coletado | seu fluxo é detalhado pelas entidades de recipiente, custódia e resultado |
| `consolidacao` | agrupamento de dados por período | o nome é complementado por seus itens e indicadores |
| `ocorrencia` | situação ou risco registrado | o encaminhamento e a tratativa especificam sua natureza |
| `tarefa` | atividade de tratamento | eventos e encaminhamentos registram sua execução |
| `anexo` | arquivo associado a um registro | a origem e o tipo do anexo definem sua finalidade |
| `fonte_dados` | origem declarada do dado | serve a vários domínios de ingestão e rastreabilidade |
| `pessoa` | indivíduo em contexto sensível | o uso é restringido por `registro_saude` e políticas de visibilidade |

## Regras para novas entidades

- Evitar nomes genéricos como `dados`, `registro`, `config`, `item` e `evento` sem um complemento do domínio.
- Usar `versao_...` quando a tabela representa uma versão de outro objeto; usar `..._versao` apenas quando esse padrão já estiver consolidado no domínio.
- Usar `..._usuario`, `..._prefeitura`, `..._secretaria` ou `..._imovel` quando o sujeito da relação não for evidente.
- Não colocar o nome do usuário, ACE ou gestor em tabelas distintas quando a diferença for apenas o papel.
- Toda alteração de nome deve atualizar o dicionário, grupos, visões modulares, PUML consolidado, HTML e SVG.

O inventário atual permanece com 80 entidades. A revisão remove ambiguidade nominal sem criar tabelas adicionais.
