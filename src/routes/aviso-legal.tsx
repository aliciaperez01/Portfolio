import { createFileRoute } from "@tanstack/react-router";
import { AvisoLegal } from "@/components/portfolio/Legal";

export const Route = createFileRoute("/aviso-legal")({
  head: () => ({
    meta: [
      { title: "Aviso legal — Alicia Pérez" },
      { name: "description", content: "Aviso legal del portfolio de Alicia Pérez: titularidad, finalidad, propiedad intelectual y responsabilidad." },
    ],
  }),
  component: AvisoLegal,
});
