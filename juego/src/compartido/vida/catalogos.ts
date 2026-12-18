/**
 * Catálogos del sistema de vida: lugares, profesiones y sus encargos, vecinos, historias,
 * proyectos de barrio, eventos, vehículos, artículos y tipos de negocio.
 *
 * Todo es contenido del juego. Los personajes, negocios e historias son ficticios; los lugares
 * son puntos reales del mapa (OpenStreetMap). Las fiestas son recreaciones del juego: no indican
 * fechas ni programas oficiales.
 */
import { mapa } from "../hogar/datos.ts";

/* ── Lugares ────────────────────────────────────────────────────────── */

export type BarrioVida = "centro" | "sanBernardo" | "atunara" | "zabal" | "poniente" | "levante";
export const BARRIOS_VIDA: Record<BarrioVida, string> = {
  centro: "Centro", sanBernardo: "San Bernardo", atunara: "La Atunara", zabal: "El Zabal", poniente: "Poniente", levante: "Levante",
};

interface DefLugar {
  nombre: string;
  poi?: string;
  geo?: [number, number];
}

/** Lugares de trabajo, de encuentro y de eventos. Coordenadas reales del mapa. */
const DEF_LUGARES = {
  plaza: { nombre: "Plaza de la Iglesia", poi: "Plaza de la Iglesia" },
  mercado: { nombre: "Mercado de Abastos", poi: "Mercado de Abastos La Concepción" },
  bar: { nombre: "Bar de Lola (Calle Real)", geo: [-5.35, 36.1617] },
  calleReal: { nombre: "Calle Real", poi: "Calle Real" },
  redaccion: { nombre: "Redacción de InfoLinense", geo: [-5.3487, 36.1612] },
  estacion: { nombre: "Estación de autobuses", poi: "Estación de Autobuses de La Línea de La Concepción" },
  frontera: { nombre: "La Verja", poi: "Puesto de aduana Frontera de Gibraltar" },
  ayuntamiento: { nombre: "Ayuntamiento", poi: "Ayuntamiento de La Línea de la Concepción" },
  paseo: { nombre: "Paseo de Poniente", poi: "Paseo Marítimo de Poniente" },
  levante: { nombre: "Playa de Levante", poi: "Playa de Levante" },
  playaAtunara: { nombre: "Playa de La Atunara", poi: "Playa de La Atunara" },
  lonja: { nombre: "Lonja de La Atunara", poi: "Lonja del Puerto Pesquero" },
  huerta: { nombre: "Huertos del Zabal", geo: [-5.3402, 36.1893] },
  poligono: { nombre: "Polígono del Zabal", poi: "Polígono Industrial El Zabal" },
  estadio: { nombre: "Estadio Municipal", poi: "Estadio Ciudad de La Línea" },
  santaBarbara: { nombre: "Fuerte de Santa Bárbara", poi: "Fuerte de Santa Barbara" },
  feria: { nombre: "Recinto Ferial", poi: "Recinto Ferial de La Línea de la Concepción" },
  velada: { nombre: "Parque de La Velada", poi: "Parque de La Velada" },
  toros: { nombre: "Plaza de toros", poi: "PLAZA DE TOROS DE LA LINEA" },
  museo: { nombre: "Museo del Istmo", poi: "Museo del Istmo (Comandancia)" },
  sanBernardo: { nombre: "Parroquia de San Bernardo", poi: "Parroquia de San Bernardo Abad" },
  calleSanBernardo: { nombre: "Calle San Bernardo", poi: "Calle San Bernardo" },
  junquillo: { nombre: "Mercado del Junquillo", poi: "Mercado El Junquillo" },
  camaron: { nombre: "Estatua de Camarón", poi: "Estatua Camarón de la Isla" },
  marina: { nombre: "Alcaidesa Marina", poi: "Alcaidesa Marina" },
} satisfies Record<string, DefLugar>;

export type LugarVida = keyof typeof DEF_LUGARES;
export interface Lugar {
  id: LugarVida;
  nombre: string;
  x: number;
  y: number;
  barrio: BarrioVida;
}

let cache: Record<LugarVida, Lugar> | null = null;

/** Barrio más cercano a un punto (mismo criterio que la inmobiliaria). */
export function barrioEn(x: number, y: number): BarrioVida {
  let mejor = "centro";
  let d = Infinity;
  for (const b of mapa().barrios) {
    const dd = (b.x - x) ** 2 + (b.y - y) ** 2;
    if (dd < d) (d = dd), (mejor = b.id);
  }
  return mejor as BarrioVida;
}

export function lugares(): Record<LugarVida, Lugar> {
  if (cache) return cache;
  const m = mapa();
  const geo = (lon: number, lat: number): [number, number] => {
    const p = m.proy ?? { lon0: -5.3762, lat0: 36.2005, kx: 89842, ky: 110950 };
    return [(lon - p.lon0) * p.kx, (p.lat0 - lat) * p.ky];
  };
  const out = {} as Record<LugarVida, Lugar>;
  for (const [id, d] of Object.entries(DEF_LUGARES) as [LugarVida, DefLugar][]) {
    const pos = (d.poi && m.poi?.[d.poi]) || (d.geo ? geo(d.geo[0], d.geo[1]) : m.casaAbuela);
    out[id] = { id, nombre: d.nombre, x: pos[0], y: pos[1], barrio: barrioEn(pos[0], pos[1]) };
  }
  cache = out;
  return out;
}
export const lugar = (id: LugarVida) => lugares()[id];

/* ── Profesiones ────────────────────────────────────────────────────── */

/** Paso de un encargo: ir a un sitio, hablar con alguien o tomar una decisión. */
export type PasoPlantilla =
  | { tipo: "ir"; destino: LugarVida | "direccion"; texto: string }
  | { tipo: "hablar"; con: string; en: LugarVida | "direccion" | "anterior"; texto: string }
  | { tipo: "decidir"; texto: string; opciones: OpcionPlantilla[] };

export interface OpcionPlantilla {
  texto: string;
  /** Efectos: reputación laboral, pago extra (%), ánimo del cliente, tiempo. */
  rep: number;
  extra?: number;
  confianza?: number;
  resultado: string;
}

export interface PlantillaEncargo {
  id: string;
  titulo: string;
  /** Descripción con {direccion}, {cliente}, {objeto}. */
  texto: string;
  pasos: PasoPlantilla[];
  pago: [number, number];
  xp: number;
  /** Nivel profesional mínimo. */
  nivel?: number;
  /** Solo los lunes (nuevas oportunidades) o fines de semana. */
  dias?: number[];
}

export interface Profesion {
  id: string;
  nombre: string;
  descripcion: string;
  base: LugarVida;
  nivel: number;
  /** Requisito adicional (texto y comprobación en el módulo). */
  requiere?: { profesion?: string; nivelProf?: number; vehiculo?: boolean; negocio?: boolean };
  /** Sueldo fijo por jornada completada además del pago del encargo. */
  sueldo: number;
  plantillas: PlantillaEncargo[];
}

