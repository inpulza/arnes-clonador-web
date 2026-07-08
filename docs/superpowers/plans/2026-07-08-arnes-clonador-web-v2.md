# Arnés Clonador Web v2 — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir este repo en el paquete portable `arnes-clonador-web` (GitHub + npx) con motor determinista, fases con gates, auditor independiente y telemetría de ciclos, según el spec `docs/superpowers/specs/2026-07-08-arnes-clonador-web-v2-design.md`.

**Architecture:** Paquete de archivos planos (Markdown + Node ESM). Un CLI (`init/doctor/update`) vendoriza `arnes/` en el proyecto cliente y crea el estado `_arnes/`. Seis scripts deterministas hacen captura/extracción/diff/gates/cosecha; el modelo solo ejecuta la fase actual. Tests con `node --test` + Playwright contra un sitio golden local.

**Tech Stack:** Node ≥20 (ESM, node:test), Playwright (chromium), pixelmatch + pngjs. Cero frameworks.

**Working dir de TODO el plan:** la raíz de este repo (`metodologia-clonacion-web-agnostica/`). Todas las rutas son relativas a ella salvo que se indique. En Windows usar Git Bash para los comandos.

---

## Estructura de archivos final

```
metodologia-clonacion-web-agnostica/       (nombre npm: arnes-clonador-web)
├── package.json                ← bin, deps, type: module
├── .gitignore
├── SKILL.md                    ← entrada única (<100 líneas)
├── LEARNINGS.md                ← staging de aprendizajes
├── cli/cli.mjs                 ← init / doctor / update
├── scripts/
│   ├── _lib/salida.mjs         ← leerArgs, pass, fail
│   ├── _lib/config.mjs         ← cargarConfig con validación
│   ├── _lib/ledger.mjs         ← parseLedger
│   ├── _lib/ciclos.mjs         ← leerCiclos, analizarCiclos, CATEGORIAS
│   ├── capture.mjs             ← ground truth: screenshots+HTML+texto+secciones+assets
│   ├── extract-section.mjs     ← medición de UNA sección (+ screenshot de elemento)
│   ├── extract-tokens.mjs      ← design-tokens.json
│   ├── diff-visual.mjs         ← pixelmatch → PASS/FAIL + % + diff.png + json
│   ├── gate.mjs                ← validador entre fases (exit code)
│   └── harvest.mjs             ← ciclos.jsonl → resumen-ciclos.md
├── fases/01-captura.md … 05-close.md
├── plantillas/
│   ├── config.json, LEDGER.md, BITACORA.md, DECISIONES.md
│   ├── spec-de-seccion.md, prompt-auditor.md, audit-report.md
│   ├── qa-signal.md, caso-de-estudio.md, handoff.md
│   └── adaptadores/ (los genera el CLI; carpeta con README)
├── referencias/ (INDEX.md + 01…16)
├── examples/ (canonico-hero/, biblioteca/, casebooks/)
├── evals/ (golden-site/, servir.mjs, correr-eval.mjs, esperado.md)
├── tests/ (helpers/servidor.mjs + *.test.mjs)
└── _legado/                    ← contenido v1 del repo, se elimina en Task 14
```

**Convenciones fijadas (los tests las pinnean):**
- Rutas del LEDGER: columna `spec` relativa a `_arnes/`; columna `codigo` relativa a la raíz del proyecto cliente.
- Headings obligatorios de un spec de sección (gate fase 2 y plantilla DEBEN coincidir): `## Identidad`, `## Geometría`, `## Tipografía y color`, `## Contenido`, `## Interacciones y animación`, `## Responsive`.
- Estados LEDGER: `⬜` pendiente, `🔧` en construcción, `🔎` en verificación, `✅` verificada (solo la marca el auditor), `⛔` bloqueada.
- `ciclos.jsonl`: `{"seccion","intento","veredicto":"PASS|FAIL","fallos":[{"categoria","detalle"}],"correccion?","fecha"}`.
- Salida de scripts: líneas `PASS …` / `FAIL …` + `  → Arreglo: …`; exit 0 ok, 1 fallo de validación, 2 mal uso.

---

### Task 1: Preparar el repo (legado, package.json, deps, smoke test)

**Files:**
- Create: `package.json`, `.gitignore`, `tests/smoke.test.mjs`
- Move: `docs/01…12, skills/, connectors/, templates/, examples/, tools/, AGENTS.md, CHECKLIST.md, MANIFEST.md` → `_legado/`

- [ ] **Step 1: Mover el contenido v1 a `_legado/`** (queda como fuente para la consolidación de Task 14; `docs/superpowers/` NO se mueve)

```bash
mkdir -p _legado
git mv AGENTS.md CHECKLIST.md MANIFEST.md connectors skills templates examples tools _legado/
mkdir -p _legado/docs && for f in docs/0* docs/1*; do git mv "$f" _legado/docs/; done
```

- [ ] **Step 2: Crear `package.json`**

```json
{
  "name": "arnes-clonador-web",
  "version": "2.0.0",
  "description": "Arnés portable para clonar o inspirarse en webs con agentes de código: fases con gates, scripts deterministas y auditor independiente.",
  "type": "module",
  "bin": { "arnes-clonador-web": "cli/cli.mjs" },
  "engines": { "node": ">=20" },
  "scripts": {
    "test": "node --test tests/",
    "eval": "node evals/correr-eval.mjs"
  },
  "dependencies": {
    "pixelmatch": "^6.0.0",
    "pngjs": "^7.0.0",
    "playwright": "^1.50.0"
  }
}
```

- [ ] **Step 3: Crear `.gitignore`**

```
node_modules/
_arnes*/
*.tmp
.eval-run/
```

- [ ] **Step 4: Instalar deps y browser**

Run: `npm install && npx playwright install chromium`
Expected: sin errores (la descarga de chromium tarda).

- [ ] **Step 5: Smoke test** — `tests/smoke.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';

test('node test runner funciona', () => { assert.equal(1 + 1, 2); });
```

Run: `npm test`
Expected: `pass 1`

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: reestructura base — legado a _legado/, package arnes-clonador-web"
```

---

### Task 2: Librería interna `_lib` (salida + config) [TDD]

**Files:**
- Create: `scripts/_lib/salida.mjs`, `scripts/_lib/config.mjs`, `plantillas/config.json`
- Test: `tests/lib.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/lib.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leerArgs } from '../scripts/_lib/salida.mjs';
import { cargarConfig } from '../scripts/_lib/config.mjs';

test('leerArgs parsea --k=v, --flag y posicionales', () => {
  const a = leerArgs(['uno', '--fase=2', '--forzar', 'dos']);
  assert.deepEqual(a._, ['uno', 'dos']);
  assert.equal(a.fase, '2');
  assert.equal(a.forzar, true);
});

test('cargarConfig: error accionable si no existe', () => {
  assert.throws(() => cargarConfig(join(tmpdir(), 'no-existe-xyz')), /init/);
});

test('cargarConfig: rechaza campos faltantes y MODO inválido', () => {
  const dir = mkdtempSync(join(tmpdir(), 'arnes-'));
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ TARGET_URL: 'https://x.com' }));
  assert.throws(() => cargarConfig(dir), /Campos faltantes.*MODO/);
  writeFileSync(join(dir, 'config.json'), JSON.stringify(
    { TARGET_URL: 'https://x.com', MODO: 'copiar', STACK: 's', VIEWPORTS: [390] }));
  assert.throws(() => cargarConfig(dir), /MODO inválido/);
});

test('cargarConfig: acepta config válido y aplica defaults', () => {
  const dir = mkdtempSync(join(tmpdir(), 'arnes-'));
  writeFileSync(join(dir, 'config.json'), JSON.stringify(
    { TARGET_URL: 'https://x.com', MODO: 'inspiracion', STACK: 'nextjs-tailwind', VIEWPORTS: [390, 1440] }));
  const cfg = cargarConfig(dir);
  assert.equal(cfg.UMBRAL_DIFF, 3);
  assert.deepEqual(cfg.VIEWPORTS, [390, 1440]);
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL (módulos no existen).

- [ ] **Step 3: Implementar `scripts/_lib/salida.mjs`**

```js
// # READ: librería interna. Los scripts la importan; no se ejecuta directamente.
export function leerArgs(argv = process.argv.slice(2)) {
  const args = { _: [] };
  for (const a of argv) {
    if (a.startsWith('--')) {
      const [k, ...v] = a.slice(2).split('=');
      args[k] = v.length ? v.join('=') : true;
    } else args._.push(a);
  }
  return args;
}

export function pass(msg) { console.log(`PASS ${msg}`); }

export function fail(msg, arreglo) {
  console.error(`FAIL ${msg}`);
  if (arreglo) console.error(`  → Arreglo: ${arreglo}`);
}
```

- [ ] **Step 4: Implementar `scripts/_lib/config.mjs`**

```js
// # READ: librería interna. Carga y valida _arnes/config.json.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const OBLIGATORIOS = ['TARGET_URL', 'MODO', 'STACK', 'VIEWPORTS'];
const MODOS = ['clon', 'inspiracion'];

export function cargarConfig(dirArnes = '_arnes') {
  const ruta = join(dirArnes, 'config.json');
  let raw;
  try { raw = readFileSync(ruta, 'utf8'); }
  catch { throw new Error(`No existe ${ruta}. Corre: npx arnes-clonador-web init`); }
  let cfg;
  try { cfg = JSON.parse(raw); }
  catch (e) { throw new Error(`${ruta} no es JSON válido: ${e.message}`); }
  const faltan = OBLIGATORIOS.filter(c =>
    cfg[c] === undefined || cfg[c] === '' || (Array.isArray(cfg[c]) && cfg[c].length === 0));
  if (faltan.length)
    throw new Error(`Campos faltantes en ${ruta}: ${faltan.join(', ')}. Obligatorios: ${OBLIGATORIOS.join(', ')}`);
  if (!MODOS.includes(cfg.MODO))
    throw new Error(`MODO inválido "${cfg.MODO}". Valores permitidos: ${MODOS.join(' | ')}`);
  cfg.UMBRAL_DIFF ??= 3;
  cfg.SRC_DIR ??= 'src';
  cfg.BUILD_CMD ??= 'npm run build';
  return cfg;
}
```

- [ ] **Step 5: Crear `plantillas/config.json`**

```json
{
  "TARGET_URL": "",
  "MODO": "inspiracion",
  "STACK": "nextjs-tailwind",
  "VIEWPORTS": [390, 768, 1440],
  "UMBRAL_DIFF": 3,
  "SRC_DIR": "src",
  "BUILD_CMD": "npm run build"
}
```

- [ ] **Step 6: Verificar que pasa** — Run: `npm test` — Expected: PASS todos.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: _lib (args/salida/config) + plantilla config.json"
```

---

### Task 3: Plantillas de estado + parser del LEDGER [TDD]

**Files:**
- Create: `plantillas/LEDGER.md`, `plantillas/BITACORA.md`, `plantillas/DECISIONES.md`, `scripts/_lib/ledger.mjs`
- Test: `tests/ledger.test.mjs`

- [ ] **Step 1: Crear `plantillas/LEDGER.md`**

```markdown
# LEDGER — registro de secciones

APROBADO_SPECS: no
<!-- El humano cambia "no" por "sí" tras revisar los specs (checkpoint fase 2→3). -->

Estados: ⬜ pendiente | 🔧 en construcción | 🔎 en verificación | ✅ verificada (solo el auditor) | ⛔ bloqueada (decide humano)
Rutas: `spec` relativa a `_arnes/`; `codigo` relativa a la raíz del proyecto.

| id | seccion | estado | spec | codigo | evidencia |
|----|---------|--------|------|--------|-----------|
```

- [ ] **Step 2: Crear `plantillas/BITACORA.md`**

```markdown
# BITÁCORA — append-only. Nunca edites entradas anteriores.

Plantilla de entrada (cópiala tal cual y rellena):

```
## [fecha ISO] [herramienta/modelo] — [fase N]
**Qué se hizo:**
**Decisiones:** (o "ninguna")
**Pendientes/bugs:** (o "ninguno")
**Archivos tocados:**
**Evidencia:** (pega la salida PASS/FAIL de los scripts, no afirmaciones)
```

---
```

- [ ] **Step 3: Crear `plantillas/DECISIONES.md`**

```markdown
# DECISIONES — registro inmutable. Se añade, jamás se borra ni se revierte sin decisión humana.

Formato: `- [fecha] [seccion|global] DECISIÓN — porqué`

Ejemplo: `- [2026-07-10] hero Se usó grid y no flex para las 3 columnas — el original colapsa a 1 col con grid-template.`

---
```

- [ ] **Step 4: Test que falla** — `tests/ledger.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseLedger } from '../scripts/_lib/ledger.mjs';

function ledgerTmp(texto) {
  const dir = mkdtempSync(join(tmpdir(), 'ledger-'));
  writeFileSync(join(dir, 'LEDGER.md'), texto);
  return dir;
}

test('parseLedger lee filas, estados y flag de aprobación', () => {
  const dir = ledgerTmp(`# LEDGER
APROBADO_SPECS: sí
| id | seccion | estado | spec | codigo | evidencia |
|----|---------|--------|------|--------|-----------|
| hero | Hero principal | ✅ | spec/hero.md | src/components/Hero.tsx | verify/hero-audit.md |
| faq | Preguntas | ⬜ | spec/faq.md | - | - |
`);
  const l = parseLedger(dir);
  assert.equal(l.aprobado, true);
  assert.equal(l.secciones.length, 2);
  assert.deepEqual(l.secciones[0],
    { id: 'hero', nombre: 'Hero principal', estado: '✅', spec: 'spec/hero.md',
      codigo: 'src/components/Hero.tsx', evidencia: 'verify/hero-audit.md' });
});

test('parseLedger: sin aprobación y sin filas', () => {
  const l = parseLedger(ledgerTmp('# LEDGER\nAPROBADO_SPECS: no\n'));
  assert.equal(l.aprobado, false);
  assert.equal(l.secciones.length, 0);
});
```

- [ ] **Step 5: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 6: Implementar `scripts/_lib/ledger.mjs`**

```js
// # READ: librería interna. Parsea _arnes/LEDGER.md.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ESTADOS = ['⬜', '🔧', '🔎', '✅', '⛔'];

export function parseLedger(dirArnes) {
  const texto = readFileSync(join(dirArnes, 'LEDGER.md'), 'utf8');
  const aprobado = /APROBADO_SPECS:\s*s[ií]/i.test(texto);
  const secciones = [];
  for (const linea of texto.split('\n')) {
    const m = linea.match(/^\|\s*([a-z0-9-]+)\s*\|([^|]*)\|\s*(⬜|🔧|🔎|✅|⛔)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|/u);
    if (m && m[1] !== 'id') {
      secciones.push({
        id: m[1], nombre: m[2].trim(), estado: m[3],
        spec: m[4].trim(), codigo: m[5].trim(), evidencia: m[6].trim(),
      });
    }
  }
  return { aprobado, secciones };
}
```

- [ ] **Step 7: Verificar que pasa** — Run: `npm test` — Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: plantillas de estado + parser del LEDGER"
```

---

### Task 4: `diff-visual.mjs` [TDD]

**Files:**
- Create: `scripts/diff-visual.mjs`
- Test: `tests/diff-visual.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/diff-visual.test.mjs` (genera PNGs con pngjs y corre el script como proceso hijo):

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';

function png(ruta, w, h, rgb, parche) {
  const img = new PNG({ width: w, height: h });
  for (let i = 0; i < w * h; i++) {
    img.data[i * 4] = rgb[0]; img.data[i * 4 + 1] = rgb[1];
    img.data[i * 4 + 2] = rgb[2]; img.data[i * 4 + 3] = 255;
  }
  if (parche) for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const i = (y * w + x) * 4; img.data[i] = 255; img.data[i + 1] = 0; img.data[i + 2] = 0;
  }
  writeFileSync(ruta, PNG.sync.write(img));
}

