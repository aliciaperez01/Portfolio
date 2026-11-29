import { useEffect, useRef } from "react";

/* Flecha de «anterior / siguiente» del carrusel móvil. En reposo es recta; al pasar el ratón (o al tocarla, o con
   el foco del teclado) la punta recorre el camino y va dibujando a mano una curva con un rizo que cruza su propia
   línea, siempre unida al trazo. Al salir, el trazo se deshace y vuelve la flecha recta.
   Se coloca dentro del botón y escucha a su padre. Con movimiento reducido se queda recta. */
const TRAZO = "M2 25 C8 12 16 7 24 11 C32 15 31 28 21 27 C12 26 14 13 26 12 C32 11.5 38 11 42 11";
const RECTA = "M2 16 H42 M36.5 10.5 L42 16 L36.5 21.5";

export function FlechaRizo({ dir }: { dir: "prev" | "next" }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const recRef = useRef<SVGPathElement>(null);
  const trRef = useRef<SVGPathElement>(null);
  const puRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current, rec = recRef.current, tr = trRef.current, pu = puRef.current, btn = svg?.parentElement;
    if (!svg || !rec || !tr || !pu || !btn) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const total = tr.getTotalLength();
    let s = 0, goal = 0, raf = 0, last = 0;
    tr.style.strokeDasharray = `${total} ${total}`;

    const draw = () => {
      const f = s / total;
      rec.style.opacity = Math.max(0, 1 - f * 6).toFixed(2);          // la flecha recta se desvanece al empezar el trazo
      tr.style.strokeDashoffset = (total - s).toFixed(2);
      tr.style.opacity = f > 0.001 ? "1" : "0";
      if (f > 0.001) {                                                   // la punta, unida al extremo del trazo y en su dirección
        const p = tr.getPointAtLength(s), q = tr.getPointAtLength(Math.max(0, s - 0.8));
        const a = Math.atan2(p.y - q.y, p.x - q.x), L = 5.5, k = 0.62;
        pu.setAttribute("d", `M${(p.x - L * Math.cos(a - k)).toFixed(2)} ${(p.y - L * Math.sin(a - k)).toFixed(2)} L${p.x.toFixed(2)} ${p.y.toFixed(2)} L${(p.x - L * Math.cos(a + k)).toFixed(2)} ${(p.y - L * Math.sin(a + k)).toFixed(2)}`);
        pu.style.opacity = "1";
      } else pu.style.opacity = "0";
    };
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const speed = goal > s ? total / 0.85 : total / 0.45;             // se dibuja en ~0,85 s y se deshace más rápido
      s = goal > s ? Math.min(goal, s + speed * dt) : Math.max(goal, s - speed * dt);
      draw();
      raf = s !== goal ? requestAnimationFrame(step) : 0;
    };
    const to = (g: number) => { goal = g; if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const on = () => to(total), off = () => to(0);
    btn.addEventListener("pointerenter", on); btn.addEventListener("pointerleave", off);
    btn.addEventListener("focus", on); btn.addEventListener("blur", off);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      btn.removeEventListener("pointerenter", on); btn.removeEventListener("pointerleave", off);
      btn.removeEventListener("focus", on); btn.removeEventListener("blur", off);
    };
  }, []);

  return (
    <svg ref={svgRef} className={`fv-flecha${dir === "prev" ? " is-prev" : ""}`} viewBox="0 0 44 30" aria-hidden="true" focusable="false">
      <path ref={recRef} d={RECTA} />
      <path ref={trRef} d={TRAZO} style={{ opacity: 0 }} />
      <path ref={puRef} style={{ opacity: 0 }} />
    </svg>
  );
}
