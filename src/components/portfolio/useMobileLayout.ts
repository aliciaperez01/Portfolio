import { useEffect, useState } from "react";

/** Composición móvil del portfolio: el mismo corte que el CSS (≤ 760 px).
    En el servidor y en el primer pintado devuelve false (orden de escritorio); en móvil cambia al montar. */
export const MOBILE_QUERY = "(max-width: 760px)";

export function useMobileLayout(): boolean {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const on = () => setMobile(mql.matches);
    on();
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, []);
  return mobile;
}

/** Coincidencia con una media query cualquiera (false en el servidor y en el primer pintado). */
export function useMedia(query: string): boolean {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatch(mql.matches);
    on();
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, [query]);
  return match;
}
