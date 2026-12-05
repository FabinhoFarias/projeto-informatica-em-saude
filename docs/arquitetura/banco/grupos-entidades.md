# Grupos do esboço atual do banco

Este mapa organiza as 81 entidades do modelo lógico por finalidade. Ele serve para entender o escopo antes de gerar o SQL. Uma entidade pode aparecer conceitualmente em mais de um fluxo, mas foi listada uma única vez para que as contagens fechem.

## 1. Contratação e estrutura municipal — 10 entidades

É a raiz do produto multi-plataforma. A plataforma oferece a API, a prefeitura é o contratante e a secretaria define o escopo institucional. Uma prefeitura pode ter várias secretarias.

- `plataforma` — produto consumidor da API e raiz tecnológica do ecossistema.
- `prefeitura` — contratante municipal e raiz do isolamento dos dados.
- `secretaria` — órgão municipal que define o escopo institucional.
- `unidade_organizacional` — departamento ou equipe dentro de uma secretaria.
- `alocacao_usuario` — período em que um usuário está oficialmente alocado em uma secretaria ou unidade.
- `modulo` — capacidade funcional disponível na plataforma.
- `prefeitura_modulo` — módulo habilitado para uma prefeitura.
- `unidade_modulo` — módulo habilitado para uma unidade específica.
- `versao_configuracao_municipal` — versão dos parâmetros configuráveis da prefeitura ou unidade.
- `compartilhamento_autorizado` — permissão controlada entre secretarias.

## 2. Identidade, papéis e permissões — 7 entidades

Representa quem acessa o sistema e o que cada pessoa pode fazer. O vínculo municipal e a concessão de papel são separados da identidade global do usuário.

- `usuario` — identidade global de uma pessoa que acessa o sistema.
- `vinculo_usuario` — vínculo do usuário com uma prefeitura.
- `papel` — função ou perfil de acesso municipal.
- `concessao_papel` — concessão de um papel em determinado escopo.
- `permissao` — ação autorizável na API.
- `papel_permissao` — relação entre papel e permissões.
- `politica_visibilidade` — regra que limita os dados visualizados.

## 3. Geografia, território e imóveis — 9 entidades

Mantém o cadastro municipal de mapas, bairros, setores, quarteirões e imóveis. O imóvel não pertence a um usuário; as atribuições de trabalho são registradas no planejamento.

- `municipio` — referência geográfica oficial, como código IBGE e nome.
- `unidade_territorial` — unidade territorial complementar, como distrito, área ou localidade.
- `bairro` — divisão territorial municipal que agrupa quarteirões.
- `quarteirao` — divisão numerada pertencente a um bairro.
- `versao_unidade_territorial` — versão histórica dos limites territoriais.
- `relacao_unidade_territorial` — relação entre territórios ou versões.
- `imovel` — cadastro estável com referências diretas ao bairro e quarteirão.
- `versao_cadastro_imovel` — versão histórica do endereço e situação.
- `classificacao_territorial_imovel` — associação do imóvel a um território.

## 4. Planejamento e distribuição do trabalho — 5 entidades

Organiza ciclos bimestrais, modalidades, ações e a atribuição de quarteirões ou imóveis aos ACEs e demais equipes.

- `modalidade_versao` — versão de uma modalidade de campo.
- `ciclo` — período operacional, geralmente bimestral.
- `planejamento` — plano de atividades e territórios do ciclo.
- `atribuicao` — distribuição de áreas ou imóveis para um agente.
- `item_planejamento` — ação individual dentro do planejamento.

## 5. Execução das visitas de campo — 6 entidades

Registra a jornada do agente, as visitas, suas tentativas, pendências e sincronização offline. As datas das tentativas ficam na própria ficha da visita.

- `jornada` — expediente ou dia de trabalho do agente.
- `visita` — ficha do imóvel e histórico de tentativas realizadas pelo ACE.
- `pendencia_campo` — retorno necessário por recusa ou ausência.
- `operacao_sync` — controle de sincronização offline.
- `anexo` — foto ou arquivo associado à operação.
- `ocorrencia` — risco ou situação sanitária registrada em campo.

## 6. Depósitos, tratamentos e controle vetorial — 7 entidades

Detalha depósitos observados, ações feitas no imóvel e produtos aplicados, incluindo carga e alvo do tratamento.

- `categoria_deposito_versao` — catálogo versionado de tipos de depósito.
- `observacao_deposito` — quantidade e condição dos depósitos encontrados.
- `acao_controle` — tratamento ou intervenção executada.
- `alvo_controle` — imóvel ou depósito que recebeu a intervenção.
- `produto_versao` — cadastro versionado de larvicida ou insumo.
- `carga_produto` — lote ou carga preparada de produto.
- `aplicacao_produto` — uso do produto em uma ação de campo.

