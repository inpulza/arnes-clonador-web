# 01 - Principios

## 1. Fidelidad Antes Que Velocidad

La velocidad solo cuenta si el resultado conserva layout, contenido, assets, responsive y comportamiento. Un clon rapido que luego requiere multiples rondas QA cuesta mas que un clon lento con evidencia solida.

## 2. Reuse-First

Antes de crear una seccion o componente, buscar si ya existe una version aprobada. Reutilizar el patron completo:

```text
markup + CSS + scope + assets + datos + comportamiento + estados responsive
```

Copiar solo texto o solo HTML no es reutilizacion real.

## 3. El DOM Puede Mentir

Un nodo puede existir pero estar oculto, medir `0x0`, depender de una variante responsive equivocada o carecer de CSS base. Validar siempre visibilidad real con captura y `getBoundingClientRect()`.

## 4. La Captura Tambien Puede Mentir

Una captura puede representar un estado transitorio: animacion antes de finalizar, lazy-load incompleto, sticky tapando contenido, hover no activado o scroll mal posicionado. Cruzar captura con medicion y reproduccion.

## 5. Mobile Es Bloqueante

No existe pagina aprobada si mobile 360/390 no fue revisado. Muchos fallos no aparecen en desktop: variantes ocultas, columnas que no colapsan, accordions invisibles, CTAs desktop dentro de mobile, logos sin contraste.

## 6. Interaccion Es Parte Del Clon

Hover, focus, tap, dropdown, accordion, carousel, sticky, scroll reveal, formulario y click de ruta activa son superficie visual y funcional. Si el original tiene comportamiento, el clon debe replicarlo o documentar una mejora aceptada.

## 7. No Copiar Bugs Destructivos

Pixel-perfect no significa copiar contenido fuera del viewport, CTA invisible, texto ilegible o navegacion rota. Si el original tiene un bug destructivo, documentar la divergencia y clonar la intencion visual usable.

## 8. QA Externo No Debe Autoreparar

El auditor detecta, mide, documenta y envia handoff. El clonador corrige. Esta separacion evita que el mismo agente que construyo justifique sus propios errores.

## 9. Dos Pasadas Maximas

Cada entrega tiene auditoria inicial y una reauditoria. Si falla la segunda, se detiene. El bloqueo indica problema de proceso, memoria o interpretacion, no solo de codigo.

## 10. Todo Aprendizaje Debe Volverse Regla

Cada error raro debe terminar como case study o contrato. Si no se documenta, reaparece.

