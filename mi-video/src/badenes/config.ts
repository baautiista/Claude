/**
 * «Los badenes de La Línea: quién responde por los errores y por qué son necesarios».
 * Locución condensada y aprobada por InfoLinense (no modificar sin autorización). Voz joven, española, periodística.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "intro" | "contrato" | "clausula37" | "coste" | "control" | "recepcion" | "pero" | "velocidad" | "accidente" | "sirven" | "reflexion" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "intro",
    nombre: "1. Introducción",
    inicio: 0,
    fin: 10,
    frases: ["El badén de la avenida Cartagena tiene que rectificarse por un error de cálculo.", "Pero ¿quién responde por este error?", "¿Y cómo se protege el dinero público?"],
  },
  { id: "contrato", nombre: "2. El contrato", inicio: 10, fin: 18, frases: ["Forma parte de un proyecto de calmado del tráfico adjudicado a una empresa privada.", "Y su contrato le impone obligaciones."] },
  { id: "clausula37", nombre: "3. La responsabilidad de la empresa", inicio: 18, fin: 26, frases: ["Según la cláusula 37 del pliego, la empresa responde por los defectos constructivos durante la obra y hasta que acabe la garantía."] },
  {
    id: "coste",
    nombre: "4. ¿Quién asume el coste?",
    inicio: 26,
    fin: 38,
    frases: [
      "Y la cláusula 39 dice que el contrato se ejecuta a riesgo y ventura del contratista.",
      "Es decir: el Ayuntamiento no pagará ni un euro por los errores imputables a la empresa.",
      "Los corrige la adjudicataria, a su costa.",
    ],
  },
  { id: "control", nombre: "5. ¿Quién controla las obras?", inicio: 38, fin: 45, frases: ["Y la obra está supervisada: la dirección facultativa inspecciona los trabajos y comprueba que se cumple el proyecto."] },
  {
    id: "recepcion",
    nombre: "6. La recepción de las obras",
    inicio: 45,
    fin: 58,
    frases: ["Antes de recibir la obra, la Administración debe comprobarla.", "Si hay deficiencias, deben corregirse.", "Y gracias a esa supervisión, el error se ha detectado y se va a corregir."],
  },
  { id: "pero", nombre: "7. El cambio de enfoque", inicio: 58, fin: 64, frases: ["Pero hay otra pregunta:", "¿por qué necesita La Línea tantos badenes?"] },
  {
    id: "velocidad",
    nombre: "8. El problema de la velocidad",
    inicio: 64,
    fin: 74,
    frases: ["En algunas calles de La Línea se circula muy por encima del límite.", "Los accidentes, las conductas de riesgo y las quejas vecinales han llevado a instalar reductores."],
  },
  {
    id: "accidente",
    nombre: "9. Un accidente que invita a reflexionar",
    inicio: 74,
    fin: 88,
    frases: [
      "El cinco de diciembre, un coche se salió de la vía y acabó contra un parque infantil del paseo marítimo de Poniente.",
      "No hubo heridos.",
      "Y aunque las causas no están confirmadas, nos recuerda lo vulnerables que somos.",
    ],
  },
  { id: "sirven", nombre: "10. ¿Para qué sirven los badenes?", inicio: 88, fin: 96, frases: ["Los badenes no están para molestar.", "Sirven para reducir la velocidad, prevenir atropellos y proteger a los más vulnerables."] },
  {
    id: "reflexion",
    nombre: "11. La reflexión final",
    inicio: 96,
    fin: 106,
    frases: ["Tenemos derecho a exigir obras bien planificadas, bien ejecutadas y bien supervisadas.", "Y la obligación de respetar los límites.", "La seguridad vial es una responsabilidad compartida."],
  },
  { id: "cierre", nombre: "12. Cierre emocional", inicio: 106, fin: 112, frases: ["Porque perder unos segundos al volante siempre será preferible a perder una vida."] },
];

export const PRONUNCIACION: Record<string, string> = { "37": "treinta y siete", "39": "treinta y nueve" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { intro: 0.3, contrato: 0.25, coste: 0.3, recepcion: 0.3, pero: 0.4, velocidad: 0.3, accidente: 0.5, sirven: 0.3, reflexion: 0.35 };

/** Voz joven de periodismo digital («Gabriel Blanco», ElevenLabs, español peninsular), a velocidad natural. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.0, stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true };
export const TEMPO = 1;
