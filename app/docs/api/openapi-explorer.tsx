"use client";

import { useMemo, useState } from "react";

type OpenApiSchema = {
  $ref?: string;
  type?: string | string[];
  format?: string;
  description?: string;
  enum?: Array<string | number | boolean | null>;
  required?: string[];
  properties?: Record<string, OpenApiSchema>;
  items?: OpenApiSchema;
  oneOf?: OpenApiSchema[];
  anyOf?: OpenApiSchema[];
  additionalProperties?: boolean | OpenApiSchema;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
};

type OpenApiParameter = {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
  schema?: OpenApiSchema;
};

type OpenApiOperation = {
  summary?: string;
  description?: string;
  tags?: string[];
  operationId?: string;
  parameters?: OpenApiParameter[];
  requestBody?: {
    required?: boolean;
    description?: string;
    content?: Record<string, { schema?: OpenApiSchema }>;
  };
  responses?: Record<
    string,
    {
      description?: string;
      "x-mensagem-retorno"?: string;
      content?: Record<string, { schema?: OpenApiSchema }>;
      $ref?: string;
    }
  >;
  security?: Array<Record<string, string[]>>;
};

type OpenApiDocument = {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers?: Array<{ url: string; description?: string }>;
  tags?: Array<{ name: string; description?: string }>;
  paths: Record<string, Record<string, OpenApiOperation>>;
  components?: {
    schemas?: Record<string, OpenApiSchema>;
    responses?: Record<
      string,
      {
        description?: string;
        "x-mensagem-retorno"?: string;
        content?: Record<string, { schema?: OpenApiSchema }>;
      }
    >;
  };
};

const METODOS = ["get", "post", "put", "patch", "delete"];

function rotuloTipo(schema?: OpenApiSchema): string {
  if (!schema) return "—";
  if (schema.$ref) return schema.$ref.split("/").at(-1) ?? schema.$ref;
  const alternatives = schema.oneOf ?? schema.anyOf;
  if (alternatives) return alternatives.map(rotuloTipo).join(" ou ");
  const tipo = Array.isArray(schema.type)
    ? schema.type.join(" | ")
    : schema.type;
  const formato = schema.format ? ` (${schema.format})` : "";
  if (schema.enum) return `${tipo ?? "valor"}: ${schema.enum.join(", ")}`;
  if (tipo === "array") return `lista de ${rotuloTipo(schema.items)}`;
  if (
    schema.additionalProperties &&
    typeof schema.additionalProperties === "object"
  ) {
    return `objeto de ${rotuloTipo(schema.additionalProperties)}`;
  }
  return `${tipo ?? "objeto"}${formato}`;
}

