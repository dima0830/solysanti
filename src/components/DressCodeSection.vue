<template>
  <TarjetaDetalle titulo="Dress Code" resumen="Nuestra paleta de colores para este día" texto-boton="Ver paleta" :icono-en-tarjeta="false">
    <template #icono>
      <!-- Ícono de línea: gancho de ropa -->
      <IconoAcuarela nombre="vestido" />
    </template>

    <!-- en la tarjeta: la pareja vestida según el código, girando en un arco (como en la tarjeta base) -->
    <template #destacado>
      <VideoGiratorio :src="videoPareja" :poster="posterPareja" descripcion="Pareja de invitados vestida según el dress code: ella con vestido largo rosa empolvado, él con guayabera de lino marfil y pantalón beige" />
    </template>

    <VideoGiratorio
      class="video-ventana"
      :src="videoPareja"
      :poster="posterPareja"
      descripcion="Pareja de invitados vestida según el dress code"
    />

    <p class="intro">
      Para mantener la armonía y la estética de nuestra boda, agradecemos respetar la paleta de colores y el código
      de vestuario.
    </p>

    <div class="grupo">
      <p class="quien">Mujeres</p>
      <p class="prenda">Vestido largo<br /><small>liso, no estampado</small></p>
      <div class="muestras">
        <button
          v-for="c in mujeres"
          :key="c.nombre"
          type="button"
          class="muestra"
          :class="{ activa: elegido === c.nombre }"
          :aria-pressed="elegido === c.nombre"
          @click="elegido = elegido === c.nombre ? '' : c.nombre"
        >
          <span class="circulo" :style="{ '--c': c.color }"></span>
          <span class="nombre-color">{{ c.nombre }}</span>
        </button>
      </div>
    </div>

    <div class="grupo">
      <p class="quien">Hombres</p>
      <p class="prenda">Guayabera o camisa de lino<br /><small>en tono hueso o marfil · pantalón beige</small></p>
      <div class="muestras">
        <button
          v-for="c in hombres"
          :key="c.nombre"
          type="button"
          class="muestra"
          :class="{ activa: elegido === c.nombre }"
          :aria-pressed="elegido === c.nombre"
          @click="elegido = elegido === c.nombre ? '' : c.nombre"
        >
          <span class="circulo" :style="{ '--c': c.color }"></span>
          <span class="nombre-color">{{ c.nombre }}</span>
        </button>
      </div>
    </div>

    <div class="no-permitidos">
      <p class="quien-no">Colores no permitidos</p>
      <div class="tachados" aria-hidden="true">
        <span v-for="c in prohibidos" :key="c" class="tachado" :style="{ '--c': c }"></span>
      </div>
      <p class="texto-no">
        Agradecemos evitar el blanco, negro, gris, azul, verde, rojo, fucsia y cualquier color diferente a los
        indicados.
      </p>
    </div>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import { ref } from "vue";
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";
import VideoGiratorio from "@/components/VideoGiratorio.vue";
import videoPareja from "@/assets/videos/dresscode.mp4";
import posterPareja from "@/assets/images/dresscode-pareja.webp";

const mujeres = [
  { nombre: "Rosa empolvado", color: "#e3a7a3" },
  { nombre: "Café mocha", color: "#9a5b2e" },
  { nombre: "Malva", color: "#b88caf" },
  { nombre: "Amarillo mantequilla", color: "#f3dc92" },
  { nombre: "Terracota suave", color: "#d06d48" },
];
const hombres = [
  { nombre: "Hueso", color: "#f4efe4" },
  { nombre: "Marfil", color: "#f6ead2" },
  { nombre: "Beige (pantalón)", color: "#cdb89a" },
];
const prohibidos = ["#ffffff", "#1d1d1d", "#9a9a9a", "#2f5aa8", "#3f8a4a", "#c62828", "#d81b7a"];

const elegido = ref("");
</script>

<style scoped>
.video-ventana {
  max-width: 180px;
  margin: 0 auto 16px;
}

/* (sin uso) abanico de telas */
.abanico {
  position: relative;
  height: 92px;
  margin: 4px auto 10px;
  width: 200px;
}

.gota {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 34px;
  height: 84px;
  margin-left: -17px;
  border-radius: 17px 17px 6px 6px;
  background:
    linear-gradient(115deg, rgba(255, 255, 255, 0.35), transparent 45%, rgba(0, 0, 0, 0.12)),
    var(--c);
  box-shadow: 0 3px 8px rgba(60, 45, 20, 0.2);
  transform-origin: 50% 100%;
  transform: rotate(calc(var(--i) * 17deg));
  transition: transform 0.6s cubic-bezier(0.3, 1.4, 0.5, 1);
}

:global(.detalle:hover) .gota {
  transform: rotate(calc(var(--i) * 21deg)) translateY(-3px);
}

/* VENTANA */
.intro {
  margin: 0 0 18px;
  font-style: italic;
  font-size: 1.05rem;
  line-height: 1.4;
  color: var(--tinta);
}

.grupo {
  padding: 16px 0;
  border-top: 1px solid var(--linea);
}

/* "Mujeres" / "Hombres": la misma letra del texto, sin cursiva ni negrilla, en tono claro */
.quien {
  margin: 0;
  font-family: var(--fuente-texto);
  font-size: 1.75rem;
  font-weight: 400;
  font-style: normal;
  letter-spacing: 0.04em;
  line-height: 1.1;
  color: #8f8068;
}

.prenda {
  margin: 2px 0 14px;
  font-family: var(--fuente-mayus);
  font-size: 0.78rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--oro);
  line-height: 1.6;
}

.prenda small {
  font-size: 0.68rem;
  letter-spacing: 0.14em;
}

.muestras {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 6px;
}

.muestra {
  width: 62px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font: inherit;
  -webkit-tap-highlight-color: transparent;
}

/* círculo de "tela satinada" */
.circulo {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0%, transparent 38%, rgba(255, 255, 255, 0.25) 55%, rgba(0, 0, 0, 0.14) 100%),
    var(--c);
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.06),
    0 3px 8px rgba(60, 45, 20, 0.18);
  transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 0.3s;
}

.muestra.activa .circulo {
  transform: scale(1.28);
  box-shadow:
    0 0 0 3px var(--crema),
    0 0 0 4px var(--oro),
    0 8px 16px rgba(60, 45, 20, 0.25);
}

.nombre-color {
  font-size: 0.85rem;
  line-height: 1.1;
  color: var(--tinta);
}

.muestra.activa .nombre-color {
  color: var(--titulo);
  font-weight: 600;
}

/* NO PERMITIDOS */
.no-permitidos {
  margin-top: 6px;
  padding: 16px 14px;
  border-radius: 14px;
  background: #f1e7d8;
}

.quien-no {
  margin: 0 0 10px;
  font-family: var(--fuente-mayus);
  font-size: 0.78rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--titulo);
}

.tachados {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-bottom: 10px;
}

.tachado {
  position: relative;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--c);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
  opacity: 0.85;
}

.tachado::after {
  content: "";
  position: absolute;
  left: -3px;
  right: -3px;
  top: 50%;
  height: 1.5px;
  background: #7a5a3a;
  transform: rotate(-45deg);
}

.texto-no {
  margin: 0;
  font-style: italic;
  font-size: 1rem;
  line-height: 1.4;
  color: var(--tinta);
}

@media (prefers-reduced-motion: reduce) {
  .gota,
  .circulo {
    transition: none;
  }
}
</style>
