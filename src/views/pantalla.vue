<template>
  <!--
    PANTALLA DEL EVENTO: las fotos aprobadas en Invite, para proyectar en la fiesta.
    - /pantalla?key=CLAVE   la clave se copia en Invite, pestaña Fotos. Queda recordada en ese computador.
    - /pantalla             pide la clave si no la recuerda
    - /pantalla?ejemplo     demostración con las fotos de la galería
    La clave NUNCA se escribe en este proyecto (el repositorio es público).
    Clic en cualquier parte: pantalla completa.
  -->
  <main v-if="pideClave" class="stage clave">
    <form @submit.prevent="usarClave">
      <span class="monograma logo-clave" aria-hidden="true"></span>
      <h1 class="script">Pantalla de fotos</h1>
      <label for="clave">Pega aquí el enlace o la clave de la pantalla (Invite, pestaña Fotos)</label>
      <input id="clave" v-model="claveEscrita" type="text" required autocomplete="off" />
      <p v-if="aviso" class="aviso-clave">{{ aviso }}</p>
      <button type="submit" class="btn-verde">Abrir pantalla</button>
    </form>
  </main>

  <main
    v-else
    class="stage"
    :class="{ idle: isIdle }"
    :style="{ '--forma': forma }"
    @click="toggleFullscreen"
    @mousemove="wakeCursor"
  >
    <section class="muro izquierdo">
      <div v-for="i in FOTOS_POR_LADO" :key="i" class="tile">
        <Transition name="tile">
          <img v-if="slots[i - 1]" :key="slots[i - 1]!.id" :src="slots[i - 1]!.url" alt="" />
        </Transition>
      </div>
    </section>

    <!-- guirnalda de lado a lado; la foto del centro pasa por delante -->
    <div class="guirnalda" aria-hidden="true">
      <img v-for="i in 6" :key="i" :src="guirnaldaUrl" alt="" />
    </div>

    <!-- FOTO DEL CENTRO: completa, sin recortes; los muros se acomodan a su forma -->
    <section class="centro">
      <Transition name="feature">
        <img v-if="featured" :key="featured.id" class="featured-img" :src="featured.url" alt="" />
      </Transition>
    </section>

    <section class="muro derecho">
      <div v-for="i in FOTOS_POR_LADO" :key="i" class="tile">
        <Transition name="tile">
          <img v-if="slots[FOTOS_POR_LADO + i - 1]" :key="slots[FOTOS_POR_LADO + i - 1]!.id" :src="slots[FOTOS_POR_LADO + i - 1]!.url" alt="" />
        </Transition>
      </div>
    </section>

    <footer class="pie">
      <div class="novios">
        <span class="monograma logo-pantalla" aria-hidden="true"></span>
        <div>
          <h1 class="script">Sol &amp; Santi</h1>
          <p v-if="photos.length" class="caps">
            {{ photos.length }} {{ photos.length === 1 ? "recuerdo compartido" : "recuerdos compartidos" }}
          </p>
          <p v-else class="caps">{{ FECHA }}</p>
        </div>
      </div>

      <Transition name="autor" mode="out-in">
        <div v-if="featured" :key="featured.id" class="autor">
          <p v-if="featuredIsFresh" class="caps">¡Nueva foto!</p>
          <p v-else-if="featured.caption" class="leyenda">“{{ featured.caption }}”</p>
          <p class="script">{{ featured.uploadedBy || "Comparte tus fotos" }}</p>
        </div>
      </Transition>

      <div class="compartir">
        <p>Escanea y comparte<br />tus fotos</p>
        <img v-if="qrDataUrl" :src="qrDataUrl" alt="Código QR para subir fotos" />
      </div>
    </footer>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import QRCode from "qrcode";
import guirnaldaUrl from "@/assets/images/guirnalda-divisor.webp";
import { boda } from "@/datos";
import { ErrorInvite, invite, type FotoPantalla } from "@/invite";

type Photo = FotoPantalla;

const FECHA = `${boda.dia} de ${boda.mes} de ${boda.anio}`;
const FOTOS_POR_LADO = 4;
const TOTAL_FOTOS = FOTOS_POR_LADO * 2;
const POLL_MS = 15_000; // cada cuánto se consultan fotos nuevas
const FEATURE_MS = 8_000; // cada cuánto cambia la destacada
const TILE_SWAP_MS = 3_500; // cada cuánto cambia una miniatura del muro

