# Metodologia De Clonacion Web Agnostica

Sistema operativo reutilizable para clonar webs con alta fidelidad visual, sin depender de un modelo, IDE, agente o herramienta concreta.

Este repositorio nace de un proyecto real donde se clonaron paginas complejas, se auditaron contra el original, se corrigieron regresiones y se documentaron fallos recurrentes. Su objetivo es que cualquier equipo pueda repetir el flujo con Codex, Antigravity, Cursor, Claude, Gemini, Playwright, Browser DevTools, scripts propios o cualquier combinacion equivalente.

## Que Resuelve

- Evita que el agente reconstruya desde cero componentes que ya existen.
- Obliga a comparar original vs clon como usuario final, no solo leyendo DOM.
- Define un protocolo QA con maximo dos pasadas para evitar bucles infinitos.
- Separa roles: clonador, auditor, registro de componentes, herramientas y humano decisor.
- Documenta casos raros: variantes Framer ocultas, animaciones por scroll, hover invisible, mobile roto, iconos SVG faltantes, imagenes confundidas con espacios blancos, footers/CTAs divergentes y navegacion SPA no idempotente.
- Deja plantillas listas para auditorias, handoffs, contratos de componentes, inventario de paginas y senales QA.

## Uso Rapido

1. Lee `docs/01-principios.md`.
2. Para clonar una pagina, sigue `docs/03-flujo-operativo.md`.
3. Antes de construir algo, revisa `docs/04-inventario-y-reuse.md`.
4. Para auditar, usa `skills/visual-qa-auditor/SKILL.md` y `templates/audit-report.md`.
5. Para entregar correcciones entre agentes, usa `templates/handoff.md` y `docs/06-protocolo-qa-sin-bucles.md`.
6. Cuando aparezca un bug nuevo, documentalo con `templates/case-study.md`.

## Estructura

```text
docs/        Metodo, reglas, casos raros y criterios de aceptacion.
skills/      Habilidades ejecutables por cualquier agente compatible con instrucciones Markdown.
connectors/  Contratos agnosticos para navegador, filesystem, GitHub, agentes y extraccion.
templates/   Formatos de auditoria, handoff, contratos, inventario y senales QA.
examples/    Casos reales resumidos y ejemplos de registros.
tools/       Snippets JavaScript portables para inspeccion visual y DOM.
```

## Principio Central

Un clon no se aprueba porque "se parece". Se aprueba cuando original y clon sobreviven a comparacion visual, medicion DOM, estados interactivos, scroll real, responsive y navegacion repetida sin diferencias bloqueantes.

## Definicion De Done

Una pagina esta lista cuando:

- No hay P0 ni P1 abiertos.
- Mobile 360/390 y desktop ancho no tienen overflow accidental.
- El navbar, footer, CTA y componentes comunes coinciden con su contrato.
- Las secciones recicladas conservan markup, CSS, assets, scope y comportamiento.
- Hover, tap, accordion, dropdown, sticky, scroll reveal y formularios fueron probados cuando aplican.
- Existe evidencia: capturas, mediciones y reporte.
- QA emitio `AUDIT_PASS` o `REAUDIT_PASS`.

