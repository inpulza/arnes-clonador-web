# Casebook Real: SeniorNest / Miami Oncology Clone

Este archivo resume los aprendizajes reales del proyecto que origino la metodologia. Los nombres de rutas son ejemplos; las reglas son agnosticas.

## 1. Pricing Mobile Dropdown

**Sintoma:** el selector mobile de una tabla parecia clickable, pero no cambiaba el plan visible.

**Leccion:** probar interaccion real, no solo que el click "ok" exista. El estado visual/textual debe actualizarse.

## 2. Pricing Feature Icons

**Sintoma:** las listas tenian espacio para checks, pero los iconos no eran visibles.

**Leccion:** "espacio reservado" no equivale a icono renderizado. Validar pixels, SVG y contraste.

## 3. Testimonials Principles/FAQ Ocultos

**Sintoma:** se reciclaron secciones existentes, pero en mobile solo aparecian label/titulo; los acordeones desaparecian.

**Causa:** variantes Framer envueltas en clases `hidden-*` ocultas por breakpoint.

**Leccion:** reciclar implica traer variante correcta y validar visibilidad real.

## 4. Home Why Choose Us Carousel

**Sintoma:** cards horizontales quedaban desplazadas o cortadas en mobile dependiendo del timing.

**Causa:** posicion critica controlada por `transform` e `IntersectionObserver`.

**Leccion:** si una animacion controla layout critico, probar estado inicial, scroll lento, scroll rapido y estado final.

## 5. Active Route Click

**Sintoma:** pulsar el enlace de la pagina actual en navbar/menu hacia desaparecer secciones.

**Causa:** SPA con HTML inyectado y efectos DOM no se reinicializaba.

**Leccion:** toda ruta debe ser idempotente al click sobre su propio link activo.

## 6. Blog Footer Mobile

**Sintoma:** footer mobile oscuro tenia links solapados y social icons aproximados con texto.

**Leccion:** los bloques globales requieren contrato. No basta con "footer presente"; hay que validar legibilidad, spacing e iconos reales.

## 7. Changelog CTA Mobile

**Sintoma:** CTA comun aparecia en variante desktop dentro de mobile: campos lado a lado y texto centrado.

**Leccion:** al reutilizar secciones comunes, validar variante responsive exacta.

## 8. 404 Navbar Claro

**Sintoma:** links del navbar existian en DOM, pero eran invisibles sobre fondo blanco.

**Leccion:** validar contraste por contexto de fondo: top claro, hero oscuro, sticky, menu abierto.

## 9. Blog Detail Imagenes Internas

**Sintoma:** huecos grandes se interpretaron como espacios intencionales.

**Causa:** faltaban imagenes internas reales.

**Leccion:** antes de crear espaciadores, extraer imagenes visibles y landmarks de texto.

## 10. Service Detail Pattern

**Sintoma:** una pagina de detalle tenia metadata restaurada, pero cuerpo, imagenes y posiciones no coincidieron.

**Leccion:** una pagina patron debe conservar estructura y contenido original. No reescribir cuerpo ni inventar imagenes.

## 11. ServiceCard Canonica

**Sintoma:** la tarjeta se parecia, pero perdio datos originales y el CTA hover no aparecia.

**Leccion:** un componente canonico debe ser estable, alimentado por datos originales y validar hover real. Un parche `innerHTML` post-render no es canonico.

## 12. About Mobile Incomplete

**Sintoma:** mobile tenia scrollHeight mucho menor que original; `Our Story` y `Our Mission` quedaban incompletas.

**Causa:** variantes responsive ocultas por clases globales.

**Leccion:** medir scrollHeight, confirmar secciones posteriores y no desbloquear variantes globalmente.

## 13. About Mobile Text Variant

**Sintoma:** al restaurar mobile, se filtro el titulo desktop en `Our Story`.

**Leccion:** una variante responsive puede cambiar contenido, no solo layout.

## 14. Benefits Icons

**Sintoma:** iconos visibles pero incorrectos o ausentes.

**Leccion:** no usar iconos genericos si el original tiene SVGs concretos. Validar forma, color, tamano y posicion.

## 15. Team Mobile Missing Header

**Sintoma:** cards de equipo aparecian, pero faltaban titulo, descripcion y CTA de seccion.

**Leccion:** auditar seccion completa: header, descripcion, CTA, cards, comportamiento.

