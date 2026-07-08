# Connector: Browser Inspection

## Capacidad Esperada

Un conector de navegador debe poder:

- abrir URL original y clon;
- fijar viewport;
- hacer scroll;
- hacer click/tap/hover;
- tomar screenshots;
- ejecutar JS;
- devolver mediciones DOM;
- guardar evidencia.

## Implementaciones Posibles

- Chrome DevTools Protocol.
- Playwright.
- Puppeteer.
- Selenium.
- Browser plugin.
- Navegador manual + consola, si no hay automatizacion.

## Contrato Minimo De Resultado

```json
{
  "url": "https://example.com/page",
  "viewport": { "width": 390, "height": 844 },
  "screenshot": "path/to/file.png",
  "state": {
    "scrollWidth": 390,
    "clientWidth": 390,
    "scrollHeight": 11558,
    "elements": []
  }
}
```

