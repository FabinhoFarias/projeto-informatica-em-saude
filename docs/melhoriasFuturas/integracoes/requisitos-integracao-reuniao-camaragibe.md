# Necessidades de integração identificadas na reunião com Camaragibe

**Status:** levantamento inicial, sujeito à validação técnica e institucional.  
**Fonte:** transcrição da reunião com representantes da gestão, vigilância e atenção primária, fornecida pela equipe do projeto; áudio relacionado em [`docs/entrevistas/reuniaoCamaragibe.m4a`](../../entrevistas/reuniaoCamaragibe.m4a). A transcrição aparenta ter sido gerada automaticamente e contém palavras e nomes de sistemas corrompidos.  
**Escopo:** registrar necessidades de interoperabilidade e propostas mencionadas, sem afirmar que os sistemas citados já oferecem API ou que a integração foi autorizada.

## 1. Necessidade central

Os participantes descreveram informações operacionais e epidemiológicas distribuídas entre sistemas, planilhas, formulários em papel e setores diferentes. A necessidade principal é relacionar dados de território, imóveis, visitas, vigilância ambiental, laboratório e atenção primária para reduzir consolidação manual, retrabalho e atraso entre identificar um problema e decidir uma resposta.

O VIGIA+ deve funcionar como uma camada de coordenação e consulta. Cada sistema de origem continua responsável pelo seu registro oficial, salvo acordo institucional e técnico que estabeleça outra coisa.

## 2. Integrações e intercâmbios a investigar

| Prioridade de descoberta | Fonte ou domínio                                        | Necessidade relatada                                                                                                                                                                                      | Possível primeira forma                                                                                                          | Confirmação necessária                                                                                                               |
| ------------------------ | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Alta                     | PEC / e-SUS APS                                         | Relacionar informações territoriais e assistenciais para compreender agravos acompanhados pela atenção primária e apoiar prevenção. A reunião menciona comparar registros do PEC com dados da vigilância. | Importação autorizada de extrato agregado ou estruturado, inicialmente para leitura e reconciliação.                             | Nome e versão do sistema, disponibilidade de exportação/API, responsável municipal, campos, periodicidade, finalidade e base legal.  |
| Alta                     | SINAN                                                   | Comparar notificações e acompanhamentos com registros da rede e apoiar indicadores. A reunião discute discrepâncias entre contagens e a possibilidade de facilitar o preenchimento/exportação.            | Relatório ou arquivo oficial validado; estudar importação e geração de arquivo compatível somente após confirmar formato aceito. | Agravo, sistema/versão, dicionário de dados, fluxo de envio, regras de validação e autorização da vigilância epidemiológica.         |
| Alta                     | Sistemas da vigilância ambiental e controle de endemias | Reduzir extração difícil de dados brutos e consolidações manuais; associar ciclos, índices, visitas, depósitos e pontos estratégicos ao território.                                                       | Importação de arquivo de relatório ou rotina documentada de carga, com mapeamento de códigos.                                    | Identificar os sistemas citados na gravação, formatos disponíveis, periodicidade, titularidade e procedimento oficial de exportação. |
| Alta                     | Cadastro territorial municipal                          | Usar bairros, setores, quarteirões, imóveis e referências que correspondam à organização adotada localmente, incluindo pontos estratégicos e áreas com características rurais.                            | Carga inicial de cadastro municipal; atualização versionada por arquivo aprovado pelo município.                                 | Fonte oficial, chaves, limites, atualização, regras para imóveis sazonais/fechados e responsáveis pela correção.                     |
| Média                    | Laboratório entomológico                                | Relacionar amostras e resultados aos locais e períodos de coleta para contextualizar a vigilância ambiental.                                                                                              | Importar resultado estruturado vinculado a amostra, data e território; começar com exportação controlada.                        | Identificador da amostra, catálogo de resultados, laboratório responsável, fluxo de custódia e granularidade geográfica permitida.   |
| Média                    | Vigilância sanitária e processos hoje em papel          | Localizar inspeções, processos e estabelecimentos que não aparecem em um sistema consultável.                                                                                                             | Formulário digital ou importação de planilha autorizada, com identificação de origem e situação documental.                      | Escopo de inspeção, unidade responsável, documentos existentes, acesso, retenção e necessidade de anexos.                            |
| Média                    | Outros agravos e setores de vigilância                  | A equipe demonstrou interesse em ampliar a solução para além das arboviroses, incluindo agravos acompanhados por APS e outras vigilâncias.                                                                | Descoberta por agravo e módulo separado; nenhum modelo único de ficha deve ser presumido.                                        | Priorizar agravo, processo assistencial/preventivo, fonte oficial, protocolo, responsável e critérios de notificação.                |

