<template>
  <!--
    ENTRADA PERSONALIZADA "EL ORQUIDEARIO": las puertas de vidrio cerradas con un
    letrero colgante; en el letrero (que viene en blanco en la foto) se escriben el
    monograma S&S y el nombre del invitado (sale del enlace, ver src/invitado.ts).
    Al tocar, las puertas se abren desde el centro y la escena avanza hacia el
    pasillo de orquídeas; luego aparecen "Abrir invitación" y "Guardar mi invitación".

    Las dos fotos tienen el MISMO encuadre (1080×1920): la de puertas cerradas se
    "corta" desde el centro con una máscara animada. Las posiciones del letrero
    están en % de la foto (LETRERO más abajo).
  -->
  <Transition name="salir">
    <div v-if="visible" class="entrada" role="dialog" aria-modal="true" aria-label="Entrada a la invitación">
      <div class="escenario" :class="{ abierta }">
        <!-- marco con la proporción exacta de la foto, cubriendo la pantalla -->
        <div class="marco">
          <div class="escena">
            <img class="foto" :src="abiertoUrl" alt="" />
            <img class="foto cerrada" :src="cerradoUrl" alt="" />

            <!-- lo que va "impreso" en el letrero de la foto -->
            <div class="letrero" aria-hidden="true">
              <span class="monograma mono-letrero"></span>
              <p class="letrero-nombre" :style="{ fontSize: tamanoNombre }">{{ invitado.nombre || "Bienvenidos" }}</p>
            </div>
          </div>
        </div>

        <!-- rótulo arriba: quién invita -->
        <p class="arriba" aria-hidden="true">
          <span>{{ invitado.nombre ? "Una invitación especial de" : "Bienvenidos a la boda de" }}</span>
          <strong>{{ NOVIOS }}</strong>
        </p>

        <button v-if="!abierta" type="button" class="toque" aria-label="Abrir las puertas" @click="abrir"></button>
        <p class="pista" aria-hidden="true">Toca para entrar</p>

        <div class="bienvenida">
          <p class="antes">{{ invitado.nombre ? "Bienvenidos a nuestra boda" : "Bienvenidos a la boda de" }}</p>
          <p class="nombre">{{ invitado.nombre || NOVIOS }}</p>
          <p v-if="invitado.pases" class="pases">{{ textoPases }}</p>
          <div class="acciones">
            <button type="button" class="boton principal" @click="entrar">Abrir invitación</button>
            <button type="button" class="boton secundario" :disabled="guardando" @click="guardar">
              {{ guardando ? "Preparando…" : "Guardar mi invitación" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import cerradoUrl from "@/assets/images/orquideario-cerrado.webp";
import abiertoUrl from "@/assets/images/orquideario-abierto.webp";
import monogramaUrl from "@/assets/images/monograma.png";
import { invitado } from "@/invitado";
import { boda } from "@/datos";

const NOVIOS = `${boda.novia} & ${boda.novio}`;
const FECHA = `${boda.diaSemana} ${boda.dia} de ${boda.mes.toLowerCase()} de ${boda.anio}`;
const LUGAR = `${boda.lugar} · ${boda.lugarDetalle.split(",")[0]}`;

/* letrero en blanco de la foto, en % (x, y, ancho, alto) */
const LETRERO = { x: 0.381, y: 0.5055, ancho: 0.238, alto: 0.0963 };

const visible = ref(true);
const abierta = ref(false);
const guardando = ref(false);

const textoPases = computed(() =>
  invitado.pases === 1 ? "Reservamos 1 lugar para ti" : `Reservamos ${invitado.pases} lugares para ustedes`,
);

/* el nombre se achica si es largo, para que quepa en el letrero */
const tamanoNombre = computed(() => {
  const largo = (invitado.nombre || "Bienvenidos").length;
  return `${Math.min(4.2, (4.0 * 13) / Math.max(largo, 1))}cqw`;
});

onMounted(() => document.documentElement.classList.add("con-entrada"));
onBeforeUnmount(() => document.documentElement.classList.remove("con-entrada"));

function abrir() {
  abierta.value = true;
  navigator.vibrate?.(25);
  // el toque del invitado permite arrancar el sonido: suena la marcha nupcial mientras se abren las puertas
  window.dispatchEvent(new CustomEvent("invitacion:marcha"));
}

function entrar() {
  // al abrir la invitación entra la canción de los novios
  window.dispatchEvent(new CustomEvent("invitacion:musica"));
  visible.value = false;
  document.documentElement.classList.remove("con-entrada");
  window.scrollTo(0, 0);
}

/* "Guardar mi invitación": la foto del orquideario con el nombre en el letrero */
async function guardar() {
  guardando.value = true;
  try {
    const lienzo = await dibujarRecuerdo();
    const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.9));
    if (!blob) return;
    const nombreArchivo = `invitacion-boda-sol-y-santiago${invitado.nombre ? "-" + slug(invitado.nombre) : ""}.jpg`;
    const archivo = new File([blob], nombreArchivo, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo], title: `Mi invitación a la boda de ${NOVIOS}` });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombreArchivo;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 4000);
  } finally {
    guardando.value = false;
  }
}

