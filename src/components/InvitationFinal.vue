<template>
  <section class="final-section">
    <div v-revelar class="seccion despedida">
      <span class="monograma mono-final" aria-hidden="true"></span>
      <p class="nombres">
        <span>Sol</span>
        <span class="amp">&amp;</span>
        <span>Santiago</span>
      </p>
      <span class="filete" aria-hidden="true"></span>
      <p class="los-esperamos">¡Los esperamos!</p>
      <p class="credito">Marcha nupcial: «Bridal Chorus» de Wagner, interpretada por Kevin MacLeod (incompetech.com), licencia CC BY 2.0.</p>
    </div>

    <!-- orquídeas creciendo desde el borde inferior: cierran la invitación -->
    <GuirnaldaFlores tipo="abajo" />
  </section>
</template>

<style scoped>
.credito {
  max-width: 280px;
  margin: 28px auto 0;
  font-size: 0.72rem;
  line-height: 1.35;
  color: #efe8d6;
  opacity: 0.55;
}

.mono-final {
  width: 96px;
  height: 96px;
  margin-bottom: 18px;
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

.nombres {
  display: flex;
  flex-direction: column;
  margin: 0;
  font-family: var(--fuente-cursiva);
  font-size: 3.2rem;
  line-height: 1;
  color: #f8f1e2;
}

.amp {
  font-family: var(--fuente-titulo);
  font-size: 1.6rem;
  font-style: italic;
  color: #dcc28a;
}

.filete {
  display: block;
  width: 110px;
  height: 1px;
  margin: 16px auto 12px;
  background: linear-gradient(90deg, transparent, #dcc28a, transparent);
}

.los-esperamos {
  margin: 0;
  font-size: 1.4rem;
  font-style: italic;
  color: #efe8d6;
}
</style>
