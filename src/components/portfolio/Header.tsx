import { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";
import { SECTIONS } from "./content";
import { readPaused, setPaused, subscribePaused } from "./flores/motion";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground/40"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
      </svg>
    </button>
  );
}

/** Pausa o reanuda la animación de las flores (Hero y Sobre mí). Va junto al botón de tema. */
export function MotionToggle() {
  const [paused, setP] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    setP(readPaused());
    return subscribePaused(setP);
  }, []);
  const toggle = () => {
    const next = !paused;
    setPaused(next);
    setMsg(next ? "Animación de las flores en pausa." : "Animación de las flores reanudada.");
  };
  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={paused}
        aria-label={paused ? "Reanudar la animación de las flores" : "Pausar la animación de las flores"}
        title={paused ? "Reanudar flores" : "Pausar flores"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground/40 aria-pressed:bg-foreground/5"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          {paused ? (
            <path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" />
          ) : (
            <>
              <rect x="7" y="5.5" width="3" height="13" rx="1" fill="currentColor" />
              <rect x="14" y="5.5" width="3" height="13" rx="1" fill="currentColor" />
            </>
          )}
        </svg>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {msg}
      </span>
    </>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  // el nombre ya es el titular del Hero: en la cabecera solo aparece al dejar el Hero atrás
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("inicio");
    if (!hero) return;
    let raf = 0;
    const check = () => { raf = 0; setPastHero(hero.getBoundingClientRect().bottom <= 64); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10">
        <a href="#inicio" className="flex items-center gap-3" aria-label="Alicia Pérez · Inicio">
          <BrandMark className="h-8 w-8 shrink-0" />
          <span
            aria-hidden="true"
            className={`font-display text-xl transition-[opacity,transform] duration-500 motion-reduce:transition-none ${
              pastHero ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1.5 opacity-0"
            }`}
          >
            Alicia Pérez
          </span>
        </a>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {SECTIONS.slice(1).map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  <span className="mr-1.5 text-[0.65rem] tabular-nums opacity-60">{String(i + 1).padStart(2, "0")}</span>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <MotionToggle />
          <button
            type="button"
            className="eyebrow md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Cerrar" : "Menú"}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-movil" aria-label="Móvil" className="border-t border-border bg-background md:hidden">
          <ul className="px-6 py-4">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-border py-3 font-display text-2xl last:border-0">
                  <span className="w-5 font-sans text-xs tabular-nums text-muted-foreground">{i > 0 ? String(i).padStart(2, "0") : ""}</span>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
