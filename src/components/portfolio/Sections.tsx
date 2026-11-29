import { useEffect, type ReactNode } from "react";
import { readPaused, subscribePaused } from "./flores/motion";
import { ContactForm } from "./ContactForm";
import { ContactLily, useReveal } from "./Flores";
import { Pending, SectionIndex } from "./SectionHeader";
import { CONTACT_LINKS, EDUCATION, EXPERIENCE, EXPERIENCE_INTRO, PROJECTS, SKILLS, type Entry } from "./content";

const wrap = "mx-auto max-w-7xl px-6 md:px-10";

// Hero y Hola viven en Flores.tsx: llevan los lienzos de las flores.
export { Hello, Hero } from "./Flores";

function Col({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="fv-col">
      <h3 className="fv-col-title">
        <span aria-hidden="true">✦</span> {title}
      </h3>
      {children}
    </div>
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
export function Journey() {
  return (
    <section id="trayectoria" aria-labelledby="journey-title" className="relative scroll-mt-16 py-24 md:py-32">
      <div className={wrap}>
        <SectionIndex n={2} label="Trayectoria" />
        <h2 id="journey-title" className="sr-only">
          Experiencia, formación y aptitudes
        </h2>
        <div className="fv-cols">
          <Col title="Experiencia">
            <p className="mb-8 font-display text-lg italic leading-snug text-muted-foreground">{EXPERIENCE_INTRO}</p>
            <Entries items={EXPERIENCE} />
          </Col>
          <Col title="Formación">
            <Entries items={EDUCATION} />
          </Col>
          <div className="space-y-14">
            <Col title="Aptitudes">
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
            <Col title="Contacto">
              <ContactList />
            </Col>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 03 · Proyectos — cada tarjeta emerge desde su lado, alternando izquierda y derecha */
export function Projects() {
  const secRef = useReveal<HTMLElement>();
  // la pausa de las flores también detiene el cursor de «En desarrollo»
  useEffect(() => {
    const set = (p: boolean) => document.documentElement.toggleAttribute("data-fv-paused", p);
    set(readPaused());
    return subscribePaused(set);
  }, []);
  return (
    <section id="proyectos" ref={secRef} aria-labelledby="projects-title" className="relative scroll-mt-16 overflow-x-clip py-24 md:py-36">
      <div className={wrap}>
        <SectionIndex n={3} label="Proyectos" />
        <h2 id="projects-title" className="mt-8 text-5xl md:text-7xl">
          Proyectos
        </h2>
        <ol className="fv-projects">
          {PROJECTS.map((p, i) => {
            const right = i % 2 === 0; // el primero en la parte opuesta al título
            const dev = p.status === "En desarrollo"; // ALTERN//LIFE: tarjeta de noche con grano y su símbolo
            return (
              <li key={p.name} className={`fv-pcard fv-reveal ${right ? "fv-from-right is-right" : "fv-from-left"}${dev ? " is-dev" : ""}`}>
                <div className="fv-pshot" aria-hidden="true">
                  {dev ? <span className="fv-alt-mark">||</span> : <span className="eyebrow">Captura próximamente</span>}
                </div>
                <div className="fv-pbody">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="eyebrow tabular-nums text-muted-foreground">.{String(i + 1).padStart(2, "0")}</span>
                    {dev ? (
                      <span className="fv-devchip">
                        {p.status}
                        <i className="fv-cursor" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="eyebrow text-muted-foreground">{p.status}</span>
                    )}
                  </div>
                  <h3 className="mt-3 text-3xl md:text-4xl">{p.name}</h3>
                  <p className="eyebrow mt-2 text-muted-foreground">{p.kind}</p>
                  <p className="mt-4 leading-relaxed">{p.summary}</p>
                  {p.role && (
                    <p className="mt-4 text-sm leading-relaxed">
                      <span className="eyebrow mr-2 text-muted-foreground">Mi papel</span>
                      {p.role}
                    </p>
                  )}
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Tecnologías de ${p.name}`}>
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full border border-border px-3 py-1 text-xs">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {(p.href || p.repo) && (
                    <div className="mt-6 flex flex-wrap gap-6 text-sm">
                      {p.href && (
                        <a href={p.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline underline-offset-4">
                          Visitar sitio <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      {p.repo && (
                        <a href={p.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline underline-offset-4">
                          Código <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* 04 · Contacto — enlaces, formulario y el lirio en arco; el micelio llega a su raíz */
export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contact-title" className="relative scroll-mt-16 overflow-hidden border-t border-border py-24 md:py-36">
      <div className={`${wrap} relative`}>
        <SectionIndex n={4} label="Contacto" />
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
