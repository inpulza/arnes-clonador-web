# 05 - Auditoria Visual

## El Juego De Diferencias

Auditar un clon es poner original y clon lado a lado y buscar diferencias como usuario final. El DOM ayuda, pero el ojo entrenado detecta huecos, ritmos, solapes, animaciones y estados que una query no ve.

## Viewports Minimos

- Desktop ancho: 1410/1440.
- Laptop/intermedio si el layout cambia.
- Mobile 390.
- Mobile 360.
- Viewport real del navegador disponible si difiere de DevTools.

## Estados Minimos

- hard load;
- scroll top;
- scroll medio;
- bottom/footer;
- hover en cards y botones;
- tap en accordions/dropdowns;
- menu mobile abierto/cerrado;
- sticky antes/despues de scroll;
- click en link activo de la pagina actual;
- formularios si existen.

## Capturas Buenas

Una buena evidencia:

- iguala viewport y zoom;
- evita que sticky tape el objetivo;
- captura seccion y vecinos;
- incluye estado antes/despues si hay interaccion;
- se acompana de medicion cuando hay duda.

## Medicion DOM Recomendada

Medir solo nodos visibles:

- `width > 0`;
- `height > 0`;
- `display !== none`;
- `visibility !== hidden`;
- no depender de `querySelector` si hay variantes ocultas.

## Severidades

- P0: pagina rota, ruta ausente, contenido clave invisible, navegacion bloqueada.
- P1: diferencia visual o funcional clara que impide aprobar.
- P2: desviacion menor visible o interaccion incompleta no critica.
- P3: detalle aceptable si se documenta.

## Criterio De Aprobacion

No quedan P0/P1. Los P2 estan corregidos o aceptados. Hay evidencia suficiente para defender el veredicto.

