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
