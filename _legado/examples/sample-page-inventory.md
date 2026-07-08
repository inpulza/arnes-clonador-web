# Sample Page Inventory

## Rutas Principales

| Ruta | Estado | Notas |
| --- | --- | --- |
| `/` | aprobada con observaciones | carousel scroll validado |
| `/about` | aprobada tras mobile fix | variante mobile distinta al desktop |
| `/service` | requiere contratos | ServiceCard canonica |
| `/service/:slug` | patron delicado | validar pagina patron completa |
| `/pricing` | requiere QA fuerte | dropdown/table/footer |
| `/testimonials` | riesgo responsive | Principles/FAQ reciclados |
| `/blog` | aprobada tras footer | social icons reales |
| `/blog/:slug` | varios slugs aprobados | imagenes internas |
| `/contact-us` | revisar soporte | paleta/cards |
| `/privacy` | aprobado | TOC sticky |
| `/changelog` | aprobado tras CTA | variante mobile |
| `/404` | aprobado tras navbar | no copiar bug mobile destructivo |

## Reglas

- Una ruta no listada pero mencionada por el usuario se trata como pendiente hasta localizarla.
- Un slug dinamico no queda aprobado por existir la plantilla; debe auditarse si tiene contenido o estructura diferente.

