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

/** Avisa cuando cambia el tema (la clase .dark del <html>), para que los lienzos cambien de paleta. */
export function subscribeTheme(fn: (dark: boolean) => void): () => void {
  const root = document.documentElement;
  const obs = new MutationObserver(() => fn(root.classList.contains("dark")));
  obs.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
