/* Tipos del motor de las flores (engine.js). */

export declare class Flower {
  constructor(
    hero: HTMLElement,
    back: HTMLCanvasElement,
    front: HTMLCanvasElement,
    anchor: HTMLElement,
    avoid: HTMLElement[],
  );
  /** Renglón de referencia («Desarrollo web») para colocar la frase del viento. */
  phraseAt: HTMLElement | null;
  readonly paused: boolean;
  setHover(hover: boolean): void;
  setPaused(paused: boolean): void;
  setDark(dark: boolean): void;
  /** Abre o cierra la flor; devuelve true si queda abierta (o abriéndose). */
  toggleOpen(): boolean;
  destroy(): void;
}

export declare class Lirio {
  /** shape "arch": tallo arqueado (Contacto en móvil); "tall": tallo largo con setas en la raíz (Contacto en escritorio);
      "setas": solo las setas. Con progress: true empieza en brote y se abre con setProgress. */
  constructor(
    section: HTMLElement,
    canvas: HTMLCanvasElement,
    anchor: HTMLElement,
    hoverEl: HTMLElement | null,
    shape?: "arch" | "tall" | "setas",
    /** setas: false quita las setas de la raíz del lirio alto (en tablet van sobre el botón de enviar). */
    opts?: { progress?: boolean; setas?: boolean },
  );
  setProgress(p: number): void;
  nudge(): void;
  release(kind: "puff" | "full"): void;
  setPaused(paused: boolean): void;
  setDark(dark: boolean): void;
  destroy(): void;
}
