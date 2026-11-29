import { useEffect, useRef } from "react";

/* Subrayado «cuerda» para «Leer más» y «Visitar web»: una línea que tiembla solo donde está el ratón
   y, al salir, vuelve a quedar recta con un rebote amortiguado (no hay ondas infinitas).
   Se coloca dentro del enlace o botón y escucha a su padre. Con teclado tiembla en el centro.
   Con movimiento reducido no tiembla: el CSS solo engrosa la línea. Sin animación cuando está en reposo. */
const N = 28;

export function Cuerda() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current, path = pathRef.current, el = svg?.parentElement;
    if (!svg || !path || !el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y = new Float32Array(N), v = new Float32Array(N);
    let mx = -1, raf = 0, t = 0;

    const draw = () => {
      const w = el.clientWidth;
      let d = "";
      for (let i = 0; i < N; i++) d += `${i ? " L" : "M"}${((i / (N - 1)) * w).toFixed(1)} ${(8 + y[i]!).toFixed(2)}`;
      path.setAttribute("d", d);
    };
    const step = () => {
      raf = 0; t += 1 / 60;
      const w = el.clientWidth;
      let moving = false;
      for (let i = 0; i < N; i++) {
        let f = 0;
        if (mx >= 0) { const dx = ((i / (N - 1)) * w - mx) / 14; f = Math.exp(-dx * dx) * Math.sin(t * 22 + i * 0.9) * 2.6; }
        const yi = y[i]!, l = i ? y[i - 1]! : 0, r = i < N - 1 ? y[i + 1]! : 0;
        v[i] = (v[i]! + (f - yi) * 0.18 + (l + r - 2 * yi) * 0.22) * 0.86;   // muelle hacia la fuerza + tensión de la cuerda, amortiguado
      }
      for (let i = 0; i < N; i++) {
        y[i] = y[i]! + v[i]!;
        if (i === 0 || i === N - 1) y[i] = 0;   // extremos fijos
        if (Math.abs(y[i]!) > 0.02 || Math.abs(v[i]!) > 0.02) moving = true;
      }
      draw();
      if (moving || mx >= 0) raf = requestAnimationFrame(step);   // en reposo se detiene
    };
    const go = () => { if (!reduced && !raf) raf = requestAnimationFrame(step); };
    const onMove = (e: PointerEvent) => { mx = e.clientX - el.getBoundingClientRect().left; go(); };
    const onLeave = () => { mx = -1; go(); };
    const onFocus = () => { if (el.matches(":focus-visible")) { mx = el.clientWidth / 2; go(); } };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", onLeave);
    const ro = new ResizeObserver(draw); ro.observe(el);
    draw();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focus", onFocus); el.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <svg ref={svgRef} className="fv-cuerda" aria-hidden="true" focusable="false">
      <path ref={pathRef} />
    </svg>
  );
}
