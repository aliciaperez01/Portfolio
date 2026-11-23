// Página de error 500 renderizada en el servidor, con la identidad del portfolio.
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>La página no se ha cargado — Alicia Pérez</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 16px/1.6 "Space Grotesk", system-ui, sans-serif; background: #F1EFE2; color: #1E2A22; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      main { max-width: 28rem; text-align: center; }
      h1 { font-family: "Fraunces", Georgia, serif; font-weight: 400; font-size: 2rem; margin: 0 0 .5rem; }
      p { color: #2F5A3B; margin: 0 0 1.5rem; }
      .acciones { display: flex; gap: .75rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: .6rem 1.25rem; border-radius: 999px; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid #2F5A3B; background: transparent; color: #1E2A22; }
      .principal { background: #2F5A3B; color: #F1EFE2; }
      :focus-visible { outline: 2px solid #9C4422; outline-offset: 3px; }
      @media (prefers-color-scheme: dark) {
        body { background: #141C17; color: #EDE8D2; } p { color: #B8BCA0; }
        a, button { border-color: #B8BCA0; color: #EDE8D2; } .principal { background: #EDE8D2; color: #141C17; }
        :focus-visible { outline-color: #E58A5C; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>La página no se ha cargado</h1>
      <p>Algo ha fallado. Puedes volver a intentarlo o ir al inicio.</p>
      <div class="acciones">
        <button class="principal" onclick="location.reload()">Reintentar</button>
        <a href="/">Ir al inicio</a>
      </div>
    </main>
  </body>
</html>`;
}
