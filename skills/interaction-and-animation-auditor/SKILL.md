---
name: interaction-and-animation-auditor
description: Use esta skill para validar comportamientos visuales que suelen escaparse: hover, tap, accordions, sticky nav, scroll reveal, carousels, transforms, lazy-load, rutas activas y variantes mobile.
---

# Interaction And Animation Auditor

## Objetivo

Detectar diferencias que no aparecen leyendo codigo ni con una sola captura estatica.

## Pruebas Obligatorias

### Hover

- Captura reposo.
- Mover cursor sobre zonas distintas de la card.
- Captura hover.
- Medir opacity/transform/background si el cambio no es obvio.

### Accordion

- Tap en dos items.
- Confirmar que hay contenido visible.
- Medir `scrollY`, `scrollHeight` y altura de seccion antes/despues.
- No permitir colapso feo de toda la seccion.

### Sticky Navbar

- top sin scroll;
- scroll > 50;
- menu mobile abierto;
- contraste de logo/link/boton.

### Scroll Animation

- estado inicial;
- scroll lento;
- scroll rapido;
- estado final.

Si la posicion critica depende de `transform`, calcular geometria natural descontando la transformacion.

### Ruta Activa

- hard load;
- click en el link de la misma pagina;
- repetir en desktop y mobile;
- confirmar que no desaparecen secciones.

### Variantes Responsive

- validar contenido por viewport, no solo visibilidad;
- una variante mobile puede tener texto diferente al desktop.

