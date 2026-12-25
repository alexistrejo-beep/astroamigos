// Eventos curados de referencia (ISO UTC, no lunares). Los eventos principales de Mi cielo
// (estaciones, planetas, eclipses y meteoros) se calculan con efemérides en
// src/shared/astronomy/astroEvents.js; estos sólo se suman si no repiten uno calculado.
export const ASTRONOMICAL_EVENTS = [
  { id: "eclipse-solar-2027", title: "Eclipse solar total", category: "Eclipses", date: "2027-08-02T10:07:00Z", hemispheres: ["Norte", "Sur"], visibility: "Solo zonas de sombra", summary: "La visibilidad depende del trayecto exacto. No mirar sin filtros certificados." },
];
