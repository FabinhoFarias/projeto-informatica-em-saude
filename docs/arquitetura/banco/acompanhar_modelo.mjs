import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
let running = false;
let pending = false;
let timer;
let child;

function render() {
  if (running) {
    pending = true;
    return;
  }
  running = true;
  child = spawn(process.execPath, [resolve(root, 'renderizar_modelo_completo.mjs')], {
    stdio: 'inherit',
  });
  child.on('error', (error) => console.error('Falha ao iniciar renderização:', error.message));
  child.on('close', (code) => {
    running = false;
    if (code !== 0) console.error('Renderização falhou. Corrija o PUML e salve novamente.');
    if (pending) {
      pending = false;
      render();
    }
  });
}

// Observar o diretório também captura salvamentos atômicos feitos pelo editor.
const watcher = watch(root, (_event, filename) => {
  if (filename?.toString() !== 'modelo_completo.puml') return;
  clearTimeout(timer);
  timer = setTimeout(render, 300);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    clearTimeout(timer);
    watcher.close();
    child?.kill(signal);
    process.exit(0);
  });
}

console.log('Acompanhando modelo_completo.puml. Salve para atualizar o SVG; o editor HTML lê o PUML diretamente. Ctrl+C encerra.');
render();
