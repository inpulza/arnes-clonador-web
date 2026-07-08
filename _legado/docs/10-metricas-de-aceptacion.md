# 10 - Metricas De Aceptacion

## Metricas Visuales

- diferencias de altura por seccion;
- top/left/width/height de elementos clave;
- color y contraste;
- font size, weight y line-height;
- gaps y padding;
- radius y sombra;
- object-fit y ratio de imagenes.

## Metricas Responsive

- `scrollWidth <= clientWidth`;
- no overflow horizontal accidental;
- misma cantidad de cards/items visibles;
- variantes mobile correctas;
- sticky no tapa contenido critico;
- menu mobile usable.

## Metricas Interactivas

- hover cambia lo que debe cambiar;
- tap actualiza estado;
- accordion no genera salto brusco;
- dropdown selecciona y actualiza contenido;
- formulario conserva layout y foco;
- click en ruta activa no rompe pagina.

## Matriz De Done Por Pagina

| Capa | Aprobacion |
| --- | --- |
| Rutas | ruta existe, linkeada y accesible |
| Contenido | textos, imagenes e iconos originales |
| Layout | desktop/mobile alineados |
| Componentes comunes | contratos cumplidos |
| Interacciones | estados probados |
| Responsive | 360/390 sin overflow |
| Navegacion | links activos idempotentes |
| Evidencia | capturas y mediciones guardadas |
| QA | PASS o REAUDIT_PASS |

