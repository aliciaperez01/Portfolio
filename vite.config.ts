// Configuración propia de Vite (sustituye a @lovable.dev/vite-tanstack-config).
// Orden de plugins recomendado por TanStack Start: rutas de tsconfig, Tailwind,
// TanStack Start, Nitro (servidor de producción) y, al final, React.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig({
  // 3001: el 3000 lo usa otro proyecto. Si también estuviera ocupado, Vite toma el siguiente libre.
  server: { port: 3001 },
  // GitHub Pages publica el repo «Portfolio» en aliciaperez01.github.io/Portfolio/ (con mayúscula: Pages distingue): todo cuelga de esa ruta
  base: "/Portfolio/",
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    // GitHub Pages solo sirve archivos: en la compilación se genera el HTML de cada página (prerender),
    // siguiendo los enlaces desde la portada (/, /aviso-legal y /privacidad), cada una en su carpeta con index.html
    tanstackStart({ prerender: { enabled: true, crawlLinks: true, autoSubfolderIndex: true, failOnError: true } }),
    nitro(),
    viteReact(),
  ],
});
