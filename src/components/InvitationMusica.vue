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

    <p v-if="enviada" class="texto-seccion">
      ¡Gracias! Anotamos <strong>{{ enviadaCancion }}</strong> para la fiesta.
    </p>

    <form v-else class="formulario" @submit.prevent="enviar">
      <label class="campo">
        <span class="campo-etiqueta">Tu nombre completo</span>
        <input v-model="nombre" class="campo-entrada" type="text" autocomplete="name" placeholder="Ingresa tu nombre" required />
      </label>
      <label class="campo">
        <span class="campo-etiqueta">Canción y artista</span>
        <input v-model="cancion" class="campo-entrada" type="text" placeholder="Nombre de la canción y artista" required />
      </label>
      <label class="campo">
        <span class="campo-etiqueta">Enlace de YouTube (opcional)</span>
        <input v-model="enlace" class="campo-entrada" type="url" placeholder="https://youtube.com/…" />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button type="submit" class="btn-verde" :disabled="enviando">
        {{ enviando ? "Enviando..." : "Sugerir canción" }}
      </button>
    </form>
  </TarjetaDetalle>
</template>

<script setup lang="ts">
import { enviarFormulario } from "@/envio";
import { ref } from "vue";
import TarjetaDetalle from "@/components/TarjetaDetalle.vue";

const nombre = ref("");
const cancion = ref("");
const enlace = ref("");
const enviando = ref(false);
const enviada = ref(false);
const enviadaCancion = ref("");
const error = ref("");

async function enviar() {
  error.value = "";
  enviando.value = true;
  try {
    // Mismo destino que la confirmación de asistencia (ver src/envio.ts)
    await enviarFormulario("/api/canciones", {
      fullName: nombre.value.trim(),
      song: cancion.value.trim(),
      link: enlace.value.trim(),
    });
    enviadaCancion.value = cancion.value.trim();
    enviada.value = true;
  } catch {
    error.value = "No pudimos guardar tu canción. Por favor intenta nuevamente.";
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
