# VIGIA+

Plataforma web de apoio à vigilância e ao controle de arboviroses. O projeto inclui uma interface para equipes municipais e uma API versionada em `/v1`. Atualmente, os dados operacionais da API são demonstrativos e armazenados em memória; não há banco de dados conectado.

## Começar localmente

Instale as dependências, configure as variáveis locais a partir do exemplo e inicie o ambiente:

```bash
npm install
cp .env.example .env
npm run dev
```

O comando de desenvolvimento inicia a aplicação web, a API e o visualizador do DER. Os endereços locais são:

- Web: <http://localhost:3000>
- API: <http://localhost:4000>
- DER: <http://localhost:4173/modelo_editor.html>

Configure `API_JWT_SECRET` e, para habilitar o login demonstrativo, `SENHA_DEMO` no `.env`. Consulte [a documentação da API](app/api/docs/README.md) para as demais variáveis, autenticação, permissões e endpoints.

## Organização do código

| Diretório                 | Responsabilidade                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `app/`                    | Rotas do Next.js, páginas, chamadas server-side à API e BFF de autenticação.                   |
| `components/`             | Componentes de interface agrupados por área funcional, como visitas, laboratório e vigilância. |
| `backend/domain/`         | Conceitos e regras centrais do domínio, independentes da interface e dos dados mockados.       |
| `backend/application/`    | Casos de uso e portas que definem as operações e dependências necessárias.                     |
| `backend/infrastructure/` | Adaptadores, repositórios em memória e dados demonstrativos usados pela API.                   |
| `app/api/server/`         | Composição do Express, rotas, autenticação, autorização e middlewares da API.                  |
| `api/`                    | Ponto de entrada que publica a API Express como função Node na Vercel.                         |
| `docs/`                   | Requisitos, arquitetura, entrevistas, análises e materiais do projeto.                         |
| `tests/`                  | Testes automatizados de API e regras selecionadas.                                             |

## Arquitetura em resumo

A aplicação segue uma separação inspirada em **Clean Architecture e DDD**. As páginas do Next consultam a API por meio de `app/api/services.ts`; os componentes recebem dados e exibem a interface. A API Express valida a requisição, autentica e autoriza o acesso, e encaminha operações para a camada de aplicação. Os casos de uso dependem de contratos do domínio; a infraestrutura fornece os adaptadores mockados.

```text
Navegador → páginas Next.js → serviços server-side do Next → API Express
                                                        ↓
                                      aplicação → domínio/portas
                                                        ↓
                                      infraestrutura mockada
```

Essa divisão permite substituir os repositórios em memória por adaptadores de banco no futuro, preservando os contratos e os casos de uso. A persistência real, o schema Prisma e o PostgreSQL ainda não foram integrados.

## Comandos úteis

```bash
npm run build        # build de produção e atualização do progresso dos requisitos
npm run test          # testes automatizados
npm run lint          # análise estática
npm run typecheck     # checagem TypeScript
npm run format:check  # verifica formatação
```

Para entender o estado e os contratos da API, comece por [app/api/docs/README.md](app/api/docs/README.md). O documento de integração do front registra o uso dos endpoints por rota em [app/api/docs/integracao-front-pendencias.md](app/api/docs/integracao-front-pendencias.md).
