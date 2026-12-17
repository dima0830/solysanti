<template>
  <TarjetaDetalle
    titulo="Regalos"
    resumen="Si quieres darnos algo más que tu hermosa presencia…"
  >
    <template #icono>
      <!-- Ícono de línea: caja de regalo -->
      <IconoAcuarela nombre="sobre" />
    </template>

    <p class="texto-seccion">
      Tu presencia es nuestro mejor regalo. Si deseas hacernos un obsequio,
      tendremos una <strong>lluvia de sobres</strong> el día de la celebración.
    </p>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";
</script>
