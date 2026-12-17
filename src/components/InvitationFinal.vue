<template>
  <section class="final-section">
    <div v-revelar class="seccion despedida">
      <span class="monograma mono-final" aria-hidden="true"></span>
      <!-- el versículo que eligieron los novios para cerrar -->
      <blockquote class="versiculo">
        <p>A donde tú fueres, iré yo,<br />y donde quiera que vivieres,<br />viviré.</p>
        <span class="filete" aria-hidden="true"></span>
        <cite>Rut 1:16</cite>
      </blockquote>
    </div>

    <!-- orquídeas creciendo desde el borde inferior: cierran la invitación -->
    <GuirnaldaFlores tipo="abajo" />
  </section>
</template>

<style scoped>
.mono-final {
  width: 112px;
  height: 112px;
  margin-bottom: 26px;
  /* dorado claro sobre el verde, como el logo de los novios */
  background: linear-gradient(150deg, #f6e8c4, #d8b878 55%, #f1dfb2);
}

/* CIERRE EN VERDE OLIVA (el color del logo) con texto marfil */
.final-section {
  position: relative;
  overflow: hidden;
  background: radial-gradient(ellipse 90% 60% at 50% 40%, #585b2e, #4a4c25 60%, #3f411f);
}

.despedida {
  padding-top: 100px;
  padding-bottom: 190px;
}

.versiculo {
  margin: 0 auto;
  max-width: 340px;
}

.versiculo p {
  margin: 0;
  font-family: var(--fuente-texto);
  font-size: 1.55rem;
  font-style: italic;
  font-weight: 500;
  line-height: 1.3;
  color: #f8f1e2;
}

.filete {
  display: block;
  width: 130px;
  height: 1px;
  margin: 24px auto 18px;
  background: linear-gradient(90deg, transparent, #dcc28a, transparent);
}

cite {
  font-family: var(--fuente-texto);
  font-size: 1.3rem;
  font-style: italic;
  color: #efe8d6;
}
</style>
