import { useEffect, useRef, useState } from "react";
import { Flower, Lirio } from "./flores/engine";
import { Micelio } from "./flores/micelio";
import { stableVH, subscribePaused, subscribeTheme } from "./flores/motion";
import { subscribeContact } from "./flores/contacto";
import { INTERESTS, TOTAL } from "./content";

const pad = (n: number) => String(n).padStart(2, "0");

/** Crea un motor de dibujo cuando el navegador ya ha pintado la página y está libre (requestIdleCallback,
    como mucho 1 s de espera; en Safari, que no lo tiene, 200 ms). Así el nombre del Hero se pinta antes de
    que la flor, el micelio o el lirio construyan sus formas. Con `near`, además espera a que ese elemento esté
    a menos de una pantalla de distancia. Devuelve la limpieza para el useEffect. */
function cuandoLibre(crear: () => () => void, near?: Element): () => void {
  let limpiar: (() => void) | null = null, idle = 0, io: IntersectionObserver | null = null, vivo = true;
  const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
  const cic = window.cancelIdleCallback ?? window.clearTimeout;
  const lanzar = () => { idle = ric(() => { if (vivo) limpiar = crear(); }, { timeout: 1000 }); };
  if (near) {
    io = new IntersectionObserver((es) => { if (es[0]!.isIntersecting) { io!.disconnect(); io = null; lanzar(); } }, { rootMargin: "100% 0px" });
    io.observe(near);
  } else lanzar();
  return () => { vivo = false; io?.disconnect(); cic(idle); limpiar?.(); };
}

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
    return cuandoLibre(() => {
      const fx = new Flower(hero, back, front, anchor, idxRef.current ? [text, idxRef.current] : [text]);   // el viento y el tallo esquivan botones y áreas
      fx.phraseAt = idxRef.current;
      fxRef.current = fx;
      // enciende la flor unos fotogramas después: el tallo se ajusta en sus primeros dibujos y así no se ve ese desplazamiento
      let frames = 0, raf = requestAnimationFrame(function tick() { raf = ++frames < 6 ? requestAnimationFrame(tick) : 0; if (!raf) hero.classList.add("is-live"); });
      const offPaused = subscribePaused((p) => fx.setPaused(p));
      const offTheme = subscribeTheme((d) => fx.setDark(d));
      return () => {
        offPaused();
        offTheme();
        cancelAnimationFrame(raf);
        fx.destroy();
        fxRef.current = null;
        hero.classList.remove("is-live");
      };
    });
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
        {/* el puesto, legible en los primeros segundos (lo que busca quien selecciona) */}
        <p className="fv-role">Desarrolladora frontend junior · Sevilla</p>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#proyectos"
            className="fv-pill fv-pill-cta inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-medium"
          >
            Explorar proyectos <span aria-hidden="true">→</span>
          </a>
          <a
            href="#contacto"
            className="fv-pill inline-flex items-center rounded-full px-6 py-3 text-sm font-medium"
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
          {/* Retrato: una sola foto con su fondo blanco original. El fondo de la tarjeta empieza en ese mismo
              blanco y se va tiñendo de iridiscencia hasta el tono iris, así la foto se funde sin capas extra.
              Marco: doble filete de lámina. */}
          <figure className="fv-portrait fv-reveal fv-from-left">
            <img className="fv-ph" src={`${import.meta.env.BASE_URL}retrato/alicia-939.webp`} srcSet={`${import.meta.env.BASE_URL}retrato/alicia-480.webp 480w, ${import.meta.env.BASE_URL}retrato/alicia-939.webp 939w`} sizes="(max-width: 767px) 75vw, 460px" alt="Retrato de Alicia Pérez" width={939} height={1214} decoding="async" />
          </figure>
          <div className="fv-reveal fv-from-right">
            <h2 id="about-title" className="fv-about-title">¡Hola!</h2>
            <p className="fv-lede">Soy Alicia, desarrolladora frontend junior con base full stack, en Sevilla.</p>
            <p className="fv-par">
              Lo que me atrae es <span className="fv-k">lo visual</span>: el diseño y crear algo desde cero, desde la
              primera idea hasta que funciona. He terminado el bootcamp de Desarrollo Web Full Stack con IA de The Bridge,
              ahora estoy estudiando un curso de Big Data con EXES, y en la tecnología encontré un espacio donde <span className="fv-k">conectar la lógica con la creatividad</span>.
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
   Contacto — el lirio de los valles. Empieza en brote y se abre con el scroll:
   - "tall" (escritorio y tablet): campanas junto al texto, raíz y setas junto al botón de enviar;
     la apertura termina cuando el botón (endSelector) llega al 85 % de la pantalla.
   - "arch" (móvil): junto al título; termina de abrirse mientras sigue a la vista.
   Mientras se escribe en el formulario se mece un poco; las setas sueltan esporas al enviar.
   ------------------------------------------------------------------ */
