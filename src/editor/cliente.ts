// Editor de textos: el panel que aparece en la web local (`npm run dev`). Nunca entra al build (ver plugin.ts).
// Recorre las secciones de la página en los dos idiomas; en modo edición, un clic sobre un texto lo abre para
// editarlo y el cambio se guarda en su archivo de origen (src/contenido/*.ts), en el idioma que se está viendo.
// Portado de la web de PSIA (src/editor/cliente.ts).

export {}; // es un módulo: sus nombres no chocan con los globales del navegador (scroll, etc.)

const CLAVE = 'editor-portfolio';
const BLOQUES = 'p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption,blockquote,td,th,label,summary,button,a,small,legend';
const IDIOMAS = ['es', 'en'] as const;
type Idioma = (typeof IDIOMAS)[number];
const NOMBRES: Record<string, string> = {
  top: 'Portada y Mis proyectos', proyectos: 'Proyectos destacados', investigacion: 'Docencia e investigación',
  sobre: 'Sobre mí', experiencia: 'Experiencia y formación', contacto: 'Contacto', pie: 'Pie',
};

interface Candidato { archivo: string; inicio: number; fragmento: string; texto: string; linea: number; contexto: string; completo: boolean; idioma: Idioma | null }
interface Estado { editando: boolean; revisadas: string[] }

function leerEstado(): Estado {
  try { return { editando: false, revisadas: [], ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') }; } catch { return { editando: false, revisadas: [] }; }
}
const guardarEstado = (e: Estado) => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* sin almacenamiento, dura lo que dura la visita */ } };
const estado = leerEstado();
/** El idioma que se ve: el botón EN/ES lo deja en <html lang> (src/contexto/preferencias.tsx). */
const idioma = (): Idioma => (document.documentElement.lang === 'es' ? 'es' : 'en');

async function pedir<T>(ruta: string, datos: unknown): Promise<T> {
  const r = await fetch(`/__editor/${ruta}`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-editor-portfolio': '1' }, body: JSON.stringify(datos),
  });
  const j = await r.json().catch(() => ({ error: 'Respuesta inválida del servidor.' }));
  if (!r.ok) throw new Error(j.error ?? 'Error');
  return j as T;
}

// ---------- Las secciones de la página, en orden ----------
const idDe = (el: Element) => el.id || 'pie';
const secciones = () => [...document.querySelectorAll<HTMLElement>('header[id], section[id], footer')];
/** La sección que se está viendo: la última que empieza arriba de la mitad de la ventana. */
function seccionActual(): string {
  let actual = '';
  for (const s of secciones()) {
    if (!actual || s.getBoundingClientRect().top <= innerHeight / 2) actual = idDe(s);
  }
  return actual;
}
const clave = (seccion: string, id: Idioma = idioma()) => `${seccion}|${id}`;

// ---------- La interfaz, en un shadow DOM para no mezclarse con los estilos de la web ----------
const host = document.createElement('div');
host.id = 'editor-portfolio';
host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
const raiz = host.attachShadow({ mode: 'open' });
raiz.innerHTML = `
<style>
  :host { all: initial; }
  * { box-sizing: border-box; font-family: system-ui, sans-serif; }
  .marco { position: fixed; border: 2px solid #f5a524; border-radius: 4px; background: rgba(245,165,36,.08); display: none; pointer-events: none; transition: all .06s; }
  .panel { position: fixed; right: 16px; bottom: 16px; width: 330px; pointer-events: auto; background: #fff; color: #1b1f2e; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.35); font-size: 13px; overflow: hidden; }
  .panel header { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: #1b1f2e; color: #fff; font-weight: 600; cursor: pointer; }
  .panel .cuerpo { padding: 10px 12px; display: grid; gap: 8px; }
  .panel.plegado .cuerpo { display: none; }
  .fila { display: flex; gap: 6px; align-items: center; }
  button { font: inherit; border: 1px solid #c8cbe0; background: #f4f5fb; color: #1b1f2e; border-radius: 8px; padding: 5px 10px; cursor: pointer; }
  button:hover { background: #e7e9f6; }
  button.primario { background: #4f5fd6; border-color: #4f5fd6; color: #fff; }
  button.activo { background: #f5a524; border-color: #f5a524; color: #1b1f2e; font-weight: 600; }
  select { flex: 1 1 0; width: 0; min-width: 0; font: inherit; padding: 4px; border-radius: 8px; border: 1px solid #c8cbe0; }
  .barra { height: 6px; background: #e7e9f6; border-radius: 3px; overflow: hidden; }
  .barra i { display: block; height: 100%; background: #3aa76d; }
  .nota { color: #5b6075; font-size: 12px; line-height: 1.4; }
  .dialogo { position: fixed; inset: 0; display: none; place-items: center; background: rgba(10,12,25,.55); pointer-events: auto; }
  .dialogo.abierto { display: grid; }
  .caja { width: min(720px, 92vw); max-height: 86vh; overflow: auto; background: #fff; color: #1b1f2e; border-radius: 14px; padding: 18px; display: grid; gap: 10px; }
  .caja h3 { margin: 0; font-size: 15px; }
  .origen { font-family: ui-monospace, monospace; font-size: 12px; color: #4f5fd6; }
  textarea { width: 100%; min-height: 120px; font: 15px/1.5 system-ui, sans-serif; padding: 10px; border: 1px solid #c8cbe0; border-radius: 8px; resize: vertical; }
  .opcion { text-align: left; display: grid; gap: 2px; }
  .opcion code { font-size: 11px; color: #5b6075; white-space: pre-wrap; }
  .aviso { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); background: #1b1f2e; color: #fff; padding: 10px 16px; border-radius: 10px; display: none; pointer-events: none; max-width: 80vw; font-size: 13px; }
  .aviso.error { background: #b3261e; }
</style>
<div class="marco"></div>
<div class="panel">
  <header><span>✎ Revisar textos</span><span class="contador"></span></header>
  <div class="cuerpo">
    <div class="fila"><button class="editar"></button><label class="fila"><input type="checkbox" class="revisada"> <span class="rotulo-revisada">Revisada</span></label></div>
    <div class="fila"><button class="ant" title="Sección anterior">‹</button><select class="lista"></select><button class="sig" title="Sección siguiente">›</button></div>
    <div class="barra"><i></i></div>
    <div class="nota texto-nota"></div>
  </div>
</div>
<div class="dialogo"><div class="caja"></div></div>
<div class="aviso"></div>`;

