# Casebook (cautelar): BoTrust — cómo se ve un clon SIN arnés

## Contexto
Clon multipágina hecho a lo largo de **cinco "generaciones" de metodología** que nunca se consolidaron.
Cada sesión nueva arrancó **a ciegas**: sin leer un estado compartido, eligió su propio protocolo y su
propia convención de nombres, y volvió a construir trabajo que una sesión anterior ya había dado por bueno.
El resultado no es un bug puntual: es entropía estructural. Este caso existe para que NO se repita.

## Qué pasó (la evidencia en `src/components/`)
- **Siete versiones de "Process"** conviviendo, ninguna retirada:
  `ProcessSection.tsx` (raíz), `home/Process.tsx`, `shared/SharedProcessSection.tsx`,
  `team/TeamProcess.tsx`, `obamacare/ObamacareProcess.tsx`, `v3/ProcesoV3.tsx`,
  `v3/obamacare/ProcesoObamacare.tsx`. Español e inglés mezclados, `shared/` que no comparte nada.
- **Tres generaciones de "Hero"** en paralelo, sin una marcada como la canónica.
- **Dos árboles de componentes para la MISMA página Obamacare**: `obamacare/` y `v3/obamacare/`, con
  **convenciones de nombres invertidas** entre sí. Nadie sabía cuál renderizaba la ruta en producción.

## Causa raíz
No había un lugar único que dijera *qué secciones existen, cuáles están aprobadas y dónde vive su código*.
Sin ese registro, "reusar" era imposible (no sabías qué reusar) y "reconstruir" era el camino por defecto.
Cada sesión, además, definía su propio flujo, así que el trabajo ni siquiera divergía de forma comparable.

## Cómo lo previene el arnés v2 (mapa fallo → regla)
- **Empezar a ciegas / protocolo distinto por sesión** → **Protocolo de arranque** (SKILL.md): toda sesión,
  sin excepción, lee `_arnes/config.json` + `_arnes/LEDGER.md` + bitácora y deja que `gate.mjs` decida la
  fase. Se **retoma** el estado, no se reinventa. Y los **adaptadores únicos** (CLAUDE.md/AGENTS.md/… que
  genera `init`, todos apuntando al MISMO `SKILL.md` y al MISMO `_arnes/`) garantizan que cualquier
  herramienta/sesión converja en un solo pipeline fijo.
- **Reconstruir lo ya aprobado (7×Process, 3×Hero)** → **Regla dura 2**: PROHIBIDO reconstruir una sección
  en estado ✅; se reúsa tal cual. La fase 03 obliga al paso **reuse-first** antes de escribir una línea.
- **Dos árboles paralelos para una página** → el **LEDGER** admite UNA fila por sección con un `id` canónico
  (minúsculas/guiones); no caben `obamacare` y `v3/obamacare` como dos verdades. Una sección = una fila = un `codigo`.
- **Nadie autoriza qué es "lo bueno"** → **Gate 4 / auditor**: solo el auditor (sesión limpia) pone ✅, y ese
  ✅ vive en el LEDGER, no en la memoria de una sesión. Sin auditor no hay versión "aprobada" que proteger… ni
  que duplicar por accidente.

## Moraleja
BoTrust no falló por falta de talento por sesión, sino por falta de **continuidad y de una única fuente de
verdad**. El arnés convierte eso en mecánica: registro (LEDGER) + retomada por gate + reuse-first + auditor.
