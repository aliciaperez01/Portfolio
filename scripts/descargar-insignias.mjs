// Descarga las imágenes de las tres insignias de The Bridge (Open Badges v2)
// y las guarda en public/insignias/. Uso: node scripts/descargar-insignias.mjs
import { mkdir, writeFile } from "node:fs/promises";

const BASE = "https://campusvirtual.thebridge.tech/badges/assertion.php";
const INSIGNIAS = [
  { archivo: "credencial-01-ia-calidad-seguridad", hash: "95f652a22933ddca36a0c9b824171fafab2eea09" },
  { archivo: "credencial-02-javascript-avanzado", hash: "6832b7c137b6fb9c17d16d2a8fcf4343906702ac" },
  { archivo: "credencial-03-fundamentos-web", hash: "11be7fb8c2add08bb1ce9e4568e7b31e40972377" },
];

const extensiones = { "image/png": "png", "image/svg+xml": "svg", "image/jpeg": "jpg" };

async function obtenerImagen(valor) {
  const fuente = typeof valor === "object" && valor !== null ? valor.id : valor;
  if (typeof fuente !== "string") throw new Error("La insignia no trae imagen");

  if (fuente.startsWith("data:")) {
    const [cabecera, datos] = fuente.split(",");
    const tipo = cabecera.slice(5).split(";")[0];
    return { tipo, bytes: Buffer.from(datos, "base64") };
  }

  const respuesta = await fetch(fuente);
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al descargar ${fuente}`);
  return {
    tipo: respuesta.headers.get("content-type")?.split(";")[0] ?? "image/png",
    bytes: Buffer.from(await respuesta.arrayBuffer()),
  };
}

await mkdir("public/insignias", { recursive: true });

for (const { archivo, hash } of INSIGNIAS) {
  const url = `${BASE}?b=${hash}&obversion=2`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} en ${url}`);
  const asercion = await respuesta.json();

  let imagen = asercion.image;
  if (!imagen && typeof asercion.badge === "object") imagen = asercion.badge.image;
  if (!imagen && typeof asercion.badge === "string") {
    const clase = await (await fetch(asercion.badge)).json();
    imagen = clase.image;
  }

  const { tipo, bytes } = await obtenerImagen(imagen);
  const destino = `public/insignias/${archivo}.${extensiones[tipo] ?? "png"}`;
  await writeFile(destino, bytes);
  console.log(`✓ ${destino} (${Math.round(bytes.length / 1024)} KB)`);
}
