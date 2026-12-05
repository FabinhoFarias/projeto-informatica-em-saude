# Governança, isolamento e integrações futuras da API

## Objetivo

Este documento define os cuidados necessários para evoluir a API como uma caixa-preta segura, multi-institucional e preparada para integrações externas. Ele deve ser consultado antes de criar novas rotas, alterar contratos ou conectar um banco persistente.

## Estado atual

A API possui uma base de autenticação e autorização:

- Express com TypeScript;
- rotas versionadas em `/v1`;
- JWT com assinatura, expiração, emissor e audiência;
- perfis e permissões por rota;
- CORS, Helmet e rate limit;
- contexto inicial de usuário com `municipalityId`;
- repositórios e casos de uso preparados para injeção de dependência.

O isolamento de dados ainda é parcial. Os dados são mockados em memória e várias rotas retornam estruturas globais sem filtrar município, organização, secretaria ou unidade.

## Riscos identificados

### Município não aplicado em todas as consultas

O token contém `municipalityId`, mas as rotas de usuários, territórios, quarteirões, cobertura, relatórios, mapas, estoque e saneamento ainda podem retornar dados globais.

### Operações de escrita aceitam contexto do cliente

Rotas como `POST /v1/visitas` e `POST /v1/atribuicoes` não devem confiar em `aceId`, `municipalityId`, `autorId`, `status` ou `origem enviados pelo front-end.

### Relatórios utilizam snapshot amplo

Os relatórios devem ser filtrados por município, unidade, ciclo, ACE e escopo do usuário. Um ACE deve visualizar apenas seus próprios registros.

### Autorização por recurso não está centralizada

Algumas rotas verificam atribuição territorial, mas a regra ainda depende de cada handler lembrar de aplicá-la.

## Modelo obrigatório de contexto

Após autenticar o token, cada requisição deve possuir um contexto:

```ts
type RequestContext = {
  userId: string;
  role: ApiRole;
  municipalityId: string;
  organizationId?: string;
  secretariaId?: string;
  unidadeId?: string;
  permissions: ApiPermission[];
};
```

Todos os casos de uso e repositórios devem receber esse contexto. Nenhuma consulta de domínio deve ser executada sem escopo.

## Escopo obrigatório dos repositórios

Evitar:

```ts
repository.list();
```

Preferir:

```ts
repository.list({
  municipalityId: context.municipalityId,
  organizationId: context.organizationId,
  unidadeId: context.unidadeId,
});
```

O filtro deve ocorrer no caso de uso ou repositório, nunca somente no front-end.

## Campos de isolamento

As entidades persistentes devem possuir, conforme o domínio:

```text
municipalityId
organizationId
secretariaId
unidadeId
territorioId
createdBy
updatedBy
```

Visitas, amostras, relatórios, ocorrências, estoque e atribuições devem carregar o município e a organização responsáveis.

## Regras por operação

### Visitas

- O ACE é obtido do token autenticado.
- `aceId` enviado pelo cliente deve ser ignorado ou rejeitado.
- Gestor só pode registrar em nome de outro ACE com permissão explícita.
- O imóvel, ciclo e território devem pertencer ao mesmo município.

### Atribuições

Validar:

- quarteirão pertencente ao município;
- ACE pertencente à organização;
- ciclo válido e ativo;
- gestor autorizado para aquela unidade;
- ausência de conflito de atribuição.

### Relatórios

Aplicar sempre:

```ts
reportsService.generate({
  municipalityId: context.municipalityId,
  unidadeId: context.unidadeId,
  aceId: context.role === "AGENTE_CAMPO"
    ? context.userId
    : requestedAceId,
});
```

### Organizações parceiras

Credenciais de integração devem estar associadas a:

```text
organizationId
applicationId
allowedMunicipalities
scopes
```

Uma organização parceira não deve acessar diretamente o banco.

## Escopos e permissões

Exemplos de escopos:

```text
territory:read
properties:read
visits:read
visits:write
reports:read
laboratory:read
laboratory:write
maps:read
```

A autorização deve combinar permissão com escopo de recurso. Ter `visits:read` não significa poder ler visitas de todos os municípios.

## Validação de entrada

Toda rota de escrita deve validar o payload com Zod ou biblioteca equivalente:

```ts
const visitSchema = z.object({
  imovelId: z.string(),
  cicloId: z.string(),
  formulario: formularioSchema,
});
```

Campos derivados do contexto do servidor não devem ser aceitos do cliente.

## Auditoria

Criar uma tabela ou serviço de auditoria:

```text
audit_log
- id
- user_id
- organization_id
- municipality_id
- method
- route
- resource_type
- resource_id
- action
- status_code
- ip
- user_agent
- created_at
```

Registrar leituras sensíveis, alterações, exclusões, exportações e falhas de autorização.

## Integrações externas

Antes de liberar parceiros:

1. publicar OpenAPI;
2. criar sandbox com dados fictícios;
3. emitir credenciais por aplicação;
4. usar OAuth2/OIDC ou client credentials;
5. aplicar scopes e limites de uso;
6. criar webhooks com assinatura;
7. definir política de compatibilidade e depreciação;
8. disponibilizar SDKs e exemplos;
9. homologar segurança e LGPD;
10. monitorar uso e incidentes.

## Ordem recomendada de implementação

1. Criar `RequestContext` após autenticação.
2. Adicionar `municipalityId` aos repositórios e casos de uso.
3. Aplicar filtros de tenant em todas as rotas GET.
4. Validar escopo nas rotas POST, PATCH e DELETE.
5. Remover confiança em IDs sensíveis enviados pelo front.
6. Implementar auditoria persistente.
7. Criar testes negativos de isolamento.
8. Publicar OpenAPI e sandbox.
9. Integrar banco persistente sem alterar os contratos públicos.

## Testes obrigatórios

Cada novo domínio deve testar:

- usuário sem token recebe `401`;
- usuário sem permissão recebe `403`;
- usuário de outro município não encontra o recurso;
- ACE não acessa imóvel de outro ACE;
- parceiro não acessa município não autorizado;
- payload com `municipalityId` falso é rejeitado;
- relatório respeita o escopo do usuário;
- credencial revogada não funciona.

## Classificação atual

| Área | Situação |
| --- | --- |
| JWT | Implementado |
| Perfis | Implementado |
| Permissões | Implementado |
| Isolamento por município | Parcial |
| Isolamento por organização | Pendente |
| Isolamento por unidade | Pendente |
| Isolamento de visitas | Parcial |
| Isolamento de relatórios | Parcial |
| Auditoria persistente | Pendente |
| Multi-tenant real | Pendente |
| OpenAPI público | Pendente |

## Regra de governança

Nenhuma nova rota deve ser considerada pronta sem autenticação, autorização, filtro de município, validação de entrada, auditoria adequada e testes de isolamento.
