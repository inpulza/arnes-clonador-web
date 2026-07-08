# 04 - Inventario Y Reuse-First

## Inventario Obligatorio

Antes de declarar una web clonada, inventariar:

- rutas declaradas en el clon;
- links de navbar, dropdown, footer y CTAs;
- slugs dinamicos;
- paginas del sitemap o menus del original;
- paginas mencionadas por el usuario aunque no aparezcan en el clon;
- componentes compartidos;
- secciones repetidas;
- assets globales.

## Unidad Real De Reutilizacion

Una seccion reusable no es solo un componente. Puede estar atomizada como:

- fragmento HTML/JSON,
- CSS base,
- CSS responsive,
- simbolos SVG,
- inicializadores JS,
- wrappers/scope,
- imagenes,
- datos,
- estados hover/tap.

Reutilizar una parte sin las demas produce falsos positivos: el DOM existe pero visualmente falla.

## Orden De Busqueda

1. Componentes React/Vue/Svelte ya aprobados.
2. Fragmentos HTML extraidos ya usados.
3. CSS o clases Framer/constructor asociadas.
4. Logica de comportamiento.
5. Assets e iconos.
6. Capturas aprobadas.
7. Handoffs donde se corrigio esa seccion.

## Registro De Componentes

Cada componente canonico debe registrar:

- nombre;
- rutas donde aparece;
- variante desktop;
- variante mobile;
- estados interactivos;
- datos variables;
- assets obligatorios;
- selectores o identificadores;
- evidencia aprobada;
- riesgos de regresion.

Usar `templates/component-contract.md`.

## Senales De Reuso Fallido

- Seccion "parecida" pero con dimensiones distintas.
- Texto correcto pero iconos ausentes.
- Acordeon existe en DOM pero no se ve.
- CTA comun queda en variante desktop dentro de mobile.
- Cards reutilizadas pierden hover.
- El agente cambia datos originales por copy generico.
- Footer o navbar tienen version local diferente sin justificacion.

