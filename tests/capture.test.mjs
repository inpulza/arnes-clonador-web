import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './helpers/servidor.mjs';

// execFile (async) en vez de execFileSync: execFileSync bloquea el event loop del
// proceso de test, que es el mismo proceso donde vive el servidor de `servir()`.
// Con execFileSync el server nunca llega a responder al hijo → deadlock hasta el
// timeout. execFile deja el event loop libre para atender las peticiones del hijo.
const execFileAsync = promisify(execFile);

test('capture congela ground truth (screenshots, html, texto, secciones, assets)', async () => {
  const { srv, url } = await servir('evals/golden-site');
  try {
    const dir = mkdtempSync(join(tmpdir(), 'cap-'));
    await execFileAsync('node', ['scripts/capture.mjs', `--url=${url}`, `--dir=${dir}`, '--viewports=390,1440'],
      { encoding: 'utf8', timeout: 120000 });
    for (const f of ['captura/original-390.png', 'captura/original-1440.png',
      'captura/pagina.html', 'captura/texto.txt', 'captura/secciones.json', 'captura/assets/manifest.json'])
      assert.ok(existsSync(join(dir, f)), `falta ${f}`);
    const secciones = JSON.parse(readFileSync(join(dir, 'captura/secciones.json'), 'utf8'));
    const ids = secciones.map(s => s.selector);
    assert.ok(ids.includes('#hero') && ids.includes('#caracteristicas') && ids.includes('#testimonio'),
      `inventario incompleto: ${ids.join(', ')}`);
    assert.match(readFileSync(join(dir, 'captura/texto.txt'), 'utf8'), /Diseñamos espacios/);
  } finally { srv.close(); }
});
