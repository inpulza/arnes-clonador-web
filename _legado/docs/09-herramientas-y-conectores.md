# 09 - Herramientas Y Conectores

## Filosofia

La metodologia no depende de una herramienta. Define capacidades. Cualquier stack debe cubrirlas con adaptadores.

## Capacidades Minimas

### Browser Inspector

Debe poder:

- abrir original y clon;
- cambiar viewport;
- hacer scroll;
- hacer click/tap/hover;
- tomar screenshots;
- ejecutar JavaScript de inspeccion;
- leer `getBoundingClientRect()` y computed styles.

Ejemplos de implementacion: Chrome DevTools Protocol, Playwright, Puppeteer, Browser plugin, Selenium, navegador manual con consola.

### Filesystem / Code Adapter

Debe poder:

- leer archivos;
- buscar texto;
- editar con control;
- ejecutar build/test;
- mantener bitacora.

### Original Site Extractor

Debe poder:

- extraer secciones;
- listar imagenes visibles;
- extraer links/rutas;
- capturar estados interactivos.

### Agent Coordination Adapter

Debe poder:

- enviar handoffs;
- leer respuestas;
- guardar estados QA;
- respetar el protocolo sin bucles.

### Repository Adapter

Debe poder:

- preparar carpeta limpia;
- inicializar git;
- excluir artefactos;
- subir a remoto;
- versionar docs y skills.

## Contrato De Evidencia

Cada herramienta puede variar, pero la evidencia minima debe incluir:

- captura original;
- captura clon;
- viewport;
- URL;
- estado interactivo;
- mediciones relevantes;
- veredicto.

