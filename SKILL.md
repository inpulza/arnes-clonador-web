---
name: arnes-clonador-web
description: Usa esta skill SIEMPRE que el usuario pida clonar, replicar, recrear o inspirarse en una página web, sección o componente (p.ej. "clona esta web", "haz una landing como la de X", "réplica pixel-perfect", "usa esta sección como inspiración"). Guía un pipeline de fases con gates ejecutables, extracción determinista con scripts y auditoría independiente. NO aplica a auditorías SEO ni a scraping de datos.
compatibility: Requiere Node 20+ y Playwright (npx playwright install chromium)
metadata:
  version: "2.0"
  author: inpulza
---

# Arnés Clonador Web

Pipeline FIJO para clonar (fidelidad máxima) o inspirarse (estructura sin copy/assets del original) en una web.
Tú NO decides qué sigue: lo decide el gate. Tu trabajo es ejecutar la fase actual y nada más.

## Protocolo de arranque (toda sesión, sin excepción)
1. Lee `_arnes/config.json`, `_arnes/LEDGER.md` y las últimas 20 líneas de `_arnes/BITACORA.md`.
2. Si `_arnes/` no existe → corre `npx arnes-clonador-web init --url=<URL>` (o pídeselo al humano).
3. Encuentra la fase actual: corre `node arnes/scripts/gate.mjs --fase=N` subiendo N desde 1;
   la primera fase cuyo gate FALLE es tu fase actual.
4. Lee SOLO el archivo de esa fase en `arnes/fases/`. No leas los demás.

## Fases
| N | Archivo | Léelo cuando | Gate |
|---|---------|--------------|------|
| 1 | `arnes/fases/01-captura.md` | vas a congelar el original | `node arnes/scripts/gate.mjs --fase=1` |
| 2 | `arnes/fases/02-spec.md` | vas a inventariar y especificar | `node arnes/scripts/gate.mjs --fase=2` |
| 3 | `arnes/fases/03-build.md` | specs APROBADOS y vas a construir | `node arnes/scripts/gate.mjs --fase=3` |
| 4 | `arnes/fases/04-verify.md` | eres el AUDITOR (sesión limpia) | `node arnes/scripts/gate.mjs --fase=4` |
| 5 | `arnes/fases/05-close.md` | todas las secciones están ✅ o ⛔ | `node arnes/scripts/gate.mjs --fase=5` |

## Reglas duras (violarlas = trabajo desechado)
1. PROHIBIDO construir sin aprobación humana de los specs (`APROBADO_SPECS: sí` en el LEDGER).
2. PROHIBIDO reconstruir una sección con estado ✅. Reúsala tal cual.
3. PROHIBIDO medir a ojo: toda medida sale de `node arnes/scripts/extract-section.mjs`.
4. El constructor NUNCA se auto-aprueba: solo el auditor (sesión nueva y limpia instanciada con
   `arnes/plantillas/prompt-auditor.md`) puede poner ✅ en el LEDGER.
5. En modo `inspiracion`: PROHIBIDO copy literal y assets del original (el gate de fase 3 lo verifica).

## Al terminar cualquier bloque de trabajo
Añade una entrada a `_arnes/BITACORA.md` usando la plantilla de su cabecera
(Qué se hizo / Decisiones / Pendientes / Archivos / Evidencia). Pega salidas PASS/FAIL reales, no afirmaciones.

## Si algo se ve raro o un fix no converge
Busca el síntoma en `arnes/referencias/INDEX.md` y lee SOLO el archivo que indica.

## Alcance
Este arnés extrae estructura y estilo. NO roba contenido con copyright: en modo `inspiracion` los textos
se reescriben y los assets se sustituyen. Los MCPs de navegador son opcionales; los scripts de
`arnes/scripts/` son la ruta por defecto y funcionan en cualquier herramienta con shell.
