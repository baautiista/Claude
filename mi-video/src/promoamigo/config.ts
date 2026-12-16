/**
 * Promo navideña del Amigo Invisible Linense (25 s exactos). Locución literal del encargo.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "regala" | "regalos" | "apuntate" | "web";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "regala", nombre: "1. La Línea se regala", inicio: 0, fin: 5, frases: ["Esta Navidad, La Línea tiene un amigo invisible."] },
  { id: "regalos", nombre: "2. Los regalos", inicio: 5, fin: 12, frases: ["¡Participar es totalmente gratis!"] },
  { id: "apuntate", nombre: "3. Apúntate", inicio: 12, fin: 19, frases: ["Apúntate, prepara un regalo digital y sorprende a otro linense sin gastar un solo euro."] },
  { id: "web", nombre: "4. La web", inicio: 19, fin: 25, frases: ["Entra ya en amigoinvisible.infolinense.com.", "¡Vamos a llenar nuestra ciudad de ilusión!"] },
];

export const PRONUNCIACION: Record<string, string> = { "amigoinvisible.infolinense.com": "amigo invisible punto infolinense punto com" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = {};

/** Voz joven y cercana («Gabriel Blanco», ElevenLabs, español peninsular), a velocidad natural. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.0, stability: 0.4, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true };
export const TEMPO = 1;