/* ---------- CLAVE DE LA PANTALLA ---------- */
const RECUERDO = "solysanti:pantalla";
const parametros = new URLSearchParams(location.search);
const esEjemplo = parametros.has("ejemplo");
/* acepta la clave sola o cualquier enlace que la traiga (…/screens/CLAVE/photos, …?key=CLAVE) */
const soloClave = (t: string) =>
  (t.match(/[?&]key=([^&#\s]+)/)?.[1] ?? t.match(/\/(?:screens?|pantalla)\/([^/?#\s]+)/)?.[1] ?? t).trim();

let clave = parametros.get("key")?.trim() || leerRecuerdo();
const pideClave = ref(!clave && !esEjemplo);
const claveEscrita = ref("");
const aviso = ref("");

function leerRecuerdo() {
  try {
    return localStorage.getItem(RECUERDO) ?? "";
  } catch {
    return "";
  }
}

function usarClave() {
  clave = soloClave(claveEscrita.value);
  aviso.value = "";
  pideClave.value = false;
  iniciar();
}

/* ---------- FOTOS ---------- */
const photos = ref<Photo[]>([]); // aprobadas, más recientes primero
const slots = ref<(Photo | null)[]>(Array(TOTAL_FOTOS).fill(null));
const featured = ref<Photo | null>(null);
const featuredIsFresh = ref(false);
/* ancho / alto de la foto del centro */
const forma = ref(0.75);
const qrDataUrl = ref("");
const isIdle = ref(false);

// Fotos aprobadas después de abrir la pantalla: salen primero como destacadas.
const freshQueue: Photo[] = [];
const knownIds = new Set<string>();
let rotationIndex = 0;
let firstLoad = true;
let timers: number[] = [];
let idleTimer = 0;
let wakeLock: WakeLockSentinel | null = null;

const photosById = computed(() => new Map(photos.value.map((p) => [p.id, p])));

/* fotos que no cargaron: se dejan de lado y se reintentan a los 2 minutos (pudo ser la conexión) */
const danadas = new Set<string>();

/* carga la foto; devuelve su forma (ancho / alto) o 0 si está dañada */
function preload(url: string) {
  return new Promise<number>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight || 0);
    img.onerror = () => {
      danadas.add(url);
      setTimeout(() => danadas.delete(url), 120_000);
      resolve(0);
    };
    img.src = url;
  });
}

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

/* Fotos de la preboda: completan la pantalla mientras los invitados comparten las suyas */
const galeria: Photo[] = Object.values(
  import.meta.glob<string>("../assets/images/gal*.webp", { eager: true, query: "?url", import: "default" }),
).map((url, i) => ({ id: `preboda-${i}`, url, uploadedBy: "", caption: null }));
const esPreboda = (p: Photo) => p.id.startsWith("preboda-");
const relleno = computed(() => {
  const usadas = new Set(photos.value.map((p) => p.url));
  return galeria.filter((p) => !usadas.has(p.url));
});

/* Demostración: 5 fotos de la galería y una "nueva" en cada consulta */
let visiblesEjemplo = 5;
function fotosEjemplo(): Photo[] {
  const nombres = ["Familia Gómez", "Tía Carmen", "Los primos", "Invitado de Ejemplo"];
  return galeria.slice(0, visiblesEjemplo++).map((p, i) => ({
    ...p,
    id: String(i),
    uploadedBy: nombres[i % nombres.length]!,
    caption: i % 2 === 0 ? "¡Vivan los novios!" : null,
  }));
}

async function fetchPhotos() {
  let incoming: Photo[];
  try {
    // Invite las entrega de la más antigua a la más reciente
    incoming = (esEjemplo ? fotosEjemplo() : (await invite.fotosPantalla(clave)).photos).reverse();
  } catch (e) {
    // sin conexión al abrir: mientras vuelve, se ven las fotos de la preboda
    if (firstLoad && !featured.value) {
      void nextFeatured();
      void fillEmptySlots();
    }
    // clave equivocada al abrir: se vuelve a pedir. Sin red o ya en marcha: sigue con lo que hay
    if (firstLoad && e instanceof ErrorInvite && e.estado >= 400 && e.estado < 500) {
      detener();
      aviso.value = e.message;
      pideClave.value = true;
    }
    return;
  }

  for (const p of [...incoming].reverse()) {
    if (!knownIds.has(p.id)) {
      knownIds.add(p.id);
      if (!firstLoad) freshQueue.push(p);
    }
  }
  photos.value = incoming;

  // Quita lo que los novios hayan descartado después de aprobar.
  const alive = photosById.value;
  slots.value = slots.value.map((s) => (s && (alive.has(s.id) || relleno.value.some((r) => r.id === s.id)) ? s : null));
  for (let i = freshQueue.length - 1; i >= 0; i--) {
    if (!alive.has(freshQueue[i]!.id)) freshQueue.splice(i, 1);
  }
  if (featured.value && !esPreboda(featured.value) && !alive.has(featured.value.id)) {
    featured.value = null;
    await nextFeatured();
  }

  if (firstLoad) {
    firstLoad = false;
    if (!esEjemplo) {
      try {
        localStorage.setItem(RECUERDO, clave);
      } catch {
        /* sin almacenamiento: habrá que abrirla con la clave */
      }
    }
    await nextFeatured();
  }
  // la primera foto de un invitado reemplaza de una vez a la preboda del centro
  if (!featured.value || (esPreboda(featured.value) && photos.value.length)) await nextFeatured();
  await fillEmptySlots();
}

async function nextFeatured() {
  let next: Photo | undefined;
  let fresh = false;
  // si nadie ha compartido todavía, pasan las de la preboda
  const lista = photos.value.length ? photos.value : relleno.value;

  if (freshQueue.length) {
    next = freshQueue.shift();
    fresh = true;
  } else if (lista.length) {
    next = lista[rotationIndex++ % lista.length];
    if (next?.id === featured.value?.id) next = lista[rotationIndex++ % lista.length];
  }

  if (!next) return;
  const nuevaForma = await preload(next.url);
  if (!nuevaForma) return; // foto dañada: se pasa a la siguiente
  // si estaba en una miniatura, otra ocupa su lugar: la del centro no se repite a los lados
  if (slots.value.some((s) => s?.id === next.id)) {
    let suplente: Photo | null = null;
    for (const p of shuffle(candidatas(next))) {
      if (await preload(p.url)) {
        suplente = p;
        break;
      }
    }
    slots.value = slots.value.map((s) => (s?.id === next.id ? suplente : s));
  }
  forma.value = nuevaForma;
  featured.value = next;
  featuredIsFresh.value = fresh;
}

/* Para el muro: primero las de los invitados que no están a la vista; si no hay, las de la preboda */
function candidatas(centro = featured.value) {
  const aLaVista = new Set([...slots.value, centro].map((p) => p?.id));
  const libres = (lista: Photo[]) => lista.filter((p) => !aLaVista.has(p.id) && !danadas.has(p.url));
  const invitados = libres(photos.value);
  return invitados.length ? invitados : libres(relleno.value);
}

async function fillEmptySlots() {
  const invitados = shuffle(photos.value);
  const cola = [...invitados, ...shuffle(relleno.value)].filter(
    (p) => p.id !== featured.value?.id && !danadas.has(p.url) && !slots.value.some((s) => s?.id === p.id),
  );
  const vacios = slots.value.flatMap((s, i) => (s ? [] : [i]));
  const elegidas = cola.slice(0, vacios.length);
  const cargadas = await Promise.all(elegidas.map((p) => preload(p.url)));
  const copy = [...slots.value];
  elegidas.forEach((p, i) => {
    if (cargadas[i] && p.id !== featured.value?.id && !copy[vacios[i]!]) copy[vacios[i]!] = p;
  });
  slots.value = copy;
  // si alguna estaba dañada, otra toma su lugar
  if (cargadas.includes(0)) await fillEmptySlots();
}

async function swapRandomTile() {
  const opciones = candidatas();
  if (!opciones.length) return;
  // Leve preferencia por las más recientes para que el muro se sienta vivo.
  const pool = Math.random() < 0.5 ? opciones.slice(0, 8) : opciones;
  const photo = pool[Math.floor(Math.random() * pool.length)]!;
  if (!(await preload(photo.url))) return;
  // mientras cargaba pudo pasar al centro o a otra miniatura
  if ([...slots.value, featured.value].some((p) => p?.id === photo.id)) return;
  // las de los invitados van quitando primero a las de la preboda
  const preboda = slots.value.flatMap((s, i) => (s && esPreboda(s) ? [i] : []));
  if (esPreboda(photo) && !preboda.length) return;
  const lugares = preboda.length ? preboda : slots.value.map((_, i) => i);
  const copy = [...slots.value];
  copy[lugares[Math.floor(Math.random() * lugares.length)]!] = photo;
  slots.value = copy;
}

/* El QR lleva directo a subir fotos. No lleva código: el celular recuerda el del invitado (ver src/invitado.ts) */
async function buildQr() {
  qrDataUrl.value = await QRCode.toDataURL(`${location.origin}/?subir-fotos`, {
    margin: 0, // va sobre marfil: el margen ya lo da el fondo
    width: 480,
    color: { dark: "#2b2d14", light: "#f8f3ea" },
  });
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

function wakeCursor() {
  isIdle.value = false;
  clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => (isIdle.value = true), 2500);
}

// Evita que el computador del proyector apague la pantalla.
async function keepScreenAwake() {
  if (document.visibilityState !== "visible") return;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
  } catch {
    /* el navegador no lo permite */
  }
}

