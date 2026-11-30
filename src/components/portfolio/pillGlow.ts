/* Píldoras de cristal interactivas: mientras el puntero está sobre una .fv-pill, su posición (en %) se guarda
   en --mx / --my. El CSS mueve con ella el reflejo del cristal y el centro del tornasol, como una gota que
   sigue la luz. Un solo oyente para toda la página (delegación) y como mucho una escritura por fotograma.
   Sin efecto en pantallas táctiles ni con movimiento reducido. */
export function initPillGlow(): () => void {
  if (typeof window === "undefined") return () => {};
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return () => {};
  let raf = 0, el: HTMLElement | null = null, x = 0, y = 0;
  const paint = () => {
    raf = 0;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(((x - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(((y - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  const onMove = (e: PointerEvent) => {
    const pill = (e.target as Element | null)?.closest?.(".fv-pill") as HTMLElement | null;
    if (el && el !== pill) { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); }
    el = pill;
    if (!el) return;
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const onLeave = () => { if (el) { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); el = null; } };
  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
  };
}
