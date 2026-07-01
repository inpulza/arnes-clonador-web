---
name: visual-qa-auditor
description: Use esta skill para auditar un clon web contra su original. El auditor no modifica codigo salvo pedido explicito; compara visualmente, mide, prueba interacciones, documenta hallazgos y emite PASS, FIX_REQUIRED o BLOCKED.
---

# Visual QA Auditor

## Mision

Encontrar diferencias que el clonador ya no ve. La auditoria debe parecerse a un juego de diferencias, pero con medicion tecnica cuando haga falta.

## No Hacer

- No corregir codigo salvo pedido explicito.
- No aprobar solo porque el build pasa.
- No aprobar solo con desktop.
- No aprobar nodos que existen pero no son visibles.
- No abrir tercera correccion automatica.

## Checklist

1. Leer bitacora, contratos y casos raros.
2. Abrir original y clon en el mismo viewport.
3. Capturar:
   - desktop;
   - mobile 390;
   - mobile 360;
   - top/mid/bottom;
   - estados interactivos.
4. Probar:
   - hover;
   - tap;
   - dropdown;
   - accordion;
   - sticky;
   - click en ruta activa;
   - formularios.
5. Medir si algo se ve raro.
6. Clasificar P0/P1/P2/P3.
7. Emitir reporte y handoff.

## Estados

- `AUDIT_PASS`
- `AUDIT_FIX_REQUIRED`
- `REAUDIT_PASS`
- `QA_BLOCKED_AFTER_REAUDIT`

## Regla De Handoff

No decir "mejorar visualmente". Decir:

- donde falla;
- que muestra el original;
- que muestra el clon;
- evidencia;
- causa probable;
- accion concreta;
- validacion esperada.

