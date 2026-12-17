/*
  INVITADO DEL ENLACE (entrada personalizada de la Premium)

  Enlace principal (sin "?"): solysantinoscasamos.innube.online/familia-gomez
  → busca "familia-gomez" en src/invitados.json y toma de ahí el nombre y los pases.

  También entiende los enlaces viejos, igual que la invitación del IMA:
  - Amigable:  andreayjuan.innube.online/?familia-rodríguez&pases=2   → "Familia Rodríguez", 2 pases
  - Libre:     andreayjuan.innube.online/?para=Tía+Carmen&pases=1
  - Sin nombre (andreayjuan.innube.online): la entrada saluda de forma general y no muestra pases.
  "cupos" funciona igual que "pases".
*/

import lista from "@/invitados.json";

type Invitado = { nombre: string; pases: number; enlace?: string };

const aEnlace = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const MINUSCULAS = new Set(["de", "del", "la", "las", "los", "y", "e"]);

const limpiar = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim().slice(0, 40);

function bonito(texto: string): string {
  return texto
    .split(/[-+_.\s]+/)
    .filter(Boolean)
    .map((p, i) => {
      const min = p.toLocaleLowerCase("es");
      return i > 0 && MINUSCULAS.has(min) ? min : min.charAt(0).toLocaleUpperCase("es") + min.slice(1);
    })
    .join(" ");
}

function leer() {
  // 1) enlace limpio: /familia-gomez
  let ruta = location.pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
  // el enlace viejo (dima0830.github.io/solysanti/?…) llega como /solysanti/?…: se ignora
  // esa carpeta y se lee el "?" de siempre
  if (ruta === "solysanti") {
    ruta = "";
    history.replaceState(null, "", "/" + location.search + location.hash);
  }
  if (ruta) {
    let s = ruta;
    try {
      s = decodeURIComponent(ruta);
    } catch {
      /* se usa tal cual */
    }
    const enlace = aEnlace(s);
    const hallado = (lista as Invitado[]).find((i) => (i.enlace || aEnlace(i.nombre)) === enlace);
    if (hallado) return { nombre: limpiar(hallado.nombre), pases: hallado.pases > 0 ? hallado.pases : 0 };
    // un enlace que no está en la lista: saludo general (nunca un nombre inventado)
    return { nombre: "", pases: 0 };
  }

  // 2) enlaces con "?"
  const crudo = location.search.slice(1);
  const partes = crudo ? crudo.split("&") : [];
  const q = new URLSearchParams(partes.filter((p) => p.includes("=")).join("&"));
  let slug = partes.find((p) => p && !p.includes("=")) ?? "";
  try {
    slug = decodeURIComponent(slug);
  } catch {
    /* se usa tal cual */
  }
  const nombre = limpiar(q.get("para")) || limpiar(bonito(slug));
  const pases = Number(q.get("pases") ?? q.get("cupos"));
  return { nombre, pases: Number.isInteger(pases) && pases > 0 && pases < 50 ? pases : 0 };
}

export const invitado = leer();
