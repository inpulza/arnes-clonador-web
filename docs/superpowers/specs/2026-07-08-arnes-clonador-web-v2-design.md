# Spec: Arnés Portable de Clonado/Inspiración Web v2

**Fecha:** 2026-07-08
**Estado:** Diseño aprobado por Jordan (pendiente revisión del spec escrito)
**Repo destino:** este repo (`metodologia-clonacion-web-agnostica`), que se reestructura según este spec.

---

## 1. Resumen

Consolidar las 5 generaciones de metodología de clonado web dispersas en el proyecto botrust en **un solo paquete portable**, distribuido vía GitHub + instalador `npx`, que cualquier agente de código (Claude Code, Cursor, Windsurf, Antigravity/Gemini, Codex) pueda ejecutar paso a paso para clonar o inspirarse en una web con fidelidad verificable — incluso con modelos poco inteligentes.

El paquete sigue la metodología oficial de Anthropic para Agent Skills y arneses (spec agentskills.io + Building Effective Agents + Context Engineering + Claude Code best practices, investigadas en vivo el 2026-07-08).

## 2. Requisitos duros

1. **Agnóstico de herramienta:** el núcleo solo usa las dos primitivas que toda herramienta de agente comparte: leer/escribir archivos y correr comandos de shell. MCPs, hooks y subagentes nativos son aceleradores opcionales con ruta alternativa documentada.
2. **A prueba de modelos débiles:** el modelo nunca decide qué sigue (workflow de fases fijas, no agente libre); todo lo mecánico o de precisión vive en scripts deterministas; el modelo solo ejecuta la fase actual, llena plantillas e interpreta PASS/FAIL.
3. **Reciclable sin degradarse:** cero datos de cliente en el paquete; estado por-proyecto separado; aprendizajes entran por staging y solo se promueven si pasan el eval golden; regla de poda en cada release.

## 3. Principios de Anthropic aplicados (fundamento)

| Principio | Fuente | Materialización en el arnés |
|---|---|---|
| Workflow, no agente | Building Effective Agents | Pipeline fijo de 6 fases; los gates deciden el avance, no el modelo |
| Inteligencia en scripts | Agent Skills best practices | capture/extract/diff/gate como código; "el código del script nunca entra al contexto, solo su output" |
| Progressive disclosure (3 niveles) | Agent Skills spec | SKILL.md corto → un archivo por fase → referencias profundas solo si algo falla |
| Estado en filesystem | Context Engineering (structured note-taking) | LEDGER + BITÁCORA + DECISIONES por proyecto; toda sesión retoma leyendo 3 archivos |
| Ground truth congelada | Building Effective Agents | La captura del original en fase 01 es la verdad de todo el proyecto; nunca se compara contra el sitio vivo ni contra memoria |
| Evidencia, no afirmaciones | Claude Code best practices | Cierre de sección exige pegar output del verificador en la BITÁCORA |
| Revisión en contexto limpio | Claude Code best practices | Auditor independiente que nunca ve la conversación del constructor |
| Stopping conditions | Building Effective Agents / ref-09 propia | Máx 2 ciclos QA; luego ⛔ y humano |
| Evals antes de docs | Agent Skills best practices / skill-creator | evals/ golden site con resultado esperado; cambios al arnés se validan contra él |
| Solve, don't punt | Agent Skills best practices | Scripts con errores accionables ("Campo X falta. Disponibles: …"), sin voodoo constants |
| RUN vs READ explícito | Blog Agent Skills | Cabecera `# RUN:` o `# READ:` en cada script |

## 4. Estructura del paquete (este repo, reestructurado)

