/*
  DATOS DE LA BODA DE SOL & SANTIAGO
  Todo lo que cambia de una boda a otra está aquí.
  Confirmado por los novios (17-dic-2026): la tarjeta dice 4:00 p. m. (la ceremonia real es 4:30, pero NO se aclara),
  ceremonia y recepción en el mismo lugar, lluvia de sobres, solo adultos, confirmar antes del 10-feb.
*/
export const boda = {
  novia: "Sol",
  novio: "Santiago",
  // fecha y hora para la cuenta regresiva (hora Colombia, UTC-5)
  fechaISO: "2027-03-12T16:00:00-05:00",
  // cuántas horas antes de la hora del evento EN INVITE se pueden subir fotos (4:00 p. m. - 2 = 2:00 p. m.).
  // Invite las abriría 12 horas antes. Para una prueba basta con cambiar la fecha en Invite.
  fotosHorasAntes: 2,
  diaSemana: "Viernes",
  dia: "12",
  mes: "Marzo",
  anio: "2027",
  hora: "4:00 PM",
  confirmarAntes: "10 de febrero",
  lugar: "Hacienda Las Marías",
  lugarDetalle: "Vía Cumaral, Meta",
  mapa: "https://www.google.com/maps/search/?api=1&query=Hacienda+Las+Mar%C3%ADas+v%C3%ADa+Cumaral+Meta",
};
