import { useEffect, useRef, useState } from "react";
import { BrandMark } from "./BrandMark";
import { ORDER_MOBILE, SECTIONS } from "./content";
import { useMobileLayout } from "./useMobileLayout";
import { readPaused, setPaused, subscribePaused } from "./flores/motion";
import { initPillGlow } from "./pillGlow";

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
      className="group inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground/40"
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
        className="inline-flex h-11 w-11 md:h-9 md:w-9 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground/40 aria-pressed:bg-foreground/5"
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

/* Índice de progreso en móvil: una rama que crece de izquierda a derecha con el scroll (propuesta A).
   En cada sección brota una hoja (alternando arriba y abajo), en la punta avanza un capullo y al llegar al
   final el capullo se abre en flor. Mismo tono que el tallo, sin colores sueltos. SVG pequeño que solo se
   revela con el scroll (sin animación propia). */
const RAMA_Y = 7;
function Rama({ p, w, fr }: { p: number; w: number; fr: number[] }) {
  if (!w) return null;
  // tallo ondulado y estable: medias ondas de 40 px con altura alterna
  let d = `M0 ${RAMA_Y}`;
  for (let x = 0, k = 0; x < w; x += 40, k++) d += ` Q${x + 20} ${RAMA_Y + (k % 2 ? 2 : -2)} ${Math.min(w, x + 40)} ${RAMA_Y}`;
  const tip = Math.max(4, p * w), done = p > 0.985;   // al final del todo (el scroll no siempre llega a 1 exacto)
  return (
    <svg className="fv-rama" width={w} height={16} viewBox={`0 0 ${w} 16`}>
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {fr.map((f, i) => {
        if (p < f) return null;
        const x = f * w, up = i % 2 === 0;
        return (
          <g key={i} className="fv-brote">
            <ellipse className="fv-hoja" cx={x + 4} cy={RAMA_Y + (up ? -4 : 4)} rx={6} ry={2.4} transform={`rotate(${up ? -30 : 30} ${x + 4} ${RAMA_Y + (up ? -4 : 4)})`} />
          </g>
        );
      })}
      {/* el capullo se desplaza con transform (con transición), al mismo paso que el tallo */}
      {!done && p > 0.01 && <ellipse className="fv-capullo" cx={0} cy={RAMA_Y} rx={3.2} ry={2.2} style={{ transform: `translateX(${tip}px)` }} />}
      {done && (
        <g className="fv-flor" transform={`translate(${w - 10} ${RAMA_Y})`}>
          <g className="fv-brote">
          {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={0} cy={-3.6} rx={1.9} ry={3.6} transform={`rotate(${a})`} />)}
          <circle r={1.8} />
          </g>
        </g>
      )}
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  // la cabecera está siempre montada: desde aquí se activa el brillo que sigue al puntero en las píldoras de cristal
  useEffect(() => initPillGlow(), []);
  const navRef = useRef<HTMLElement>(null);
  // cerrar: con Escape o tocando fuera el foco vuelve al botón «Menú»; al elegir un enlace, sigue al ancla
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btnRef.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    navRef.current?.querySelector("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);
  // el nombre ya es el titular del Hero: en la cabecera solo aparece al dejar el Hero atrás
  const [pastHero, setPastHero] = useState(false);
  // móvil: índice de progreso (línea fina como el micelio) con la sección en la que estás
  const mobile = useMobileLayout();
  const [prog, setProg] = useState({ p: 0, n: 0, label: "", w: 0, fr: [] as number[] });
  useEffect(() => {
    const hero = document.getElementById("inicio");
    if (!hero) return;
    let raf = 0;
    const check = () => {
      raf = 0; setPastHero(hero.getBoundingClientRect().bottom <= 64);
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
      let n = 0, label = "";
      const fr: number[] = [];   // dónde empieza cada sección dentro del recorrido (0–1): ahí brota su nodo
      ORDER_MOBILE.forEach((id, i) => {
        const el = document.getElementById(id); if (!el) return;
        const top = el.getBoundingClientRect().top;
        fr.push(max > 0 ? Math.min(0.97, Math.max(0.02, (top + scrollY - 90) / max)) : 0);
        if (top <= 90) { n = i + 1; label = SECTIONS.find((s) => s.id === id)?.label ?? ""; }
      });
      const w = innerWidth;
      setProg((o) => (Math.abs(o.p - p) > 0.004 || o.n !== n || o.w !== w ? { p, n, label, w, fr } : o));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);
  return (
    <>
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
            ref={btnRef}
            type="button"
            className="eyebrow inline-flex min-h-11 items-center px-2 md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => (open ? close(true) : setOpen(true))}
          >
            {open ? "Cerrar" : "Menú"}
          </button>
        </div>
      </div>
      {/* siempre montado en móvil: entra con un fundido y la rama crece desde 0 (antes aparecía de golpe ya rellena) */}
      {mobile && (
        <div className={`fv-progress${prog.n > 0 ? " is-on" : ""}`} aria-hidden="true">
          <Rama p={prog.n > 0 ? prog.p : 0} w={prog.w} fr={prog.n > 0 ? prog.fr : []} />
          <span>
            {String(prog.n).padStart(2, "0")} · {prog.label}
          </span>
        </div>
      )}
    </header>
    {/* Menú móvil «Liquid Glass»: fuera del <header> a propósito (su backdrop-filter haría que el cristal
        solo desenfocara la cabecera). Panel a la derecha; el contenido de la izquierda sigue a la vista. */}
    {open && (
      <div className="fv-glass-wrap md:hidden">
        <button type="button" className="fv-glass-veil" aria-label="Cerrar el menú" tabIndex={-1} onClick={() => close(true)} />
        <nav id="menu-movil" ref={navRef} aria-label="Móvil" className="fv-glass">
          <ul>
            {(mobile ? [SECTIONS[0], ...ORDER_MOBILE.map((id) => SECTIONS.find((s) => s.id === id)!)] : SECTIONS).map((s, i) => {
              const current = mobile && i > 0 && prog.n === i;
              return (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={() => close(false)} aria-current={current ? "location" : undefined}>
                    <span className="fv-glass-n">{i > 0 ? String(i).padStart(2, "0") : ""}</span>
                    {s.label}
                    {current && <i className="fv-glass-dot" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    )}
    </>
  );
}
