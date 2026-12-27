<template>
  <section id="confirmar" v-revelar class="seccion confirmacion panel">
    <h2 class="titulo-seccion">Confirmación</h2>
    <p class="texto-seccion">¿Nos acompañas en este día tan especial?</p>
    <p class="texto-seccion fecha-limite">Por favor confirma antes del <strong>{{ boda.confirmarAntes }}</strong>.</p>

    <!-- Ícono de línea: lista con vistos -->
    <div class="icono-linea icono-grande"><IconoAcuarela nombre="pluma" /></div>

    <AvisoInvitado v-if="!puedeResponder" />
    <template v-else-if="respondio">
      <p class="texto-seccion gracias">
        <template v-if="invitado.respuesta === 'confirmed'">
          ¡Gracias, <strong>{{ invitado.nombre }}</strong>! Recibimos tu confirmación
          <template v-if="invitado.asistentes < invitado.pases">
            con {{ invitado.asistentes }} de tus {{ invitado.pases }} pases.
          </template>
          <template v-else>con {{ invitado.asistentes }} {{ invitado.asistentes === 1 ? "pase" : "pases" }}.</template>
        </template>
        <template v-else>
          Gracias por avisarnos, <strong>{{ invitado.nombre }}</strong>. Te vamos a extrañar.
        </template>
      </p>
      <button type="button" class="btn-verde" @click="abrir">Cambiar mi respuesta</button>
    </template>
    <button v-else type="button" class="btn-verde" @click="abrir">
      Confirmar asistencia
    </button>

    <VentanaModal :abierta="abierta" titulo="¿Asistes a la celebración?" @cerrar="abierta = false">
      <template #icono>
        <!-- copas de brindis -->
        <IconoAcuarela nombre="pluma" />
      </template>

      <form class="rsvp-form" @submit.prevent="confirmAttendance">
        <div class="radios" role="radiogroup" aria-label="¿Asistirás?">
          <label v-for="opcion in opcionesAsistencia" :key="opcion.valor" class="radio">
            <input v-model="attendance" type="radio" name="asistencia" :value="opcion.valor" />
            <span>{{ opcion.texto }}</span>
          </label>
        </div>

        <!-- PASES: con enlace personalizado se pregunta si usarán todos los pases asignados -->
        <fieldset v-if="isAttending && invitado.pases > 1" class="campo">
          <legend class="campo-etiqueta">Tienes {{ invitado.pases }} pases. ¿Los usarán todos?</legend>
          <div class="pases">
            <button type="button" class="pase opcion" :class="{ activo: usaTodos === true }" :aria-pressed="usaTodos === true" @click="elegirTodos(true)">
              Sí, los {{ invitado.pases }}
            </button>
            <button type="button" class="pase opcion" :class="{ activo: usaTodos === false }" :aria-pressed="usaTodos === false" @click="elegirTodos(false)">
              No, seremos menos
            </button>
          </div>
          <template v-if="usaTodos === false">
            <p class="campo-etiqueta sub">¿Cuántos usarán?</p>
            <div class="pases">
              <button
                v-for="num in invitado.pases - 1"
                :key="num"
                type="button"
                class="pase"
                :class="{ activo: passesCount === num }"
                :aria-pressed="passesCount === num"
                @click="passesCount = num"
              >
                {{ num }}
              </button>
            </div>
          </template>
        </fieldset>

        <p v-else-if="isAttending && invitado.pases === 1" class="campo-etiqueta un-pase">Tienes 1 pase reservado para ti.</p>

        <label class="campo">
          <span class="campo-etiqueta">Mensaje para los novios</span>
          <input v-model="guestMessage" type="text" maxlength="1000" class="campo-entrada" placeholder="Escribe algo bonito… (opcional)" />
        </label>

        <p v-if="confirmationError" class="error">{{ confirmationError }}</p>

        <button class="btn-verde enviar" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? "Enviando..." : "Enviar asistencia" }}
        </button>
      </form>
    </VentanaModal>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import AvisoInvitado from "@/components/AvisoInvitado.vue";
