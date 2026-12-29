/**
 * Textos, cifras y recursos editables del vídeo (panel de props de Remotion Studio).
 * Cifras: Anexo IV Zona ORA (19/09/2025) y datos aportados por la redacción de InfoLinense.
 */
import { z } from "zod";

export const esquemaDatos = z.object({
  subtitulos: z.boolean(),
  locucion: z.string().describe("Ruta en public/ o URL de la locución MP3"),
  musica: z.string(),
  volumenMusica: z.number().min(0).max(1),
  fotoEstadio: z.string().describe("Ruta en public/ de la foto aérea del estadio"),
  titular: z.string(),
  preguntas: z.array(z.string()),
  plazas: z.object({
    antes: z.number(),
    total: z.number(),
    verdesBarrios: z.number(),
    verdesPlaya: z.number(),
    verdesZbe: z.number(),
    azulCiudad: z.number(),
    azulFrontera: z.number(),
    disuasorio: z.number(),
  }),
  vehiculosFuera: z.number(),
  estadio: z.object({ invierno: z.number(), verano: z.number(), media: z.string(), seis: z.number(), doce: z.number(), veinticuatro: z.number() }),
  grua: z.object({ actual: z.number(), cepo: z.number(), cepoAntes: z.number(), antes2015: z.number(), tras2015: z.number(), revisada2024: z.number(), ipc: z.number() }),
  canon: z.object({ antes2015: z.number(), en2015: z.number(), nuevo: z.number(), anos: z.number(), multasAntes: z.number(), multasDespues: z.number() }),
  concesionaria: z.string(),
  pregunta: z.string(),
});

export type Datos = z.infer<typeof esquemaDatos>;

export const DATOS_POR_DEFECTO: Datos = {
  subtitulos: true,
  locucion: "aparcamiento/locucion.mp3",
  musica: "aparcamiento/musica.mp3",
  volumenMusica: 0.16,
  fotoEstadio: "aparcamiento/estadio.jpg",
  titular: "¿Pagar por aparcar cuando voy a ver a mi madre?",
  preguntas: ["¿Pagar por visitar a la familia?", "¿Cuatro veces más aparcamientos de pago?", "¿5 millones de euros?"],
  plazas: { antes: 1500, total: 5993, verdesBarrios: 4192, verdesPlaya: 201, verdesZbe: 130, azulCiudad: 944, azulFrontera: 526, disuasorio: 587 },
  vehiculosFuera: 3000,
  estadio: { invierno: 7, verano: 8, media: "Gratis", seis: 1, doce: 2, veinticuatro: 2.5 },
  grua: { actual: 140.23, cepo: 60, cepoAntes: 27.1, antes2015: 125.15, tras2015: 72.6, revisada2024: 86.47, ipc: 167.5 },
  canon: { antes2015: 80000, en2015: 235000, nuevo: 500003, anos: 10, multasAntes: 75, multasDespues: 95 },
  concesionaria: "Dornier",
  pregunta: "¿Debemos los linenses tener prioridad para aparcar en nuestra ciudad?",
};
