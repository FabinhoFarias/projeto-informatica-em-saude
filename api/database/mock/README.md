# Banco demonstrativo

Esta pasta contém os dados e adaptadores em memória usados pela API enquanto não há banco persistente. Os endpoints continuam dependendo de casos de uso e contratos; a origem dos dados pode ser substituída sem alterar o front.

- `data/`: fixtures separadas por domínio e cenário municipal.
- `stores/`: estado mutável em memória para operações demonstrativas.
- `repositories/`: implementações de repositório baseadas nesses mocks.
- `../prisma/`: espaço reservado para futura implementação persistente.

Os registros são fictícios e não representam dados reais de saúde.
