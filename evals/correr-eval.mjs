#!/usr/bin/env node
// # RUN: npm run eval — corre el arnés completo contra el golden-site y valida esperado.md
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../tests/helpers/servidor.mjs';

const execFileAsync = promisify(execFile);
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RUN = join(REPO, '.eval-run');
const dir = join(RUN, '_arnes');
let fallos = 0;

async function paso(nombre, fn) {
  try { await fn(); console.log(`PASS ${nombre}`); }
  catch (e) {
    console.error(`FAIL ${nombre}: ${String(e.stdout ?? '')}${String(e.stderr ?? '')}${String(e.message).slice(0, 300)}`);
    fallos++;
  }
}
const node = (cwd, script, ...a) =>
  execFileAsync('node', [join(REPO, script), ...a], { cwd, encoding: 'utf8', timeout: 180000 });

rmSync(RUN, { recursive: true, force: true });
mkdirSync(RUN, { recursive: true });
const { srv, url } = await servir(join(REPO, 'evals', 'golden-site'));

await paso('init', () => node(RUN, 'cli/cli.mjs', 'init', `--url=${url}`, '--modo=clon', '--sin-instalar'));
await paso('config del eval (BUILD_CMD trivial, viewports 390/1440)', async () => {
  const cfg = JSON.parse(readFileSync(join(dir, 'config.json'), 'utf8'));
  cfg.BUILD_CMD = 'node -e ""'; cfg.VIEWPORTS = [390, 1440];
  writeFileSync(join(dir, 'config.json'), JSON.stringify(cfg, null, 2));
});
await paso('fase 1: capture', () => node(REPO, 'scripts/capture.mjs', `--dir=${dir}`));
await paso('gate 1', () => node(REPO, 'scripts/gate.mjs', '--fase=1', `--dir=${dir}`));
await paso('fase 2: tokens + sección hero', async () => {
  await node(REPO, 'scripts/extract-tokens.mjs', `--dir=${dir}`);
  for (const vp of [390, 1440])
    await node(REPO, 'scripts/extract-section.mjs', `--url=${url}`, '--selector=#hero', `--viewport=${vp}`,
      `--out=${join(dir, 'spec', `raw-hero-${vp}.json`)}`,
      `--shot=${join(dir, 'captura', 'secciones', `hero-${vp}.png`)}`);
});
await paso('diff hero contra sí mismo = 0% (sanidad del pipeline)', async () => {
  const shot = join(dir, 'captura', 'secciones', 'hero-1440.png');
  await node(REPO, 'scripts/diff-visual.mjs', shot, shot, `--json=${join(dir, 'verify-self.json')}`);
  const r = JSON.parse(readFileSync(join(dir, 'verify-self.json'), 'utf8'));
  if (r.porcentaje !== 0) throw new Error(`diff consigo mismo dio ${r.porcentaje}%`);
});
await paso('camino negativo: gate 4 rechaza ✅ sin auditor', async () => {
  writeFileSync(join(dir, 'LEDGER.md'), readFileSync(join(dir, 'LEDGER.md'), 'utf8') +
    '| hero | Hero | ✅ | spec/hero.md | src/Hero.tsx | - |\n');
  writeFileSync(join(dir, 'spec', 'hero.md'), ['## Identidad', '## Geometría', '## Tipografía y color',
    '## Contenido', '## Interacciones y animación', '## Responsive'].join('\n'));
  try {
    await node(REPO, 'scripts/gate.mjs', '--fase=4', `--dir=${dir}`);
    throw new Error('el gate NO bloqueó');
  } catch (e) {
    const salida = String(e.stdout ?? '') + String(e.stderr ?? '') + String(e.message);
    if (!/auto-aprueba|auditor/i.test(salida)) throw e;
  }
});
await paso('harvest con jsonl vacío no revienta', () => node(REPO, 'scripts/harvest.mjs', `--dir=${dir}`));

srv.close();
console.log(fallos ? `\nEVAL GOLDEN: ${fallos} fallo(s) — el cambio al arnés NO entra.` : '\nEVAL GOLDEN: OK');
process.exit(fallos ? 1 : 0);
