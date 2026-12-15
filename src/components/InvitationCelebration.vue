<template>
  <!-- FALTAN -->
  <section class="seccion faltan panel">
    <div v-revelar>
      <div class="reloj"><IconoAcuarela nombre="reloj" /></div>
      <h2 class="titulo-seccion">Faltan</h2>
      <CountdownTimer :event-date="eventDate" />
    </div>
    
  </section>

  <GuirnaldaFlores tipo="divisor" />

  <!-- CELEBRACIÓN: tarjeta flotante sobre el video de fondo -->
  <section class="celebracion">

    <div v-revelar class="tarjeta tarjeta-evento">
      <!-- Ilustración: dos anillos dorados entrelazados -->
      <div class="anillos"><IconoAcuarela nombre="anillos" /></div>

      <h2 class="titulo-mayus">CEREMONIA Y CELEBRACIÓN</h2>
      <span class="filete" aria-hidden="true"></span>
      <p class="mes">{{ boda.mes }}</p>

      <div class="fila-fecha">
        <span class="lado">{{ boda.diaSemana.toUpperCase() }}</span>
        <span class="dia">{{ boda.dia }}</span>
        <span class="lado">{{ boda.hora || "POR DEFINIR" }}</span>
      </div>
      <p class="anio">{{ boda.anio }}</p>

      <p class="lugar">{{ boda.lugar }}</p>
      <p class="lugar-detalle">{{ boda.lugarDetalle }}</p>

      <a :href="boda.mapa" target="_blank" rel="noopener noreferrer" class="btn-verde">
        ¿Cómo llegar?
      </a>
    </div>

  </section>

  <GuirnaldaFlores tipo="divisor" />
</template>

<script setup lang="ts">
import CountdownTimer from "@/components/CountdownTimer.vue";
import GuirnaldaFlores from "@/components/GuirnaldaFlores.vue";

defineProps<{
  eventDate: string;
}>();

import { boda } from "@/datos";
</script>

<style scoped>
.reloj {
  width: 92px;
  height: 92px;
  margin: 0 auto 6px;
}

.lugar-detalle {
  margin: -6px 0 16px;
  font-size: 0.95rem;
  color: var(--tinta);
  opacity: 0.8;
}

.faltan {
  padding-top: 20px;
  padding-bottom: 100px;
}

.corazon {
  display: block;
  width: 26px;
  height: 26px;
  margin: 16px auto 0;
  color: var(--oro);
  animation: latir 2.2s ease-in-out infinite;
}

@keyframes latir {
  0%,
  100% {
    transform: scale(1);
  }
  15% {
    transform: scale(1.18);
  }
  30% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.12);
  }
}

/* Transparente: la tarjeta flota sobre el video de fondo */
.celebracion {
  position: relative;
  overflow: hidden;
}

.tarjeta-evento {
  z-index: 2;
  /* angosta y centrada: a los lados se ve el video de fondo */
  width: min(calc(100% - 48px), 300px);
  margin: 110px auto;
  padding-top: 22px;
}

.anillos {
  display: block;
  width: 116px;
  height: 92px;
  margin: 0 auto 6px;
}

.filete {
  display: block;
  width: 70%;
  height: 1px;
  margin: 8px auto 10px;
  background: var(--linea);
}

.mes {
  margin: 0 0 6px;
  font-family: var(--fuente-mayus);
  font-size: 0.85rem;
  letter-spacing: 2px;
  color: var(--oro);
}

.fila-fecha {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.lado {
  padding: 5px 0;
  border-block: 1px solid var(--oro-claro);
  font-family: var(--fuente-mayus);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: var(--titulo);
}

.dia {
  font-family: var(--fuente-titulo);
  font-size: 3.4rem;
  font-weight: 600;
  line-height: 1;
  color: var(--verde-oscuro);
}

.anio {
  margin: 2px 0 14px;
  font-family: var(--fuente-mayus);
  font-size: 0.8rem;
  letter-spacing: 2px;
  color: var(--titulo);
}

.lugar {
  margin: 0;
  font-size: 1.1rem;
  font-style: italic;
  color: var(--tinta);
}
</style>