```
arnes-clonador-web/                  ← nombre CLI-friendly del repo en GitHub
├── package.json                     ← bin: cli.mjs; deps: playwright, pixelmatch
├── SKILL.md                         ← ÚNICA entrada (<100 líneas): frontmatter name+description,
│                                       mapa de fases, 5 reglas duras, protocolo de retomada
├── cli/
│   └── cli.mjs                      ← comandos init / doctor / update
├── fases/
│   ├── 00-init.md                   ← (referencia; la ejecuta el CLI, no el modelo)
│   ├── 01-captura.md
│   ├── 02-spec.md
│   ├── 03-build.md
│   ├── 04-verify.md
│   └── 05-close.md
├── scripts/
│   ├── capture.mjs                  ← screenshots multi-viewport + HTML + assets + computed styles
│   ├── extract-section.mjs          ← geometría/estilos de UN selector (fusión corregida de 01/02/03)
│   ├── extract-tokens.mjs           ← → design-tokens.json
│   ├── diff-visual.mjs              ← pixelmatch con umbral → PASS/FAIL + % + imagen diff
│   ├── gate.mjs                     ← valida artefactos de fase N antes de permitir N+1 (exit code)
│   └── harvest.mjs                  ← agrega ciclos.jsonl → resumen de patrones de fallo (fase 05)
├── plantillas/
│   ├── LEDGER.md, BITACORA.md, DECISIONES.md, config.json
│   ├── spec-de-seccion.md
│   ├── prompt-auditor.md            ← convierte una sesión fresca en el auditor independiente
│   ├── audit-report.md, qa-signal.md, handoff.md
│   ├── caso-de-estudio.md           ← para QA_BLOCKED resueltos por humano
│   └── adaptadores/                 ← CLAUDE.md, AGENTS.md, GEMINI.md, .cursorrules, .windsurf
├── referencias/
│   ├── INDEX.md                     ← tabla "síntoma → archivo"
│   └── NN-*.md                      ← lecciones consolidadas y GENERALIZADAS (sin datos de cliente)
├── examples/
│   ├── canonico-hero/               ← 1 ejemplo completo de punta a punta (ledger→spec→código→audit→bitácora)
│   ├── biblioteca/                  ← specs de secciones-inspiración reutilizables entre proyectos
│   └── casebooks/                   ← casos de cliente (seniornest, botrust) separados de las lecciones
├── evals/
│   ├── golden-site/                 ← sitio estático pequeño incluido en el repo
│   └── esperado.md                  ← checklist de resultado esperado
└── LEARNINGS.md                     ← staging de aprendizajes antes de promover
```

Regla: **el paquete nunca contiene datos de un cliente.** Todo lo específico vive en el proyecto del cliente.

### SKILL.md — contrato

- Frontmatter: `name: arnes-clonador-web` (== carpeta), `description` en tercera persona con keywords reales de Jordan ("clonar web", "réplica", "inspirarse en [URL]", "landing como la de X") diciendo QUÉ hace y CUÁNDO usarla; `compatibility: Requiere Node 20+, Playwright`.
- Cuerpo <100 líneas: qué es el arnés, tabla de fases con "cuándo leer cada archivo", 5 reglas duras (no construir sin spec aprobado; no reconstruir secciones ✅; prohibido copy/assets literales en modo inspiración; el constructor nunca se auto-aprueba; toda sesión arranca leyendo config+LEDGER+bitácora), y el comando de invocación canónico para herramientas sin auto-triggering.
- Declaración de alcance (no-sorpresa): extrae estructura/estilo; NO roba contenido con copyright; el modo inspiración parafrasea y sustituye assets.

## 5. Distribución: GitHub + npx

Tres comandos (`npx github:inpulza/arnes-clonador-web <cmd>`; publicable a npm más adelante sin cambios):

- **`init`** — instala el arnés en el proyecto actual:
  1. Copia `arnes/` vendorizado al proyecto (los agentes deben poder *leer* los archivos; `node_modules` está gitignoreado → no sirve como hogar).
  2. Pregunta (o acepta flags): `--url`, `--modo clon|inspiracion`, `--stack`, `--viewports` (default 390,768,1440).
  3. Crea `_arnes/` con config.json, LEDGER.md, BITACORA.md, DECISIONES.md desde plantillas.
  4. Genera los adaptadores (CLAUDE.md, AGENTS.md, GEMINI.md, .cursorrules, .windsurf) — 3 líneas: "Lee arnes/SKILL.md y síguelo. El estado vive en _arnes/." Si el archivo ya existe, añade la sección sin destruir contenido.
  5. Instala deps (playwright + pixelmatch) y corre `doctor`.
  6. Imprime el siguiente paso: "Abre tu agente y dile: continúa el clonado según el arnés."
- **`doctor`** — valida Node ≥20, browsers de Playwright, integridad de `_arnes/`, frescura vs GitHub. Falla temprano con el comando exacto de arreglo.
- **`update`** — re-sincroniza `arnes/` (núcleo) **sin tocar jamás `_arnes/`** (estado del cliente).

## 6. Estado por proyecto: `_arnes/`

```
[proyecto-cliente]/_arnes/
├── config.json      ← TARGET_URL, MODO, STACK, VIEWPORTS
├── LEDGER.md        ← tabla de secciones: id | nombre | estado ⬜/🔧/🔎/✅/⛔ | rutas spec/código/evidencia
├── BITACORA.md      ← append-only; plantilla fija: Qué se hizo / Decisiones / Pendientes / Archivos
├── DECISIONES.md    ← inmutable: elecciones con su porqué (anti-regresión)
├── captura/         ← ground truth congelada del original
├── spec/            ← un spec por sección + design-tokens.json
└── verify/          ← diffs, reportes de auditoría, evidencia QA
    ├── ciclos.jsonl ← telemetría append-only: una línea por ciclo de auditoría (§9bis)
    └── casos/       ← casos de estudio de QA_BLOCKED resueltos por humano
```

