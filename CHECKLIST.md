# Checklist Maestro

## Antes De Clonar

- [ ] URL original definida.
- [ ] Ruta local definida.
- [ ] Inventario inicial de paginas.
- [ ] Navbar, footer, CTA y componentes comunes localizados.
- [ ] Viewports definidos: desktop, 390, 360.
- [ ] Casos raros relevantes revisados.

## Durante El Clonado

- [ ] Extraccion por seccion, no por `body` completo.
- [ ] Assets reales extraidos.
- [ ] Iconos/SVG reales o fallback justificado.
- [ ] Componentes existentes reutilizados.
- [ ] CSS scopeado.
- [ ] No hay placeholders.
- [ ] No hay copy inventado.

## Antes De Pedir QA

- [ ] Build/test OK.
- [ ] Desktop revisado.
- [ ] Mobile 390 revisado.
- [ ] Mobile 360 revisado.
- [ ] Sin overflow horizontal.
- [ ] Hover/tap/dropdown/accordion probados.
- [ ] Sticky navbar probado.
- [ ] Ruta activa probada.
- [ ] Evidencia guardada.
- [ ] `QA_SIGNAL` emitido.

## QA

- [ ] Original y clon comparados lado a lado.
- [ ] Capturas por seccion.
- [ ] Estados interactivos revisados.
- [ ] Contratos de componentes aplicados.
- [ ] Handoff accionable si hay P0/P1.
- [ ] Si reauditoria falla, bloquear y pedir decision humana.

