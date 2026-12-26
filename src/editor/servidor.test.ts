import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buscar, cadenas, desescapar, guardar, patron, ErrorEditor } from './servidor.ts';
import { confiable } from './plugin.ts';

const TEXTOS = `// Un comentario que dice Sobre mí y no cuenta.
type Titulo = readonly [string, string, string];
const en = {
  sobre: { titulo: ['', 'About', ''] as Titulo, parrafos: ["I'm writing my thesis.", 'My interest is ==AI for mental health==: brain signals.'] },
  proyectos: { video: 'Video', codigo: 'Code' },
};
export type Textos = typeof en;
const es: Textos = {
  sobre: { titulo: ['Sobre ', 'mí', ''], parrafos: ['Estoy haciendo mi tesis.', 'Me interesa la ==IA para la salud mental==: señales cerebrales.'] },
  proyectos: { video: 'Video', codigo: 'Código' },
};
export const TEXTOS = { en, es };
`;
const PROYECTOS = `export const PROYECTOS = [
  { id: 'informessi', tech: ['Video'],
    textos: {
      en: { titulo: 'InforMessi', desc: 'A report about Messi.' },
      es: { titulo: 'InforMessi', desc: 'Un informe sobre Messi.' },
    } },
];
`;
const TRAYECTORIA = `type Doble = { en: string; es: string };
const igual = (s: string): Doble => ({ en: s, es: s });
export const DOCENCIA = [
  { titulo: { en: 'AI Tools', es: 'Herramientas de IA' }, lugar: 'Humai', tipo: igual('Podcast') },
];
`;

let raiz: string;
const leer = (archivo: string) => readFileSync(join(raiz, archivo), 'utf8');

beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'editor-portfolio-'));
  mkdirSync(join(raiz, 'src/contenido'), { recursive: true });
  writeFileSync(join(raiz, 'src/contenido/textos.ts'), TEXTOS);
  writeFileSync(join(raiz, 'src/contenido/proyectos.ts'), PROYECTOS);
  writeFileSync(join(raiz, 'src/contenido/trayectoria.ts'), TRAYECTORIA);
  writeFileSync(join(raiz, 'src/otro.ts'), `export const x = 'Sobre mí';\n`);
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('patron', () => {
  it('no arma un patrón con un texto vacío', () => {
    expect(patron('   ')).toBeNull();
  });
  it('encuentra el texto aunque la fuente tenga la marca del resaltador o una comilla escapada', () => {
    expect('la ==IA para la salud mental==: usar').toMatch(patron('la IA para la salud mental: usar')!);
    expect(String.raw`I\'m writing`).toMatch(patron("I'm writing")!);
    expect('I’m writing').toMatch(patron("I'm writing")!);
  });
  it('trata los signos como texto y no como expresión regular', () => {
    expect('a.b (c)').toMatch(patron('a.b (c)')!);
    expect('axb (c)').not.toMatch(patron('a.b (c)')!);
  });
});

describe('cadenas', () => {
  it('etiqueta cada string con el idioma de la clave que lo contiene', () => {
    const de = (codigo: string, texto: string) => cadenas(codigo).filter((c) => codigo.slice(c.desde, c.hasta) === texto).map((c) => c.idioma);
    expect(de(TEXTOS, 'About')).toEqual(['en']);
    expect(de(TEXTOS, 'mí')).toEqual(['es']);
    expect(de(TEXTOS, 'Video')).toEqual(['en', 'es']);
    expect(de(TRAYECTORIA, 'AI Tools')).toEqual(['en']);
    expect(de(TRAYECTORIA, 'Herramientas de IA')).toEqual(['es']);
    expect(de(TRAYECTORIA, 'Humai')).toEqual([null]);
    expect(de(TRAYECTORIA, 'Podcast')).toEqual([null]);
    expect(de(PROYECTOS, 'InforMessi')).toEqual(['en', 'es']);
    expect(de(PROYECTOS, 'informessi')).toEqual([null]);
  });
});

describe('buscar', () => {
  it('de un texto igual en los dos idiomas devuelve solo el del idioma que se ve', () => {
    const es = buscar(raiz, ['InforMessi'], 'es').candidatos;
    expect(es).toHaveLength(1);
    expect(es[0]).toMatchObject({ archivo: 'src/contenido/proyectos.ts', idioma: 'es', linea: 5, completo: true });
    const en = buscar(raiz, ['InforMessi'], 'en').candidatos;
    expect(en).toHaveLength(1);
    expect(en[0]).toMatchObject({ idioma: 'en', linea: 4 });
    expect(buscar(raiz, ['InforMessi']).candidatos).toHaveLength(2);
  });
  it('descarta el string sin idioma cuando hay uno en el idioma visible', () => {
    // 'Video' está en textos.ts (en y es) y en `tech` de proyectos.ts (sin idioma).
    expect(buscar(raiz, ['Video']).candidatos).toHaveLength(3);
    const c = buscar(raiz, ['Video'], 'es').candidatos;
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ archivo: 'src/contenido/textos.ts', idioma: 'es' });
  });
  it('si no hay nada en el idioma visible, devuelve lo que haya', () => {
    expect(buscar(raiz, ['Humai'], 'en').candidatos.map((c) => c.idioma)).toEqual([null]);
    expect(buscar(raiz, ['Herramientas de IA'], 'en').candidatos.map((c) => c.idioma)).toEqual(['es']);
  });
  it('prueba los textos en orden y se queda con el primero que aparece', () => {
    const r = buscar(raiz, ['Sobre mí', 'mí'], 'es');
    expect(r.texto).toBe('mí');
    expect(r.candidatos).toHaveLength(1);
    expect(r.candidatos[0]).toMatchObject({ fragmento: 'mí', completo: true, idioma: 'es' });
  });
  it('una parte de un título con espacio al final cuenta como completa', () => {
    expect(buscar(raiz, ['Sobre'], 'es').candidatos[0]).toMatchObject({ fragmento: 'Sobre', completo: true });
  });
  it('devuelve el fragmento con la marca del resaltador', () => {
    const r = buscar(raiz, ['Me interesa la IA para la salud mental: señales cerebrales.'], 'es');
    expect(r.candidatos[0].fragmento).toBe('Me interesa la ==IA para la salud mental==: señales cerebrales.');
  });
  it('no busca en comentarios, en nombres ni fuera de la lista de archivos', () => {
    expect(buscar(raiz, ['Un comentario']).candidatos).toEqual([]);
    expect(buscar(raiz, ['parrafos']).candidatos).toEqual([]);
    expect(buscar(raiz, ['Sobre mí']).candidatos).toEqual([]);
  });
});

