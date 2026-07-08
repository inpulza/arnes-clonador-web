#!/usr/bin/env node
// # RUN: npx arnes-clonador-web <init|doctor|update> [flags]
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8')).version;
const VENDOR = ['SKILL.md', 'fases', 'scripts', 'plantillas', 'referencias', 'examples/canonico-hero'];
const MARCADOR = '<!-- arnes-clonador-web -->';
const BLOQUE = `${MARCADOR}
## Arnés de clonado web
Lee \`arnes/SKILL.md\` y síguelo al pie de la letra. El estado del proyecto vive en \`_arnes/\`
(config.json, LEDGER.md, BITACORA.md, DECISIONES.md). Toda sesión nueva arranca leyendo esos archivos.
`;
const ADAPTADORES = ['CLAUDE.md', 'AGENTS.md', 'GEMINI.md', '.cursorrules', '.windsurf/rules/arnes-clonador-web.md'];

function leerArgs(argv) {
  const args = { _: [] };
  for (const a of argv) {
    if (a.startsWith('--')) { const [k, ...v] = a.slice(2).split('='); args[k] = v.length ? v.join('=') : true; }
    else args._.push(a);
  }
  return args;
}
const [cmd, ...resto] = process.argv.slice(2);
const args = leerArgs(resto);
const destino = process.cwd();
const morir = (msg, ayuda) => {
  console.error(`FAIL ${msg}`);
  if (ayuda) console.error(`  → Arreglo: ${ayuda}`);
  process.exit(2);
};

function copiarVendor(sobrescribir) {
  const raiz = join(destino, 'arnes');
  if (existsSync(raiz) && !sobrescribir) return;
  for (const v of VENDOR) {
    const origen = join(PKG, v);
    if (!existsSync(origen)) continue;
    cpSync(origen, join(raiz, v), { recursive: true, force: true });
  }
  writeFileSync(join(raiz, 'VERSION'), VERSION);
  console.log(`PASS arnes/ v${VERSION} instalado`);
}

function instalarAdaptadores() {
  for (const a of ADAPTADORES) {
    const ruta = join(destino, a);
    mkdirSync(dirname(ruta), { recursive: true });
    if (!existsSync(ruta)) { writeFileSync(ruta, BLOQUE); console.log(`PASS adaptador ${a} creado`); }
    else if (!readFileSync(ruta, 'utf8').includes(MARCADOR)) {
      appendFileSync(ruta, `\n${BLOQUE}`); console.log(`PASS adaptador ${a} ampliado (sin destruir contenido)`);
    } else console.log(`PASS adaptador ${a} ya instalado`);
  }
}

