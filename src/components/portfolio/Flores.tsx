import { useEffect, useRef, useState } from "react";
import { Flower, Lirio } from "./flores/engine";
import { Micelio } from "./flores/micelio";
import { subscribePaused, subscribeTheme } from "./flores/motion";
import { INTERESTS, TOTAL } from "./content";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------
   Inicio — nombre centrado con la flor viva detrás (los pistilos pasan por delante),
   viento de letras y hojas con la frase «everything is possible».
   ------------------------------------------------------------------ */
export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const idxRef = useRef<HTMLOListElement>(null);
  const fxRef = useRef<Flower | null>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const hero = heroRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    const anchor = anchorRef.current;
    const text = textRef.current;
    if (!hero || !back || !front || !anchor || !text) return;
    const fx = new Flower(hero, back, front, anchor, idxRef.current ? [text, idxRef.current] : [text]);   // el viento y el tallo esquivan botones y áreas
    fx.phraseAt = idxRef.current;
    fxRef.current = fx;
    const offPaused = subscribePaused((p) => fx.setPaused(p));
    const offTheme = subscribeTheme((d) => fx.setDark(d));
    return () => {
      offPaused();
      offTheme();
      fx.destroy();
      fxRef.current = null;
    };
  }, []);

  const hover = (h: boolean) => () => fxRef.current?.setHover(h);
  const toggle = () => {
    const fx = fxRef.current;
    setOpen(fx ? fx.toggleOpen() : !open);
  };

  return (
    <section id="inicio" ref={heroRef} aria-labelledby="hero-title" className="fv-hero scroll-mt-16">
      <canvas ref={backRef} className="fv-cv fv-back" aria-hidden="true" />
      <canvas ref={frontRef} className="fv-cv fv-front" aria-hidden="true" />
      <h1 id="hero-title" className="fv-name">
        <span>Alicia</span>
        <span>Pérez</span>
      </h1>
      <div ref={anchorRef} className="fv-anchor" aria-hidden="true" />
      <button
        type="button"
        className="fv-flower-btn"
        aria-pressed={open}
        aria-label={open ? "Cerrar la flor" : "Abrir la flor"}
        onClick={toggle}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        onFocus={hover(true)}
        onBlur={hover(false)}
      />
      {/* composición editorial: las áreas en una columna numerada arriba a la derecha (cada número con el color
          de un nodo del micelio) y los botones a la izquierda, bajo el nombre */}
      <ol ref={idxRef} className="fv-disc" aria-label="Áreas de trabajo">
        <li>
          <span aria-hidden="true">01</span>Desarrollo web
        </li>
        <li>
          <span aria-hidden="true">02</span>Diseño
        </li>
        <li>
          <span aria-hidden="true">03</span>Creatividad digital
        </li>
      </ol>
      <div ref={textRef} className="fv-htext">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#proyectos"
            className="inline-flex items-center gap-3 rounded-full bg-cta px-6 py-3 text-sm font-medium text-cta-foreground transition-opacity hover:opacity-90"
          >
            Explorar proyectos <span aria-hidden="true">→</span>
          </a>
          <a
            href="#contacto"
            className="inline-flex items-center rounded-full border border-foreground/30 px-6 py-3 text-sm font-medium transition-colors hover:bg-foreground/5"
          >
            Hablemos
          </a>
        </div>
      </div>
    </section>
  );
}

/** Entrada desde los lados al hacer scroll: los .fv-reveal de la sección reciben .is-in. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const sec = ref.current;
    if (!sec || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(sec.querySelectorAll<HTMLElement>(".fv-reveal"));
    sec.classList.add("fv-anim");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      sec.classList.remove("fv-anim");
    };
  }, []);
  return ref;
}

/* ------------------------------------------------------------------
   01 · Hola — retrato (pendiente) a la izquierda, presentación e intereses.
   ------------------------------------------------------------------ */
export function Hello({ n = 1 }: { n?: number; mobile?: boolean }) {
  const secRef = useReveal<HTMLElement>();
  return (
    <section id="sobre-mi" ref={secRef} aria-labelledby="about-title" className="fv-about scroll-mt-16">
      <div className="fv-wrap">
        <div className="fv-idx">
          <p className="eyebrow tabular-nums">
            {pad(n)} / {pad(TOTAL)}
          </p>
          <i aria-hidden="true" />
          <p className="eyebrow text-muted-foreground">Sobre mí</p>
        </div>
        <div className="fv-hello">
          <figure className="fv-portrait fv-reveal fv-from-left" aria-label="Retrato pendiente">
            <span className="eyebrow">Retrato próximamente</span>
          </figure>
          <div className="fv-reveal fv-from-right">
            <h2 id="about-title" className="fv-about-title">¡Hola!</h2>
            <p className="fv-lede">Soy Alicia, desarrolladora web full stack junior en Sevilla.</p>
            <p className="fv-par">
              Lo que me atrae es <span className="fv-k">lo visual</span>: el diseño y crear algo desde cero, desde la
              primera idea hasta que funciona. He terminado el bootcamp de Desarrollo Web Full Stack con IA de The Bridge,
              y en la tecnología encontré un espacio donde <span className="fv-k">conectar la lógica con la creatividad</span>.
            </p>
            <p className="fv-par">
              Mi experiencia escuchando a clientes y resolviendo sus incidencias es la que quiero llevar a cada proyecto:
              unir lo que necesitan las personas que lo usan con el <span className="fv-k">diseño</span> que lo hace claro y
              la <span className="fv-k">lógica</span> que lo hace funcionar.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <span className="eyebrow text-muted-foreground">Intereses</span>
              {INTERESTS.map((t) => (
                <span key={t} className="rounded-full border border-foreground/40 px-4 py-1.5 text-sm">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Contacto — el lirio de los valles en arco junto al formulario:
   nace a la derecha y se curva hacia el formulario, con las campanitas colgando.
   ------------------------------------------------------------------ */
export function ContactLily() {
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const cv = cvRef.current;
    const anchor = anchorRef.current;
    if (!box || !cv || !anchor) return;
    const lirio = new Lirio(box, cv, anchor, box, "arch");
    const offPaused = subscribePaused((p) => lirio.setPaused(p));
    const offTheme = subscribeTheme((d) => lirio.setDark(d));
    return () => {
      offPaused();
      offTheme();
      lirio.destroy();
    };
  }, []);

  return (
    <div ref={boxRef} className="fv-lily" aria-hidden="true">
      <canvas ref={cvRef} className="fv-lcv" />
      <div ref={anchorRef} className="fv-lily-anchor" />
    </div>
  );
}

/* ------------------------------------------------------------------
   Micelio — la red que conecta las secciones: nace del tallo de la flor
   del Hero, baja por los márgenes cruzando entre secciones y termina en
   la raíz del lirio de Contacto. Lienzo fijo detrás de todo el contenido.
   ------------------------------------------------------------------ */
export function MicelioLayer() {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const myc = new Micelio(cv);
    const offPaused = subscribePaused((p) => myc.setPaused(p));
    const offTheme = subscribeTheme((d) => myc.setDark(d));
    return () => {
      offPaused();
      offTheme();
      myc.destroy();
    };
  }, []);

  return <canvas ref={cvRef} className="myc-cv" aria-hidden="true" />;
}
