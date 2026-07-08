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
