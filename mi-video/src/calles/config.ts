/**
 * «Las calles de La Línea: ya hay un proyecto». Renovación de 21 calles (proyecto, no adjudicado ni en obras).
 * Locución literal del encargo (no modificar sin autorización). Máximo estricto: 60 s con el cierre.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "calles" | "inversion" | "lista" | "subsuelo" | "mejoras" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "calles", nombre: "1. ¿Y las calles?", inicio: 0, fin: 7, frases: ["¿Cuándo van a arreglar las calles de La Línea?", "Una de las demandas más repetidas entre los linenses cuenta ya con un proyecto concreto."] },
  { id: "inversion", nombre: "2. Una inversión millonaria", inicio: 7, fin: 16, frases: ["El Ayuntamiento proyecta invertir más de tres millones y medio de euros en renovar 21 calles, con un plazo de ejecución de doce meses."] },
  { id: "lista", nombre: "3. Las calles beneficiadas", inicio: 16, fin: 26, frases: ["Entre las zonas beneficiadas se encuentran Blanca de los Ríos, María Guerrero, Prim, Teatro, Balmes y los alrededores del Mercado del Junquillo."] },
  {
    id: "subsuelo",
    nombre: "4. Mucho más que asfaltar",
    inicio: 26,
    fin: 43,
    frases: [
      "Pero no se trata simplemente de tapar baches.",
      "En numerosas calles se renovarán las tuberías de agua potable y saneamiento.",
      "Así se busca evitar que una calle recién asfaltada tenga que volver a levantarse por una avería.",
    ],
  },
  { id: "mejoras", nombre: "5. Dos posibles mejoras", inicio: 43, fin: 53, frases: ["Además, podrían incorporarse el pasaje Espronceda y la glorieta Andrés Rubio, superando los treinta mil metros cuadrados sin incrementar el precio de adjudicación."] },
  { id: "cierre", nombre: "6. Cierre", inicio: 53, fin: 60, frases: ["Porque mejorar las calles no es solo renovar lo que vemos, sino también lo que hay debajo."] },
];

export const PRONUNCIACION: Record<string, string> = { "21": "veintiuna" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { calles: 0.3, subsuelo: 0.25 };

/** Voz joven masculina de periodismo digital («Gabriel Blanco», ElevenLabs, español peninsular), a velocidad natural. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.0, stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true };
export const TEMPO = 1;
