/*
  ENLACES SIN "?" PARA CADA INVITADO
  Después de compilar, crea dist/<enlace>/index.html para cada invitado de src/invitados.json.
  Así solysantinoscasamos.innube.online/familia-gomez abre directo (respuesta 200, con la
  foto de vista previa en WhatsApp) y los pases salen de la lista, no del enlace.
*/
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const invitados = JSON.parse(readFileSync("src/invitados.json", "utf8"));
const slug = (t) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const vistos = new Set();
for (const i of invitados) {
  const s = i.enlace || slug(i.nombre);
  if (vistos.has(s)) throw new Error(`Enlace repetido: ${s}`);
  vistos.add(s);
  mkdirSync(`dist/${s}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${s}/index.html`);
}
// la pantalla del evento: misma app, oculta para los buscadores
mkdirSync("dist/pantalla", { recursive: true });
writeFileSync(
  "dist/pantalla/index.html",
  readFileSync("dist/index.html", "utf8").replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />'),
);
console.log(`Páginas de invitados: ${invitados.length}`);
