import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./Header";
import { Footer } from "./Sections";

/* Páginas legales (Aviso legal y Política de privacidad): una lámina de texto sobria con el mismo
   sistema tipográfico del portfolio. Cabecera mínima (marca + volver), sin la navegación por secciones,
   que apunta a anclas de la portada. */

const EMAIL = "perezpecialicia@gmail.com";
const Mail = () => <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  // al llegar desde el pie de la portada, la página empieza arriba (y no en la posición del scroll anterior)
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [title]);
  return (
    <>
      <header className="fv-legal-top">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10">
          <Link to="/" className="flex items-center gap-3" aria-label="Alicia Pérez · Volver al portfolio">
            <BrandMark className="h-8 w-8 shrink-0" />
            <span className="fv-legal-name font-display text-xl">Alicia Pérez</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="fv-legal-back">
              <span aria-hidden="true">←</span> Volver al portfolio
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="fv-legal">
        <article className="mx-auto max-w-2xl px-6 py-20 md:py-28">
          <p className="eyebrow text-muted-foreground">Información legal</p>
          <h1>{title}</h1>
          <p className="fv-legal-date">Última actualización: {updated}</p>
          {children}
        </article>
      </main>
      <Footer home={false} />
    </>
  );
}

export function AvisoLegal() {
  return (
    <LegalPage title="Aviso legal" updated="1 de diciembre de 2026">
      <h2>1. Titular del sitio web</h2>
      <ul>
        <li>Titular: Alicia Pérez.</li>
        <li>Correo electrónico: <Mail />.</li>
        <li>País: España.</li>
      </ul>
      <p>
        Este sitio web es un portfolio personal y profesional destinado a presentar mi trayectoria, formación, proyectos y
        habilidades en el ámbito del desarrollo web y la creatividad digital.
      </p>

      <h2>2. Finalidad del sitio web</h2>
      <p>
        La finalidad de este sitio es mostrar información sobre mi perfil profesional, compartir proyectos y facilitar el
        contacto con personas, empresas y organizaciones interesadas en mi trabajo.
      </p>
      <p>
        El contenido tiene carácter informativo y no constituye por sí mismo una oferta comercial ni una prestación de
        servicios profesionales a través de esta web.
      </p>

      <h2>3. Propiedad intelectual</h2>
      <p>
        Los textos, diseños, elementos gráficos y desarrollos originales de este sitio web son titularidad de Alicia Pérez,
        salvo que se indique expresamente otra procedencia.
      </p>
      <p>
        Queda prohibida su reproducción, distribución o utilización con fines comerciales sin autorización previa, sin
        perjuicio de los derechos que correspondan a terceros sobre sus respectivas obras, marcas, herramientas, librerías y
        recursos.
      </p>
      <p>
        Los proyectos mostrados pueden incorporar tecnologías, recursos y componentes de terceros, cuyos derechos pertenecen a
        sus respectivos titulares.
      </p>

      <h2>4. Responsabilidad</h2>
      <p>
        La titular procura mantener la información del sitio actualizada y en buen estado de funcionamiento, pero no garantiza
        la ausencia de errores, interrupciones o incidencias técnicas.
      </p>
      <p>
        Tampoco se hace responsable del contenido, disponibilidad o políticas de privacidad de páginas externas a las que se
        pueda acceder mediante enlaces desde este sitio.
      </p>

      <h2>5. Legislación aplicable</h2>
      <p>Este sitio web se rige por la legislación española y europea que resulte aplicable.</p>
      <p>
        Para cualquier consulta relacionada con el contenido de este sitio, puedes contactar a través de: <Mail />
      </p>
    </LegalPage>
  );
}

