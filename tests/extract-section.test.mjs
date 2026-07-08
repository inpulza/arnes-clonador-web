import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

const execFileAsync = promisify(execFile);

function correr(args) {
  try { return { out: execFileSync('node', ['scripts/extract-section.mjs', ...args], { encoding: 'utf8', timeout: 60000 }), code: 0 }; }
  catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.status }; }
}

async function correrAsync(args) {
  try { const { stdout, stderr } = await execFileAsync('node', ['scripts/extract-section.mjs', ...args], { encoding: 'utf8', timeout: 60000 }); return { out: stdout + stderr, code: 0 }; }
  catch (e) { return { out: String(e.stdout) + String(e.stderr), code: e.code ?? 1 }; }
}

test('rechaza body/html y exige selector', () => {
  assert.equal(correr(['--url=http://x.test']).code, 2);
  const r = correr(['--url=http://x.test', '--selector=body']);
  assert.equal(r.code, 2);
  assert.match(r.out, /prohibid/i);
});

test('extrae geometría, tipografía completa, svg, y filtra nodos ocultos', async () => {
  const { srv, url } = await servir('evals/golden-site');
  try {
    const dir = mkdtempSync(join(tmpdir(), 'ext-'));
    const out = join(dir, 'hero.json');
    const shot = join(dir, 'hero.png');
    const r = await correrAsync([`--url=${url}`, '--selector=#hero', `--out=${out}`, `--shot=${shot}`, '--viewport=1440']);
    assert.equal(r.code, 0, r.out);
    const arbol = JSON.parse(readFileSync(out, 'utf8'));
    const json = JSON.stringify(arbol);
    const h1 = arbol.hijos.find(h => h.tag === 'h1');
    assert.equal(h1.estilos.fontSize, '44px');
    assert.equal(h1.estilos.fontWeight, '700');
    assert.ok(h1.texto.includes('Diseñamos espacios'));
    assert.ok(!json.includes('no debe medirse'), 'el nodo display:none se coló (lección 12)');
    assert.ok(existsSync(shot), 'falta el screenshot del elemento');
    const r2 = await correrAsync([`--url=${url}`, '--selector=.tarjeta.destacada', `--out=${join(dir, 't.json')}`]);
    assert.equal(r2.code, 0, r2.out);
    assert.match(readFileSync(join(dir, 't.json'), 'utf8'), /"svg":\s*"<svg/, 'el SVG inline no se capturó (Ley 7)');
  } finally { srv.close(); }
});
