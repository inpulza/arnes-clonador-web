#!/usr/bin/env node
// # RUN: node evals/servir.mjs  → sirve el golden-site en http://localhost:4999
import { servir } from '../tests/helpers/servidor.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), 'golden-site');
const { url } = await servir(raiz, 4999);
console.log(`Golden site sirviendo en ${url} — Ctrl+C para parar`);
