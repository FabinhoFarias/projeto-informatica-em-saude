# Revisão de normalização do DER

Data: 04/12/2026. Base: modelo consolidado e dicionário de 79 entidades.

**Aplicado ao DER:** remoção das seis colunas redundantes de data/unidade indicadas abaixo; restrições de unicidade documentadas no dicionário. SVG e HTML regenerados: 581 atributos e 231 relacionamentos. Restrições documentais ainda precisam ser traduzidas em DDL quando o banco for implementado.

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
| contagem_especime | Possibilidade de repetir espécie/fase no resultado | UNIQUE(cliente_id, resultado_id, especie, fase) |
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
- Consolidação, indicador e documento: conjunto de visitas, resultado calculado e arquivo emitido têm versões próprias.
- Cliente, prefeitura, município e unidade: contrato, especialização institucional, geografia e estrutura administrativa não se confundem.
- Tabelas associativas N:N preservam múltiplos papéis, recipientes, lotes e destinatários sem listas em colunas.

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

`item_consolidacao.visita_id` ajuda a impedir duas revisões da mesma tentativa
no mesmo snapshot. Manter com FK composta que prove que a revisão pertence à
visita. Indicadores consolidados são snapshots auditáveis, não contadores
livremente editáveis.

## Próximas alterações para fechar o modelo

1. Definir tipos, nulabilidade e chaves candidatas de cada entidade.
2. Aplicar as derivações da tabela ao schema físico, preservando as regras RLS.
3. Resolver os campos multivalorados conforme seus contratos reais.
4. Impedir sobreposição indevida de vigências e ciclos de autorrelacionamentos.
5. Distinguir origem, execução e responsabilidade por unidade em laboratório.
6. Só depois gerar migrations, diagramas atualizados e testes de integridade.

Esta revisão atualiza o modelo lógico. Tipos pendentes, contratos JSON e
restrições físicas continuam exigindo definição antes das migrations.