function iniciar() {
  detener();
  void fetchPhotos();
  timers = [
    window.setInterval(fetchPhotos, POLL_MS),
    window.setInterval(nextFeatured, FEATURE_MS),
    window.setInterval(swapRandomTile, TILE_SWAP_MS),
  ];
}

function detener() {
  timers.forEach(clearInterval);
  timers = [];
}

onMounted(() => {
  document.title = "Pantalla de fotos · Sol & Santi";
  void buildQr();
  void keepScreenAwake();
  wakeCursor();
  document.addEventListener("visibilitychange", keepScreenAwake);
  if (!pideClave.value) iniciar();
});

onBeforeUnmount(() => {
  detener();
  clearTimeout(idleTimer);
  document.removeEventListener("visibilitychange", keepScreenAwake);
  wakeLock?.release().catch(() => {});
});
</script>

<style scoped>
.stage {
  /* alto máximo y tamaño de la foto del centro, según su forma */
  --alto-max: 84vh;
  --ancho-max: min(104vh, 58vw);
  --ancho-foto: min(calc(var(--alto-max) * var(--forma)), var(--ancho-max));
  --muro-alto: 81vh;

  position: fixed;
  inset: 0;
  overflow: hidden;
  background: var(--crema);
  color: var(--titulo);
  font-family: var(--fuente-texto);
}

