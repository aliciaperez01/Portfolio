export const SECTIONS = [
  { id: "inicio", label: "Inicio" },
  { id: "sobre-mi", label: "Sobre mí" },
  { id: "proyectos", label: "Proyectos" },
  { id: "habilidades", label: "Habilidades" },
  { id: "trayectoria", label: "Trayectoria" },
  { id: "contacto", label: "Contacto" },
] as const;

export const TOTAL = SECTIONS.length;

export type Project = {
  name: string;
  kind: string;
  status: "terminado" | "en-desarrollo";
  summary?: string;
  tags?: string[];
  pending?: boolean;
};

export const PROJECTS: Project[] = [
  {
    name: "FrameWave",
    kind: "Frontend · Explorador cinematográfico",
    status: "terminado",
    summary:
      "Explorador cinematográfico construido sobre la API de TMDB, con visualización de información y mapas, e identidad visual editorial y cinematográfica.",
    tags: ["JavaScript", "async/await", "API TMDB", "Leaflet", "Chart.js"],
  },
  { name: "Overlook", kind: "Proyecto final de curso", status: "terminado", pending: true },
  { name: "Loopstock", kind: "Gestión de stock · Bases de datos", status: "terminado", pending: true },
];

export const CREATIVE_PROJECT = {
  name: "ALTERN//LIFE",
  kind: "Proyecto creativo y narrativo",
  areas: ["Videojuegos", "Narrativa interactiva", "Creación de mundos", "Dirección visual"],
};

/** Rellenar cuando se confirmen. Vacíos = se muestra "por completar". */
export const SKILL_GROUPS: { title: string; items: string[] }[] = [
  { title: "Lenguajes", items: [] },
  { title: "Frontend", items: [] },
  { title: "Datos y backend", items: [] },
  { title: "Herramientas", items: [] },
];

export const CONTACT_LINKS: { label: string; href?: string; value?: string }[] = [
  { label: "Correo electrónico" },
  { label: "GitHub" },
  { label: "LinkedIn" },
];
