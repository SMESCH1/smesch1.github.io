// Editor de textos: la parte de servidor. Solo existe en `npm run dev` (ver plugin.ts); nunca entra al build.
// Busca de qué archivo sale un texto que se ve en la página y lo reemplaza ahí, en la fuente de verdad.
// Portado de la web de PSIA (src/editor/); acá se editan los dos idiomas y solo los archivos de src/contenido/.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type Idioma = 'en' | 'es';

/** Lista cerrada: lo único que el editor puede leer y escribir. */
export const ARCHIVOS = ['src/contenido/textos.ts', 'src/contenido/proyectos.ts', 'src/contenido/trayectoria.ts'] as const;

/** `completo`: el texto ocupa todo el string (salvo espacios en los bordes), no es un pedazo de otro.
 *  `idioma`: null si el string no cuelga de una clave `en`/`es` (un lugar, una tecnología, `igual('Podcast')`).
 *  `fragmento` es lo que está escrito en el archivo; `texto`, lo mismo sin las barras de escape (lo que se edita). */
export interface Candidato { archivo: string; inicio: number; fragmento: string; texto: string; linea: number; contexto: string; completo: boolean; idioma: Idioma | null }

/** Un string del código: `desde` y `hasta` son el contenido, sin las comillas. */
export interface Cadena { desde: number; hasta: number; comilla: string; idioma: Idioma | null }

