<template>
  <!-- Reemplaza a un formulario cuando todavía no se sabe quién es el invitado (ver src/invitado.ts) -->
  <p v-if="invitado.estado === 'cargando'" class="texto-seccion">Buscando tu invitación…</p>
  <template v-else-if="invitado.estado === 'error'">
    <p class="texto-seccion">No pudimos cargar tu invitación. Revisa tu internet e intenta nuevamente.</p>
    <button type="button" class="btn-verde" @click="cargarInvitado">Reintentar</button>
  </template>
  <p v-else-if="vieneDelQr" class="texto-seccion">
    Para subir tus fotos, abre en este celular el enlace personal que te enviaron los novios (búscalo en tu WhatsApp).
  </p>
  <p v-else class="texto-seccion">Abre la invitación desde el enlace personal que te enviaron los novios.</p>
</template>

<script setup lang="ts">
import { cargarInvitado, invitado, vieneDelQr } from "@/invitado";
</script>
