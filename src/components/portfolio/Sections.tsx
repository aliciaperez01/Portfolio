import { useEffect, useRef, useState, type ReactNode } from "react";
import { readPaused, subscribePaused } from "./flores/motion";
import { ContactForm } from "./ContactForm";
import { Cuerda } from "./Cuerda";
import { FlechaRizo } from "./FlechaRizo";
import { ContactLily, useReveal } from "./Flores";
import { Pending, SectionIndex } from "./SectionHeader";
import { CONTACT_LINKS, EDUCATION, EXPERIENCE, EXPERIENCE_INTRO, PROJECTS, SKILLS, type Entry } from "./content";

const wrap = "mx-auto max-w-7xl px-6 md:px-10";

// Hero y Hola viven en Flores.tsx: llevan los lienzos de las flores.
export { Hello, Hero } from "./Flores";

/** fold: en móvil, acordeón nativo (<details>): se abre con toque, teclado y lector de pantalla sin JavaScript. */
function Col({ title, children, fold = false, open = false }: { title: string; children: ReactNode; fold?: boolean; open?: boolean }) {
  const head = (
    <>
      <span aria-hidden="true">✦</span> {title}
    </>
  );
  if (fold)
    return (
      <details className="fv-col fv-fold" open={open}>
        <summary className="fv-col-title">
          <h3>{head}</h3>
          <i aria-hidden="true" />
        </summary>
        <div className="fv-fold-body">{children}</div>
      </details>
    );
  return (
    <div className="fv-col">
      <h3 className="fv-col-title">{head}</h3>
      {children}
    </div>
  );
}

/** Barra inferior fija en móvil: «Proyectos» y «Hablemos» al alcance del pulgar. Aparece al dejar el Hero
    y se oculta al llegar a Contacto (allí ya están los enlaces). */
export function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("inicio"), contact = document.getElementById("contacto");
    if (!hero || !contact) return;
    let inHero = true, inContact = false;
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.target === hero) inHero = e.isIntersecting;
        else inContact = e.isIntersecting;
      }
      setShow(!inHero && !inContact);
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" });
    io.observe(hero); io.observe(contact);
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Accesos rápidos" className={`fv-mbar${show ? " is-on" : ""}`} aria-hidden={!show} inert={!show}>
      <a href="#proyectos" className="fv-mbar-cta">Proyectos</a>
      <a href="#contacto">Hablemos</a>
    </nav>
  );
}

function Entries({ items }: { items: Entry[] }) {
  return (
    <ol className="space-y-8">
      {items.map((e) => (
        <li key={e.title}>
          {e.when && <p className="eyebrow tabular-nums text-muted-foreground">{e.when}</p>}
          <p className="mt-2 font-display text-xl leading-snug text-link">{e.title}</p>
          {e.place && <p className="mt-1 text-sm font-medium">{e.place}</p>}
          {e.text && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{e.text}</p>}
        </li>
      ))}
    </ol>
  );
}

