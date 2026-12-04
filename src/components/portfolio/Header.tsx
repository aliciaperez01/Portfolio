import { useEffect, useId, useRef, useState } from "react";
import { BrandMark } from "./BrandMark";
import { ORDER_MOBILE, SECTIONS } from "./content";
import { useMobileLayout } from "./useMobileLayout";
import { readPaused, setPaused, subscribePaused } from "./flores/motion";
import { initPillGlow } from "./pillGlow";

/* Margaritas (a partir de la foto de referencia): una rama con dos flores, la grande arriba y la pequeña en un
   brote lateral, hojitas plumosas en la base. Cada flor: dos coronas de pétalos finos y desiguales (la de atrás
   algo más corta y en sombra), en leve perspectiva, y un botón dorado abombado con puntitos. Estilizadas, no
   realistas. Cada flor tiene dos articulaciones (cuello y cabeza) para que, al caer la noche, se cierren y caigan. */
type Fl = { cx: number; cy: number; L: number; w: number; n: number; neck: [number, number]; tilt: number; cls: string };
const FLOWERS: Fl[] = [
  { cx: 16.4, cy: 8.4, L: 6.2, w: 1.0, n: 18, neck: [17.6, 14.6], tilt: -10, cls: "fv-fl-a" },
  { cx: 24.4, cy: 13.2, L: 4.9, w: 0.86, n: 16, neck: [22.8, 17.6], tilt: 12, cls: "fv-fl-b" },
];
const petalPath = (L: number, w: number) => `M0 -0.7 C${w} -0.9 ${w * 1.05} ${-L * 0.82} 0 ${-L} C${-w * 1.05} ${-L * 0.82} ${-w} -0.9 0 -0.7Z`;

