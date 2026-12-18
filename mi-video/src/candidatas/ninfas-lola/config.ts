/** Locución de «ninfas-lola» (Carnaval 2027, fragmento). Misma voz que src/carnaval/config.ts, más pausada para los nombres. */
import type { EscenaGuion } from "../../marca/guion";
export type EscenaId = "texto";
export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [{ id: "texto", nombre: "ninfas-lola", inicio: 0, fin: 10, frases: ["Y sus Ninfas serán Aitana Morilla González y Ana Sabán Galeote."] }];
export const PRONUNCIACION: Record<string, string> = { "2027": "dos mil veintisiete", "Sabán": "Sabán," };
export const PAUSAS_ENTRE_FRASES: Record<string, number> = {};
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 0.97, stability: 0.4, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true };
export const TEMPO = 1;