function correr(args) {
  try {
    return { out: execFileSync('node', ['scripts/diff-visual.mjs', ...args], { encoding: 'utf8' }), code: 0 };
  } catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.status }; }
}

test('imágenes iguales → PASS, exit 0, json con veredicto', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diff-'));
  png(join(dir, 'a.png'), 100, 100, [10, 20, 30]);
  png(join(dir, 'b.png'), 100, 100, [10, 20, 30]);
  const r = correr([join(dir, 'a.png'), join(dir, 'b.png'), `--json=${join(dir, 'r.json')}`]);
  assert.equal(r.code, 0);
  assert.match(r.out, /PASS diff 0%/);
  assert.equal(JSON.parse(readFileSync(join(dir, 'r.json'), 'utf8')).veredicto, 'PASS');
});

test('parche del 4% con umbral 3 → FAIL, exit 1, escribe diff.png', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diff-'));
  png(join(dir, 'a.png'), 100, 100, [10, 20, 30]);
  png(join(dir, 'b.png'), 100, 100, [10, 20, 30], true); // 400 px = 4%
  const r = correr([join(dir, 'a.png'), join(dir, 'b.png'), '--umbral=3', `--salida=${join(dir, 'd.png')}`]);
  assert.equal(r.code, 1);
  assert.match(r.out, /FAIL diff 4% > 3%/);
  assert.ok(existsSync(join(dir, 'd.png')));
});

test('dimensiones distintas → rellena con blanco y lo anota en el json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diff-'));
  png(join(dir, 'a.png'), 100, 100, [10, 20, 30]);
  png(join(dir, 'b.png'), 100, 90, [10, 20, 30]);
  correr([join(dir, 'a.png'), join(dir, 'b.png'), '--umbral=99', `--json=${join(dir, 'r.json')}`]);
  assert.match(JSON.parse(readFileSync(join(dir, 'r.json'), 'utf8')).nota, /dimensiones distintas/);
});

test('sin argumentos → exit 2 con uso', () => {
  const r = correr([]);
  assert.equal(r.code, 2);
  assert.match(r.out, /Uso:/);
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/diff-visual.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/diff-visual.mjs <original.png> <clon.png> [--umbral=3] [--salida=diff.png] [--json=r.json]
// Compara dos PNG y falla si el % de píxeles distintos supera el umbral.
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { leerArgs, pass, fail } from './_lib/salida.mjs';

const args = leerArgs();
const [rutaA, rutaB] = args._;
if (!rutaA || !rutaB) {
  fail('Faltan argumentos.', 'Uso: node diff-visual.mjs original.png clon.png [--umbral=3] [--salida=diff.png] [--json=r.json]');
  process.exit(2);
}
function leerPng(ruta) {
  try { return PNG.sync.read(readFileSync(ruta)); }
  catch (e) { fail(`No pude leer ${ruta}: ${e.message}`, 'Verifica que exista y sea un PNG válido.'); process.exit(2); }
}
const a = leerPng(rutaA), b = leerPng(rutaB);
const width = Math.max(a.width, b.width), height = Math.max(a.height, b.height);
const distintas = a.width !== b.width || a.height !== b.height;
function lienzo(img) {
  if (img.width === width && img.height === height) return img;
  const out = new PNG({ width, height });
  out.data.fill(255);
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
  return out;
}
const diff = new PNG({ width, height });
const nDistintos = pixelmatch(lienzo(a).data, lienzo(b).data, diff.data, width, height, { threshold: 0.1 });
const porcentaje = +((100 * nDistintos) / (width * height)).toFixed(2);
const umbral = Number(args.umbral ?? 3);
const veredicto = porcentaje <= umbral ? 'PASS' : 'FAIL';
if (args.salida) writeFileSync(String(args.salida), PNG.sync.write(diff));
if (args.json) writeFileSync(String(args.json), JSON.stringify({
  original: rutaA, clon: rutaB, porcentaje, umbral, veredicto,
  dimensiones: { width, height },
  nota: distintas ? 'dimensiones distintas: la imagen menor se rellenó con blanco' : undefined,
}, null, 2));
if (veredicto === 'PASS') pass(`diff ${porcentaje}% <= ${umbral}%`);
else fail(`diff ${porcentaje}% > ${umbral}%`,
  args.salida ? `Revisa la imagen diff: ${args.salida}` : 'Pasa --salida=diff.png para ver dónde difiere.');
process.exit(veredicto === 'PASS' ? 0 : 1);
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: diff-visual con umbral, imagen diff y reporte json"
```

---

### Task 5: Telemetría de ciclos + `harvest.mjs` [TDD]

**Files:**
- Create: `scripts/_lib/ciclos.mjs`, `scripts/harvest.mjs`
- Test: `tests/harvest.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/harvest.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { analizarCiclos } from '../scripts/_lib/ciclos.mjs';

function fixture(lineas, casos = []) {
  const dir = mkdtempSync(join(tmpdir(), 'ciclos-'));
  mkdirSync(join(dir, 'verify', 'casos'), { recursive: true });
  writeFileSync(join(dir, 'verify', 'ciclos.jsonl'), lineas.map(JSON.stringify).join('\n') + '\n');
  for (const c of casos) writeFileSync(join(dir, 'verify', 'casos', `${c}.md`), '# caso');
  return dir;
}

const CICLOS = [
  { seccion: 'hero', intento: 1, veredicto: 'FAIL', fallos: [{ categoria: 'espaciado', detalle: 'gap 24 vs 32' }], fecha: '2026-07-10' },
  { seccion: 'hero', intento: 2, veredicto: 'PASS', fallos: [], fecha: '2026-07-10' },
  { seccion: 'faq', intento: 1, veredicto: 'FAIL', fallos: [{ categoria: 'espaciado', detalle: 'x' }, { categoria: 'interaccion', detalle: 'acordeon' }], fecha: '2026-07-11' },
  { seccion: 'faq', intento: 2, veredicto: 'FAIL', fallos: [{ categoria: 'interaccion', detalle: 'sigue' }], fecha: '2026-07-11' },
];

test('analizarCiclos: categorías, dos-ciclos, bloqueadas y casos faltantes', () => {
  const an = analizarCiclos(fixture(CICLOS));
  assert.equal(an.porCategoria.espaciado, 2);
  assert.deepEqual(an.dosCiclos, ['hero']);
  assert.deepEqual(an.bloqueadas, [{ seccion: 'faq', resuelta: false }]);
  assert.deepEqual(an.casosFaltantes, ['faq']);
});

test('analizarCiclos: caso de estudio presente → sin faltantes', () => {
  const an = analizarCiclos(fixture(CICLOS, ['faq']));
  assert.deepEqual(an.casosFaltantes, []);
});

test('harvest genera resumen-ciclos.md con candidatos a learning', () => {
  const dir = fixture(CICLOS, ['faq']);
  execFileSync('node', ['scripts/harvest.mjs', `--dir=${dir}`], { encoding: 'utf8' });
  const md = readFileSync(join(dir, 'verify', 'resumen-ciclos.md'), 'utf8');
  assert.match(md, /espaciado.*2/);            // categoría más frecuente
  assert.match(md, /faq/);                     // bloqueada listada
  assert.match(md, /Candidatos a learning/);
});

test('harvest tolera jsonl con líneas corruptas', () => {
  const dir = fixture(CICLOS);
  writeFileSync(join(dir, 'verify', 'ciclos.jsonl'), '{"seccion":"hero"\nNO-JSON\n', { flag: 'a' });
  const out = execFileSync('node', ['scripts/harvest.mjs', `--dir=${dir}`], { encoding: 'utf8' });
  assert.match(out, /ignorada/);
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/_lib/ciclos.mjs`**

```js
// # READ: librería interna. Lee y analiza _arnes/verify/ciclos.jsonl.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const CATEGORIAS = ['medida', 'espaciado', 'tipografia', 'color-token', 'overflow-mobile',
  'variante-responsive', 'animacion-scroll', 'interaccion', 'asset-faltante', 'svg-roto',
  'solapamiento', 'navegacion', 'otro'];

export function leerCiclos(dirArnes) {
  const ruta = join(dirArnes, 'verify', 'ciclos.jsonl');
  if (!existsSync(ruta)) return { ciclos: [], avisos: [`No existe ${ruta} — aún no hay auditorías registradas.`] };
  const ciclos = [], avisos = [];
  readFileSync(ruta, 'utf8').split('\n').forEach((l, i) => {
    const t = l.trim();
    if (!t) return;
    try { ciclos.push(JSON.parse(t)); }
    catch { avisos.push(`Línea ${i + 1} de ciclos.jsonl no es JSON válido — ignorada`); }
  });
  return { ciclos, avisos };
}

export function analizarCiclos(dirArnes) {
  const { ciclos, avisos } = leerCiclos(dirArnes);
  const porCategoria = {}, porSeccion = {};
  for (const c of ciclos) {
    if (!c.seccion || !c.veredicto) continue;
    (porSeccion[c.seccion] ??= []).push(c);
    for (const f of c.fallos ?? []) porCategoria[f.categoria] = (porCategoria[f.categoria] ?? 0) + 1;
  }
  const bloqueadas = [], dosCiclos = [];
  for (const [seccion, lista] of Object.entries(porSeccion)) {
    const orden = [...lista].sort((a, b) => (a.intento ?? 0) - (b.intento ?? 0));
    const fails = orden.filter(c => c.veredicto === 'FAIL').length;
    const resuelta = orden.at(-1)?.veredicto === 'PASS';
    if (fails >= 2) bloqueadas.push({ seccion, resuelta });
    else if (fails === 1 && resuelta) dosCiclos.push(seccion);
  }
  const casosFaltantes = bloqueadas
    .filter(b => !existsSync(join(dirArnes, 'verify', 'casos', `${b.seccion}.md`)))
    .map(b => b.seccion);
  return { ciclos, avisos, porCategoria, dosCiclos, bloqueadas, casosFaltantes };
}
```

- [ ] **Step 4: Implementar `scripts/harvest.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/harvest.mjs [--dir=_arnes]
// Fase 05: agrega ciclos.jsonl + casos/ → _arnes/verify/resumen-ciclos.md
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { leerArgs, pass } from './_lib/salida.mjs';
import { analizarCiclos } from './_lib/ciclos.mjs';

const args = leerArgs();
const dir = String(args.dir ?? '_arnes');
const an = analizarCiclos(dir);
for (const a of an.avisos) console.error(`AVISO ${a}`);

const cat = Object.entries(an.porCategoria).sort((a, b) => b[1] - a[1]);
const candidatos = cat.filter(([, n]) => n >= 2)
  .map(([c, n]) => `- **${c}** (${n} apariciones): revisar si amerita check en script > ítem de checklist > referencia.`);

const md = `# Resumen de ciclos QA
Generado por harvest.mjs — ${an.ciclos.length} ciclos registrados.

## Fallos por categoría
| categoría | apariciones |
|-----------|-------------|
${cat.map(([c, n]) => `| ${c} | ${n} |`).join('\n') || '| (ninguno) | - |'}

## Secciones que necesitaron 2 ciclos (FAIL→fix→PASS)
${an.dosCiclos.map(s => `- ${s}`).join('\n') || '- (ninguna)'}

## Secciones bloqueadas (⛔, 2+ FAIL)
${an.bloqueadas.map(b => `- ${b.seccion} — ${b.resuelta ? 'resuelta después' : 'SIN resolver'} — caso de estudio: ${an.casosFaltantes.includes(b.seccion) ? '❌ FALTA (obligatorio para cerrar fase 5)' : '✅ verify/casos/' + b.seccion + '.md'}`).join('\n') || '- (ninguna)'}

## Candidatos a learning (categorías con ≥2 apariciones)
${candidatos.join('\n') || '- (ninguno)'}

> Siguiente paso humano: revisar candidatos y promover a LEARNINGS.md del paquete
> (jerarquía: check en script > ítem de checklist > referencia).
`;
writeFileSync(join(dir, 'verify', 'resumen-ciclos.md'), md);
pass(`resumen escrito en ${join(dir, 'verify', 'resumen-ciclos.md')} (${an.ciclos.length} ciclos, ${an.bloqueadas.length} bloqueadas)`);
```

- [ ] **Step 5: Verificar que pasa** — Run: `npm test` — Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: telemetría de ciclos QA + harvest (resumen de patrones)"
```

---

### Task 6: Golden site + servidor estático de tests

**Files:**
- Create: `evals/golden-site/index.html`, `evals/golden-site/styles.css`, `evals/servir.mjs`, `tests/helpers/servidor.mjs`
- Test: `tests/golden-site.test.mjs`

- [ ] **Step 1: Crear `tests/helpers/servidor.mjs`**

```js
// # READ: helper de tests y evals. Sirve una carpeta estática en un puerto libre.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

export function servir(raiz, puerto = 0) {
  const srv = createServer(async (req, res) => {
    try {
      let ruta = normalize(decodeURIComponent(req.url.split('?')[0]));
      if (ruta === '/' || ruta === '\\') ruta = '/index.html';
      const data = await readFile(join(raiz, ruta));
      res.writeHead(200, { 'content-type': MIME[extname(ruta)] ?? 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404); res.end('no encontrado'); }
  });
  return new Promise(r => srv.listen(puerto, () =>
    r({ srv, url: `http://localhost:${srv.address().port}` })));
}
```

- [ ] **Step 2: Crear `evals/servir.mjs`** (para correr el golden a mano)

```js
#!/usr/bin/env node
// # RUN: node evals/servir.mjs  → sirve el golden-site en http://localhost:4999
import { servir } from '../tests/helpers/servidor.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), 'golden-site');
const { url } = await servir(raiz, 4999);
console.log(`Golden site sirviendo en ${url} — Ctrl+C para parar`);
```

- [ ] **Step 3: Crear `evals/golden-site/index.html`** — sitio determinista (sin fuentes externas, sin animaciones). Incluye a propósito: un nodo oculto (variante mobile, para probar el filtro de visibilidad), un SVG inline (para probar la Ley 7) y textos de ≥8 palabras (para probar el detector de copy literal):

```html
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Golden Site — Estudio Aurora</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<header id="cabecera">
  <span class="logo">Aurora</span>
  <nav><a href="#hero">Inicio</a><a href="#caracteristicas">Servicios</a><a href="#testimonio">Clientes</a></nav>
</header>
<main>
  <section id="hero">
    <h1>Diseñamos espacios que cuentan la historia de tu marca</h1>
    <p class="sub">Estudio de arquitectura interior con quince años creando oficinas y comercios memorables.</p>
    <p class="solo-movil">Versión corta para móvil que no debe medirse en desktop.</p>
    <a class="cta" href="#contacto">Agenda una visita</a>
  </section>
  <section id="caracteristicas">
    <h2>Lo que hacemos</h2>
    <div class="tarjetas">
      <article class="tarjeta">
        <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="#2b6cb0"/></svg>
        <h3>Interiorismo</h3><p>Proyectos llave en mano para oficinas y locales comerciales de cualquier tamaño.</p>
      </article>
      <article class="tarjeta destacada">
        <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#d69e2e"/></svg>
        <h3>Mobiliario</h3><p>Piezas a medida fabricadas con maderas certificadas y herrajes europeos de primera.</p>
      </article>
      <article class="tarjeta">
        <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><polygon points="12,3 21,21 3,21" fill="#2f855a"/></svg>
        <h3>Iluminación</h3><p>Estudios lumínicos que transforman la percepción del espacio y reducen el consumo.</p>
      </article>
    </div>
  </section>
  <section id="testimonio">
    <blockquote>“El equipo de Aurora entendió nuestra cultura y la convirtió en un espacio que enamora a cada visitante.”</blockquote>
    <cite>— Marta Ruiz, Directora de Operaciones</cite>
  </section>
</main>
<footer id="contacto">
  <p>Estudio Aurora · Calle Ficticia 123 · hola@ejemplo-aurora.test</p>
</footer>
</body>
</html>
```

- [ ] **Step 4: Crear `evals/golden-site/styles.css`**

```css
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: Georgia, 'Times New Roman', serif; color: #1a202c; background: #ffffff; }
#cabecera { display: flex; justify-content: space-between; align-items: center;
  padding: 18px 48px; background: #1a202c; position: sticky; top: 0; }
.logo { color: #f6e05e; font-size: 22px; font-weight: 700; letter-spacing: 2px; }
#cabecera nav a { color: #e2e8f0; text-decoration: none; margin-left: 28px; font-size: 15px; }
#hero { display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 96px 24px 88px; background: linear-gradient(160deg, #ebf8ff 0%, #fefcbf 100%); gap: 20px; }
#hero h1 { font-size: 44px; line-height: 1.2; max-width: 720px; font-weight: 700; }
#hero .sub { font-size: 18px; color: #4a5568; max-width: 560px; line-height: 1.5; }
.solo-movil { display: none; }
.cta { background: #2b6cb0; color: #ffffff; padding: 14px 32px; border-radius: 28px;
  text-decoration: none; font-size: 16px; }
#caracteristicas { padding: 80px 48px; }
#caracteristicas h2 { font-size: 32px; text-align: center; margin-bottom: 40px; }
.tarjetas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; max-width: 960px; margin: 0 auto; }
.tarjeta { border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px; display: flex;
  flex-direction: column; gap: 12px; background: #ffffff; }
.tarjeta.destacada { background: #fffff0; border-color: #d69e2e; }
.tarjeta h3 { font-size: 20px; } .tarjeta p { font-size: 15px; color: #4a5568; line-height: 1.5; }
#testimonio { padding: 72px 24px; background: #1a202c; color: #edf2f7; text-align: center; }
#testimonio blockquote { font-size: 24px; font-style: italic; max-width: 680px; margin: 0 auto 16px; line-height: 1.4; }
#testimonio cite { color: #a0aec0; font-size: 15px; }
footer { padding: 32px 48px; text-align: center; color: #4a5568; font-size: 14px; background: #f7fafc; }
@media (max-width: 810px) {
  .tarjetas { grid-template-columns: 1fr; }
  #hero h1 { font-size: 30px; }
  .sub { display: none; }
  .solo-movil { display: block; font-size: 16px; color: #4a5568; }
}
```

- [ ] **Step 5: Test smoke** — `tests/golden-site.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { servir } from './helpers/servidor.mjs';

test('el golden site sirve index y css', async () => {
  const { srv, url } = await servir('evals/golden-site');
  const html = await (await fetch(url + '/')).text();
  assert.match(html, /Estudio Aurora/);
  const css = await fetch(url + '/styles.css');
  assert.equal(css.status, 200);
  srv.close();
});
```

Run: `npm test` — Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: golden site determinista + servidor estático para tests/evals"
```

---

### Task 7: `capture.mjs` [integración]

**Files:**
- Create: `scripts/capture.mjs`
- Test: `tests/capture.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/capture.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

test('capture congela ground truth (screenshots, html, texto, secciones, assets)', async () => {
  const { srv, url } = await servir('evals/golden-site');
  const dir = mkdtempSync(join(tmpdir(), 'cap-'));
  execFileSync('node', ['scripts/capture.mjs', `--url=${url}`, `--dir=${dir}`, '--viewports=390,1440'],
    { encoding: 'utf8', timeout: 120000 });
  for (const f of ['captura/original-390.png', 'captura/original-1440.png',
    'captura/pagina.html', 'captura/texto.txt', 'captura/secciones.json', 'captura/assets/manifest.json'])
    assert.ok(existsSync(join(dir, f)), `falta ${f}`);
  const secciones = JSON.parse(readFileSync(join(dir, 'captura/secciones.json'), 'utf8'));
  const ids = secciones.map(s => s.selector);
  assert.ok(ids.includes('#hero') && ids.includes('#caracteristicas') && ids.includes('#testimonio'),
    `inventario incompleto: ${ids.join(', ')}`);
  assert.match(readFileSync(join(dir, 'captura/texto.txt'), 'utf8'), /Diseñamos espacios/);
  srv.close();
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/capture.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/capture.mjs [--url=...] [--dir=_arnes] [--viewports=390,768,1440]
// Fase 01: congela la ground truth del original. Sin --url usa TARGET_URL de config.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { leerArgs, pass, fail } from './_lib/salida.mjs';
import { cargarConfig } from './_lib/config.mjs';

const args = leerArgs();
const dir = String(args.dir ?? '_arnes');
let cfg = null;
try { cfg = cargarConfig(dir); } catch (e) {
  if (!args.url) { fail(e.message); process.exit(2); }
}
const url = String(args.url ?? cfg.TARGET_URL);
const viewports = args.viewports
  ? String(args.viewports).split(',').map(Number)
  : (cfg?.VIEWPORTS ?? [390, 768, 1440]);
const capDir = join(dir, 'captura');
mkdirSync(join(capDir, 'assets'), { recursive: true });

async function autoscroll(page) {
  await page.evaluate(async () => {
    await new Promise(fin => {
      let total = 0;
      const paso = () => {
        window.scrollBy(0, 600); total += 600;
        if (total >= document.body.scrollHeight) { window.scrollTo(0, 0); setTimeout(fin, 400); }
        else setTimeout(paso, 120);
      };
      paso();
    });
  });
}

const inventariarSecciones = () => {
  const raiz = document.querySelector('main') ?? document.body;
  const hijos = [...raiz.children];
  return hijos.filter(el => {
    const r = el.getBoundingClientRect(), st = getComputedStyle(el);
    return r.height > 80 && st.display !== 'none' && st.visibility !== 'hidden';
  }).map((el, i) => ({
    orden: i + 1,
    selector: el.id ? `#${el.id}`
      : `${raiz === document.body ? 'body' : 'main'} > ${el.tagName.toLowerCase()}:nth-child(${hijos.indexOf(el) + 1})`,
    tag: el.tagName.toLowerCase(),
    alturaPx: Math.round(el.getBoundingClientRect().height),
    texto: (el.innerText ?? '').trim().slice(0, 80).replace(/\s+/g, ' '),
  }));
};

const listarAssets = () => {
  const urls = new Set();
  document.querySelectorAll('img').forEach(i => { if (i.currentSrc) urls.add(i.currentSrc); });
  document.querySelectorAll('*').forEach(el => {
    const bg = getComputedStyle(el).backgroundImage;
    const m = bg && bg.match(/url\("?[^")]+"?\)/g);
    if (m) m.forEach(u => {
      const limpio = u.replace(/^url\("?/, '').replace(/"?\)$/, '');
      if (/^https?:/.test(limpio)) urls.add(limpio);
    });
  });
  return [...urls].slice(0, 100);
};

async function descargar(page, url, carpeta, i) {
  try {
    const resp = await page.request.get(url, { timeout: 20000 });
    if (!resp.ok()) return { url, error: `HTTP ${resp.status()}` };
    const base = url.split('/').pop().split('?')[0].replace(/[^\w.-]/g, '_').slice(-80) || 'asset';
    const archivo = `${String(i).padStart(2, '0')}-${base}`;
    writeFileSync(join(carpeta, archivo), await resp.body());
    return { url, archivo };
  } catch (e) { return { url, error: String(e.message).slice(0, 120) }; }
}

const browser = await chromium.launch();
try {
  const mayor = Math.max(...viewports);
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp, height: 900 } });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await autoscroll(page);
    await page.screenshot({ path: join(capDir, `original-${vp}.png`), fullPage: true });
    if (vp === mayor) {
      writeFileSync(join(capDir, 'pagina.html'), await page.content());
      writeFileSync(join(capDir, 'texto.txt'), await page.evaluate(() => document.body.innerText));
      writeFileSync(join(capDir, 'secciones.json'),
        JSON.stringify(await page.evaluate(inventariarSecciones), null, 2));
      const assets = await page.evaluate(listarAssets);
      const manifest = [];
      for (let i = 0; i < assets.length; i++)
        manifest.push(await descargar(page, assets[i], join(capDir, 'assets'), i));
      writeFileSync(join(capDir, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 2));
    }
    await page.close();
    pass(`captura viewport ${vp}px`);
  }
} catch (e) {
  fail(`captura falló: ${e.message}`, 'Verifica la URL, tu red y que chromium esté instalado (npx playwright install chromium).');
  await browser.close();
  process.exit(1);
}
await browser.close();
pass(`ground truth congelada en ${capDir}`);
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS (tarda ~20s por Playwright).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: capture — ground truth congelada multi-viewport con inventario y assets"
```

---

### Task 8: `extract-section.mjs` [integración]

**Files:**
- Create: `scripts/extract-section.mjs`
- Test: `tests/extract-section.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/extract-section.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

