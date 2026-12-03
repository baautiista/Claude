/**
 * «La Línea no puede permitirse otro 1969» — pleno del 3 de diciembre de 2026 sobre el acuerdo de Gibraltar.
 * Locuciones informativas (voz habitual de InfoLinense) intercaladas con las voces originales del pleno.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "n1" | "n2" | "n3" | "n4" | "n5" | "n6" | "n7" | "n8" | "n9" | "n10" | "n11" | "n12";

const e = (id: EscenaId, frases: string[]): EscenaGuion<EscenaId> => ({ id, nombre: id, inicio: 0, fin: 1, frases });

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  e("n1", [
    "El acuerdo de Gibraltar ha provocado este jueves uno de los momentos de mayor tensión del pleno del Ayuntamiento de La Línea.",
    "El Partido Popular se ha abstenido en la votación de urgencia de una moción en defensa del tratado.",
    "Una postura que ha provocado un intenso enfrentamiento con el alcalde, Juan Franco, quien ha advertido de las consecuencias que podría tener para la ciudad poner en riesgo el acuerdo.",
  ]),
  e("n2", [
    "El origen de este debate está en la votación celebrada el pasado 1 de diciembre en las comisiones de Exteriores y Comercio del Parlamento Europeo.",
    "El acuerdo recibió el respaldo de la mayoría, aunque contó con votos en contra de representantes del Partido Popular y Vox.",
  ]),
  e("n3", ["Ante esta situación, Juan Franco llevó por la vía de urgencia una moción al pleno municipal para fijar la posición del Ayuntamiento en defensa del acuerdo y de los intereses de La Línea."]),
  e("n4", ["A la portavoz del Partido Popular, Susana González, no le pareció un asunto para una moción de urgencia y defendió la petición de Alberto Núñez Feijóo de aplazar el tratado hasta que se produzca el cambio de Gobierno."]),
  e("n5", ["Otro de los argumentos del debate fue la falta de participación de La Línea durante las negociaciones."]),
  e("n6", [
    "El alcalde reconoce las deficiencias del proceso negociador y las cuestiones que todavía están pendientes de resolver.",
    "Sin embargo, considera que esas carencias deben abordarse mediante el desarrollo del tratado y no poniendo en riesgo su continuidad.",
  ]),
  e("n7", ["Durante el debate, Juan Franco pidió a la portavoz popular que concretara qué aspectos del tratado deberían modificarse."]),
  e("n8", [
    "Más allá del enfrentamiento político, el futuro del acuerdo afecta directamente a miles de personas.",
    "Trabajadores que cruzan diariamente la frontera, empresas que desarrollan su actividad en Gibraltar y familias cuya estabilidad económica depende de las relaciones entre ambos territorios.",
  ]),
  e("n9", [
    "La eliminación de la Verja no ha solucionado todos los problemas de La Línea pero su cierre llevaría a la ciudad a un callejón sin salida.",
    "Todavía quedan importantes cuestiones laborales, económicas, sociales y medioambientales por resolver.",
  ]),
  e("n10", [
    "Para comprender la preocupación expresada durante el pleno hay que mirar hacia atrás.",
    "En 1969, el cierre de la Verja separó familias, provocó la pérdida de miles de oportunidades laborales y marcó profundamente el desarrollo económico y social de La Línea.",
    "Durante años, esta ciudad sufrió las consecuencias de decisiones políticas tomadas lejos de sus calles.",
    "Una realidad que forma parte de la memoria colectiva de generaciones de linenses.",
  ]),
  e("n11", ["El debate fue aumentando de intensidad hasta desembocar en reiteradas llamadas al orden por parte del alcalde."]),
  e("n12", [
    "La Línea lleva décadas reclamando que las decisiones sobre Gibraltar tengan en cuenta a quienes viven junto a su frontera.",
    "La ciudad necesita respuestas para sus trabajadores, sus pensionistas, sus pescadores y sus empresas.",
    "Necesita inversiones, infraestructuras, oportunidades y garantías para su futuro.",
  ]),
];

export const PRONUNCIACION: Record<string, string> = { "1": "uno", "1969": "mil novecientos sesenta y nueve", Vox: "Vox" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { n1: 0.3, n10: 0.4, n12: 0.35 };

/** Voz habitual, tono periodístico natural. */
export const AJUSTES_VOZ = { speed: 1.2, stability: 0.45, style: 0.25 };
