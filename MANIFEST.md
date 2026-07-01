# Manifest

## Artefactos Principales

- `README.md`: entrada humana del sistema.
- `AGENTS.md`: reglas globales para agentes.
- `docs/01-principios.md`: principios que no dependen de herramientas.
- `docs/02-arquitectura-de-agentes.md`: roles y responsabilidades.
- `docs/03-flujo-operativo.md`: flujo de trabajo completo.
- `docs/04-inventario-y-reuse.md`: politica reuse-first.
- `docs/05-auditoria-visual.md`: juego de diferencias original vs clon.
- `docs/06-protocolo-qa-sin-bucles.md`: estados QA y limite de ciclos.
- `docs/07-casos-raros-y-antipatrones.md`: memoria de fallos.
- `docs/08-contratos-componentes.md`: contratos reutilizables.
- `docs/09-herramientas-y-conectores.md`: interfaz agnostica de herramientas.
- `docs/10-metricas-de-aceptacion.md`: matriz de done.
- `docs/11-memoria-y-bitacora.md`: como aprender sin perder contexto.
- `docs/12-publicacion-y-reutilizacion.md`: como subir y reutilizar la metodologia.
- `CHECKLIST.md`: lista maestra operacional.
- `skills/`: habilidades para agentes.
- `templates/`: documentos copiables.
- `examples/`: caso real resumido.
- `tools/snippets/`: scripts pequenos para inspeccion.

## Filosofia De Portabilidad

Este paquete no exige una implementacion concreta. Si una herramienta no tiene CDP, use Playwright. Si no tiene Playwright, use navegador visual y consola. Si no tiene GitHub, use archivos locales. Lo obligatorio no es la herramienta: es la evidencia.
