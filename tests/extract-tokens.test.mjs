import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

const execFileAsync = promisify(execFile);

test('extract-tokens produce design-tokens.json con paleta, tipografía y escala', async () => {
  const { srv, url } = await servir('evals/golden-site');
  try {
    const dir = mkdtempSync(join(tmpdir(), 'tok-'));
    mkdirSync(join(dir, 'spec'), { recursive: true });
    writeFileSync(join(dir, 'config.json'), JSON.stringify(
      { TARGET_URL: url, MODO: 'clon', STACK: 's', VIEWPORTS: [1440] }));
    await execFileAsync('node', ['scripts/extract-tokens.mjs', `--dir=${dir}`], { encoding: 'utf8', timeout: 60000 });
    const t = JSON.parse(readFileSync(join(dir, 'spec', 'design-tokens.json'), 'utf8'));
    const hex = t.colores.map(c => c.valor);
    assert.ok(hex.includes('#1a202c'), `falta el color del header/testimonio: ${hex.join(',')}`);
    assert.ok(t.tipografia.familias.some(f => /Georgia/i.test(f.valor)));
    assert.ok(t.espaciados.length >= 5, 'la escala de espaciados salió vacía');
  } finally { srv.close(); }
});
