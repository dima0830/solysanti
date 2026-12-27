<template>
  <TarjetaDetalle
    titulo="Música"
    resumen="¿Cuál es la canción que no puede faltar en la lista de reproducción de la fiesta?"
    texto-boton="Sugerir canción"
    titulo-ventana="Sugerir canción"
  >
    <template #icono>
      <IconoAcuarela nombre="gramofono" />
    </template>

    <AvisoInvitado v-if="invitado.estado !== 'listo' && invitado.estado !== 'ejemplo'" />

    <div v-else-if="enviada" class="formulario">
      <p class="texto-seccion">
        ¡Gracias! Anotamos <strong>{{ enviada }}</strong> para la fiesta.
      </p>
      <button type="button" class="btn-verde" @click="enviada = ''">Sugerir otra</button>
    </div>

    <form v-else class="formulario" @submit.prevent="enviar">
      <label class="campo">
        <span class="campo-etiqueta">Canción</span>
        <input v-model="cancion" class="campo-entrada" type="text" maxlength="200" placeholder="Nombre de la canción" required />
      </label>
      <label class="campo">
        <span class="campo-etiqueta">Artista (opcional)</span>
        <input v-model="artista" class="campo-entrada" type="text" maxlength="200" placeholder="¿Quién la canta?" />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button type="submit" class="btn-verde" :disabled="enviando">
        {{ enviando ? "Enviando..." : "Sugerir canción" }}
      </button>
    </form>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import { ref } from "vue";
import AvisoInvitado from "@/components/AvisoInvitado.vue";
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";
import { invitado, simular } from "@/invitado";
import { ErrorInvite, invite } from "@/invite";

const cancion = ref("");
const artista = ref("");
const enviando = ref(false);
/* la última canción enviada ("" = mostrar el formulario) */
const enviada = ref("");
const error = ref("");

async function enviar() {
  const title = cancion.value.trim();
  const artist = artista.value.trim();
  if (!title) {
    error.value = "Por favor escribe el nombre de la canción.";
    return;
  }
  error.value = "";
  enviando.value = true;
  try {
    if (invitado.estado === "ejemplo") await simular();
    else await invite.sugerirCancion(invitado.codigo, { title, ...(artist ? { artist } : {}) });
    enviada.value = title;
    cancion.value = "";
    artista.value = "";
  } catch (e) {
    error.value = e instanceof ErrorInvite ? e.message : "No pudimos guardar tu canción. Por favor intenta nuevamente.";
  } finally {
    enviando.value = false;
  }
}
</script>

<style scoped>
.formulario {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.formulario .btn-verde {
  align-self: center;
}

.error {
  margin: 0;
  color: #9b3b26;
  font-size: 0.95rem;
}
</style>
