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
