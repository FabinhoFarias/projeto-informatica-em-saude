# Organização DDD do front e da API

**Revisado em:** 08/12/2026

O projeto não mantém mais uma pasta `lib/` genérica. A organização separa o domínio e os casos de uso da infraestrutura mock, os contratos HTTP consumidos pelo front e os helpers de apresentação.

## Camadas e dependências

```text
app/(dashboard) — páginas e ações: carregam dados e chamam a API
        ↓
app/api — cliente HTTP, serviços e contratos públicos
        ↓
backend/application — casos de uso e coordenação de operações
        ↓
backend/domain — entidades, regras e portas/repositórios
        ↑
backend/infrastructure — adaptadores e dados mockados por domínio

components — exibe props recebidas e emite eventos/callbacks
app/shared — helpers sem estado de negócio, usados pelo front
```

O código de `backend/domain` não importa componentes, Next.js, Express ou dados mockados. Os casos de uso recebem dependências por interfaces; a infraestrutura implementa essas interfaces. O front importa contratos HTTP e não importa dados da infraestrutura.

## Diretórios

| Caminho | Responsabilidade |
| --- | --- |
| `backend/domain/<domínio>` | Tipos e regras de negócio independentes de framework e armazenamento. |
| `backend/application/use-cases` | Operações da aplicação; coordenam domínio e portas. |
| `backend/domain/repositories` | Portas que descrevem consultas e persistência necessárias aos casos de uso. |
| `backend/infrastructure/repositories` | Implementações mockadas ou em memória dessas portas. |
| `backend/infrastructure/mock-data/<domínio>.ts` | Fixtures atualmente usadas pelos endpoints da API. |
| `backend/infrastructure/mock-data/scenarios/<domínio>` | Cenários demonstrativos migrados de `lib/`, agrupados por contexto. Não são importados pelo front. |
| `app/api/contracts.ts` | DTOs públicos e tipos de payload/resposta usados pelo front. |
| `app/api/services.ts` e `client.ts` | Chamadas da API realizadas pelas páginas e ações em `app/`. |
| `app/shared/<domínio>` | Helpers client-safe de parsing/apresentação sem fixtures. |
| `components/<domínio>` | Componentes de interface; recebem dados por props e emitem eventos. |

## Fixtures e fonte dos dados

As fixtures que estavam em `lib/**/demo-data.ts`, `demo-users.ts`, `operations-data.ts`, `casas-demo.ts` e `mockups/` foram transferidas para `backend/infrastructure/mock-data/scenarios/`, separadas por contexto. Os dados ativos da API continuam nos módulos `backend/infrastructure/mock-data/<domínio>.ts` e nos repositórios mockados. Ao substituir o mock pelo banco, a rota e o componente devem continuar usando o mesmo caso de uso e contrato; troca-se a implementação do repositório.

O diretório `scenarios/` preserva cenários demonstrativos completos que não são a fonte de leitura das rotas atuais. Evite conectá-los diretamente a páginas ou componentes. Para alterar o que a API realmente entrega, altere a fixture canônica usada pelo repositório/API do domínio ou conecte um novo adaptador.

## Regras para novas funcionalidades

1. Defina entidades e invariantes em `backend/domain/<domínio>`.
2. Defina a porta de leitura/escrita no domínio e implemente o caso de uso em `backend/application/use-cases`.
3. Se a implementação atual for demonstrativa, coloque os dados em `backend/infrastructure/mock-data/<domínio>.ts` e injete o repositório mockado.
4. Exponha ou atualize o DTO em `app/api/contracts.ts` e o endpoint em `app/api/server`.
5. Faça a chamada somente na página ou Server Action em `app/`; passe a resposta ao componente.
6. O componente não importa fixture, repositório, módulo de `backend/` ou helper de domínio. Ele apresenta props e comunica eventos.
7. Helpers usados pelo navegador ficam em `app/shared/`, sem importar `backend/infrastructure`.

Os dados dos diretórios `mock-data` e `scenarios` são demonstrativos e em memória. Eles não equivalem a persistência nem a informação oficial de saúde.