**Protocolo de retomada** (mata el problema de las 7 versiones de "Process"): toda sesión nueva lee `config.json` + `LEDGER.md` + últimas 20 líneas de `BITACORA.md`, toma la siguiente sección no-✅ y continúa. Prohibido construir una sección ya ✅ — el reuse-first deja de ser consejo y pasa a ser estado verificable.

## 7. Pipeline de fases y gates

`node arnes/scripts/gate.mjs --fase=N` valida artefactos con exit code entre cada fase:

| Fase | Ejecuta | Produce | Gate valida |
|---|---|---|---|
| 00 Init | el CLI (no el modelo) | `_arnes/` completo | config.json con campos obligatorios |
| 01 Captura | constructor + capture.mjs | ground truth congelada | screenshot por viewport, HTML, manifest de assets existen |
| 02 Spec | constructor + extract-*.mjs | inventario, spec por sección, tokens | cada sección tiene spec con campos obligatorios; tokens.json parsea |
| — | **CHECKPOINT HUMANO** | Jordan aprueba specs | marca de aprobación en LEDGER |
| 03 Build | constructor | componentes, sección por sección | build compila; sección registrada 🔎 en LEDGER |
| 04 Verify | **auditor independiente** + diff-visual.mjs | audit-report + veredicto | diff < umbral por viewport; existe `AUDIT_PASS` firmado por auditor |
| 05 Close | constructor + harvest.mjs | resumen-ciclos, learnings, biblioteca | LEDGER sin 🔧/🔎; existe resumen-ciclos.md; todo ⛔ resuelto tiene su caso de estudio |

- Umbral inicial de diff visual: 3% por viewport (configurable en config.json; se calibra con el eval golden).
- Fan-out: cada sección es una tarea autocontenida ("construye SOLO la sección X usando su spec + design-tokens.json, luego corre el verificador"). En herramientas con subagentes puede paralelizarse; el arnés NO depende del paralelismo.

## 8. Motor de scripts

Comunes a todos: Node puro + Playwright, `--help`, cabecera `# RUN:`/`# READ:`, salidas token-eficientes (JSON compacto o PASS/FAIL + ≤3 líneas de diagnóstico, nunca dumps), errores accionables, rutas con forward slashes, sin `return` top-level (funciones envueltas — corren en cualquier evaluate o en Playwright).

- **capture.mjs `<url>`** — por cada viewport de config: screenshot full-page, HTML renderizado, computed styles de secciones de primer nivel, descarga de assets + manifest.json. Reemplaza take_screenshots.js (hardcodeado) y los ~18 scripts ad-hoc de tools/.
- **extract-section.mjs `<url> <selector>`** — selector OBLIGATORIO (imposible extraer body entero — corrige el bug de 01_extract_dom.js). Captura tipografía completa (fontSize/fontWeight/lineHeight/letterSpacing — hoy ausentes), posición además de tamaño, margin; filtra variantes Framer ocultas por visibilidad real (lección 12); congela/descuenta transforms antes de medir (lección 04); extrae SVGs reales inline (Ley 7); profundidad máxima con aviso.
- **extract-tokens.mjs** — paleta, familias tipográficas, escala de espaciados, radios → design-tokens.json.
- **diff-visual.mjs `<original> <clon>`** — pixelmatch, umbral de config, produce % + imagen diff + PASS/FAIL. Convierte el "match perfecto a ojímetro" en métrica.
- **gate.mjs `--fase=N`** — validaciones de la tabla §7. Exit code ≠0 bloquea.

MCPs de navegador (Chrome DevTools, Playwright MCP, etc.): documentados en `fases/01-captura.md` como **ruta B opcional** con los mismos snippets; el núcleo nunca los requiere.

## 9. Verificación de dos capas — el constructor nunca se auto-aprueba

**Capa 1 — Scripts:** diff-visual + gate. Deterministas, incontaminables. El constructor los ejecuta pero no puede influir en el veredicto.