describe('guardar', () => {
  const candidato = (texto: string, idioma: 'en' | 'es') => buscar(raiz, [texto], idioma).candidatos[0];

  it('reemplaza solo el fragmento del idioma elegido', async () => {
    const c = candidato('InforMessi', 'es');
    await expect(guardar(raiz, { ...c, nuevo: 'InforMessi 10' })).resolves.toEqual({ archivo: 'src/contenido/proyectos.ts', linea: 5 });
    expect(leer('src/contenido/proyectos.ts')).toBe(PROYECTOS.replace("es: { titulo: 'InforMessi'", "es: { titulo: 'InforMessi 10'"));
  });
  it('escapa la comilla del string, la barra invertida y los saltos de línea', async () => {
    await guardar(raiz, { ...candidato('Estoy haciendo mi tesis.', 'es'), nuevo: `Dije 'hola' y "chau" \\ fin\nsegunda` });
    expect(leer('src/contenido/textos.ts')).toContain(String.raw`['Dije \'hola\' y "chau" \\ fin segunda', 'Me interesa`);
    await guardar(raiz, { ...candidato("I'm writing my thesis.", 'en'), nuevo: `I'm "really" writing` });
    expect(leer('src/contenido/textos.ts')).toContain(String.raw`["I'm \"really\" writing", 'My interest`);
  });
  it('lo guardado se puede volver a abrir y guardar sin acumular barras de escape', async () => {
    const nuevo = `I'm "really" \\ writing`;
    await guardar(raiz, { ...candidato("I'm writing my thesis.", 'en'), nuevo });
    const c = candidato(nuevo, 'en');
    expect(c.fragmento).toBe(String.raw`I'm \"really\" \\ writing`);
    expect(c.texto).toBe(nuevo);
    expect(desescapar(c.fragmento)).toBe(nuevo);
    const antes = leer('src/contenido/textos.ts');
    await guardar(raiz, { ...c, nuevo: c.texto });
    expect(leer('src/contenido/textos.ts')).toBe(antes);
  });
  it('rechaza un archivo fuera de la lista', async () => {
    for (const archivo of ['src/otro.ts', '../src/contenido/textos.ts', 'src/contenido/../otro.ts', join(raiz, 'src/contenido/textos.ts')]) {
      await expect(guardar(raiz, { archivo, inicio: 18, fragmento: 'Sobre mí', nuevo: 'X' })).rejects.toThrow(ErrorEditor);
    }
    expect(leer('src/otro.ts')).toBe(`export const x = 'Sobre mí';\n`);
  });
  it('rechaza si el fragmento cambió desde que se buscó', async () => {
    const c = candidato('InforMessi', 'es');
    writeFileSync(join(raiz, c.archivo), PROYECTOS.replace('informessi', 'informessi-2'));
    await expect(guardar(raiz, { ...c, nuevo: 'Otro' })).rejects.toThrow(/cambió/);
    expect(leer(c.archivo)).toBe(PROYECTOS.replace('informessi', 'informessi-2'));
  });
  it('rechaza un texto que no está entre comillas', async () => {
    const inicio = TEXTOS.indexOf('parrafos');
    await expect(guardar(raiz, { archivo: 'src/contenido/textos.ts', inicio, fragmento: 'parrafos', nuevo: 'x' })).rejects.toThrow(/entre comillas/);
    expect(leer('src/contenido/textos.ts')).toBe(TEXTOS);
  });
});

describe('confiable', () => {
  const pedido = (cambios: Record<string, string | undefined> = {}) => ({ headers: {
    host: 'localhost:5173', origin: 'http://localhost:5173', 'x-editor-portfolio': '1', 'content-type': 'application/json', ...cambios,
  } });
  it('acepta un pedido de la propia web local', () => {
    expect(confiable(pedido())).toBe(true);
  });
  it('rechaza sin el header propio, con otro origen, otro host u otro tipo de contenido', () => {
    expect(confiable(pedido({ 'x-editor-portfolio': undefined }))).toBe(false);
    expect(confiable(pedido({ origin: undefined }))).toBe(false);
    expect(confiable(pedido({ origin: 'https://ejemplo.com' }))).toBe(false);
    expect(confiable(pedido({ origin: 'http://localhost:4173' }))).toBe(false);
    expect(confiable(pedido({ host: '192.168.0.10:5173', origin: 'http://192.168.0.10:5173' }))).toBe(false);
    expect(confiable(pedido({ 'content-type': 'text/plain' }))).toBe(false);
  });
});
