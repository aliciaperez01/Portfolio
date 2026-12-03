export const SECTIONS = [
  { id: "inicio", label: "Inicio" },
  { id: "sobre-mi", label: "Sobre mí" },
  { id: "trayectoria", label: "Trayectoria" },
  { id: "proyectos", label: "Proyectos" },
  { id: "contacto", label: "Contacto" },
] as const;

/** Orden de las secciones (sin el Hero). En móvil, Proyectos va primero: es lo que busca quien evalúa. */
export const ORDER_DESKTOP = ["sobre-mi", "trayectoria", "proyectos", "contacto"] as const;
export const ORDER_MOBILE = ["proyectos", "sobre-mi", "trayectoria", "contacto"] as const;
export type SectionId = (typeof ORDER_DESKTOP)[number];

/** El Hero (Inicio) es la introducción, no una sección numerada: Hola es la 01. */
export const TOTAL = SECTIONS.length - 1;

export const INTERESTS = ["Diseño", "Programación", "Ilustración", "Animación", "Sistemas de diseño", "Accesibilidad", "Videojuegos"];

export type Entry = { when: string; title: string; place?: string; text?: string };

/** Sin experiencia en desarrollo web todavía: se cuenta la experiencia en servicios y sistemas que aporta
    al desarrollo. La entrada da el hilo común a las dos experiencias. */
export const EXPERIENCE_INTRO =
  "Conozco los servicios desde dentro: cómo se atienden, qué se puede mejorar y cómo se mide su calidad. Es la mirada que llevo al desarrollo.";

export const EXPERIENCE: Entry[] = [
  {
    when: "2026",
    title: "Departamento de calidad",
    place: "Turbopos",
    // confirmado por Alicia (29-nov)
    text: "Llamadas a clientes para ofrecer el control de calidad, fichas de incidencias para el equipo correspondiente y generación de leads de venta.",
  },
  {
    when: "2025 – 2026",
    title: "Teleoperadora · Atención al cliente",
    place: "Iberia",
    text: "Atención telefónica y backoffice: gestión y resolución de incidencias del servicio.",
  },
];

export const EDUCATION: Entry[] = [
  {
    when: "2026 · En curso",
    title: "Curso de Big Data",
    place: "EXES",
    text: "Tratamiento y análisis de grandes volúmenes de datos.",
  },
  {
    when: "21 sep – 30 nov 2026",
    title: "Desarrollo Web Full Stack con IA",
    place: "The Bridge · Sevilla",
    text: "Front-end, back-end, bases de datos, despliegue e integración de IA. Proyectos en equipo: Loopstock y Overlook.",
  },
];

/** Credenciales de The Bridge (Open Badges v2). Imágenes oficiales en public/insignias (scripts/descargar-insignias.mjs);
    «Verificar» abre la página pública de cada insignia. */
const BADGE_PAGE = "https://campusvirtual.thebridge.tech/badges/badge.php?hash=";
export const CREDENTIALS: { img: string; name: string; short: string; date: string; dateIso: string; verify: string }[] = [
  {
    img: `${import.meta.env.BASE_URL}insignias/credencial-01-ia-calidad-seguridad-160.webp`,
    name: "Desarrollo con IA, Calidad y Seguridad",
    short: "IA, calidad y seguridad",
    date: "19 nov 2026",
    dateIso: "2026-11-19",
    verify: BADGE_PAGE + "95f652a22933ddca36a0c9b824171fafab2eea09",
  },
  {
    img: `${import.meta.env.BASE_URL}insignias/credencial-02-javascript-avanzado-160.webp`,
    name: "JavaScript Avanzado, Asincronía y Visualización",
    short: "JavaScript avanzado",
    date: "15 oct 2026",
    dateIso: "2026-10-15",
    verify: BADGE_PAGE + "6832b7c137b6fb9c17d16d2a8fcf4343906702ac",
  },
  {
    img: `${import.meta.env.BASE_URL}insignias/credencial-03-fundamentos-web-160.webp`,
    name: "Fundamentos Web (HTML, CSS, JavaScript y Git)",
    short: "Fundamentos web",
    date: "15 oct 2026",
    dateIso: "2026-10-15",
    verify: BADGE_PAGE + "11be7fb8c2add08bb1ce9e4568e7b31e40972377",
  },
];