**Capa 2 — Auditor independiente (contexto limpio):**
- Insumos del auditor: spec de la sección + captura original congelada + clon corriendo + checklist de auditoría. **Nunca ve** la conversación, razonamientos ni código del constructor.
- Implementación portable: `plantillas/prompt-auditor.md` es un prompt autocontenido. En Claude Code se lanza como subagente; en Cursor/Windsurf/Antigravity se abre una sesión/chat NUEVA con ese prompt (el aislamiento lo da la sesión fresca, no la herramienta).
- Handoff por archivo: el auditor escribe `_arnes/verify/<seccion>-audit.md` — veredicto + lista ordenada de correcciones, cada una con evidencia (medida original vs clon, % diff, referencia a screenshot). El constructor lee y ejecuta. (Formaliza ref-08.)
- **Solo el auditor mueve secciones a ✅.** El gate de fase 04 exige el archivo de auditoría con `AUDIT_PASS`.
- Estrictez calibrada: reportar SOLO desviaciones de fidelidad contra spec/original, con métrica; prohibido opinar sobre preferencias (evita ruido y sobre-ingeniería en modelos débiles).
- Stopping: máx 2 ciclos auditoría→fix→reauditoría (ref-09); al segundo fallo, ⛔ `QA_BLOCKED` + decisión humana.

## 9bis. Telemetría de ciclos QA — el arnés se documenta a sí mismo

Todo ciclo constructor→auditor deja rastro estructurado y minable, no solo prosa. Es la materia prima de las mejoras del arnés.

**`_arnes/verify/ciclos.jsonl`** (append-only, una línea JSON por ciclo de auditoría):

```json
{"seccion": "hero", "intento": 1, "veredicto": "FAIL",
 "fallos": [{"categoria": "espaciado", "detalle": "gap 24px vs 32px original"},
            {"categoria": "variante-responsive", "detalle": "texto desktop en viewport 390"}],
 "correccion": "gap-8 + copy mobile scopeado bajo 810px", "fecha": "2026-07-10"}
{"seccion": "hero", "intento": 2, "veredicto": "PASS", "fallos": [], "fecha": "2026-07-10"}
```

- **Taxonomía fija de fallos** (vocabulario cerrado para que los patrones agreguen entre proyectos): `medida`, `espaciado`, `tipografia`, `color-token`, `overflow-mobile`, `variante-responsive`, `animacion-scroll`, `interaccion`, `asset-faltante`, `svg-roto`, `solapamiento`, `navegacion`, `otro` (con detalle obligatorio). Sembrada desde las 18 lecciones existentes; se extiende solo vía promoción de LEARNINGS.
- Quién escribe: **el auditor**, como paso obligatorio de su checklist — la plantilla `audit-report.md` incluye la línea JSONL lista para copiar (un modelo débil solo rellena campos).
- Los tres desenlaces quedan capturados: PASS a la primera (qué salió bien), FAIL→fix→PASS (qué falló y qué corrección funcionó — el patrón oro que quieres minar), y FAIL→FAIL→⛔ (dónde el arnés no alcanzó).

**Casos QA_BLOCKED — la entrada del humano:** cuando Jordan resuelve un ⛔, la resolución no puede quedarse en su cabeza. El gate de fase 05 exige que todo ⛔ resuelto tenga su `_arnes/verify/casos/<seccion>.md` (plantilla `caso-de-estudio.md`): qué intentó el constructor, qué exigió el auditor, por qué no convergieron, cuál era la causa raíz, cuál fue la solución humana, y **cómo detectarlo antes** (¿nuevo ítem de checklist? ¿nuevo check en un script? ¿nueva referencia?).

**Cosecha (fase 05):** `node arnes/scripts/harvest.mjs` agrega `ciclos.jsonl` + `casos/` y produce `_arnes/verify/resumen-ciclos.md`: categorías de fallo más frecuentes, secciones que necesitaron 2 ciclos, ⛔ y sus causas raíz, y una lista de **candidatos a learning** que se anexan a `LEARNINGS.md` del paquete. El humano no arranca de cero: lee el resumen, no los logs.

## 10. Modos: clon vs inspiración

`config.json.MODO`, consultado por fases 02/03/04:

- **clon** — fidelidad máxima; copy y assets del original (sitios propios o del cliente).
- **inspiracion** (caso principal de Inpulza) — se extrae la ESTRUCTURA (geometría, ritmo, tipografía como sistema, animación, interacción); el gate de fase 03 **rechaza** copy literal y assets hotlinkeados del original; exige textos del cliente y assets sustituidos. Cada spec de sección aprobada se copia a `examples/biblioteca/` del paquete para reutilización futura.

## 11. Base de conocimiento consolidada

