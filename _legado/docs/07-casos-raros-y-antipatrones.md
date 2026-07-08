# 07 - Casos Raros Y Antipatrones

## Tabla De Aprendizajes

| Caso | Sintoma | Causa | Regla |
| --- | --- | --- | --- |
| Variante responsive oculta | DOM existe, mobile aparece incompleto | clases `hidden-*` o variante SSR equivocada | validar visibilidad real y scopear overrides |
| Texto mobile distinto al desktop | mobile muestra copy largo equivocado | se desbloqueo variante desktop | comparar texto original por viewport |
| Espacio blanco gigante | hueco entre bloques | imagen interna faltante | extraer imagenes visibles antes de crear espaciadores |
| Hover no aparece | boton en card nunca se ve | no se probo cursor real o selector incorrecto | captura antes/despues de hover obligatoria |
| Acordeon salta | pagina cambia altura bruscamente | estado todos cerrados o height manual | mantener item abierto o reservar altura |
| Click en ruta activa rompe pagina | secciones desaparecen | SPA no reinicia efectos DOM | navegacion idempotente obligatoria |
| Footer/CTA comun diverge | mobile no coincide | se reconstruyo variante propia | reciclar bloque comun validado |
| Navbar sin contraste | logo oscuro sobre barra oscura | estado sticky mal mapeado | validar top, sticky y menu abierto |
| Carrusel por scroll aterriza mal | cards cortadas | medicion durante transform | descontar transform y validar visualmente |
| SVG con `<use>` invisible | icono existe pero no renderiza | symbol ausente o colapsado | inyectar simbolos o fallback scopeado |
| Ruta ausente | pagina reportada no existe | inventario incompleto | cruzar original, menus, slugs y menciones humanas |
| Reescritura de contenido | copy correcto del diseno se pierde | agente inventa datos canonicos | preservar texto original por instancia |

## Antipatrones Graves

- Extraer `document.body` completo y perder detalle.
- Meter placeholders.
- Hacer overrides globales sobre clases responsive.
- Validar solo build.
- Validar solo desktop.
- Validar solo DOM.
- Rehacer componentes aprobados.
- Autodeclarar "100%" sin capturas.
- Cambiar contenido para que "suene mejor".
- Corregir por intuicion sin mirar original.

