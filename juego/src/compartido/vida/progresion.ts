/**
 * Progresión del personaje: 100 niveles, desbloqueos y logros.
 *
 * Los ocho primeros umbrales son los de siempre (las zonas de la ciudad se abren igual que
 * antes); a partir de ahí la curva crece de forma suave para que cada nivel cueste algo más.
 */

const BASE = [0, 15, 40, 80, 130, 200, 290, 400, 530, 680, 850, 1050];
export const NIVEL_MAXIMO = 100;

/** XP total necesaria para alcanzar cada nivel (índice 0 = nivel 1). */
export const UMBRALES: number[] = (() => {
  const u = [...BASE];
  while (u.length < NIVEL_MAXIMO) {
    const n = u.length; // siguiente nivel = n + 1
    const paso = Math.round(200 + 12 * (n - 11) + 0.9 * (n - 11) ** 2);
    u.push(u[u.length - 1] + paso);
  }
  return u;
})();

export const nivelDeXP = (xp: number) => {
  let n = 1;
  while (n < NIVEL_MAXIMO && xp >= UMBRALES[n]) n++;
  return n;
};

/** Progreso dentro del nivel actual (0–1) y XP que falta. */
export function progresoXP(xp: number) {
  const n = nivelDeXP(xp);
  if (n >= NIVEL_MAXIMO) return { nivel: n, fraccion: 1, falta: 0, siguiente: UMBRALES[NIVEL_MAXIMO - 1] };
  const a = UMBRALES[n - 1], b = UMBRALES[n];
  return { nivel: n, fraccion: (xp - a) / (b - a), falta: b - xp, siguiente: b };
}

/** Qué se abre en cada nivel (se muestra en el perfil y lo comprueban las operaciones). */
export const DESBLOQUEOS: { nivel: number; tipo: string; texto: string }[] = [
  { nivel: 1, tipo: "profesion", texto: "Repartidor, dependiente y jardinero" },
  { nivel: 2, tipo: "profesion", texto: "Camarero y trabajador del mercado" },
  { nivel: 3, tipo: "vivienda", texto: "Alquiler de viviendas" },
  { nivel: 3, tipo: "vehiculo", texto: "Bicicleta" },
  { nivel: 4, tipo: "profesion", texto: "Pescador, mantenimiento y personal de hostelería" },
  { nivel: 5, tipo: "social", texto: "Crear grupos de vecinos" },
  { nivel: 6, tipo: "profesion", texto: "Comerciante" },
  { nivel: 7, tipo: "vehiculo", texto: "Moto" },
  { nivel: 8, tipo: "negocio", texto: "Alquiler de locales y primer negocio" },
  { nivel: 9, tipo: "profesion", texto: "Taxista (con coche o moto)" },
  { nivel: 10, tipo: "vivienda", texto: "Compra de viviendas" },
  { nivel: 12, tipo: "profesion", texto: "Agente inmobiliario" },
  { nivel: 12, tipo: "vehiculo", texto: "Coche" },
  { nivel: 14, tipo: "negocio", texto: "Compra de locales" },
  { nivel: 15, tipo: "profesion", texto: "Empresario" },
  { nivel: 18, tipo: "negocio", texto: "Ampliaciones de negocio (nivel 2)" },
  { nivel: 20, tipo: "reforma", texto: "Reformas integrales y materiales premium" },
  { nivel: 25, tipo: "negocio", texto: "Segundo negocio" },
  { nivel: 30, tipo: "negocio", texto: "Ampliaciones de negocio (nivel 3)" },
  { nivel: 35, tipo: "historia", texto: "Historias de la ciudad avanzadas" },
  { nivel: 40, tipo: "negocio", texto: "Tercer negocio" },
  { nivel: 50, tipo: "reconocimiento", texto: "Título «Linense de honor»" },
  { nivel: 75, tipo: "reconocimiento", texto: "Título «Leyenda del Istmo»" },
  { nivel: 100, tipo: "reconocimiento", texto: "Título «La Línea entera te conoce»" },
];

export const maxNegocios = (nivel: number) => (nivel >= 40 ? 3 : nivel >= 25 ? 2 : nivel >= 8 ? 1 : 0);
export const maxMejoraNegocio = (nivel: number) => (nivel >= 30 ? 3 : nivel >= 18 ? 2 : 1);