export function ContactLily({ shape = "arch", endSelector, setas = true }: { shape?: "arch" | "tall"; endSelector?: string; setas?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const cv = cvRef.current;
    const anchor = anchorRef.current;
    if (!box || !cv || !anchor) return;
    // se crea al acercarse a Contacto (una pantalla antes), con el navegador libre
    return cuandoLibre(() => {
      const lirio = new Lirio(box, cv, anchor, box, shape, { progress: true, setas });
      const offPaused = subscribePaused((p) => lirio.setPaused(p));
      const offTheme = subscribeTheme((d) => lirio.setDark(d));
      const offContact = subscribeContact((s) => (s === "typing" ? lirio.nudge() : lirio.release(s === "sent" ? "full" : "puff")));

      // progreso de la apertura: posiciones medidas al cambiar el tamaño; con el scroll solo se lee scrollY
      let start = 0, end = 1, active = false;
      const update = () => lirio.setProgress((scrollY - start) / (end - start));
      const measure = () => {
        const sy = scrollY, vh = stableVH(), r = anchor.getBoundingClientRect();
        start = r.top + sy + r.height * (shape === "tall" ? 0.08 : 0.15) - vh * 0.85;
        const endEl = endSelector ? document.querySelector(endSelector) : null;
        end = endEl ? endEl.getBoundingClientRect().top + sy - vh * 0.85 : r.bottom + sy - vh * 0.45;
        if (end < start + 80) end = start + 80;
        update();
      };
      const onScroll = () => { if (active) update(); };
      const io = new IntersectionObserver((es) => { active = es[0]!.isIntersecting; if (active) update(); });
      io.observe(box);
      const ro = new ResizeObserver(measure);
      ro.observe(document.body);
      addEventListener("scroll", onScroll, { passive: true });
      measure();
      return () => {
        offPaused();
        offTheme();
        offContact();
        io.disconnect();
        ro.disconnect();
        removeEventListener("scroll", onScroll);
        lirio.destroy();
      };
    }, box);
  }, [shape, endSelector, setas]);

  return (
    <div ref={boxRef} className="fv-lily" aria-hidden="true">
      <canvas ref={cvRef} className="fv-lcv" />
      <div ref={anchorRef} className="fv-lily-anchor" />
    </div>
  );
}

/** Móvil: las setas solas junto al botón de enviar (el lirio queda arriba, junto al título). */
export function ContactSetas() {
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const cv = cvRef.current;
    const anchor = anchorRef.current;
    if (!box || !cv || !anchor) return;
    return cuandoLibre(() => {
      const setas = new Lirio(box, cv, anchor, null, "setas");
      const offPaused = subscribePaused((p) => setas.setPaused(p));
      const offTheme = subscribeTheme((d) => setas.setDark(d));
      const offContact = subscribeContact((s) => (s === "typing" ? setas.nudge() : setas.release(s === "sent" ? "full" : "puff")));
      return () => {
        offPaused();
        offTheme();
        offContact();
        setas.destroy();
      };
    }, box);
  }, []);

  return (
    <div ref={boxRef} className="fv-setas" aria-hidden="true">
      <canvas ref={cvRef} className="fv-lcv" />
      <div ref={anchorRef} className="fv-setas-anchor" />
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
    return cuandoLibre(() => {
      const myc = new Micelio(cv);
      const offPaused = subscribePaused((p) => myc.setPaused(p));
      const offTheme = subscribeTheme((d) => myc.setDark(d));
      return () => {
        offPaused();
        offTheme();
        myc.destroy();
      };
    });
  }, []);

  return <canvas ref={cvRef} className="myc-cv" aria-hidden="true" />;
}
