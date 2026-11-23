import { createFileRoute } from "@tanstack/react-router";
import { MicelioLayer } from "@/components/portfolio/Flores";
import { Header } from "@/components/portfolio/Header";
import { About, Contact, Footer, Hero, Journey, Projects, Skills } from "@/components/portfolio/Sections";

const title = "Alicia Pérez — Desarrollo web · Creatividad digital";
const description = "Portfolio de Alicia Pérez, desarrolladora web que conecta la lógica de programación con la creatividad y el diseño.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-background focus:p-3">Saltar al contenido</a>
      <MicelioLayer />
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Journey />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