/** Estadísticas que alimentan los logros (todas se guardan en el documento de vida). */
export type Estadistica =
  | "encargos" | "ganado" | "gastado" | "charlas" | "regalos" | "historias" | "aportado" | "jornadasVecinales"
  | "eventos" | "ventasNegocio" | "lugaresVisitados" | "muebles" | "viajes" | "amigosJugadores" | "ascensos";

export interface Logro {
  id: string;
  nombre: string;
  texto: string;
  /** Estilo de juego al que pertenece (para los títulos). */
  estilo: "trabajador" | "comerciante" | "vecino" | "emprendedor" | "explorador" | "narrador" | "social";
  stat: Estadistica;
  meta: number;
  xp: number;
  titulo?: string;
}

export const LOGROS: Logro[] = [
  { id: "primerEncargo", nombre: "Primer encargo", texto: "Completa tu primer trabajo", estilo: "trabajador", stat: "encargos", meta: 1, xp: 10 },
  { id: "currante", nombre: "Currante", texto: "Completa 25 trabajos", estilo: "trabajador", stat: "encargos", meta: 25, xp: 60, titulo: "Currante del Istmo" },
  { id: "incansable", nombre: "Incansable", texto: "Completa 100 trabajos", estilo: "trabajador", stat: "encargos", meta: 100, xp: 200, titulo: "Incansable" },
  { id: "ascenso", nombre: "Ascendido", texto: "Consigue un ascenso", estilo: "trabajador", stat: "ascensos", meta: 1, xp: 25 },
  { id: "ahorro", nombre: "Primeros ahorros", texto: "Gana 500 € trabajando y vendiendo", estilo: "comerciante", stat: "ganado", meta: 500, xp: 20 },
  { id: "billetes", nombre: "Buen ojo para el negocio", texto: "Gana 5.000 €", estilo: "comerciante", stat: "ganado", meta: 5000, xp: 120, titulo: "Comerciante de la Calle Real" },
  { id: "tendero", nombre: "Caja abierta", texto: "Vende 100 artículos en tu negocio", estilo: "emprendedor", stat: "ventasNegocio", meta: 100, xp: 80, titulo: "Emprendedor linense" },
  { id: "charlas", nombre: "Buena conversación", texto: "Ten 20 conversaciones con vecinos", estilo: "vecino", stat: "charlas", meta: 20, xp: 30 },
  { id: "detallista", nombre: "Detallista", texto: "Haz 10 regalos", estilo: "vecino", stat: "regalos", meta: 10, xp: 30, titulo: "Vecino de confianza" },
  { id: "colabora", nombre: "Manos a la obra", texto: "Haz 5 jornadas vecinales", estilo: "vecino", stat: "jornadasVecinales", meta: 5, xp: 40, titulo: "Vecino colaborador" },
  { id: "mecenas", nombre: "Mecenas de barrio", texto: "Aporta 1.000 € a proyectos vecinales", estilo: "vecino", stat: "aportado", meta: 1000, xp: 80, titulo: "Mecenas del barrio" },
  { id: "historia1", nombre: "Una historia contada", texto: "Termina una historia de vecinos", estilo: "narrador", stat: "historias", meta: 1, xp: 30 },
  { id: "historias", nombre: "Memoria de La Línea", texto: "Termina cinco historias", estilo: "narrador", stat: "historias", meta: 5, xp: 150, titulo: "Memoria de La Línea" },
  { id: "fiestero", nombre: "No me lo pierdo", texto: "Participa en 5 eventos", estilo: "social", stat: "eventos", meta: 5, xp: 40, titulo: "Alma de la fiesta" },
  { id: "explorador", nombre: "Explorador", texto: "Visita 10 lugares distintos en trabajos y eventos", estilo: "explorador", stat: "lugaresVisitados", meta: 10, xp: 40, titulo: "Explorador del Istmo" },
  { id: "hogar", nombre: "Hogar, dulce hogar", texto: "Coloca 10 muebles", estilo: "emprendedor", stat: "muebles", meta: 10, xp: 20 },
  { id: "amigos", nombre: "En buena compañía", texto: "Ten 3 amigos jugadores", estilo: "social", stat: "amigosJugadores", meta: 3, xp: 30 },
];

/** Títulos por nivel (además de los de los logros). */
export const TITULOS_NIVEL: [number, string][] = [[1, "Recién llegado"], [10, "Linense de adopción"], [25, "Vecino de toda la vida"], [50, "Linense de honor"], [75, "Leyenda del Istmo"], [100, "La Línea entera te conoce"]];
