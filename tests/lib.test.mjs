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