export const RANGOS = ["Aprendiz", "Oficial", "Encargado", "Jefe de equipo", "Maestro"];
/** XP profesional para cada rango y reputación mínima para ascender. */
export const XP_RANGO = [0, 60, 180, 400, 800];
export const REP_RANGO = [0, 40, 55, 70, 85];

const OBJ_REPARTO = ["un pedido de la farmacia", "dos cajas de fruta", "un paquete de ropa", "la compra de la semana", "un ramo de flores", "unas piezas de ferretería", "un encargo de la papelería"];
export const OBJETOS_ENCARGO = OBJ_REPARTO;
export const CLIENTES = ["la señora Remedios", "Paco el del quinto", "una familia recién mudada", "un matrimonio mayor", "la peña del barrio", "una estudiante", "un pescador jubilado", "la vecina del bajo"];

const dec = (texto: string, opciones: OpcionPlantilla[]): PasoPlantilla => ({ tipo: "decidir", texto, opciones });

export const PROFESIONES: Profesion[] = [
  {
    id: "repartidor", nombre: "Repartidor", descripcion: "Recoges pedidos en las tiendas y los llevas a domicilio por toda la ciudad.", base: "calleReal", nivel: 1, sueldo: 4,
    plantillas: [
      {
        id: "domicilio", titulo: "Pedido a domicilio", texto: "Recoge {objeto} en la Calle Real y llévalo a {direccion}.", pago: [10, 18], xp: 8,
        pasos: [
          { tipo: "ir", destino: "calleReal", texto: "Recoge el pedido en la Calle Real" },
          { tipo: "ir", destino: "direccion", texto: "Lleva el pedido a {direccion}" },
          dec("El cliente no está. ¿Qué haces?", [
            { texto: "Llamo y espero unos minutos", rep: 3, resultado: "Baja enseguida y te da las gracias." },
            { texto: "Se lo dejo a la vecina con una nota", rep: 1, extra: 0, resultado: "La vecina lo recoge; el cliente avisa de que todo bien." },
            { texto: "Lo dejo en el portal sin avisar", rep: -4, resultado: "El cliente se queja a la tienda." },
          ]),
        ],
      },
      {
        id: "mercado", titulo: "Reparto del mercado", texto: "Juani necesita repartir {objeto} desde el Mercado hasta {direccion}.", pago: [12, 20], xp: 9,
        pasos: [
          { tipo: "hablar", con: "juani", en: "mercado", texto: "Recoge el encargo de Juani en el Mercado" },
          { tipo: "ir", destino: "direccion", texto: "Entrega en {direccion}" },
        ],
      },
      {
        id: "urgente", titulo: "Entrega urgente", texto: "Un paquete urgente de la estación para {direccion}. Pagan más, pero hay prisa.", pago: [16, 26], xp: 11, nivel: 2,
        pasos: [
          { tipo: "ir", destino: "estacion", texto: "Recoge el paquete en la estación" },
          { tipo: "ir", destino: "direccion", texto: "Entrégalo en {direccion}" },
          dec("El paquete viene con la caja rota.", [
            { texto: "Lo cuento delante del cliente y lo anoto", rep: 3, resultado: "Todo está; el cliente agradece la honradez." },
            { texto: "Lo entrego sin decir nada", rep: -2, resultado: "El cliente lo descubre luego y reclama." },
          ]),
        ],
      },
    ],
  },
  {
    id: "dependiente", nombre: "Dependiente", descripcion: "Atiendes en tiendas de la Calle Real: clientes, cambios y reposición.", base: "calleReal", nivel: 1, sueldo: 8,
    plantillas: [
      {
        id: "turno", titulo: "Turno en la tienda", texto: "Cubre un turno en una tienda de la Calle Real.", pago: [12, 18], xp: 8,
        pasos: [
          { tipo: "ir", destino: "calleReal", texto: "Llega a la tienda de la Calle Real" },
          dec("Una clienta quiere devolver una prenda sin ticket.", [
            { texto: "Le ofrezco un cambio por otra talla", rep: 3, resultado: "Sale contenta con su talla." },
            { texto: "Le digo que sin ticket no se puede", rep: 0, resultado: "Se va algo molesta, pero lo entiende." },
            { texto: "Le devuelvo el dinero de la caja", rep: -3, resultado: "La encargada no está contenta con el descuadre." },
          ]),
          dec("Llega género nuevo a última hora.", [
            { texto: "Me quedo a colocarlo", rep: 3, extra: 20, resultado: "El escaparate queda precioso: te pagan la media hora." },
            { texto: "Lo dejo para mañana", rep: 0, resultado: "Mañana será." },
          ]),
        ],
      },
      {
        id: "inventario", titulo: "Inventario del almacén", texto: "Ayuda a contar el almacén de una tienda del Centro.", pago: [14, 20], xp: 9, nivel: 2,
        pasos: [
          { tipo: "ir", destino: "calleReal", texto: "Ve al almacén de la tienda" },
          dec("Las cuentas no cuadran: faltan tres cajas.", [
            { texto: "Reviso los albaranes uno a uno", rep: 4, resultado: "Estaban mal apuntadas. Te felicitan." },
            { texto: "Lo apunto como falta y sigo", rep: 1, resultado: "Queda anotado para revisar." },
          ]),
        ],
      },
    ],
  },
  {
    id: "jardinero", nombre: "Jardinero", descripcion: "Cuidas parques y jardines: riego, poda y plantaciones.", base: "velada", nivel: 1, sueldo: 6,
    plantillas: [
      {
        id: "riego", titulo: "Revisión del riego", texto: "Revisa el riego del Parque de La Velada y avisa a Lucía.", pago: [11, 17], xp: 8,
        pasos: [
          { tipo: "ir", destino: "velada", texto: "Revisa los aspersores del Parque de La Velada" },
          dec("Un aspersor pierde agua.", [
            { texto: "Cierro la llave y lo reparo", rep: 3, resultado: "Arreglado. Ahorro de agua." },
            { texto: "Lo dejo anotado para mantenimiento", rep: 1, resultado: "Mantenimiento pasará mañana." },
          ]),
          { tipo: "hablar", con: "lucia", en: "velada", texto: "Cuéntaselo a Lucía" },
        ],
      },
      {
        id: "plantacion", titulo: "Plantación en la Plaza", texto: "Lleva plantas del vivero del Zabal a la Plaza de la Iglesia.", pago: [14, 22], xp: 10,
        pasos: [
          { tipo: "hablar", con: "rafa", en: "huerta", texto: "Recoge las plantas con Rafa en los huertos" },
          { tipo: "ir", destino: "plaza", texto: "Planta en la Plaza de la Iglesia" },
          dec("¿Qué plantas pones junto al banco?", [
            { texto: "Gitanillas y jazmín, que aguantan el levante", rep: 3, resultado: "Los vecinos lo comentan encantados." },
            { texto: "Césped, que queda verde", rep: -1, resultado: "Con este calor va a necesitar mucho riego." },
          ]),
        ],
      },
    ],
  },
  {
    id: "camarero", nombre: "Camarero", descripcion: "Trabajas en bares y terrazas: atiendes mesas y cuidas a la clientela.", base: "bar", nivel: 2, sueldo: 10,
    plantillas: [
      {
        id: "terraza", titulo: "Turno de terraza", texto: "Lola necesita a alguien para la terraza del bar.", pago: [14, 22], xp: 10,
        pasos: [
          { tipo: "hablar", con: "lola", en: "bar", texto: "Preséntate a Lola en el bar" },
          dec("Una mesa lleva rato esperando y otra pide la cuenta.", [
            { texto: "Cobro rápido y atiendo a la que espera con una disculpa", rep: 3, extra: 10, resultado: "Te dejan propina." },
            { texto: "Atiendo por orden de llegada", rep: 1, resultado: "Todo sale, aunque despacio." },
          ]),
          dec("Un cliente habitual quiere fiado.", [
            { texto: "Se lo apunto en la libreta de Lola", rep: 2, confianza: 3, resultado: "Lola te guiña un ojo: es de la casa." },
            { texto: "Le digo que tendrá que pagar", rep: 0, resultado: "Paga refunfuñando." },
          ]),
        ],
      },
      {
        id: "velada", titulo: "Noche de terraza en el Paseo", texto: "Refuerza un chiringuito del Paseo de Poniente.", pago: [18, 28], xp: 12, nivel: 2, dias: [4, 5],
        pasos: [
          { tipo: "ir", destino: "paseo", texto: "Ve al chiringuito del Paseo de Poniente" },
          dec("Se acaba el hielo a mitad de turno.", [
            { texto: "Voy corriendo al bar de Lola a pedir", rep: 3, resultado: "Lola te salva la noche." },
            { texto: "Servimos sin hielo y avisamos", rep: 0, resultado: "Algún cliente protesta." },
          ]),
        ],
      },
    ],
  },
  {
    id: "mercado", nombre: "Trabajador del mercado", descripcion: "Descargas género, montas puestos y atiendes en el Mercado de Abastos.", base: "mercado", nivel: 2, sueldo: 9,
    plantillas: [
      {
        id: "descarga", titulo: "Descarga de la lonja", texto: "Recoge pescado en la lonja de La Atunara y llévalo al Mercado.", pago: [15, 24], xp: 11,
        pasos: [
          { tipo: "hablar", con: "antonio", en: "lonja", texto: "Recoge las cajas con Antonio en la lonja" },
          { tipo: "hablar", con: "tomas", en: "mercado", texto: "Entrega el género a Tomás en el Mercado" },
        ],
      },
      {
        id: "puesto", titulo: "Montar el puesto", texto: "Ayuda a Juani a montar el puesto antes de que abra el Mercado.", pago: [12, 18], xp: 9,
        pasos: [
          { tipo: "hablar", con: "juani", en: "mercado", texto: "Ayuda a Juani con el puesto" },
          dec("¿Cómo colocas el género?", [
            { texto: "Lo más fresco delante y bien rotulado", rep: 3, resultado: "Juani vende antes de las diez." },
            { texto: "Como venga, que hay prisa", rep: -1, resultado: "Juani lo recoloca resoplando." },
          ]),
        ],
      },
    ],
  },
  {
    id: "pescador", nombre: "Pescador", descripcion: "Faenas con las barcas de La Atunara: preparar, salir y vender en lonja.", base: "lonja", nivel: 4, sueldo: 12,
    plantillas: [
      {
        id: "faena", titulo: "Faena con Antonio", texto: "Antonio sale al amanecer y necesita una mano.", pago: [18, 30], xp: 13,
        pasos: [
          { tipo: "hablar", con: "antonio", en: "lonja", texto: "Preséntate a Antonio en la lonja" },
          dec("El parte dice levante a mediodía.", [
            { texto: "Salimos temprano y volvemos antes", rep: 3, resultado: "Buena captura y de vuelta a tiempo." },
            { texto: "Esperamos a mañana", rep: 1, extra: -30, resultado: "Día de remendar redes: se cobra menos." },
          ]),
          { tipo: "ir", destino: "playaAtunara", texto: "Varad la barca en la playa de La Atunara" },
        ],
      },
      {
        id: "redes", titulo: "Remendar redes", texto: "Día de levante: toca reparar redes en el varadero.", pago: [12, 18], xp: 9,
        pasos: [
          { tipo: "ir", destino: "playaAtunara", texto: "Ve al varadero de La Atunara" },
          { tipo: "hablar", con: "antonio", en: "playaAtunara", texto: "Pregunta a Antonio qué redes van primero" },
        ],
      },
    ],
  },
  {
    id: "mantenimiento", nombre: "Mantenimiento", descripcion: "Pequeñas reparaciones en edificios, comercios y comunidades de vecinos.", base: "poligono", nivel: 4, sueldo: 11,
    plantillas: [
      {
        id: "averia", titulo: "Avería en una comunidad", texto: "Hay una avería de luz en {direccion}.", pago: [16, 26], xp: 12,
        pasos: [
          { tipo: "hablar", con: "paco", en: "poligono", texto: "Recoge material en el taller de Paco" },
          { tipo: "ir", destino: "direccion", texto: "Revisa la instalación en {direccion}" },
          dec("El cuadro eléctrico es muy antiguo.", [
            { texto: "Arreglo la avería y recomiendo cambiar el cuadro", rep: 4, resultado: "La comunidad lo aprueba para el mes que viene." },
            { texto: "Hago un apaño rápido", rep: -2, resultado: "Vuelve a saltar a los dos días." },
          ]),
        ],
      },
      {
        id: "persiana", titulo: "Persiana atascada", texto: "Un comercio de la Calle Real no puede abrir la persiana.", pago: [14, 20], xp: 10,
        pasos: [
          { tipo: "ir", destino: "calleReal", texto: "Ve al comercio de la Calle Real" },
          dec("El motor está quemado.", [
            { texto: "Abro a mano y pido presupuesto del motor", rep: 3, resultado: "Abren a tiempo." },
            { texto: "Fuerzo la persiana", rep: -3, resultado: "Se dobla una lama." },
          ]),
        ],
      },
    ],
  },
  {
    id: "hosteleria", nombre: "Personal de hostelería", descripcion: "Cocina y sala en restaurantes y celebraciones.", base: "calleReal", nivel: 4, sueldo: 12,
    plantillas: [
      {
        id: "celebracion", titulo: "Celebración familiar", texto: "Prepara una celebración: compras en el Mercado y servicio en el restaurante.", pago: [20, 32], xp: 14,
        pasos: [
          { tipo: "hablar", con: "tomas", en: "mercado", texto: "Compra el género con Tomás en el Mercado" },
          { tipo: "ir", destino: "calleReal", texto: "Lleva todo al restaurante" },
          dec("Un invitado es celíaco y no avisó.", [
            { texto: "Le preparo algo aparte sin gluten", rep: 4, extra: 10, resultado: "La familia te lo agradece de corazón." },
            { texto: "Le digo que coma lo que pueda", rep: -2, resultado: "Se queda con hambre." },
          ]),
        ],
      },
    ],
  },
  {
    id: "comerciante", nombre: "Comerciante", descripcion: "Compras y vendes género: negocias con proveedores y tiendas.", base: "mercado", nivel: 6, requiere: { profesion: "dependiente", nivelProf: 2 }, sueldo: 14,
    plantillas: [
      {
        id: "proveedor", titulo: "Negociar con un proveedor", texto: "Consigue mejor precio para la fruta del Junquillo.", pago: [22, 34], xp: 15,
        pasos: [
          { tipo: "ir", destino: "junquillo", texto: "Ve al Mercado del Junquillo" },
          dec("El proveedor pide un 10 % más que el mes pasado.", [
            { texto: "Le ofrezco pedido fijo a cambio de mantener precio", rep: 4, extra: 15, resultado: "Trato cerrado: precio fijo seis meses." },
            { texto: "Acepto, no hay tiempo", rep: 0, resultado: "Pagáis más este mes." },
            { texto: "Amenazo con irme a otro", rep: -2, resultado: "Se ofende y sube aún más." },
          ]),
          { tipo: "hablar", con: "tomas", en: "mercado", texto: "Cuéntale el acuerdo a Tomás" },
        ],
      },
    ],
  },
  {
    id: "taxista", nombre: "Taxista", descripcion: "Llevas a vecinos y visitantes por la ciudad. Necesitas moto o coche propio.", base: "estacion", nivel: 9, requiere: { vehiculo: true }, sueldo: 10,
    plantillas: [
      {
        id: "carrera", titulo: "Carrera desde la estación", texto: "Recoge a {cliente} en la estación y llévalo a {direccion}.", pago: [16, 30], xp: 12,
        pasos: [
          { tipo: "hablar", con: "curro", en: "estacion", texto: "Coge la carrera en la parada de Curro" },
          { tipo: "ir", destino: "direccion", texto: "Lleva a {cliente} a {direccion}" },
          dec("El cliente te pide ir por la Verja porque tiene prisa.", [
            { texto: "Le explico que por la Avenida se tarda menos", rep: 3, resultado: "Llegáis antes y te deja propina." },
            { texto: "Voy por donde él dice", rep: 0, resultado: "Pilláis cola." },
          ]),
        ],
      },
      {
        id: "frontera", titulo: "Recogida en la Verja", texto: "Un turista sale de Gibraltar y quiere ver el Fuerte de Santa Bárbara.", pago: [18, 28], xp: 13,
        pasos: [
          { tipo: "ir", destino: "frontera", texto: "Recoge al turista en la Verja" },
          { tipo: "ir", destino: "santaBarbara", texto: "Llévalo al Fuerte de Santa Bárbara" },
        ],
      },
    ],
  },
  {
    id: "inmobiliario", nombre: "Agente inmobiliario", descripcion: "Enseñas viviendas, negocias alquileres y ventas. Cobras comisión.", base: "calleReal", nivel: 12, sueldo: 12,
    plantillas: [
      {
        id: "visita", titulo: "Enseñar una vivienda", texto: "Nuria te pasa una visita: enseña {direccion} a {cliente}.", pago: [24, 40], xp: 16,
        pasos: [
          { tipo: "hablar", con: "nuria", en: "calleReal", texto: "Recoge las llaves en la inmobiliaria de Nuria" },
          { tipo: "ir", destino: "direccion", texto: "Enseña la vivienda en {direccion}" },
          dec("La vivienda tiene humedades en el baño.", [
            { texto: "Se lo digo y propongo rebajar el precio", rep: 4, resultado: "Firman con rebaja. Confían en ti." },
            { texto: "No digo nada", rep: -4, resultado: "Lo descubren en la segunda visita y se van." },
          ]),
        ],
      },
    ],
  },
  {
    id: "empresario", nombre: "Empresario", descripcion: "Gestionas tus negocios: proveedores, acuerdos y ferias. Necesitas un negocio abierto.", base: "ayuntamiento", nivel: 15, requiere: { negocio: true }, sueldo: 0,
    plantillas: [
      {
        id: "licencia", titulo: "Trámite de licencia", texto: "Renueva la licencia de actividad en el Ayuntamiento.", pago: [20, 30], xp: 15,
        pasos: [
          { tipo: "ir", destino: "ayuntamiento", texto: "Presenta los papeles en el Ayuntamiento" },
          dec("Falta un certificado.", [
            { texto: "Pido cita y lo traigo al día siguiente", rep: 3, resultado: "Licencia renovada." },
            { texto: "Insisto en que me lo acepten así", rep: -2, resultado: "Te mandan a la cola otra vez." },
          ]),
        ],
      },
      {
        id: "feria", titulo: "Acuerdo con comercios", texto: "Propón una promoción conjunta a los comercios de la Calle Real.", pago: [26, 40], xp: 18,
        pasos: [
          { tipo: "ir", destino: "calleReal", texto: "Reúnete con los comercios de la Calle Real" },
          { tipo: "hablar", con: "lola", en: "bar", texto: "Convence a Lola de que se sume" },
        ],
      },
    ],
  },
];