const $ = <T extends Element>(s: string) => raiz.querySelector(s) as T;
const marco = $<HTMLDivElement>('.marco');
const panel = $<HTMLDivElement>('.panel');
const dialogo = $<HTMLDivElement>('.dialogo');
const caja = $<HTMLDivElement>('.caja');
const aviso = $<HTMLDivElement>('.aviso');
const botonEditar = $<HTMLButtonElement>('.editar');
const lista = $<HTMLSelectElement>('.lista');
const revisada = $<HTMLInputElement>('.revisada');

let relojAviso = 0;
function avisar(texto: string, error = false, ms = 3500) {
  aviso.textContent = texto;
  aviso.className = `aviso${error ? ' error' : ''}`;
  aviso.style.display = 'block';
  clearTimeout(relojAviso);
  relojAviso = window.setTimeout(() => (aviso.style.display = 'none'), ms);
}

const escaparHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
let pintado = '';
function pintar() {
  const ids = secciones().map(idDe);
  const actual = seccionActual();
  const id = idioma();
  botonEditar.textContent = estado.editando ? 'Modo edición: activado' : 'Activar modo edición';
  botonEditar.className = `editar ${estado.editando ? 'activo' : 'primario'}`;
  document.documentElement.classList.toggle('editor-portfolio-activo', estado.editando);
  if (!estado.editando) marco.style.display = 'none';
  revisada.checked = estado.revisadas.includes(clave(actual));
  $<HTMLSpanElement>('.rotulo-revisada').textContent = `Revisada (${id.toUpperCase()})`;
  // Cada sección se revisa una vez por idioma.
  const total = ids.length * IDIOMAS.length;
  const hechas = ids.reduce((n, s) => n + IDIOMAS.filter((i) => estado.revisadas.includes(clave(s, i))).length, 0);
  $<HTMLSpanElement>('.contador').textContent = total ? `${hechas}/${total} revisadas` : '';
  $<HTMLElement>('.barra i').style.width = total ? `${(100 * hechas) / total}%` : '0';
  const opciones = ids.map((s, i) => {
    const marcas = IDIOMAS.map((x) => `${x.toUpperCase()} ${estado.revisadas.includes(clave(s, x)) ? '✓' : '○'}`).join(' · ');
    return `<option value="${escaparHtml(s)}">${i + 1}. ${escaparHtml(NOMBRES[s] ?? s)} (${marcas})</option>`;
  }).join('');
  if (opciones !== pintado) { lista.innerHTML = opciones; pintado = opciones; }
  if (raiz.activeElement !== lista) lista.value = actual;
  $<HTMLDivElement>('.texto-nota').textContent = estado.editando
    ? `Hacé clic en cualquier texto para editarlo en ${id === 'es' ? 'español' : 'inglés'} (el idioma que se ve). Los enlaces y el carrusel no responden mientras editás: para cambiar de idioma, desactivá el modo edición.`
    : 'Activá el modo edición y hacé clic en un texto. Con ‹ › recorrés las secciones; revisá cada una en ES y en EN.';
}

