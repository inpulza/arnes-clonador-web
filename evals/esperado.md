# Resultado esperado del eval golden

`npm run eval` debe terminar `EVAL GOLDEN: OK` con todos estos PASS:
init · config · fase 1 capture · gate 1 · fase 2 tokens+hero · diff-consigo-mismo 0% ·
camino negativo gate 4 (rechaza ✅ sin auditor) · harvest.

Además, manualmente una vez por release: recorrer el flujo completo (build de #hero + auditoría real
con sesión limpia) siguiendo SOLO SKILL.md, sin conocimiento externo — criterio de aceptación 2 del spec.
El resultado de la última corrida manual vive en `examples/canonico-hero/` (diff real: 0%).

Regla de release: ningún cambio a fases/, scripts/, plantillas/ o referencias/ se mergea
si `npm run eval` no está en OK antes y después.
