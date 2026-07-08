# Arnés Clonador Web (arnes-clonador-web)

Sistema portable para clonar o inspirarse en webs con **cualquier agente de código** (Claude, Codex,
Cursor, Gemini, Antigravity…), con fases gateadas, scripts deterministas y auditor independiente.

## Instalación

```bash
# Cuando el paquete esté publicado:
npx github:<org>/arnes-clonador-web init --url=https://sitio.com --modo=inspiracion

# Hoy (org pendiente de publicación), corre el CLI directo desde su ruta:
node <ruta-al-repo>/cli/cli.mjs init --url=https://sitio.com --modo=inspiracion
```

Luego abre tu agente en el proyecto y dile: **"Continúa el clonado según el arnés (lee `arnes/SKILL.md`)."**

## Comandos

| Comando | Qué hace |
|---|---|
| `init --url=… [--modo=clon\|inspiracion] [--stack=…] [--viewports=…] [--forzar] [--sin-instalar]` | Instala `arnes/` (vendor) y `_arnes/` (estado del proyecto: config, LEDGER, BITÁCORA, DECISIONES) |
| `doctor [--sin-deps]` | Verifica entorno (Node 20+, dependencias, chromium) e integridad de `arnes/` y `_arnes/` |
| `update` | Actualiza `arnes/` a la última versión sin tocar `_arnes/` (tu progreso queda intacto) |

## Pipeline

Seis fases, cada una con su gate ejecutable (`node arnes/scripts/gate.mjs --fase=N`). No avanzas de
fase mientras el gate falle — el gate decide, no el criterio del agente.

| Fase | Qué hace | Gate |
|---|---|---|
| 0 | Instalación — `_arnes/` con config, LEDGER, BITÁCORA y DECISIONES | `--fase=0` |
| 1 | Captura — congela la ground truth del original (screenshots, HTML, texto, inventario, assets) | `--fase=1` |
| 2 | Spec — inventaría secciones en el LEDGER, extrae design tokens y especifica cada sección | `--fase=2` |
| 3 | Build — construye SOLO tras aprobación humana de los specs; corre el build y valida reglas de modo | `--fase=3` |
| 4 | Verify — el auditor (sesión limpia) diffea visualmente contra el original y firma el veredicto | `--fase=4` |
| 5 | Close — sin secciones abiertas, harvest de telemetría, casos de estudio para las bloqueadas | `--fase=5` |

## Mapa de carpetas

```text
SKILL.md        Entrada única del arnés: protocolo de arranque, fases, reglas duras.
cli/            CLI de instalación (init/doctor/update).
scripts/        Extracción y validación deterministas (capture, extract-tokens, extract-section,
                diff-visual, gate, harvest) — la ruta por defecto, funciona en cualquier shell.
fases/          Un archivo por fase (01-captura.md … 05-close.md); se lee SOLO el de la fase actual.
plantillas/     LEDGER, BITÁCORA, DECISIONES, config.json, prompt del auditor, specs, reportes, casos.
referencias/    Lecciones generalizadas por síntoma (INDEX.md enruta el síntoma al archivo).
examples/       Ejemplo canónico end-to-end (una sección completa) + biblioteca + casebooks reales.
evals/          Eval golden (golden-site + correr-eval.mjs) — el gate de calidad del propio arnés.
LEARNINGS.md    Staging de aprendizajes: solo se promueven a fases/scripts/referencias si pasan el eval.
```

## Cómo funciona la garantía de calidad

- **El constructor nunca se auto-aprueba.** Solo un **auditor en sesión limpia** (instanciado con
  `plantillas/prompt-auditor.md`, sin el contexto del constructor) puede firmar `AUDIT_PASS`/`REAUDIT_PASS`
  y marcar una sección `✅` en el LEDGER.
- **Máximo 2 ciclos** por sección (FAIL → fix → re-audit). Si el segundo también falla, la sección queda
  `⛔` y decide un humano — nunca un tercer ciclo automático.
- **Toda auditoría deja telemetría** en `_arnes/verify/ciclos.jsonl`. `harvest.mjs` la agrega en
  `resumen-ciclos.md` y detecta categorías de fallo recurrentes (candidatos a promover a `LEARNINGS.md`).
- **Ningún cambio al arnés mismo se mergea** si `npm run eval` (ver [`evals/esperado.md`](evals/esperado.md))
  no queda en `OK` antes y después del cambio — es el anti-degradación del harness.

## Principio Central

Un clon no se aprueba porque "se parece". Se aprueba cuando original y clon sobreviven a comparación
visual, medición DOM, estados interactivos, scroll real, responsive y navegación repetida sin
diferencias bloqueantes.

## Definición De Done

Una sección/página está lista cuando:

- No hay `⬜`/`🔧`/`🔎` abiertos: todo está `✅` verificado o `⛔` con decisión humana documentada.
- Mobile 390 y desktop no tienen overflow accidental.
- Navbar, footer, CTA y componentes comunes coinciden con su contrato (reuse-first, no se reconstruye
  lo que ya existe).
- Hover, tap, accordion, dropdown, sticky y scroll reveal fueron probados cuando aplican.
- Existe evidencia real: capturas, mediciones (`extract-section.mjs`) y diff visual (`diff-visual.mjs`).
- El auditor emitió `AUDIT_PASS` o `REAUDIT_PASS` — nunca el constructor.

## Más información

- [`SKILL.md`](SKILL.md) — entrada única, protocolo de arranque y reglas duras.
- [`docs/superpowers/specs/2026-07-08-arnes-clonador-web-v2-design.md`](docs/superpowers/specs/2026-07-08-arnes-clonador-web-v2-design.md) — spec de diseño v2.
- [`docs/superpowers/plans/2026-07-08-arnes-clonador-web-v2.md`](docs/superpowers/plans/2026-07-08-arnes-clonador-web-v2.md) — plan de implementación v2.
- [`examples/canonico-hero/README.md`](examples/canonico-hero/README.md) — ejemplo canónico, una sección recorriendo el pipeline completo.
- [`evals/esperado.md`](evals/esperado.md) — qué debe pasar `npm run eval` y la regla de release.
