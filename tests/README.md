# Testes

Os testes estão organizados pelo tipo de regressão que detectam:

- `unit/`: regras determinísticas de domínio e utilitários, sem servidor ou banco.
- `ui/`: renderização inicial dos componentes React. Verifica conteúdo visível,
  estados vazios, avisos, links e atributos de acessibilidade sem iniciar a
  aplicação completa.
- `integration/`: contrato HTTP da API, autenticação, isolamento por prefeitura,
  fluxos operacionais e equivalência entre adaptadores de repositório.

## Comandos

```bash
npm run test:unit
npm run test:ui
npm run test:integration
npm test
```

`npm test` executa todas as categorias em sequência, com um worker e limite de
memória/tempo definidos em `scripts/quality.mjs`. O CI executa esse comando em
cada pull request e push para `main`.

Ao adicionar uma regra de negócio, cubra casos válidos, limites e entradas
inválidas em `unit/`. Ao alterar uma tela, atualize ou crie um teste em `ui/`
para os estados e textos que o usuário precisa perceber. Mudanças em rotas,
permissões ou persistência mockada devem incluir um cenário em `integration/`.