function correr(args) {
  try { return { out: execFileSync('node', ['scripts/extract-section.mjs', ...args], { encoding: 'utf8', timeout: 60000 }), code: 0 }; }
  catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.status }; }
}

test('rechaza body/html y exige selector', () => {
  assert.equal(correr(['--url=http://x.test']).code, 2);
  const r = correr(['--url=http://x.test', '--selector=body']);
  assert.equal(r.code, 2);
  assert.match(r.out, /prohibid/i);
});

test('extrae geometría, tipografía completa, svg, y filtra nodos ocultos', async () => {
  const { srv, url } = await servir('evals/golden-site');
  const dir = mkdtempSync(join(tmpdir(), 'ext-'));
  const out = join(dir, 'hero.json');
  const shot = join(dir, 'hero.png');
  const r = correr([`--url=${url}`, '--selector=#hero', `--out=${out}`, `--shot=${shot}`, '--viewport=1440']);
  assert.equal(r.code, 0, r.out);
  const arbol = JSON.parse(readFileSync(out, 'utf8'));
  const json = JSON.stringify(arbol);
  const h1 = arbol.hijos.find(h => h.tag === 'h1');
  assert.equal(h1.estilos.fontSize, '44px');
  assert.equal(h1.estilos.fontWeight, '700');
  assert.ok(h1.texto.includes('Diseñamos espacios'));
  assert.ok(!json.includes('no debe medirse'), 'el nodo display:none se coló (lección 12)');
  assert.ok(existsSync(shot), 'falta el screenshot del elemento');
  const r2 = correr([`--url=${url}`, '--selector=.tarjeta.destacada', `--out=${join(dir, 't.json')}`]);
  assert.equal(r2.code, 0, r2.out);
  assert.match(readFileSync(join(dir, 't.json'), 'utf8'), /"svg":\s*"<svg/, 'el SVG inline no se capturó (Ley 7)');
  srv.close();
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/extract-section.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/extract-section.mjs --url=... --selector="#hero" [--out=...json] [--shot=...png] [--viewport=1440] [--dir=_arnes]
// Mide UNA sección: geometría (transform-aware), tipografía completa, SVGs reales.
// PROHIBIDO extraer body/html enteros (Ley 6: análisis quirúrgico).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';
import { leerArgs, pass, fail } from './_lib/salida.mjs';
import { cargarConfig } from './_lib/config.mjs';

const args = leerArgs();
const selector = String(args.selector ?? '').trim();
if (!selector || ['body', 'html'].includes(selector.toLowerCase())) {
  fail('Falta --selector válido ("body"/"html" están prohibidos).',
    'Este script mide UNA sección, p.ej. --selector="#hero". La Ley 6 prohíbe extraer la página entera.');
  process.exit(2);
}
const dir = String(args.dir ?? '_arnes');
let cfg = null; try { cfg = cargarConfig(dir); } catch { /* --url manda */ }
const url = String(args.url ?? cfg?.TARGET_URL ?? '');
if (!/^https?:\/\//.test(url)) { fail('Falta --url (o TARGET_URL en config).', '--url=https://…'); process.exit(2); }
const viewport = Number(args.viewport ?? 1440);
const slug = selector.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'seccion';
const out = String(args.out ?? join(dir, 'spec', `raw-${slug}.json`));

const walker = (sel) => {
  const candidatos = [...document.querySelectorAll(sel)];
  const raiz = candidatos.find(n => {
    const r = n.getBoundingClientRect(), st = getComputedStyle(n);
    return r.width > 0 && r.height > 0 && st.display !== 'none' && st.visibility !== 'hidden';
  });
  if (!raiz) return { error: `Ningún nodo VISIBLE coincide con "${sel}" (matches totales: ${candidatos.length}). Recuerda: las variantes ocultas de Framer no se miden.` };
  const extraer = (el, prof) => {
    const st = getComputedStyle(el), r = el.getBoundingClientRect();
    if (st.display === 'none' || st.visibility === 'hidden' || r.width === 0 || r.height === 0) return null;
    const m = new DOMMatrixReadOnly(st.transform);            // lección 04: descontar transforms
    const nodo = {
      tag: el.tagName.toLowerCase(),
      rect: { x: Math.round(r.x + scrollX - m.m41), y: Math.round(r.y + scrollY - m.m42),
              w: Math.round(r.width), h: Math.round(r.height) },
      estilos: {
        display: st.display, position: st.position,
        fontFamily: st.fontFamily.split(',')[0].replace(/"/g, '').trim(),
        fontSize: st.fontSize, fontWeight: st.fontWeight, lineHeight: st.lineHeight,
        letterSpacing: st.letterSpacing === 'normal' ? undefined : st.letterSpacing,
        color: st.color, backgroundColor: st.backgroundColor,
        backgroundImage: st.backgroundImage === 'none' ? undefined : st.backgroundImage.slice(0, 200),
        padding: st.padding, margin: st.margin, gap: st.gap === 'normal' ? undefined : st.gap,
        borderRadius: st.borderRadius === '0px' ? undefined : st.borderRadius,
        boxShadow: st.boxShadow === 'none' ? undefined : st.boxShadow,
        opacity: st.opacity === '1' ? undefined : st.opacity,
        zIndex: st.zIndex === 'auto' ? undefined : st.zIndex,
        flexDirection: st.display.includes('flex') ? st.flexDirection : undefined,
        justifyContent: (st.display.includes('flex') || st.display.includes('grid')) ? st.justifyContent : undefined,
        alignItems: (st.display.includes('flex') || st.display.includes('grid')) ? st.alignItems : undefined,
        gridTemplateColumns: st.display.includes('grid') ? st.gridTemplateColumns : undefined,
      },
    };
    const texto = [...el.childNodes].filter(n => n.nodeType === 3)
      .map(n => n.textContent.trim()).filter(Boolean).join(' ');
    if (texto) nodo.texto = texto;
    if (el.tagName.toLowerCase() === 'svg') { nodo.svg = el.outerHTML.slice(0, 20000); return nodo; } // Ley 7
    if (el.tagName === 'IMG') nodo.img = { src: el.currentSrc, w: el.naturalWidth, h: el.naturalHeight, alt: el.alt };
    if (prof >= 12) { nodo.aviso = 'profundidad máxima 12 alcanzada — mide los hijos con otra llamada'; return nodo; }
    const hijos = [...el.children].map(h => extraer(h, prof + 1)).filter(Boolean);
    if (hijos.length) nodo.hijos = hijos;
    return nodo;
  };
  return extraer(raiz, 0);
};

const contar = (n) => 1 + (n.hijos ?? []).reduce((a, h) => a + contar(h), 0);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: viewport, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400); // lección 08: dejar asentar animaciones de entrada
  const arbol = await page.evaluate(walker, selector);
  if (arbol?.error) { fail(arbol.error, 'Revisa el selector en captura/secciones.json.'); process.exit(1); }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(arbol, null, 2));
  if (args.shot) {
    mkdirSync(dirname(String(args.shot)), { recursive: true });
    await page.locator(selector).first().screenshot({ path: String(args.shot) });
  }
  pass(`sección ${selector} @${viewport}px: ${contar(arbol)} nodos → ${out}${args.shot ? ` + ${args.shot}` : ''}`);
} catch (e) {
  fail(`extracción falló: ${e.message}`, 'Verifica URL, selector y que chromium esté instalado.');
  await browser.close();
  process.exit(1);
}
await browser.close();
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: extract-section — medición quirúrgica transform-aware con filtro de visibilidad"
```

---

### Task 9: `extract-tokens.mjs` [integración]

**Files:**
- Create: `scripts/extract-tokens.mjs`
- Test: `tests/extract-tokens.test.mjs`

- [ ] **Step 1: Test que falla** — `tests/extract-tokens.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

test('extract-tokens produce design-tokens.json con paleta, tipografía y escala', async () => {
  const { srv, url } = await servir('evals/golden-site');
  const dir = mkdtempSync(join(tmpdir(), 'tok-'));
  mkdirSync(join(dir, 'spec'), { recursive: true });
  writeFileSync(join(dir, 'config.json'), JSON.stringify(
    { TARGET_URL: url, MODO: 'clon', STACK: 's', VIEWPORTS: [1440] }));
  execFileSync('node', ['scripts/extract-tokens.mjs', `--dir=${dir}`], { encoding: 'utf8', timeout: 60000 });
  const t = JSON.parse(readFileSync(join(dir, 'spec', 'design-tokens.json'), 'utf8'));
  const hex = t.colores.map(c => c.valor);
  assert.ok(hex.includes('#1a202c'), `falta el color del header/testimonio: ${hex.join(',')}`);
  assert.ok(t.tipografia.familias.some(f => /Georgia/i.test(f.valor)));
  assert.ok(t.espaciados.length >= 5, 'la escala de espaciados salió vacía');
  srv.close();
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/extract-tokens.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/extract-tokens.mjs [--dir=_arnes] [--url=...]
// Fase 02: extrae paleta, tipografía, escala de espaciados y radios → _arnes/spec/design-tokens.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { leerArgs, pass, fail } from './_lib/salida.mjs';
import { cargarConfig } from './_lib/config.mjs';

const args = leerArgs();
const dir = String(args.dir ?? '_arnes');
let cfg = null; try { cfg = cargarConfig(dir); } catch { /* --url manda */ }
const url = String(args.url ?? cfg?.TARGET_URL ?? '');
if (!/^https?:\/\//.test(url)) { fail('Falta --url (o TARGET_URL en config).', '--url=https://…'); process.exit(2); }

const recolector = () => {
  const cuenta = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
  const colores = new Map(), familias = new Map(), tamanos = new Map();
  const radios = new Set(), espacios = new Set();
  const hex = (c) => {
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m || m[4] === '0') return null;
    return '#' + [m[1], m[2], m[3]].map(n => (+n).toString(16).padStart(2, '0')).join('');
  };
  let n = 0;
  for (const el of document.querySelectorAll('*')) {
    if (++n > 5000) break;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const st = getComputedStyle(el);
    const c1 = hex(st.color); if (c1) cuenta(colores, c1);
    const c2 = hex(st.backgroundColor); if (c2) cuenta(colores, c2);
    cuenta(familias, st.fontFamily.split(',')[0].replace(/"/g, '').trim());
    if (el.innerText?.trim()) cuenta(tamanos, st.fontSize);
    if (st.borderRadius !== '0px') radios.add(st.borderRadius.split(' ')[0]);
    for (const v of [st.paddingTop, st.paddingLeft, st.marginTop, st.gap.split(' ')[0]]) {
      const px = parseFloat(v);
      if (px > 0 && px < 300) espacios.add(Math.round(px));
    }
  }
  const top = (m, k = 12) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k)
    .map(([valor, usos]) => ({ valor, usos }));
  return {
    colores: top(colores),
    tipografia: { familias: top(familias, 5), tamanos: top(tamanos, 10) },
    espaciados: [...espacios].sort((a, b) => a - b),
    radios: [...radios].slice(0, 8),
  };
};

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  const tokens = await page.evaluate(recolector);
  mkdirSync(join(dir, 'spec'), { recursive: true });
  writeFileSync(join(dir, 'spec', 'design-tokens.json'), JSON.stringify(tokens, null, 2));
  pass(`tokens: ${tokens.colores.length} colores, ${tokens.tipografia.familias.length} familias, ${tokens.espaciados.length} espaciados → ${join(dir, 'spec', 'design-tokens.json')}`);
} catch (e) {
  fail(`extracción de tokens falló: ${e.message}`, 'Verifica la URL y chromium.');
  await browser.close();
  process.exit(1);
}
await browser.close();
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: extract-tokens — design-tokens.json desde CSS computado"
```

---

### Task 10: `gate.mjs` — el validador entre fases [TDD]

**Files:**
- Create: `scripts/gate.mjs`
- Test: `tests/gate.test.mjs`

**Regla de acumulación:** el gate de la fase N revalida también lo de las fases anteriores (un artefacto borrado a mitad de proyecto debe detectarse).

- [ ] **Step 1: Test que falla** — `tests/gate.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function correr(fase, dir) {
  try { return { out: execFileSync('node', ['scripts/gate.mjs', `--fase=${fase}`, `--dir=${dir}`], { encoding: 'utf8' }), code: 0 }; }
  catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.status }; }
}

// Construye un _arnes de fixture completo hasta la fase pedida.
function fixture({ modo = 'clon', aprobado = 'sí', estadoHero = '✅', conAudit = true, conDiff = true, srcTexto = 'const x = "texto propio del cliente";' } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'gate-'));
  const dir = join(raiz, '_arnes');
  for (const d of ['captura/assets', 'spec', 'verify/casos']) mkdirSync(join(dir, d), { recursive: true });
  writeFileSync(join(dir, 'config.json'), JSON.stringify({
    TARGET_URL: 'https://original.test', MODO: modo, STACK: 's', VIEWPORTS: [1440],
    SRC_DIR: join(raiz, 'src'), BUILD_CMD: 'node -e ""' }));
  writeFileSync(join(dir, 'BITACORA.md'), '# BITÁCORA');
  writeFileSync(join(dir, 'DECISIONES.md'), '# DECISIONES');
  writeFileSync(join(dir, 'LEDGER.md'), `# LEDGER
APROBADO_SPECS: ${aprobado}
| id | seccion | estado | spec | codigo | evidencia |
|----|---------|--------|------|--------|-----------|
| hero | Hero | ${estadoHero} | spec/hero.md | src/Hero.tsx | verify/hero-audit.md |
`);
  writeFileSync(join(dir, 'captura', 'original-1440.png'), 'png');
  writeFileSync(join(dir, 'captura', 'pagina.html'), '<html></html>');
  writeFileSync(join(dir, 'captura', 'texto.txt'),
    'Diseñamos espacios que cuentan la historia de tu marca con quince años de experiencia real.');
  writeFileSync(join(dir, 'captura', 'secciones.json'), '[]');
  writeFileSync(join(dir, 'captura', 'assets', 'manifest.json'), '[]');
  writeFileSync(join(dir, 'spec', 'design-tokens.json'), '{}');
  writeFileSync(join(dir, 'spec', 'hero.md'), ['## Identidad', '## Geometría', '## Tipografía y color',
    '## Contenido', '## Interacciones y animación', '## Responsive'].join('\n'));
  mkdirSync(join(raiz, 'src'), { recursive: true });
  writeFileSync(join(raiz, 'src', 'Hero.tsx'), srcTexto);
  if (conAudit) writeFileSync(join(dir, 'verify', 'hero-audit.md'), 'Veredicto: AUDIT_PASS');
  if (conDiff) writeFileSync(join(dir, 'verify', 'hero-diff-1440.json'),
    JSON.stringify({ porcentaje: 1.2, umbral: 3, veredicto: 'PASS' }));
  writeFileSync(join(dir, 'verify', 'ciclos.jsonl'),
    JSON.stringify({ seccion: 'hero', intento: 1, veredicto: 'PASS', fallos: [], fecha: '2026-07-10' }) + '\n');
  writeFileSync(join(dir, 'verify', 'resumen-ciclos.md'), '# Resumen');
  return { raiz, dir };
}