function irA(seccion: string) {
  secciones().find((s) => idDe(s) === seccion)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
  pintar();
}
panel.querySelector('header')!.addEventListener('click', () => panel.classList.toggle('plegado'));
botonEditar.addEventListener('click', () => { estado.editando = !estado.editando; guardarEstado(estado); pintar(); });
revisada.addEventListener('change', () => {
  const k = clave(seccionActual());
  estado.revisadas = revisada.checked ? [...new Set([...estado.revisadas, k])] : estado.revisadas.filter((r) => r !== k);
  guardarEstado(estado); pintar();
});
lista.addEventListener('change', () => { const destino = lista.value; lista.blur(); irA(destino); });
const ir = (paso: number) => {
  const ids = secciones().map(idDe);
  const i = ids.indexOf(seccionActual());
  const destino = ids[(i < 0 ? 0 : i + paso + ids.length) % ids.length];
  if (destino) irA(destino);
};
$<HTMLButtonElement>('.ant').addEventListener('click', () => ir(-1));
$<HTMLButtonElement>('.sig').addEventListener('click', () => ir(1));

// ---------- Elegir un texto ----------
const estilo = document.createElement('style');
estilo.textContent = 'html.editor-portfolio-activo body * { cursor: text !important; }';
document.head.append(estilo);

const dentroDelPanel = (e: Event) => e.composedPath().includes(host);
function bloque(el: Element): Element {
  return el.closest(BLOQUES) ?? el;
}
const textoDe = (el: Element) => (el instanceof HTMLElement ? el.innerText : el.textContent) ?? '';