function ContactList({ big = false }: { big?: boolean }) {
  return (
    <ul className={big ? "border-t border-foreground/20" : "space-y-4"}>
      {CONTACT_LINKS.map((c) => (
        <li
          key={c.label}
          className={big ? "flex flex-wrap items-center justify-between gap-4 border-b border-foreground/20 py-5" : ""}
        >
          <span className={big ? "font-display text-2xl" : "eyebrow block text-muted-foreground"}>{c.label}</span>
          {c.href ? (
            <a
              href={c.href}
              className="text-sm underline underline-offset-4"
              {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {c.value ?? c.href}
            </a>
          ) : (
            <Pending>Enlace próximamente</Pending>
          )}
        </li>
      ))}
    </ul>
  );
}

/* 02 · Trayectoria — experiencia, formación, aptitudes y contacto en tres columnas */
export function Journey({ n = 2, mobile = false }: { n?: number; mobile?: boolean }) {
  return (
    <section id="trayectoria" aria-labelledby="journey-title" className="relative scroll-mt-16 py-24 md:py-32">
      <div className={wrap}>
        <SectionIndex n={n} label="Trayectoria" />
        <h2 id="journey-title" className="sr-only">
          Experiencia, formación y aptitudes
        </h2>
        <div className="fv-cols">
          {/* en móvil, acordeones nativos (Experiencia abierta) y sin el contacto repetido: ya está al final */}
          <Col title="Experiencia" fold={mobile} open>
            <p className="mb-8 font-display text-lg italic leading-snug text-muted-foreground">{EXPERIENCE_INTRO}</p>
            <Entries items={EXPERIENCE} />
          </Col>
          <Col title="Formación" fold={mobile}>
            <Entries items={EDUCATION} />
          </Col>
          <div className="space-y-14">
            <Col title="Aptitudes" fold={mobile}>
              <div className="space-y-5">
                {SKILLS.map((g) => (
                  <div key={g.title}>
                    <p className="eyebrow text-muted-foreground">{g.title}</p>
                    <ul className="mt-2 flex flex-wrap gap-2" aria-label={g.title}>
                      {g.items.map((it) => (
                        <li key={it} className="rounded-full border border-foreground/40 px-3 py-1 text-xs">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Col>
            {!mobile && (
              <Col title="Contacto">
                <ContactList />
              </Col>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* 03 · Proyectos — cada tarjeta emerge desde su lado, alternando izquierda y derecha */
export function Projects({ n = 3, mobile = false }: { n?: number; mobile?: boolean }) {
  const secRef = useReveal<HTMLElement>();
  const carRef = useRef<HTMLOListElement>(null);
  const [idx, setIdx] = useState(0);
  const [openP, setOpenP] = useState<number | null>(null);   // tarjeta desplegada con «Leer más» (una cada vez)
  /* Carrusel móvil: todas las tarjetas comparten una altura base (la de la más alta, medida con todas cerradas),
     pero cada una se despliega sola: las demás no se estiran con ella. */
  useEffect(() => {
    const ol = carRef.current; if (!ol || !mobile) { ol?.style.removeProperty("--card-h"); return; }
    const measure = () => {
      if (openP !== null) return;
      ol.style.removeProperty("--card-h");
      const h = Math.max(...[...ol.children].map((c) => (c as HTMLElement).offsetHeight));
      if (h > 0) ol.style.setProperty("--card-h", `${h}px`);
    };
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [mobile, openP]);
  const step = () => { const el = carRef.current, c = el?.children[0] as HTMLElement | undefined; return c ? c.offsetWidth + 16 : 1; };
  const onCarScroll = () => { const el = carRef.current; if (el) setIdx(Math.min(PROJECTS.length - 1, Math.round(el.scrollLeft / step()))); };
  const go = (d: number) => carRef.current?.scrollTo({ left: (idx + d) * step(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  // la pausa de las flores también detiene el cursor de «En desarrollo»
  useEffect(() => {
    const set = (p: boolean) => document.documentElement.toggleAttribute("data-fv-paused", p);
    set(readPaused());
    return subscribePaused(set);
  }, []);
  return (
    <section id="proyectos" ref={secRef} aria-labelledby="projects-title" className="relative scroll-mt-16 overflow-x-clip py-24 md:py-36">
      <div className={wrap}>
        <SectionIndex n={n} label="Proyectos" />
        <h2 id="projects-title" className="mt-8 text-5xl md:text-7xl">
          Proyectos
        </h2>
        {/* en móvil, carrusel horizontal: una tarjeta por pantalla con la siguiente asomando (scroll nativo con ajuste) */}
        <ol id="lista-proyectos" ref={carRef} onScroll={mobile ? onCarScroll : undefined} className={mobile ? "fv-projects fv-car" : "fv-projects"} tabIndex={mobile ? 0 : undefined} aria-label={mobile ? "Proyectos, desliza en horizontal" : undefined}>
          {PROJECTS.map((p, i) => {
            const right = i % 2 === 0; // el primero en la parte opuesta al título
            const dev = p.status === "En desarrollo"; // ALTERN//LIFE: tarjeta de noche con grano y su símbolo
            const cls = `fv-pcard t-${p.theme}${dev ? " is-dev" : ""}`;
            const more = !!p.role;   // «Leer más» solo si hay algo más que contar (Mi papel); si no, todo a la vista
            return (
              <li key={p.name} className={mobile ? cls : `${cls} fv-reveal ${right ? "fv-from-right is-right" : "fv-from-left"}`}>
                {/* tarjeta cartel: captura centrada arriba (o el || de ALTERN), texto con el estilo del proyecto */}
                {p.shot ? (
                  <div className="fv-pshot has-img">
                    <img src={p.shot.src} alt={p.shot.alt} width={800} height={500} loading="lazy" decoding="async" />
                  </div>
                ) : (
                  <div className="fv-pshot" aria-hidden="true">
                    {dev ? <span className="fv-alt-mark">||</span> : <span className="eyebrow">Captura próximamente</span>}
                  </div>
                )}
                <div className="fv-pbody">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="fv-pmeta tabular-nums">.{String(i + 1).padStart(2, "0")}</span>
                    {dev ? (
                      <span className="fv-devchip">
                        {p.status}
                        <i className="fv-cursor" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="fv-pmeta">{p.status}</span>
                    )}
                  </div>
                  <h3 className="fv-ptitle">{p.name}</h3>
                  <p className="fv-pmeta mt-2">{p.kind}</p>
                  {/* «Leer más» despliega la propia tarjeta: resumen completo, Mi papel y todas las tecnologías */}
                  <p className={`fv-psum${openP === i || !more ? " is-open" : ""}`}>{p.summary}</p>
                  {more && (
                  <>
                  <div id={`mas-${i}`} className="fv-pextra" hidden={openP !== i}>
                    {p.role && (
                      <p className="fv-prole">
                        <span className="fv-pmeta mr-2">Mi papel</span>
                        {p.role}
                      </p>
                    )}
                  </div>
                  <button type="button" className="fv-pmore" onClick={() => setOpenP(openP === i ? null : i)} aria-expanded={openP === i} aria-controls={`mas-${i}`}>
                    {openP === i ? "Leer menos" : "Leer más"}
                    <span className="sr-only"> sobre {p.name}</span>
                    <span aria-hidden="true" className="fv-pmore-ico">{openP === i ? "↑" : "↓"}</span>
                    <Cuerda />
                  </button>
                  </>
                  )}
                  <ul className="fv-ptags" aria-label={`Tecnologías de ${p.name}`}>
                    {(openP === i || !more ? p.tags : p.tags.slice(0, 3)).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                    {more && openP !== i && p.tags.length > 3 && <li aria-label={`y ${p.tags.length - 3} más`}>+{p.tags.length - 3}</li>}
                  </ul>
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noreferrer" className="fv-plink">
                      Visitar web <span aria-hidden="true" className="fv-plink-ico">↗</span>
                      <Cuerda />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        {mobile && (
          <div className="fv-car-ctl">
            <button type="button" onClick={() => go(-1)} disabled={idx === 0} aria-label="Proyecto anterior" aria-controls="lista-proyectos">
              <FlechaRizo dir="prev" />
            </button>
            <p aria-live="polite" className="tabular-nums">
              {idx + 1} / {PROJECTS.length}
            </p>
            <button type="button" onClick={() => go(1)} disabled={idx === PROJECTS.length - 1} aria-label="Proyecto siguiente" aria-controls="lista-proyectos">
              <FlechaRizo dir="next" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* 04 · Contacto — enlaces, formulario y el lirio en arco; el micelio llega a su raíz */
export function Contact({ n = 4 }: { n?: number; mobile?: boolean }) {
  return (
    <section id="contacto" aria-labelledby="contact-title" className="relative scroll-mt-16 overflow-hidden border-t border-border py-24 md:py-36">
      <div className={`${wrap} relative`}>
        <SectionIndex n={n} label="Contacto" />
        <h2 id="contact-title" className="mt-10 max-w-4xl text-5xl leading-[1.05] md:text-7xl">
          Hablemos.
        </h2>
        <p className="mt-6 max-w-lg text-lg text-muted-foreground">Abierta a nuevas oportunidades profesionales.</p>
        <div className="mt-14 max-w-3xl">
          <ContactList big />
        </div>
        <div className="fv-contact">
          <ContactForm />
          <ContactLily />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground`}>
        <span>© {new Date().getFullYear()} Alicia Pérez</span>
        <span className="eyebrow">Desarrollo web · Diseño · Creatividad digital</span>
        <a href="#inicio" className="hover:text-foreground">
          Volver arriba ↑
        </a>
      </div>
    </footer>
  );
}
