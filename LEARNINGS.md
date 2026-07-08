# LEARNINGS — staging de aprendizajes del arnés

Entrada nueva = candidato. Solo se promueve a fases/scripts/referencias en un release
que pase el eval golden (ver evals/). Jerarquía: check en script > ítem de checklist > referencia.

| fecha | proyecto | candidato | propuesta (script/checklist/referencia) | estado |
|-------|----------|-----------|------------------------------------------|--------|
| 2026-07-08 | (bootstrap) | node --test <dir> no funciona en Node 24/Windows | script: usar glob "tests/**/*.test.mjs" en package.json | promovido |
| 2026-07-08 | (bootstrap) | execFileSync + servidor en el mismo proceso = deadlock | checklist: tests de integración usan execFile async | promovido |
