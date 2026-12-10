import { spawn } from "node:child_process";

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const pythonCommand = process.platform === "win32" ? "python" : "python3";
const useColor = Boolean(process.stdout.isTTY && !process.env.NO_COLOR);
const colors = {
  reset: "\u001b[0m",
  cyan: "\u001b[36m",
  green: "\u001b[32m",
  magenta: "\u001b[35m",
  red: "\u001b[31m",
  yellow: "\u001b[33m",
};

const services = [
  {
    name: "API",
    color: colors.green,
    child: spawn(npmCommand, ["run", "--silent", "api:dev"], {
      stdio: ["inherit", "pipe", "pipe"],
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
    }),
  },
  {
    name: "WEB",
    color: colors.cyan,
    child: spawn(npmCommand, ["run", "--silent", "web:dev"], {
      stdio: ["inherit", "pipe", "pipe"],
      env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
    }),
  },
  {
    name: "DER",
    color: colors.magenta,
    child: spawn(
      pythonCommand,
      ["-m", "http.server", "4173", "--directory", "docs/arquitetura/banco"],
      { stdio: ["ignore", "pipe", "pipe"] },
    ),
  },
];

function label(service) {
  const prefix = `[${service.name}]`;
  return useColor ? `${service.color}${prefix}${colors.reset}` : prefix;
}

function formatApiLine(line) {
  try {
    const event = JSON.parse(line);
    if (event.event === "api_access") {
      const duration = `${event.durationMs} ms`;
      const role = event.role ? ` · ${event.role}` : "";
      const municipality = event.municipalityId
        ? ` · ${event.municipalityId}`
        : "";
      return `${event.method} ${event.route} → ${event.status} · ${duration}${role}${municipality}`;
    }
    if (event.event?.startsWith("identity_")) {
      const status = event.status ? ` · HTTP ${event.status}` : "";
      const municipality = event.municipalityId
        ? ` · ${event.municipalityId}`
        : "";
      const outcome =
        event.outcome === "success"
          ? "sucesso"
          : event.outcome === "limited"
            ? "bloqueado por limite"
            : "negado";
      return `Autenticação ${outcome}${status}${municipality}`;
    }
  } catch {
    // Mantém mensagens comuns da API sem alteração.
  }
  return line
    .replace(/^\s*VIGIA\+ API disponível em /, "Disponível em ")
    .replace(/^\s*API pronta em /, "Disponível em ");
}

function formatLine(service, rawLine) {
  const line = rawLine.trim();
  if (!line) return null;
  if (service.name === "API") return formatApiLine(line);
  if (service.name === "DER" && line.startsWith("Serving HTTP on")) {
    return "Servidor HTTP disponível em http://localhost:4173";
  }
  return line;
}

function forwardOutput(service, stream, destination) {
  let pending = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    pending += chunk;
    const lines = pending.split(/\r?\n/);
    pending = lines.pop() ?? "";
    for (const rawLine of lines) {
      const line = formatLine(service, rawLine);
      if (line) destination.write(`${label(service)} ${line}\n`);
    }
  });
  stream.on("end", () => {
    const line = formatLine(service, pending);
    if (line) destination.write(`${label(service)} ${line}\n`);
  });
}

let stopping = false;
function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const { child } of services) {
    if (child.exitCode === null && !child.killed) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(exitCode), 250);
}

for (const service of services) {
  forwardOutput(service, service.child.stdout, process.stdout);
  forwardOutput(service, service.child.stderr, process.stderr);
  service.child.on("error", (error) => {
    process.stderr.write(
      `${label(service)} Falha ao iniciar: ${error.message}\n`,
    );
    stop(1);
  });
  service.child.on("exit", (code, signal) => {
    if (!stopping && code !== 0) {
      const reason = signal ?? `código ${code}`;
      process.stderr.write(
        `${label(service)} Encerrou inesperadamente (${reason}).\n`,
      );
      stop(code ?? 1);
    }
  });
}

process.stdout.write(
  [
    "VIGIA+ · ambiente local",
    "────────────────────────────────────────",
    "WEB  http://localhost:3000",
    "API  http://localhost:4000",
    "DER  http://localhost:4173/modelo_editor.html",
    "────────────────────────────────────────",
    "Pressione Ctrl+C para encerrar os serviços.",
    "",
  ].join("\n"),
);

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
