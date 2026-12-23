// Los proyectos del portfolio, en el orden en que los ve un reclutador: primero los agentes en producción (FDE / AI
// Engineer), después data science e investigación. Plan: Curriculum Vitae/cv/plan-portfolio-ia.md (22/12/2026).
// Cada uno tiene su nodo en el cerebro de la portada; las regiones son un guiño, no anatomía exacta.
import type { Idioma } from '../lib/preferencias';

interface TextosProyecto { temas: string; titulo: string; desc: string; region: string; cifra?: string }
export interface Proyecto {
  id: string;
  nodo: string;
  tech: string[];
  /** El repo en GitHub. Si falta, el repo es privado: la carta lo dice y no enlaza (sería un 404). */
  codigo?: string;
  demo?: string;
  /** Un video corto servido desde public/. */
  video?: string;
  /** Una cifra con fuente. 34: ADRs numerados en `docs/adr` del repo privado de TIAN (22/12/2026).
   *  29: tests de calidad de datos (README de medallion-pipeline-airflow-dbt).
   *  1225: tests de Vitest que pasan en mi-amigo-el-fit (`npx vitest run`, 15/11/2026; crece con cada plan). */
  cifra?: { valor: number; decimales: number };
  textos: Record<Idioma, TextosProyecto>;
}

