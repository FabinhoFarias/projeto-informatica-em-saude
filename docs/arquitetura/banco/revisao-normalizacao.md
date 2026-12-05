# Revisão de normalização do DER

Data: 05/12/2026. Base: modelo consolidado e dicionário de 53 entidades.

**Aplicado ao DER:** remoção das tabelas de cidadãos/registros sensíveis e relatórios derivados, além das colunas redundantes de data/unidade; restrições de unicidade documentadas no dicionário. SVG e HTML regenerados após a alteração.

## Parecer

O modelo é um esboço lógico, com tipos e restrições ainda pendentes. Não é
possível certificá-lo em terceira forma normal somente pela presença de UUIDs
ou pelos relacionamentos desenhados. É necessário declarar as chaves candidatas
e dependências funcionais. A quantidade de entidades não mede normalização.

## Redundâncias identificadas e resolução proposta

| Local | Problema | Forma normalizada |
|---|---|---|
| visita.jornada_id / visita.datas_tentativas | A jornada determina a data da atividade | Ler jornada.data_atividade e manter as datas das tentativas na própria visita |
| visita.unidade_responsavel_id | Jornada determina unidade | Derivar da jornada; não criar uma revisão separada da visita |
| observacao_deposito.unidade_responsavel_id | Revisão determina unidade | Derivar da revisão/jornada |
| acao_controle.unidade_responsavel_id | Revisão determina unidade | Derivar da revisão/jornada |
| aplicacao_produto.unidade_responsavel_id | Ação determina unidade | Derivar da ação |
| amostra.unidade_responsavel_id | Pode confundir origem com laboratório executor | Derivar unidade de origem da visita; unidade executora pertence ao evento/resultado |
| resultado_analise.unidade_responsavel_id | Laboratório executor pode diferir da origem | Preservar como unidade executora explicitamente |
| contagens_especime em resultado_analise | Contagens laboratoriais são necessárias na primeira versão, mas uma tabela filha adicionaria complexidade prematura | JSONB validado por schema no resultado; normalizar para tabela filha quando houver consultas analíticas por espécie/fase |
| imovel_territorio | Repetição do mesmo vínculo | UNIQUE(cliente_id, imovel_versao_id, territorio_versao_id, tipo_vinculo) |
| observacao_deposito | Modo quantitativo pode duplicar contagem da categoria | Unicidade parcial por revisão/categoria para modo quantitativo; individuais identificados por referência local |
| versoes | Número de versão pode repetir no mesmo objeto | UNIQUE(cliente_id, objeto_id, versao), ou revisao para visita |
| operacao_sync | Reenvio pode duplicar operação | UNIQUE(cliente_id, operation_uuid) |

As derivações são recomendações para o modelo físico. A remoção das unidades
exige primeiro definir como o RLS resolverá a autorização pelos pais.

## Estruturas que devem permanecer separadas

- Imóvel e versão: identidade estável e endereço histórico têm ciclos de vida diferentes.
- Visita e revisão: tentativa de campo e correção posterior não são o mesmo evento.
- Jornada e visita: uma jornada possui várias visitas.
- Amostra, movimento e resultado: coleta, custódia e análise são fatos distintos.
- Planejamento, item e atribuição: escopo planejado, seleção de imóveis e responsabilidade temporal são distintos.
- Relatórios: resultados são derivados por consulta e não ganham tabelas próprias nesta primeira versão.
- Prefeitura, município e unidade: contratação, geografia e estrutura administrativa não se confundem.
- Tabelas associativas N:N preservam múltiplos papéis, lotes e destinatários. Na primeira versão, cada amostra referencia um único recipiente diretamente; a relação N:N de recipientes fica reservada para uma necessidade comprovada.

## Campos que ainda impedem certificar primeira forma normal

`identificadores_restritos`, `campos_permitidos`, `dias_semana`, `dimensoes`,
`recursos` e `dados_autorizados` precisam de contrato explícito. Se representam
elementos consultáveis com identidade própria, devem virar relações filhas.
Se são documentos imutáveis de configuração/snapshot, podem permanecer JSONB
validado e versionado. Não decompor indiscriminadamente todo JSON em tabelas.

## Redundâncias controladas

`cliente_id` deve permanecer nas tabelas operacionais para isolamento e FKs
compostas. Campos derivados de tenant/unidade exigem coerência garantida pelo
banco; duplicação sem restrição permite estados contraditórios.

Filtros de relatório devem sempre incluir prefeitura, período e, quando aplicável,
ciclo, expediente e usuário. A data/hora de geração pode ser registrada em log
de aplicação, sem criar um documento persistido ou um consolidado no banco.

## Próximas alterações para fechar o modelo

1. Definir tipos, nulabilidade e chaves candidatas de cada entidade.
2. Aplicar as derivações da tabela ao schema físico, preservando as regras RLS.
3. Resolver os campos multivalorados conforme seus contratos reais.
4. Impedir sobreposição indevida de vigências e ciclos de autorrelacionamentos.
5. Distinguir origem, execução e responsabilidade por unidade em laboratório.
6. Só depois gerar migrations, diagramas atualizados e testes de integridade.

Esta revisão atualiza o modelo lógico. Tipos pendentes, contratos JSON e
restrições físicas continuam exigindo definição antes das migrations.
