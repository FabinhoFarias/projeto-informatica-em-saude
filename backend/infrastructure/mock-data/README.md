# Dados mockados da API

Os arquivos deste diretório são a fonte atual das respostas demonstrativas da API. Cada arquivo é organizado por domínio (por exemplo, territórios, imóveis, usuários, laboratório, estoque e saneamento). Rotas e casos de uso devem acessá-los por repositórios/adaptadores mockados; páginas e componentes do front não podem importá-los.

`scenarios/` guarda os conjuntos demonstrativos que foram migrados da antiga pasta `lib/`. Esses cenários preservam dados por prefeitura e fixtures legadas, mas não são automaticamente conectados às rotas. A fonte realmente servida por cada endpoint pode ser rastreada em `app/api/server/app.ts` até o repositório e o arquivo mock correspondente.

## Substituição pelo banco

1. Preserve os contratos de `app/api/contracts.ts` e os casos de uso.
2. Implemente a porta correspondente em `backend/infrastructure/repositories/` usando o ORM/banco.
3. Injete essa implementação na composição da API.
4. Mantenha a implementação mock como adaptador de teste/demonstração, sem misturá-la ao repositório persistente.

Todo registro em `mock-data/` e `mock-data/scenarios/` é demonstrativo, salvo indicação explícita diferente no próprio módulo.