const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const cargar = (src: string) =>
  new Promise<HTMLImageElement>((ok, mal) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = mal;
    im.src = src;
  });

/* monograma pintado de un color */
function monogramaColor(mono: HTMLImageElement, lado: number, color: string) {
  const t = document.createElement("canvas");
  t.width = lado;
  t.height = lado;
  const c = t.getContext("2d")!;
  c.drawImage(mono, 0, 0, lado, lado);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = color;
  c.fillRect(0, 0, lado, lado);
  return t;
}

async function dibujarRecuerdo(): Promise<HTMLCanvasElement> {
  const A = 1080;
  const H = 1920;
  const lienzo = document.createElement("canvas");
  lienzo.width = A;
  lienzo.height = H;
  const c = lienzo.getContext("2d")!;
  await Promise.all([
    document.fonts.load('140px "Great Vibes"'),
    document.fonts.load('40px "Cinzel"'),
    document.fonts.load('italic 48px "Cormorant Garamond"'),
  ]).catch(() => {});
  const [foto, mono] = await Promise.all([cargar(cerradoUrl), cargar(monogramaUrl)]);
  c.drawImage(foto, 0, 0, A, H);

  // letrero de la foto: monograma + nombre
  const lx = LETRERO.x * A;
  const ly = LETRERO.y * H;
  const la = LETRERO.ancho * A;
  const lh = LETRERO.alto * H;
  const lado = lh * 0.42;
  c.drawImage(monogramaColor(mono, Math.round(lado), "#4f5229"), lx + (la - lado) / 2, ly + lh * 0.1, lado, lado);
  c.textAlign = "center";
  c.fillStyle = "#3f3a2e";
  const nombre = invitado.nombre || "Bienvenidos";
  c.font = `${ajustarTamano(c, nombre, lh * 0.32, la * 0.86)}px "Great Vibes"`;
  c.fillText(nombre, lx + la / 2, ly + lh * 0.82);

  // franja marfil abajo con los datos de la boda
  const velo = c.createLinearGradient(0, 1380, 0, 1600);
  velo.addColorStop(0, "rgba(248,243,234,0)");
  velo.addColorStop(1, "rgba(248,243,234,0.96)");
  c.fillStyle = velo;
  c.fillRect(0, 1380, A, 220);
  c.fillStyle = "rgba(248,243,234,0.96)";
  c.fillRect(0, 1600, A, H - 1600);

  c.fillStyle = "#9a7b4c";
  c.font = '500 30px "Cinzel"';
  espaciado(c, invitado.pases ? `NUESTRA BODA · ${invitado.pases} ${invitado.pases === 1 ? "PASE" : "PASES"}` : "NUESTRA BODA", A / 2, 1600, 7);
  c.fillStyle = "#3f3a2e";
  c.font = '104px "Great Vibes"';
  c.fillText(NOVIOS, A / 2, 1720);
  c.fillStyle = "#5c5547";
  c.font = '500 40px "Cormorant Garamond"';
  c.fillText(FECHA, A / 2, 1795);
  c.font = 'italic 36px "Cormorant Garamond"';
  c.fillText(LUGAR, A / 2, 1850);
  return lienzo;
}

