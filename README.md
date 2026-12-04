# Alicia Pérez — Portfolio

Portfolio personal de **Alicia Pérez**, desarrolladora frontend junior con base full stack (Sevilla).
Diseñado y programado desde cero: es, a la vez, carta de presentación y proyecto de frontend.

---

## 1. Concepto: «Herbario de luz»

El portfolio parte de una idea: **la naturaleza y la tecnología crecen juntas**. Igual que un herbario guarda
plantas con su etiqueta, esta web guarda proyectos y trayectoria, pero las plantas están **hechas de código**.

- **Flores de marcas.** Las flores no son imágenes: se dibujan en `canvas` con miles de pequeñas marcas
  (cruces, puntos y guiones), como un grabado digital. Los caracteres son materia gráfica que construye
  volumen, luz y profundidad, no un adorno ni una estética de terminal.
- **Una flor que abre la página.** En el Hero, el nombre convive con una flor viva: sus pistilos pasan por
  delante de las letras, el viento arrastra marcas y hojas, y el tallo se convierte en **micelio**.
- **El micelio como hilo conductor.** Una red de filamentos en tres planos recorre las secciones (Sobre mí,
  Trayectoria, Proyectos) y termina en la raíz del **lirio de los valles** de Contacto. Es la metáfora de las
  conexiones: lo que aprendo y lo que hago está unido por debajo.
- **El cierre: un lirio y unas setas.** En Contacto, el lirio empieza en brote y se abre con el scroll hasta
  el botón de enviar; a sus pies brotan setas *Amanita muscaria* (que en la naturaleza viven asociadas al
  micelio). Al enviar un mensaje sueltan esporas.
- **Dos especies como sistema.** La flor del Hero es la protagonista; el lirio de los valles es la firma:
  logo, favicon y cierre de Contacto.
- **Noche y día.** El modo oscuro es el predeterminado. El interruptor de tema es una pequeña escena: al
  anochecer el sol se pone, sube la luna y unas margaritas se cierran y caen dormidas.

### Identidad visual

| | |
|---|---|
| **Tipografía** | Fraunces (titulares, editorial) y Space Grotesk (interfaz y textos) |
| **Paleta** | Papel `#F1EFE2`, sotobosque `#1E2A22`, noche `#141C17`, crema `#EDE8D2`, verde lirio `#2F5A3B`, musgo `#4A5A45`, liquen `#B8BCA0`, iris `#8C96C8`, pizarra `#446E82`, lima `#D6DB8C`, rubor `#C99A97`, polen `#C2562E` |
| **Materiales** | Marcas de grabado, cristal líquido con iridiscencia (píldoras, menú móvil, interruptores), doble filete de lámina de herbario (retrato) |
| **Tono** | Editorial y cercano: frases cortas, en primera persona, sin exagerar lo aportado en cada proyecto |

---

## 2. Estructura de la página

| Sección | Contenido |
|---|---|
| **Inicio** | Nombre, flor viva, puesto («Desarrolladora frontend junior · Sevilla»), áreas y accesos a Proyectos y Contacto |
| **01 · Sobre mí** | Retrato sobre una textura holográfica con doble filete, presentación e intereses |
| **02 · Trayectoria** | Experiencia, formación (bootcamp de The Bridge con sus credenciales verificables y curso de Big Data de EXES, en curso) y aptitudes |
| **03 · Proyectos** | Tarjetas «cartel» con el estilo de cada proyecto: captura, resumen, mi papel, tecnologías, web y código |
| **04 · Contacto** | Email que se copia al portapapeles, LinkedIn, GitHub y formulario (Formspree) |
| **Pie** | Derechos, Aviso legal y Política de privacidad |

En **móvil** la página se reordena por prioridad (Proyectos primero), con carrusel de proyectos, acordeones en
Trayectoria, barra inferior de accesos rápidos, índice de progreso en forma de rama y menú de cristal.

### Proyectos que se muestran

| Proyecto | Tipo | Mi papel |
|---|---|---|
| **FrameWave** | Personal | Explorador cinematográfico sobre la API de TMDB (JavaScript, Leaflet, Chart.js) |
| **Este portfolio** | Personal | Diseño, dirección visual y desarrollo frontend (React, TypeScript, Canvas) |
| **Loopstock** | The Bridge, en pareja | Módulo de productos de la API REST, stock, dashboard y documentación Swagger |
| **Overlook** | Proyecto final, en equipo | Dirección de diseño: identidad y sistema de diseño de las dos caras (Mirador y Bosque) |
| **Flow** | Personal, en desarrollo | SaaS de servicios técnicos de principio a fin: especificación, base de datos, roles, identidad visual y tests (repositorio privado) |
| **ALTERN//LIFE** | Proyecto creativo, en desarrollo | Narrativa y dirección visual de un videojuego |

---

## 3. Decisiones técnicas

### Tecnologías

- **TanStack Start** (React 19 + TypeScript) sobre **Vite**, con enrutado por archivos.
- **Tailwind CSS v4** y una hoja de estilos propia (`src/styles.css`) con los tokens de los dos temas.
- **Canvas 2D** sin librerías para las flores, el micelio, el lirio y las setas.
- **Formspree** para el formulario de contacto (sin servidor propio).
- **Vitest** y Testing Library para las pruebas.

### Animación y rendimiento

