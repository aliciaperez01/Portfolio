import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { readPaused, subscribePaused, widthOnly } from "./flores/motion";
import { ContactForm } from "./ContactForm";
import { Cuerda } from "./Cuerda";
import { FlechaRizo } from "./FlechaRizo";
import { ContactLily, ContactSetas, useReveal } from "./Flores";
import { SectionIndex } from "./SectionHeader";
import { useMedia } from "./useMobileLayout";
import { CONTACT_LINKS, CREDENTIALS, EDUCATION, EXPERIENCE, EXPERIENCE_INTRO, PROJECTS, SKILLS, type Entry } from "./content";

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
    /* se esconde al bajar (para leer sin que tape el texto) y vuelve al subir, como la barra del navegador */
    let inHero = true, inContact = false, down = false, lastY = scrollY;
    const apply = () => setShow(!inHero && !inContact && !down);
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.target === hero) inHero = e.isIntersecting;
        else inContact = e.isIntersecting;
      }
      apply();
    }, { threshold: 0, rootMargin: "0px 0px -35% 0px" });
    io.observe(hero); io.observe(contact);
    const onScroll = () => {
      const y = scrollY, d = y - lastY;
      if (Math.abs(d) < 12) return;   // ignora el rebote y los pequeños ajustes
      down = d > 0; lastY = y; apply();
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); };
  }, []);
  return (
    <nav aria-label="Accesos rápidos" className={`fv-mbar${show ? " is-on" : ""}`} aria-hidden={!show} inert={!show}>
      <a href="#proyectos" className="fv-mbar-cta fv-pill fv-pill-cta">Proyectos</a>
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

/* Email que se copia al portapapeles: «Copiar» pasa a «Copiado ✓» solo si la copia ha ido bien.
   Si el navegador no deja copiar, abre el correo (mailto) en vez de fingir que se ha copiado. */
function CopyEmail() {
  const email = CONTACT_LINKS.find((c) => c.label === "Email")?.value ?? "";
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <div className="fv-email">
      {/* sin aria-label: el nombre accesible es el texto visible («email Copiar»), como pide WCAG 2.5.3 */}
      <button type="button" className="fv-email-btn" onClick={copy}>
        <span className="fv-email-addr">
          {email}
          <Cuerda />
        </span>
        <span className={`fv-email-tag${copied ? " is-ok" : ""}`}>
          {copied ? "Copiado ✓" : "Copiar"}
        </span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Email copiado al portapapeles" : ""}
      </span>
    </div>
  );
}

