/*
  INVITADO DEL ENLACE

  - Real:    solysantinoscasamos.innube.online/?code=k7m2xq9rtb4w
             El nombre, los pases y la respuesta que ya envió llegan de Invite (src/invite.ts).
  - Ejemplo: solysantinoscasamos.innube.online/invitado-de-ejemplo (src/invitados.json)
             Para mostrar la tarjeta: los formularios responden, pero no guardan nada.
  - Fotos:   solysantinoscasamos.innube.online/?subir-fotos (el QR de /pantalla)
             Va directo a subir fotos con el código que este celular recuerda de cuando
             el invitado abrió su enlace personal.
  - Sin código: saludo general; en lugar de los formularios se pide abrir el enlace personal.
*/
import { computed, reactive, ref } from "vue";
import { boda } from "@/datos";
import lista from "@/invitados.json";
import { ErrorInvite, invite, type Respuesta } from "@/invite";

type Estado = "cargando" | "listo" | "ejemplo" | "sin-codigo" | "error";

const aEnlace = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const invitado = reactive({
  estado: "sin-codigo" as Estado,
  codigo: "",
  nombre: "",
  pases: 0,
  respuesta: "pending" as Respuesta["status"],
  asistentes: 0,
  mensaje: "",
  /* desde cuándo se pueden subir fotos (milisegundos; 0 = siempre) */
  fotosDesde: 0,
  /* cuándo termina la boda (milisegundos; 0 = sin hora de fin) */
  finFiesta: 0,
});

const ahora = ref(Date.now());
setInterval(() => (ahora.value = Date.now()), 30_000);

/* ¿ya se pueden subir fotos? */
export const fotosAbiertas = computed(() => ahora.value >= invitado.fotosDesde);
/* durante la boda se muestra el botón fijo "Sube tus fotos" (solo a invitados reales) */
export const enFiesta = computed(
  () => invitado.estado === "listo" && fotosAbiertas.value && (!invitado.finFiesta || ahora.value < invitado.finFiesta),
);

export function guardarRespuesta(r: Respuesta) {
  invitado.nombre = r.name;
  invitado.pases = r.passes;
  invitado.respuesta = r.status;
  invitado.asistentes = r.attendees;
  invitado.mensaje = r.message ?? "";
}

/* llegó escaneando el QR de la pantalla del evento */
const parametros = new URLSearchParams(location.search);
export const vieneDelQr = parametros.has("subir-fotos");

const RECUERDO = "solysanti:codigo";
function recordar(codigo: string) {
  try {
    localStorage.setItem(RECUERDO, codigo);
  } catch {
    /* sin almacenamiento: el QR pedirá abrir el enlace personal */
  }
}
function recordado() {
  try {
    return localStorage.getItem(RECUERDO) ?? "";
  } catch {
    return "";
  }
}

const espera = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

export async function cargarInvitado() {
  invitado.estado = "cargando";
  // si falla la conexión se intenta 3 veces antes de avisar
  for (let intento = 1; ; intento++) {
    try {
      const { event, guest, photosOpenAt } = await invite.leer(invitado.codigo);
      guardarRespuesta(guest);
      // la tarjeta abre las fotos boda.fotosHorasAntes antes del evento, nunca antes que Invite
      const inicio = Date.parse(event.startsAt ?? "") - boda.fotosHorasAntes * 3600_000 || 0;
      invitado.fotosDesde = Math.max(inicio, Date.parse(photosOpenAt ?? "") || 0);
      invitado.finFiesta = Date.parse(event.endsAt ?? "") || 0;
      invitado.estado = "listo";
      recordar(invitado.codigo);
      return;
    } catch (e) {
      const estado = e instanceof ErrorInvite ? e.estado : 0;
      if (estado === 404) {
        invitado.estado = "sin-codigo";
        return;
      }
      if (intento === 3 || (estado >= 400 && estado < 500)) {
        console.error("Invite:", e);
        invitado.estado = "error";
        return;
      }
      await espera(1000 * intento);
    }
  }
}

function iniciar() {
  invitado.codigo = parametros.get("code")?.trim() || (vieneDelQr ? recordado() : "");
  if (invitado.codigo) {
    void cargarInvitado();
    return;
  }
  let ruta = location.pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
  // el enlace viejo (dima0830.github.io/solysanti/) llega como /solysanti/: se ignora esa carpeta
  if (ruta === "solysanti") {
    ruta = "";
    history.replaceState(null, "", "/" + location.search + location.hash);
  }
  const ejemplo = lista.find((i) => aEnlace(i.nombre) === ruta.toLowerCase());
  if (ejemplo) Object.assign(invitado, { estado: "ejemplo", nombre: ejemplo.nombre, pases: ejemplo.pases });
}

iniciar();

/* Lo que se hace con los formularios en el enlace de ejemplo: simular el envío */
export const simular = () => espera(900);