test('fase inválida → exit 2', () => {
  assert.equal(correr('9', mkdtempSync(join(tmpdir(), 'g-'))).code, 2);
});

test('fase 0 falla sin config; pasa con fixture', () => {
  const vacio = mkdtempSync(join(tmpdir(), 'g-'));
  const r = correr(0, join(vacio, '_arnes'));
  assert.equal(r.code, 1);
  assert.match(r.out, /init/);
  assert.equal(correr(0, fixture().dir).code, 0);
});

test('fase 1 detecta captura incompleta', () => {
  const { dir } = fixture();
  execFileSync('node', ['-e', `require('fs').rmSync(${JSON.stringify(join(dir, 'captura', 'pagina.html'))})`]);
  const r = correr(1, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /pagina\.html/);
});

test('fase 2 exige headings del spec', () => {
  const { dir } = fixture();
  writeFileSync(join(dir, 'spec', 'hero.md'), '## Identidad\n## Geometría');
  const r = correr(2, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /Tipografía y color/);
});

test('fase 3 bloquea sin aprobación humana', () => {
  const r = correr(3, fixture({ aprobado: 'no' }).dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /APROBADO_SPECS/);
});

test('fase 3 en modo inspiracion detecta copy literal del original', () => {
  const { dir } = fixture({ modo: 'inspiracion',
    srcTexto: 'export const t = "Diseñamos espacios que cuentan la historia de tu marca con quince años de experiencia real.";' });
  const r = correr(3, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /copiadas literalmente/);
});

test('fase 4: sección ✅ sin auditoría del auditor → FAIL', () => {
  const r = correr(4, fixture({ conAudit: false }).dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /auto-aprueba|auditor/i);
});

test('fase 4: diff FAIL bloquea', () => {
  const { dir } = fixture();
  writeFileSync(join(dir, 'verify', 'hero-diff-1440.json'),
    JSON.stringify({ porcentaje: 8, umbral: 3, veredicto: 'FAIL' }));
  assert.equal(correr(4, dir).code, 1);
});

test('fase 5: ⛔ resuelto sin caso de estudio → FAIL; con caso → PASS', () => {
  const { dir } = fixture();
  const bloqueada = [
    { seccion: 'faq', intento: 1, veredicto: 'FAIL', fallos: [{ categoria: 'interaccion', detalle: 'x' }], fecha: 'f' },
    { seccion: 'faq', intento: 2, veredicto: 'FAIL', fallos: [{ categoria: 'interaccion', detalle: 'x' }], fecha: 'f' },
  ].map(JSON.stringify).join('\n');
  writeFileSync(join(dir, 'verify', 'ciclos.jsonl'), bloqueada + '\n', { flag: 'a' });
  const r = correr(5, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /caso de estudio/);
  writeFileSync(join(dir, 'verify', 'casos', 'faq.md'), '# caso');
  assert.equal(correr(5, dir).code, 0, correr(5, dir).out);
});