export const profesion = (id: string) => PROFESIONES.find((p) => p.id === id);

/** Recados sueltos que cualquiera puede hacer sin contrato (para jugar en solitario desde el día 1). */
export const RECADOS: PlantillaEncargo[] = [
  {
    id: "recadoCarmen", titulo: "Recado para Carmen", texto: "Carmen necesita que le lleves {objeto} desde la Calle Real.", pago: [6, 10], xp: 6,
    pasos: [
      { tipo: "ir", destino: "calleReal", texto: "Recoge el encargo en la Calle Real" },
      { tipo: "hablar", con: "carmen", en: "sanBernardo", texto: "Llévaselo a Carmen en San Bernardo" },
    ],
  },
  {
    id: "recadoAndres", titulo: "Un café para Andrés", texto: "Andrés no puede moverse del banco de la Verja: llévale un café del bar de Lola.", pago: [5, 8], xp: 5,
    pasos: [
      { tipo: "hablar", con: "lola", en: "bar", texto: "Pide el café a Lola" },
      { tipo: "hablar", con: "andres", en: "frontera", texto: "Llévale el café a Andrés" },
    ],
  },
  {
    id: "recadoCartas", titulo: "Cartas al Ayuntamiento", texto: "Lleva unos papeles de la Redacción al Ayuntamiento.", pago: [6, 9], xp: 6,
    pasos: [
      { tipo: "hablar", con: "marta", en: "redaccion", texto: "Recoge los papeles con Marta" },
      { tipo: "ir", destino: "ayuntamiento", texto: "Entrégalos en el Ayuntamiento" },
    ],
  },
];