/** Aptitudes del CV. */
export const SKILLS: { title: string; items: string[] }[] = [
  { title: "Front-end", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Tailwind CSS", "Canvas 2D", "Diseño responsive", "Accesibilidad web"] },
  { title: "Back-end", items: ["Node.js", "APIs REST", "Swagger", "Postman"] },
  { title: "Datos", items: ["MongoDB", "Supabase"] },
  { title: "Herramientas e IA", items: ["Git y GitHub", "Vite", "Figma", "Sistemas de diseño", "Modelos de lenguaje", "Agentes de IA"] },
  { title: "Personales", items: ["Atención al cliente", "Resolución de incidencias", "Trabajo en equipo", "Inglés C1", "Francés B1"] },
];

export type Project = {
  name: string;
  kind: string;
  status: "Terminado" | "En desarrollo";
  summary: string;
  /** Tecnologías que usé yo en el proyecto (no las de todo el equipo). */
  tags: string[];
  /** Mi parte, solo con lo que respalda la documentación del proyecto. */
  role?: string;
  href?: string;
  repo?: string;
  /** Captura del proyecto (en public/proyectos); sin ella, la tarjeta muestra «Captura próximamente». */
  shot?: { src: string; alt: string };
  /** Estilo de la tarjeta, tomado del diseño de cada proyecto (colores y tipografía de su web). */
  theme: "framewave" | "portfolio" | "loopstock" | "overlook" | "flow" | "altern";
};

export const PROJECTS: Project[] = [
  {
    name: "FrameWave",
    theme: "framewave",
    kind: "Personal · Explorador cinematográfico",
    status: "Terminado",
    summary:
      "Explorador cinematográfico sobre la API de TMDB, con mapas, gráficas e identidad visual editorial.",
    tags: ["JavaScript", "API TMDB", "Leaflet", "Chart.js"],
    href: "https://aliciaperez01.github.io/FRAMEWAVE",
    repo: "https://github.com/aliciaperez01/FRAMEWAVE",
    shot: { src: `${import.meta.env.BASE_URL}proyectos/framewave-portada-v3-1200.webp`, alt: "FrameWave: portada con el logotipo y el lema «Una selección de lo extraño, lo singular y lo inolvidable»" },
  },
  {
    // el propio portfolio: el proyecto de frontend más completo (segundo, tras FrameWave)
    name: "Este portfolio",
    theme: "portfolio",
    kind: "Personal · Diseño y desarrollo frontend",
    status: "Terminado",
    summary:
      "Portfolio diseñado y programado desde cero: flores, micelio y setas animados en canvas, modo oscuro con transición fluida, interruptor de tema ilustrado, versión móvil propia, formulario con Formspree y páginas legales.",
    role: "Diseño y dirección visual míos; desarrollo en React y TypeScript: animación en canvas con control de rendimiento, cambio de tema con View Transitions, interacciones de cristal líquido, formulario validado y conectado a Formspree, rutas legales y accesibilidad (teclado, lectores de pantalla y movimiento reducido).",
    tags: ["React", "TypeScript", "Tailwind", "Canvas", "Accesibilidad", "Formspree"],
    repo: "https://github.com/aliciaperez01/aliciaperez01.github.io",   // repositorio renombrado para publicar en la raíz de GitHub Pages
    shot: { src: `${import.meta.env.BASE_URL}proyectos/portfolio-portada-1200.webp`, alt: "Este portfolio en modo oscuro: el nombre Alicia Pérez con la flor de marcas detrás y el puesto, desarrolladora frontend junior" },
  },
  {
    name: "Loopstock",
    theme: "loopstock",
    kind: "The Bridge · En pareja",
    status: "Terminado",
    summary:
      "Gestión de inventario para una tienda de equipos DJ y producción musical: API REST con roles y una interfaz sin frameworks.",
    // README del proyecto, «Equipo y reparto de responsabilidades»
    role: "Módulo de productos: modelo y CRUD en la API, control y movimientos de stock, paginación del catálogo, dashboard y su documentación en Swagger.",
    tags: ["Node.js", "Express", "MongoDB", "JavaScript", "Swagger"],
    href: "https://loopstock-school.onrender.com/pages/login.html",
    repo: "https://github.com/aliciaperez01/LOOPSTOCK",
    shot: { src: `${import.meta.env.BASE_URL}proyectos/loopstock-panel-v3-1200.webp`, alt: "Loopstock en modo oscuro: centro de control con productos, unidades en stock, stock bajo, valor del inventario y alertas" },
  },
  {
    name: "Overlook",
    theme: "overlook",
    kind: "Proyecto final · En equipo",
    status: "Terminado",
    summary:
      "Web de una cadena de más de 30 hoteles con dos caras, Mirador para el huésped y Bosque para el equipo, sobre un mismo sistema de diseño.",
    // confirmado por Alicia: directora de diseño (los README no nombran a cada integrante)
    role: "Dirección de diseño: identidad visual y sistema de diseño compartido por las dos caras (tokens y Figma).",
    tags: ["Figma", "Sistema de diseño", "Diseño UI"],
    href: "https://thebridgehotelnetwork.netlify.app/",
    shot: { src: `${import.meta.env.BASE_URL}proyectos/overlook-portada-v3-1200.webp`, alt: "Overlook en modo oscuro: portada «Un mirador sobre la ciudad» con la fachada del hotel y sus ventanas encendidas" },
  },
  {
    // repositorio privado: sin enlace a código ni web todavía
    name: "Flow",
    theme: "flow",
    kind: "Personal · SaaS de servicios técnicos",
    status: "En desarrollo",
    summary:
      "Plataforma para gestionar servicios técnicos de campo: clientes, técnicos, órdenes de trabajo y su historial, con una vista para administración y otra para el técnico.",
    role: "Proyecto propio de principio a fin: especificación, base de datos con seguridad por filas, autenticación por roles, identidad visual con modo oscuro, tests y flujo de trabajo con Issues, ramas, pull requests e integración continua.",
    tags: ["Next.js", "TypeScript", "Supabase", "Tailwind", "Vitest", "Playwright"],
  },
  {
    name: "ALTERN//LIFE",
    theme: "altern",
    kind: "Proyecto creativo · Videojuego narrativo",
    status: "En desarrollo",
    summary: "Historia sobre memoria e identidad: cuatro jóvenes conectados en ALTERN, una dimensión que se desmorona.",
    tags: ["Narrativa", "Pixel art", "Dirección visual"],
  },
];

export const CONTACT_LINKS: { label: string; href?: string; value?: string }[] = [
  { label: "Email", href: "mailto:perezpecialicia@gmail.com", value: "perezpecialicia@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aliciaperezpeci/", value: "linkedin.com/in/aliciaperezpeci" },
  { label: "GitHub", href: "https://github.com/aliciaperez01", value: "github.com/aliciaperez01" },
];
