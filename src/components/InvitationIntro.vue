<template>
  <!--
    LA FECHA EN UN CALENDARIO (pedido de los novios, en lugar de los círculos para raspar):
    el mes de la boda con un corazón dibujado a mano alrededor del día.
  -->
  <section id="fecha" class="fecha-section panel">
    <div v-revelar class="seccion contenido">
      <h2 class="titulo-seccion">Guarda la fecha</h2>

      <div class="filete" aria-hidden="true"><span></span></div>

      <div ref="calendario" class="calendario" :class="{ visto }">
        <p class="mes">{{ nombreMes }}</p>
        <div class="grilla" :aria-label="`${nombreMes} ${anio}`">
          <span v-for="(d, i) in DIAS" :key="'d' + i" class="dia-semana" aria-hidden="true">{{ d }}</span>
          <span v-for="n in hueco" :key="'h' + n" aria-hidden="true"></span>
          <span
            v-for="n in diasDelMes"
            :key="n"
            class="dia"
            :class="{ boda: n === diaBoda }"
            :aria-label="n === diaBoda ? `${n}, día de la boda` : undefined"
          >
            <svg v-if="n === diaBoda" class="corazon" viewBox="0 0 64 58" aria-hidden="true">
              <path
                d="M32 54 C 20 45, 4 34, 4 19 C 4 9, 11 3, 19 3 C 25.5 3, 30 7.5, 32 13 C 34 7.5, 38.5 3, 45 3 C 53 3, 60 9, 60 19 C 60 34, 44 45, 32 54"
                pathLength="1"
              />
            </svg>
            <span class="numero">{{ n }}</span>
          </span>
        </div>
        <p class="pie">{{ boda.diaSemana }} {{ diaBoda }} de {{ nombreMes.toLowerCase() }} de {{ anio }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { boda } from "@/datos";

/* la semana empieza el domingo, como en la referencia de los novios */
const DIAS = ["D", "L", "M", "M", "J", "V", "S"];
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const [anio, mes, diaBoda] = boda.fechaISO.slice(0, 10).split("-").map(Number);
const nombreMes = MESES[mes - 1];
const hueco = new Date(anio, mes - 1, 1).getDay();
const diasDelMes = new Date(anio, mes, 0).getDate();

/* el corazón se dibuja cuando el calendario aparece en pantalla */
const calendario = ref<HTMLElement | null>(null);
const visto = ref(false);
let observador: IntersectionObserver | null = null;

onMounted(() => {
  observador = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        visto.value = true;
        observador?.disconnect();
      }
    },
    { threshold: 0.5 },
  );
  if (calendario.value) observador.observe(calendario.value);
});
onBeforeUnmount(() => observador?.disconnect());
</script>

<style scoped>
.contenido {
  padding-top: 100px;
  padding-bottom: 34px;
}

/* línea fina con un punto al centro */
.filete {
  position: relative;
  width: min(86%, 320px);
  height: 1px;
  margin: 6px auto 26px;
  background: linear-gradient(90deg, transparent, var(--titulo) 12%, var(--titulo) 88%, transparent);
  opacity: 0.7;
}

.filete span {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 9px;
  height: 9px;
  translate: -50% -50%;
  border-radius: 50%;
  background: var(--crema);
}

.filete span::after {
  content: "";
  position: absolute;
  inset: 2.5px;
  border-radius: 50%;
  background: var(--titulo);
}

.calendario {
  width: min(92%, 340px);
  margin: 0 auto;
  color: var(--titulo);
}

.mes {
  margin: 0 0 18px;
  font: 500 1.15rem var(--fuente-mayus);
  letter-spacing: 0.32em;
  text-transform: uppercase;
  text-indent: 0.32em;
}

.grilla {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 14px;
  justify-items: center;
  align-items: center;
}

.dia-semana {
  margin-bottom: 4px;
  font: 500 0.82rem var(--fuente-mayus);
  letter-spacing: 0.08em;
  color: #6f6656;
}

.dia {
  position: relative;
  display: grid;
  place-items: center;
  width: 2.2em;
  height: 2.2em;
  font: 400 1.18rem var(--fuente-texto);
}

.dia.boda .numero {
  position: relative;
  font-weight: 600;
  color: var(--verde-oscuro);
}

/* corazón a mano alzada alrededor del día: se dibuja con el trazo */
.corazon {
  position: absolute;
  left: 50%;
  top: 54%;
  width: 2.75em;
  translate: -50% -50%;
  overflow: visible;
}

.corazon path {
  fill: none;
  stroke: var(--titulo);
  stroke-width: 1.3;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 1.6s cubic-bezier(0.55, 0, 0.3, 1) 0.4s;
}

.visto .corazon path {
  stroke-dashoffset: 0;
}

.pie {
  margin: 26px 0 0;
  font: italic 400 1.15rem var(--fuente-texto);
  color: #6f6656;
}

@media (prefers-reduced-motion: reduce) {
  .corazon path {
    transition: none;
    stroke-dashoffset: 0;
  }
}
</style>