/* ── Vecinos (NPC) ──────────────────────────────────────────────────── */

export type Tema = "barrio" | "trabajo" | "familia" | "futbol" | "mar" | "historia" | "comida" | "planes" | "musica";
export const TEMAS: Record<Tema, string> = {
  barrio: "El barrio", trabajo: "El trabajo", familia: "La familia", futbol: "La Balona y el fútbol", mar: "El mar y el tiempo",
  historia: "Historias de antes", comida: "Comida", planes: "Planes de futuro", musica: "Música y copla",
};

export type CategoriaRegalo = "flores" | "dulces" | "libro" | "herramienta" | "pescado" | "fruta" | "musica" | "ropa";
export interface Vecino {
  id: string;
  nombre: string;
  edad: number;
  rol: string;
  profesion: string;
  barrio: BarrioVida;
  /** Dónde vive o para habitualmente. */
  casa: LugarVida;
  personalidad: string;
  /** Rutina: lugar por franja (mañana 8–14, tarde 14–20, noche 20–24/madrugada). */
  rutina: { manana: LugarVida; tarde: LugarVida; noche: LugarVida; domingo?: LugarVida };
  gusta: Tema[];
  disgusta: Tema[];
  regalos: CategoriaRegalo[];
  /** Relación romántica ficticia posible (personajes adultos, solo si el jugador la busca). */
  romance?: boolean;
  /** Relaciones con otros vecinos. */
  relaciones: Record<string, string>;
  frases: string[];
  piel: string;
  pelo: string;
  ropa: string;
}

