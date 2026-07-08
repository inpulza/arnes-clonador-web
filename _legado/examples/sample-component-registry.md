# Sample Component Registry

## Navbar

- Estado: aprobado parcialmente.
- Rutas: todas.
- Variantes:
  - top claro;
  - hero oscuro;
  - sticky oscuro;
  - menu mobile blanco.
- Tests:
  - contraste logo;
  - dropdown sin duplicados;
  - ruta activa idempotente.

## CTA Comun

- Estado: aprobado.
- Rutas: About, Blog, Changelog, 404, detalles.
- Variantes:
  - desktop;
  - phone/mobile.
- Riesgo:
  - que mobile cargue variante desktop compacta.

## ServiceCard

- Estado: requiere contrato estricto.
- Donde aplica:
  - `/service`;
  - `More Services` en detalles.
- Validar:
  - contenido original por instancia;
  - tres checks;
  - imagen;
  - CTA/flecha;
  - hover.

## FAQ

- Estado: reusable.
- Validar:
  - items visibles;
  - tap;
  - altura estable;
  - variante mobile.

