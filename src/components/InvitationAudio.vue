<template>
  <!-- Botón flotante de música, en la esquina inferior derecha (como en el video) -->
  <button
    type="button"
    class="musica-flotante"
    :class="{ sonando }"
    :aria-label="sonando ? 'Pausar música' : 'Reproducir música'"
    @click="alternar"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
      <circle cx="17.5" cy="16" r="2.5" fill="currentColor" />
    </svg>
    <span class="texto">{{ sonando ? "Pausar" : "Música" }}</span>

    <audio ref="marchaRef" :src="marchaUrl" preload="auto" loop></audio>
    <audio ref="audioRef" :src="cancionUrl" preload="none" loop></audio>
  </button>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import cancionUrl from "@/assets/audio/Joan-Sebastian-Disename.mp3";
/* Marcha nupcial (Wagner, "Bridal Chorus"): Kevin MacLeod, incompetech.com, CC BY 2.0 — crédito en el cierre */
import marchaUrl from "@/assets/audio/marcha-nupcial-wagner.mp3";

/*
  DOS MÚSICAS:
  1) al tocar las puertas de la entrada suena la marcha nupcial, suave;
  2) al tocar "Abrir invitación" la marcha se desvanece y empieza la canción de los novios.
  El botón flotante pausa o reanuda la que esté sonando.
*/
const VOLUMEN_MARCHA = 0.55;

const audioRef = ref<HTMLAudioElement | null>(null);
const marchaRef = ref<HTMLAudioElement | null>(null);
const sonando = ref(false);
let actual: "marcha" | "cancion" = "marcha";

const pista = () => (actual === "marcha" ? marchaRef.value : audioRef.value);

async function reproducir(audio: HTMLAudioElement | null) {
  if (!audio) return;
  try {
    await audio.play();
    sonando.value = true;
  } catch (error) {
    sonando.value = false;
    console.error("No se pudo reproducir el audio.", error);
  }
}

/* baja el volumen poco a poco y pausa (en iPhone el volumen no se puede cambiar: solo pausa) */
function desvanecer(audio: HTMLAudioElement | null, ms = 1400) {
  if (!audio || audio.paused) return;
  const inicio = audio.volume;
  const t0 = performance.now();
  const paso = (t: number) => {
    const avance = Math.min(1, (t - t0) / ms);
    audio.volume = inicio * (1 - avance);
    if (avance < 1 && audio.volume > 0.01) requestAnimationFrame(paso);
    else audio.pause();
  };
  requestAnimationFrame(paso);
}

/* la entrada pide la marcha al tocar las puertas */
function alPedirMarcha() {
  const marcha = marchaRef.value;
  if (!marcha || !marcha.paused) return;
  actual = "marcha";
  marcha.volume = VOLUMEN_MARCHA;
  reproducir(marcha);
}

/* "Abrir invitación": cambia a la canción de los novios */
function alPedirMusica() {
  if (actual === "cancion" && !audioRef.value?.paused) return;
  desvanecer(marchaRef.value);
  actual = "cancion";
  setTimeout(() => reproducir(audioRef.value), 600);
}

onMounted(() => {
  window.addEventListener("invitacion:marcha", alPedirMarcha);
  window.addEventListener("invitacion:musica", alPedirMusica);
});
onBeforeUnmount(() => {
  window.removeEventListener("invitacion:marcha", alPedirMarcha);
  window.removeEventListener("invitacion:musica", alPedirMusica);
});

async function alternar() {
  const audio = pista();
  if (!audio) return;
  if (audio.paused) {
    await reproducir(audio);
  } else {
    audio.pause();
    sonando.value = false;
  }
}
</script>

<style scoped>
.musica-flotante {
  position: fixed;
  /* pegado al borde derecho de la invitación (480 px) en pantallas grandes */
  right: max(14px, calc(50% - 240px + 14px));
  bottom: 18px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  width: 54px;
  height: 54px;
  padding: 7px 0 0;
  border: 1px solid var(--oro-claro);
  border-radius: 50%;
  background: rgba(253, 251, 247, 0.94);
  color: var(--titulo);
  box-shadow: 0 8px 18px -8px rgba(60, 50, 30, 0.5);
  cursor: pointer;
}

.musica-flotante svg {
  width: 22px;
  height: 22px;
}

.sonando svg {
  animation: vaiven 1.2s ease-in-out infinite;
}

.texto {
  font-family: var(--fuente-texto);
  font-size: 0.7rem;
  line-height: 1;
}

@keyframes vaiven {
  0%,
  100% {
    transform: rotate(-8deg);
  }
  50% {
    transform: rotate(8deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sonando svg {
    animation: none;
  }
}
</style>
