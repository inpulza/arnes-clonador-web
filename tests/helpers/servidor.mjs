// # READ: helper de tests y evals. Sirve una carpeta estática en un puerto libre.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

export function servir(raiz, puerto = 0) {
  const srv = createServer(async (req, res) => {
    try {
      let ruta = normalize(decodeURIComponent(req.url.split('?')[0]));
      if (ruta === '/' || ruta === '\\') ruta = '/index.html';
      const data = await readFile(join(raiz, ruta));
      res.writeHead(200, { 'content-type': MIME[extname(ruta)] ?? 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404); res.end('no encontrado'); }
  });
  return new Promise(r => srv.listen(puerto, () =>
    r({ srv, url: `http://localhost:${srv.address().port}` })));
}
