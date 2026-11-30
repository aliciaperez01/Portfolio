import { createFileRoute } from "@tanstack/react-router";
import { Privacidad } from "@/components/portfolio/Legal";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [
      { title: "Política de privacidad — Alicia Pérez" },
      { name: "description", content: "Cómo se tratan los datos personales en el portfolio de Alicia Pérez y en su formulario de contacto." },
    ],
  }),
  component: Privacidad,
});