// `const en = {`, `const es: Textos = {`, `en: {`, `es: '…'`: lo que sigue (un objeto o un string) queda en ese idioma.
const ETIQUETA = /(?:const\s+(en|es)\b[^{;'"`]*|(en|es)\s*:\s*)(?=[{'"`])/y;

/** Recorre el código y devuelve sus strings, cada uno con el idioma de la clave `en`/`es` que lo contiene.
 *  Saltea los comentarios, así que un texto que aparece en un comentario no cuenta. */
export function cadenas(codigo: string): Cadena[] {
  const salida: Cadena[] = [];
  const pila: (Idioma | null)[] = [];
  let pendiente: Idioma | null = null;
  const actual = () => pendiente ?? pila[pila.length - 1] ?? null;
  for (let i = 0; i < codigo.length; i++) {
    const c = codigo[i];
    if (c === '/' && codigo[i + 1] === '/') { i = codigo.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && codigo[i + 1] === '*') { i = codigo.indexOf('*/', i + 2); if (i < 0) break; i++; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < codigo.length && codigo[j] !== c) j += codigo[j] === '\\' ? 2 : 1;
      salida.push({ desde: i + 1, hasta: j, comilla: c, idioma: actual() });
      pendiente = null;
      i = j;
      continue;
    }
    if (c === '{') { pila.push(actual()); pendiente = null; continue; }
    if (c === '}') { pila.pop(); continue; }
    if ((c === 'c' || c === 'e') && !/[\w$.]/.test(codigo[i - 1] ?? '')) {
      ETIQUETA.lastIndex = i;
      const m = ETIQUETA.exec(codigo);
      if (m) { pendiente = (m[1] ?? m[2]) as Idioma; i += m[0].length - 1; continue; }
    }
    if (/\S/.test(c) && c !== ',') pendiente = null;
  }
  return salida;
}

const escapar = (c: string) => c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
// Lo que la página muestra distinto de cómo está escrito: comillas escapadas o tipográficas, rayas y puntos suspensivos.
const VARIANTES: Record<string, string> = {
  '"': `\\\\?["“”«»]`, '“': `\\\\?["“”«»]`, '”': `\\\\?["“”«»]`, '«': `["“”«»]`, '»': `["“”«»]`,
  "'": `\\\\?['‘’]`, '‘': `\\\\?['‘’]`, '’': `\\\\?['‘’]`,
  '–': '(?:–|--|-)', '—': '(?:—|---|--)', '…': '(?:…|\\.\\.\\.)',
  '\\': '\\\\{1,2}', // una barra invertida está escrita como dos
};
// La marca del resaltador (`==así==`, src/lib/resaltado.ts) no se ve en la página.
const MARCAS = '(?:==)?';
const ESPACIO = '(?:\\s|&nbsp;|==)+';

/** Saca las barras de escape de comillas y barras: lo inverso de lo que hace `guardar` al escribir. */
export const desescapar = (fragmento: string) => fragmento.replace(/\\([\\'"`$])/g, '$1');

export function patron(texto: string): RegExp | null {
  const palabras = texto.trim().split(/\s+/).filter(Boolean);
  if (!palabras.length) return null;
  const pal = palabras.map((p) => [...p].map((c) => VARIANTES[c] ?? escapar(c)).join(MARCAS));
  return new RegExp(pal.join(ESPACIO), 'g');
}

/** Busca el primero de `textos` que aparezca en algún string de los archivos editables.
 *  Con `idioma` (el que se ve en la página): si hay candidatos en ese idioma, devuelve solo esos. */
export function buscar(raiz: string, textos: string[], idioma?: Idioma): { texto: string; candidatos: Candidato[] } {
  const archivos = ARCHIVOS.map((archivo) => {
    const contenido = readFileSync(join(raiz, archivo), 'utf8');
    return { archivo, contenido, strings: cadenas(contenido) };
  });
  for (const texto of textos) {
    if (texto.trim().length < 2) continue;
    const re = patron(texto);
    if (!re) continue;
    let candidatos: Candidato[] = [];
    for (const { archivo, contenido, strings } of archivos) {
      for (const m of contenido.matchAll(re)) {
        // Solo cuentan los textos entre comillas (no los comentarios ni los nombres), y enteros dentro de un mismo string.
        const s = strings.find((x) => m.index >= x.desde && m.index + m[0].length <= x.hasta);
        if (!s) continue;
        const linea = contenido.slice(0, m.index).split('\n').length;
        const contexto = contenido.split('\n')[linea - 1].trim().slice(0, 160);
        const completo = contenido.slice(s.desde, s.hasta).trim() === m[0];
        candidatos.push({ archivo, inicio: m.index, fragmento: m[0], texto: desescapar(m[0]), linea, contexto, completo, idioma: s.idioma });
        if (candidatos.length >= 60) break;
      }
    }
    if (!candidatos.length) continue;
    if (idioma) {
      const visibles = candidatos.filter((c) => c.idioma === idioma);
      if (visibles.length) candidatos = visibles;
    }
    candidatos.sort((a, b) => Number(b.completo) - Number(a.completo));
    return { texto, candidatos: candidatos.slice(0, 30) };
  }
  return { texto: '', candidatos: [] };
}

export class ErrorEditor extends Error {}

export async function guardar(raiz: string, pedido: { archivo: string; inicio: number; fragmento: string; nuevo: string }) {
  const { archivo, inicio, fragmento } = pedido;
  let nuevo = pedido.nuevo.replace(/\r\n/g, '\n');
  if (!(ARCHIVOS as readonly string[]).includes(archivo)) throw new ErrorEditor('Ese archivo no se puede editar desde acá.');
  const ruta = join(raiz, archivo);
  const contenido = readFileSync(ruta, 'utf8');
  if (inicio < 0 || !fragmento || contenido.slice(inicio, inicio + fragmento.length) !== fragmento) {
    throw new ErrorEditor('El archivo cambió mientras editabas. Recargá la página y volvé a intentarlo.');
  }
  const s = cadenas(contenido).find((x) => inicio >= x.desde && inicio + fragmento.length <= x.hasta);
  if (!s) throw new ErrorEditor('Este texto está en el código y no en un texto entre comillas: pedíselo a Claude.');
  const q = s.comilla;
  nuevo = nuevo.replace(/\\/g, '\\\\');
  if (q !== '`') nuevo = nuevo.replace(/\n+/g, ' ');
  nuevo = nuevo.split(q).join(`\\${q}`);
  if (q === '`') nuevo = nuevo.replace(/\$\{/g, '\\${');

  const resultado = contenido.slice(0, inicio) + nuevo + contenido.slice(inicio + fragmento.length);
  // Que el archivo siga siendo código válido; si no, no se toca.
  await validarCodigo(resultado);
  writeFileSync(ruta, resultado, 'utf8');
  return { archivo, linea: contenido.slice(0, inicio).split('\n').length };
}

async function validarCodigo(texto: string) {
  const ts = (await import('typescript')).default;
  const r = ts.transpileModule(texto, { reportDiagnostics: true, compilerOptions: { module: ts.ModuleKind.ESNext } });
  if (r.diagnostics?.length) throw new ErrorEditor('Ese cambio rompe el código. Pedíselo a Claude.');
}