Fusionar en `referencias/`: las 18 lecciones de `.agents/skills/clonador-de-web/references/` + los 9 protocolos de `qa-web-agent/` + anti-patterns de `codex-web-cloner-project/` + los 12 docs actuales de este repo. Con:
(a) renumeración sin colisiones (hoy hay tres `12_*`);
(b) `INDEX.md` con tabla "síntoma → archivo";
(c) lección genérica separada del caso de cliente (SeniorNest/Botrust → `examples/casebooks/`);
(d) un solo idioma (español) y terminología consistente;
(e) referencias a UN nivel de profundidad desde SKILL.md/fases (sin cadenas ref→ref).

## 12. Anti-degradación y ciclo de mejora del arnés

El ciclo completo, de proyecto a versión nueva del arnés:

```
proyecto real → ciclos.jsonl + casos/ (§9bis)
             → harvest.mjs → resumen-ciclos.md
             → candidatos a LEARNINGS.md (staging del paquete)
             → SESIÓN DE MEJORA: se leen resumen + learnings, se proponen cambios
               (nueva referencia / nuevo ítem de checklist / nuevo check en script)
             → eval golden ANTES y DESPUÉS del cambio
             → si mejora: se promueve, versión nueva del arnés (git tag) → `npx update` la lleva a todos los proyectos
             → si no mejora: se descarta o se reformula
```

- `evals/golden-site/`: sitio estático pequeño en el repo + `esperado.md`. Ningún cambio al arnés entra sin pasar por él.
- **Jerarquía de promoción de un learning** (de más a menos valioso): (1) check nuevo en un script — el error se vuelve imposible; (2) ítem nuevo en la checklist de una fase — el error se detecta antes; (3) referencia nueva en `referencias/` + INDEX — el error se resuelve más rápido. Aspirar siempre al nivel más alto posible: mover el aprendizaje a código, no a prosa.
- Generalizar siempre ("los sitios Wix necesitan networkidle"), nunca hardcodear el hack del cliente.
- Poda en cada release: "¿quitar esta línea causaría errores?" Si no, fuera.
- Todo versionado en git: diff y revert posibles; los proyectos existentes reciben la mejora con `npx … update` sin perder su estado.

## 13. Migración (en el proyecto botrust)

1. Absorber contenido de las 4 generaciones viejas a `referencias/` y `examples/casebooks/`.
2. Mover a `[botrust]/_archivo/`: `.agents/skills/clonador-de-web/`, `.gemini/commands/*.toml` huérfanos, `qa-web-agent/` (protocolos; los artifacts se quedan como evidencia), `codex-web-cloner-project/`, `.temp_cloner_template/`, scripts sueltos del root (extract_*.js, take_screenshots.js, generate_spec.js, summarize.js, strip_html.mjs, spec.md, extraction.json).
3. Retirar `scripts/sync-skills.mjs` (los adaptadores estáticos lo reemplazan).
4. Correr `npx … init` sobre el proyecto botrust como **primer consumidor real** (prueba de fuego), integrando su ESTADO.md/BITACORA/ actuales al formato `_arnes/`.

## 14. Fuera de alcance (v2)

- Publicación en npm registry (queda preparado; se activa después).
- Automatizar la publicación/deploy de la web clonada.
- Soporte a stacks no-JS (WordPress/PHP) — la estructura lo permite (recetas por stack), pero v2 entrega solo la receta Next.js+Tailwind.
- Orquestación multi-página paralela automática (el LEDGER la soporta manualmente).

## 15. Criterios de aceptación

1. `npx github:…/arnes-clonador-web init` en una carpeta vacía deja el arnés funcional (doctor PASS) sin intervención manual.
2. El eval golden pasa de punta a punta: captura → spec → build → verify con diff < umbral, ejecutado siguiendo solo SKILL.md + fases (sin conocimiento externo).
3. Una sesión interrumpida a mitad de fase 03 se retoma en OTRA herramienta leyendo solo `_arnes/` (probar: empezar en Claude Code, retomar en Antigravity o viceversa).
4. El gate de fase 04 rechaza una sección sin `AUDIT_PASS` del auditor (probar el camino negativo).
5. En modo inspiración, el gate de fase 03 rechaza copy literal del original (probar el camino negativo).
6. Cero menciones a botrust/seniornest fuera de `examples/casebooks/`.
7. SKILL.md < 100 líneas; cada archivo de fase < 150 líneas; validación `skills-ref validate` (o equivalente estructural) PASS.
8. Tras el eval golden, `ciclos.jsonl` contiene una línea por cada ciclo de auditoría ocurrido y `harvest.mjs` genera `resumen-ciclos.md` sin errores.
9. Camino negativo de mejora: un ⛔ sin caso de estudio bloquea el gate de fase 05.
