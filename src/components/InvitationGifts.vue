<template>
  <TarjetaDetalle
    titulo="Regalos"
    resumen="Si quieres darnos algo más que tu hermosa presencia…"
  >
    <template #icono>
      <!-- Ícono de línea: caja de regalo -->
      <IconoAcuarela nombre="sobre" />
    </template>

    <!-- los novios pidieron solo esto, sin más texto -->
    <p class="texto-seccion lluvia">Lluvia de sobres</p>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";
</script>

<style scoped>
.lluvia {
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--titulo);
}
</style>
