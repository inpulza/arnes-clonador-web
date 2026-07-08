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
  const r = correr([join(dir, 'a.png'), join(dir, 'b.png'), '--umbral=99', `--json=${join(dir, 'r.json')}`]);
  assert.equal(r.code, 0, r.out);
  const json = JSON.parse(readFileSync(join(dir, 'r.json'), 'utf8'));
  assert.match(json.nota, /dimensiones distintas/);
  assert.equal(json.veredicto, 'PASS');
});

test('sin argumentos → exit 2 con uso', () => {
  const r = correr([]);
  assert.equal(r.code, 2);
  assert.match(r.out, /Uso:/);
});