export function Privacidad() {
  return (
    <LegalPage title="Política de privacidad" updated="1 de diciembre de 2026">
      <p className="fv-legal-lede">
        Esta política explica cómo se tratan los datos personales de las personas que visitan este portfolio o se ponen en
        contacto conmigo a través de él.
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Responsable: Alicia Pérez.</li>
        <li>Correo electrónico: <Mail />.</li>
        <li>País: España.</li>
      </ul>

      <h2>2. Datos personales recogidos</h2>
      <p>A través del formulario de contacto pueden recogerse los siguientes datos:</p>
      <ul>
        <li>Nombre.</li>
        <li>Dirección de correo electrónico.</li>
        <li>Contenido del mensaje.</li>
      </ul>
      <p>Estos datos son facilitados voluntariamente por la persona que utiliza el formulario para ponerse en contacto.</p>
      <p>
        Los proveedores de alojamiento y del formulario también pueden tratar información técnica necesaria para prestar sus
        servicios, como registros de conexión y datos de funcionamiento.
      </p>

      <h2>3. Finalidad del tratamiento</h2>
      <p>Los datos facilitados mediante el formulario se utilizarán exclusivamente para:</p>
      <ul>
        <li>Recibir y gestionar consultas.</li>
        <li>Responder a los mensajes recibidos.</li>
        <li>Mantener comunicaciones relacionadas con el motivo del contacto.</li>
      </ul>
      <p>Los datos no se utilizarán para enviar comunicaciones comerciales no solicitadas ni para elaborar perfiles.</p>

      <h2>4. Base jurídica del tratamiento</h2>
      <p>
        La base jurídica del tratamiento es el interés legítimo de la responsable en atender y responder a las comunicaciones
        recibidas.
      </p>
      <p>
        Cuando la consulta esté relacionada con una posible contratación o colaboración profesional, también podrá aplicarse
        la adopción de medidas precontractuales solicitadas por la persona interesada.
      </p>

      <h2>5. Proveedores y destinatarios</h2>
      <p>Este sitio web utiliza los siguientes proveedores tecnológicos:</p>
      <h3>GitHub Pages</h3>
      <p>
        Servicio utilizado para alojar y publicar este portfolio. GitHub puede tratar información técnica relacionada con el
        acceso y funcionamiento del sitio conforme a sus propias condiciones y políticas.
      </p>
      <h3>Formspree</h3>
      <p>
        Servicio utilizado para gestionar el envío de los mensajes del formulario de contacto. Los datos introducidos en el
        formulario se transmiten a Formspree para que el mensaje pueda ser procesado y entregado a su destinataria.
      </p>
      <p>
        Estos proveedores pueden tratar datos desde ubicaciones situadas fuera del Espacio Económico Europeo. Cuando se
        produzcan transferencias internacionales, deberán contar con las garantías y mecanismos exigidos por la normativa
        aplicable.
      </p>
      <p>No se venden ni se ceden datos personales a terceros con fines comerciales.</p>

      <h2>6. Plazo de conservación</h2>
      <p>
        Los mensajes recibidos se conservarán durante el tiempo necesario para atender la consulta y mantener la comunicación
        correspondiente.
      </p>
      <p>
        Una vez finalizada, los datos se eliminarán cuando dejen de ser necesarios, salvo que exista una obligación legal o
        una posible responsabilidad que justifique su conservación durante un plazo adicional.
      </p>
      <p>Los registros técnicos se conservarán según los plazos y criterios establecidos por los proveedores tecnológicos.</p>

      <h2>7. Derechos de las personas usuarias</h2>
      <p>Las personas interesadas pueden ejercer los siguientes derechos en relación con sus datos personales:</p>
      <ul>
        <li><strong>Acceso:</strong> conocer qué datos personales se están tratando.</li>
        <li><strong>Rectificación:</strong> solicitar la corrección de datos inexactos.</li>
        <li><strong>Supresión:</strong> solicitar la eliminación de sus datos.</li>
        <li><strong>Oposición:</strong> oponerse a determinados tratamientos.</li>
        <li><strong>Limitación:</strong> solicitar que se limite el tratamiento en los supuestos previstos legalmente.</li>
        <li><strong>Portabilidad:</strong> solicitar sus datos en los casos en que resulte aplicable.</li>
      </ul>
      <p>
        Para ejercer estos derechos, puedes enviar una solicitud a: <Mail />
      </p>
      <p>
        También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD), a través de{" "}
        <a href="https://www.aepd.es" target="_blank" rel="noreferrer">www.aepd.es</a>, si consideras que el tratamiento de tus
        datos no se ajusta a la normativa.
      </p>

      <h2>8. Cookies y tecnologías de seguimiento</h2>
      <p>
        Este portfolio no utiliza herramientas de analítica, publicidad ni seguimiento del comportamiento de las personas
        visitantes, ni instala cookies con esas finalidades.
      </p>
      <p>
        Los proveedores tecnológicos externos podrían utilizar tecnologías técnicas necesarias para prestar sus servicios, de
        acuerdo con sus propias políticas.
      </p>

      <h2>9. Enlaces externos</h2>
      <p>Este portfolio puede incluir enlaces a plataformas externas, como GitHub o LinkedIn.</p>
      <p>
        Al acceder a ellas, la persona usuaria queda sujeta a las condiciones y políticas de privacidad de cada plataforma. La
        titular de este sitio no controla los tratamientos de datos realizados por dichos servicios.
      </p>

      <h2>10. Seguridad</h2>
      <p>
        Se adoptan medidas razonables para proteger los datos personales frente a accesos no autorizados, pérdida, alteración
        o divulgación indebida.
      </p>
      <p>No obstante, ningún sistema de transmisión o almacenamiento de información puede garantizar una seguridad absoluta.</p>

      <h2>11. Actualizaciones</h2>
      <p>
        Esta política podrá modificarse para adaptarse a cambios normativos, técnicos o a la incorporación de nuevos servicios
        en el sitio web.
      </p>
      <p>Cualquier modificación se publicará en esta misma página.</p>
      <p>
        Para cualquier consulta relacionada con la privacidad, puedes escribir a <Mail />.
      </p>
    </LegalPage>
  );
}