function espaciado(c: CanvasRenderingContext2D, texto: string, x: number, y: number, extra: number) {
  const ancho = [...texto].reduce((s, l) => s + c.measureText(l).width + extra, -extra);
  let cursor = x - ancho / 2;
  c.textAlign = "left";
  for (const letra of texto) {
    c.fillText(letra, cursor, y);
    cursor += c.measureText(letra).width + extra;
  }
  c.textAlign = "center";
}

function ajustarTamano(c: CanvasRenderingContext2D, texto: string, tamano: number, max: number) {
  c.font = `${tamano}px "Great Vibes"`;
  const ancho = c.measureText(texto).width;
  return ancho > max ? Math.floor((tamano * max) / ancho) : Math.floor(tamano);
}
</script>

<style scoped>
/* porcentaje animable para abrir las puertas desde el centro */
@property --abre {
  syntax: "<percentage>";
  inherits: true;
  initial-value: 0%;
}

.entrada {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  background: var(--fondo-mesa);
}

.escenario {
  position: relative;
  width: min(100%, 480px);
  height: 100%;
  overflow: hidden;
  background: #e9e2d2;
  container-type: size;
}

/* el marco tiene la proporción de la foto (9:16) y cubre la pantalla */
.marco {
  position: absolute;
  left: 50%;
  top: 50%;
  width: max(100cqw, 56.25cqh);
  aspect-ratio: 1080 / 1920;
  translate: -50% -50%;
  container-type: inline-size;
}

/* de entrada la escena se acerca a las puertas; al abrir avanza hacia el pasillo */
.escena {
  position: absolute;
  inset: 0;
  transform-origin: 50% 55%;
  scale: 1.22;
  transition: scale 3.4s cubic-bezier(0.33, 0, 0.2, 1) 0.2s;
}

.abierta .escena {
  scale: 1.5;
}

