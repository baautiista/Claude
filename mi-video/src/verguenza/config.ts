/**
 * «Quizás el problema no sea Gibraltar» — opinión ilustrada y animada (InfoLinense · Opinión).
 * Guion literal de locución. Cifra corregida por la redacción: 11.000 trabajadores españoles.
 * Las escenas siguen el guion visual (7 bloques); los tiempos salen de la locución sin acelerar.
 */
import type { EscenaGuion } from "../marca/guion";

export type EscenaId = "dos" | "ruido" | "emigrar" | "palabras" | "lejos" | "madrid" | "final";

export const ESCENAS: readonly EscenaGuion<EscenaId>[] = [
  {
    id: "dos",
    nombre: "1. Dos realidades",
    inicio: 0,
    fin: 10,
    frases: ["Mientras en Madrid los grandes partidos se tiran los trastos a la cabeza por Gibraltar, aquí, en el Campo de Gibraltar, cada mañana ocurre lo mismo.", "Once mil españoles cruzan una frontera para ganarse el pan."],
  },
  {
    id: "ruido",
    nombre: "2. El ruido político",
    inicio: 10,
    fin: 22,
    frases: ["Se habla de soberanía, de banderas, de quién cede más y quién cede menos.", "Se reparten las culpas en los platós y en el Congreso.", "Pero... ¿alguien se ha parado a hacer la pregunta incómoda?"],
  },
  {
    id: "emigrar",
    nombre: "3. Emigrar cada mañana",
    inicio: 22,
    fin: 38,
    frases: [
      "Quizás... y solo quizás... el verdadero problema no sea el tratado.",
      "Quizás lo verdaderamente vergonzoso sea que once mil españoles tengan que cruzar cada día a otro territorio para encontrar las oportunidades laborales que faltan en su propia tierra.",
      "Españoles nacidos en España. Muy españoles.",
      "Pero que tienen que «emigrar» cada mañana para trabajar.",
    ],
  },
  {
    id: "palabras",
    nombre: "4. Las grandes palabras",
    inicio: 38,
    fin: 52,
    frases: ["Unos se llenan la boca hablando de nación. Otros, de justicia social.", "Y mientras tanto, aquí seguimos."],
  },
  {
    id: "lejos",
    nombre: "5. Lejos de los despachos",
    inicio: 52,
    fin: 60,
    frases: ["Quizás el problema sea que estamos demasiado lejos de los despachos donde se reparten los votos, las inversiones y los presupuestos."],
  },
  {
    id: "madrid",
    nombre: "6. ¿Y si la Verja estuviera en Madrid?",
    inicio: 60,
    fin: 70,
    frases: ["¿Qué pasaría si esta verja estuviera en plena Gran Vía de Madrid?", "¿O en el Paseo de Gracia de Barcelona?", "¿Alguien cree que se normalizaría que once mil ciudadanos tuvieran que cruzar una frontera cada mañana para trabajar?"],
  },
  {
    id: "final",
    nombre: "7. La pregunta final",
    inicio: 70,
    fin: 85,
    frases: [
      "El paro sigue siendo una lacra histórica en nuestra comarca.",
      "Y mientras ellos discuten, somos nosotros quienes seguimos cruzando la verja.",
      "Así que, antes de seguir peleando por el acuerdo, pregunto...",
      "¿No les da vergüenza que sigamos dependiendo de cruzar una frontera para poder vivir?",
      "Quizás el problema no sea Gibraltar.",
    ],
  },
];

/** Silencios entre frases (s): respiración y pausas dramáticas antes de las preguntas. */
export const PAUSAS_ENTRE_FRASES: Record<string, number> = { dos: 0.45, ruido: 0.6, emigrar: 0.55, palabras: 0.6, madrid: 0.75, final: 1.0 };

export const MODELO_VOZ = "eleven_v3";
export const ETIQUETAS_VOZ: Record<string, string> = {
  dos: "[direct, restrained indignation]",
  ruido: "[slightly ironic, quick]",
  emigrar: "[reflective, slower]",
  palabras: "[ironic]",
  lejos: "[firm, growing indignation]",
  madrid: "[questioning, deliberate]",
  final: "[emotional, human, slowing down]",
};
export const AJUSTES_VOZ = { stability: 0.5 };
export const TEMPO = 1;
