import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicFiles = new Map([
  [
    "/modelo_editor.html",
    {
      path: resolve(projectRoot, "docs/arquitetura/banco/modelo_editor.html"),
      type: "text/html; charset=utf-8",
    },
  ],
  [
    "/modelo_completo.puml",
    {
      path: resolve(projectRoot, "docs/arquitetura/banco/modelo_completo.puml"),
      type: "text/plain; charset=utf-8",
    },
  ],
  [
    "/vendor/viz.js",
    {
      path: resolve(projectRoot, "node_modules/@viz-js/viz/dist/viz.js"),
      type: "text/javascript; charset=utf-8",
    },
  ],
]);

const port = Number(process.env.DER_PORT || 4173);
const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let pathname;
  try {
    pathname = new URL(request.url || "/", "http://localhost").pathname;
  } catch {
    response.writeHead(400).end("Requisição inválida");
    return;
  }

  const file = publicFiles.get(pathname);
  if (!file) {
    response
      .writeHead(404, { "Cache-Control": "no-store" })
      .end("Não encontrado");
    return;
  }

  try {
    const body = await readFile(file.path);
    response.writeHead(200, {
      "Content-Type": file.type,
      "Content-Length": body.byteLength,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error("Falha ao servir arquivo do editor DER:", error.message);
    response
      .writeHead(500, { "Cache-Control": "no-store" })
      .end("Falha ao carregar recurso");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Servidor DER disponível em http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
