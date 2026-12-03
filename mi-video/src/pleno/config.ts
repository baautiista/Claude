/**
 * «La Línea no puede permitirse otro 1969» — pleno del 3 de diciembre de 2026 sobre el acuerdo de Gibraltar.
 * Locuciones informativas (voz habitual de InfoLinense) intercaladas con las voces originales del pleno.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "n1" | "n2" | "n3" | "n4" | "n6" | "n7" | "n8" | "n10" | "n11" | "n12";

const e = (id: EscenaId, frases: string[]): EscenaGuion<EscenaId> => ({ id, nombre: id, inicio: 0, fin: 1, frases });

/** Locución condensada (versión de 2 minutos y medio): mismos contenidos, menos palabras. */
export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  e("n1", [
    "El acuerdo de Gibraltar ha provocado este jueves uno de los momentos de mayor tensión del pleno de La Línea.",
    "El PP se abstuvo en la urgencia de una moción en defensa del tratado y el alcalde, Juan Franco, advirtió de lo que supondría para la ciudad ponerlo en riesgo.",
  ]),
  e("n2", ["El origen: el 1 de diciembre, las comisiones de Exteriores y Comercio del Parlamento Europeo respaldaron el acuerdo, con votos en contra del PP y Vox."]),
  e("n3", ["Por eso Franco llevó por urgencia una moción en defensa del acuerdo y de los intereses de La Línea."]),
  e("n4", ["Para la portavoz del PP, Susana González, no era asunto de urgencia. Defendió la petición de Feijóo de aplazar el tratado hasta el cambio de Gobierno."]),
  e("n6", ["El alcalde reconoce las carencias de la negociación, pero considera que deben resolverse desarrollando el tratado, no poniendo en riesgo su continuidad."]),
  e("n7", ["Y pidió al PP que concretara qué cambiaría."]),
  e("n8", [
    "Más allá del choque político, el acuerdo afecta a miles de trabajadores, empresas y familias.",
    "Sin Verja quedan problemas por resolver, pero su cierre llevaría a la ciudad a un callejón sin salida.",
  ]),
  e("n10", ["La Línea ya conoce las consecuencias: en 1969, el cierre de la Verja separó familias y destruyó miles de oportunidades.", "Una herida que forma parte de su memoria colectiva."]),
  e("n11", ["El debate terminó con reiteradas llamadas al orden."]),
  e("n12", ["La Línea reclama que las decisiones sobre Gibraltar cuenten con quienes viven junto a su frontera: respuestas para sus trabajadores, pensionistas, pescadores y empresas."]),
];

export const PRONUNCIACION: Record<string, string> = { "1": "uno", "1969": "mil novecientos sesenta y nueve", Vox: "Vox" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { n1: 0.25, n8: 0.25, n10: 0.3 };

/** Voz habitual, tono periodístico natural. */
export const AJUSTES_VOZ = { speed: 1.2, stability: 0.45, style: 0.25 };

/** Un 10 % más de ritmo sin cambiar el tono de la voz. */
export const TEMPO = 1.1;
