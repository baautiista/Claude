/**
 * Eventos del día: uno por día de la semana y los de temporada. Todos son recreaciones del juego,
 * con su lugar, horario (hora real de La Línea), objetivo y recompensa. Ninguno anuncia fechas ni
 * programas oficiales.
 */
import { lugar, type LugarVida } from "./catalogos.ts";
import { diasEntre, pascua, rngDia, sumarDias, type Fecha } from "./tiempo.ts";

export interface Evento {
  id: string;
  nombre: string;
  tipo: "semanal" | "temporada" | "cultural" | "deportivo";
  lugar: LugarVida;
  lugarNombre: string;
  x: number;
  y: number;
  horas: [number, number];
  texto: string;
  objetivo: string;
  recompensa: { xp: number; dinero: number };
  /** Efecto en otros sistemas ese día. */
  efecto?: "ofertas" | "descuentos" | "historias" | "retoBarrios" | "social" | "jornadaDoble" | "mercadillo";
  /** Decoración que muestra el juego (modelos de Blender). */
  decoracion?: string;
  aviso: string;
}

const AVISO = "Recreación ficticia del juego: no es una fecha ni un programa oficial.";

const SEMANA: Omit<Evento, "id" | "lugarNombre" | "x" | "y" | "aviso">[] = [
  { nombre: "Bolsa de empleo en el Ayuntamiento", tipo: "semanal", lugar: "ayuntamiento", horas: [9, 14], texto: "Lunes de nuevas oportunidades: hay más ofertas de trabajo en todas las profesiones.", objetivo: "Pásate por el Ayuntamiento y consulta las ofertas.", recompensa: { xp: 12, dinero: 0 }, efecto: "ofertas" },
  { nombre: "Martes de comercio en la Calle Real", tipo: "semanal", lugar: "calleReal", horas: [10, 21], texto: "Los comercios hacen un 15 % de descuento en la tienda del juego.", objetivo: "Date una vuelta por la Calle Real.", recompensa: { xp: 10, dinero: 0 }, efecto: "descuentos" },
  { nombre: "Tertulia de vecinos en la Plaza", tipo: "semanal", lugar: "plaza", horas: [17, 22], texto: "Miércoles de historias: las conversaciones dan algo más de confianza.", objetivo: "Únete a la tertulia de la Plaza de la Iglesia.", recompensa: { xp: 12, dinero: 0 }, efecto: "historias" },
  { nombre: "Reto entre barrios", tipo: "semanal", lugar: "estadio", horas: [16, 22], texto: "Jueves de reto: las aportaciones a proyectos vecinales cuentan un 50 % más.", objetivo: "Apúntate al reto en el Estadio.", recompensa: { xp: 14, dinero: 5 }, efecto: "retoBarrios" },
  { nombre: "Noche de terrazas en el Paseo", tipo: "semanal", lugar: "paseo", horas: [19, 24], texto: "Viernes de ocio: los planes con vecinos dan más confianza.", objetivo: "Pásate por las terrazas del Paseo de Poniente.", recompensa: { xp: 12, dinero: 0 }, efecto: "social" },
  { nombre: "Gran jornada vecinal", tipo: "semanal", lugar: "plaza", horas: [10, 14], texto: "Sábado comunitario: las jornadas vecinales valen el doble.", objetivo: "Participa en la jornada en la Plaza de la Iglesia.", recompensa: { xp: 16, dinero: 5 }, efecto: "jornadaDoble", decoracion: "guirnalda" },
  { nombre: "Mercadillo del domingo", tipo: "semanal", lugar: "junquillo", horas: [9, 14], texto: "Domingo de mercado y vida vecinal. Se cierran los objetivos de la semana.", objetivo: "Date una vuelta por el mercadillo del Junquillo.", recompensa: { xp: 12, dinero: 0 }, efecto: "mercadillo" },
];