function SchemaFields({
  schema,
  document,
  depth = 0,
  mensagensRetorno,
}: {
  schema?: OpenApiSchema;
  document: OpenApiDocument;
  depth?: number;
  mensagensRetorno?: string[];
}) {
  if (!schema || depth > 2) return null;
  const referenceName = schema.$ref?.split("/").at(-1);
  const resolved = referenceName
    ? document.components?.schemas?.[referenceName]
    : schema;
  const fields = resolved?.properties;
  if (!fields) {
    return (
      <p className="mt-2 text-xs text-slate-600">
        Modelo: <code>{rotuloTipo(schema)}</code>
      </p>
    );
  }

  return (
    <div className="mt-3 overflow-x-auto rounded border border-slate-200">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-2 font-semibold">Campo</th>
            <th className="px-3 py-2 font-semibold">Tipo</th>
            <th className="px-3 py-2 font-semibold">Obrigatório</th>
            <th className="px-3 py-2 font-semibold">Descrição</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(fields).map(([name, field]) => (
            <tr key={name} className="border-t border-slate-200 align-top">
              <td className="px-3 py-2 font-mono text-slate-900">{name}</td>
              <td className="px-3 py-2 text-slate-700">{rotuloTipo(field)}</td>
              <td className="px-3 py-2 text-slate-700">
                {resolved?.required?.includes(name) ? "Sim" : "Não"}
              </td>
              <td className="px-3 py-2 text-slate-600">
                {name === "message" && mensagensRetorno?.length ? (
                  <ul className="list-inside list-disc whitespace-pre-line">
                    {mensagensRetorno.map((mensagem) => (
                      <li key={mensagem}>{mensagem}</li>
                    ))}
                  </ul>
                ) : (
                  (field.description ?? "—")
                )}
                {(field.minimum !== undefined ||
                  field.maximum !== undefined ||
                  field.minLength !== undefined ||
                  field.maxLength !== undefined ||
                  field.pattern) && (
                  <div className="mt-1 text-slate-500">
                    Regras:{" "}
                    {field.minimum !== undefined && `mín. ${field.minimum} `}
                    {field.maximum !== undefined && `máx. ${field.maximum} `}
                    {field.minLength !== undefined &&
                      `mín. ${field.minLength} caracteres `}
                    {field.maxLength !== undefined &&
                      `máx. ${field.maxLength} caracteres `}
                    {field.pattern && `padrão ${field.pattern}`}
                  </div>
                )}
                {field.enum && (
                  <div className="mt-1 font-mono">
                    Valores: {field.enum.join(", ")}
                  </div>
                )}
                {(field.$ref || field.properties) && depth < 2 && (
                  <SchemaFields
                    schema={field}
                    document={document}
                    depth={depth + 1}
                    mensagensRetorno={mensagensRetorno}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Operacao({
  caminho,
  metodo,
  operacao,
  document,
}: {
  caminho: string;
  metodo: string;
  operacao: OpenApiOperation;
  document: OpenApiDocument;
}) {
  const parametros = operacao.parameters ?? [];
  const corpo = operacao.requestBody?.content;
  const schemaCorpo = corpo ? Object.values(corpo)[0]?.schema : undefined;
  const autenticada = Boolean(
    operacao.security?.some((item) => Object.keys(item).length),
  );

  return (
    <details className="group border-b border-slate-200 last:border-b-0">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 px-4 py-4 hover:bg-slate-50 sm:px-5">
        <span
          className={`min-w-[4.5rem] rounded px-2 py-1 text-center text-[11px] font-bold uppercase text-white ${metodo === "get" ? "bg-blue-700" : metodo === "post" ? "bg-emerald-700" : metodo === "patch" ? "bg-amber-600" : "bg-rose-700"}`}
        >
          {metodo}
        </span>
        <code className="min-w-0 flex-1 break-all text-xs font-semibold text-slate-800 sm:text-sm">
          {caminho}
        </code>
        <span className="w-full text-sm text-slate-600 sm:w-auto sm:text-right">
          {operacao.summary ?? operacao.operationId}
        </span>
        <span
          aria-hidden
          className="text-slate-400 transition-transform group-open:rotate-180"
        >
          ⌄
        </span>
      </summary>
      <div className="space-y-5 bg-slate-50 px-4 pb-5 pt-1 sm:px-5">
        <p className="max-w-4xl text-sm leading-6 text-slate-700">
          {operacao.description}
        </p>

        {autenticada && (
          <p className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            Requer autenticação Bearer e autorização do perfil
          </p>
        )}

        {parametros.length > 0 && (
          <section>
            <h3 className="text-sm font-bold text-slate-900">Parâmetros</h3>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {parametros.map((parametro) => (
                <article
                  key={`${parametro.in}-${parametro.name}`}
                  className="rounded border border-slate-200 bg-white p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="font-semibold text-slate-900">
                      {parametro.name}
                    </code>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                      {parametro.in}
                    </span>
                    <span className="text-xs text-slate-500">
                      {rotuloTipo(parametro.schema)}
                    </span>
                    {parametro.required && (
                      <span className="text-[10px] font-bold uppercase text-rose-700">
                        obrigatório
                      </span>
                    )}
                  </div>
                  {parametro.description && (
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {parametro.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {operacao.requestBody && (
          <section>
            <h3 className="text-sm font-bold text-slate-900">
              Corpo da requisição
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              {operacao.requestBody.required ? "Obrigatório" : "Opcional"} ·{" "}
              {Object.keys(corpo ?? {}).join(", ") || "application/json"}
              {operacao.requestBody.description
                ? ` · ${operacao.requestBody.description}`
                : ""}
            </p>
            <SchemaFields schema={schemaCorpo} document={document} />
          </section>
        )}

        <section>
          <h3 className="text-sm font-bold text-slate-900">Respostas</h3>
          <div className="mt-2 flex flex-col gap-2">
            {Object.entries(operacao.responses ?? {}).map(
              ([status, resposta]) =>
                (() => {
                  const responseName = resposta.$ref?.split("/").at(-1);
                  const resolved = responseName
                    ? document.components?.responses?.[responseName]
                    : resposta;
                  const mensagemRetorno =
                    resposta["x-mensagem-retorno"] ??
                    resolved?.["x-mensagem-retorno"];
                  const mensagensRetorno = mensagemRetorno
                    ? mensagemRetorno.split("\n").filter(Boolean)
                    : undefined;
                  return (
                    <details
                      key={status}
                      className="w-full rounded border border-slate-200 bg-white p-3"
                    >
                      <summary className="cursor-pointer text-xs font-bold text-slate-800">
                        HTTP {status} ·{" "}
                        {resposta.description ??
                          resolved?.description ??
                          "Resposta documentada"}
                      </summary>
                      {Object.values(resolved?.content ?? {}).map(
                        (content, index) => (
                          <SchemaFields
                            key={index}
                            schema={content.schema}
                            document={document}
                            mensagensRetorno={mensagensRetorno}
                          />
                        ),
                      )}
                    </details>
                  );
                })(),
            )}
          </div>
        </section>
        {operacao.operationId && (
          <p className="text-[11px] text-slate-500">
            operationId: <code>{operacao.operationId}</code>
          </p>
        )}
      </div>
    </details>
  );
}

export default function OpenApiExplorer({
  document,
}: {
  document: OpenApiDocument;
}) {
  const [search, setSearch] = useState("");
  const termo = search.trim().toLocaleLowerCase("pt-BR");
  const operacoesPorDominio = useMemo(() => {
    const grupos = new Map<
      string,
      Array<{ caminho: string; metodo: string; operacao: OpenApiOperation }>
    >();
    for (const [caminho, metodos] of Object.entries(document.paths)) {
      for (const [metodo, operacao] of Object.entries(metodos)) {
        if (!METODOS.includes(metodo)) continue;
        const textoBusca =
          `${caminho} ${operacao.summary ?? ""} ${operacao.description ?? ""} ${(operacao.tags ?? []).join(" ")}`.toLocaleLowerCase(
            "pt-BR",
          );
        if (termo && !textoBusca.includes(termo)) continue;
        const dominio = operacao.tags?.[0] ?? "Outras rotas";
        const grupo = grupos.get(dominio) ?? [];
        grupo.push({ caminho, metodo, operacao });
        grupos.set(dominio, grupo);
      }
    }
    return [...grupos.entries()].sort(([a], [b]) =>
      a.localeCompare(b, "pt-BR"),
    );
  }, [document, termo]);
  const total = operacoesPorDominio.reduce(
    (soma, [, operacoes]) => soma + operacoes.length,
    0,
  );
  const descricoes = new Map(
    (document.tags ?? []).map((tag) => [tag.name, tag.description]),
  );

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-950 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <a
          href="/docs"
          className="text-sm font-semibold text-emerald-800 hover:underline"
        >
          ← Documentação
        </a>
        <header className="mt-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
            Referência para integrações
          </p>
          <h1 className="mt-2 text-3xl font-bold">{document.info.title}</h1>
          <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-600">
            {document.info.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="rounded-full bg-slate-100 px-3 py-1">
              OpenAPI {document.openapi}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              Versão {document.info.version}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              {total} operações documentadas
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              Base: mesma origem · caminhos /v1/...
            </span>
            <a
              href="/docs/api/openapi.json"
              className="font-semibold text-emerald-800 underline underline-offset-2"
            >
              Baixar contrato OpenAPI JSON
            </a>
          </div>
          <p className="mt-4 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-950">
            A documentação descreve o contrato HTTP. Rotas protegidas exigem
            autenticação; a API verifica o perfil e o escopo da prefeitura em
            cada chamada. Os dados atuais são demonstrativos.
          </p>
        </header>

        <label className="mt-5 block rounded-lg border border-slate-200 bg-white p-4">
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            Buscar rota, domínio ou descrição
          </span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ex.: visitas, ciclo, relatório semanal..."
            className="min-h-11 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <nav aria-label="Domínios da API" className="mt-4 flex flex-wrap gap-2">
          {operacoesPorDominio.map(([dominio, operacoes]) => (
            <a
              key={dominio}
              href={`#${encodeURIComponent(dominio)}`}
              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
            >
              {dominio}{" "}
              <span className="text-slate-500">({operacoes.length})</span>
            </a>
          ))}
        </nav>

        <div className="mt-5 space-y-5">
          {operacoesPorDominio.map(([dominio, operacoes]) => (
            <section
              key={dominio}
              id={dominio}
              className="scroll-mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <header className="border-b border-slate-200 px-4 py-4 sm:px-5">
                <h2 className="text-lg font-bold">{dominio}</h2>
                {descricoes.get(dominio) && (
                  <p className="mt-1 text-sm text-slate-600">
                    {descricoes.get(dominio)}
                  </p>
                )}
              </header>
              {operacoes.map(({ caminho, metodo, operacao }) => (
                <Operacao
                  key={`${metodo}-${caminho}`}
                  caminho={caminho}
                  metodo={metodo}
                  operacao={operacao}
                  document={document}
                />
              ))}
            </section>
          ))}
          {total === 0 && (
            <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
              Nenhuma rota corresponde à busca.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