- Los motores de canvas arrancan cuando el navegador queda libre (`requestIdleCallback`); mientras, un punto de luz
  ocupa el lugar de la flor y el texto del Hero entra con una coreografía solo de opacidad y `transform`.
- Cada lienzo se anima solo cuando está **a la vista** (`IntersectionObserver`) y con la pestaña visible.
- La flor del Hero **no redibuja durante el scroll** y la resolución baja sola si un dispositivo va lento.
- El lirio de Contacto se abre según el **progreso del scroll** (posiciones medidas al redimensionar; con el
  scroll solo se lee `scrollY`) y, en reposo, dibuja a la mitad de fotogramas.
- Un botón en la cabecera **pausa todas las animaciones**; la elección se guarda en el navegador.
- El cambio de tema usa **View Transitions**: el tema nuevo se revela en un círculo desde el interruptor.
- En pantallas táctiles el micelio no va fijo a la pantalla (redibujar en cada scroll llegaba tarde y daba saltos):
  son tres lienzos dentro de la página (fondo, foco y cerca). El fondo y el de cerca se desplazan con una animación
  CSS ligada al scroll (`animation-timeline: scroll()`), que mueve el navegador sin JavaScript: la misma perspectiva
  que en escritorio. Para verlo en el ordenador: `?franja` en la URL.
- Imágenes en WebP con `srcset`, fuentes que no bloquean la carga y fuentes de respaldo ajustadas a las métricas
  de Fraunces y Space Grotesk (sin saltos al cargar).
- Sin `mask-image` CSS sobre lienzos (frenaba el scroll).

### Accesibilidad

- Navegación completa con teclado y foco visible; menú móvil que se cierra con Escape y devuelve el foco.
- Textos alternativos en imágenes; las ilustraciones decorativas van ocultas a lectores de pantalla.
- Respeta `prefers-reduced-motion`: sin animaciones ni transiciones de tema.
- Formulario con validación accesible (`aria-invalid`, mensajes de error asociados, estado anunciado).
- Áreas táctiles de 44 px como mínimo y campos de 16 px o más (evita el zoom automático en iOS).

### Contenido sin inventar

Todo el contenido vive en `src/components/portfolio/content.ts`. Cada proyecto indica **solo lo que hice yo**,
según la documentación de cada proyecto. Las credenciales de The Bridge enlazan a su verificación oficial.

---

## 4. Dónde está cada cosa

| Ruta | Contenido |
|---|---|
| `src/components/portfolio/content.ts` | Todo el texto: secciones, experiencia, formación, credenciales, aptitudes, proyectos y contacto |
| `src/components/portfolio/Flores.tsx` | Hero, Sobre mí (retrato), lirio y setas de Contacto, capa del micelio |
| `src/components/portfolio/flores/engine.js` | Motor de las flores: flor del Hero, lirio, setas y esporas |
| `src/components/portfolio/flores/micelio.js` | Red de micelio en tres planos que conecta las secciones |
| `src/components/portfolio/flores/motion.ts` | Estado compartido de pausa y de tema para los lienzos |
| `src/components/portfolio/flores/contacto.ts` | Avisos del formulario al lirio y las setas (escribir, enviar, enviado) |
| `src/components/portfolio/Sections.tsx` | Trayectoria, Proyectos, Contacto, barra móvil y pie |
| `src/components/portfolio/Header.tsx` | Cabecera, interruptor de tema, pausa, menú móvil e índice de progreso |
| `src/components/portfolio/ContactForm.tsx` | Formulario de contacto (Formspree) |
| `src/components/portfolio/Legal.tsx` | Páginas de Aviso legal y Política de privacidad |
| `src/components/portfolio/pillGlow.ts` | Brillo de las píldoras de cristal que sigue al puntero |
| `src/routes/` | Rutas: `/`, `/aviso-legal` y `/privacidad`. `routeTree.gen.ts` se genera solo |
| `src/styles.css` | Tokens de color, tipografía, componentes y animaciones CSS |
| `public/` | Favicon, imagen para compartir, retrato, capturas de proyectos e insignias |
| `scripts/descargar-insignias.mjs` | Descarga las insignias oficiales de The Bridge (Open Badges v2) |

---

## 5. Desarrollo local

```sh
npm install
npm run dev        # http://localhost:3001
npm run build      # versión de producción
npm run test
npm run lint
```

Variable opcional: `VITE_CONTACT_ENDPOINT` cambia el destino del formulario (por defecto, el formulario de
Formspree del portfolio). Ese formulario solo acepta envíos desde `aliciaperez01.github.io`, así que desde
`localhost` responde 403 a propósito. Lleva un campo trampa para bots (`_gotcha`).

---

## 6. Publicación (GitHub Pages)

La web se publica en **https://aliciaperez01.github.io/** desde el repositorio `aliciaperez01.github.io` (base de Vite `/`).

- `npm run build` genera el HTML de cada página (prerender de TanStack Start: `/`, `/aviso-legal` y
  `/privacidad`) en `.output/public`. No hace falta servidor.
- `.github/workflows/deploy.yml` compila y publica en cada `push` a `main` (en *Settings → Pages*, la fuente
  debe ser «GitHub Actions»). Añade un `404.html` y un `.nojekyll`.

---

## 7. Historia

La base se generó con Lovable y se exportó. El proyecto ya no depende de Lovable: la configuración de Vite,
el diseño, los componentes, las animaciones y la documentación son propios.
