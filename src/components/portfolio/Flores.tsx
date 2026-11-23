import { useEffect, useRef, useState } from "react";
import { Flower, Lirio } from "./flores/engine";
import { Micelio } from "./flores/micelio";
import { subscribePaused, subscribeTheme } from "./flores/motion";
import { TOTAL } from "./content";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------
   01 · Inicio — nombre como titular, flor viva entrelazada con «Pérez»,
   viento de letras y hojas con la frase «everything is possible».
   ------------------------------------------------------------------ */
export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const idxRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<Flower | null>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const hero = heroRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    const anchor = anchorRef.current;
    const text = textRef.current;
    if (!hero || !back || !front || !anchor || !text) return;
    const fx = new Flower(hero, back, front, anchor, [text]);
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
      <div ref={textRef} className="fv-htext">
        <div ref={idxRef} className="fv-idx">
          <p className="eyebrow tabular-nums">
            {pad(1)} / {pad(TOTAL)}
          </p>
          <i aria-hidden="true" />
          <p className="eyebrow text-muted-foreground">Desarrollo web · Creatividad digital</p>
        </div>
        <p className="fv-claim">
          Ideas que encuentran su <em>forma</em> en la web.
        </p>
        <p className="mt-6 max-w-[30rem] text-[1.0625rem] leading-relaxed">
          Me gusta explorar nuevas posibilidades y transformarlas en experiencias digitales. Combino desarrollo web y
          creatividad para construir proyectos con intención y personalidad.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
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
        <p className="mt-8 inline-flex items-center gap-3 text-sm text-muted-foreground">
          <span className="h-[7px] w-[7px] rounded-full bg-polen" aria-hidden="true" />
          Abierta a nuevas oportunidades profesionales
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   02 · Sobre mí — cada bloque de texto entra desde un lado de la pantalla
   (izquierda, derecha, izquierda…) al aparecer al hacer scroll.
   ------------------------------------------------------------------ */
export function About() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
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
      { threshold: 0.25, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      sec.classList.remove("fv-anim");
    };
  }, []);

  return (
    <section id="sobre-mi" ref={secRef} aria-labelledby="about-title" className="fv-about scroll-mt-16">
      <div className="fv-wrap">
        <div className="fv-idx">
          <p className="eyebrow tabular-nums">
            {pad(2)} / {pad(TOTAL)}
          </p>
          <i aria-hidden="true" />
          <p className="eyebrow text-muted-foreground">Sobre mí</p>
        </div>
        <h2 id="about-title" className="fv-about-title">
          No todo empieza con una línea de código.
        </h2>
        <p className="fv-lede fv-reveal fv-from-left">Me interesa descubrir todo lo que puede surgir de una idea.</p>
        <p className="fv-par fv-reveal fv-from-right">
          Mi camino hacia el desarrollo web nace de la <span className="fv-k">curiosidad</span> por crear, experimentar y
          entender cómo funcionan las cosas. Encontré en la tecnología un espacio donde{" "}
          <span className="fv-k">conectar la lógica con la creatividad</span> y convertir conceptos en experiencias que se
          pueden explorar.
        </p>
        <p className="fv-par fv-reveal fv-from-left">
          Disfruto aprendiendo a través de los proyectos: investigar, probar diferentes enfoques, enfrentarme a problemas y
          descubrir nuevas formas de resolverlos. Cada proyecto representa una oportunidad para ampliar lo que sé y llevar
          un poco más lejos lo que soy capaz de construir.
        </p>
        <p className="fv-par fv-reveal fv-from-right">
          También me interesa todo lo que rodea al desarrollo: el diseño, la narrativa, los detalles y la manera en que una
          experiencia puede transmitir algo. Me gusta pensar que la tecnología no tiene por qué estar separada de la{" "}
          <span className="fv-k">imaginación</span>.
        </p>
        <p className="fv-close fv-reveal fv-from-left">
          La curiosidad es el punto de partida; <span className="fv-k">crear, el camino</span>.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   06 · Contacto — el lirio de los valles en arco sobre la firma «Alicia Pérez»:
   nace a la derecha del nombre y se curva por encima, con las campanitas colgando.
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