test('fase 5 completa con fixture → PASS', () => {
  assert.equal(correr(5, fixture().dir).code, 0);
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `scripts/gate.mjs`**

```js
#!/usr/bin/env node
// # RUN: node arnes/scripts/gate.mjs --fase=N [--dir=_arnes]
// Valida los artefactos de la fase N (y anteriores). Exit 0 = puedes avanzar. Exit 1 = NO avances.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { leerArgs, pass, fail } from './_lib/salida.mjs';
import { cargarConfig } from './_lib/config.mjs';
import { parseLedger } from './_lib/ledger.mjs';
import { analizarCiclos } from './_lib/ciclos.mjs';

const HEADINGS_SPEC = ['## Identidad', '## Geometría', '## Tipografía y color',
  '## Contenido', '## Interacciones y animación', '## Responsive'];

const args = leerArgs();
const dir = String(args.dir ?? '_arnes');
const fase = Number(args.fase);
if (!Number.isInteger(fase) || fase < 0 || fase > 5) {
  fail('Falta --fase=N (0..5).', 'Ej: node arnes/scripts/gate.mjs --fase=1');
  process.exit(2);
}

let fallos = 0;
const check = (cond, okMsg, failMsg, arreglo) => {
  if (cond) pass(okMsg); else { fail(failMsg, arreglo); fallos++; }
};
const archivo = (ruta, arreglo) =>
  check(existsSync(join(dir, ruta)), `existe ${ruta}`, `falta ${ruta}`, arreglo);
const jsonValido = (ruta, arreglo) => {
  if (!existsSync(join(dir, ruta))) { fail(`falta ${ruta}`, arreglo); fallos++; return null; }
  try { const v = JSON.parse(readFileSync(join(dir, ruta), 'utf8')); pass(`${ruta} parsea`); return v; }
  catch { fail(`${ruta} corrupto`, arreglo); fallos++; return null; }
};
function listarArchivos(carpeta) {
  const out = [];
  for (const f of readdirSync(carpeta)) {
    const ruta = join(carpeta, f);
    if (f === 'node_modules' || f.startsWith('.')) continue;
    if (statSync(ruta).isDirectory()) out.push(...listarArchivos(ruta));
    else out.push(ruta);
  }
  return out;
}

// ---- fase 0: estado instalado ----
let cfg = null;
try { cfg = cargarConfig(dir); pass('config.json válido'); }
catch (e) { fail(e.message, 'npx arnes-clonador-web init'); fallos++; }
archivo('LEDGER.md', 'npx arnes-clonador-web init');
archivo('BITACORA.md', 'npx arnes-clonador-web init');
archivo('DECISIONES.md', 'npx arnes-clonador-web init');

// ---- fase 1: ground truth ----
if (fase >= 1 && cfg) {
  for (const vp of cfg.VIEWPORTS) archivo(`captura/original-${vp}.png`, 'node arnes/scripts/capture.mjs');
  archivo('captura/pagina.html', 'node arnes/scripts/capture.mjs');
  archivo('captura/texto.txt', 'node arnes/scripts/capture.mjs');
  archivo('captura/secciones.json', 'node arnes/scripts/capture.mjs');
  jsonValido('captura/assets/manifest.json', 'node arnes/scripts/capture.mjs');
}

// ---- fase 2: specs ----
let ledger = null;
if (fase >= 2) {
  try { ledger = parseLedger(dir); }
  catch (e) { fail(`LEDGER ilegible: ${e.message}`, 'Restaura _arnes/LEDGER.md desde arnes/plantillas/LEDGER.md'); fallos++; }
  if (ledger) {
    check(ledger.secciones.length > 0, `${ledger.secciones.length} secciones en LEDGER`,
      'LEDGER sin secciones', 'Fase 02: inventaría con captura/secciones.json y registra cada sección');
    jsonValido('spec/design-tokens.json', 'node arnes/scripts/extract-tokens.mjs');
    for (const s of ledger.secciones) {
      const rutaSpec = join(dir, s.spec);
      if (!s.spec || !existsSync(rutaSpec)) {
        fail(`sección ${s.id}: falta spec ${s.spec || '(sin ruta)'}`, 'Créalo desde arnes/plantillas/spec-de-seccion.md');
        fallos++; continue;
      }
      const spec = readFileSync(rutaSpec, 'utf8');
      const faltan = HEADINGS_SPEC.filter(h => !spec.includes(h));
      check(!faltan.length, `spec ${s.id} completo`,
        `spec ${s.id} incompleto: faltan ${faltan.join(', ')}`,
        'Copia las secciones de arnes/plantillas/spec-de-seccion.md');
    }
  }
}

// ---- fase 3: checkpoint humano + build + reglas de modo ----
if (fase >= 3 && ledger && cfg) {
  check(ledger.aprobado, 'checkpoint humano: specs aprobados',
    'Specs NO aprobados por el humano',
    'El humano debe cambiar "APROBADO_SPECS: no" a "sí" en _arnes/LEDGER.md tras revisar los specs');
  try { execSync(cfg.BUILD_CMD, { stdio: 'pipe', timeout: 300000 }); pass(`build OK (${cfg.BUILD_CMD})`); }
  catch (e) {
    fail(`build falla (${cfg.BUILD_CMD})`,
      'Últimas líneas:\n' + String(e.stdout ?? e.message).split('\n').filter(Boolean).slice(-10).join('\n'));
    fallos++;
  }
  if (cfg.MODO === 'inspiracion') {
    const rutaTexto = join(dir, 'captura', 'texto.txt');
    const texto = existsSync(rutaTexto) ? readFileSync(rutaTexto, 'utf8') : '';
    const frases = texto.split(/[\n.!?]+/).map(f => f.trim()).filter(f => f.split(/\s+/).length >= 8);
    const cuerpo = existsSync(cfg.SRC_DIR)
      ? listarArchivos(cfg.SRC_DIR)
          .filter(f => /\.(tsx?|jsx?|html?|css|astro|vue|svelte)$/.test(f))
          .map(f => readFileSync(f, 'utf8')).join('\n')
      : '';
    const copiadas = frases.filter(f => cuerpo.includes(f));
    check(!copiadas.length, 'modo inspiración: sin copy literal del original',
      `modo inspiración: ${copiadas.length} frase(s) copiadas literalmente del original`,
      `Reescribe con el copy del cliente. Primera: "${copiadas[0]?.slice(0, 90)}…"`);
    let host = '';
    try { host = new URL(cfg.TARGET_URL).host; } catch { /* sin host */ }
    if (host) check(!cuerpo.includes(host), 'sin assets hotlinkeados del original',
      `hay referencias a ${host} dentro de ${cfg.SRC_DIR}`,
      'Descarga los assets sustituidos y sírvelos localmente');
  }
}

// ---- fase 4: veredicto del auditor + diffs ----
if (fase >= 4 && ledger && cfg) {
  const verificadas = ledger.secciones.filter(s => s.estado === '✅');
  for (const s of verificadas) {
    const rutaAudit = join(dir, 'verify', `${s.id}-audit.md`);
    if (!existsSync(rutaAudit)) {
      fail(`sección ${s.id} está ✅ sin auditoría`,
        `El auditor (sesión limpia con arnes/plantillas/prompt-auditor.md) debe crear _arnes/verify/${s.id}-audit.md — el constructor no se auto-aprueba`);
      fallos++; continue;
    }
    check(/\b(AUDIT_PASS|REAUDIT_PASS)\b/.test(readFileSync(rutaAudit, 'utf8')),
      `auditoría ${s.id} firmada con PASS`,
      `auditoría ${s.id} sin AUDIT_PASS/REAUDIT_PASS`,
      'Solo el auditor firma el PASS. Si falló 2 veces: estado ⛔ y decide el humano');
    for (const vp of cfg.VIEWPORTS) {
      const r = jsonValido(`verify/${s.id}-diff-${vp}.json`,
        `node arnes/scripts/diff-visual.mjs <original> <clon> --json=_arnes/verify/${s.id}-diff-${vp}.json`);
      if (r) check(r.veredicto === 'PASS', `diff ${s.id}@${vp}px ${r.porcentaje}%`,
        `diff ${s.id}@${vp}px ${r.porcentaje}% > ${r.umbral}%`, 'Corrige y re-audita (máx 2 ciclos)');
    }
  }
}

// ---- fase 5: cierre ----
if (fase >= 5 && ledger) {
  const abiertas = ledger.secciones.filter(s => ['🔧', '🔎'].includes(s.estado));
  check(!abiertas.length, 'sin secciones abiertas',
    `secciones abiertas: ${abiertas.map(s => s.id).join(', ')}`,
    'Termínalas o márcalas ⛔ con decisión humana documentada');
  archivo('verify/resumen-ciclos.md', 'node arnes/scripts/harvest.mjs');
  const an = analizarCiclos(dir);
  check(!an.casosFaltantes.length, 'todos los ⛔ tienen caso de estudio',
    `⛔ sin caso de estudio: ${an.casosFaltantes.join(', ')}`,
    'Crea _arnes/verify/casos/<seccion>.md con arnes/plantillas/caso-de-estudio.md');
}

console.log(fallos
  ? `\nGATE FASE ${fase}: ${fallos} problema(s). NO avances de fase.`
  : `\nGATE FASE ${fase}: OK. Puedes avanzar.`);
process.exit(fallos ? 1 : 0);
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS todos.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: gate — validador acumulativo de fases con exit codes"
```

---

### Task 11: CLI `init` / `doctor` / `update` [TDD]

**Files:**
- Create: `cli/cli.mjs`
- Test: `tests/cli.test.mjs`

**Diseño:** `init` vendoriza `arnes/` (SKILL.md, fases/, scripts/, plantillas/, referencias/, examples/canonico-hero/), crea `_arnes/`, genera adaptadores con marcador idempotente, instala deps (omitible con `--sin-instalar` para tests) y corre `doctor`. `update` sobreescribe SOLO `arnes/`. `doctor` nunca modifica nada.

- [ ] **Step 1: Test que falla** — `tests/cli.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CLI = resolve('cli/cli.mjs');
const FLAGS = ['--url=https://ejemplo.test', '--modo=inspiracion', '--sin-instalar'];

function correr(cwd, argumentos) {
  try { return { out: execFileSync('node', [CLI, ...argumentos], { cwd, encoding: 'utf8' }), code: 0 }; }
  catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.status }; }
}

test('init crea arnes/, _arnes/ y adaptadores', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-'));
  const r = correr(dir, ['init', ...FLAGS]);
  assert.equal(r.code, 0, r.out);
  for (const f of ['arnes/scripts/gate.mjs', 'arnes/plantillas/LEDGER.md',
    '_arnes/config.json', '_arnes/LEDGER.md', '_arnes/BITACORA.md', '_arnes/DECISIONES.md',
    'CLAUDE.md', 'AGENTS.md', 'GEMINI.md', '.cursorrules', '.windsurf/rules/arnes-clonador-web.md'])
    assert.ok(existsSync(join(dir, f)), `falta ${f}`);
  const cfg = JSON.parse(readFileSync(join(dir, '_arnes/config.json'), 'utf8'));
  assert.equal(cfg.TARGET_URL, 'https://ejemplo.test');
  assert.equal(cfg.MODO, 'inspiracion');
  assert.match(r.out, /Siguiente paso/);
});

test('init respeta adaptadores existentes (añade, no destruye)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-'));
  writeFileSync(join(dir, 'CLAUDE.md'), '# Mi proyecto\ncontenido previo\n');
  correr(dir, ['init', ...FLAGS]);
  const claude = readFileSync(join(dir, 'CLAUDE.md'), 'utf8');
  assert.match(claude, /contenido previo/);
  assert.match(claude, /arnes\/SKILL\.md/);
});

test('init rechaza URL inválida y segundo init sin --forzar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-'));
  assert.equal(correr(dir, ['init', '--url=nada', '--sin-instalar']).code, 2);
  correr(dir, ['init', ...FLAGS]);
  const r = correr(dir, ['init', ...FLAGS]);
  assert.equal(r.code, 2);
  assert.match(r.out, /--forzar/);
});

test('update refresca arnes/ y NUNCA toca _arnes/', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-'));
  correr(dir, ['init', ...FLAGS]);
  writeFileSync(join(dir, 'arnes/SKILL.md'), 'MODIFICADO LOCALMENTE');
  writeFileSync(join(dir, '_arnes/LEDGER.md'), 'ESTADO DEL CLIENTE');
  const r = correr(dir, ['update']);
  assert.equal(r.code, 0, r.out);
  assert.notMatch(readFileSync(join(dir, 'arnes/SKILL.md'), 'utf8'), /MODIFICADO/);
  assert.equal(readFileSync(join(dir, '_arnes/LEDGER.md'), 'utf8'), 'ESTADO DEL CLIENTE');
});

test('doctor reporta PASS/FAIL con arreglos', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-'));
  const r = correr(dir, ['doctor']);
  assert.equal(r.code, 1);            // sin arnes/ instalado
  assert.match(r.out, /FAIL/);
  correr(dir, ['init', ...FLAGS]);
  const r2 = correr(dir, ['doctor', '--sin-deps']);
  assert.equal(r2.code, 0, r2.out);
});
```

- [ ] **Step 2: Verificar que falla** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implementar `cli/cli.mjs`**

```js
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
  Object.assign(cfg, { TARGET_URL: url, MODO: modo, STACK: stack, VIEWPORTS: viewports });
  writeFileSync(join(st, 'config.json'), JSON.stringify(cfg, null, 2));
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
  doctor();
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
  // NOTA: Task 13 amplía esta lista con arnes/SKILL.md y arnes/plantillas/prompt-auditor.md
  for (const f of ['arnes/scripts/gate.mjs', 'arnes/scripts/capture.mjs', 'arnes/plantillas/LEDGER.md'])
    check(existsSync(join(destino, f)), `existe ${f}`, `falta ${f}`, 'npx arnes-clonador-web init (o update)');
  if (existsSync(join(destino, '_arnes'))) {
    for (const f of ['_arnes/config.json', '_arnes/LEDGER.md', '_arnes/BITACORA.md', '_arnes/DECISIONES.md'])
      check(existsSync(join(destino, f)), `existe ${f}`, `falta ${f}`, 'npx arnes-clonador-web init --forzar');
  } else console.log('AVISO _arnes/ no existe todavía (corre init)');
  if (!args['sin-deps']) {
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
```

- [ ] **Step 4: Verificar que pasa** — Run: `npm test` — Expected: PASS. (`SKILL.md`, `fases/` y `referencias/` aún no existen; `copiarVendor` salta con `existsSync` lo que falte. Task 13 ampliará el doctor y sus tests cuando ese contenido exista.)

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: CLI init/doctor/update — instalación npx del arnés"
```

---

### Task 12: `SKILL.md` + `fases/01…05`

**Files:**
- Create: `SKILL.md`, `fases/01-captura.md`, `fases/02-spec.md`, `fases/03-build.md`, `fases/04-verify.md`, `fases/05-close.md`

- [ ] **Step 1: Crear `SKILL.md`** (contenido completo; verificar <100 líneas):

```markdown
---
name: arnes-clonador-web
description: Usa esta skill SIEMPRE que el usuario pida clonar, replicar, recrear o inspirarse en una página web, sección o componente (p.ej. "clona esta web", "haz una landing como la de X", "réplica pixel-perfect", "usa esta sección como inspiración"). Guía un pipeline de fases con gates ejecutables, extracción determinista con scripts y auditoría independiente. NO aplica a auditorías SEO ni a scraping de datos.
compatibility: Requiere Node 20+ y Playwright (npx playwright install chromium)
metadata:
  version: "2.0"
  author: inpulza
---

# Arnés Clonador Web

Pipeline FIJO para clonar (fidelidad máxima) o inspirarse (estructura sin copy/assets del original) en una web.
Tú NO decides qué sigue: lo decide el gate. Tu trabajo es ejecutar la fase actual y nada más.

## Protocolo de arranque (toda sesión, sin excepción)
1. Lee `_arnes/config.json`, `_arnes/LEDGER.md` y las últimas 20 líneas de `_arnes/BITACORA.md`.
2. Si `_arnes/` no existe → corre `npx arnes-clonador-web init --url=<URL>` (o pídeselo al humano).
3. Encuentra la fase actual: corre `node arnes/scripts/gate.mjs --fase=N` subiendo N desde 1;
   la primera fase cuyo gate FALLE es tu fase actual.
4. Lee SOLO el archivo de esa fase en `arnes/fases/`. No leas los demás.

## Fases
| N | Archivo | Léelo cuando | Gate |
|---|---------|--------------|------|
| 1 | `arnes/fases/01-captura.md` | vas a congelar el original | `node arnes/scripts/gate.mjs --fase=1` |
| 2 | `arnes/fases/02-spec.md` | vas a inventariar y especificar | `node arnes/scripts/gate.mjs --fase=2` |
| 3 | `arnes/fases/03-build.md` | specs APROBADOS y vas a construir | `node arnes/scripts/gate.mjs --fase=3` |
| 4 | `arnes/fases/04-verify.md` | eres el AUDITOR (sesión limpia) | `node arnes/scripts/gate.mjs --fase=4` |
| 5 | `arnes/fases/05-close.md` | todas las secciones están ✅ o ⛔ | `node arnes/scripts/gate.mjs --fase=5` |

## Reglas duras (violarlas = trabajo desechado)
1. PROHIBIDO construir sin aprobación humana de los specs (`APROBADO_SPECS: sí` en el LEDGER).
2. PROHIBIDO reconstruir una sección con estado ✅. Reúsala tal cual.
3. PROHIBIDO medir a ojo: toda medida sale de `node arnes/scripts/extract-section.mjs`.
4. El constructor NUNCA se auto-aprueba: solo el auditor (sesión nueva y limpia instanciada con
   `arnes/plantillas/prompt-auditor.md`) puede poner ✅ en el LEDGER.
5. En modo `inspiracion`: PROHIBIDO copy literal y assets del original (el gate de fase 3 lo verifica).

## Al terminar cualquier bloque de trabajo
Añade una entrada a `_arnes/BITACORA.md` usando la plantilla de su cabecera
(Qué se hizo / Decisiones / Pendientes / Archivos / Evidencia). Pega salidas PASS/FAIL reales, no afirmaciones.

## Si algo se ve raro o un fix no converge
Busca el síntoma en `arnes/referencias/INDEX.md` y lee SOLO el archivo que indica.

## Alcance
Este arnés extrae estructura y estilo. NO roba contenido con copyright: en modo `inspiracion` los textos
se reescriben y los assets se sustituyen. Los MCPs de navegador son opcionales; los scripts de
`arnes/scripts/` son la ruta por defecto y funcionan en cualquier herramienta con shell.
```

- [ ] **Step 2: Crear `fases/01-captura.md`**

```markdown
---
name: fase-01-captura
description: Congela la ground truth del sitio original. Léela solo cuando el gate de fase 1 falle y el de fase 0 pase.
---

# Fase 01 — Captura (ground truth congelada)

**Objetivo:** fijar la verdad del proyecto. Desde ahora, TODO se compara contra `_arnes/captura/`, nunca contra el sitio vivo ni contra tu memoria.

## Checklist (pégala en tu respuesta y ve tachando)
- [ ] `node arnes/scripts/capture.mjs` terminó con PASS
- [ ] Abrí `_arnes/captura/secciones.json` y el inventario tiene sentido (una entrada por sección visual)
- [ ] Revisé `_arnes/captura/assets/manifest.json`: los assets con `error` los anoté en la bitácora
- [ ] `node arnes/scripts/gate.mjs --fase=1` → OK
- [ ] Entrada en `_arnes/BITACORA.md` con la evidencia

## Pasos
1. Corre: `node arnes/scripts/capture.mjs`
   (usa `TARGET_URL` y `VIEWPORTS` de `_arnes/config.json`).
2. Abre `_arnes/captura/secciones.json`. Si está vacío o tiene una sola macro-sección,
   el sitio agrupa todo en un wrapper: busca "inventario vacío" en `arnes/referencias/INDEX.md`.
3. Si el sitio tiene cookie-banner/chat flotante que ensucia los screenshots, anótalo en la bitácora:
   el auditor lo descontará (los overlays NO se clonan).
4. Corre el gate. Si falla, lee el `→ Arreglo:` de cada FAIL y corrígelo. No avances con FAILs.

## Prohibido en esta fase
- Escribir código del clon.
- "Mejorar" la captura editándola a mano: es evidencia congelada.

## Ruta B (opcional, solo si capture.mjs no puede correr)
Si tu herramienta tiene MCP de navegador (Chrome DevTools/Playwright MCP), reproduce los mismos artefactos
con los mismos nombres de archivo. El gate valida artefactos, no herramientas.
```

- [ ] **Step 3: Crear `fases/02-spec.md`**

```markdown
---
name: fase-02-spec
description: Inventaría secciones en el LEDGER y produce un spec medido por sección + design tokens. Léela solo cuando gate fase 1 pase y fase 2 falle.
---

# Fase 02 — Spec (inventario + medición por sección)

**Objetivo:** convertir la captura en specs cerrados que cualquier constructor (humano o modelo débil) pueda ejecutar sin mirar el original.

## Checklist
- [ ] `node arnes/scripts/extract-tokens.mjs` → design-tokens.json
- [ ] Cada sección de `captura/secciones.json` tiene su fila en `_arnes/LEDGER.md` (estado ⬜)
- [ ] Por CADA sección: raw JSON + screenshots de elemento por viewport + spec relleno
- [ ] `node arnes/scripts/gate.mjs --fase=2` → OK
- [ ] Bitácora actualizada y aprobación humana SOLICITADA

## Pasos por sección (repite para cada fila del LEDGER)
1. Mide (por cada viewport de config, cambia `--viewport`):
   `node arnes/scripts/extract-section.mjs --selector="<selector>" --viewport=1440 --out=_arnes/spec/raw-<id>-1440.json --shot=_arnes/captura/secciones/<id>-1440.png`
2. Crea `_arnes/spec/<id>.md` COPIANDO `arnes/plantillas/spec-de-seccion.md` y rellenando
   cada campo con los valores del raw JSON. Nada de "aprox" ni valores inventados (Regla dura 3).
3. Registra la fila en el LEDGER: `| <id> | <nombre> | ⬜ | spec/<id>.md | - | - |`
4. Si el modo es `inspiracion`: en el spec, la sección **Contenido** lleva el copy REESCRITO para el
   cliente (el original va solo como referencia de longitud/tono) y **Assets** lista sustitutos.

## Cierre de fase — checkpoint humano (obligatorio)
1. Corre el gate de fase 2 hasta OK.
2. Pide al humano: "Revisa los specs en `_arnes/spec/` y cambia `APROBADO_SPECS: no` a `sí` en `_arnes/LEDGER.md`".
3. NO toques código hasta que ese flag sea `sí` (el gate de fase 3 lo bloquea).

## Prohibido en esta fase
- Extraer `body` entero (el script ya lo impide) o rellenar un spec "de memoria".
```

- [ ] **Step 4: Crear `fases/03-build.md`**

```markdown
---
name: fase-03-build
description: Construye el clon sección por sección contra specs aprobados. Léela solo con APROBADO_SPECS sí y gate fase 3 fallando.
---

# Fase 03 — Build (sección por sección)

**Objetivo:** construir UNA sección a la vez, exactamente según su spec. La unidad de trabajo es la sección, jamás "la página".

## Checklist por sección
- [ ] Elegí la primera fila ⬜ del LEDGER (o la 🔧 si quedó a medias) y la marqué 🔧
- [ ] REUSE-FIRST: busqué si ya existe una sección ✅ equivalente en este LEDGER o en `arnes/examples/biblioteca/`
- [ ] Construí SOLO esa sección usando su `spec/<id>.md` + `spec/design-tokens.json`
- [ ] `node arnes/scripts/gate.mjs --fase=3` → OK (build compila + reglas de modo)
- [ ] Marqué la fila 🔎, llené la columna `codigo`, y emití la señal QA (plantilla `arnes/plantillas/qa-signal.md`)
- [ ] Bitácora actualizada

## Reglas tácticas de construcción
1. Usa los valores del spec tal cual: `text-[44px] leading-[1.2]`, no "text-4xl porque se parece".
2. Flex/grid para agrupar; posiciones absolutas solo si el spec las trae.
3. Nada de `<br/>` de diseño ni contenedores extra que el original no tiene: limita anchos con max-width.
4. Los SVG vienen del raw JSON (campo `svg`), inline y completos. Sin placeholders `{/* icon */}` JAMÁS.
5. Tokens: si un color/fuente está en design-tokens.json, referencia el token; no lo hardcodees de nuevo.
6. Modo `inspiracion`: copy del cliente (del spec), assets sustituidos. El gate te rechazará el literal.

## Al terminar la sección
1. Deja la fila en 🔎. NO la pases a ✅ — eso solo puede hacerlo el auditor (Regla dura 4).
2. Handoff al auditor: el humano (o tú, si tu herramienta permite subagentes) abre una SESIÓN NUEVA
   con `arnes/plantillas/prompt-auditor.md`. No le expliques nada por chat: todo va por archivos.
3. Mientras esperas veredicto puedes empezar la SIGUIENTE sección ⬜.

## Si el auditor te devuelve correcciones
Lee `_arnes/verify/<id>-audit.md`, aplica las correcciones EN ORDEN, y vuelve a emitir señal QA (intento 2).
Máximo 2 ciclos: si el auditor falla el intento 2, la sección queda ⛔ y decide el humano. No insistas.
```

- [ ] **Step 5: Crear `fases/04-verify.md`**

```markdown
---
name: fase-04-verify
description: SOLO PARA EL AUDITOR (sesión limpia). Verifica una sección 🔎 contra su spec y la captura original, con evidencia métrica.
---

# Fase 04 — Verify (solo el auditor)

**Identidad:** eres el AUDITOR. NO eres quien construyó esto y no te importa su esfuerzo.
Tu único insumo válido: el spec, la captura original, el clon corriendo y este protocolo.
Si estás leyendo esto en la MISMA sesión que construyó la sección: DETENTE — el veredicto no valdrá
(Regla dura 4) y el gate lo rechazará.

## Procedimiento por sección 🔎
1. Identifica la sección: fila 🔎 del LEDGER. Lee su `spec/<id>.md`. NO leas el código fuente del clon todavía.
2. Levanta el clon (comando en `_arnes/config.json` → normalmente `npm run dev`) y espera a que sirva.
3. Por CADA viewport de config:
   a. `node arnes/scripts/extract-section.mjs --url=<URL_CLON> --selector="<selector equivalente>" --viewport=<vp> --out=_arnes/verify/raw-clon-<id>-<vp>.json --shot=_arnes/verify/clon-<id>-<vp>.png`
   b. `node arnes/scripts/diff-visual.mjs _arnes/captura/secciones/<id>-<vp>.png _arnes/verify/clon-<id>-<vp>.png --umbral=<UMBRAL_DIFF> --salida=_arnes/verify/<id>-diff-<vp>.png --json=_arnes/verify/<id>-diff-<vp>.json`
   c. Compara el raw del clon contra el raw original campo a campo (fontSize, gap, padding, colores).
      Toda discrepancia se reporta CON números: "gap 24px, spec dice 32px". Sin números no hay hallazgo.
4. Interacciones del spec (hover, acordeón, sticky, scroll): pruébalas. Estado inicial + scroll lento + rápido.
5. Escribe `_arnes/verify/<id>-audit.md` desde `arnes/plantillas/audit-report.md`:
   veredicto AUDIT_PASS / AUDIT_FAIL (o REAUDIT_* en intento 2) + correcciones ORDENADAS con evidencia.
6. Añade la línea de telemetría a `_arnes/verify/ciclos.jsonl` (la plantilla del audit-report la trae lista).
7. Según veredicto, actualiza el LEDGER: PASS → ✅ · FAIL intento 1 → 🔧 (vuelve al constructor) ·
   FAIL intento 2 → ⛔ + pide decisión humana. Bitácora siempre.

## Reglas del auditor
- Reporta SOLO desviaciones contra spec/original, cada una con su métrica. Preferencias personales: prohibidas.
- Overlays del original (cookies/chat) documentados en bitácora NO cuentan como diferencia.
- Si el original está roto (p.ej. overflow mobile), la divergencia documentada en DECISIONES manda — no exijas clonar bugs.
- Máximo 2 ciclos por sección. El tercero no existe: ⛔ y humano.
```

- [ ] **Step 6: Crear `fases/05-close.md`**

```markdown
---
name: fase-05-close
description: Cierra el proyecto: cosecha telemetría, casos de estudio de ⛔, exporta secciones a la biblioteca y destila learnings. Léela cuando no queden secciones 🔧/🔎.
---

# Fase 05 — Close (cosecha y mejora del arnés)

**Objetivo:** que este proyecto haga mejor al siguiente. Nada de conocimiento se queda en la conversación.

## Checklist
- [ ] `node arnes/scripts/harvest.mjs` → `_arnes/verify/resumen-ciclos.md`
- [ ] Todo ⛔ resuelto por el humano tiene su `_arnes/verify/casos/<id>.md` (plantilla `caso-de-estudio.md`)
- [ ] Modo inspiracion: specs aprobados copiados a `_arnes/biblioteca-export/`
- [ ] Candidatos a learning del resumen añadidos a LEARNINGS.md del PAQUETE (no de este proyecto)
- [ ] `node arnes/scripts/gate.mjs --fase=5` → OK
- [ ] Entrada final en bitácora con el resumen del proyecto

## Pasos
1. Corre harvest y LEE el resumen: categorías de fallo frecuentes, secciones con 2 ciclos, ⛔.
2. Por cada ⛔ que el humano resolvió: rellena el caso de estudio (qué intentó cada rol, causa raíz,
   solución humana, cómo detectarlo antes). El gate no cierra sin esto.
3. Exporta a biblioteca (modo inspiracion): copia `_arnes/spec/<id>.md` de las secciones ✅ a
   `_arnes/biblioteca-export/`. El humano las commiteará al repo del paquete (`examples/biblioteca/`).
4. Propón learnings en el LEARNINGS.md del repo del paquete con esta jerarquía (de mejor a peor):
   (1) check nuevo en un script — el error se vuelve imposible;
   (2) ítem nuevo en la checklist de una fase — se detecta antes;
   (3) referencia nueva en referencias/ + fila en INDEX.md — se resuelve más rápido.
   NUNCA promuevas directo a fases/scripts sin pasar por LEARNINGS + eval golden (eso es del release del paquete).
5. Gate de fase 5 hasta OK. Fin del proyecto.
```

- [ ] **Step 7: Verificar límites de líneas**

Run: `wc -l SKILL.md fases/*.md`
Expected: SKILL.md < 100; cada fase < 150.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: SKILL.md (entrada única) + 5 fases con checklists y gates"
```

---

### Task 13: Plantillas del ciclo QA + adaptadores + doctor ampliado

**Files:**
- Create: `plantillas/spec-de-seccion.md`, `plantillas/prompt-auditor.md`, `plantillas/audit-report.md`, `plantillas/qa-signal.md`, `plantillas/caso-de-estudio.md`, `plantillas/handoff.md`, `plantillas/adaptadores/README.md`
- Modify: `cli/cli.mjs` (lista del doctor), `tests/cli.test.mjs`

- [ ] **Step 1: Crear `plantillas/spec-de-seccion.md`** (los headings DEBEN coincidir con `HEADINGS_SPEC` de gate.mjs):

```markdown
# Spec de sección: <id>

Fuente de verdad: `_arnes/spec/raw-<id>-<vp>.json` + `_arnes/captura/secciones/<id>-<vp>.png`.
Todo valor de este spec sale de ahí. Si un valor no está medido, mídelo — no lo estimes.

## Identidad
- id: `<id>` · selector original: `<selector>` · viewports medidos: <390, 768, 1440>
- Rol de la sección: <hero / features / testimonio / footer / …>
- Modo del proyecto: <clon | inspiracion>

## Geometría
- Contenedor: <w×h por viewport> · padding: <…> · layout: <flex col gap 20px / grid 3 cols gap 24px>
- Hijos directos (uno por línea): tag, dimensiones, offsets relevantes. Valores en px del raw JSON.

## Tipografía y color
- Por elemento de texto: familia / tamaño / peso / line-height / color (hex).
- Fondos y gradientes exactos (backgroundImage del raw).
- Tokens usados: referencia a design-tokens.json (p.ej. color primario #2b6cb0).

## Contenido
- Modo clon: texto VERBATIM del original, elemento por elemento.
- Modo inspiracion: texto REESCRITO para el cliente (longitud/tono similares). El original solo como nota.
- Assets: lista archivo-por-archivo (de captura/assets/ o sustitutos), con dimensiones destino.
- SVGs: pega el campo `svg` del raw JSON (inline completo).

## Interacciones y animación
- Hover/focus/active de cada elemento interactivo (qué cambia, con valores).
- Animaciones de entrada/scroll: trigger, propiedad, duración, easing. Si no hay: "ninguna".
- Comportamiento sticky/fixed si aplica.

## Responsive
- Por cada viewport: qué cambia (layout, tamaños, texto distinto, elementos que aparecen/desaparecen).
- OJO lección Framer: el texto puede CAMBIAR entre breakpoints, no solo ocultarse — verifica en el raw de cada viewport.

## Fuera de alcance
- Qué NO incluye esta sección (evita que el constructor invente).
```

- [ ] **Step 2: Crear `plantillas/prompt-auditor.md`** (el prompt que instancia al auditor en CUALQUIER herramienta):

```markdown
# Prompt del auditor — copiar TODO lo de abajo en una sesión NUEVA y limpia

---

Eres el AUDITOR INDEPENDIENTE de un clon de sección web. No construiste este código, no conoces
las intenciones de quien lo hizo y no te interesan: solo importa la fidelidad medible.

Contexto del proyecto (léelo tú mismo, no confíes en resúmenes):
1. `_arnes/config.json` — modo, viewports, umbral de diff.
2. `_arnes/LEDGER.md` — busca la(s) fila(s) en estado 🔎: esas auditarás.
3. El spec de cada una: `_arnes/spec/<id>.md` y sus raw JSON.
4. La captura original congelada: `_arnes/captura/`.

Tu procedimiento EXACTO está en `arnes/fases/04-verify.md`. Léelo y síguelo paso a paso.

Reglas inquebrantables:
- Toda discrepancia se reporta con números (medida original vs medida clon, % de diff). Sin métrica no hay hallazgo.
- Prohibido opinar sobre gustos, estilo de código o mejoras que el spec no exige.
- Prohibido arreglar el código tú mismo: tú detectas y ordenas, el constructor ejecuta (roles separados).
- Tu salida son ARCHIVOS: `_arnes/verify/<id>-audit.md` (desde `arnes/plantillas/audit-report.md`),
  la línea en `_arnes/verify/ciclos.jsonl`, y la actualización del estado en el LEDGER.
- Veredictos posibles: AUDIT_PASS / AUDIT_FAIL (intento 1) · REAUDIT_PASS / REAUDIT_FAIL (intento 2).
  Tras REAUDIT_FAIL la sección queda ⛔ y escala al humano. No hay tercer intento.
```

- [ ] **Step 3: Crear `plantillas/audit-report.md`**

```markdown
# Auditoría: <id> — intento <1|2>

- Fecha: <ISO> · Auditor: <herramienta/modelo> · Viewports: <…> · Umbral diff: <N>%

## Veredicto
<AUDIT_PASS | AUDIT_FAIL | REAUDIT_PASS | REAUDIT_FAIL>

## Evidencia de diffs visuales
| viewport | % diff | veredicto | archivo |
|----------|--------|-----------|---------|
| 1440 | <…> | <…> | verify/<id>-diff-1440.png |

## Correcciones ordenadas (solo si FAIL — el constructor las aplica EN ESTE ORDEN)
1. [categoria: <taxonomía>] <qué está mal, con números: "gap 24px, spec dice 32px"> → <qué hacer>
2. …

Taxonomía permitida: medida | espaciado | tipografia | color-token | overflow-mobile |
variante-responsive | animacion-scroll | interaccion | asset-faltante | svg-roto | solapamiento | navegacion | otro

## Línea de telemetría (añádela a `_arnes/verify/ciclos.jsonl` — UNA línea, sin saltos)
{"seccion":"<id>","intento":<1|2>,"veredicto":"<PASS|FAIL>","fallos":[{"categoria":"<taxonomía>","detalle":"<con números>"}],"correccion":"<si intento 2: qué corrección funcionó>","fecha":"<YYYY-MM-DD>"}

## Riesgos / notas para el humano
- <o "ninguno">
```

- [ ] **Step 4: Crear `plantillas/qa-signal.md`** (la emite el constructor al terminar):

```markdown
QA_SIGNAL: READY_FOR_AUDIT
Audit cycle id: <id-seccion>-<YYYY-MM-DD>-<n>
Attempt: <1|2>
Seccion: <id> (fila 🔎 del LEDGER)
Spec: _arnes/spec/<id>.md
Codigo: <ruta(s) del componente>
Clone URL: <http://localhost:…>
Cambios hechos:
- <…>
Evidencia adjunta:
- salida del gate fase 3 (PASS)
- <screenshots propios si los hay — informativos, NO sustituyen al auditor>
Riesgos conocidos:
- <o "ninguno">
```

- [ ] **Step 5: Crear `plantillas/caso-de-estudio.md`**

```markdown
# Caso de estudio: <id> — QA_BLOCKED resuelto

- Fecha del bloqueo: <…> · Fecha de resolución: <…> · Resolvió: <humano>

## Qué intentó el constructor (intentos 1 y 2)
## Qué exigió el auditor (hallazgos con métricas de ambos audits)
## Por qué no convergieron
## Causa raíz real
## Solución aplicada (por el humano o dirigida por él)
## Cómo detectarlo antes — propuesta de learning
- [ ] ¿Check nuevo en un script? ¿cuál/dónde?
- [ ] ¿Ítem nuevo en checklist de fase? ¿cuál?
- [ ] ¿Referencia nueva? ¿título y síntoma para INDEX.md?
```

- [ ] **Step 6: Crear `plantillas/handoff.md`** (para pasar trabajo entre sesiones/herramientas a mitad de fase)

```markdown
# Handoff: <fase N> a medias — <fecha ISO>

- Sección en curso: <id> (estado LEDGER: <…>)
- Último comando corrido y su resultado: <comando> → <PASS/FAIL resumido>
- Siguiente paso EXACTO: <p.ej. "aplicar corrección 2 de verify/hero-audit.md">
- Trampas conocidas de esta sección: <o "ninguna">
- Archivos abiertos/tocados sin commitear: <lista>
```

- [ ] **Step 7: Crear `plantillas/adaptadores/README.md`**

```markdown
# Adaptadores por herramienta

Los genera `npx arnes-clonador-web init` (CLAUDE.md, AGENTS.md, GEMINI.md, .cursorrules,
.windsurf/rules/arnes-clonador-web.md). Todos contienen el mismo bloque: "lee arnes/SKILL.md;
el estado vive en _arnes/". Si tu herramienta usa otro archivo bootstrap, copia ese bloque ahí.
El marcador `<!-- arnes-clonador-web -->` los hace idempotentes: init nunca duplica ni destruye.
```

- [ ] **Step 8: Ampliar el doctor y su test** — en `cli/cli.mjs`, reemplazar la lista de integridad:

```js
  for (const f of ['arnes/SKILL.md', 'arnes/scripts/gate.mjs', 'arnes/scripts/capture.mjs',
    'arnes/plantillas/LEDGER.md', 'arnes/plantillas/prompt-auditor.md', 'arnes/plantillas/audit-report.md'])
    check(existsSync(join(destino, f)), `existe ${f}`, `falta ${f}`, 'npx arnes-clonador-web init (o update)');
```

y en `tests/cli.test.mjs` añadir `'arnes/SKILL.md'` y `'arnes/plantillas/prompt-auditor.md'` a la lista de archivos que init debe dejar.

- [ ] **Step 9: Verificar** — Run: `npm test` — Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add -A && git commit -m "feat: plantillas del ciclo QA (auditor, reportes, casos) + adaptadores"
```

---

### Task 14: Consolidar `referencias/` + `INDEX.md` (+ retirar `_legado/`)

**Files:**
- Create: `referencias/INDEX.md`, `referencias/01…16-*.md`, `LEARNINGS.md`
- Delete: `_legado/` (al final, cuando todo esté absorbido)

**Fuentes** (rutas relativas a la raíz de este repo; el proyecto botrust es `..`):
- A: `../.agents/skills/clonador-de-web/references/` (18 archivos)
- B: `../qa-web-agent/` (protocolos 03–08)
- C: `../codex-web-cloner-project/skills/codex-web-cloner/references/` (anti-patterns.md, framer-notes.md)
- D: `_legado/docs/` (07-casos-raros, 08-contratos, otros)

**Reglas de transformación (aplicar a CADA archivo destino):**
1. Español, ≤120 líneas, UNA lección por archivo.
2. Estructura fija: `# Título` → `**Síntoma:**` → `**Regla:**` → `**Cómo detectarlo:**` → `**Cómo arreglarlo:**` → `**Origen:**` (1 línea).
3. GENERALIZAR: fuera rutas, clases (`framer-eW8pL`), URLs y nombres de clientes. El caso concreto va a `examples/casebooks/`, la lección se queda.
4. Donde un script del arnés ya resuelve la lección, decirlo ("extract-section.mjs ya filtra nodos ocultos — esta referencia explica el porqué").

- [ ] **Step 1: Crear los 16 archivos destino** según esta tabla de mapeo (leer las fuentes y transformar):

| destino | fuentes |
|---|---|
| `01-solapamiento-margen-negativo.md` | A/01 |
| `02-extraccion-quirurgica-sin-placeholders.md` | A/02 + C/anti-patterns |
| `03-falacia-de-medidas-genericas.md` | A/03 |
| `04-transforms-y-mediciones.md` | A/04 |
| `05-html-reciclado-que-colapsa.md` | A/05 + A/11 + C/framer-notes |
| `06-reuse-first.md` | A/06 (el registro ahora ES el LEDGER — decirlo) |
| `07-qa-mobile-por-capas.md` | A/07 + B/07 |
| `08-roles-constructor-auditor.md` | A/08 + B/03 |
| `09-protocolo-qa-dos-ciclos.md` | A/09 + B/08_PROTOCOLO |
| `10-navegacion-idempotente.md` | A/10 |
| `11-original-roto-no-se-clona.md` | A/12_do_not_clone |
| `12-variantes-responsive-ocultas.md` | A/12_visible_state + A/12_framer_responsive_text |
| `13-huecos-son-imagenes-faltantes.md` | A/13 |
| `14-svg-use-y-variantes-de-tarjeta.md` | A/14 |
| `15-timing-de-animaciones-en-auditoria.md` | A/08 (parte timing) + B/05 |
| `16-evidencia-visual-anotada.md` | B/06 + B/05 (como fallback manual del diff) |

- [ ] **Step 2: Crear `referencias/INDEX.md`** — tabla síntoma → archivo (una fila por referencia, síntomas en lenguaje de lo que el agente VE):

```markdown
# INDEX de referencias — busca tu síntoma, lee SOLO ese archivo

| Si ves esto… | Lee |
|---|---|
| Una tarjeta/caja "corta" el fondo de la sección siguiente | 01-solapamiento-margen-negativo.md |
| JSON de extracción gigante, o tentación de `{/* aquí va… */}` | 02-extraccion-quirurgica-sin-placeholders.md |
| Pusiste p-8/w-16 "porque se parece" y nada calza | 03-falacia-de-medidas-genericas.md |
| Medidas distintas cada vez que mides (carruseles, sliders) | 04-transforms-y-mediciones.md |
| HTML copiado del original colapsa en altura o pierde layout | 05-html-reciclado-que-colapsa.md |
| Vas a construir algo que suena a ya construido | 06-reuse-first.md |
| Mobile "pasa" pero se ve mal al usarlo de verdad | 07-qa-mobile-por-capas.md |
| No sabes quién corrige: ¿el que audita o el que construye? | 08-roles-constructor-auditor.md |
| Llevas 3+ rondas de fix sin converger | 09-protocolo-qa-dos-ciclos.md |
| Click en el link de la página activa y algo se rompe/queda a medias | 10-navegacion-idempotente.md |
| El ORIGINAL se ve roto (overflow, glitch) y dudas si clonarlo | 11-original-roto-no-se-clona.md |
| Mides el nodo "correcto" pero los valores no cuadran / texto cambia en mobile | 12-variantes-responsive-ocultas.md |
| Hueco vertical grande que "parece espaciado" | 13-huecos-son-imagenes-faltantes.md |
| Iconos SVG invisibles o tarjetas que se leen como texto plano | 14-svg-use-y-variantes-de-tarjeta.md |
| El diff falla solo por animaciones de entrada | 15-timing-de-animaciones-en-auditoria.md |
| Necesitas auditar sin scripts (fallback manual) | 16-evidencia-visual-anotada.md |
| Inventario de secciones vacío o de una sola macro-sección | 02-extraccion-quirurgica-sin-placeholders.md |
```

- [ ] **Step 3: Crear `LEARNINGS.md`** en la raíz del paquete:

```markdown
# LEARNINGS — staging de aprendizajes del arnés

Entrada nueva = candidato. Solo se promueve a fases/scripts/referencias en un release
que pase el eval golden (ver evals/). Jerarquía: check en script > ítem de checklist > referencia.

| fecha | proyecto | candidato | propuesta (script/checklist/referencia) | estado |
|-------|----------|-----------|------------------------------------------|--------|
```

- [ ] **Step 4: Verificar y retirar legado**

Run: `wc -l referencias/*.md` (todas ≤120) y `grep -ril "botrust\|seniornest\|framer-" referencias/ | wc -l` → Expected: `0` apariciones de clientes.
Luego: `git rm -r _legado && git status` (los casebooks de Task 15 ya habrán rescatado lo que importa — si Task 15 no se ha hecho aún, posponer este `git rm` a esa task).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: referencias consolidadas (16 lecciones generalizadas) + INDEX por síntoma"
```

---

### Task 15: Examples — canónico, biblioteca y casebooks

**Files:**
- Create: `examples/canonico-hero/README.md`, `examples/canonico-hero/{ledger-row.md,spec-hero.md,Hero.tsx,hero-audit.md,bitacora-entry.md,ciclos.jsonl}`, `examples/biblioteca/README.md`, `examples/casebooks/seniornest.md`, `examples/casebooks/botrust.md`

- [ ] **Step 1: Construir el ejemplo canónico** ejecutando el arnés REAL contra el golden-site (así el ejemplo nunca miente):
  1. `node evals/servir.mjs` en una terminal.
  2. En una carpeta temporal: `node <ruta-repo>/cli/cli.mjs init --url=http://localhost:4999 --modo=clon --sin-instalar` (usar los node_modules del repo: `npm link` o copiar).
  3. Correr fase 01 y 02 SOLO para `#hero` (capture + extract-section + extract-tokens + spec relleno a mano según plantilla).
  4. Escribir `Hero.tsx` (Next.js + Tailwind) que satisfaga el spec.
  5. Auditarlo con el flujo real (diff-visual + audit-report) hasta AUDIT_PASS.
  6. Copiar los 6 artefactos resultantes a `examples/canonico-hero/` con un README que los enlace en orden:
     ledger-row → spec-hero → Hero.tsx → hero-audit → ciclos.jsonl → bitacora-entry.
     El README abre con: "Así se ve UNA sección recorriendo el arnés completo. Imita este formato."

- [ ] **Step 2: Crear `examples/biblioteca/README.md`**

```markdown
# Biblioteca de secciones-inspiración

Specs de secciones aprobadas (✅) en proyectos reales, en formato spec-de-seccion.
En fase 02 de un proyecto nuevo, ANTES de especificar desde cero, busca aquí una sección equivalente.
Llega contenido vía fase 05 (`_arnes/biblioteca-export/` → commit aquí). Nombra: `<rol>--<fuente>--<fecha>.md`.
```

- [ ] **Step 3: Casebooks** — `examples/casebooks/seniornest.md`: mover el contenido de `_legado/examples/seniornest-casebook.md` + los fragmentos con rutas/clases concretas extraídos de las referencias A/06, A/08, A/12-14 al generalizarlas. `examples/casebooks/botrust.md`: redactar el caso (fuentes: `../src/components/` y el spec §"Diagnóstico"): 5 generaciones de metodología conviviendo, 7 versiones de "Process", dos árboles Obamacare — y qué regla del arnés v2 previene cada cosa (retomada por LEDGER, reuse-first, gate 4).

- [ ] **Step 4: Verificar** — `ls examples/canonico-hero` muestra los 7 archivos; `npm test` sigue PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: ejemplo canónico real + biblioteca + casebooks de cliente"
```

---

### Task 16: Eval golden end-to-end + versión

**Files:**
- Create: `evals/correr-eval.mjs`, `evals/esperado.md`

- [ ] **Step 1: Crear `evals/correr-eval.mjs`** — automatiza el camino feliz del arnés contra el golden-site y valida los criterios de aceptación mecanizables:

```js
#!/usr/bin/env node
// # RUN: npm run eval — corre el arnés completo contra el golden-site y valida esperado.md
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, writeFileSync, readFileSync, cpSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../tests/helpers/servidor.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RUN = join(REPO, '.eval-run');
const dir = join(RUN, '_arnes');
let fallos = 0;
const paso = (nombre, fn) => {
  try { fn(); console.log(`PASS ${nombre}`); }
  catch (e) { console.error(`FAIL ${nombre}: ${String(e.message).slice(0, 300)}`); fallos++; }
};
const node = (script, ...a) => execFileSync('node', [join(REPO, script), ...a],
  { encoding: 'utf8', cwd: RUN, timeout: 180000 });

rmSync(RUN, { recursive: true, force: true });
mkdirSync(RUN, { recursive: true });
// los scripts resuelven playwright/pixelmatch desde el node_modules del repo
cpSync(join(REPO, 'node_modules'), join(RUN, 'node_modules'), { recursive: true });
const { srv, url } = await servir(join(REPO, 'evals', 'golden-site'));

paso('init', () => node('cli/cli.mjs', 'init', `--url=${url}`, '--modo=clon', '--sin-instalar'));
paso('config BUILD_CMD trivial para el eval', () => {
  const cfg = JSON.parse(readFileSync(join(dir, 'config.json'), 'utf8'));
  cfg.BUILD_CMD = 'node -e ""'; cfg.VIEWPORTS = [390, 1440];
  writeFileSync(join(dir, 'config.json'), JSON.stringify(cfg, null, 2));
});
paso('fase 1: capture', () => node('scripts/capture.mjs', `--dir=${dir}`));
paso('gate 1', () => node('scripts/gate.mjs', '--fase=1', `--dir=${dir}`));
paso('fase 2: tokens + sección hero', () => {
  node('scripts/extract-tokens.mjs', `--dir=${dir}`);
  for (const vp of [390, 1440])
    node('scripts/extract-section.mjs', `--url=${url}`, '--selector=#hero', `--viewport=${vp}`,
      `--out=${join(dir, 'spec', `raw-hero-${vp}.json`)}`,
      `--shot=${join(dir, 'captura', 'secciones', `hero-${vp}.png`)}`);
});
paso('diff hero contra sí mismo = 0% (sanidad del pipeline)', () => {
  const shot = join(dir, 'captura', 'secciones', 'hero-1440.png');
  node('scripts/diff-visual.mjs', shot, shot, `--json=${join(dir, 'verify-self.json')}`);
  const r = JSON.parse(readFileSync(join(dir, 'verify-self.json'), 'utf8'));
  if (r.porcentaje !== 0) throw new Error(`diff consigo mismo dio ${r.porcentaje}%`);
});
paso('camino negativo: gate 4 rechaza ✅ sin auditor', () => {
  writeFileSync(join(dir, 'LEDGER.md'), readFileSync(join(dir, 'LEDGER.md'), 'utf8') +
    '| hero | Hero | ✅ | spec/hero.md | src/Hero.tsx | - |\n');
  writeFileSync(join(dir, 'spec', 'hero.md'), ['## Identidad', '## Geometría', '## Tipografía y color',
    '## Contenido', '## Interacciones y animación', '## Responsive'].join('\n'));
  try { node('scripts/gate.mjs', '--fase=4', `--dir=${dir}`); throw new Error('el gate NO bloqueó'); }
  catch (e) { if (!/auto-aprueba|auditor/i.test(String(e.stdout) + String(e.stderr) + e.message)) throw e; }
});
paso('harvest con jsonl vacío no revienta', () => node('scripts/harvest.mjs', `--dir=${dir}`));

srv.close();
console.log(fallos ? `\nEVAL GOLDEN: ${fallos} fallo(s) — el cambio al arnés NO entra.` : '\nEVAL GOLDEN: OK');
process.exit(fallos ? 1 : 0);
```

- [ ] **Step 2: Crear `evals/esperado.md`**

```markdown
# Resultado esperado del eval golden

`npm run eval` debe terminar `EVAL GOLDEN: OK` con todos estos PASS:
init · config · fase 1 capture · gate 1 · fase 2 tokens+hero · diff-consigo-mismo 0% ·
camino negativo gate 4 (rechaza ✅ sin auditor) · harvest.

Además, manualmente una vez por release: recorrer el flujo completo (build de #hero + auditoría real
con sesión limpia) siguiendo SOLO SKILL.md, sin conocimiento externo — criterio de aceptación 2 del spec.

Regla de release: ningún cambio a fases/, scripts/, plantillas/ o referencias/ se mergea
si `npm run eval` no está en OK antes y después.
```

- [ ] **Step 3: Correr** — Run: `npm run eval` — Expected: `EVAL GOLDEN: OK`. Luego `npm test` → PASS.

- [ ] **Step 4: Actualizar `README.md`** del repo (raíz): reescribir el actual con: qué es el arnés v2, instalación (`npx github:<org>/arnes-clonador-web init`), los 3 comandos, el mapa de carpetas nuevo, y enlace a SKILL.md, al spec y a este plan. Mantener el "Principio Central" y la "Definición De Done" del README v1 (siguen siendo válidos).

- [ ] **Step 5: Commit + tag**

```bash
git add -A && git commit -m "feat: eval golden automatizado + README v2" && git tag v2.0.0
```

---

### Task 17: Migración del proyecto botrust (primer consumidor real)

**Working dir de esta task:** la raíz del proyecto botrust (`..` desde este repo).

- [ ] **Step 1: Archivar las 4 generaciones viejas** (mover, no borrar):

```bash
cd ..
mkdir -p _archivo
git mv .agents qa-web-agent codex-web-cloner-project .temp_cloner_template _archivo/ 2>/dev/null || mv .agents qa-web-agent codex-web-cloner-project .temp_cloner_template _archivo/
mv extract_assets.js extract_botrust.js extract_names.mjs generate_spec.js summarize.js strip_html.mjs take_screenshots.js extraction.json spec.md scratch_obamacare.html audit-report.txt Header-Original.png _archivo/
mv scripts/sync-skills.mjs _archivo/ && rmdir scripts 2>/dev/null || true
mv .gemini/commands/clone-website.toml .gemini/commands/clonador-de-web.toml _archivo/ 2>/dev/null
mv .cursor/commands/clonador-de-web.md .windsurf/workflows/clonador-de-web.md _archivo/ 2>/dev/null
```

(`tools/` se queda: son scripts CDP ad-hoc de validaciones pasadas; moverlos también a `_archivo/` si nadie los referencia — verificar con `grep -rl "tools/" src/ docs/ | head`.)

- [ ] **Step 2: Instalar el arnés v2 en botrust**

```bash
cd ..
node metodologia-clonacion-web-agnostica/cli/cli.mjs init --url=https://botrustservices.com --modo=clon
```

Expected: `arnes/` + `_arnes/` creados, adaptadores generados (CLAUDE.md de botrust ya existe con `@AGENTS.md` — verificar que init AÑADIÓ el bloque sin destruirlo), doctor PASS.

- [ ] **Step 3: Migrar el estado previo** — trasladar a mano el contenido de `ESTADO.md` (tabla de rutas con ⬜/🔧/🔎/✅/⛔ del 2026-06-08) a filas del nuevo `_arnes/LEDGER.md` (una fila por sección conocida; las rutas completas en verificación quedan 🔎 con nota en BITACORA). Copiar las últimas entradas de `BITACORA/` vieja a `_arnes/BITACORA.md` como contexto inicial. `ESTADO.md`, `VERIFICACION.md`, `CONTEXTO-CLAUDE.md` y `BITACORA/` viejos → `_archivo/`.

- [ ] **Step 4: Prueba de fuego de retomada** — en una sesión NUEVA de cualquier herramienta, decir solo: "Continúa el clonado según el arnés". Verificar que el agente: lee config+LEDGER+bitácora, corre gates para ubicar la fase, y propone la siguiente sección correcta SIN reconstruir nada ✅. Si se pierde, el fallo es del SKILL.md/adaptadores → anotarlo en LEARNINGS.md del paquete y corregir.

- [ ] **Step 5: Commit en botrust**

```bash
cd .. && git add -A && git commit -m "chore: migración al arnés v2 — generaciones viejas archivadas, arnes/ + _arnes/ instalados"
```

---

## Self-review del plan (hecho al escribirlo)

- **Cobertura del spec:** §4 estructura→T1,12-15 · §5 CLI→T11 · §6 estado→T3,11 · §7 gates→T10 · §8 scripts→T4,5,7,8,9 · §9 auditor→T12(fase 04)+T13(prompt/report) · §9bis telemetría→T5,13 · §10 modos→T10(gate 3)+T12(fases 02/03) · §11 referencias→T14 · §12 evals/learnings→T16+T14(LEARNINGS) · §13 migración→T17 · criterios 1-9→T11,16,17.
- **Sin placeholders:** todo código y contenido está inline; las únicas tareas "de transformación" (T14/T15) llevan tabla de mapeo fuente→destino + reglas + formato destino completo.
- **Consistencia de tipos:** `HEADINGS_SPEC` (gate) == headings de `plantillas/spec-de-seccion.md` == fixture de tests == eval. Formato ciclos.jsonl idéntico en ciclos.mjs, audit-report.md y tests. Estados LEDGER idénticos en ledger.mjs, plantilla y fases.
- **Riesgo conocido:** tests de Playwright en OneDrive pueden ser lentos; si molesta, mover el repo a disco local (fuera de OneDrive) es compatible con todo el plan.




