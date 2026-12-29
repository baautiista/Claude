/**
 * «El nuevo aparcamiento de La Línea». Reportaje explicativo, máximo 150 s.
 * Locución definitiva del encargo (literal). Datos: Anexo IV de la Zona ORA (19/09/2025) y datos aportados por la redacción.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "gancho" | "plazas" | "gratis" | "sectores" | "estadio" | "grua" | "canon" | "millones" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "gancho",
    nombre: "1. Gancho",
    inicio: 0,
    fin: 12,
    frases: [
      "¿Que ahora vamos a tener que pagar por ir a casa de nuestra madre?",
      "¿Que van a multiplicar por cuatro los aparcamientos de pago?",
      "¿Y que los linenses vamos a pagar cinco millones de euros?",
      "Vamos por partes.",
    ],
  },
  {
    id: "plazas",
    nombre: "2. Regular no es cobrar",
    inicio: 12,
    fin: 30,
    frases: [
      "Es cierto que pasaremos de unas mil quinientas plazas reguladas a casi seis mil.",
      "Pero regular una plaza y cobrarte por utilizarla son dos cosas diferentes.",
      "Porque cuatro mil quinientas veintitrés serán verdes.",
      "Es decir, tres de cada cuatro.",
    ],
  },
  {
    id: "gratis",
    nombre: "3. Gratis para los linenses",
    inicio: 30,
    fin: 44,
    frases: [
      "Y si tu coche tributa en La Línea, podrás aparcar gratuitamente y sin límite de tiempo en la zona verde general, independientemente de dónde vivas.",
      "Recordemos que nuestra ciudad recibe diariamente hasta tres mil vehículos de fuera, según el Ayuntamiento.",
    ],
  },
  {
    id: "sectores",
    nombre: "4. Zonas sectorizadas",
    inicio: 44,
    fin: 62,
    frases: [
      "¿Y por qué existen zonas sectorizadas?",
      "Porque en determinados viales de Julián Besteiro, Bellavista y San Felipe, la concentración de vecinos y la cercanía a Gibraltar y al centro comercial dificultan el aparcamiento.",
      "Parte de estas calles ya eran de zona azul.",
      "Ahora sus vecinos podrán aparcar gratuitamente, aunque los demás usuarios deberán pagar en horario regulado.",
    ],
  },
  {
    id: "estadio",
    nombre: "5. Aparcamiento del estadio",
    inicio: 62,
    fin: 78,
    frases: [
      "También se ha hablado mucho de la gestión privada del aparcamiento del estadio.",
      "Pero ¿sabes cuánto costará aparcar?",
      "Media hora gratis, seis horas un euro y veinticuatro horas dos euros y medio.",
      "Hasta un sesenta y nueve por ciento más barato.",
    ],
  },
  {
    id: "grua",
    nombre: "6. La grúa",
    inicio: 78,
    fin: 98,
    frases: [
      "¿Y la grúa?",
      "Retirar un turismo costará ciento cuarenta euros, y el cepo, sesenta.",
      "En dos mil diez ya teníamos la grúa más cara de la comarca.",
      "Y a principios de dos mil quince, antes de su rebaja, costaba ciento veinticinco euros.",
      "Actualizados con la inflación, hoy serían ciento sesenta y siete.",
    ],
  },
  {
    id: "canon",
    nombre: "7. Hemeroteca del canon",
    inicio: 98,
    fin: 123,
    frases: [
      "Y vamos con los famosos cinco millones.",
      "¿Sabías que en dos mil quince también se adjudicó este servicio a una empresa privada durante diez años?",
      "Sí, diez años.",
      "Y entonces se presumía de haber conseguido casi triplicar el canon municipal, pasando de ochenta mil a doscientos treinta y cinco mil euros anuales.",
      "Curiosamente, lo que entonces se celebraba, hoy se cuestiona.",
    ],
  },
  {
    id: "millones",
    nombre: "8. ¿Quién paga los 5 millones?",
    inicio: 123,
    fin: 142,
    frases: [
      "Ahora la concesionaria tendrá que abonar al Ayuntamiento más de medio millón de euros cada año por el conjunto de los servicios.",
      "En total, cinco millones de euros de ingresos para nuestra ciudad durante los próximos diez años.",
    ],
  },
  { id: "cierre", nombre: "9. Pregunta final", inicio: 142, fin: 150, frases: ["Y tú, ¿crees que los linenses debemos tener prioridad para aparcar en nuestra propia ciudad?"] },
];

export const PRONUNCIACION: Record<string, string> = {};

/** Pausas breves antes de los datos y entre bloques. */
export const PAUSAS_ENTRE_FRASES: Record<string, number> = { gancho: 0.3, plazas: 0.3, sectores: 0.25, estadio: 0.3, grua: 0.3, canon: 0.3, millones: 0.35 };

/** Voz joven masculina con acento andaluz suave («Ismael», andaluz de Málaga, ElevenLabs), cercana y natural. */
export const VOZ_ID = "LFPjn8ZBg3VjrjHxRH89";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.0, stability: 0.42, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true };
export const TEMPO = 1;
