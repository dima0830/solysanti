<template>
  <!-- Botón fijo "Sube tus fotos": solo durante la boda (ver enFiesta en src/invitado.ts).
       Se esconde cuando la sección de fotos ya está a la vista -->
  <Transition name="aparecer">
    <button v-if="enFiesta && !enMomentos" type="button" class="boton-fotos" @click="irAMomentos">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
        <path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" />
        <circle cx="12" cy="13" r="3.6" />
      </svg>
      Sube tus fotos
    </button>
  </Transition>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { enFiesta } from "@/invitado";
import { irAMomentos } from "@/momentos";

const enMomentos = ref(false);
const observador = new IntersectionObserver(([e]) => (enMomentos.value = e!.isIntersecting), { threshold: 0.25 });
onMounted(() => {
  const seccion = document.getElementById("momentos");
  if (seccion) observador.observe(seccion);
});
onBeforeUnmount(() => observador.disconnect());
</script>

<style scoped>
.boton-fotos {
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 54px;
  padding: 0 20px;
  border: 2px solid var(--tarjeta);
  border-radius: 6px;
  background: var(--verde);
  color: #fff;
  font-family: var(--fuente-texto);
  font-size: 1.25rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transform: translateX(-50%);
  box-shadow: 0 8px 22px rgba(40, 32, 20, 0.45);
}

.boton-fotos svg {
  width: 26px;
  height: 26px;
}

/* pulso suave: un marco marfil que se abre y se desvanece */
.boton-fotos::after {
  content: "";
  position: absolute;
  inset: -2px;
  border: 2px solid var(--tarjeta);
  border-radius: 8px;
  pointer-events: none;
  animation: pulso 2.6s ease-out infinite;
}

@keyframes pulso {
  0% { opacity: 0.9; transform: scale(1); }
  60%, 100% { opacity: 0; transform: scale(1.12, 1.4); }
}

@media (prefers-reduced-motion: reduce) {
  .boton-fotos::after { animation: none; opacity: 0; }
}

/* celulares angostos: deja libre el botón de música */
@media (max-width: 374px) {
  .boton-fotos {
    left: calc(50% - 26px);
    padding: 0 14px;
    font-size: 1.15rem;
  }
}

.aparecer-enter-active,
.aparecer-leave-active { transition: opacity 0.4s ease; }
.aparecer-enter-from,
.aparecer-leave-to { opacity: 0; }
</style>
