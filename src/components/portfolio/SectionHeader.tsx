import { TOTAL } from "./content";

export function SectionIndex({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-4 text-muted-foreground">
      <span className="eyebrow tabular-nums text-foreground">
        {String(n).padStart(2, "0")} / {String(TOTAL).padStart(2, "0")}
      </span>
      <span className="h-px w-10 bg-foreground/30" aria-hidden="true" />
      <span className="eyebrow">{label}</span>
    </div>
  );
}

export function Pending({ children = "Por completar" }: { children?: string }) {
  return (
    <span className="eyebrow inline-flex items-center gap-2 text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full border border-current" aria-hidden="true" />
      {children}
    </span>
  );
}
