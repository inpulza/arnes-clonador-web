# 06 - Protocolo QA Sin Bucles

## Estados

- `READY_FOR_AUDIT`: el clonador entrega primera version.
- `AUDIT_PASS`: QA aprueba en primera pasada.
- `AUDIT_FIX_REQUIRED`: QA exige una correccion.
- `READY_FOR_REAUDIT`: clonador aplico la unica correccion.
- `REAUDIT_PASS`: QA aprueba tras correccion.
- `QA_BLOCKED_AFTER_REAUDIT`: QA rechaza segunda pasada y detiene ciclo.

## Regla

Cada pagina o correccion tiene maximo dos revisiones automaticas:

1. Auditoria inicial.
2. Reauditoria.

Si falla la reauditoria, no se permite tercer handoff automatico. El bloqueo debe explicar:

- que persiste;
- que se corrigio;
- que evidencia lo prueba;
- por que parece fallo de proceso;
- que decision humana se necesita.

## Continuidad

Si QA aprueba, el clonador puede continuar con la siguiente pagina pendiente sin preguntar, salvo que el usuario indique pausa.

## Formatos

Usar:

- `templates/qa-signal.md`
- `templates/audit-report.md`
- `templates/handoff.md`

