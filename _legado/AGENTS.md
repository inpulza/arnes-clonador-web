# Instrucciones Para Agentes

Este repositorio es agnostico al modelo. Cualquier agente que lo use debe seguir estas reglas:

1. No construir UI antes de inventariar paginas, componentes y secciones existentes.
2. No confiar en DOM sin evidencia visual.
3. No confiar en captura sin mediciones cuando haya duda.
4. No reconstruir un componente aprobado desde cero.
5. No aplicar overrides globales a clases responsive o genericas sin scope.
6. No aprobar mobile sin probar 360/390 y estados interactivos.
7. No copiar bugs destructivos del original si rompen lectura, navegacion o CTA.
8. No abrir mas de dos ciclos QA automaticos. Si la reauditoria falla, detener y pedir decision humana.
9. Documentar cada aprendizaje nuevo en `examples/` o en un case study nuevo.
10. Mantener separacion de roles: clonador implementa; QA audita y entrega handoff; humano decide bloqueos.

