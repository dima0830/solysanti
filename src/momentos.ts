/*
  Lleva a la sección de subir fotos ("Momentos"). Se repite mientras cargan las imágenes de
  arriba (que mueven la página), salvo que el invitado ya la esté tocando.
*/
export function irAMomentos() {
  const parar = new AbortController();
  for (const gesto of ["touchstart", "wheel", "keydown", "mousedown"])
    window.addEventListener(gesto, () => parar.abort(), { passive: true, signal: parar.signal });
  const ir = () => {
    if (!parar.signal.aborted) document.getElementById("momentos")?.scrollIntoView({ behavior: "instant", block: "center" });
  };
  ir();
  for (const ms of [300, 1000, 2500]) setTimeout(ir, ms);
  setTimeout(() => parar.abort(), 2600);
}