export const PROYECTOS: Proyecto[] = [
  {
    // Repo privado (SMESCH1/tian). Fuente: su README, PROXIMOS-PASOS.md y los ADR 0003, 0016 y 0024.
    // Acá no van nombres de máquinas, IPs, el módulo de finanzas ni datos del vault.
    id: 'tian', nodo: 'H_R',
    tech: ['Claude Code headless', 'FastAPI / React', 'Ollama fallback', 'Docker · CI'],
    cifra: { valor: 34, decimales: 0 },
    textos: {
      en: { temas: 'AI agents · Production · Human-in-the-loop', titulo: 'TIAN: personal AI agent',
        desc: 'An agent that runs every day on my own server since September 2026: it captures links and PDFs from Telegram, compiles a wiki and sends a daily brief. The agent only proposes actions and the backend executes them after I confirm. It runs sandboxed with a tool allowlist, privacy is enforced by file permissions (not by the prompt), it falls back to a local model, and a watchdog alerts on silence.',
        region: 'Prefrontal hub · executive control', cifra: 'architecture decisions (ADRs)' },
      es: { temas: 'Agentes de IA · Producción · Humano en el loop', titulo: 'TIAN: agente de IA personal',
        desc: 'Un agente que corre todos los días en mi propio servidor desde septiembre de 2026: captura links y PDFs desde Telegram, compila una wiki y manda un brief diario. El agente solo propone acciones y el backend las ejecuta cuando las confirmo. Corre aislado y con una lista cerrada de herramientas, la privacidad la imponen los permisos (no el prompt), tiene respaldo en un modelo local y un watchdog avisa si se queda callado.',
        region: 'Hub prefrontal · control ejecutivo', cifra: 'decisiones de arquitectura' },
    },
  },
  {
    // Proyecto integrador del Taller de Desarrollo (MIA, UdeSA), equipo de 4; Sebastián hizo la mayor parte.
    // El repo es de otro integrante y es privado: sin enlace al código. La app está abierta en ratonia.ar (23/12/2026).
    // Cifras: eval/resultados_*.md del repo (búsqueda en producción 119 de 149; optimizador 30 de 30; p95 0,065 s).
    id: 'ratonia', nodo: 'H_UC', demo: 'https://ratonia.ar', video: 'ratonia-demo.mp4',
    tech: ['FastAPI · Vercel', 'e5 embeddings', 'Supabase', 'Playwright E2E'],
    textos: {
      en: { temas: 'Applied AI · PoC · Evaluation', titulo: 'RATONIA: which card to pay with',
        desc: 'Tells you which payment method saves the most on each purchase, using promotions captured every morning from five Argentine banks and wallets. Semantic search plus an optimizer, evaluated on frozen datasets: 80% category accuracy on 149 queries, 30 of 30 optimizer cases, p95 latency of 65 ms. Team project for the MSc in AI; I built most of it.',
        region: 'Frontal cortex · planning' },
      es: { temas: 'IA aplicada · PoC · Evaluación', titulo: 'RATONIA: con qué tarjeta conviene pagar',
        desc: 'Te dice con qué medio de pago ahorrás más en cada compra, con las promociones que captura cada mañana de cinco bancos y billeteras argentinas. Búsqueda semántica y un optimizador, evaluados sobre conjuntos congelados: 80 % de aciertos de rubro en 149 consultas, 30 de 30 casos del optimizador y latencia p95 de 65 ms. Proyecto en equipo de la Maestría en IA; hice la mayor parte.',
        region: 'Corteza frontal · planificación' },
    },
  },
  {
    // Repo privado hasta limpiar el historial (plan-portfolio-ia.md, punto 5): sin enlace por ahora.
    id: 'informessi', nodo: 'H_LR',
    tech: ['Claude agent', 'LLM-as-judge evals', 'RAG', 'GitHub Actions'],
    textos: {
      en: { temas: 'LLM · Evals · Automation', titulo: 'InforMessi',
        desc: 'Editorial pipeline that writes and publishes a daily Telegram post about the Argentine national football team. An agent with web search drafts it; an eval gate (10 programmatic checks plus an LLM judge) blocks publishing when it fails, an anti-repetition RAG keeps it fresh, and Groq is the fallback model.',
        region: "Wernicke's area · reading the news" },
      es: { temas: 'LLM · Evals · Automatización', titulo: 'InforMessi',
        desc: 'Pipeline editorial que escribe y publica un post diario en Telegram sobre la Selección Argentina. Lo redacta un agente con búsqueda web; un gate de evaluación (10 chequeos programáticos y un LLM como juez) bloquea la publicación si falla, un RAG anti-repetición evita repetir temas y Groq queda como modelo de respaldo.',
        region: 'Área de Wernicke · leer las noticias' },
    },
  },
  {
    // Repo privado (SMESCH1/mi-amigo-el-fit): sin enlace al código. Fuente: su README y PROXIMOS-PASOS.md.
    // La app solo se usa por Tailscale: acá no van nombres de máquinas, rutas ni detalles de la operación.
    id: 'fit', nodo: 'B2',
    tech: ['Next.js 16 / PWA', 'SQLite / FTS5', 'Claude', 'Docker / Tailscale'],
    cifra: { valor: 1225, decimales: 0 },
    textos: {
      en: { temas: 'Full-stack · LLM · Nutrition', titulo: 'Mi amigo el fit',
        desc: 'Meal, water and weight tracker for the iPhone: type "2 empanadas and a coke" and Claude logs it. It matches each food against the ARGENFOODS and USDA tables and reads nutrition labels from a photo. Runs on my homelab.',
        region: 'Hypothalamus · hunger and energy balance', cifra: 'tests' },
      es: { temas: 'Full-stack · LLM · Nutrición', titulo: 'Mi amigo el fit',
        desc: 'Tracker de comidas, agua y peso para el iPhone: escribís "2 empanadas y una coca" y Claude lo carga. Busca cada alimento en las tablas ARGENFOODS y USDA y lee etiquetas nutricionales desde una foto. Corre en mi homelab.',
        region: 'Hipotálamo · hambre y balance energético', cifra: 'tests' },
    },
  },
  {
    // Tesis de la MIA, en curso y sin publicar: repo privado. Fuente: docs/ESTADO_ACTUAL.md (21/12/2026).
    // No se afirman resultados: el holdout no se abrió y en train los enfoques dan cerca del azar.
    id: 'asd', nodo: 'H_CC',
    tech: ['nilearn', 'scikit-learn', 'fMRIPrep / AAL3', 'ABIDE I + II'],
    textos: {
      en: { temas: 'Neuroscience · ML · Research (MSc thesis)', titulo: 'Language network in autism',
        desc: 'My MSc in AI thesis, with a cognitive neuroscience lab: functional connectivity of the language network in autism, from rs-fMRI (ABIDE I and II). Matched pairs within each site, motion control (QC-FC), a sealed holdout and every configuration chosen on training data only. In progress.',
        region: 'Whole-brain connectivity' },
      es: { temas: 'Neurociencias · ML · Investigación (tesis)', titulo: 'Red del lenguaje en autismo',
        desc: 'Mi tesis de la Maestría en IA, junto a un laboratorio de neurociencia cognitiva: conectividad funcional de la red del lenguaje en el autismo, con rs-fMRI (ABIDE I y II). Pares emparejados dentro de cada sitio, control del movimiento (QC-FC), un holdout sellado y cada configuración elegida solo con datos de entrenamiento. En curso.',
        region: 'Conectividad de todo el cerebro' },
    },
  },
  {
    id: 'dann', nodo: 'R2', codigo: 'https://github.com/SMESCH1/abide-dann-cv',
    tech: ['PyTorch', 'CNN', 'DANN', 'fMRI'],
    textos: {
      en: { temas: 'Deep learning · Medical imaging · CV', titulo: 'ABIDE DANN: Computer Vision',
        desc: 'ASD vs. control classification from rs-fMRI treated as a computer-vision problem. CNNs with adversarial domain generalization (DANN) align features across acquisition sites. MSc in AI project.',
        region: 'Occipital lobe · vision' },
      es: { temas: 'Deep learning · Imágenes médicas · CV', titulo: 'ABIDE DANN: visión por computadora',
        desc: 'Clasificación TEA/control desde rs-fMRI planteada como un problema de visión por computadora. CNNs con generalización de dominio adversarial (DANN) alinean las features entre sitios de adquisición. Proyecto de la Maestría en IA.',
        region: 'Lóbulo occipital · visión' },
    },
  },
  {
    id: 'onto', nodo: 'H_LL', codigo: 'https://github.com/SMESCH1/ontogenia-artificial',
    tech: ['Pythia', 'Transformers', 'Python', 'Data science'],
    textos: {
      en: { temas: 'NLP · Cognitive science · Research', titulo: 'Ontogenia Artificial',
        desc: 'Longitudinal study of syntactic emergence in Pythia and its alignment with human language acquisition. NLP research project investigating U-shaped learning curves.',
        region: "Broca's area · syntax" },
      es: { temas: 'NLP · Ciencia cognitiva · Investigación', titulo: 'Ontogenia Artificial',
        desc: 'Estudio longitudinal de la emergencia sintáctica en Pythia y su alineación con la adquisición del lenguaje humano. Proyecto de investigación en NLP sobre curvas de aprendizaje en U.',
        region: 'Área de Broca · sintaxis' },
    },
  },
  {
    id: 'medallion', nodo: 'B3', codigo: 'https://github.com/SMESCH1/medallion-pipeline-airflow-dbt',
    tech: ['Airflow', 'dbt', 'DuckDB', 'pandas'],
    cifra: { valor: 29, decimales: 0 },
    textos: {
      en: { temas: 'Data engineering · dbt · Airflow', titulo: 'Medallion Pipeline: Airflow + dbt',
        desc: 'End-to-end Bronze → Silver → Gold pipeline. dbt over DuckDB for modeling, Airflow for orchestration.',
        region: 'Temporal lobe · memory', cifra: 'automated data quality tests' },
      es: { temas: 'Data engineering · dbt · Airflow', titulo: 'Pipeline medallion: Airflow + dbt',
        desc: 'Pipeline de punta a punta Bronze → Silver → Gold. dbt sobre DuckDB para el modelado, Airflow para la orquestación.',
        region: 'Lóbulo temporal · memoria', cifra: 'tests de calidad de datos' },
    },
  },
];
