/**
 * Amigo Invisible Linense — vídeo explicativo (45–60 s). Interfaz ficticia, solo con lo que dice el guion.
 * Dirección: infolinense.com/amigoinvisible
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "gancho" | "espacio" | "opciones" | "sorpresa" | "dibujo" | "foto" | "gratis" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  { id: "gancho", nombre: "1. Un regalo que no se compra", inicio: 0, fin: 5, frases: ["Esta Navidad, en La Línea, el regalo no se compra.", "Se prepara."] },
  { id: "espacio", nombre: "2. Mi espacio", inicio: 5, fin: 10, frases: ["Entra en «Mi espacio» y pulsa «Preparar mi regalo»."] },
  {
    id: "opciones",
    nombre: "3. Las opciones",
    inicio: 10,
    fin: 19,
    frases: ["Puedes escribir una carta, enviar una postal de La Línea, dedicar una canción, compartir una foto, regalar un poema…", "o preparar una sorpresa creativa."],
  },
  {
    id: "sorpresa",
    nombre: "4. La sorpresa creativa",
    inicio: 19,
    fin: 31,
    frases: ["Por ejemplo, una receta con su historia, una lista personal de cinco ideas, una recomendación…", "o una adivinanza: la respuesta se descubre al tocar un botón."],
  },
  { id: "dibujo", nombre: "5. Dibujar o subir una imagen", inicio: 31, fin: 36, frases: ["También puedes dibujar, o subir una imagen."] },
  {
    id: "foto",
    nombre: "6. La foto, en privado",
    inicio: 36,
    fin: 45,
    frases: ["Tu foto se guarda en privado y se revisa antes de entregarse.", "Si la revisión automática no está disponible, queda pendiente de revisión por InfoLinense."],
  },
  { id: "gratis", nombre: "7. Es gratis", inicio: 45, fin: 50, frases: ["Participar y regalar es gratis.", "No hay que comprar ni enviar nada."] },
  { id: "cierre", nombre: "8. Cierre", inicio: 50, fin: 58, frases: ["Esta Navidad, La Línea se regala.", "Elige una idea y prepara algo hecho para esa persona."] },
];

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { gancho: 0.35, opciones: 0.25, sorpresa: 0.3, foto: 0.35, gratis: 0.3, cierre: 0.45 };

export const MODELO_VOZ = "eleven_v3";
export const ETIQUETAS_VOZ: Record<string, string> = {
  gancho: "[warm, friendly, smiling]",
  espacio: "[warm, clear]",
  opciones: "[warm, cheerful]",
  sorpresa: "[playful, warm]",
  dibujo: "[warm]",
  foto: "[reassuring, calm]",
  gratis: "[warm, clear]",
  cierre: "[warm, heartfelt]",
};
export const AJUSTES_VOZ = { stability: 0.5 };
export const TEMPO = 1;
