// Editor de textos: se monta solo con `npm run dev` (apply: 'serve'). En el build no existe: ni el panel ni /__editor/.
// Portado de la web de PSIA (src/editor/integracion.ts).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { buscar, guardar, ErrorEditor } from './servidor.ts';

const LOCALES = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Solo pedidos de la propia web local: otra página abierta en el navegador no puede escribir archivos. */
export function confiable(req: Pick<IncomingMessage, 'headers'>): boolean {
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  if (!LOCALES.has(host)) return false;
  const origen = req.headers.origin;
  if (!origen) return false;
  try { if (!LOCALES.has(new URL(origen).hostname) || new URL(origen).host !== req.headers.host) return false; } catch { return false; }
  return req.headers['x-editor-portfolio'] === '1' && (req.headers['content-type'] ?? '').startsWith('application/json');
}

async function leer(req: IncomingMessage): Promise<Record<string, unknown>> {
  let cuerpo = '';
  for await (const parte of req) { cuerpo += parte; if (cuerpo.length > 200_000) throw new ErrorEditor('Pedido demasiado grande.'); }
  let datos: unknown;
  try { datos = JSON.parse(cuerpo); } catch { throw new ErrorEditor('Pedido inválido.'); }
  if (typeof datos !== 'object' || datos === null) throw new ErrorEditor('Pedido inválido.');
  return datos as Record<string, unknown>;
}

function responder(res: ServerResponse, estado: number, datos: unknown) {
  res.statusCode = estado;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(datos));
}

export default function editorTextos(): Plugin {
  let raiz = process.cwd();
  return {
    name: 'portfolio-editor-textos',
    apply: 'serve',
    configResolved(config) { raiz = config.root; },
    configureServer(server) {
      server.middlewares.use('/__editor/', async (req, res) => {
        if (req.method !== 'POST' || !confiable(req)) return responder(res, 403, { error: 'No permitido.' });
        try {
          const datos = await leer(req);
          if (req.url === '/buscar') {
            const textos = (Array.isArray(datos.textos) ? datos.textos : []).filter((t): t is string => typeof t === 'string').slice(0, 16);
            const idioma = datos.idioma === 'en' || datos.idioma === 'es' ? datos.idioma : undefined;
            return responder(res, 200, buscar(raiz, textos, idioma));
          }
          if (req.url === '/guardar') {
            const { archivo, inicio, fragmento, nuevo } = datos;
            if (typeof archivo !== 'string' || typeof fragmento !== 'string' || typeof nuevo !== 'string' || typeof inicio !== 'number' || !Number.isInteger(inicio)) {
              return responder(res, 400, { error: 'Pedido incompleto.' });
            }
            return responder(res, 200, await guardar(raiz, { archivo, inicio, fragmento, nuevo }));
          }
          return responder(res, 404, { error: 'No existe.' });
        } catch (e) {
          return responder(res, e instanceof ErrorEditor ? 422 : 500, { error: e instanceof ErrorEditor ? e.message : 'Algo falló en el servidor.' });
        }
      });
    },
    transformIndexHtml() {
      return [{ tag: 'script', attrs: { type: 'module', src: '/src/editor/cliente.ts' }, injectTo: 'body' }];
    },
  };
}
