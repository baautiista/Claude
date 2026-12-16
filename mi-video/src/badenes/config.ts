/**
 * «Los badenes de La Línea: quién responde por los errores y por qué son necesarios».
 * Locución literal del encargo (no modificar sin autorización). Voz joven, española, periodística.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "intro" | "contrato" | "clausula37" | "coste" | "control" | "recepcion" | "pero" | "velocidad" | "accidente" | "sirven" | "reflexion" | "cierre";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "intro",
    nombre: "1. Introducción",
    inicio: 0,
    fin: 10,
    frases: [
      "El badén de la avenida Cartagena de La Línea tiene que ser rectificado tras detectarse un error en los cálculos.",
      "Pero ¿quién responde por estos errores?",
      "¿Y qué mecanismos existen para proteger el dinero público?",
    ],
  },
  { id: "contrato", nombre: "2. El contrato", inicio: 10, fin: 18, frases: ["La actuación forma parte de un proyecto de calmado del tráfico adjudicado por algo más de 144.000 euros a una empresa privada.", "Y su contrato establece una serie de obligaciones."] },
  { id: "clausula37", nombre: "3. La responsabilidad de la empresa", inicio: 18, fin: 26, frases: ["La cláusula 37 del pliego establece que la empresa adjudicataria es responsable de los defectos constructivos durante la ejecución de la obra y hasta que finalice el periodo de garantía."] },
  {
    id: "coste",
    nombre: "4. ¿Quién asume el coste?",
    inicio: 26,
    fin: 38,
    frases: [
      "Además, la cláusula 39 establece que el contrato se ejecuta a riesgo y ventura del contratista.",
      "El Ayuntamiento no tiene que asumir el coste de los errores de ejecución imputables a la empresa.",
      "Es la adjudicataria quien debe hacerse cargo de corregirlos.",
    ],
  },
  { id: "control", nombre: "5. ¿Quién controla las obras?", inicio: 38, fin: 45, frases: ["La supervisión técnica corresponde a la dirección facultativa, encargada de inspeccionar los trabajos y comprobar que la empresa cumple las condiciones del proyecto."] },
  {
    id: "recepcion",
    nombre: "6. La recepción de las obras",
    inicio: 45,
    fin: 58,
    frases: [
      "Antes de aceptar formalmente una obra, la Administración debe comprobar que cumple las condiciones establecidas.",
      "Si existen deficiencias que impiden su recepción, deben corregirse.",
      "Detectar un error y exigir su rectificación también forma parte de los mecanismos de control.",
    ],
  },
  { id: "pero", nombre: "7. El cambio de enfoque", inicio: 58, fin: 64, frases: ["Pero, más allá de cómo se construyen, existe otra pregunta que debemos hacernos:", "¿por qué es necesario instalar tantos badenes en nuestra ciudad?"] },
  {
    id: "velocidad",
    nombre: "8. El problema de la velocidad",
    inicio: 64,
    fin: 74,
    frases: [
      "En determinadas calles de La Línea hay conductores que circulan muy por encima de la velocidad permitida.",
      "Los accidentes, las conductas de riesgo y las continuas quejas vecinales han motivado la instalación de nuevos reductores de velocidad.",
    ],
  },
  {
    id: "accidente",
    nombre: "9. Un accidente que invita a reflexionar",
    inicio: 74,
    fin: 88,
    frases: [
      "El pasado cinco de diciembre, un vehículo se salió de la carretera y terminó impactando contra un parque infantil del paseo marítimo de Poniente.",
      "Afortunadamente, no hubo heridos.",
      "Aunque no se han confirmado las causas del accidente, este suceso nos recuerda lo vulnerables que somos frente al tráfico.",
    ],
  },
  {
    id: "sirven",
    nombre: "10. ¿Para qué sirven los badenes?",
    inicio: 88,
    fin: 96,
    frases: ["Los badenes no se instalan para molestar a los conductores.", "Su finalidad es reducir la velocidad, prevenir atropellos y proteger a quienes utilizan nuestras calles, especialmente a los más vulnerables."],
  },
  {
    id: "reflexion",
    nombre: "11. La reflexión final",
    inicio: 96,
    fin: 106,
    frases: [
      "Tenemos derecho a exigir que las obras públicas estén bien planificadas, bien ejecutadas y correctamente supervisadas.",
      "Pero también tenemos la responsabilidad de respetar los límites de velocidad.",
      "La seguridad vial es una responsabilidad compartida.",
    ],
  },
  { id: "cierre", nombre: "12. Cierre emocional", inicio: 106, fin: 112, frases: ["Porque perder unos segundos al volante siempre será preferible a perder una vida."] },
];

export const PRONUNCIACION: Record<string, string> = { "144.000": "ciento cuarenta y cuatro mil", "37": "treinta y siete", "39": "treinta y nueve" };

export const PAUSAS_ENTRE_FRASES: Record<string, number> = { intro: 0.3, contrato: 0.25, coste: 0.3, recepcion: 0.3, pero: 0.4, velocidad: 0.3, accidente: 0.5, sirven: 0.3, reflexion: 0.35 };

/** Voz joven de periodismo digital («Gabriel Blanco», ElevenLabs, español peninsular), a velocidad natural. */
export const VOZ_ID = "RwzBDEn5f6FIgpAjH9YN";
export const MODELO_VOZ = "eleven_multilingual_v2";
export const AJUSTES_VOZ = { speed: 1.0, stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true };
export const TEMPO = 1;