## 3. Reconciliação entre sistemas: requisito prioritário

A reunião usou como exemplo uma diferença entre contagens de notificações e registros em PEC para tuberculose. O exemplo serve para revelar um problema de reconciliação, mas **não é uma medição validada do município**. A diferença pode decorrer de períodos, definições de caso, investigação versus confirmação, campos, profissionais ou fluxos distintos; não se deve concluir que um sistema está errado sem análise.

Uma integração futura deve permitir:

- comparar totais por agravo, período, território e unidade sem misturar suspeitos, investigados e confirmados;
- exibir a origem, a data de extração e a regra usada em cada indicador;
- localizar divergências para conferência por pessoas autorizadas;
- registrar correspondências e casos sem correspondência sem sobrescrever o dado de origem;
- preservar histórico de correções e impedir duplicidade na importação;
- começar por dados agregados sempre que a finalidade puder ser atendida sem identificação individual.

Quando a análise exigir vinculação individual, isso deve ser tratado como etapa de alto risco, com finalidade formal, minimização, controle de acesso, auditoria, avaliação de privacidade e autorização dos responsáveis pelos sistemas e pelo tratamento dos dados.

## 4. Relatórios e arquivos oficiais

Foi discutido reunir dados para gerar resumos diários, semanais, mensais ou por ciclo, além de reduzir trabalho de digitação e apoiar o envio à Secretaria de Saúde. Também foi mencionada a possibilidade de produzir um arquivo para facilitar o registro no SINAN.

Requisitos a validar:

1. definir quais relatórios são oficiais e quais são apenas gerenciais;
2. manter filtros, fórmulas, período, versão do leiaute e origem rastreáveis;
3. gerar prévia para conferência humana antes de imprimir ou exportar;
4. usar somente leiautes e arquivos reconhecidos oficialmente pelo sistema de destino;
5. evitar automação que grave diretamente no banco local de PEC/SINAN sem interface oficial, autorização e validação de segurança;
6. não tratar PDF impresso como substituto de protocolo oficial de envio.

## 5. Território, pontos estratégicos e mapas

Os participantes pediram aderência ao recorte territorial usado pela própria gestão e citaram bairros/distritos, setores, quarteirões, áreas de cobertura e pontos estratégicos. A reunião também relacionou mapas a visitas, focos e outras ocorrências ambientais.

Para uma integração territorial:

- priorizar cadastro e limites reconhecidos pela prefeitura;
- guardar códigos de origem e correspondências com os códigos internos;
- manter versões e datas de validade dos territórios;
- associar visitas e amostras ao local sem inferir que ausência de registro significa ausência de risco;
- distinguir dado não coletado, dado indisponível e valor zero;
- exibir mapas de calor somente quando fonte, período, cobertura e limitações estiverem claros.

## 6. Sequência técnica recomendada

### Etapa A — Descoberta e autorização

- nomear os responsáveis municipais por APS, epidemiologia, vigilância ambiental, laboratório, vigilância sanitária e TI;
- identificar sistemas, versões, bancos/arquivos, exportações disponíveis e proprietários dos dados;
- documentar finalidade, classificação dos dados, base legal, usuários autorizados e retenção;
- obter dicionários, formulários e exemplos anonimizados ou sintéticos.

