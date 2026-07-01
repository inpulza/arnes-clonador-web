# 03 - Flujo Operativo

## Fase 0 - Preparacion

1. Identificar URL original, ruta local y pagina objetivo.
2. Levantar el clon local.
3. Confirmar viewports minimos: desktop ancho, laptop si aplica, mobile 390 y mobile 360.
4. Leer bitacora, casos raros y contratos relevantes.
5. Generar inventario de rutas del original y del clon.

## Fase 1 - Extraccion Del Original

1. Capturar pagina completa y secciones clave.
2. Extraer CSS tokens, fuentes, colores, radios, sombras y gaps principales.
3. Extraer imagenes visibles ordenadas por posicion.
4. Extraer interacciones observables: hover, tap, scroll, sticky, dropdown, forms.
5. No extraer todo `body` si la pagina es grande. Trabajar por secciones.

## Fase 2 - Reuse-First

1. Buscar si la seccion ya existe en paginas aprobadas.
2. Si existe, reutilizar patron completo.
3. Si no existe, crear componente o seccion nueva.
4. Si se vuelve reusable, registrar contrato.

## Fase 3 - Implementacion

1. Cambiar solo lo necesario.
2. Scopear CSS a pagina o componente.
3. Evitar mutaciones DOM fragiles si se puede renderizar un componente estable.
4. Mantener datos originales: textos, imagenes, iconos, orden y enlaces.
5. No inventar bullets, copy, iconos ni imagenes.

## Fase 4 - Auto-Validacion Del Clonador

Antes de pedir QA:

- build o test equivalente pasa;
- desktop y mobile cargan;
- sin overflow horizontal;
- secciones esperadas visibles;
- interacciones basicas probadas;
- capturas y mediciones guardadas;
- riesgos conocidos declarados.

## Fase 5 - Senal QA

Usar `templates/qa-signal.md`.

## Fase 6 - Auditoria QA

QA compara original vs clon con `docs/05-auditoria-visual.md`.

## Fase 7 - Correccion Unica

Si QA devuelve `AUDIT_FIX_REQUIRED`, el clonador corrige una vez y pide `READY_FOR_REAUDIT`.

## Fase 8 - Cierre

- `AUDIT_PASS` o `REAUDIT_PASS`: continuar con siguiente pagina.
- `QA_BLOCKED_AFTER_REAUDIT`: detener, documentar causa y esperar decision humana.

