import { spawn } from "node:child_process";

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const pythonCommand = process.platform === "win32" ? "python" : "python3";
const processes = [
  spawn(npmCommand, ["run", "api:dev"], { stdio: "inherit" }),
  spawn(npmCommand, ["run", "web:dev"], { stdio: "inherit" }),
  // Disponibiliza o editor do DER e o PUML por HTTP, permitindo que o
  // visualizador carregue o arquivo automaticamente no mesmo `npm run dev`.
  spawn(
    pythonCommand,
    ["-m", "http.server", "4173", "--directory", "docs/arquitetura/banco"],
    { stdio: "inherit" },
  ),
];

let stopping = false;
function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of processes) {
    if (!child.killed) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(exitCode), 250);
}

for (const child of processes) {
  child.on("error", (error) => {
    console.error("Falha ao iniciar o ambiente de desenvolvimento:", error);
    stop(1);
  });
  child.on("exit", (code, signal) => {
    if (!stopping && code !== 0) {
      console.error(
        `Um processo de desenvolvimento encerrou (${signal ?? `código ${code}`}).`,
      );
      stop(code ?? 1);
    }
  });
}

console.log(
  "DER disponível em http://localhost:4173/modelo_editor.html (junto com npm run dev)",
);

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
