/**
 * Enlaces a visores externos de calle (solo para consultar a ojo, en el navegador del usuario).
 *
 * Google Street View se abre con la API oficial de URL de Google Maps
 * (https://developers.google.com/maps/documentation/urls/get-started#street-view-action) y
 * Apple Maps con su esquema de URL público: abre el mapa en el punto y, si hay cobertura,
 * Look Around se activa desde el propio Apple Maps (no hay parámetro documentado para entrar
 * directamente). Nada se descarga ni se copia: la geometría del juego sigue saliendo de
 * Catastro, IGN, OSM y fotos propias o autorizadas.
 */
export interface Proyeccion {
  lon0: number;
  lat0: number;
  kx: number;
  ky: number;
}

/** Coordenadas del juego (x este, y sur) → longitud y latitud. */
export const aGeo = (p: Proyeccion, x: number, y: number): [number, number] => [p.lon0 + x / p.kx, p.lat0 - y / p.ky];

/** Rumbo (0 = norte, 90 = este) para mirar desde `desde` hacia `hacia`, en coordenadas del juego. */
export const rumbo = (desde: readonly [number, number], hacia: readonly [number, number]) =>
  ((Math.atan2(hacia[0] - desde[0], -(hacia[1] - desde[1])) * 180) / Math.PI + 360) % 360;

const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

/** Street View en el punto de la calle, mirando a la fachada. */
export function urlStreetView(lon: number, lat: number, heading: number, pitch = 8) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${r6(lat)},${r6(lon)}&heading=${Math.round(heading)}&pitch=${pitch}&fov=80`;
}

/** Apple Maps en el punto (vista satélite cercana); Look Around se abre desde ahí. */
export function urlAppleMaps(lon: number, lat: number, nombre = "") {
  return `https://maps.apple.com/?ll=${r6(lat)},${r6(lon)}&z=19&t=k${nombre ? `&q=${encodeURIComponent(nombre)}` : ""}`;
}

/** Los dos enlaces para un edificio visto desde un punto de su calle. */
export function visoresEdificio(p: Proyeccion, calle: readonly [number, number], centro: readonly [number, number], nombre = "") {
  const [lon, lat] = aGeo(p, calle[0], calle[1]);
  const h = rumbo(calle, centro);
  return { streetView: urlStreetView(lon, lat, h), appleMaps: urlAppleMaps(lon, lat, nombre), lon, lat, rumbo: Math.round(h) };
}
