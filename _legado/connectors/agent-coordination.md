# Connector: Agent Coordination

## Capacidad Esperada

- leer contexto del agente clonador;
- recibir `QA_SIGNAL`;
- enviar `QA_STATUS`;
- guardar handoffs;
- detener ciclos cuando corresponde.

## Estados Compatibles

```text
READY_FOR_AUDIT
AUDIT_PASS
AUDIT_FIX_REQUIRED
READY_FOR_REAUDIT
REAUDIT_PASS
QA_BLOCKED_AFTER_REAUDIT
```

## Regla

El canal de coordinacion no debe mezclar responsabilidades. El QA no implementa; el clonador no se autoaprueba.

