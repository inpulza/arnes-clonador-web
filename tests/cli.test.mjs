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
  for (const f of ['arnes/SKILL.md', 'arnes/scripts/gate.mjs', 'arnes/plantillas/LEDGER.md',
    'arnes/plantillas/prompt-auditor.md',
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
  writeFileSync(join(dir, 'arnes/plantillas/LEDGER.md'), 'MODIFICADO LOCALMENTE');
  writeFileSync(join(dir, '_arnes/LEDGER.md'), 'ESTADO DEL CLIENTE');
  const r = correr(dir, ['update']);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(readFileSync(join(dir, 'arnes/plantillas/LEDGER.md'), 'utf8'), /MODIFICADO/);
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
