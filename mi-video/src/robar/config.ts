/**
 * «Todo lo que a La Línea se le olvidó robar» — vídeo ilustrado y animado (SVG + Remotion).
 * Locución literal del encargo, voz habitual de InfoLinense.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId =
  | "gancho"
  | "tren"
  | "autovia"
  | "suelo"
  | "fondeaderos"
  | "frontera"
  | "verja"
  | "oportunidades"
  | "eventos"
  | "estigma"
  | "privilegiados"
  | "nadie"
  | "verdadera"
  | "sonrisa";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "gancho",
    nombre: "1. El gancho",
    inicio: 0,
    fin: 10,
    frases: ["Bienvenidos a La Línea de la Concepción:", "el pueblo que, según dicen algunos, «roba» a todo Cádiz…", "pero al que se le ha olvidado robar...:"],
  },
  { id: "tren", nombre: "2. El tren que nunca llega", inicio: 10, fin: 16, frases: ["Unas vías para que llegue el tren,"] },
  { id: "autovia", nombre: "3. La autovía", inicio: 16, fin: 23, frases: ["Una autovía directa y un poquito de suelo para crecer."] },
  {
    id: "suelo",
    nombre: "4. 19 km²",
    inicio: 23,
    fin: 32,
    frases: ["Porque tenemos apenas 19 kilómetros cuadrados entre el mar y una frontera,", "otros tienen diez veces más terreno para levantar hoteles y llenar sus arcas."],
  },
  {
    id: "fondeaderos",
    nombre: "5. Los barcos frente a nuestras playas",
    inicio: 32,
    fin: 44,
    frases: [
      "También se nos olvidó robar los beneficios de los fondeaderos que nos plantan frente a nuestras playas:",
      "los grandes mercantes aparcan delante de nuestra costa, pero el dinero y las tasas se van a otro puerto.",
    ],
  },
  {
    id: "frontera",
    nombre: "6. Los trabajadores transfronterizos",
    inicio: 44,
    fin: 56,
    frases: [
      "Igual que se nos olvidaron los impuestos de los miles de vecinos que cruzan cada día a trabajar a Gibraltar:",
      "sus cotizaciones se quedan al otro lado, pero la limpieza, las farolas y el asfalto los pagamos desde La Línea.",
    ],
  },
  {
    id: "verja",
    nombre: "7. El cierre de la Verja",
    inicio: 56,
    fin: 68,
    frases: ["Se nos olvidó robar las fábricas cuando el Estado repartió el polo industrial después de cerrarnos la Verja", "y dejar sin sustento a miles de familias."],
  },
  {
    id: "oportunidades",
    nombre: "8. Las oportunidades que no llegaron",
    inicio: 68,
    fin: 80,
    frases: ["Se nos olvidó robar planes de empleo durante décadas, un campus universitario propio", "y hasta una estrategia de verdad para que hoy no solo caiga la Verja, sino que por fin lleguen inversiones."],
  },
  {
    id: "eventos",
    nombre: "9. Los grandes eventos",
    inicio: 80,
    fin: 90,
    frases: ["Se nos olvidó robar esos grandes torneos y eventos que durante décadas ni imaginábamos que pudieran celebrarse en nuestra ciudad", "porque siempre acababan en Rota, en Cádiz… o en Chiclana."],
  },
  {
    id: "estigma",
    nombre: "10. El estigma",
    inicio: 90,
    fin: 100,
    frases: ["Ah, y también se nos olvidó robarles de la cabeza ese estereotipo sobre los linenses", "con el que todavía nos juzgan, a veces, hasta nuestros propios vecinos de la provincia."],
  },
  { id: "privilegiados", nombre: "11. ¿Privilegiados?", inicio: 100, fin: 108, frases: ["Nos llaman privilegiados quienes manejan casi el doble de presupuesto y tres veces menos deuda por habitante."] },
  { id: "nadie", nombre: "12. Aquí nadie ha robado nada", inicio: 108, fin: 113, frases: ["Aquí nadie ha robado nada."] },
  { id: "verdadera", nombre: "13. La verdadera Línea", inicio: 113, fin: 125, frases: ["Pero si quieres descubrir lo que somos de verdad, te invitamos a que vengas a conocernos…"] },
  { id: "sonrisa", nombre: "14. El desenlace", inicio: 125, fin: 135, frases: ["Porque te aseguramos que, como mínimo, te robamos una sonrisa."] },
];

export const PRONUNCIACION: Record<string, string> = { "19": "diecinueve" };

/** Pausas tras las frases importantes (en el audio antes de acelerar). */
export const PAUSAS_ENTRE_FRASES: Record<string, number> = {
  gancho: 0.45,
  suelo: 0.35,
  fondeaderos: 0.35,
  frontera: 0.35,
  verja: 0.8,
  oportunidades: 0.35,
  eventos: 0.4,
  estigma: 0.4,
};

/** Duración mínima de escena (en el audio antes de acelerar: se divide por TEMPO). */
export const DURACION_MINIMA_ESCENA: Record<string, number> = {
  gancho: 10,
  tren: 5.5,
  autovia: 6.5,
  suelo: 8,
  verja: 11,
  oportunidades: 8,
  privilegiados: 7,
  nadie: 4.8,
  verdadera: 9.5,
  sonrisa: 8.5,
};

/** Voz habitual con el modelo expresivo: cada escena con su intención. */
export const MODELO_VOZ = "eleven_v3";
export const ETIQUETAS_VOZ: Record<string, string> = {
  gancho: "[sarcastic]",
  tren: "[ironic]",
  autovia: "[ironic]",
  suelo: "[critical]",
  fondeaderos: "[indignant]",
  frontera: "[explaining, firmly]",
  verja: "[serious, solemn]",
  oportunidades: "[reflective]",
  eventos: "[ironic]",
  estigma: "[firmly]",
  privilegiados: "[sarcastic]",
  nadie: "[serious, slowly]",
  verdadera: "[warmly]",
  sonrisa: "[warmly, smiling]",
};
export const AJUSTES_VOZ = { stability: 0.5 };
/** Más ritmo sin cambiar el tono de la voz. */
export const TEMPO = 1.27;
