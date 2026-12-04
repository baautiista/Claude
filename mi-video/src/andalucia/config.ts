/**
 * «Cuando La Línea luchó por Andalucía» — edición especial 4D (Día de la Bandera de Andalucía).
 * Cortometraje ilustrado (SVG + Remotion). Locución literal del encargo; música: Himno de Andalucía (instrumental).
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "ciudad" | "bandera" | "balona" | "seat" | "despierta" | "seismil" | "unida" | "final";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "ciudad",
    nombre: "1. Una ciudad al otro lado de la Verja",
    inicio: 0,
    fin: 10,
    frases: ["En 1977, mientras Andalucía comenzaba a despertar, La Línea llevaba ocho años sufriendo el cierre de su frontera.", "Pero nuestra ciudad también soñaba con un futuro diferente."],
  },
  {
    id: "bandera",
    nombre: "2. La bandera clandestina",
    inicio: 10,
    fin: 23,
    frases: [
      "En octubre de aquel año, unos estudiantes izaron a escondidas una bandera andaluza en la Escuela de Magisterio de la calle Carboneros.",
      "Durante casi dos horas, el levante la hizo ondear, hasta que el director ordenó retirarla.",
    ],
  },
  {
    id: "balona",
    nombre: "3. El brazalete de la Balona",
    inicio: 23,
    fin: 35,
    frases: [
      "La reivindicación llegó incluso al fútbol.",
      "Salvador Mota, capitán de la Balona, lució durante dos partidos un brazalete verdiblanco.",
      "Según se recordó años después, las presiones acabaron provocando su prohibición.",
    ],
  },
  {
    id: "seat",
    nombre: "4. Rumbo al 4 de diciembre",
    inicio: 35,
    fin: 48,
    frases: ["El 4 de diciembre, tres jóvenes linenses, Fernando, Ana Mari y Juan, partieron hacia Algeciras en un Seat 600,", "con una bandera asomando por la ventanilla y cantando canciones de Carlos Cano."],
  },
  {
    id: "despierta",
    nombre: "5. Andalucía despierta",
    inicio: 48,
    fin: 58,
    frases: ["Aquel día, alrededor de un millón y medio de andaluces salieron a las calles para reclamar su autonomía.", "Y entre ellos también estaban los linenses."],
  },
  {
    id: "seismil",
    nombre: "6. Seis mil linenses en las calles",
    inicio: 58,
    fin: 70,
    frases: ["Dos años después, unas seis mil personas salieron a las calles de nuestra propia ciudad para defender la autonomía andaluza.", "La Línea llegó a movilizar a más personas que Almería capital."],
  },
  {
    id: "unida",
    nombre: "7. Una ciudad unida",
    inicio: 70,
    fin: 77,
    frases: ["Hasta los cinco grupos políticos de nuestro primer Ayuntamiento democrático se unieron para defender la autonomía andaluza."],
  },
  {
    id: "final",
    nombre: "8. El gran final",
    inicio: 77,
    fin: 89,
    frases: ["Desde sus aulas, sus gradas y sus calles, La Línea también escribió la historia de Andalucía.", "Porque nuestra ciudad no fue una simple espectadora.", "También luchó por ella."],
  },
];

export const PRONUNCIACION: Record<string, string> = { "1977": "mil novecientos setenta y siete", "4": "cuatro", "600": "seiscientos" };

/** Silencios entre frases (en el audio antes de acelerar) para que respire el himno. */
export const PAUSAS_ENTRE_FRASES: Record<string, number> = {
  ciudad: 0.55,
  bandera: 0.5,
  balona: 0.45,
  seat: 0.35,
  despierta: 0.6,
  seismil: 0.5,
  final: 0.7,
};

export const DURACION_MINIMA_ESCENA: Record<string, number> = {};

export const MODELO_VOZ = "eleven_v3";
export const ETIQUETAS_VOZ: Record<string, string> = {
  ciudad: "[solemn, nostalgic]",
  bandera: "[storytelling, softly]",
  balona: "[storytelling]",
  seat: "[warmly, with a hint of a smile]",
  despierta: "[emotional, proud]",
  seismil: "[proud]",
  unida: "[firmly]",
  final: "[emotional, solemn]",
};
export const AJUSTES_VOZ = { stability: 0.5 };
/** Aplicado ya a esta toma (atempo 1,1 sobre la locución original). */
export const TEMPO = 1.1;