function DaisyBranch({ uid }: { uid: string }) {
  return (
    <g className="fv-daisy">
      <defs>
        <linearGradient id={`${uid}-p`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#E9E3CF" />
          <stop offset=".45" stopColor="#FBF8EE" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <radialGradient id={`${uid}-c`} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#F6C65A" />
          <stop offset=".6" stopColor="#E3A333" />
          <stop offset="1" stopColor="#B97A1E" />
        </radialGradient>
      </defs>
      {/* tallo principal, brote lateral y hojitas plumosas */}
      <path className="fv-daisy-stem" d="M19 24 C19.2 21 18.6 17.4 17.6 14.6" />
      <path className="fv-daisy-stem fv-daisy-branch" d="M18.9 20.6 C20 19.8 21.6 18.8 22.8 17.6" />
      <path className="fv-daisy-leaf" d="M19.2 22.4 c-1-.2-1.9-.8-2.4-1.7 M18.3 21.6 l-.5-.9 M17.6 21.1 l-.7-.4 M19.3 23 c1-.3 1.8-.9 2.2-1.6 M20.4 22.2 l.6-.6" />
      {FLOWERS.map((f) => {
        const [nx, ny] = f.neck;
        return (
          <g key={f.cls} className={`fv-daisy-neck ${f.cls}`} style={{ transformOrigin: `${nx}px ${ny}px` }}>
            <path className="fv-daisy-stem" d={`M${nx} ${ny} C${nx} ${ny - 1} ${f.cx + (nx - f.cx) * 0.3} ${f.cy + 2.2} ${f.cx} ${f.cy + 1.4}`} />
            <g className="fv-daisy-head" style={{ transformOrigin: `${f.cx}px ${f.cy + 1.4}px` }}>
              <g transform={`translate(${f.cx} ${f.cy}) rotate(${f.tilt}) scale(1 .88)`}>
                <g className="fv-daisy-petals" style={{ transformOrigin: "0px 0px" }}>
                  {/* corona de atrás: más corta, en sombra */}
                  {Array.from({ length: f.n }, (_, i) => (
                    <path key={`b${i}`} className="fv-petal fv-petal-back" d={petalPath(f.L * (0.84 + ((i * 37) % 9) / 100), f.w)}
                      transform={`rotate(${(360 / f.n) * (i + 0.5)})`} />
                  ))}
                  {/* corona de delante */}
                  {Array.from({ length: f.n }, (_, i) => (
                    <path key={`f${i}`} className="fv-petal" fill={`url(#${uid}-p)`} d={petalPath(f.L * (0.92 + ((i * 53) % 11) / 100), f.w)}
                      transform={`rotate(${(360 / f.n) * i + ((i * 29) % 7) - 3})`} />
                  ))}
                </g>
                <g className="fv-daisy-eye" style={{ transformOrigin: "0px 0px" }}>
                  <circle r={f.L * 0.33} fill={`url(#${uid}-c)`} />
                  {/* redondeado a 3 decimales: el seno del servidor (Node) y el del navegador difieren en el último
                      decimal y React daba error de hidratación (#418) */}
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <circle key={a} className="fv-eye-dot" r=".17" cx={+(Math.cos((a * Math.PI) / 180) * f.L * 0.17).toFixed(3)} cy={+(Math.sin((a * Math.PI) / 180) * f.L * 0.17).toFixed(3)} />
                  ))}
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Cambio de tema fluido: si el navegador lo permite, el tema nuevo se revela en un círculo que nace del
    botón (View Transitions); si no, los colores de la página se funden durante medio segundo. */
function applyTheme(next: boolean, from: HTMLElement | null) {
  const root = document.documentElement;
  const set = () => {
    root.classList.toggle("dark", next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next ? "#141C17" : "#F1EFE2");
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (reduced) return set();
  if (doc.startViewTransition && from) {
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = doc.startViewTransition(set);
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.45, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => {});
    return;
  }
  root.classList.add("fv-theme-anim");
  set();
  setTimeout(() => root.classList.remove("fv-theme-anim"), 650);
}

/* Interruptor de tema: un círculo de cristal iridiscente con una sola escena. Al anochecer, el sol se pone
   (baja y se apaga) y la luna sube desde abajo con sus estrellas; las mismas margaritas se cierran y caen
   dormidas. Al amanecer, todo vuelve en orden inverso: la luna baja, el sol sube y las flores se levantan y se abren. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const uid = "mg" + useId().replace(/[^a-zA-Z0-9]/g, "");   // ids únicos para los degradados de cada interruptor
  const toggle = () => {
    const next = !dark;
    setDark(next);
    applyTheme(next, btnRef.current);
  };
  return (
    <button
      ref={btnRef}
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
      aria-label="Tema oscuro"
      title={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      className="fv-pill fv-ibtn fv-theme"
    >
      <svg viewBox="0 0 30 24" className="fv-theme-scene" aria-hidden="true">
        <g className="fv-sun">
          <circle cx="4.6" cy="5" r="1.9" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="4.6" y1="2" x2="4.6" y2="1.1" transform={`rotate(${a} 4.6 5)`} />
          ))}
        </g>
        <g className="fv-moon">
          <path d="M5.6 1.8 A3.2 3.2 0 0 0 5.6 8.2 A4.2 4.2 0 0 1 5.6 1.8 Z" />
          <path className="fv-star" d="M9 1.2l.3.8.8.3-.8.3-.3.8-.3-.8-.8-.3.8-.3Z" />
          <circle className="fv-star" cx="2" cy="11" r=".45" />
          <circle className="fv-star" cx="8.4" cy="8.6" r=".35" />
        </g>
        <DaisyBranch uid={uid} />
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
        className="fv-pill fv-ibtn fv-motion"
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
        <a href="#inicio" className="flex items-center gap-2 md:gap-3" aria-label="Alicia Pérez · Inicio">
          <BrandMark className="h-8 w-8 shrink-0" />
          <span
            aria-hidden="true"
            className={`whitespace-nowrap font-display text-lg md:text-xl transition-[opacity,transform] duration-500 motion-reduce:transition-none ${
              pastHero ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1.5 opacity-0"
            }`}
          >
            Alicia Pérez
          </span>
        </a>
        <nav aria-label="Principal" className="hidden md:mx-4 md:block lg:mx-0">
          <ul className="flex items-center gap-4 lg:gap-7">
            {SECTIONS.slice(1).map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground">
                  <span className="mr-1.5 text-[0.65rem] tabular-nums opacity-60">{String(i + 1).padStart(2, "0")}</span>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          <MotionToggle />
          <button
            ref={btnRef}
            type="button"
            className="eyebrow fv-menu-btn inline-flex min-h-11 min-w-11 items-center justify-center px-2 md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar el menú" : undefined}
            onClick={() => (open ? close(true) : setOpen(true))}
          >
            {/* abierto: una flecha hacia la derecha (el panel se recoge hacia ese borde) en lugar de «Cerrar»,
                que era más largo y partía el nombre en dos líneas */}
            {open ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              "Menú"
            )}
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
