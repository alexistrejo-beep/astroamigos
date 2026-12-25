// Ciudades para selección manual. Coordenadas aproximadas del centro urbano (2 decimales ≈ 1 km)
// y zona horaria IANA oficial.
export const CITIES = [
  { id: "asuncion", name: "Asunción", country: "Paraguay", lat: -25.26, lon: -57.58, timeZone: "America/Asuncion" },
  { id: "barcelona", name: "Barcelona", country: "España", lat: 41.39, lon: 2.17, timeZone: "Europe/Madrid" },
  { id: "bogota", name: "Bogotá", country: "Colombia", lat: 4.71, lon: -74.07, timeZone: "America/Bogota" },
  { id: "buenos-aires", name: "Buenos Aires", country: "Argentina", lat: -34.6, lon: -58.38, timeZone: "America/Argentina/Buenos_Aires" },
  { id: "caracas", name: "Caracas", country: "Venezuela", lat: 10.49, lon: -66.88, timeZone: "America/Caracas" },
  { id: "cdmx", name: "Ciudad de México", country: "México", lat: 19.43, lon: -99.13, timeZone: "America/Mexico_City" },
  { id: "guatemala", name: "Ciudad de Guatemala", country: "Guatemala", lat: 14.63, lon: -90.51, timeZone: "America/Guatemala" },
  { id: "la-paz", name: "La Paz", country: "Bolivia", lat: -16.5, lon: -68.15, timeZone: "America/La_Paz" },
  { id: "lima", name: "Lima", country: "Perú", lat: -12.05, lon: -77.04, timeZone: "America/Lima" },
  { id: "madrid", name: "Madrid", country: "España", lat: 40.42, lon: -3.7, timeZone: "Europe/Madrid" },
  { id: "montevideo", name: "Montevideo", country: "Uruguay", lat: -34.9, lon: -56.16, timeZone: "America/Montevideo" },
  { id: "quito", name: "Quito", country: "Ecuador", lat: -0.18, lon: -78.47, timeZone: "America/Guayaquil" },
  { id: "san-jose", name: "San José", country: "Costa Rica", lat: 9.93, lon: -84.08, timeZone: "America/Costa_Rica" },
  { id: "santiago", name: "Santiago", country: "Chile", lat: -33.45, lon: -70.67, timeZone: "America/Santiago" },
];

export const getCity = (id) => CITIES.find((c) => c.id === id) ?? null;