export const VECINOS: Vecino[] = [
  { id: "carmen", nombre: "Carmen", edad: 74, rol: "Vecina de tu abuela", profesion: "Jubilada", barrio: "sanBernardo", casa: "sanBernardo", personalidad: "Protectora y cotilla con cariño", rutina: { manana: "mercado", tarde: "sanBernardo", noche: "sanBernardo", domingo: "sanBernardo" }, gusta: ["familia", "barrio", "comida"], disgusta: ["futbol"], regalos: ["dulces", "flores"], relaciones: { juani: "amiga de toda la vida", pepa: "fueron juntas al colegio" }, frases: ["Tu abuela regaba la higuera a las ocho en punto.", "En este barrio nos conocemos todos."], piel: "#E8B796", pelo: "#BFBFBF", ropa: "#7A4FB0" },
  { id: "lola", nombre: "Lola", edad: 49, rol: "Dueña del bar de la Calle Real", profesion: "Hostelera", barrio: "centro", casa: "bar", personalidad: "Directa, rápida y generosa", rutina: { manana: "bar", tarde: "bar", noche: "bar", domingo: "paseo" }, gusta: ["barrio", "futbol", "comida"], disgusta: ["planes"], regalos: ["fruta", "musica"], relaciones: { curro: "primo", marta: "clienta fija" }, frases: ["Aquí se entera una de todo antes que el periódico.", "Siéntate un rato."], piel: "#D9A07A", pelo: "#2B1B12", ropa: "#FF1254" },
  { id: "juani", nombre: "Juani", edad: 63, rol: "Tendera del Mercado", profesion: "Frutera", barrio: "centro", casa: "mercado", personalidad: "Trabajadora y nostálgica", rutina: { manana: "mercado", tarde: "calleReal", noche: "plaza", domingo: "plaza" }, gusta: ["historia", "comida", "familia"], disgusta: ["planes"], regalos: ["flores", "dulces"], relaciones: { carmen: "amiga de toda la vida", tomas: "compañero de mercado" }, frases: ["Cuarenta años en este mercado.", "Hoy el pescado ha venido bonito."], piel: "#F0C3A0", pelo: "#8A4B2A", ropa: "#1F5EFF" },
  { id: "antonio", nombre: "Antonio", edad: 66, rol: "Patrón de barca en La Atunara", profesion: "Pescador", barrio: "atunara", casa: "lonja", personalidad: "Callado, sabio y terco", rutina: { manana: "lonja", tarde: "playaAtunara", noche: "playaAtunara", domingo: "playaAtunara" }, gusta: ["mar", "historia"], disgusta: ["planes"], regalos: ["herramienta", "musica"], relaciones: { andres: "amigo de juventud" }, frases: ["El mar no se pelea, se escucha.", "La Atunara es una familia muy grande que discute mucho."], piel: "#B97A55", pelo: "#E5E5E5", ropa: "#2B2D31" },
  { id: "rafa", nombre: "Rafa", edad: 52, rol: "Hortelano del Zabal", profesion: "Hortelano", barrio: "zabal", casa: "huerta", personalidad: "Paciente y desconfiado", rutina: { manana: "huerta", tarde: "huerta", noche: "poligono", domingo: "junquillo" }, gusta: ["comida", "mar", "trabajo"], disgusta: ["futbol"], regalos: ["herramienta", "fruta"], relaciones: { lucia: "le pide consejo" }, frases: ["El tomate del Zabal sabe a tomate.", "El pulgón no descansa."], piel: "#C98E66", pelo: "#3A2A1E", ropa: "#C4E910" },
  { id: "marta", nombre: "Marta", edad: 41, rol: "Redactora jefa de InfoLinense", profesion: "Periodista", barrio: "centro", casa: "redaccion", personalidad: "Rigurosa y curiosa", rutina: { manana: "redaccion", tarde: "ayuntamiento", noche: "bar", domingo: "paseo" }, gusta: ["historia", "trabajo", "barrio"], disgusta: ["comida"], regalos: ["libro", "musica"], relaciones: { elena: "colaboran en reportajes" }, frases: ["Una noticia sin contrastar es un rumor con titular.", "Dato, contexto, explicación."], piel: "#EAC1A1", pelo: "#151515", ropa: "#1F5EFF" },
  { id: "andres", nombre: "Andrés", edad: 78, rol: "Jubilado, trabajó en Gibraltar", profesion: "Jubilado", barrio: "centro", casa: "frontera", personalidad: "Memoria viva de la Verja", rutina: { manana: "frontera", tarde: "plaza", noche: "plaza", domingo: "paseo" }, gusta: ["historia", "futbol", "mar"], disgusta: ["trabajo"], regalos: ["libro", "dulces"], relaciones: { antonio: "amigo de juventud" }, frases: ["Yo crucé esa Verja todos los días durante veinte años.", "Siéntate, que el banco es de todos."], piel: "#D4A27E", pelo: "#F2F2F2", ropa: "#5A6B7D" },
  { id: "pepa", nombre: "Pepa Moreno", edad: 69, rol: "Dueña de una mercería cerrada", profesion: "Comerciante retirada", barrio: "centro", casa: "calleReal", personalidad: "Orgullosa y nostálgica", rutina: { manana: "calleReal", tarde: "plaza", noche: "calleReal", domingo: "sanBernardo" }, gusta: ["historia", "barrio", "musica"], disgusta: ["futbol"], regalos: ["flores", "ropa"], relaciones: { carmen: "fueron juntas al colegio" }, frases: ["La mercería abrió en 1961. Y no cerró: la cerraron.", "Botones, hilos y conversación. Eso vendíamos."], piel: "#E2B394", pelo: "#D9D9D9", ropa: "#3F7F5F" },
  { id: "youssef", nombre: "Youssef", edad: 29, rol: "Recién llegado a La Línea", profesion: "Buscando trabajo", barrio: "centro", casa: "estacion", personalidad: "Optimista y trabajador", rutina: { manana: "estacion", tarde: "junquillo", noche: "paseo", domingo: "levante" }, gusta: ["planes", "futbol", "comida"], disgusta: ["historia"], regalos: ["fruta", "libro"], romance: true, relaciones: {}, frases: ["Aquí la gente te habla en la cola como si te conociera.", "Mi primo me dijo: «En La Línea nadie se queda solo»."], piel: "#A9714B", pelo: "#151515", ropa: "#E7A33E" },
  { id: "manoli", nombre: "Manoli Ruiz", edad: 54, rol: "Churrera de San Bernardo", profesion: "Dueña de la churrería Los Ruiz", barrio: "sanBernardo", casa: "calleSanBernardo", personalidad: "Luchadora y preocupada", rutina: { manana: "calleSanBernardo", tarde: "calleSanBernardo", noche: "sanBernardo", domingo: "calleSanBernardo" }, gusta: ["familia", "trabajo", "barrio"], disgusta: ["planes"], regalos: ["flores", "dulces"], relaciones: { dani: "su hijo" }, frases: ["Cuarenta años friendo churros y no me canso.", "Si Dani se va, ¿quién sigue con esto?"], piel: "#DDA47F", pelo: "#5B2E1F", ropa: "#C0392B" },
  { id: "dani", nombre: "Dani Ruiz", edad: 26, rol: "Hijo de Manoli", profesion: "Churrero (por ahora)", barrio: "sanBernardo", casa: "calleSanBernardo", personalidad: "Inquieto y soñador", rutina: { manana: "calleSanBernardo", tarde: "estadio", noche: "paseo", domingo: "estadio" }, gusta: ["futbol", "planes", "musica"], disgusta: ["historia"], regalos: ["musica", "ropa"], romance: true, relaciones: { manoli: "su madre" }, frases: ["Me ofrecen curro en Málaga. No sé qué hacer.", "La churrería me encanta… y me agobia."], piel: "#D8A07A", pelo: "#2E1A12", ropa: "#2D6CDF" },
  { id: "lucia", nombre: "Lucía Ortega", edad: 33, rol: "Jardinera y bióloga", profesion: "Jardinera", barrio: "poniente", casa: "velada", personalidad: "Entusiasta y práctica", rutina: { manana: "velada", tarde: "huerta", noche: "paseo", domingo: "velada" }, gusta: ["planes", "mar", "comida"], disgusta: ["futbol"], regalos: ["flores", "libro"], romance: true, relaciones: { rafa: "su mentor" }, frases: ["Un parque cuidado cambia una calle entera.", "Con levante, las plantas lo pasan peor que tú."], piel: "#EFC7A8", pelo: "#A4682E", ropa: "#3E8E41" },
  { id: "curro", nombre: "Curro", edad: 47, rol: "Taxista de la estación", profesion: "Taxista", barrio: "centro", casa: "estacion", personalidad: "Bromista y buen conversador", rutina: { manana: "estacion", tarde: "frontera", noche: "estacion", domingo: "estadio" }, gusta: ["futbol", "barrio", "comida"], disgusta: ["historia"], regalos: ["dulces", "musica"], relaciones: { lola: "prima" }, frases: ["Con este taxi he hecho más kilómetros que el Peñón de alto.", "¿A dónde vamos, jefe?"], piel: "#C99069", pelo: "#3B2B1F", ropa: "#F2C200" },
  { id: "nuria", nombre: "Nuria Sánchez", edad: 36, rol: "Agente de la Inmobiliaria Istmo", profesion: "Agente inmobiliaria", barrio: "centro", casa: "calleReal", personalidad: "Ambiciosa y honesta", rutina: { manana: "calleReal", tarde: "calleReal", noche: "marina", domingo: "marina" }, gusta: ["trabajo", "planes", "barrio"], disgusta: ["mar"], regalos: ["libro", "ropa"], romance: true, relaciones: { youssef: "le busca piso" }, frases: ["Un piso no se vende: se encuentra a su gente.", "En el Centro ya no queda nada por debajo de lo razonable."], piel: "#E9BFA0", pelo: "#3A2216", ropa: "#6C3FB5" },
  { id: "paco", nombre: "Paco", edad: 59, rol: "Mecánico del Polígono", profesion: "Dueño del taller", barrio: "zabal", casa: "poligono", personalidad: "Gruñón con buen corazón", rutina: { manana: "poligono", tarde: "poligono", noche: "junquillo", domingo: "estadio" }, gusta: ["trabajo", "futbol"], disgusta: ["musica"], regalos: ["herramienta", "dulces"], relaciones: { rafa: "vecino de nave" }, frases: ["Eso se arregla con paciencia y una llave del trece.", "Lo barato sale caro."], piel: "#C48A63", pelo: "#7A7A7A", ropa: "#34495E" },
  { id: "elena", nombre: "Elena Vidal", edad: 31, rol: "Gestora cultural del Museo del Istmo", profesion: "Gestora cultural", barrio: "centro", casa: "museo", personalidad: "Creativa y perfeccionista", rutina: { manana: "museo", tarde: "museo", noche: "plaza", domingo: "paseo" }, gusta: ["historia", "musica", "planes"], disgusta: ["futbol"], regalos: ["libro", "flores"], romance: true, relaciones: { marta: "colaboran en reportajes", andres: "su mejor fuente" }, frases: ["Cada foto vieja de La Línea es una historia que se puede perder.", "La memoria también se cuida."], piel: "#F1CDB0", pelo: "#1E1E1E", ropa: "#B03A5B" },
  { id: "tomas", nombre: "Tomás", edad: 45, rol: "Encargado del Mercado", profesion: "Encargado de mercado", barrio: "centro", casa: "mercado", personalidad: "Organizado y exigente", rutina: { manana: "mercado", tarde: "mercado", noche: "bar", domingo: "mercado" }, gusta: ["trabajo", "comida"], disgusta: ["musica"], regalos: ["fruta", "herramienta"], relaciones: { juani: "compañera de mercado" }, frases: ["A las siete, el género descargado. A las ocho, abierto.", "Un mercado vivo es un barrio vivo."], piel: "#D1976D", pelo: "#2A1E15", ropa: "#16A085" },
];
export const vecino = (id: string) => VECINOS.find((v) => v.id === id);

