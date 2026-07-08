import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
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

test('fase 5: sección ⬜ jamás construida bloquea el cierre', () => {
  const { dir } = fixture();
  const ledger = readFileSync(join(dir, 'LEDGER.md'), 'utf8');
  writeFileSync(join(dir, 'LEDGER.md'), ledger + '| faq | Preguntas | ⬜ | spec/hero.md | - | - |\n');
  const r = correr(5, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /sin cerrar/);
});

test('fase 3 inspiracion: SRC_DIR inexistente falla en vez de pasar en vacío', () => {
  const { raiz, dir } = fixture({ modo: 'inspiracion' });
  const cfg = JSON.parse(readFileSync(join(dir, 'config.json'), 'utf8'));
  cfg.SRC_DIR = join(raiz, 'no-existe');
  writeFileSync(join(dir, 'config.json'), JSON.stringify(cfg));
  const r = correr(3, dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /SRC_DIR no existe/);
});
