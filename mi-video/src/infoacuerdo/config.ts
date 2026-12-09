/**
 * Reel InfoAcuerdo — guion de la locución por escenas (≈ 35 s).
 * Las escenas toman sus tiempos de la locución; DURACION_MINIMA_ESCENA deja sitio a cada interacción.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "gancho" | "respuesta" | "mapa" | "explorador" | "verificador" | "chat" | "simulador" | "comparador" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "gancho", nombre: "1. Gancho", inicio: 0, fin: 4.5, frases: ["«Este acuerdo es secreto por algo».", "¿Secreto?"] },
  { id: "respuesta", nombre: "2. Respuesta", inicio: 4.5, fin: 9, frases: ["Pues aquí lo tienes: las 1.019 páginas del acuerdo de Gibraltar, explicadas por InfoLinense."] },
  { id: "mapa", nombre: "3. Mapa", inicio: 9, fin: 13.5, frases: ["En el mapa, toca cualquier rincón y descubre qué dice el acuerdo."] },
  { id: "explorador", nombre: "4. Explorador", inicio: 13.5, fin: 17.5, frases: ["Cada artículo, también en lenguaje sencillo."] },
  { id: "verificador", nombre: "5. Verificador", inicio: 17.5, fin: 22, frases: ["¿Te ha llegado un bulo? Pásalo por el verificador."] },
  { id: "chat", nombre: "6. GIB IA", inicio: 22, fin: 26.5, frases: ["O pregúntale lo que quieras a GIB IA, con los artículos a la vista."] },
  { id: "simulador", nombre: "7. Simulador", inicio: 26.5, fin: 29.5, frases: ["Marca tu situación y mira cómo te afecta."] },
  { id: "comparador", nombre: "8. Comparador", inicio: 29.5, fin: 32, frases: ["Y compara el antes y el después."] },
  { id: "cierre", nombre: "9. Cierre", inicio: 32, fin: 35, frases: ["infolinense.com/gibraltar.", "Infórmate antes de opinar."] },
];

export const PRONUNCIACION: Record<string, string> = {
  "1.019": "mil diecinueve",
  "infolinense.com/gibraltar": "infolinense punto com barra Gibraltar",
  GIB: "Gib",
  IA: "I A",
};

/** Duración mínima de cada escena (s, antes de TEMPO): deja ver cada interacción. */
export const DURACION_MINIMA_ESCENA: Record<string, number> = {
  gancho: 4.4,
  respuesta: 4.6,
  mapa: 4.6,
  explorador: 4,
  verificador: 4.8,
  chat: 4.8,
  simulador: 3.3,
  comparador: 2.6,
};

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { gancho: 0.5, cierre: 0.3 };

export const MODELO_VOZ = "eleven_v3";
export const ETIQUETAS_VOZ: Record<string, string> = {
  gancho: "[skeptical, quoting someone]",
  respuesta: "[confident, friendly]",
  mapa: "[upbeat]",
  explorador: "[upbeat]",
  verificador: "[playful]",
  chat: "[upbeat]",
  simulador: "[friendly]",
  comparador: "[friendly]",
  cierre: "[warm, confident]",
};
export const AJUSTES_VOZ = { stability: 0.5 };
/** Toma aplicada: atempo 1,08 en el script y 1,065 más a mano (≈ 1,15). */
export const TEMPO = 1.15;
