# Casebook: SeniorNest — el proyecto que originó la metodología

## Contexto
Clon de un sitio de cuidado senior exportado desde **Framer** (multipágina: `/`, `/about`,
`/testimonials`, `/404`, `/blog/…`, `/service/health-monitoring`, `/service/assisted-living`,
`/service/memory-care`, `/service/wellness-activities`). Framer mete al DOM varias variantes a la vez
(desktop + mobile, muchas ocultas por breakpoint) y nombres de clase con hash (`framer-eW8pL`,
`framer-1k5td4u`, `.framer-34q7s9 .framer-R4Fns`). Ese doble hecho — variantes ocultas + scopes por hash —
es la raíz de casi todos los bugs. Cada síntoma abajo salió de un handoff QA real y dejó una regla.

## Qué pasó (síntomas reales → causa)
- **Reconstruir lo ya aprobado.** En `/testimonials` se rehicieron `Our Principles` y `FAQ` desde cero
  aunque ya estaban validadas en `/about` (`aboutHtml.principles`/`.faq`, scope `framer-eW8pL framer-1k5td4u`,
  acordeones sobre `.framer-34q7s9 .framer-R4Fns` y `.framer-1kvkkai .framer-ezl4u`). Gasto de tokens y
  resultado inferior. → **reuse-first**.
- **Variantes responsive ocultas.** En `/about` mobile, `Our Story`/`Our Mission` medían `scrollHeight`
  mucho menor que el original: acordeones y bloques envueltos en clases `hidden-*` por breakpoint. Al
  "arreglar" visibilidad se filtró el copy desktop `"Where Every Resident is Rreated with Dignity and Love"`
  en mobile, cuando la variante real decía `"Where Every Resident is Rreated with Love."`. La variante no
  solo oculta: **cambia el texto**.
- **Animación que controla layout.** En `/` la sección `Why Choose Us`
  (`.framer-4jnkya .framer-agfkfm.codex-why-enter`, `transform: translateX(...+280px)`, luego
  `codex-why-settled` vía `IntersectionObserver`) dejaba las tarjetas corridas/cortadas en mobile según
  el timing del scroll. Un navegador mostraba el estado final correcto y "parecía" pasar.
- **SPA no idempotente.** Pulsar en el navbar el enlace de la página activa reinyectaba HTML y hacía
  desaparecer secciones (efectos DOM sin re-init).
- **Huecos que eran imágenes.** En detalles de blog, huecos verticales se tomaron por espaciado; faltaban
  imágenes internas reales (`427p9ynQERGRDsYNQtU48y3uEg.jpg`, `2VdbWkXPfbPXScx8gWqUAe9Eqs.jpg`).
- **SVG/tarjetas colapsadas.** En `/service/*`, `More Services` y `Work Process` pasaban checks de DOM/conteo
  pero los `<use href="#…">` quedaban vacíos o las cards blancas se leían como texto plano sin su scope CSS.
- **Original roto en mobile.** El hero de `/404` medía el H1 con `left` negativo: CTA y texto fuera del
  viewport. Clonarlo pixel-perfect habría copiado el bug.
- **Roles mezclados.** El QA externo tendía a arreglar el clon en vez de solo detectar y entregar handoff.

## Lecciones que alimentó (mapa a `referencias/`)
- Reconstruir lo aprobado → **06-reuse-first**.
- Variantes ocultas / texto que cambia en mobile → **12-variantes-responsive-ocultas**.
- Timing de animación que mueve layout → **04-transforms-y-mediciones** + **15-timing-de-animaciones-en-auditoria**.
- Handoff QA sin arreglar tú mismo → **08-roles-constructor-auditor**; mobile por capas → **07-qa-mobile-por-capas**.
- Click en ruta activa → **10-navegacion-idempotente**.
- Huecos = imágenes faltantes → **13-huecos-son-imagenes-faltantes**.
- `<use>` y variantes de tarjeta → **14-svg-use-y-variantes-de-tarjeta**.
- Original roto no se clona → **11-original-roto-no-se-clona**.
- HTML reciclado que colapsa (parche `innerHTML` no es canónico) → **05-html-reciclado-que-colapsa**.

## Moraleja
Ninguno de estos se ve en una captura desktop ni en un conteo de nodos: aparecen al **medir estado visible,
por viewport, con evidencia métrica**. Esa disciplina es el arnés v2.
