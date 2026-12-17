<template>
  <!--
    ENTRADA PERSONALIZADA "EL ARCO Y EL ÁRBOL" (lugares reales de Hacienda Las Marías):
    1. el arco de la entrada con la reja cerrada y un letrero marfil colgado del moño
       verde, con el monograma S&S y el nombre del invitado (ver src/invitado.ts);
    2. al tocar, la reja se abre y la cámara cruza el arco;
    3. aparece el árbol, con "Abrir invitación" y "Guardar mi invitación".

    arco-cerrado y arco-abierto tienen el MISMO encuadre (1080×1920): la reja cerrada se
    "corta" desde el centro con una máscara animada. El letrero de la foto es muy pequeño,
    así que encima va uno nuestro más grande (LETRERO) y, delante, el moño recortado de
    la misma foto (arco-mono.png, MONO). Posiciones en % de la foto.
  -->
  <Transition name="salir">
    <div v-if="visible" class="entrada" role="dialog" aria-modal="true" aria-label="Entrada a la invitación">
      <div class="escenario" :class="{ abierta }">
        <!-- marco con la proporción exacta de la foto, cubriendo la pantalla -->
        <div class="marco">
          <div class="escena">
            <img class="foto" :src="abiertoUrl" alt="" />
            <img class="foto cerrada" :src="cerradoUrl" alt="" />

            <!-- letrero marfil colgado de la reja, solo con el logo de los novios en verde oliva -->
            <div class="letrero" aria-hidden="true">
              <span class="monograma mono-letrero"></span>
            </div>
            <img class="mono-cinta" :src="monoUrl" alt="" />
          </div>
        </div>

        <!-- al cruzar el arco: el árbol de la hacienda -->
        <div class="marco marco-arbol">
          <img class="foto arbol" :src="arbolUrl" alt="" />
        </div>

        <!-- rótulo arriba: quién invita -->
        <p class="arriba" aria-hidden="true">
          <span>Una invitación especial de</span>
          <span class="adorno"><img :src="orquideaUrl" alt="" /></span>
          <strong>{{ NOVIOS_CORTO }}</strong>
        </p>

        <button v-if="!abierta" type="button" class="toque" aria-label="Abrir la reja" @click="abrir"></button>
        <p class="pista" aria-hidden="true">Toca para entrar</p>

        <div class="bienvenida">
          <p class="antes">Bienvenidos a nuestra boda</p>
          <p class="nombre">{{ NOVIOS_CORTO }}</p>
          <!-- el invitado también es protagonista: su nombre grande y los pases debajo -->
          <template v-if="invitado.nombre">
            <span class="separador" aria-hidden="true"></span>
            <p class="invitado">{{ invitado.nombre }}</p>
          </template>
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
import cerradoUrl from "@/assets/images/arco-cerrado.webp";
import abiertoUrl from "@/assets/images/arco-abierto.webp";
import arbolUrl from "@/assets/images/arbol.webp";
import monoUrl from "@/assets/images/arco-mono.png";
import monogramaUrl from "@/assets/images/monograma.png";
import orquideaUrl from "@/assets/images/orquidea-dibujo.png";
import { invitado } from "@/invitado";
import { boda } from "@/datos";

const NOVIOS = `${boda.novia} & ${boda.novio}`;
/* así lo pidieron los novios en la entrada */
const NOVIOS_CORTO = "Sol & Santi";
const FECHA = `${boda.diaSemana} ${boda.dia} de ${boda.mes.toLowerCase()} de ${boda.anio}`;
const LUGAR = `${boda.lugar} · ${boda.lugarDetalle.split(",")[0]}`;

/* nuestro letrero (más grande que el de la foto) y el moño recortado, en % de la foto */
const LETRERO = { x: 0.3935, y: 0.6802, ancho: 0.1593, alto: 0.1198 };
const MONO = { x: 474 / 1080, y: 1254 / 1920, ancho: 76 / 1080, alto: 98 / 1920 };

const visible = ref(true);
const abierta = ref(false);
const guardando = ref(false);

const textoPases = computed(() =>
  invitado.pases === 1 ? "Reservamos 1 lugar para ti" : `Reservamos ${invitado.pases} lugares para ustedes`,
);


onMounted(() => document.documentElement.classList.add("con-entrada"));
onBeforeUnmount(() => document.documentElement.classList.remove("con-entrada"));

function abrir() {
  abierta.value = true;
  navigator.vibrate?.(25);
}

function entrar() {
  // al abrir la invitación entra la canción de los novios
  window.dispatchEvent(new CustomEvent("invitacion:musica"));
  visible.value = false;
  document.documentElement.classList.remove("con-entrada");
  window.scrollTo(0, 0);
}

/* "Guardar mi invitación": el arco con el nombre en el letrero */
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
  const [foto, mono, cinta] = await Promise.all([cargar(cerradoUrl), cargar(monogramaUrl), cargar(monoUrl)]);

  // el arco un poco más cerca y más arriba, para que el letrero no quede bajo la franja
  c.save();
  c.translate(540 - 511 * 1.15, 1150 - 1330 * 1.15);
  c.scale(1.15, 1.15);
  c.drawImage(foto, 0, 0, A, H);

  // letrero marfil + moño + monograma + nombre
  const lx = LETRERO.x * A;
  const ly = LETRERO.y * H;
  const la = LETRERO.ancho * A;
  const lh = LETRERO.alto * H;
  c.shadowColor = "rgba(30, 25, 15, 0.35)";
  c.shadowBlur = 14;
  c.shadowOffsetY = 6;
  c.fillStyle = "#f7f2e7";
  c.fillRect(lx, ly, la, lh);
  c.shadowColor = "transparent";
  c.drawImage(cinta, MONO.x * A, MONO.y * H, MONO.ancho * A, MONO.alto * H);
  const lado = la * 0.7;
  c.drawImage(monogramaColor(mono, Math.round(lado), "#4f5229"), lx + (la - lado) / 2, ly + lh * 0.56 - lado / 2, lado, lado);
  c.restore();

  // franja marfil abajo con los datos de la boda
  const velo = c.createLinearGradient(0, 1420, 0, 1600);
  velo.addColorStop(0, "rgba(248,243,234,0)");
  velo.addColorStop(1, "rgba(248,243,234,0.96)");
  c.fillStyle = velo;
  c.fillRect(0, 1420, A, 180);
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