## 7. Coleta e laboratório — 7 entidades

Controla amostras, recipientes, movimentações de custódia e resultados laboratoriais. A unidade que executa a análise pode ser diferente da secretaria que realizou a coleta.

- `amostra` — material coletado para análise.
- `recipiente_coleta` — tubito ou recipiente usado na coleta.
- `amostra_recipiente` — associação entre amostra e recipientes.
- `movimento_amostra` — rastro de custódia e movimentação.
- `resultado_analise` — resultado produzido pelo laboratório.
- `contagem_especime` — contagem de espécimes identificados.
- `fonte_dados` — origem declarada de um dado ou catálogo.

## 8. Consolidação e documentos — 8 entidades

Transforma visitas e resultados em consolidados e documentos rastreáveis, com conferência, envio e indicadores por período.

- `consolidacao` — processo de reunir registros em um período.
- `item_consolidacao` — registro incluído em um consolidado.
- `indicador_consolidado` — métrica calculada dos registros.
- `evento_conferencia` — revisão ou validação dos dados.
- `documento_emitido` — relatório ou documento gerado.
- `envio_documento` — registro do envio de um documento.
- `dataset_versao` — versão de um conjunto de dados.
- `dataset_lote` — lote de dados recebido ou processado.

## 9. Ocorrências, tarefas e tratativas — 6 entidades

Permite registrar risco ambiental, encaminhar para a secretaria responsável e acompanhar prazo, eventos e resolução.

- `tarefa` — atividade atribuída para tratar uma ocorrência.
- `evento_tarefa` — mudança de estado ou evento da tarefa.
- `encaminhamento_ocorrencia` — envio da ocorrência à área responsável.
- `evento_tratativa` — histórico das ações de resolução.
- `decisao_gerencial` — decisão registrada pela gestão.
- `pessoa_fonte` — pessoa identificada na origem de um dado.

## 10. Pessoas e registros de saúde — 3 entidades

Grupo sensível, sujeito a finalidade, minimização e políticas próprias. Deve permanecer separado do cadastro territorial e das fichas operacionais.

- `pessoa` — pessoa cadastrada em contexto sensível.
- `vinculo_residencia` — relação entre pessoa e imóvel.
- `registro_saude` — registro sensível de saúde com finalidade definida.

## 11. Ingestão e mapeamento de fontes — 2 entidades

Recebe arquivos ou dados externos e documenta como seus identificadores foram relacionados ao cadastro municipal.

- `lote_ingestao` — lote de arquivo ou dados importado.
- `mapeamento_externo` — correspondência entre identificadores externos e internos.

## 12. Modelos, previsões e simulações — 8 entidades

É a camada futura de inteligência e apoio à decisão. Ela consome dados consolidados, respeita política de visibilidade e entrega previsões ou cenários sem alterar a ficha original.

- `modelo_versao` — versão de um modelo analítico.
- `execucao_modelo` — execução registrada de um modelo.
- `previsao_territorial` — previsão produzida para uma área.
- `cenario_simulacao` — cenário hipotético para apoiar decisões.
- `publico_autorizado` — público que pode receber uma previsão.
- `agenda_predicao` — agenda de disponibilização de previsões.
- `horario_agenda` — horário programado para uma agenda.
- `destinatario_agenda` — destinatário de uma agenda de previsão.

## 13. Comunicação e entrega de alertas — 3 entidades

Registra a comunicação gerada por uma decisão ou previsão e seus destinatários, mantendo rastreabilidade da entrega.

- `entrega_predicao` — registro da entrega de uma previsão.
- `comunicacao_equipe` — comunicação enviada a uma equipe.
- `destinatario_comunicacao` — pessoa ou unidade que recebeu a comunicação.

## Como usar esta divisão

Para a primeira migration, o núcleo recomendado é composto pelos grupos 1 a 5: contratação, acesso, território, planejamento e visitas. Os grupos 6 e 7 entram quando os fluxos de tratamento e laboratório forem persistidos. Os grupos 8 e 9 apoiam a operação administrativa e os relatórios. Os grupos 10 a 13 devem ser habilitados somente quando houver finalidade, autorização e contratos correspondentes.

O arquivo completo continua em [modelo_completo.puml](modelo_completo.puml). O dicionário é a fonte das entidades e atributos; este documento é apenas uma visão agrupada para planejamento de migrations.
