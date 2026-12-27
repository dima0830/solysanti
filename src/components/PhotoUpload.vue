<template>
  <section id="momentos" class="fotos-section panel">
    <div v-revelar class="seccion">
      <h2 class="titulo-seccion">Momentos</h2>
      <p class="texto-seccion">Comparte tus fotos de este hermoso día</p>

      <!-- Ícono de línea: fotos -->
      <div class="icono-linea icono-grande"><IconoAcuarela nombre="copas" /></div>

      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        multiple
        class="input-oculto"
        @change="handleFileSelect"
      />

      <!-- VISTA PREVIA -->
      <div v-if="selectedFiles.length" class="preview-grid">
        <div v-for="(file, index) in selectedFiles" :key="file.preview" class="preview-item">
          <img :src="file.preview" :alt="file.name" />
          <button type="button" class="btn-remove" :aria-label="`Quitar ${file.name}`" :disabled="isSubmitting" @click="removeFile(index)">✕</button>
        </div>
      </div>

      <AvisoInvitado v-if="invitado.estado !== 'listo' && invitado.estado !== 'ejemplo'" />
      <p v-else-if="!abiertas" class="texto-seccion">A partir del {{ fechaApertura }} podrás subir tus fotos aquí.</p>
      <div v-else class="acciones">
        <button type="button" class="btn-verde" :disabled="isSubmitting" @click="triggerFileInput">
          {{ selectedFiles.length ? "Añadir más" : "Subir fotos" }}
        </button>
        <button v-if="selectedFiles.length" type="button" class="btn-verde" :disabled="isSubmitting" @click="enviarFotos">
          {{ isSubmitting ? `Enviando… (faltan ${selectedFiles.length})` : `Enviar (${selectedFiles.length})` }}
        </button>
      </div>

      <p v-if="statusMessage" class="status-message" :class="statusType">{{ statusMessage }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AvisoInvitado from "@/components/AvisoInvitado.vue";
import { invitado, simular } from "@/invitado";
import { ErrorInvite, invite } from "@/invite";

/* Las fotos se abren unas horas antes de la boda (ver fotosHorasAntes en src/datos.ts) */
const ahora = ref(Date.now());
let reloj = 0;
onMounted(() => (reloj = window.setInterval(() => (ahora.value = Date.now()), 30000)));
onBeforeUnmount(() => clearInterval(reloj));
const abiertas = computed(() => ahora.value >= invitado.fotosDesde);
const fechaApertura = computed(() =>
  new Date(invitado.fotosDesde).toLocaleString("es-CO", {
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Bogota",
  }),
);

interface PreviewFile {
  file: File;
  name: string;
  preview: string;
}

const fileInputRef = ref<HTMLInputElement | null>(null);
const selectedFiles = ref<PreviewFile[]>([]);
const isSubmitting = ref(false);
const statusMessage = ref("");
const statusType = ref<"success" | "error">("success");

function triggerFileInput() {
  fileInputRef.value?.click();
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement;
  if (!target.files) return;
  Array.from(target.files).forEach((file) => {
    if (file.type.startsWith("image/")) {
      selectedFiles.value.push({
        file,
        name: file.name,
        preview: URL.createObjectURL(file),
      });
    }
  });
  target.value = "";
  statusMessage.value = "";
}

function removeFile(index: number) {
  URL.revokeObjectURL(selectedFiles.value[index].preview);
  selectedFiles.value.splice(index, 1);
}

async function enviarFotos() {
  if (!selectedFiles.value.length) return;

  isSubmitting.value = true;
  statusMessage.value = "";

  try {
    // de una en una: cada foto guardada sale de la lista, así un reintento no la repite
    while (selectedFiles.value.length) {
      if (invitado.estado === "ejemplo") await simular();
      else await invite.subirFoto(invitado.codigo, selectedFiles.value[0].file);
      removeFile(0);
    }
    statusType.value = "success";
    statusMessage.value = "¡Gracias por compartir tus recuerdos!";
  } catch (e) {
    statusType.value = "error";
    statusMessage.value = e instanceof ErrorInvite ? e.message : "Error al subir las fotos. Inténtalo de nuevo.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped>
.fotos-section {
  overflow: hidden;
}

.fotos-section .seccion {
  padding-top: 100px;
  padding-bottom: 100px;
}

.input-oculto {
  display: none;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 12px;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
  gap: 8px;
  max-width: 340px;
  margin: 6px auto 0;
}

.preview-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 3px 8px rgba(60, 50, 30, 0.2);
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.btn-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(30, 30, 20, 0.65);
  color: #fff;
  font-size: 0.65rem;
  cursor: pointer;
}

.status-message {
  margin: 16px 0 0;
  font-size: 1.05rem;
  font-style: italic;
  color: var(--verde);
}

.status-message.error {
  color: #9b3b26;
}
</style>