function init() {
  const url = String(args.url ?? '');
  if (!/^https?:\/\//.test(url))
    morir(`URL inválida u omitida: "${url}"`, 'Pasa --url=https://sitio-objetivo.com');
  const modo = String(args.modo ?? 'inspiracion');
  if (!['clon', 'inspiracion'].includes(modo)) morir(`Modo inválido "${modo}"`, '--modo=clon | --modo=inspiracion');
  const stack = String(args.stack ?? 'nextjs-tailwind');
  const viewports = String(args.viewports ?? '390,768,1440').split(',').map(Number);
  const st = join(destino, '_arnes');
  if (existsSync(st) && !args.forzar)
    morir('_arnes/ ya existe.', 'Usa --forzar para reinstalar plantillas de estado (NO borra captura/spec/verify).');
  copiarVendor(false);
  for (const d of ['captura', 'spec', 'verify/casos']) mkdirSync(join(st, d), { recursive: true });
  const cfg = JSON.parse(readFileSync(join(PKG, 'plantillas', 'config.json'), 'utf8'));
  const rutaCfg = join(st, 'config.json');
  if (existsSync(rutaCfg)) {
    try { Object.assign(cfg, JSON.parse(readFileSync(rutaCfg, 'utf8'))); }
    catch { console.log('AVISO config.json previo corrupto — se regenera desde plantilla'); }
  }
  Object.assign(cfg, { TARGET_URL: url, MODO: modo, STACK: stack, VIEWPORTS: viewports });
  writeFileSync(rutaCfg, JSON.stringify(cfg, null, 2));
  for (const f of ['LEDGER.md', 'BITACORA.md', 'DECISIONES.md'])
    if (!existsSync(join(st, f))) cpSync(join(PKG, 'plantillas', f), join(st, f));
  console.log('PASS _arnes/ creado');
  instalarAdaptadores();
  if (!args['sin-instalar']) {
    if (!existsSync(join(destino, 'package.json'))) execSync('npm init -y', { cwd: destino, stdio: 'pipe' });
    console.log('… instalando playwright + pixelmatch + pngjs (puede tardar)');
    execSync('npm install --save-dev playwright pixelmatch pngjs', { cwd: destino, stdio: 'inherit' });
    execSync('npx playwright install chromium', { cwd: destino, stdio: 'inherit' });
  }
  const fallos = doctor();
  if (fallos) {
    console.error(`\nInit terminó con ${fallos} problema(s) — corrígelos con los arreglos de arriba antes de empezar.`);
    process.exit(1);
  }
  console.log('\nSiguiente paso: abre tu agente y dile: "Continúa el clonado según el arnés (lee arnes/SKILL.md)."');
}

function doctor() {
  let fallos = 0;
  const check = (cond, ok, mal, arreglo) => {
    if (cond) console.log(`PASS ${ok}`);
    else { console.error(`FAIL ${mal}`); if (arreglo) console.error(`  → Arreglo: ${arreglo}`); fallos++; }
  };
  check(Number(process.versions.node.split('.')[0]) >= 20,
    `node ${process.versions.node}`, `node ${process.versions.node} < 20`, 'Instala Node 20+ (nvm install 20)');
  for (const f of ['arnes/SKILL.md', 'arnes/scripts/gate.mjs', 'arnes/scripts/capture.mjs',
    'arnes/plantillas/LEDGER.md', 'arnes/plantillas/prompt-auditor.md', 'arnes/plantillas/audit-report.md'])
    check(existsSync(join(destino, f)), `existe ${f}`, `falta ${f}`, 'npx arnes-clonador-web init (o update)');
  if (existsSync(join(destino, '_arnes'))) {
    for (const f of ['_arnes/config.json', '_arnes/LEDGER.md', '_arnes/BITACORA.md', '_arnes/DECISIONES.md'])
      check(existsSync(join(destino, f)), `existe ${f}`, `falta ${f}`, 'npx arnes-clonador-web init --forzar');
  } else console.log('AVISO _arnes/ no existe todavía (corre init)');
  if (!args['sin-deps'] && !args['sin-instalar']) {
    for (const dep of ['playwright', 'pixelmatch', 'pngjs'])
      check(existsSync(join(destino, 'node_modules', dep)), `dep ${dep}`, `falta dependencia ${dep}`,
        'npm install --save-dev playwright pixelmatch pngjs');
    try {
      execSync(`node -e "const {chromium}=require('playwright');const p=chromium.executablePath();if(!require('fs').existsSync(p))process.exit(1)"`,
        { cwd: destino, stdio: 'pipe' });
      console.log('PASS chromium instalado');
    } catch { console.error('FAIL chromium no instalado'); console.error('  → Arreglo: npx playwright install chromium'); fallos++; }
  }
  if (cmd === 'doctor') process.exit(fallos ? 1 : 0);
  return fallos;
}

function update() {
  if (!existsSync(join(destino, 'arnes')))
    morir('No hay arnes/ que actualizar aquí.', 'Corre primero: npx arnes-clonador-web init');
  copiarVendor(true);
  console.log(`PASS actualizado a v${VERSION}. _arnes/ intacto.`);
}

function ayuda() {
  console.log(`arnes-clonador-web v${VERSION}
Uso: npx arnes-clonador-web <comando>
  init    --url=https://… [--modo=clon|inspiracion] [--stack=…] [--viewports=390,768,1440] [--forzar] [--sin-instalar]
  doctor  [--sin-deps]     verifica entorno e integridad
  update                   actualiza arnes/ sin tocar _arnes/`);
  process.exit(cmd && cmd !== 'ayuda' ? 2 : 0);
}

({ init, doctor, update }[cmd] ?? ayuda)();
