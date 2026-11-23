# Alicia Pérez — Portfolio

Portfolio personal: desarrollo web · creatividad digital.

## Tecnologías

- TanStack Start (React 19, TypeScript) sobre Vite
- Tailwind CSS v4 con variables CSS propias (paleta crema, lavanda, salvia, ciruela, carbón y terracota)
- Tipografías: Fraunces (titulares) y Space Grotesk (interfaz)
- Vitest + Testing Library

## Desarrollo local

```sh
bun install        # o npm install
bun run dev        # http://localhost:3000
bun run build      # versión de producción
bun run test
bun run lint
```

## Dónde está cada cosa

| Ruta | Contenido |
|---|---|
| `src/components/portfolio/content.ts` | Todo el contenido: secciones, proyectos, habilidades, credenciales y contacto. Los campos vacíos se muestran como «Por completar», así nunca se inventa nada |
| `src/components/portfolio/` | Componentes de las secciones, sistema orbital y cabecera |
| `src/styles.css` | Tokens de color de los temas claro y oscuro, tipografía y utilidades |
| `src/routes/` | Rutas (enrutado por archivos de TanStack Start). `routeTree.gen.ts` se genera solo: no se edita a mano |

## Historia

La base se generó con Lovable y se exportó. El proyecto ya no depende de Lovable: la configuración de Vite, el informe de errores y la documentación son propios.