.stage.idle {
  cursor: none;
}

.stage p,
.stage h1 {
  margin: 0;
}

.script {
  font-family: var(--fuente-cursiva);
  font-weight: 400;
  line-height: 1.15;
}

.caps {
  font-family: var(--fuente-mayus);
  font-size: 1.5vh;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #86683a;
}

/* el monograma de los novios, pintado del color del texto */
.monograma {
  display: block;
  margin: 0; /* la clase global lo centra con márgenes */
  background: currentColor;
  -webkit-mask: url("@/assets/images/monograma.png") center / contain no-repeat;
  mask: url("@/assets/images/monograma.png") center / contain no-repeat;
}

/* ---------- MUROS: de borde a borde, llenan lo que deja libre la foto del centro ---------- */
.muro {
  position: absolute;
  top: 0;
  height: var(--muro-alto);
  width: calc((100vw - var(--ancho-foto)) / 2 - 1.8vh);
  display: grid;
  grid-template: repeat(2, minmax(0, 1fr)) / repeat(2, minmax(0, 1fr));
  gap: 0.9vh;
  transition: width 1.2s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.izquierdo { left: 0; }
.derecho { right: 0; }

.tile {
  position: relative;
  overflow: hidden;
  background: var(--linea);
}

.tile img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tile-enter-active { transition: opacity 1.4s ease, transform 1.8s ease; }
.tile-leave-active { transition: opacity 1.4s ease; }
.tile-enter-from { opacity: 0; transform: scale(1.08); }
.tile-leave-to { opacity: 0; }

/* ---------- GUIRNALDA ---------- */
.guirnalda {
  position: absolute;
  top: calc(var(--muro-alto) - 9.8vh);
  left: 50%;
  z-index: 1;
  display: flex;
  transform: translateX(-50%);
  filter: drop-shadow(0 0.6vh 1vh rgba(40, 32, 20, 0.2));
  pointer-events: none;
}

.guirnalda img {
  width: 48vh;
  max-width: none;
}

/* en espejo, para que una guirnalda continúe en la otra sin que se note la unión */
.guirnalda img:nth-child(even) {
  transform: scaleX(-1);
}

/* ---------- FOTO DEL CENTRO ---------- */
.centro {
  position: absolute;
  top: 1.8vh;
  left: 50%;
  z-index: 2;
  width: var(--ancho-foto);
  height: var(--alto-max);
  transform: translateX(-50%);
  transition: width 1.2s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.featured-img {
  position: absolute;
  top: 50%;
  left: 50%;
  max-width: 100%;
  max-height: 100%;
  width: 100%;
  height: auto;
  transform: translate(-50%, -50%);
  box-shadow:
    0 0 0 0.9vh var(--crema),
    0 1.6vh 4.5vh 0.6vh rgba(60, 50, 30, 0.45);
}

.feature-enter-active { transition: opacity 1.2s ease; }
.feature-leave-active { transition: opacity 1.2s ease; }
.feature-enter-from,
.feature-leave-to { opacity: 0; }

/* ---------- PIE ---------- */
.pie {
  position: absolute;
  inset: auto 0 0;
  height: 13vh;
  display: grid;
  grid-template-columns: 1fr minmax(0, auto) 1fr;
  align-items: end;
  gap: 3vh;
  padding: 0 3vh 1.6vh;
}

.novios {
  display: flex;
  align-items: center;
  gap: 1.6vh;
}

.logo-pantalla {
  width: 7.4vh;
  height: 7.4vh;
  color: var(--verde);
}

.novios .script {
  font-size: 4.4vh;
}

.autor {
  text-align: center;
  max-width: 70vh;
}

.autor .script {
  overflow: hidden;
  padding: 0 1vh;
  font-size: 5.4vh;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--verde-oscuro);
}

.autor .leyenda {
  overflow: hidden;
  font-size: 2.6vh;
  font-style: italic;
  line-height: 1.2;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.autor .caps {
  font-size: 1.9vh;
}

.autor-enter-active,
.autor-leave-active { transition: opacity 0.5s ease; }
.autor-enter-from,
.autor-leave-to { opacity: 0; }

.compartir {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1.4vh;
  font-size: 2.3vh;
  font-style: italic;
  line-height: 1.1;
  text-align: right;
}

.compartir img {
  width: 7.6vh;
  height: 7.6vh;
}

/* ---------- PEDIR LA CLAVE ---------- */
.stage.clave {
  display: grid;
  place-items: center;
  padding: 20px;
}

.clave form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(100%, 440px);
  padding: 32px 28px;
  border-radius: 6px;
  background: var(--marfil);
  color: var(--tinta);
  font-size: 1.1rem;
  text-align: center;
}

.logo-clave {
  width: 80px;
  height: 80px;
  color: var(--verde);
}

.clave .script {
  font-size: 2.6rem;
  color: var(--verde-oscuro);
}

.clave input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--oro);
  border-radius: 4px;
  background: #fff;
  color: var(--titulo);
  font-size: 1rem;
}

.aviso-clave {
  color: #9b3b26;
}

/* Pantallas verticales: la foto arriba y los dos muros debajo */
@media (max-aspect-ratio: 1/1) {
  .stage {
    --alto-max: 52vh;
    --ancho-max: 94vw;
  }

  .muro {
    top: 55.6vh;
    height: 26vh;
    width: calc(50vw - 0.45vh);
  }

  .guirnalda {
    top: 76.5vh;
  }

  .guirnalda img {
    width: 30vh;
  }

  .pie {
    height: auto;
    grid-template-columns: 1fr 1fr;
    gap: 0.4vh 2vh;
    padding: 0 2vh 1.4vh;
  }

  .autor {
    grid-column: 1 / 3;
    grid-row: 1;
    justify-self: center;
  }

  .novios .script { font-size: 3vh; }
  .novios .caps { font-size: 1vh; }
  .logo-pantalla,
  .compartir img { width: 5.4vh; height: 5.4vh; }
  .compartir { font-size: 1.7vh; }
  .autor .script { font-size: 4vh; }
}
</style>
