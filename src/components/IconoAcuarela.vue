<template>
  <!--
    Ícono ilustrado en acuarela (src/assets/images/iconos/<nombre>.webp).
    Fondo transparente (se le quitó el blanco), así no deja bordes en ningún fondo.
  -->
  <img :src="url" alt="" class="icono-acuarela" aria-hidden="true" loading="lazy" />
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  nombre: "anillos" | "gramofono" | "vestido" | "pergamino" | "sobre" | "camara" | "pluma" | "reloj" | "copas";
}>();

const iconos = import.meta.glob<string>("../assets/images/iconos/*.webp", { eager: true, import: "default" });
const url = computed(() => iconos[`../assets/images/iconos/${props.nombre}.webp`]);
</script>

<style scoped>
.icono-acuarela {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
}
</style>
