/* Avisos del formulario de Contacto para el lirio y las setas (mismo patrón que motion.ts).
   El formulario solo avisa; su lógica de envío no depende de esto.
   - "typing": se está escribiendo (el lirio se mece un poco)
   - "send": la validación ha pasado y se intenta enviar (soplo leve de esporas)
   - "sent": el envío ha ido bien (liberación completa de esporas) */
export type ContactSignal = "typing" | "send" | "sent";
type Listener = (s: ContactSignal) => void;
const listeners = new Set<Listener>();

export function emitContact(s: ContactSignal): void {
  listeners.forEach((fn) => fn(s));
}

export function subscribeContact(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
