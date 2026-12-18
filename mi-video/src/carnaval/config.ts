/**
 * Carnavalinense × InfoLinense — protagonistas del Carnaval de la Concha Fina 2027 (parte 1, antes de nombrar a la Diosa).
 * Locución literal del encargo. Termina EXACTAMENTE en «… será…».
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "apertura" | "pregoneros" | "infantil" | "momo" | "volaores" | "diosa" | "suspense";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "apertura", nombre: "1. Apertura", inicio: 0, fin: 4, frases: ["¡La Línea ya conoce a los protagonistas de su Carnaval de 2027!"] },
  { id: "pregoneros", nombre: "2. Pregoneros", inicio: 4, fin: 11, frases: ["Un matrimonio unido por el Carnaval.", "Los comparsistas Juan Antonio Vázquez y Susana Sevilla serán los encargados de pregonar nuestra fiesta."] },
  { id: "infantil", nombre: "3. Pregonera infantil", inicio: 11, fin: 18, frases: ["La cantera tendrá la voz de Daniela Ruiz Díaz, componente de Las Volaoras, la chiriparsa infantil que este año llegará al Gran Teatro Falla."] },
  { id: "momo", nombre: "4. Dios Momo", inicio: 18, fin: 23, frases: ["Mario Morales Lebrón, con una amplia trayectoria entre comparsas y chirigotas, será nuestro Dios Momo."] },
  {
    id: "volaores",
    nombre: "5. Voláores de Plata",
    inicio: 23,
    fin: 35,
    frases: [
      "Los Voláores de Plata serán para Miguel Ángel Bautista Crespo, el Bau, como carnavalero en activo;",
      "Miguel Ángel Valdivia Brito, como carnavalero en descanso;",
      "y Los Faeles, la primera agrupación linense en cantar en el Falla.",
    ],
  },
  { id: "diosa", nombre: "6. Recuperación de la Diosa", inicio: 35, fin: 41, frases: ["Y coincidiendo con el cuarenta aniversario de la elección de Silvia Baker, La Línea recupera su propia Diosa del Carnaval."] },
  { id: "suspense", nombre: "7. Suspense", inicio: 41, fin: 45, frases: ["Y nuestra Diosa del Carnaval de la Concha Fina 2027 será…"] },
];

export const PRONUNCIACION: Record<string, string> = { "2027": "dos mil veintisiete", "Voláores": "Voláores", "Baker": "Béiker" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { pregoneros: 0.15, volaores: 0.12, suspense: 0.55 };

/** Voz joven y enérgica («Gabriel Blanco», ElevenLabs, español peninsular), a velocidad natural. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.18, stability: 0.35, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true };
export const TEMPO = 1;