/** Lugar en el que está un vecino a una hora real (rutina) y con cambios por historias. */
export function dondeEsta(v: Vecino, hora: number, semana: number, cambios?: Record<string, LugarVida>): LugarVida {
  if (cambios?.[v.id]) return cambios[v.id];
  if (semana === 6 && v.rutina.domingo) return v.rutina.domingo;
  if (hora >= 8 && hora < 14) return v.rutina.manana;
  if (hora >= 14 && hora < 20) return v.rutina.tarde;
  return v.rutina.noche;
}

export const ETAPAS_AMISTAD: [number, string][] = [[0, "Desconocido"], [10, "Conocido"], [30, "Amigo"], [55, "Buen amigo"], [80, "Íntimo"]];
export const etapaAmistad = (c: number) => ETAPAS_AMISTAD.filter(([n]) => c >= n).slice(-1)[0][1];

/** Planes que se pueden proponer a un vecino. */
export const PLANES = [
  { id: "cafe", nombre: "Un café en el bar de Lola", lugar: "bar" as LugarVida, coste: 3, confianza: 10, efecto: 5 },
  { id: "paseo", nombre: "Paseo por Poniente", lugar: "paseo" as LugarVida, coste: 0, confianza: 25, efecto: 6 },
  { id: "cena", nombre: "Cenar en la Calle Real", lugar: "calleReal" as LugarVida, coste: 18, confianza: 45, efecto: 9 },
  { id: "playa", nombre: "Tarde de playa en Levante", lugar: "levante" as LugarVida, coste: 0, confianza: 35, efecto: 7 },
];