### Etapa B — Intercâmbio de baixo risco

- importar cadastro territorial e arquivos agregados aprovados;
- criar validação de esquema, proveniência e relatório de erros;
- entregar consultas e relatórios com filtros rastreáveis;
- validar os resultados com as equipes que produzem e utilizam os registros.

### Etapa C — Reconciliação assistida

- comparar contagens com regras de período e definição explícitas;
- encaminhar divergências para revisão humana;
- preservar a fonte original e as decisões de conciliação.

### Etapa D — Integrações transacionais, se autorizadas

- somente após confirmar interfaces oficiais, autenticação, autorização, ambiente de testes, auditoria e plano de contingência;
- começar com um fluxo restrito e reversível;
- nunca depender de scraping de telas ou escrita direta em banco de terceiros como solução presumida.

## 7. Critérios de aceite para cada integração

Uma integração não deve ser considerada pronta até que haja:

- fonte, versão e responsável identificados;
- contrato de dados e mapeamento documentados;
- autorização e escopo municipal confirmados;
- autenticação, autorização, logs e tratamento de falhas definidos;
- validação de duplicidade, atualização, dados ausentes e referências territoriais;
- testes com dados sintéticos ou anonimizados e reconciliação de totais;
- indicação visível de origem e atualização no produto;
- plano para indisponibilidade, correção e retirada da integração.

## 8. Limites da evidência

Esta transcrição registra conversas e ideias, não uma especificação técnica aprovada nem autorização de acesso a sistemas. A fala sobre arquivos, bancos locais e formatos de exportação exige confirmação com as equipes responsáveis. Nenhum endpoint, API, acesso a banco ou compartilhamento de dados pessoais deve ser presumido a partir desta reunião.

## 9. Pesquisa técnica: caminhos reais e limitações

A pesquisa abaixo prioriza documentação oficial consultada em 11/12/2026. Ela orienta a descoberta; não substitui autorização municipal, contrato de dados, avaliação jurídica ou confirmação da versão instalada.

### 9.1 e-SUS APS / PEC

O Ministério da Saúde publica um modelo de integração do e-SUS APS baseado em Apache Thrift e XML. A documentação atual descreve principalmente o envio de registros de sistemas próprios/terceiros para o e-SUS APS/PEC. O FAQ oficial afirma que a transmissão documentada é de mão única, do sistema próprio para o PEC, e não do PEC para o sistema terceiro. Portanto, essa documentação **não comprova uma API geral de leitura do PEC pelo Vigia**.

**Como avançar:**

1. identificar a versão do PEC e a topologia local (instalação por UBS, centralizador municipal ou outro arranjo);
2. solicitar ao administrador municipal e ao suporte oficial a interface de exportação/consulta autorizada para a versão em uso;
3. confirmar se o objetivo é envio de registros do Vigia ao PEC, leitura de indicadores do PEC ou apenas comparação de totais — são projetos distintos;
4. iniciar por relatório ou agregado autorizado, sem ler diretamente o banco local;
5. se for integração transacional, seguir o contrato técnico oficial compatível com a versão e testar em homologação.

