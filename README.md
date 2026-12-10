# VIGIA+

VIGIA+ é uma plataforma demonstrativa para apoiar a vigilância e a operação de controle de endemias. O repositório reúne a aplicação web, uma API independente e documentação do produto. Os dados operacionais atuais são mockados; não representam registros reais de saúde.

## Organização do repositório

```text
app/                 Next.js: páginas, layouts, ações de servidor e adaptadores BFF
components/           componentes visuais; recebem dados e disparam eventos
app/api/              funções cliente/servidor para consultar a API e DTOs do front
api/                  API Express autocontida, domínio, casos de uso, mocks e OpenAPI
  ├── backend/        domínio, aplicação e portas de persistência
  ├── database/mock/  fixtures, repositórios e estado em memória
  ├── database/prisma/ local reservado para persistência futura
  ├── server/         rotas HTTP, autenticação, autorização e composição Express
  ├── tests/          testes independentes da API
lib/                  utilitários de interface que ainda não foram migrados
scripts/              desenvolvimento, qualidade e tarefas do projeto
docs/                 requisitos, arquitetura, pesquisa e apresentações
```

## Arquitetura em poucas palavras

A aplicação web usa Next.js. As páginas e ações em `app/` consultam a API por funções centralizadas em `app/api/client.ts` e `app/api/services.ts`; os componentes em `components/` não carregam fixtures nem consultam o backend diretamente. As rotas `app/api/auth/` são adaptadores BFF same-origin para sessão web: chamam a API via HTTP e guardam o token em cookie `HttpOnly`.

A API pode ser copiada da pasta `api/` para um repositório separado. Ela segue uma arquitetura em camadas: `api/backend/domain` contém entidades e contratos, `api/backend/application` contém casos de uso e portas, `api/database/mock` contém fixtures e adaptadores demonstrativos, e `api/server` expõe os endpoints Express. `api/database/prisma` fica reservado ao adaptador persistente futuro. Assim, é possível trocar a implementação dos repositórios sem acoplar o domínio ao front.

## Desenvolvimento local

Na raiz do monorepo, crie `api/.env` a partir de `api/.env.example` e preencha os valores locais da API. As variáveis exclusivas do front ficam no `.env` da raiz; os segredos e configurações do servidor ficam em `api/.env`.

```bash
cp api/.env.example api/.env
npm install
npm run dev
```

O comando sobe a aplicação web, a API local e o visualizador do DER. O front fica em `http://localhost:3000`; a API escuta em `http://localhost:4000`.

Para subir somente a API:

```bash
npm run api:dev
```

Para executar as verificações do projeto:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
```

## Executar a API separadamente

A pasta `api/` possui seu próprio `package.json` e `.env.example`. Copie a pasta para outro repositório, crie `.env` a partir do exemplo e execute:

```bash
npm install
npm run dev
```

Leia [api/README.md](api/README.md) e [api/docs/README.md](api/docs/README.md) para configuração, rotas e limites da demonstração. Não use os mocks nem a senha demo com dados reais.