addEventListener('mousemove', (e) => {
  if (!estado.editando || dialogo.classList.contains('abierto') || dentroDelPanel(e)) { marco.style.display = 'none'; return; }
  const el = e.target instanceof Element ? bloque(e.target) : null;
  if (!el || !textoDe(el).trim()) { marco.style.display = 'none'; return; }
  const r = el.getBoundingClientRect();
  Object.assign(marco.style, { display: 'block', left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px` });
}, { capture: true, passive: true });

// En captura y desde window: el clic no llega a los enlaces ni al carrusel (que se arrastra con pointerdown).
for (const tipo of ['click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'dragstart', 'touchstart'] as const) {
  addEventListener(tipo, (e) => {
    if (!estado.editando || dentroDelPanel(e)) return;
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    if (tipo === 'click' && e.target instanceof Element) void elegir(e as MouseEvent, e.target);
  }, { capture: true, passive: false });
}

function textoBajoElCursor(e: MouseEvent): string {
  const doc = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
  const nodo = doc.caretRangeFromPoint?.(e.clientX, e.clientY)?.startContainer
    ?? document.caretPositionFromPoint?.(e.clientX, e.clientY)?.offsetNode;
  return nodo?.nodeType === Node.TEXT_NODE ? nodo.textContent ?? '' : '';
}

/** Cada pedazo de texto del bloque: un título va en tres partes y cada una es un string distinto en la fuente. */
function pedazos(el: Element): string[] {
  const salida: string[] = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode() && salida.length < 6) salida.push(w.currentNode.textContent ?? '');
  return salida;
}

async function elegir(e: MouseEvent, objetivo: Element) {
  const tope = bloque(objetivo);
  const cadena: string[] = [];
  if (tope.querySelector('.clave')) {
    // Un título con firma (<Firma>, con la palabra clave en un span.clave) va en tres partes y cada una es un string
    // distinto en la fuente. El título entero no se busca: «Sobre mí» coincidiría con la etiqueta del menú.
    cadena.push(textoBajoElCursor(e), ...(objetivo === tope ? [] : [textoDe(objetivo)]), ...pedazos(tope));
  } else {
    // Del bloque entero hacia adentro: primero el párrafo completo, después el pedazo bajo el cursor y al final los demás.
    for (let el: Element | null = objetivo; el; el = el.parentElement) {
      cadena.unshift(textoDe(el));
      if (el === tope) break;
    }
    cadena.push(textoBajoElCursor(e), ...pedazos(tope));
  }
  const textos = [...new Set(cadena.map((t) => t.trim()).filter((t) => t.length > 1))];
  if (!textos.length) return;
  try {
    const { candidatos } = await pedir<{ candidatos: Candidato[] }>('buscar', { textos, idioma: idioma() });
    if (!candidatos.length) {
      avisar('No encontré de dónde sale este texto: puede estar fijo en un componente o armarse con código. Anotalo y pasáselo a Claude.', true, 6000);
    } else {
      const enteros = candidatos.filter((c) => c.completo);
      if (candidatos.length === 1 || enteros.length === 1) editar(enteros[0] ?? candidatos[0]);
      else elegirOrigen(candidatos);
    }
  } catch (err) { avisar((err as Error).message, true); }
}

// ---------- Diálogos ----------
const NOMBRE_IDIOMA = { es: 'español', en: 'inglés' } as const;
const etiquetaIdioma = (c: Candidato) => (c.idioma ? NOMBRE_IDIOMA[c.idioma] : 'igual en los dos idiomas');
function cerrar() { dialogo.classList.remove('abierto'); caja.innerHTML = ''; }
dialogo.addEventListener('click', (e) => { if (e.target === dialogo) cerrar(); });

function elegirOrigen(candidatos: Candidato[]) {
  caja.innerHTML = `<h3>Este texto aparece en ${candidatos.length} lugares. ¿Cuál querés editar?</h3>
    <p class="nota">Si es el mismo texto repetido, cambialo en cada lugar que corresponda.</p>
    ${candidatos.map((c, i) => `<button class="opcion" data-i="${i}"><span class="origen">${escaparHtml(c.archivo)}:${c.linea} · ${etiquetaIdioma(c)}</span><code>${escaparHtml(c.contexto)}</code></button>`).join('')}
    <div class="fila"><button class="cancelar">Cancelar</button></div>`;
  caja.querySelectorAll<HTMLButtonElement>('.opcion').forEach((b) => b.addEventListener('click', () => editar(candidatos[Number(b.dataset.i)])));
  caja.querySelector('.cancelar')!.addEventListener('click', cerrar);
  dialogo.classList.add('abierto');
}

function editar(c: Candidato) {
  caja.innerHTML = `<h3>Editar texto</h3>
    <div class="origen">${escaparHtml(c.archivo)} · línea ${c.linea} · ${etiquetaIdioma(c)}</div>
    <textarea spellcheck="true" lang="${c.idioma ?? idioma()}"></textarea>
    <p class="nota">${c.texto.includes('==') ? '<b>==así==</b> marca el resaltador: dejá esas marcas como están. ' : ''}${c.idioma ? '' : 'Este texto es el mismo en los dos idiomas. '}Ctrl+Enter guarda · Esc cancela.</p>
    <div class="fila"><button class="primario guardar">Guardar</button><button class="cancelar">Cancelar</button></div>`;
  const area = caja.querySelector('textarea')!;
  area.value = c.texto;
  area.style.height = `${Math.min(420, Math.max(120, c.texto.length / 1.6))}px`;
  const guardarlo = async () => {
    if (area.value === c.texto) return cerrar();
    if (!area.value.trim()) return avisar('El texto no puede quedar vacío. Si hay que sacarlo, pedíselo a Claude.', true);
    try {
      const r = await pedir<{ archivo: string; linea: number }>('guardar', { archivo: c.archivo, inicio: c.inicio, fragmento: c.fragmento, nuevo: area.value });
      sessionStorage.setItem(`${CLAVE}-scroll`, String(scrollY));
      sessionStorage.setItem(`${CLAVE}-aviso`, `Guardado en ${r.archivo}:${r.linea}`);
      cerrar();
      setTimeout(() => location.reload(), 250);
    } catch (err) { avisar((err as Error).message, true, 6000); }
  };
  caja.querySelector('.guardar')!.addEventListener('click', () => void guardarlo());
  caja.querySelector('.cancelar')!.addEventListener('click', cerrar);
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void guardarlo(); }
    if (e.key === 'Escape') cerrar();
  });
  dialogo.classList.add('abierto');
  area.focus();
}

// ---------- Arranque ----------
document.body.append(host);
pintar();
// React monta las secciones después; el idioma cambia con el botón EN/ES; la sección actual, con el scroll.
new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
new MutationObserver(pintar).observe(document.getElementById('root') ?? document.body, { childList: true });
let cuadro = 0;
addEventListener('scroll', () => { cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(pintar); }, { passive: true });
const scroll = sessionStorage.getItem(`${CLAVE}-scroll`);
if (scroll) {
  sessionStorage.removeItem(`${CLAVE}-scroll`);
  const y = Number(scroll);
  [50, 400, 1000].forEach((ms) => setTimeout(() => scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }), ms));
}
const avisoGuardado = sessionStorage.getItem(`${CLAVE}-aviso`);
if (avisoGuardado) { sessionStorage.removeItem(`${CLAVE}-aviso`); avisar(`✓ ${avisoGuardado}`); }
