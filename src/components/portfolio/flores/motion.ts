/* Estado compartido de la animación de las flores: un solo botón (en la navegación)
   pausa o reanuda la flor del Hero y el lirio de «Sobre mí».
   La elección se guarda en el navegador; sin elección guardada, se respeta prefers-reduced-motion. */

const KEY = "flor-movimiento";
type Listener = (paused: boolean) => void;
const listeners = new Set<Listener>();

export function readPaused(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) return saved === "pausa";
  } catch {
    /* almacenamiento no disponible */
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setPaused(paused: boolean): void {
  try {
    window.localStorage.setItem(KEY, paused ? "pausa" : "movimiento");
  } catch {
    /* almacenamiento no disponible */
  }
  listeners.forEach((fn) => fn(paused));
}

export function subscribePaused(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/* En móvil, la barra de Safari (y de otros navegadores) aparece y desaparece al hacer scroll: cambia el alto de
   la ventana y lanza «resize». Si los lienzos y las medidas se rehicieran con cada uno, la flor cambiaría de tamaño,
   el micelio volvería a crecer y la página daría saltos. En pantallas táctiles solo cuenta el cambio de ancho
   (girar el móvil); en escritorio, cualquier cambio. */
const touch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
let vhW = -1, vhH = 0;

/** Alto de la ventana que no cambia con la barra del navegador en móvil (sí al girar el móvil). */
export function stableVH(): number {
  if (typeof window === "undefined") return 800;
  if (!touch() || window.innerWidth !== vhW || !vhH) { vhW = window.innerWidth; vhH = window.innerHeight; }
  return vhH;
}

/** Envuelve un manejador de «resize» para que en móvil solo actúe al cambiar el ancho.
    Los «resize» lanzados por el propio código (dispatchEvent) siempre pasan. */
export function widthOnly(fn: () => void): (e?: Event) => void {
  let w = typeof window !== "undefined" ? window.innerWidth : 0;
  return (e?: Event) => {
    if (e && e.isTrusted && touch() && window.innerWidth === w) return;
    w = window.innerWidth;
    fn();
  };
}

/** Avisa cuando cambia el tema (la clase .dark del <html>), para que los lienzos cambien de paleta. */
export function subscribeTheme(fn: (dark: boolean) => void): () => void {
  const root = document.documentElement;
  const obs = new MutationObserver(() => fn(root.classList.contains("dark")));
  obs.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
