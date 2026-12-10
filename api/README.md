# VIGIA+ API

Esta pasta contém a implementação executável da API e pode ser copiada para um repositório independente. O servidor Express, a lógica de aplicação, o domínio, os adaptadores mockados, o contrato OpenAPI e os testes HTTP ficam juntos aqui. A API não importa componentes ou módulos do front-end.

## Estrutura

```text
api/
├── backend/
│   ├── application/       # casos de uso e portas para persistência/identidade
│   ├── domain/            # entidades, tipos e contratos dos repositórios
│   └── infrastructure/   # repositórios em memória e dados de demonstração
├── server/                # Express, autenticação, autorização e rotas HTTP
├── tests/                 # testes de API, repositórios e contrato OpenAPI
├── docs/                  # documentação funcional e de governança
├── openapi-v1.json        # contrato HTTP
├── index.ts               # adaptador Node/Vercel no monorepo
├── [...path].ts           # encaminhamento das rotas Vercel no monorepo
└── package.json           # dependências e comandos independentes
```

A composição injeta repositórios e provedores por interfaces. Hoje os adaptadores de dados estão em `database/mock` e são em memória. A substituição por Prisma/PostgreSQL será implementada em `database/prisma`, mantendo domínio e casos de uso independentes do framework e do front.

## Executar em um repositório separado

Com Node.js 20 ou superior:

```bash
cp .env.example .env
npm install
npm run dev
```

O servidor inicia em `http://localhost:4000`. Confira a disponibilidade:

```bash
curl http://localhost:4000/health
```

Para compilar e iniciar a versão emitida:

```bash
npm run build
npm start
```

Configure `API_JWT_SECRET` com pelo menos 32 caracteres e mantenha segredos fora do Git. `API_DEMO_MODE=true` e `SENHA_DEMO` servem somente para demonstração; não use os mocks com dados reais. Consulte [`docs/README.md`](docs/README.md) para rotas, escopos e decisões de segurança.

## Integração com o front VIGIA+

No monorepo, `npm run dev` inicia o Next.js e esta API juntos. O front usa `app/api/client.ts` e `app/api/services.ts` para suas chamadas server-side. As rotas em `app/api/auth` são adaptadores BFF same-origin: elas chamam a API por HTTP e mantêm o JWT em cookie `HttpOnly`; não importam os repositórios nem a implementação Express.

Ao separar os repositórios, configure `API_BASE_URL` no front para a origem HTTPS da API e `API_ALLOWED_ORIGINS` na API para as origens web autorizadas. Mobile e integrações usam os endpoints de autenticação próprios e Bearer token, sem depender de cookies do navegador.

## Relatórios e fontes de dados

A API valida as referências de dia, semana ISO, mês, semana epidemiológica e ciclo, consulta os registros do município autorizado e monta o DTO do relatório. O front solicita o período pela função HTTP em `app/api/services.ts` e apresenta os dados retornados. Não existem rotas de relatório no Next.js; validação, cálculo e DTO ficam na API. A seleção de período consolidado é feita por `GET /v1/:municipalityId/relatorios/periodo`.

Fixtures, repositórios mockados e stores em memória ficam em `database/mock`. `database/prisma` está reservado para o adaptador Prisma futuro. Não há leitura de fixture diretamente pelo frontend.