/* de entrada la escena se acerca a la reja; al abrir, la cámara cruza el arco */
.escena {
  position: absolute;
  inset: 0;
  transform-origin: 48.5% 69%;
  scale: 1;
  transition:
    scale 2.8s cubic-bezier(0.55, 0, 0.35, 1) 1.1s,
    opacity 1.3s ease-in-out 2.5s;
}

.abierta .escena {
  scale: 3.6;
  opacity: 0;
}

/* el árbol aparece mientras cruzamos, y "aterriza" despacio */
.marco-arbol {
  opacity: 0;
  transition: opacity 1.4s ease-in-out 2.5s;
}

.arbol {
  scale: 1.18;
  transition: scale 3.2s cubic-bezier(0.2, 0, 0.2, 1) 2.5s;
}

.abierta .marco-arbol {
  opacity: 1;
}

.abierta .arbol {
  scale: 1;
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

/* letrero de papel marfil colgado de la reja (tapa el pequeño de la foto) */
.letrero {
  position: absolute;
  left: 39.35%;
  top: 68.02%;
  width: 15.93%;
  height: 11.98%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4cqw;
  padding: 2.6cqw 0.8cqw 0;
  text-align: center;
  background: linear-gradient(160deg, #fbf8f1, #f1eadb);
  box-shadow: 0 0.5cqw 1.1cqw rgba(30, 25, 15, 0.35);
  /* se funde al mismo ritmo que el centro de las puertas */
  transition: opacity 1.1s ease-in-out 0.35s;
}

/* el moño de la foto, por delante del letrero */
.mono-cinta {
  position: absolute;
  left: 43.89%;
  top: 65.31%;
  width: 7.04%;
  height: 5.1%;
  transition: opacity 1.1s ease-in-out 0.35s;
}

.abierta .letrero,
.abierta .mono-cinta {
  opacity: 0;
}

/* solo el logo de los novios, en verde oliva */
.mono-letrero {
  width: 11cqw;
  height: 11cqw;
  background: var(--verde);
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
  /* verde oliva, como lo pidieron los novios (el cielo es claro: no necesita sombra) */
  color: var(--verde);
  text-shadow: 0 0 14px rgba(255, 252, 244, 0.7);
  transition: opacity 0.5s ease;
}

.arriba span {
  font: 500 2.9cqw var(--fuente-mayus);
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

/* la orquídea dibujada entre dos líneas finas */
.arriba .adorno {
  display: flex;
  align-items: center;
  gap: 3.5cqw;
  margin-top: 0.8cqw;
}

.arriba .adorno::before,
.arriba .adorno::after {
  content: "";
  width: 14cqw;
  height: 1px;
  background: currentColor;
  opacity: 0.7;
}

.arriba .adorno img {
  width: 9cqw;
  height: auto;
}

.arriba strong {
  margin-top: -1cqw;
  font: 400 13.5cqw/1.1 var(--fuente-cursiva);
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
  bottom: 9%;
  translate: -50% 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6cqw;
  padding: 3.4cqw 9cqw;
  border: 1px solid var(--oro);
  border-radius: 999px;
  background: rgba(250, 246, 236, 0.94);
  box-shadow: 0 8px 22px -10px rgba(40, 32, 15, 0.45);
  font: 500 3.6cqw var(--fuente-mayus);
  letter-spacing: 0.2em;
  color: var(--verde-oscuro);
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
    opacity: 0.72;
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
  transition: opacity 0.9s ease 3.6s, translate 0.9s ease 3.6s;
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
  color: var(--verde-oscuro);
}

.bienvenida .nombre {
  margin: 1.5% 0 0;
  font: 11.5cqw/1.1 var(--fuente-cursiva);
  color: var(--verde);
}

/* línea fina dorada entre los novios y el invitado */
.separador {
  display: block;
  width: 22cqw;
  height: 1px;
  margin: 3cqw auto 2.6cqw;
  background: linear-gradient(90deg, transparent, var(--oro), transparent);
}

.bienvenida .invitado {
  margin: 0;
  font: 600 7.4cqw/1.15 var(--fuente-texto);
  text-wrap: balance;
  letter-spacing: 0.01em;
  color: var(--verde-oscuro);
}

.bienvenida .pases {
  margin: 1.2cqw 0 0;
  font: italic 500 4.4cqw var(--fuente-texto);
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
  .cerrada,
  .marco-arbol,
  .arbol {
    transition: opacity 0.8s ease;
    scale: 1;
  }
  .abierta .escena {
    scale: 1;
  }
  .bienvenida {
    transition-delay: 0.8s;
  }
}
</style>

<style>
html.con-entrada,
html.con-entrada body {
  overflow: hidden;
}
</style>
