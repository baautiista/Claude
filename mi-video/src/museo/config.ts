/**
 * «Últimos días de Navidad en el Museo Cruz Herrera». Reel con las cuatro propuestas navideñas del museo.
 * Locución literal del encargo. Solo fotografías reales aportadas por InfoLinense.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "intro" | "belen" | "playmobil" | "artistas" | "arbol" | "horarios";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "intro", nombre: "1. Introducción", inicio: 0, fin: 7, frases: ["¿Sabías que todavía tienes cuatro motivos para visitar el Museo Cruz Herrera estas Navidades?", "Y algunos de ellos esconden historias que probablemente desconocías."] },
  {
    id: "belen",
    nombre: "2. El belén tradicional",
    inicio: 7,
    fin: 23,
    frases: [
      "Comenzamos con el tradicional belén de la Asociación Belenista Linense Bethleem.",
      "Un nacimiento repleto de detalles, con calles, viviendas, pequeños comercios, pastores y hasta una hoguera que desprende humo.",
      "Una auténtica obra de artesanía.",
    ],
  },
  {
    id: "playmobil",
    nombre: "3. Alma de Belén",
    inicio: 23,
    fin: 40,
    frases: [
      "Pero también encontramos un belén de Playmobil muy linense.",
      "Gema Garrido y Miguel Ángel Carrascal han recreado las tradicionales escenas navideñas incorporando numerosos guiños a nuestra ciudad.",
      "¡Incluso podemos encontrar Las Tres Gracias de la plaza de la Iglesia y al propio Nacho Falgueras!",
    ],
  },
  {
    id: "artistas",
    nombre: "4. Pequeños artistas",
    inicio: 40,
    fin: 53,
    frases: [
      "Los más pequeños también pueden convertirse en artistas, coloreando sus propios dibujos navideños y exponiéndolos en las paredes del museo.",
      "Además, podrán escribir sus deseos de Año Nuevo y sus cartas a los Reyes Magos.",
    ],
  },
  {
    id: "arbol",
    nombre: "5. El significado del árbol",
    inicio: 53,
    fin: 78,
    frases: [
      "Y terminamos con el árbol de Navidad del museo, inspirado en las mujeres retratadas por Cruz Herrera.",
      "Pañuelos de seda, flores, peinetas y paletas pintadas decoran sus ramas.",
      "Pero entre ellas se esconden también 115 pinceles.",
      "Uno por cada víctima de los accidentes ferroviarios de Adamuz y Urda.",
      "Un emotivo homenaje desde La Línea a quienes ya no están.",
    ],
  },
  {
    id: "horarios",
    nombre: "6. Horarios",
    inicio: 78,
    fin: 90,
    frases: ["Todavía estás a tiempo de descubrirlo.", "La entrada es gratuita y estos son los horarios.", "Guarda este vídeo y compártelo con quien quieras visitar el museo."],
  },
];

export const PRONUNCIACION: Record<string, string> = { "115": "ciento quince", Bethleem: "Bétleem", Playmobil: "Playmóbil" };

/** Respiro antes del homenaje (pinceles y víctimas) y entre escenas. */
export const PAUSAS_ENTRE_FRASES: Record<string, number> = { intro: 0.25, belen: 0.3, arbol: 0.55, horarios: 0.3 };

/** Voz joven masculina («Gabriel Blanco», ElevenLabs, español peninsular), cercana y con ritmo. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.05, stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true };
export const TEMPO = 1;