Fontes oficiais: [Portal e-SUS APS — integração](https://sisaps.saude.gov.br/esus/), [Manual de Exportação e-SUS AB v2.0](https://sisaps.saude.gov.br/esus/upload/docs/ManualExportacao_e-SUS-AB-v2.0.pdf), [Manual do PEC — integração com sistemas próprios](https://sisaps.saude.gov.br/sistemas/esusaps/docs/manual/PEC/PEC_02_adm_conf/).

### 9.2 SINAN e e-SUS Sinan são fluxos que não devem ser confundidos

O Ministério da Saúde informa que o SINAN NET possui geração de arquivo de transferência e descreve arquivos/lotes para fluxo entre níveis de gestão. Em paralelo, o portal de dados abertos disponibiliza microdados anonimizados, com menor nível de desagregação municipal; esses dados são úteis para contexto e análises agregadas, mas não servem para localizar uma pessoa nem para conciliar registros individuais PEC–SINAN.

O e-SUS Sinan possui manual próprio que descreve exportação CSV por notificação ou por agravo. Isso não deve ser confundido com o PEC do e-SUS APS: são aplicações e finalidades diferentes. A reunião não confirmou qual versão/fluxo é usado localmente nem autorizou extração de qualquer base identificável.

**Como avançar:**

1. confirmar com a Vigilância Epidemiológica se o município usa SINAN NET, SINAN Online, e-SUS Sinan ou combinação por agravo;
2. confirmar se a necessidade é consultar indicador, importar arquivo de transferência, apoiar digitação ou efetuar envio oficial;
3. para análise exploratória, usar primeiro microdados públicos anonimizados e observar o limite municipal e as notas de atualização;
4. para dado municipal identificável, usar apenas exportação/transferência autorizada pelos responsáveis, seguindo dicionário, regras de lote e validação oficial;
5. não inserir ou alterar diretamente banco local do SINAN. Um gerador de arquivo só deve ser construído após validar o leiaute aceito, versão, protocolo de importação e testes com a equipe responsável.

Fontes oficiais: [SINAN — Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/svsa/sistemas-de-informacao/sinan), [microdados e dados abertos de agravos](https://www.gov.br/saude/pt-br/acesso-a-informacao/sic/dados-em-transparencia-ativa/svsa/agravos-de-notificacoes), [dataset público SINAN/Dengue](https://dadosabertos.saude.gov.br/dataset/arboviroses-dengue), [manual e-SUS Sinan — exportação CSV, p. 66 do PDF / p. 65 impressa](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/e-sus-sinan-manual-de-instrucoes/%40%40download/file#page=66), [Manual SINAN — transferência e lotes](https://bvsms.saude.gov.br/bvs/publicacoes/sistema_informacao_agravos_notificacao_sinan.pdf#page=28).

### 9.3 RNDS: canal padronizado, credenciado e limitado aos modelos publicados

A RNDS oferece serviços RESTful baseados em FHIR R4 e exige credenciamento. O processo oficial separa homologação de produção, exige autenticação por certificado ICP-Brasil e evidências de conformidade. A existência da RNDS não significa acesso irrestrito ao conteúdo do PEC/SINAN, nem que qualquer dado operacional de ACE tenha um perfil FHIR pronto.

**Como avançar:**

1. consultar os guias/perfis FHIR vigentes e verificar se o caso de uso e recurso desejado estão cobertos;
2. definir qual estabelecimento de saúde/CNES será o solicitante e quem será o integrador;
3. solicitar credenciamento no Portal de Serviços DATASUS;
4. construir um conector isolado da interface web, validando o perfil localmente e em homologação;
5. guardar evidências, controlar certificados/segredos e solicitar produção somente após aprovação;
6. manter o Vigia funcional sem depender da RNDS, com estados de integração, fila de falhas e reconciliação.

Fontes oficiais: [Guia de Implementação RNDS](https://fhir.saude.gov.br/pt-BR/index.html), [guia de integração](https://fhir.saude.gov.br/pt-BR/integracao.html), [credenciamento](https://fhir.saude.gov.br/pt-BR/credenciamento.html), [FAQ de acesso RNDS do DATASUS](https://webatendimento.saude.gov.br/faq/rnds).

### 9.4 Fontes legadas da Vigilância Ambiental e processos em papel

A transcrição identifica sistemas antigos, extração manual de relatórios e processos sanitários mantidos em papel, mas a qualidade do reconhecimento de fala não permite identificar com segurança o nome de alguns produtos. Não tentar adivinhar siglas. Fazer inventário presencial com TI e setor usuário, coletando apenas nome, versão, formato de saída, campos, frequência, responsável e autorização.

Para cada fonte, priorizar em ordem: exportação oficial; relatório estruturado; arquivo CSV/XLSX assinado/validado; captura controlada de dados com conferência humana. RPA, leitura de banco local, scraping de tela ou acesso por credencial compartilhada não devem ser presumidos como autorizados e ficam fora da primeira etapa.

Para inspeções hoje em papel, cadastrar o fluxo digital e permitir digitação assistida, identificando claramente `origem = papel`, digitador, data da transcrição e referência ao documento físico. Não declarar que a interface substitui original ou prazo de guarda; isso depende de validação jurídica/arquivística municipal.

### 9.5 Laboratório entomológico e saneamento

O fluxo da reunião associa coleta de campo, tubitos/amostras, resultado laboratorial, focos, imóveis e condições ambientais. A primeira integração pode ser interna ao Vigia: amostra recebe identificador único, visita/território de origem, horário de coleta, responsável, cadeia de recebimento e resultado com método/catálogo. Isso reduz planilhas sem depender de integração externa.

Para dados de abastecimento, lixo, temperatura, saneamento ou ocorrências, registrar fonte, escala, período, frequência e cobertura. Não misturar observação de campo, dado administrativo e medição laboratorial numa única variável “risco”. Cada indicador precisa manter unidade e proveniência próprias.

## 10. Desenho técnico recomendado

### 10.1 Arquitetura de conectores por fonte

Adotar adaptadores de integração independentes do domínio e da UI:

```text
PEC / SINAN / planilhas / laboratório
        ↓ conectores autorizados e versionados
validação de esquema + normalização + quarentena de erros
        ↓
modelo interno canônico + proveniência + eventos de importação
        ↓
casos de uso / API municipal com autorização e auditoria
        ↓
front web, aplicativo ACE e integrações externas autorizadas
```

O domínio interno não deve depender do formato de um arquivo municipal ou de um fornecedor. Cada adaptador converte os dados externos em DTOs internos versionados; a camada de interface recebe contratos estáveis da API. Separar conectores por fonte permite trocar arquivo por API ou por Prisma sem reescrever telas e regras de negócio.

### 10.2 Modelo mínimo de proveniência

Para cada registro importado, reter somente metadados necessários à auditoria: prefeitura; sistema e versão de origem; código externo; data/hora da extração ou transmissão; competência/período; versão do mapeamento; identificador idempotente do lote; resultado da validação; usuário/serviço que iniciou a importação. Preservar o valor original ou referência de origem quando necessário para revisar transformação, sem criar cópia excessiva de dado sensível.

### 10.3 Reconciliação e deduplicação

- comparar agregados por mesma definição, território, competência e data de extração;
- separar eventos (visita, notificação, acompanhamento, investigação, confirmação) em vez de fundi-los como “caso”;
- usar chaves externas apenas no escopo da prefeitura e do sistema de origem;
- não fazer pareamento probabilístico de pessoas no piloto;
- se vínculo individual for indispensável, conduzir estudo próprio de finalidade, base legal, qualidade, risco de falso pareamento, acesso restrito e avaliação de impacto, com aprovação do controlador;
- manter divergências numa fila de revisão e registrar quem decidiu e por quê.

### 10.4 Contrato e fluxo de importação na API

A integração deve ser executada no backend/API; o navegador não deve receber credenciais do PEC, SINAN, RNDS ou arquivos com dados pessoais além do necessário para a tarefa autorizada. Mesmo quando a primeira fonte for uma planilha, tratá-la como uma integração formal, com contrato, validação, isolamento por prefeitura e auditoria.

Fluxo sugerido para uma carga de arquivo:

1. usuário autorizado inicia uma carga vinculada à prefeitura, fonte, finalidade, período e versão do leiaute;
2. API confere extensão, MIME real, tamanho, malware quando houver serviço disponível e autorização do usuário;
3. arquivo vai para área temporária privada e não é servido por URL pública;
4. validador analisa cabeçalho, tipos, domínio, duplicidade, campos obrigatórios e códigos territoriais; registros inválidos ficam em quarentena com motivo, sem entrar nos dados operacionais;
5. tela de prévia apresenta contagens, cobertura, erros e amostra minimizada para revisão;
6. operador confirma a importação; processamento idempotente grava os registros e metadados de origem;
7. API retorna protocolo, resumo de aceitos/rejeitados e data da carga; relatório de erros evita exibir dados sensíveis desnecessários;
8. a prefeitura pode consultar o histórico de cargas e suspender uma fonte sem apagar a trilha de auditoria.

Contrato mínimo de cada adaptador: identificador da fonte e versão; formatos aceitos; campos de entrada; regras de validação; mapeamento de códigos; política de atualização/exclusão; método de autenticação; limites e política de repetição; campos que jamais podem ser persistidos; responsável pela validação. Uma carga repetida deve retornar o mesmo resultado ou um conflito explícito, e não duplicar visitas, notificações ou amostras. Arquivo ausente em uma carga incremental não significa registro excluído: exclusão lógica exige evento/fonte que a comprove.

### 10.5 Segurança e privacidade desde a primeira importação

Dados de saúde e combinações de território/data podem identificar pessoas mesmo sem nome. A primeira fase deve priorizar dados agregados e minimizar granularidade. Aplicar isolamento obrigatório por prefeitura em toda consulta e importação, perfis com privilégio mínimo, MFA/credenciais técnicas quando aplicável, criptografia em trânsito e em repouso, retenção definida, logs sem payload clínico e processo de resposta a incidente. Não compartilhar senha de usuário humano para automação.

A ANPD recomenda avaliar se os dados pessoais são realmente necessários, reduzir a divulgação ao mínimo, adotar anonimização/pseudonimização quando compatível com a finalidade, transparência e salvaguardas; pseudonimização não remove por si só a incidência da LGPD. Ver [Guia da ANPD para o Poder Público, p. 51](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-poder-publico-anpd-versao-final.pdf#page=51) e [orientação do Ministério da Saúde para compartilhamento](https://www.gov.br/saude/pt-br/acesso-a-informacao/lgpd/compartilhamento-de-dados-pessoais).

### 10.6 Organização técnica dos conectores

Manter cada origem como adaptador substituível, sem colocar regras específicas do PEC ou SINAN diretamente em casos de uso ou componentes de interface. Uma organização de referência é:

```text
integrações/
  domínio/       contratos, fonte, lote, estado e regras comuns
  aplicação/     validar, pré-visualizar, importar, reconciliar e consultar status
  infraestrutura/pec/
  infraestrutura/sinan/
  infraestrutura/rnds/
  infraestrutura/arquivos-municipais/
  apresentação/  endpoints protegidos e DTOs versionados
```

Os adaptadores implementam portas do domínio/aplicação. Assim, a fonte inicial pode ser arquivo validado e, no futuro, ser trocada por API oficial ou Prisma, sem reescrever a interface. A API mantém autorização municipal, validação e auditoria tanto para importação quanto para consulta. Credenciais de sistemas externos ficam em cofre/variáveis protegidas do servidor e são isoladas por prefeitura; nunca em `NEXT_PUBLIC_*`, código client ou log.

Para um primeiro contrato interno, cada importação pode expor `POST /v1/{municipalityId}/integracoes/{fonte}/pre-validacoes`, `POST /v1/{municipalityId}/integracoes/{fonte}/importacoes` e `GET /v1/{municipalityId}/integracoes/importacoes/{id}`. Esses caminhos são uma proposta de desenho, não endpoints existentes nem padrão oficial do Ministério. O backend deve conferir novamente o escopo da prefeitura no recurso importado; confiar apenas no `municipalityId` enviado pelo cliente não é controle de autorização suficiente.

### 10.7 Fronteira entre fluxo interno e sistema oficial

O Vigia pode automatizar os registros que pertencem à sua operação e gerar relatórios próprios. Para sistemas nacionais, a integração deve distinguir: (a) preparação de um arquivo para conferência; (b) importação de arquivo de origem; (c) transmissão oficial; e (d) leitura de informações de retorno. Cada etapa tem ator, protocolo, status e evidência próprios. Um botão “exportar” não equivale a envio aceito pelo sistema de destino. Até existir credenciamento e confirmação de recebimento, exibir a operação como arquivo gerado/pendente de envio, não como sincronizada.

## 11. Plano de execução pesquisado e recomendado

| Fase                        | Entrega                                                                                     | Dependências / critério para avançar                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 0. Descoberta das fontes    | Inventário de sistemas, versões, responsáveis, exports e conceitos                          | Validação por TI e área finalística; nomes ininteligíveis da transcrição confirmados                   |
| 1. Base operacional interna | Imóveis, atribuições, visitas, pendências, amostras, formulários e relatórios próprios      | Equipe confirma os campos, ciclo, fluxos e denominadores                                               |
| 2. Intercâmbio agregado     | Carga autorizada de território e indicadores sem identificação individual                   | Dicionário, período, granularidade e autorização documentados; reconciliação de totais aprovada        |
| 3. Reconciliação assistida  | Tela de divergências PEC/SINAN por definição e competência, sem merge automático de pessoas | Definições e responsáveis por agravo aprovados; fluxo de correção acordado                             |
| 4. Conector oficial         | PEC, SINAN ou RNDS, um de cada vez, em homologação                                          | Interface oficial e credenciais aprovadas; contrato técnico versionado; testes de segurança e operação |
| 5. Expansão modular         | Outros agravos, Vigilância Sanitária, Saúde do Trabalhador e novos indicadores              | Processo e finalidade definidos com área responsável; evidência de benefício e capacidade de suporte   |

Cada conector deve ser ativado por prefeitura e finalidade, ter limites de escopo, botão/rotina de suspensão, monitoramento de falhas e teste de não vazamento entre prefeituras. Não lançar todos os conectores em paralelo: limitar concorrência e revisar cada fonte junto com quem produz o dado.

## 12. Como avaliar piloto e decisão de investimento

O piloto sugerido na reunião é selecionar uma equipe e comparar com o processo atual. A duração “oito a duas semanas” está corrompida na transcrição; não assumir 8–12 semanas nem outra duração sem confirmar. Um desenho de avaliação mais seguro é:

- registrar linha de base do fluxo atual antes do treinamento;
- acompanhar equipe piloto e processo vigente em paralelo, conforme decisão municipal;
- comparar períodos equivalentes e mesma quantidade/complexidade de visitas;
- reportar mediana e intervalo, não somente média;
- separar efeitos de sazonalidade, ausência de agente, tamanho do território e conectividade;
- fazer entrevista de usabilidade e confiança com ACEs, digitadores e supervisores;
- revisar resultados por equipe, sem ranking nominal punitivo.

Indicadores candidatos: minutos para fechar jornada e produzir relatório; proporção de fichas com correção; tempo até consolidação; campos completos; imóveis atribuídos/visitados/tentados/não acessíveis; sincronizações com falha; divergências de totais resolvidas; adesão ao longo das semanas; incidentes de privacidade; satisfação e percepção de vigilância. Definir denominadores antes do piloto.

Não prometer redução de incidência ou previsão de surto com o piloto operacional. Separar avaliação de eficiência, qualidade de dados, adoção e impacto epidemiológico; esse último exige desenho, período e dados apropriados.

## 13. Pendências de validação derivadas da pesquisa

- **PEC:** leitura/exportação da instalação local não está demonstrada pela documentação pública consultada; obter orientação específica da equipe PEC/DATASUS para a versão instalada.
- **SINAN:** confirmar sistema, agravos, versão e arquivo autorizado municipal; microdados abertos são anonimizados e agregados até município, portanto não resolvem vinculação individual.
- **e-SUS Sinan:** verificar se o município utiliza o sistema; não confundir seu CSV com uma API do PEC.
- **RNDS:** verificar perfis FHIR aplicáveis e entidade/CNES apta ao credenciamento; não assumir que contenha todos os dados discutidos.
- **Sistema ambiental legado:** identificar produto e exportação; transcrição não permite identificar nome com segurança.
- **Vigilância Sanitária:** entender se o fluxo deve ser cadastro interno ou importação de processo existente; validar guarda de papel e documentos eletrônicos com jurídico/arquivo.
- **Cobertura:** confirmar referência ao percentual de imóveis não cobertos, denominador, bairros e data.
- **Orçamento/cooperação:** submeter modalidade e valores a jurídico, compras, orçamento e universidade; a fala da reunião não é parecer jurídico nem autorização de contratação.

## 14. Fontes pesquisadas

1. [Portal e-SUS APS — integração Thrift/XML e FAQ de transmissão](https://sisaps.saude.gov.br/esus/).
2. [Manual de Exportação e-SUS AB v2.0](https://sisaps.saude.gov.br/esus/upload/docs/ManualExportacao_e-SUS-AB-v2.0.pdf).
3. [Manual do PEC: administração, configurações e integração com sistemas próprios](https://sisaps.saude.gov.br/sistemas/esusaps/docs/manual/PEC/PEC_02_adm_conf/).
4. [SINAN — Sistema de Informação de Agravos de Notificação](https://www.gov.br/saude/pt-br/composicao/svsa/sistemas-de-informacao/sinan).
5. [Dados abertos de agravos de notificação — microdados anonimizados](https://www.gov.br/saude/pt-br/acesso-a-informacao/sic/dados-em-transparencia-ativa/svsa/agravos-de-notificacoes).
6. [SINAN/Dengue — dados, dicionário e notas metodológicas](https://dadosabertos.saude.gov.br/dataset/arboviroses-dengue).
7. [Manual e-SUS Sinan — exportação CSV, p. 66 do PDF (p. 65 impressa)](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/e-sus-sinan-manual-de-instrucoes/%40%40download/file#page=66).
8. [Manual SINAN — transmissão e lotes, p. 28](https://bvsms.saude.gov.br/bvs/publicacoes/sistema_informacao_agravos_notificacao_sinan.pdf#page=28).
9. [Guia de Implementação da RNDS](https://fhir.saude.gov.br/pt-BR/index.html), [integração](https://fhir.saude.gov.br/pt-BR/integracao.html) e [credenciamento](https://fhir.saude.gov.br/pt-BR/credenciamento.html).
10. [FAQ oficial DATASUS sobre acesso e homologação da RNDS](https://webatendimento.saude.gov.br/faq/rnds).
11. [Guia da ANPD para tratamento de dados pelo Poder Público, p. 51](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-poder-publico-anpd-versao-final.pdf#page=51).
12. [Ministério da Saúde — compartilhamento de dados pessoais](https://www.gov.br/saude/pt-br/acesso-a-informacao/lgpd/compartilhamento-de-dados-pessoais).

## 15. Nota sobre a gravação e a transcrição

O áudio original está preservado em [`docs/entrevistas/reuniaoCamaragibe.m4a`](../../entrevistas/reuniaoCamaragibe.m4a). Nesta revisão foram analisados o texto integral fornecido e os trechos correspondentes localizados na transcrição. A transcrição contém erros evidentes de reconhecimento automático, especialmente em siglas, nomes de sistemas, valores e duração do piloto. Nesta revisão foi possível analisar o texto integral e localizar seus trechos relevantes; o áudio não foi transcrito independentemente nesta execução. Esses trechos foram marcados como pendentes de confirmação; não se deve atribuir fala literal a participantes sem conferência do áudio por pessoa da equipe.