import VentanaModal from "@/components/VentanaModal.vue";
import { guardarRespuesta, invitado, simular } from "@/invitado";
import { ErrorInvite, invite } from "@/invite";
import { boda } from "@/datos";

type Asistencia = "confirmed" | "declined";
const opcionesAsistencia: { valor: Asistencia; texto: string }[] = [
  { valor: "confirmed", texto: "¡Sí, confirmo!" },
  { valor: "declined", texto: "No puedo 😢" },
];

const abierta = ref(false);
const guestMessage = ref("");
const attendance = ref<Asistencia | "">("");
const passesCount = ref<number | null>(null);
/* ¿usarán todos los pases asignados? (null = aún no responde) */
const usaTodos = ref<boolean | null>(null);
function elegirTodos(todos: boolean) {
  usaTodos.value = todos;
  passesCount.value = todos ? invitado.pases : null;
}
const confirmationError = ref("");
const isSubmitting = ref(false);

const puedeResponder = computed(() => invitado.estado === "listo" || invitado.estado === "ejemplo");
const respondio = computed(() => invitado.respuesta !== "pending");
const isAttending = computed(() => attendance.value === "confirmed");

/* La ventana se abre con lo que el invitado ya había respondido, para que solo cambie lo
   que quiera (Invite reemplaza la respuesta anterior completa, incluido el mensaje) */
function abrir() {
  const asistia = invitado.respuesta === "confirmed";
  attendance.value = invitado.respuesta === "pending" ? "" : invitado.respuesta;
  guestMessage.value = invitado.mensaje;
  usaTodos.value = asistia ? invitado.asistentes >= invitado.pases : null;
  passesCount.value = invitado.pases === 1 ? 1 : asistia ? invitado.asistentes : null;
  confirmationError.value = "";
  abierta.value = true;
}

async function confirmAttendance() {
  if (!attendance.value) {
    confirmationError.value = "Por favor selecciona si asistirás.";
    return;
  }
  if (isAttending.value && !passesCount.value) {
    confirmationError.value =
      usaTodos.value === null ? "Por favor dinos si usarán todos los pases." : "Por favor selecciona cuántos pases usarán.";
    return;
  }

  confirmationError.value = "";
  isSubmitting.value = true;
  const status = attendance.value;
  const attendees = isAttending.value ? (passesCount.value ?? 1) : 0;
  const message = guestMessage.value.trim();

  try {
    if (invitado.estado === "ejemplo") {
      await simular();
      guardarRespuesta({ name: invitado.nombre, passes: invitado.pases, status, attendees, message });
    } else {
      guardarRespuesta(
        await invite.confirmar(invitado.codigo, {
          status,
          ...(attendees ? { attendees } : {}),
          ...(message ? { message } : {}),
        }),
      );
    }
    abierta.value = false;
  } catch (e) {
    confirmationError.value =
      e instanceof ErrorInvite ? e.message : "No pudimos guardar tu confirmación. Por favor intenta nuevamente.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped>
.pase.opcion {
  width: auto;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 1.05rem;
}

.campo-etiqueta.sub {
  margin: 12px 0 6px;
}

.un-pase {
  margin: 0;
  font-style: italic;
}

.fecha-limite {
  margin-top: 4px;
  font-style: italic;
  color: var(--oro);
}

.confirmacion {
  padding-top: 100px;
  padding-bottom: 100px;
}

.gracias {
  margin-top: 4px;
}

.rsvp-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: left;
}

.radios {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin-bottom: 4px;
}

.radio {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1.05rem;
  color: var(--titulo);
  cursor: pointer;
}

.radio input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--verde);
}

.pases {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.pase {
  width: 42px;
  height: 42px;
  padding: 0;
  border: 1px solid var(--oro-claro);
  border-radius: 50%;
  background: transparent;
  font-family: var(--fuente-titulo);
  font-size: 1.2rem;
  color: var(--titulo);
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.pase.activo {
  border-color: var(--verde);
  background: var(--verde);
  color: #fff;
}

.error {
  margin: 0;
  font-size: 0.95rem;
  color: #9b3b26;
  text-align: center;
}

.enviar {
  align-self: center;
  margin-top: 6px;
}
</style>
