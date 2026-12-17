<template>
  <TarjetaDetalle titulo="Tips y Notas" resumen="Información adicional a considerar">
    <template #icono>
      <!-- Ícono de línea: portapapeles con visto -->
      <IconoAcuarela nombre="pergamino" />
    </template>

    <ul class="lista">
      <li>¡Por favor, sé puntual! Te esperamos a las {{ boda.hora.replace("PM", "p. m.") }}.</li>
      <li>Queremos que disfrutes la fiesta al máximo: es una celebración solo para adultos.</li>
      <li>Confirma tu asistencia antes del {{ boda.confirmarAntes }} para preparar todo con cariño.</li>
      <li>Respeta la paleta de colores del dress code: será parte de nuestros recuerdos.</li>
      <li>¡Olvídate de todo y a disfrutar!</li>
    </ul>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";
import { boda } from "@/datos";
</script>

<style scoped>
.lista {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 1.05rem;
  line-height: 1.4;
  color: var(--tinta);
}

.lista li + li {
  margin-top: 10px;
}

.lista li::before {
  content: "•";
  margin-right: 6px;
  color: var(--oro);
}
</style>
