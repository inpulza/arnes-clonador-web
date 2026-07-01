# 02 - Arquitectura De Agentes

## Roles

### Director Humano

- Define prioridades.
- Decide bloqueos despues de `QA_BLOCKED_AFTER_REAUDIT`.
- Acepta divergencias conscientes frente a bugs del original.

### Clonador

- Lee original, inventario y componentes aprobados.
- Implementa paginas o correcciones.
- Valida localmente antes de pedir QA.
- Emite `QA_SIGNAL`.
- Registra aprendizajes nuevos.

### Auditor QA

- No construye salvo pedido explicito.
- Compara original vs clon.
- Prueba viewports, estados e interacciones.
- Genera evidencia.
- Entrega handoff accionable.
- Aplica protocolo sin bucles.

### Librero De Componentes

- Mantiene contratos de componentes comunes.
- Decide cuando una seccion es canonical.
- Evita duplicados y variantes locales incompletas.

### Conectores / Herramientas

No son agentes pensantes; son interfaces:

- Navegador visual.
- DevTools/CDP/Playwright.
- Filesystem.
- Git/GitHub.
- Capturas.
- Lectura de conversaciones o bitacoras.

## Flujo De Comunicacion

```text
Humano -> Clonador -> QA -> Clonador -> QA -> Humano si bloquea
```

El QA no debe enviar una tercera correccion automatica. Si hay bloqueo, se documenta y se pide criterio humano.

## Escalado A Varios Agentes

Se pueden lanzar agentes en paralelo solo si trabajan en paginas independientes y comparten:

- inventario de rutas,
- registro de componentes,
- contratos de componentes,
- protocolo QA,
- carpeta de evidencias,
- responsable final que integre y revise regresiones globales.

Evitar paralelizar componentes globales como navbar, footer, CTA, cards canonicas o estilos base sin coordinacion central.