/* LinkedIn y GitHub: secundarios, en una línea bajo el email */
function ContactLinks() {
  return (
    <ul className="fv-c-links">
      {CONTACT_LINKS.filter((c) => c.label !== "Email" && c.href).map((c) => (
        <li key={c.label}>
          <a href={c.href} target="_blank" rel="noreferrer">
            <span className="fv-c-label">{c.label}</span>
            <span className="fv-c-arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* 02 · Trayectoria — experiencia, formación, aptitudes y contacto en tres columnas */
/* Credenciales de The Bridge bajo Formación. Móvil: lista (insignia, nombre completo, fecha, verificar).
   Escritorio y tablet: tira de tres insignias en anillo con el nombre corto (el completo va en el enlace). */
function Credentials({ list }: { list: boolean }) {
  return (
    <div className="fv-creds">
      <p className="eyebrow text-muted-foreground">Credenciales</p>
      <ul className={list ? "fv-creds-list" : "fv-creds-strip"}>
        {CREDENTIALS.map((c) => (
          <li key={c.img}>
            <span className="fv-cred-badge">
              <img src={c.img} alt="" width={160} height={160} loading="lazy" decoding="async" />
            </span>
            <span className="fv-cred-txt">
              <span className="fv-cred-name">{list ? c.name : c.short}</span>
              <time dateTime={c.dateIso}>{c.date}</time>
              <a href={c.verify} target="_blank" rel="noreferrer" aria-label={`Verificar la credencial «${c.name}» (se abre en otra pestaña)`}>
                Verificar <span aria-hidden="true">↗</span>
              </a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Journey({ n = 2, mobile = false }: { n?: number; mobile?: boolean }) {
  return (
    <section id="trayectoria" aria-labelledby="journey-title" className="relative scroll-mt-16 py-24 md:py-32">
      <div className={wrap}>
        <SectionIndex n={n} label="Trayectoria" />
        <h2 id="journey-title" className="sr-only">
          Experiencia, formación y aptitudes
        </h2>
        <div className="fv-cols">
          {/* escritorio y tablet: Experiencia y Formación arriba; Aptitudes debajo a todo el ancho, en columnas.
              En móvil, acordeones nativos (Experiencia abierta). El contacto ya no se repite aquí: está al final. */}
          <Col title="Experiencia" fold={mobile} open>
            <p className="mb-8 font-display text-lg italic leading-snug text-muted-foreground">{EXPERIENCE_INTRO}</p>
            <Entries items={EXPERIENCE} />
          </Col>
          <Col title="Formación" fold={mobile}>
            <Entries items={EDUCATION} />
            <Credentials list={mobile} />
          </Col>
          <div className="fv-wide">
            <Col title="Aptitudes" fold={mobile}>
              <div className="fv-skills">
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
    const onResize = widthOnly(measure);   // en móvil, solo al girar: la barra del navegador no remide las tarjetas
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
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
            const dev = p.status === "En desarrollo"; // chip «En desarrollo» con cursor (Flow y ALTERN//LIFE)
            const alt = p.theme === "altern"; // ALTERN//LIFE: tarjeta de noche con grano y su símbolo
            const cls = `fv-pcard t-${p.theme}${alt ? " is-dev" : ""}`;
            const more = !!p.role;   // «Leer más» solo si hay algo más que contar (Mi papel); si no, todo a la vista
            return (
              <li key={p.name} className={mobile ? cls : `${cls} fv-reveal ${right ? "fv-from-right is-right" : "fv-from-left"}`}>
                {/* tarjeta cartel: captura centrada arriba (o el || de ALTERN), texto con el estilo del proyecto */}
                {p.shot ? (
                  <div className="fv-pshot has-img">
                    {/* WebP en dos tamaños: 640 px para móvil, 1200 px para escritorio y pantallas de alta densidad */}
                    <img src={p.shot.src} srcSet={`${p.shot.src.replace("-1200.webp", "-640.webp")} 640w, ${p.shot.src} 1200w`} sizes="(max-width: 767px) 80vw, 600px" alt={p.shot.alt} width={800} height={500} loading="lazy" decoding="async" />
                  </div>
                ) : (
                  <div className="fv-pshot" aria-hidden="true">
                    {alt ? <span className="fv-alt-mark">||</span> : p.theme === "flow" ? <span className="fv-flow-mark">FLOW</span> : <span className="eyebrow">Captura próximamente</span>}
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
                  {(p.href || p.repo) && (
                    <div className="fv-plinks">
                      {p.href && (
                        <a href={p.href} target="_blank" rel="noreferrer" className="fv-plink">
                          Visitar web <span aria-hidden="true" className="fv-plink-ico">↗</span>
                          <span className="sr-only"> de {p.name} (se abre en otra pestaña)</span>
                          <Cuerda />
                        </a>
                      )}
                      {/* «Código»: el repositorio, para quien quiera revisar cómo está hecho */}
                      {p.repo && (
                        <a href={p.repo} target="_blank" rel="noreferrer" className="fv-plink">
                          Código <span aria-hidden="true" className="fv-plink-ico">↗</span>
                          <span className="sr-only"> de {p.name} en GitHub (se abre en otra pestaña)</span>
                          <Cuerda />
                        </a>
                      )}
                    </div>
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

/* 04 · Contacto — texto, email copiable y formulario a la izquierda; a la derecha el lirio acompaña el recorrido:
   campanas junto al título y raíz con setas junto al botón de enviar (allí termina el micelio).
   En móvil: lirio junto al título y setas junto al botón. */
export function Contact({ n = 4, mobile = false }: { n?: number; mobile?: boolean }) {
  // tablet: mismo lirio alto que en escritorio, pero las setas van posadas sobre la píldora de enviar (como en móvil)
  const tablet = useMedia("(min-width: 761px) and (max-width: 1023px)");
  return (
    <section id="contacto" aria-labelledby="contact-title" className="relative scroll-mt-16 overflow-hidden border-t border-border py-24 md:py-36">
      <div className={`${wrap} relative`}>
        <SectionIndex n={n} label="Contacto" />
        <div className="fv-contact">
          <div className="fv-c-intro">
            <div className="fv-c-head">
              <h2 id="contact-title" className="mt-10 text-5xl leading-[1.05] md:text-7xl">
                Hablemos.
              </h2>
              <p className="mt-6 max-w-lg text-lg text-muted-foreground">Abierta a nuevas oportunidades profesionales.</p>
              {mobile && <ContactLily key="arch" shape="arch" />}
            </div>
            <CopyEmail />
            <ContactLinks />
          </div>
          <div className="fv-c-form">
            <ContactForm deco={mobile || tablet ? <ContactSetas /> : undefined} />
          </div>
          {!mobile && (
            <div className="fv-c-plant">
              <ContactLily key={tablet ? "tall-t" : "tall"} shape="tall" endSelector="#contacto .fv-send" setas={!tablet} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* Pie: derechos, enlaces a las páginas legales y vuelta arriba (en las páginas legales, vuelta al portfolio). */
export function Footer({ home = true }: { home?: boolean }) {
  return (
    <footer className="border-t border-border py-8">
      <div className={`${wrap} fv-foot text-xs text-muted-foreground`}>
        <span>© 2026 Alicia Pérez. Todos los derechos reservados.</span>
        <nav aria-label="Información legal">
          <ul className="fv-foot-legal">
            <li>
              <Link to="/aviso-legal">Aviso legal</Link>
            </li>
            <li>
              <Link to="/privacidad">Política de privacidad</Link>
            </li>
          </ul>
        </nav>
        <span className="eyebrow">Desarrollo web · Diseño · Creatividad digital</span>
        {home ? (
          <a href="#inicio" className="hover:text-foreground">
            Volver arriba ↑
          </a>
        ) : (
          <Link to="/" className="hover:text-foreground">
            Volver al portfolio
          </Link>
        )}
      </div>
    </footer>
  );
}
