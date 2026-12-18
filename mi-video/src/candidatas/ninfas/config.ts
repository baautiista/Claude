/** Locución de «ninfas» (Carnaval 2027, fragmento). Misma voz y ajustes que src/carnaval/config.ts. */
import type { EscenaGuion } from "../../marca/guion";
export type EscenaId = "texto";
export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [{ id: "texto", nombre: "ninfas", inicio: 0, fin: 10, frases: ["Las Ninfas del Carnaval de la Concha Fina 2027 son Aitana Morilla González, Lola Bautista Lima y Ana Sabán Galeote."] }];
export const PRONUNCIACION: Record<string, string> = { "2027": "dos mil veintisiete", "Sabán": "Sabán,", "Galeote!": "Galeote!" };
export const PAUSAS_ENTRE_FRASES: Record<string, number> = {};
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.18, stability: 0.35, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true };
export const TEMPO = 1;
