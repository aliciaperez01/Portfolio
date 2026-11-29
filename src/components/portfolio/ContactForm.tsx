import { useId, useState, type FormEvent } from "react";

/* Formulario de contacto. Tres campos obligatorios; el mensaje admite hasta 500 caracteres.
   El envío va a la dirección de VITE_CONTACT_ENDPOINT (p. ej. un formulario de Formspree):
   mientras no esté configurada, el formulario valida pero avisa de que aún no envía. */
const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined) || "";
const MAX = { name: 100, email: 254, message: 500 } as const;
type Field = keyof typeof MAX;
type Status = { kind: "idle" | "sending" | "ok" | "error"; text: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check(values: Record<Field, string>) {
  const e: Partial<Record<Field, string>> = {};
  if (!values.name.trim()) e.name = "Escribe tu nombre.";
  if (!values.email.trim()) e.email = "Escribe tu email.";
  else if (!EMAIL_RE.test(values.email.trim())) e.email = "Revisa el email: falta algo (por ejemplo, la @).";
  if (!values.message.trim()) e.message = "Escribe tu mensaje.";
  return e;
}

export function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle", text: "" });

  const set = (f: Field) => (ev: { target: { value: string } }) => {
    const v = ev.target.value.slice(0, MAX[f]);
    setValues((s) => ({ ...s, [f]: v }));
    if (errors[f]) setErrors((s) => ({ ...s, [f]: undefined }));
  };

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const e = check(values);
    setErrors(e);
    const first = (Object.keys(e) as Field[])[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setStatus({ kind: "error", text: "Revisa los campos marcados." });
      return;
    }
    // trampa para bots: campo invisible que una persona deja vacío
    if ((form.elements.namedItem("website") as HTMLInputElement | null)?.value) return;
    if (!ENDPOINT) {
      setStatus({ kind: "error", text: "El formulario todavía no está activo. Puedes encontrarme en GitHub mientras tanto." });
      return;
    }
    setStatus({ kind: "sending", text: "Enviando…" });
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setValues({ name: "", email: "", message: "" });
      setStatus({ kind: "ok", text: "Mensaje enviado. ¡Gracias! Te responderé pronto." });
    } catch {
      setStatus({ kind: "error", text: "No se ha podido enviar. Inténtalo de nuevo en un momento." });
    }
  }

  const field = "fv-field";
  const describedBy = (f: Field, extra?: string) => [errors[f] ? `${id}-${f}-err` : "", extra ?? ""].filter(Boolean).join(" ") || undefined;

  return (
    <form className="fv-form" noValidate onSubmit={onSubmit} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="eyebrow text-muted-foreground">
        Escríbeme
      </h3>

      <div className={field}>
        <label htmlFor={`${id}-name`}>
          Nombre <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={MAX.name}
          value={values.name}
          onChange={set("name")}
          aria-invalid={!!errors.name}
          aria-describedby={describedBy("name")}
        />
        {errors.name && (
          <p id={`${id}-name-err`} className="fv-err">
            {errors.name}
          </p>
        )}
      </div>

      <div className={field}>
        <label htmlFor={`${id}-email`}>
          Email <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={MAX.email}
          value={values.email}
          onChange={set("email")}
          aria-invalid={!!errors.email}
          aria-describedby={describedBy("email")}
        />
        {errors.email && (
          <p id={`${id}-email-err`} className="fv-err">
            {errors.email}
          </p>
        )}
      </div>

      <div className={field}>
        <label htmlFor={`${id}-message`}>
          Mensaje <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          required
          maxLength={MAX.message}
          value={values.message}
          onChange={set("message")}
          aria-invalid={!!errors.message}
          aria-describedby={describedBy("message", `${id}-count`)}
        />
        <div className="fv-field-foot">
          {errors.message ? (
            <p id={`${id}-message-err`} className="fv-err">
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <p id={`${id}-count`} className="fv-count tabular-nums" aria-live={values.message.length >= MAX.message - 20 ? "polite" : "off"}>
            {values.message.length} / {MAX.message}
          </p>
        </div>
      </div>

      <div className="fv-hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>No rellenar</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="inline-flex items-center gap-3 rounded-full bg-cta px-6 py-3 text-sm font-medium text-cta-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          Enviar mensaje <span aria-hidden="true">→</span>
        </button>
        <p className="text-xs text-muted-foreground">
          <span aria-hidden="true">*</span> Todos los campos son obligatorios.
        </p>
      </div>
      <p className={`fv-status${status.kind === "error" ? " is-error" : ""}`} role="status" aria-live="polite">
        {status.text}
      </p>
    </form>
  );
}
