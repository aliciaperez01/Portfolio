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
  /** shape "arch": tallo que nace a la derecha y se arquea hacia la izquierda (Contacto). */
  constructor(section: HTMLElement, canvas: HTMLCanvasElement, anchor: HTMLElement, hoverEl: HTMLElement | null, shape?: "arch");
  setPaused(paused: boolean): void;
  setDark(dark: boolean): void;
  destroy(): void;
}
