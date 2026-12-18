/** Locución «voz-jartible» (Carnaval 2027, versión definitiva). Misma voz que src/carnaval/config.ts. */
import type { EscenaGuion } from "../../marca/guion";
export type EscenaId = "texto";
export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [{ id: "texto", nombre: "voz-jartible", inicio: 0, fin: 20, frases: ["Y Rocío Delgado Carrasco, nuestra querida Indu, será la Jartible del Carnaval 2027. Toda una vida de pasión por las coplas, contagiando su alegría desde cada butaca del teatro."] }];
export const PRONUNCIACION: Record<string, string> = { "2027": "dos mil veintisiete", "2027.": "dos mil veintisiete.", "1995.": "mil novecientos noventa y cinco.", "Sabán": "Sabán,", "Indu,": "Índu," };
export const PAUSAS_ENTRE_FRASES: Record<string, number> = {};
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.15, stability: 0.38, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true };
export const TEMPO = 1;
