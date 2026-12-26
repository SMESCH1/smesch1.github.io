// Textos de la interfaz en inglés y en español. Fuente: el sitio publicado (rama main), con los cambios del rebranding
// (docs/diseno/rebranding-2026-11-13/rebranding.md). `==así==` marca el resaltador (uno por página, gusto-visual).
// Un título con firma va en tres partes: [antes, palabra clave subrayada, después].

type Titulo = readonly [string, string, string];

const en = {
  saltar: 'Skip to content',
  nav: { proyectos: 'Projects', investigacion: 'Research', sobre: 'About', experiencia: 'Experience', contacto: 'Contact', menu: 'Menu', cerrar: 'Close menu' },
  idioma: { boton: 'ES', etiqueta: 'Ver en español' },
  tema: { aClaro: 'Switch to light theme', aOscuro: 'Switch to dark theme' },
  portada: {
    roles: 'AI Engineer Jr. · Data Scientist · Neuroscientist',
    bajada: 'Degree in Psychology with a specialization in Neurosciences, MSc in AI. AI Engineer and Data Scientist, researcher in Computational Neuroscience.',
    verProyectos: 'See projects',
    verInvestigacion: 'View research',
    contacto: 'Contact',
    ubicacion: 'Buenos Aires, open to remote',
  },
  misProyectos: {
    titulo: ['My ', 'projects', ''] as Titulo,
    anterior: 'Previous project',
    siguiente: 'Next project',
    cerebro: 'Brain map of projects. Each marked node opens a project.',
  },
  proyectos: { titulo: ['Featured ', 'projects', ''] as Titulo, todos: 'All repositories', codigo: 'Code', caso: 'Case study', demo: 'Live demo', video: 'Video', privado: 'Private code' },
  investigacion: {
    titulo: ['Teaching & ', 'research', ''] as Titulo,
    bajada: 'AI and Computational Neuroscience instructor. Researcher and speaker.',
    docencia: 'Teaching',
    publicaciones: 'Publications & events',
  },
  sobre: {
    titulo: ['', 'About', ''] as Titulo,
    parrafos: [
      "I hold a degree in Psychology with a specialization in Neurosciences and a Master's in AI from UdeSA.",
      "I'm a Generative AI Workshop Leader at TUMO Buenos Aires. I also work freelance as a Data Scientist at the Vocational and Occupational Guidance department of Universidad Favaloro.",
      'My main interest is ==AI for neuroscience and mental health==: using machine learning to interpret brain signals, clinical data and behavioral patterns. I have research experience in neuroscience and behavioral science, and I teach AI for clinical and research settings.',
      'I build LLM agents that run in production every day, with human approval, evals and sandboxing. I also have hands-on experience in applied machine learning (PyTorch, scikit-learn), data engineering (pipelines, dbt, Airflow) and product (FastAPI, React, Next.js).',
    ],
  },
  trayectoria: { titulo: ['Experience & ', 'education', ''] as Titulo, experiencia: 'Experience', formacion: 'Education', certificaciones: 'Key certifications', presente: 'present' },
  contacto: {
    titulo: ['', 'Contact', ''] as Titulo,
    bajada: 'Open to on-site and remote work.',
    email: 'Email',
    ubicacion: 'Location',
    ubicacionValor: 'Buenos Aires, Argentina · open to on-site and remote work',
    nombre: 'Name',
    mensaje: 'Message',
    enviar: 'Send message',
  },
  pie: { derechos: '© 2026 Sebastián Mesch Henriques' },
};

export type Textos = typeof en;

const es: Textos = {
  saltar: 'Saltar al contenido',
  nav: { proyectos: 'Proyectos', investigacion: 'Investigación', sobre: 'Sobre mí', experiencia: 'Experiencia', contacto: 'Contacto', menu: 'Menú', cerrar: 'Cerrar menú' },
  idioma: { boton: 'EN', etiqueta: 'View in English' },
  tema: { aClaro: 'Cambiar a tema claro', aOscuro: 'Cambiar a tema oscuro' },
  portada: {
    roles: 'AI Engineer Jr. · Data Scientist · Neurocientífico',
    bajada: 'Lic. en Psicología con orientación en Neurociencias, Mg. en IA. AI Engineer y Científico de Datos, investigador en Neurociencia Computacional.',
    verProyectos: 'Ver proyectos',
    verInvestigacion: 'Ver investigación',
    contacto: 'Contacto',
    ubicacion: 'Buenos Aires, abierto a remoto',
  },
  misProyectos: {
    titulo: ['Mis ', 'proyectos', ''],
    anterior: 'Proyecto anterior',
    siguiente: 'Proyecto siguiente',
    cerebro: 'Mapa cerebral de proyectos. Cada nodo marcado abre un proyecto.',
  },
  proyectos: { titulo: ['', 'Proyectos', ' destacados'], todos: 'Todos los repositorios', codigo: 'Código', caso: 'Caso de estudio', demo: 'Demo en vivo', video: 'Video', privado: 'Código privado' },
  investigacion: {
    titulo: ['Docencia e ', 'investigación', ''],
    bajada: 'Docente de IA y Neurociencia Computacional. Investigador y orador.',
    docencia: 'Docencia',
    publicaciones: 'Publicaciones y eventos',
  },
  sobre: {
    titulo: ['Sobre ', 'mí', ''],
    parrafos: [
      'Soy Licenciado en Psicología con orientación en Neurociencias y Magister en IA en UdeSA.',
      'Soy Workshop Leader de IA generativa en TUMO Buenos Aires. También trabajo freelance como científico de datos en el departamento de Orientación Vocacional y Ocupacional de la Universidad Favaloro.',
      'Me interesa la ==IA para Neurociencias y salud mental==: usar machine learning para interpretar señales cerebrales, datos clínicos y patrones de comportamiento. Tengo experiencia de investigación en neurociencias y ciencias del comportamiento, y enseño IA para entornos clínicos y de investigación.',
      'Construyo agentes con LLMs que corren en producción todos los días, con aprobación humana, evaluaciones y aislamiento. También tengo experiencia práctica en machine learning aplicado (PyTorch, scikit-learn), data engineering (pipelines, dbt, Airflow) y producto (FastAPI, React, Next.js).',
    ],
  },
  trayectoria: { titulo: ['Experiencia y ', 'formación', ''], experiencia: 'Experiencia', formacion: 'Formación', certificaciones: 'Certificaciones destacadas', presente: 'presente' },
  contacto: {
    titulo: ['', 'Contacto', ''],
    bajada: 'Abierto a trabajo presencial y remoto.',
    email: 'Email',
    ubicacion: 'Ubicación',
    ubicacionValor: 'Buenos Aires, Argentina · abierto a trabajo presencial y remoto',
    nombre: 'Nombre',
    mensaje: 'Mensaje',
    enviar: 'Enviar mensaje',
  },
  pie: { derechos: '© 2026 Sebastián Mesch Henriques' },
};

export const TEXTOS = { en, es };
