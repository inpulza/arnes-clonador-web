---
name: component-registry
description: Use esta skill para inventariar, contratar y reutilizar componentes o secciones de una web clonada. Evita reconstrucciones repetidas e inconsistentes.
---

# Component Registry

## Objetivo

Crear una biblioteca viva de componentes aprobados para que cada pagina nueva reutilice patrones existentes.

## Cuando Usarla

- Antes de clonar una pagina nueva.
- Cuando una seccion se repite.
- Cuando QA detecta que un componente aparece incompleto.
- Cuando el usuario dice "esto ya lo hicimos".

## Proceso

1. Buscar el componente por texto visible, nombre visual, clase, imagen, ruta y captura.
2. Localizar fuente aprobada.
3. Registrar contrato:
   - estructura;
   - variantes responsive;
   - estados;
   - datos variables;
   - assets;
   - evidencia.
4. Reemplazar variantes locales incompletas por el patron canonico.
5. Validar en todas las rutas donde aparece.

## Regla

Un componente no es canonico si depende de parches post-render con `innerHTML` o mutaciones fragiles. Debe ser renderizable, testeable y alimentado por datos originales.

