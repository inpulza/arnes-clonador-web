---
name: web-clone-orchestrator
description: Use esta skill para clonar una pagina web con fidelidad alta usando cualquier stack o agente. Obliga a inventariar, extraer original, reutilizar componentes existentes, implementar, validar y emitir senal QA.
---

# Web Clone Orchestrator

## Objetivo

Clonar paginas web sin depender de una herramienta concreta. La salida debe ser visualmente fiel, responsive, interactiva y auditable.

## Reglas

1. No construir antes de inventariar.
2. No reconstruir secciones ya aprobadas.
3. No inventar copy, bullets, iconos ni imagenes.
4. No confiar solo en DOM o solo en captura.
5. No declarar terminado sin evidencia.

## Flujo

1. Identificar pagina original y ruta clon.
2. Capturar original en desktop y mobile.
3. Inventariar rutas, secciones y componentes repetidos.
4. Buscar componentes aprobados antes de crear nuevos.
5. Implementar por secciones.
6. Validar:
   - build/test;
   - desktop ancho;
   - mobile 390/360;
   - overflow;
   - interacciones;
   - nav/footer/CTA.
7. Guardar evidencia.
8. Emitir `QA_SIGNAL: READY_FOR_AUDIT`.

## Criterio Reuse-First

Una seccion reusable incluye:

```text
markup + CSS + scope + comportamiento + assets + datos + variantes responsive
```

Si solo tienes el HTML, todavia no tienes el componente.

## Entrega QA

Usar:

```text
QA_SIGNAL: READY_FOR_AUDIT
Audit cycle id: <pagina>-<fecha>-<numero>
Attempt: 1
Pagina: <ruta>
Original: <url>
Clone: <url>
Cambios hechos:
- ...
Evidencia:
- ...
Riesgos conocidos:
- ...
```

