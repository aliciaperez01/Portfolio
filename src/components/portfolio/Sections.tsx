import { ContactLily } from "./Flores";
import { Pending, SectionIndex } from "./SectionHeader";
import { CONTACT_LINKS, CREATIVE_PROJECT, PROJECTS, SKILL_GROUPS } from "./content";

const wrap = "mx-auto max-w-7xl px-6 md:px-10";

// Hero (01) y Sobre mí (02) viven en Flores.tsx: llevan los lienzos de las flores.
export { About, Hero } from "./Flores";

export function Projects() {
  return (
    <section id="proyectos" aria-labelledby="projects-title" className="scroll-mt-16 border-t border-border py-24 md:py-36">
      <div className={wrap}>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionIndex n={3} label="Proyectos" />
            <h2 id="projects-title" className="mt-8 text-4xl md:text-6xl">Proyectos</h2>
          </div>
          <p className="max-w-sm text-muted-foreground">Una selección de trabajos de desarrollo web y una exploración creativa en curso.</p>
        </div>

        <ol className="mt-16 border-t border-foreground/20">
          {PROJECTS.map((p, i) => (
            <li key={p.name} className="group grid gap-6 border-b border-foreground/20 py-10 md:grid-cols-12 md:py-14">
              <span className="font-display text-sm tabular-nums text-muted-foreground md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <div className="md:col-span-5">
                <h3 className="text-3xl transition-transform group-hover:translate-x-1 md:text-5xl motion-reduce:transform-none">{p.name}</h3>
                <p className="eyebrow mt-3 text-muted-foreground">{p.kind}</p>
              </div>
              <div className="md:col-span-6">
                {p.summary ? (
                  <p className="leading-relaxed">{p.summary}</p>
                ) : (
                  <Pending>Descripción por completar</Pending>
                )}
                {p.tags && (
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Tecnologías de ${p.name}`}>
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full border border-border px-3 py-1 text-xs">{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        <article aria-labelledby="altern-title" className="relative mt-20 overflow-hidden rounded-sm bg-primary px-8 py-14 text-primary-foreground md:px-14 md:py-20">
          <div className="relative grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="eyebrow opacity-70">En desarrollo · {CREATIVE_PROJECT.kind}</p>
              <h3 id="altern-title" className="mt-5 font-display text-5xl tracking-tight md:text-7xl">{CREATIVE_PROJECT.name}</h3>
              <p className="mt-6 max-w-md opacity-80">Exploración personal en proceso. No es una aplicación web ni un producto terminado.</p>
            </div>
            <ul className="space-y-3 self-end md:col-span-4 md:col-start-9">
              {CREATIVE_PROJECT.areas.map((a) => (
                <li key={a} className="flex items-center gap-3 border-b border-primary-foreground/20 pb-3 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-lavender" aria-hidden="true" />{a}
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="habilidades" aria-labelledby="skills-title" className="scroll-mt-16 border-t border-border bg-surface py-24 md:py-32">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <SectionIndex n={4} label="Habilidades" />
          <h2 id="skills-title" className="mt-8 text-4xl md:text-5xl">Tecnologías y habilidades</h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-sm bg-border sm:grid-cols-2 lg:col-span-8">
          {SKILL_GROUPS.map((g, i) => (
            <div key={g.title} className="bg-background p-8">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-sm font-medium">{g.title}</h3>
                <span className="text-xs tabular-nums text-muted-foreground">0{i + 1}</span>
              </div>
              <div className="mt-8">
                {g.items.length ? (
                  <ul className="flex flex-wrap gap-2">{g.items.map((it) => <li key={it} className="rounded-full border border-border px-3 py-1 text-xs">{it}</li>)}</ul>
                ) : (
                  <Pending />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  const rows = ["Formación", "Experiencia", "Otros hitos"];
  return (
    <section id="trayectoria" aria-labelledby="journey-title" className="scroll-mt-16 border-t border-border py-24 md:py-36">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:order-2 lg:col-span-4 lg:col-start-9">
          <SectionIndex n={5} label="Trayectoria" />
          <h2 id="journey-title" className="mt-8 text-4xl md:text-5xl">Formación y trayectoria</h2>
        </div>
        <ol className="relative lg:order-1 lg:col-span-7">
          <span className="absolute bottom-2 left-[7px] top-2 w-px bg-foreground/20" aria-hidden="true" />
          {rows.map((r) => (
            <li key={r} className="relative grid gap-2 pb-12 pl-10 last:pb-0">
              <span className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border border-foreground/40 bg-background" aria-hidden="true" />
              <h3 className="font-display text-2xl">{r}</h3>
              <Pending />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contact-title" className="relative scroll-mt-16 overflow-hidden border-t border-border py-24 md:py-36">
      <div className={`${wrap} relative`}>
        <SectionIndex n={6} label="Contacto" />
        <h2 id="contact-title" className="mt-10 max-w-4xl text-5xl leading-[1.05] md:text-7xl">
          Hablemos.
        </h2>
        <p className="mt-6 max-w-lg text-lg text-muted-foreground">Abierta a nuevas oportunidades profesionales.</p>
        <ul className="mt-16 max-w-3xl border-t border-foreground/20">
          {CONTACT_LINKS.map((c) => (
            <li key={c.label} className="flex flex-wrap items-center justify-between gap-4 border-b border-foreground/20 py-6">
              <span className="font-display text-2xl">{c.label}</span>
              {c.href ? (
                <a href={c.href} className="text-sm underline underline-offset-4" target="_blank" rel="noreferrer">{c.value ?? c.href}</a>
              ) : (
                <Pending>Enlace próximamente</Pending>
              )}
            </li>
          ))}
        </ul>
        {/* firma de cierre: el lirio nace a la derecha del nombre y se arquea por encima; el micelio de la página llega a su raíz */}
        <div className="fv-sign">
          <p className="fv-sign-name">Alicia Pérez</p>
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
        <span className="eyebrow">Desarrollo web · Creatividad digital</span>
        <a href="#inicio" className="hover:text-foreground">Volver arriba ↑</a>
      </div>
    </footer>
  );
}
