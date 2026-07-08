# 08 - Contratos De Componentes

Un componente reutilizable necesita contrato. Si no hay contrato, cada agente lo reconstruira distinto.

## Navbar

Debe validar:

- logo correcto por fondo;
- links visibles;
- dropdown sin duplicados;
- CTA;
- sticky top/scroll;
- menu mobile abierto/cerrado;
- click sobre ruta activa estable.

## Footer

Debe validar:

- variante correcta por pagina;
- logo, descripcion y links sin solapes;
- newsletter si aplica;
- iconos sociales reales;
- legal/copyright;
- mobile bottom legible.

## CTA / Formulario Comun

Debe validar:

- variante desktop y mobile;
- campos en columna en mobile si el original lo hace;
- texto alineado correctamente;
- boton e iconos;
- no usar variante desktop compacta en mobile.

## FAQ / Principles Accordion

Debe validar:

- items visibles, no solo existentes;
- tap en al menos dos items;
- altura estable o transicion suave;
- iconos `+/-` o flechas correctas;
- no dejar seccion colapsada de forma rara.

## ServiceCard

Debe validar:

- icono circular principal;
- titulo;
- CTA `Book A Services` cuando aplique;
- flecha visible;
- bloque `Support with`;
- tres bullets con check visible;
- imagen derecha;
- hover real antes/despues;
- contenido original por instancia.

## Blog Detail / Article Detail

Debe validar:

- metadata;
- imagen hero;
- cuerpo completo;
- imagenes internas reales;
- sidebar/newsletter si existe;
- related stories;
- CTA;
- footer.

## Page Detail Template

Para paginas dinamicas, elegir una pagina patron, dejarla fiel al original y replicar estructura cambiando solo datos. No crear plantillas parciales.