/* ── Artículos (tienda) ─────────────────────────────────────────────── */

export interface Articulo {
  id: string;
  nombre: string;
  tipo: "ropa" | "complemento" | "material" | "regalo" | "comida";
  categoria?: CategoriaRegalo;
  precio: number;
  /** Dónde se compra. */
  tienda: LugarVida;
  nivel?: number;
}

export const ARTICULOS: Articulo[] = [
  { id: "ramo", nombre: "Ramo de flores", tipo: "regalo", categoria: "flores", precio: 8, tienda: "plaza" },
  { id: "pasteles", nombre: "Bandeja de pasteles", tipo: "regalo", categoria: "dulces", precio: 7, tienda: "calleReal" },
  { id: "libroLocal", nombre: "Libro de historia local", tipo: "regalo", categoria: "libro", precio: 14, tienda: "calleReal" },
  { id: "llaveInglesa", nombre: "Juego de llaves", tipo: "regalo", categoria: "herramienta", precio: 16, tienda: "poligono" },
  { id: "cajaFruta", nombre: "Caja de fruta del Zabal", tipo: "regalo", categoria: "fruta", precio: 6, tienda: "mercado" },
  { id: "discoCopla", nombre: "Disco de copla", tipo: "regalo", categoria: "musica", precio: 12, tienda: "calleReal" },
  { id: "panuelo", nombre: "Pañuelo de seda", tipo: "regalo", categoria: "ropa", precio: 15, tienda: "calleReal" },
  { id: "pintura", nombre: "Bote de pintura", tipo: "material", precio: 9, tienda: "poligono" },
  { id: "madera", nombre: "Tablones de madera", tipo: "material", precio: 12, tienda: "poligono" },
  { id: "plantas", nombre: "Plantas de temporada", tipo: "material", precio: 7, tienda: "huerta" },
  { id: "herramientas", nombre: "Caja de herramientas", tipo: "material", precio: 25, tienda: "poligono" },
  { id: "gorraBalona", nombre: "Gorra albinegra", tipo: "complemento", precio: 12, tienda: "estadio" },
  { id: "gafasSol", nombre: "Gafas de sol", tipo: "complemento", precio: 18, tienda: "paseo" },
  { id: "camisaLino", nombre: "Camisa de lino", tipo: "ropa", precio: 24, tienda: "calleReal", nivel: 3 },
  { id: "chaquetaLevante", nombre: "Chaqueta cortavientos", tipo: "ropa", precio: 35, tienda: "calleReal", nivel: 5 },
  { id: "trajeFeria", nombre: "Traje de fiesta", tipo: "ropa", precio: 60, tienda: "calleReal", nivel: 8 },
  { id: "bocadillo", nombre: "Bocadillo de la Calle Real", tipo: "comida", precio: 4, tienda: "calleReal" },
];
export const articulo = (id: string) => ARTICULOS.find((a) => a.id === id);

/* ── Vehículos ──────────────────────────────────────────────────────── */

export const VEHICULOS = [
  { id: "bici", nombre: "Bicicleta urbana", precio: 140, nivel: 3, velocidad: 1.8, mantenimiento: 0, modelo: "bici" },
  { id: "moto", nombre: "Scooter 125", precio: 1100, nivel: 7, velocidad: 2.6, mantenimiento: 4, modelo: "moto" },
  { id: "coche", nombre: "Utilitario", precio: 4800, nivel: 12, velocidad: 3.2, mantenimiento: 9, modelo: "coche" },
] as const;
export type TipoVehiculo = (typeof VEHICULOS)[number]["id"];
export const vehiculoDef = (id: string) => VEHICULOS.find((v) => v.id === id);

/* ── Negocios ───────────────────────────────────────────────────────── */

export interface TipoNegocio {
  id: string;
  nombre: string;
  /** Productos: coste de compra al proveedor y precio de venta recomendado. */
  productos: { id: string; nombre: string; coste: number; precio: number }[];
  /** Clientes por hora de apertura en un barrio medio. */
  clientes: number;
  horario: [number, number];
  mantenimiento: number;
}

