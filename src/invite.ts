/*
  API DE INVITE (documentación: https://invite.innube.online/docs)
  Guarda confirmaciones, canciones y fotos. El código de cada invitado llega en su
  enlace (?code=…): quien lo tenga puede responder por él, así que los códigos
  NUNCA se escriben en este proyecto (el repositorio es público).
*/
const API = import.meta.env.VITE_INVITE_API || "https://invite.innube.online/api/public";

export interface Respuesta {
  name: string;
  passes: number;
  status: "pending" | "confirmed" | "declined";
  attendees: number;
  message: string | null;
}

export interface Invitacion {
  event: { startsAt: string | null; endsAt: string | null };
  guest: Respuesta;
  photosOpenAt: string | null;
}

export interface FotoPantalla {
  id: string;
  url: string;
  uploadedBy: string;
  caption: string | null;
}

/* Error con un mensaje en español que se puede mostrar al invitado. estado 0 = sin conexión */
export class ErrorInvite extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.estado = estado;
  }
}

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(API + ruta, opciones);
  } catch {
    throw new ErrorInvite("No pudimos conectarnos. Revisa tu internet e intenta nuevamente.", 0);
  }
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok || !datos) {
    // los errores del servidor (5xx) no traen un mensaje pensado para el invitado
    const propio = respuesta.status >= 400 && respuesta.status < 500 ? datos?.message : "";
    throw new ErrorInvite(propio || "No pudimos guardar en este momento. Por favor intenta nuevamente.", respuesta.status);
  }
  return datos as T;
}

const enviar = <T>(ruta: string, cuerpo: unknown) =>
  pedir<T>(ruta, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });

const base = (codigo: string) => `/invitations/${encodeURIComponent(codigo)}`;

export const invite = {
  /* fotos aprobadas, solo para la pantalla del evento (src/views/pantalla.vue) */
  fotosPantalla: (clave: string) => pedir<{ photos: FotoPantalla[] }>(`/screens/${encodeURIComponent(clave)}/photos`),
  leer: (codigo: string) => pedir<Invitacion>(base(codigo)),
  confirmar: (codigo: string, r: { status: "confirmed" | "declined"; attendees?: number; message?: string }) =>
    enviar<Respuesta>(`${base(codigo)}/rsvp`, r),
  sugerirCancion: (codigo: string, c: { title: string; artist?: string }) => enviar<unknown>(`${base(codigo)}/songs`, c),
  subirFoto: async (codigo: string, archivo: File) => {
    const cuerpo = new FormData();
    cuerpo.append("photos", await prepararFoto(archivo));
    return pedir<{ uploaded: number }>(`${base(codigo)}/photos`, { method: "POST", body: cuerpo });
  },
};

/*
  Las fotos se reducen antes de subir (lado mayor de 2560 px, JPEG): suben rápido desde
  el celular y las HEIC del iPhone, que Invite no admite, salen convertidas.
*/
const MAX_LADO = 2560;
const MAX_FOTO = 15 * 1024 * 1024;
const ADMITIDAS = ["image/jpeg", "image/png", "image/webp"];

async function prepararFoto(archivo: File): Promise<File> {
  try {
    const imagen = await createImageBitmap(archivo);
    const escala = Math.min(1, MAX_LADO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    imagen.close();
    const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.85));
    if (!blob) throw new Error("No se pudo reducir");
    return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    // no se pudo reducir: se envía tal cual si Invite la admite
    if (!ADMITIDAS.includes(archivo.type)) throw new ErrorInvite(`"${archivo.name}" no es una foto JPG, PNG o WebP.`, 415);
    if (archivo.size > MAX_FOTO) throw new ErrorInvite(`"${archivo.name}" pesa más de 15 MB.`, 413);
    return archivo;
  }
}