.foto {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* puertas cerradas: desde la unión de las dos hojas se abre un claro MUY difuminado
   (sin borde duro) y al mismo tiempo la foto cerrada se funde con la abierta */
.cerrada {
  --abre: 0%;
  -webkit-mask:
    linear-gradient(90deg, #000 calc(100% - 2 * var(--abre)), transparent calc(100% - 2 * var(--abre) + 40%)) left / 50% 100% no-repeat,
    linear-gradient(90deg, transparent calc(2 * var(--abre) - 40%), #000 calc(2 * var(--abre))) right / 50% 100% no-repeat;
  mask:
    linear-gradient(90deg, #000 calc(100% - 2 * var(--abre)), transparent calc(100% - 2 * var(--abre) + 40%)) left / 50% 100% no-repeat,
    linear-gradient(90deg, transparent calc(2 * var(--abre) - 40%), #000 calc(2 * var(--abre))) right / 50% 100% no-repeat;
  transition:
    --abre 2.2s cubic-bezier(0.45, 0, 0.25, 1) 0.3s,
    opacity 1.6s ease-in-out 0.6s,
    filter 1.6s ease 0.3s;
}

.abierta .cerrada {
  --abre: 50%;
  opacity: 0;
  filter: brightness(1.12);
}

/* texto "impreso" sobre el letrero blanco de la foto */
.letrero {
  position: absolute;
  left: 38.1%;
  top: 50.55%;
  width: 23.8%;
  height: 9.63%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3cqw;
  padding: 0.6cqw 1cqw 0;
  text-align: center;
  mix-blend-mode: multiply;
  /* se funde al mismo ritmo que el centro de las puertas */
  transition: opacity 1.1s ease-in-out 0.35s;
}

.abierta .letrero {
  opacity: 0;
}

.mono-letrero {
  width: 7.2cqw;
  height: 7.2cqw;
  background: #4f5229;
}

.letrero-nombre {
  margin: 0;
  font-family: var(--fuente-cursiva);
  line-height: 1.05;
  color: #3a3529;
  white-space: nowrap;
}

/* rótulo de arriba, con una sombra suave detrás para leerlo sobre las flores */
.escenario::before {
  content: "";
  position: absolute;
  z-index: 1;
  inset: 0 0 auto;
  height: 26%;
  background: linear-gradient(rgba(45, 38, 20, 0.45), rgba(45, 38, 20, 0));
  pointer-events: none;
  transition: opacity 0.5s ease;
}

.abierta::before {
  opacity: 0;
}

.arriba {
  position: absolute;
  z-index: 2;
  top: max(4.5%, env(safe-area-inset-top));
  left: 0;
  right: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
  color: #fffaf0;
  text-shadow: 0 1px 12px rgba(40, 32, 15, 0.55);
  transition: opacity 0.5s ease;
}

.arriba span {
  font: 500 2.9cqw var(--fuente-mayus);
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.arriba strong {
  font: 400 11cqw/1.1 var(--fuente-cursiva);
}

.abierta .arriba {
  opacity: 0;
}

.toque {
  position: absolute;
  inset: 0;
  z-index: 3;
  border: 0;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.pista {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 5%;
  translate: -50% 0;
  margin: 0;
  padding: 9px 20px;
  border-radius: 999px;
  background: rgba(253, 251, 247, 0.85);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  font: 500 3.3cqw var(--fuente-mayus);
  letter-spacing: 0.2em;
  color: var(--titulo);
  white-space: nowrap;
  animation: latir 2.2s ease-in-out infinite;
  transition: opacity 0.3s;
}

.abierta .pista {
  animation: none;
  opacity: 0;
}

@keyframes latir {
  50% {
    opacity: 0.55;
  }
}

/* bienvenida al abrir */
.bienvenida {
  position: absolute;
  z-index: 4;
  inset: auto 0 0;
  padding: 26cqw 7% 9%;
  text-align: center;
  background: linear-gradient(rgba(248, 243, 234, 0), rgba(248, 243, 234, 0.92) 30%, var(--crema));
  opacity: 0;
  translate: 0 30px;
  pointer-events: none;
  transition: opacity 0.9s ease 2.2s, translate 0.9s ease 2.2s;
}

.abierta .bienvenida {
  opacity: 1;
  translate: 0 0;
  pointer-events: auto;
}

.antes {
  margin: 0;
  font: 500 3.3cqw var(--fuente-mayus);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--oro);
}

.bienvenida .nombre {
  margin: 2% 0 1%;
  font: 12cqw/1.1 var(--fuente-cursiva);
  color: var(--titulo);
}

.bienvenida .pases {
  margin: 0;
  font: italic 500 4.6cqw var(--fuente-texto);
  color: #8a6d3b;
}

.acciones {
  display: grid;
  gap: 10px;
  justify-items: center;
  margin-top: 6%;
}

.boton {
  width: min(78%, 300px);
  padding: 13px 20px;
  border-radius: 999px;
  font: 600 1.05rem var(--fuente-texto);
  letter-spacing: 0.03em;
  cursor: pointer;
}

.principal {
  border: 0;
  background: var(--verde);
  color: #fff;
  box-shadow: 0 12px 24px -12px rgba(60, 62, 29, 0.8);
}

.secundario {
  border: 1px solid var(--oro-claro);
  background: rgba(253, 251, 247, 0.9);
  color: var(--titulo);
}

.boton:disabled {
  opacity: 0.7;
}

.salir-leave-active {
  transition: opacity 0.7s ease;
}

.salir-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .pista {
    animation: none;
  }
  .escena,
  .cerrada {
    transition: opacity 0.6s ease;
  }
  .abierta .escena {
    scale: 1.22;
  }
  .bienvenida {
    transition-delay: 0.4s;
  }
}
</style>

<style>
html.con-entrada,
html.con-entrada body {
  overflow: hidden;
}
</style>