export const TIPOS_NEGOCIO: TipoNegocio[] = [
  { id: "cafeteria", nombre: "Cafetería", clientes: 4, horario: [8, 20], mantenimiento: 8, productos: [{ id: "cafe", nombre: "Café", coste: 0.4, precio: 1.4 }, { id: "tostada", nombre: "Tostada", coste: 0.9, precio: 2.6 }, { id: "zumo", nombre: "Zumo natural", coste: 1, precio: 2.8 }] },
  { id: "bar", nombre: "Bar de tapas", clientes: 4, horario: [12, 24], mantenimiento: 10, productos: [{ id: "tapa", nombre: "Tapa", coste: 1, precio: 2.8 }, { id: "tortillitas", nombre: "Tortillitas de camarones", coste: 2.5, precio: 7 }, { id: "refresco", nombre: "Refresco", coste: 0.5, precio: 2 }] },
  { id: "restaurante", nombre: "Restaurante", clientes: 2, horario: [13, 24], mantenimiento: 16, productos: [{ id: "menu", nombre: "Menú del día", coste: 4, precio: 11 }, { id: "pescaito", nombre: "Pescaíto frito", coste: 5, precio: 14 }] },
  { id: "tienda", nombre: "Tienda de ultramarinos", clientes: 3, horario: [9, 21], mantenimiento: 7, productos: [{ id: "pan", nombre: "Pan", coste: 0.4, precio: 1.1 }, { id: "conservas", nombre: "Conservas", coste: 1.5, precio: 3.2 }, { id: "fruta", nombre: "Fruta", coste: 0.8, precio: 1.9 }] },
  { id: "ropa", nombre: "Tienda de ropa", clientes: 1.4, horario: [10, 21], mantenimiento: 9, productos: [{ id: "camiseta", nombre: "Camiseta", coste: 4, precio: 12 }, { id: "pantalon", nombre: "Pantalón", coste: 9, precio: 25 }] },
  { id: "taller", nombre: "Taller de bicis y motos", clientes: 0.8, horario: [9, 19], mantenimiento: 9, productos: [{ id: "revision", nombre: "Revisión", coste: 5, precio: 18 }, { id: "pinchazo", nombre: "Pinchazo", coste: 1.5, precio: 7 }] },
  { id: "servicios", nombre: "Peluquería y estética", clientes: 1, horario: [9, 20], mantenimiento: 8, productos: [{ id: "corte", nombre: "Corte", coste: 2, precio: 12 }, { id: "peinado", nombre: "Peinado", coste: 3, precio: 18 }] },
];
export const tipoNegocio = (id: string) => TIPOS_NEGOCIO.find((t) => t.id === id);

/** Personal ficticio que se puede contratar (sueldo por día de apertura). */
export const PERSONAL = [
  { id: "ayudante", nombre: "Ayudante a media jornada", sueldo: 18, capacidad: 1 },
  { id: "encargado", nombre: "Encargado con experiencia", sueldo: 32, capacidad: 2 },
];

export const MEJORAS_NEGOCIO = [
  { nivel: 1, nombre: "Local básico", coste: 0, atractivo: 1, capacidad: 4 },
  { nivel: 2, nombre: "Reforma y terraza", coste: 900, atractivo: 1.25, capacidad: 7 },
  { nivel: 3, nombre: "Ampliación y escaparate", coste: 2600, atractivo: 1.5, capacidad: 11 },
];

/* ── Proyectos de barrio ────────────────────────────────────────────── */

export interface Proyecto {
  id: string;
  barrio: BarrioVida;
  nombre: string;
  texto: string;
  lugar: LugarVida;
  /** Puntos necesarios (1 € = 1 punto; una jornada vecinal = 40 puntos). */
  meta: number;
  /** Qué cambia en la ciudad al terminarlo (modelo de Blender y rótulo). */
  mejora: { modelo: string; rotulo: string; indicador: "verde" | "vecinal" | "comercial" | "servicios" };
  orden: number;
}

export const PROYECTOS: Proyecto[] = [
  { id: "plazaFlores", barrio: "centro", nombre: "Recuperar la Plaza de la Iglesia", texto: "Jardineras y bancos nuevos alrededor del Santuario.", lugar: "plaza", meta: 600, mejora: { modelo: "jardinera", rotulo: "Plaza recuperada por los vecinos", indicador: "verde" }, orden: 1 },
  { id: "calleRealFiesta", barrio: "centro", nombre: "Engalanar la Calle Real", texto: "Guirnaldas de colores de punta a punta de la Calle Real.", lugar: "calleReal", meta: 900, mejora: { modelo: "guirnalda", rotulo: "Calle Real engalanada", indicador: "comercial" }, orden: 2 },
  { id: "fiestaSanBernardo", barrio: "sanBernardo", nombre: "Fiesta vecinal de San Bernardo", texto: "Escenario, guirnaldas y una gran comida popular junto a la parroquia.", lugar: "sanBernardo", meta: 500, mejora: { modelo: "escenario", rotulo: "Escenario de la fiesta vecinal", indicador: "vecinal" }, orden: 1 },
  { id: "sombraSanBernardo", barrio: "sanBernardo", nombre: "Sombra en la Calle San Bernardo", texto: "Jardineras con árboles para dar sombra en verano.", lugar: "calleSanBernardo", meta: 700, mejora: { modelo: "jardinera", rotulo: "Sombra para la Calle San Bernardo", indicador: "verde" }, orden: 2 },
  { id: "varadero", barrio: "atunara", nombre: "Pintar el varadero de La Atunara", texto: "Pintura nueva y bancos para el varadero de las barcas.", lugar: "playaAtunara", meta: 550, mejora: { modelo: "banco", rotulo: "Varadero pintado por los vecinos", indicador: "vecinal" }, orden: 1 },
  { id: "huertoComunitario", barrio: "zabal", nombre: "Huerto comunitario del Zabal", texto: "Bancales compartidos para el vecindario junto a los huertos.", lugar: "huerta", meta: 650, mejora: { modelo: "jardinera", rotulo: "Huerto comunitario", indicador: "verde" }, orden: 1 },
  { id: "paseoPoniente", barrio: "poniente", nombre: "Jardineras en el Paseo de Poniente", texto: "Jardineras y bancos con vistas a la bahía.", lugar: "paseo", meta: 700, mejora: { modelo: "jardinera", rotulo: "Paseo con jardineras", indicador: "verde" }, orden: 1 },
  { id: "pistaLevante", barrio: "levante", nombre: "Mejorar las instalaciones deportivas de Levante", texto: "Porterías nuevas y gradas pintadas junto al Estadio.", lugar: "estadio", meta: 800, mejora: { modelo: "banco", rotulo: "Instalaciones deportivas renovadas", indicador: "servicios" }, orden: 1 },
  { id: "velada", barrio: "poniente", nombre: "Jardín de La Velada", texto: "Recuperar los parterres del Parque de La Velada.", lugar: "velada", meta: 600, mejora: { modelo: "jardinera", rotulo: "Jardín de La Velada recuperado", indicador: "verde" }, orden: 2 },
];
export const proyecto = (id: string) => PROYECTOS.find((p) => p.id === id);

/** Indicadores base de cada barrio (0–100), antes de la actividad de los jugadores. */
export const BASE_BARRIOS: Record<BarrioVida, { comercial: number; vecinal: number; verde: number; servicios: number }> = {
  centro: { comercial: 62, vecinal: 48, verde: 28, servicios: 66 },
  sanBernardo: { comercial: 34, vecinal: 64, verde: 30, servicios: 42 },
  atunara: { comercial: 30, vecinal: 66, verde: 24, servicios: 36 },
  zabal: { comercial: 40, vecinal: 40, verde: 46, servicios: 34 },
  poniente: { comercial: 44, vecinal: 42, verde: 40, servicios: 48 },
  levante: { comercial: 30, vecinal: 38, verde: 34, servicios: 50 },
};