/** Eventos de temporada activos en una fecha. */
function temporada(f: Fecha): Omit<Evento, "id" | "lugarNombre" | "x" | "y" | "aviso">[] {
  const out: Omit<Evento, "id" | "lugarNombre" | "x" | "y" | "aviso">[] = [];
  const k = f.clave;
  const entre = (a: string, b: string) => diasEntre(a, k) >= 0 && diasEntre(k, b) >= 0;
  const pas = pascua(f.anio);
  if (entre(sumarDias(pas, -52), sumarDias(pas, -46))) out.push({ nombre: "Carnaval de la Concha Fina (recreación)", tipo: "temporada", lugar: "plaza", horas: [17, 24], texto: "Comparsas, chirigotas y disfraces en el ambiente del juego.", objetivo: "Ve disfrazado de ánimo a la Plaza de la Iglesia.", recompensa: { xp: 25, dinero: 10 }, decoracion: "guirnalda" });
  if (entre(sumarDias(pas, -7), pas)) out.push({ nombre: "Semana Santa en el Centro (recreación)", tipo: "temporada", lugar: "plaza", horas: [18, 23], texto: "Ambiente de recogimiento y tradición en las calles del Centro. Respeta el silencio.", objetivo: "Acércate con respeto a la Plaza de la Iglesia.", recompensa: { xp: 15, dinero: 0 } });
  if (f.mes === 7 && f.dia >= 15 && f.dia <= 22) out.push({ nombre: "Feria del juego en el Recinto Ferial (recreación)", tipo: "temporada", lugar: "feria", horas: [19, 24], texto: "Casetas, farolillos y rebujito en el Recinto Ferial del juego.", objetivo: "Visita el Recinto Ferial.", recompensa: { xp: 25, dinero: 10 }, decoracion: "guirnalda" });
  if ((f.mes === 12 && f.dia >= 12) || (f.mes === 1 && f.dia <= 6)) out.push({ nombre: "Luces de Navidad en la Calle Real (recreación)", tipo: "temporada", lugar: "calleReal", horas: [17, 23], texto: "La Calle Real se ilumina en el juego. Villancicos y castañas asadas.", objetivo: "Pasea bajo las luces de la Calle Real.", recompensa: { xp: 18, dinero: 5 }, decoracion: "guirnalda" });
  if ((f.mes === 6 && f.dia >= 15) || f.mes === 7 || f.mes === 8 || (f.mes === 9 && f.dia <= 15)) out.push({ nombre: "Temporada de playas", tipo: "temporada", lugar: "levante", horas: [10, 20], texto: "Chiringuitos y socorristas en la Playa de Levante del juego.", objetivo: "Date un baño en Levante.", recompensa: { xp: 10, dinero: 0 } });
  if (f.semana === 5 && f.dia <= 7) out.push({ nombre: "Noche del Museo (recreación)", tipo: "cultural", lugar: "museo", horas: [19, 23], texto: "Visitas guiadas nocturnas en el Museo del Istmo del juego.", objetivo: "Visita el Museo del Istmo esta noche.", recompensa: { xp: 18, dinero: 0 } });
  if (f.semana === 6) out.push({ nombre: "Ambiente de fútbol en el Estadio (recreación)", tipo: "deportivo", lugar: "estadio", horas: [11, 14], texto: "Peñas y bufandas albinegras alrededor del Estadio. Partido ficticio del juego.", objetivo: "Únete al ambiente del Estadio.", recompensa: { xp: 12, dinero: 0 } });
  return out;
}

export function eventosDe(f: Fecha): Evento[] {
  const lista = [SEMANA[f.semana], ...temporada(f)];
  return lista.map((e, i) => {
    const l = lugar(e.lugar);
    return { ...e, id: `${f.clave}:${i}:${e.lugar}`, lugarNombre: l.nombre, x: l.x, y: l.y, aviso: AVISO };
  });
}

export const efectoHoy = (f: Fecha, efecto: NonNullable<Evento["efecto"]>) => eventosDe(f).some((e) => e.efecto === efecto);

/** Calendario de los próximos días (panel Eventos). */
export function calendario(desde: Fecha, dias: number, fechaDe: (clave: string) => Fecha) {
  return Array.from({ length: dias }, (_, i) => {
    const f = fechaDe(sumarDias(desde.clave, i));
    return { clave: f.clave, semana: f.semana, eventos: eventosDe(f).map((e) => ({ id: e.id, nombre: e.nombre, lugar: e.lugarNombre, horas: e.horas, tipo: e.tipo })) };
  });
}

/* ── Noticias del día (ficción del juego) ──────────────────────────── */

const PLANTILLAS_NOTICIA = [
  { seccion: "CIUDAD", t: "{viento} y {max} grados para este {dia}", x: "El tiempo del juego pide {consejo}." },
  { seccion: "COMERCIO", t: "Los comercios de {barrio} notan más movimiento esta semana", x: "Los vecinos del juego vuelven a la tienda de toda la vida." },
  { seccion: "VECINOS", t: "{vecino} cuenta en el {lugar} cómo era la ciudad hace cuarenta años", x: "Una charla improvisada que acabó con medio barrio escuchando." },
  { seccion: "MOVILIDAD", t: "Más bicicletas en el carril de Poniente", x: "Cada vez más vecinos del juego cambian el coche por la bici." },
  { seccion: "DEPORTES", t: "La afición calienta el fin de semana en el Estadio", x: "Las peñas del juego preparan bufandas y bocadillos." },
  { seccion: "CULTURA", t: "El Museo del Istmo busca fotos antiguas de vecinos", x: "Cualquiera puede ceder recuerdos para la próxima exposición del juego." },
  { seccion: "LA ATUNARA", t: "Buena jornada en la lonja con {viento}", x: "Las barcas del juego vuelven con las cajas llenas." },
  { seccion: "EMPLEO", t: "Se buscan manos en {barrio}", x: "Comercios y talleres del juego publican nuevas ofertas." },
];
const DIAS_N = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

export function noticiasDelDia(f: Fecha, ctx: { viento: string; max: number; barrios: string[]; vecinos: string[]; lugares: string[] }) {
  const r = rngDia(f.clave, "noticias");
  const elegidas = new Set<number>();
  while (elegidas.size < 3) elegidas.add(Math.floor(r() * PLANTILLAS_NOTICIA.length));
  const rellena = (s: string) =>
    s.replace("{viento}", ctx.viento).replace("{max}", String(ctx.max)).replace("{dia}", DIAS_N[f.semana])
      .replace("{barrio}", ctx.barrios[Math.floor(r() * ctx.barrios.length)]).replace("{vecino}", ctx.vecinos[Math.floor(r() * ctx.vecinos.length)])
      .replace("{lugar}", ctx.lugares[Math.floor(r() * ctx.lugares.length)])
      .replace("{consejo}", ctx.viento.startsWith("Levante") ? "tender dentro y bajar a la playa de Poniente" : "pasear por la orilla");
  return [...elegidas].map((i) => ({ fecha: f.clave, seccion: PLANTILLAS_NOTICIA[i].seccion, titular: rellena(PLANTILLAS_NOTICIA[i].t), texto: rellena(PLANTILLAS_NOTICIA[i].x), ficticia: true }));
}
