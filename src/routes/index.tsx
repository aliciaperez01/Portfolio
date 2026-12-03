import { useEffect, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MicelioLayer } from "@/components/portfolio/Flores";
import { Header } from "@/components/portfolio/Header";
import { Contact, Footer, Hello, Hero, Journey, MobileBar, Projects } from "@/components/portfolio/Sections";
import { ORDER_DESKTOP, ORDER_MOBILE, type SectionId } from "@/components/portfolio/content";
import { useMobileLayout } from "@/components/portfolio/useMobileLayout";

/* Cada sección recibe su número según el orden en pantalla (en móvil, Proyectos es la 01). */
const SECTION_VIEWS: Record<SectionId, (p: { n: number; mobile: boolean }) => ReactNode> = {
  "sobre-mi": Hello,
  trayectoria: Journey,
  proyectos: Projects,
  contacto: Contact,
};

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
      // vista previa al compartir (LinkedIn, WhatsApp…): nombre, flor y puesto, con la dirección completa
      // (algunos servicios no aceptan rutas relativas)
      { property: "og:url", content: "https://aliciaperez01.github.io/Portfolio/" },
      { property: "og:image", content: "https://aliciaperez01.github.io/Portfolio/og-alicia-perez.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Alicia Pérez, desarrolladora frontend junior en Sevilla, junto a una flor hecha de marcas" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://aliciaperez01.github.io/Portfolio/og-alicia-perez.jpg" },
    ],
  }),
  component: Index,
});

function Index() {
  // en móvil el orden cambia de verdad en el DOM (no con CSS order), así el lector de pantalla y el teclado
  // siguen el mismo orden que se ve
  const mobile = useMobileLayout();
  const order = mobile ? ORDER_MOBILE : ORDER_DESKTOP;
  // al cambiar el orden, el micelio y la flor vuelven a medir la página
  useEffect(() => { requestAnimationFrame(() => dispatchEvent(new Event("resize"))); }, [mobile]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-background focus:p-3">Saltar al contenido</a>
      <MicelioLayer />
      <Header />
      <main id="main">
        <Hero />
        {order.map((id, i) => {
          const View = SECTION_VIEWS[id];
          return <View key={id} n={i + 1} mobile={mobile} />;
        })}
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
