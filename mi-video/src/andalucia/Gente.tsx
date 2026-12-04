/**
 * Gente de los setenta: figura paramétrica (pantalón de campana, chaquetas, melenas, bigotes)
 * y multitudes por filas con banderas y pancartas.
 */
import { useCurrentFrame } from "remotion";
import { Bandera } from "./Bandera";
import { F, P, rnd } from "./estilo";

export type Pelo = "corto" | "largo" | "afro" | "melena" | "rizo" | "canoso" | "moño";
export type Ropa = { readonly camisa: string; readonly pantalon: string; readonly chaqueta?: string; readonly falda?: boolean };

export type PropsPersona = {
  readonly x: number;
  readonly y: number;
  /** Altura en px. */
  readonly alto: number;
  readonly ropa: Ropa;
  readonly pelo?: Pelo;
  readonly colorPelo?: string;
  readonly piel?: string;
  readonly bigote?: boolean;
  readonly gafas?: boolean;
  /** Fase de paso (0 = quieto). */
  readonly paso?: number;
  readonly andando?: boolean;
  /** Brazo derecho en alto (0–1). */
  readonly brazo?: number;
  /** Brazo izquierdo en alto (0–1). */
  readonly brazoIzq?: number;
  /** Mira a la izquierda. */
  readonly espejo?: boolean;
  readonly espalda?: boolean;
  readonly contorno?: number;
};

const PIELES = ["#C98E66", "#B97D57", "#D7A27C", "#A86D4A", "#E0B48F"];
const PELOS = ["#2A1D15", "#3B2A1E", "#14110E", "#5A3B23", "#7A5A3A", "#9A958C"];
const CAMISAS = ["#E9E1CC", "#B9573C", "#D8A43C", "#6F8C9A", "#7D5A3C", "#3E5F4A", "#C98262", "#E2D3A8", "#8B3E2F", "#4C5D7A"];
const PANTALONES = ["#3B4A63", "#5B4632", "#2F2C28", "#6B5A3E", "#46556B", "#7B6A4C"];
const CHAQUETAS = ["#6B4A2E", "#3F3A33", "#8A6A42", "#55624A", "#2E3442", undefined, undefined, undefined];
const TIPOS: Pelo[] = ["corto", "largo", "afro", "melena", "rizo", "corto", "canoso", "moño"];

/** Ropa y aspecto aleatorio (determinista) para figuras de multitud. */
export const aspecto = (s: string): Omit<PropsPersona, "x" | "y" | "alto"> => {
  const pick = <T,>(arr: readonly T[], k: string) => arr[Math.floor(rnd(s + k) * arr.length)];
  const pelo = pick(TIPOS, "p");
  const falda = (pelo === "melena" || pelo === "moño") && rnd(s + "f") > 0.45;
  return {
    ropa: { camisa: pick(CAMISAS, "c"), pantalon: falda ? pick(CAMISAS, "fz") : pick(PANTALONES, "pt"), chaqueta: pick(CHAQUETAS, "ch"), falda },
    pelo,
    colorPelo: pelo === "canoso" ? "#A8A398" : pick(PELOS, "cp"),
    piel: pick(PIELES, "pi"),
    bigote: pelo !== "melena" && pelo !== "moño" && rnd(s + "b") > 0.6,
    gafas: rnd(s + "g") > 0.82,
  };
};

export const Persona: React.FC<PropsPersona> = ({
  x,
  y,
  alto,
  ropa,
  pelo = "corto",
  colorPelo = "#2A1D15",
  piel = P.piel,
  bigote = false,
  gafas = false,
  paso = 0,
  andando = false,
  brazo = 0,
  brazoIzq = 0,
  espejo = false,
  espalda = false,
  contorno = 1,
}) => {
  const s = alto / 100;
  const sw = 1.6 * contorno;
  const balanceo = andando ? Math.sin(paso) : 0;
  const pierna = balanceo * 9;
  const rebote = andando ? Math.abs(Math.cos(paso)) * 1.2 : 0;
  const brazoD = { x: 11 + brazo * 1, y: -77 - brazo * 26 };
  const manoD = brazo > 0.05 ? { x: 13 - brazo * 2, y: -48 - brazo * 56 } : { x: 13 - balanceo * 5, y: -47 };
  const manoI = brazoIzq > 0.05 ? { x: -13 + brazoIzq * 2, y: -48 - brazoIzq * 56 } : { x: -13 + balanceo * 5, y: -47 };
  const chaq = ropa.chaqueta;
  const C = { stroke: P.carbon, strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g transform={`translate(${x} ${y - rebote * s}) scale(${espejo ? -s : s} ${s})`}>
      {/* sombra */}
      <ellipse cx={0} cy={0} rx={14} ry={2.6} fill={P.carbon} opacity={0.25} />
      {/* piernas (campana) o falda */}
      {ropa.falda ? (
        <g>
          <path d={`M -4 -14 L -4 -2 M 4 -14 L 4 -2`} stroke={piel} strokeWidth={4} {...{ strokeLinecap: "round" }} />
          <path d="M -5 -1 h -4 M 5 -1 h 4" stroke={P.carbon} strokeWidth={3} strokeLinecap="round" />
          <path d="M -10 -47 L 10 -47 L 14 -14 L -14 -14 Z" fill={ropa.pantalon} {...C} />
        </g>
      ) : (
        <g>
          <path d={`M -9 -47 L -1 -47 L ${-2 + pierna * 0.5} -2 L ${-12 + pierna} -1 Z`} fill={ropa.pantalon} {...C} />
          <path d={`M 1 -47 L 9 -47 L ${11 - pierna} -1 L ${1 - pierna * 0.5} -2 Z`} fill={ropa.pantalon} {...C} />
          <path d={`M ${-12 + pierna} -1 h 9 M ${1 - pierna * 0.5} -1 h 9`} stroke={P.carbon} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      )}
      {/* brazo izquierdo (detrás) */}
      <path d={`M -10 -76 Q ${brazoIzq > 0.05 ? -16 : -15} ${brazoIzq > 0.05 ? -80 - brazoIzq * 8 : -62} ${manoI.x} ${manoI.y}`} stroke={P.carbon} strokeWidth={6.5 + sw * 2} fill="none" strokeLinecap="round" />
      <path d={`M -10 -76 Q ${brazoIzq > 0.05 ? -16 : -15} ${brazoIzq > 0.05 ? -80 - brazoIzq * 8 : -62} ${manoI.x} ${manoI.y}`} stroke={chaq ?? ropa.camisa} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <circle cx={manoI.x} cy={manoI.y} r={2.8} fill={piel} stroke={P.carbon} strokeWidth={sw * 0.7} />
      {/* torso */}
      <path d="M -12 -79 C -13 -66 -11 -54 -10 -46 L 10 -46 C 11 -54 13 -66 12 -79 C 6 -82 -6 -82 -12 -79 Z" fill={ropa.camisa} {...C} />
      {chaq ? (
        <g>
          <path d="M -12 -79 C -13 -66 -11 -54 -10 -44 L -3 -44 L -2 -70 L -5 -80 Z" fill={chaq} {...C} />
          <path d="M 12 -79 C 13 -66 11 -54 10 -44 L 3 -44 L 2 -70 L 5 -80 Z" fill={chaq} {...C} />
        </g>
      ) : (
        <path d="M -4 -80 L 0 -73 L 4 -80" fill="none" stroke={P.carbon} strokeWidth={sw * 0.8} />
      )}
      <path d="M 2 -80 C 6 -70 7 -58 6 -46 L 10 -46 C 11 -54 13 -66 12 -79 Z" fill={P.carbon} opacity={0.18} />
      {/* cuello y cabeza */}
      <rect x={-2.6} y={-85} width={5.2} height={7} fill={piel} />
      <g transform="translate(0 -92)">
        {pelo === "afro" || pelo === "rizo" ? <circle cx={0} cy={-2} r={pelo === "afro" ? 11 : 9.5} fill={colorPelo} {...C} /> : null}
        {pelo === "melena" || pelo === "largo" ? <path d={`M -8.5 -4 C -10 4 -10 ${pelo === "melena" ? 12 : 9} -7 ${pelo === "melena" ? 14 : 10} L 7 ${pelo === "melena" ? 14 : 10} C 10 ${pelo === "melena" ? 12 : 9} 10 4 8.5 -4 Z`} fill={colorPelo} {...C} /> : null}
        <ellipse cx={0} cy={0} rx={7.2} ry={8.4} fill={piel} {...C} />
        {!espalda ? (
          <g>
            <path d="M 2 1 C 5 1 6 3 6 4" stroke={P.pielSombra} strokeWidth={1} fill="none" opacity={0.6} />
            <circle cx={-2.6} cy={-0.5} r={0.9} fill={P.carbon} />
            <circle cx={2.8} cy={-0.5} r={0.9} fill={P.carbon} />
            {gafas ? <path d="M -5.4 -0.5 a 2.4 2.4 0 1 0 4.8 0 a 2.4 2.4 0 1 0 -4.8 0 M 0.4 -0.5 a 2.4 2.4 0 1 0 4.8 0 a 2.4 2.4 0 1 0 -4.8 0 M -0.6 -0.5 h 1" stroke={P.carbon} strokeWidth={0.8} fill="none" /> : null}
            {bigote ? <path d="M -3.6 3.6 Q 0 2 3.6 3.6 Q 0 5.2 -3.6 3.6 Z" fill={colorPelo} /> : <path d="M -1.8 4.6 Q 0 5.6 1.8 4.6" stroke={P.carbon} strokeWidth={0.8} fill="none" />}
          </g>
        ) : null}
        {/* flequillo / casquete */}
        {pelo === "canoso" ? <path d="M -7.2 -1 C -7 -9 7 -9 7.2 -1 C 5 -5 -5 -5 -7.2 -1 Z" fill={colorPelo} /> : null}
        {pelo === "corto" || pelo === "largo" || pelo === "melena" ? <path d={`M -7.6 ${espalda ? 6 : -1} C -8.5 -11 8.5 -11 7.6 ${espalda ? 6 : -1} C 4 -6 -2 -5 -7.6 ${espalda ? 6 : -1} Z`} fill={colorPelo} /> : null}
        {pelo === "moño" ? (
          <g>
            <path d="M -7.6 -1 C -8.5 -11 8.5 -11 7.6 -1 C 4 -6 -4 -6 -7.6 -1 Z" fill={colorPelo} />
            <circle cx={0} cy={-9.5} r={4} fill={colorPelo} />
          </g>
        ) : null}
        {pelo === "afro" || pelo === "rizo" ? <path d="M -7 -3 C -6 -9 6 -9 7 -3 C 3 -6 -3 -6 -7 -3 Z" fill={colorPelo} /> : null}
      </g>
      {/* brazo derecho (delante) */}
      <path d={`M 10 -76 Q ${brazo > 0.05 ? 16 : 15} ${brazo > 0.05 ? -80 - brazo * 8 : -62} ${manoD.x} ${manoD.y}`} stroke={P.carbon} strokeWidth={6.5 + sw * 2} fill="none" strokeLinecap="round" />
      <path d={`M 10 -76 Q ${brazo > 0.05 ? 16 : 15} ${brazo > 0.05 ? -80 - brazo * 8 : -62} ${manoD.x} ${manoD.y}`} stroke={chaq ?? ropa.camisa} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <circle cx={manoD.x} cy={manoD.y} r={2.8} fill={piel} stroke={P.carbon} strokeWidth={sw * 0.7} />
      <circle cx={brazoD.x} cy={brazoD.y} r={0} />
    </g>
  );
};

/**
 * Multitud por filas (de fondo a primer plano), con banderas y pancartas.
 * `avance` desplaza a la gente (andando hacia la cámara si `haciaCamara`).
 */
export const Multitud: React.FC<{
  readonly semilla: string;
  readonly filas: number;
  readonly yFondo: number;
  readonly yFrente: number;
  readonly altoFondo: number;
  readonly altoFrente: number;
  readonly porFila?: number;
  readonly x0?: number;
  readonly x1?: number;
  /** Ancho de la fila del fondo (calles en perspectiva). */
  readonly x0Fondo?: number;
  readonly x1Fondo?: number;
  readonly banderas?: number;
  readonly andando?: boolean;
  readonly brazos?: number;
  readonly pancartas?: readonly { readonly texto: string; readonly fila: number; readonly x: number; readonly color?: string }[];
  readonly niebla?: string;
}> = ({ semilla, filas, yFondo, yFrente, altoFondo, altoFrente, porFila = 16, x0 = -80, x1 = 1160, x0Fondo, x1Fondo, banderas = 0.18, andando = true, brazos = 0, pancartas = [], niebla = P.papel }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: filas }).map((_, f) => {
        const k = filas === 1 ? 1 : f / (filas - 1);
        const prof = k * k;
        const y = yFondo + (yFrente - yFondo) * prof;
        const alto = altoFondo + (altoFrente - altoFondo) * prof;
        const xa = x0Fondo === undefined ? x0 : x0Fondo + (x0 - x0Fondo) * prof;
        const xb = x1Fondo === undefined ? x1 : x1Fondo + (x1 - x1Fondo) * prof;
        const n = Math.max(3, Math.round(porFila * (1.4 - k * 0.7) * (x0Fondo === undefined ? 1 : 0.45 + 0.55 * prof)));
        const paso = (xb - xa) / n;
        const nieblaOp = (1 - k) * 0.55;
        return (
          <g key={f}>
            {Array.from({ length: n }).map((__, i) => {
              const id = `${semilla}-${f}-${i}`;
              const xx = xa + i * paso + (rnd(id + "x") - 0.5) * paso * 0.9 + (f % 2) * paso * 0.5;
              const yy = y + (rnd(id + "y") - 0.5) * alto * 0.12;
              const aa = alto * (0.88 + rnd(id + "h") * 0.22);
              const lleva = rnd(id + "b") < banderas;
              const arriba = brazos > 0 && rnd(id + "a") < 0.35 ? brazos * (0.6 + 0.4 * Math.sin(frame / 9 + i)) : 0;
              const asp = aspecto(id);
              return (
                <g key={i}>
                  {lleva ? (
                    <g>
                      <line x1={xx + aa * 0.12} y1={yy - aa * 0.45} x2={xx + aa * 0.12} y2={yy - aa * 1.75} stroke={P.forja} strokeWidth={Math.max(1.5, aa * 0.03)} />
                      <Bandera x={xx + aa * 0.12} y={yy - aa * 1.75} ancho={aa * 0.75} viento={0.7} fase={rnd(id + "fz") * 6} sentido={rnd(id + "s") > 0.5 ? 1 : -1} segmentos={10} />
                    </g>
                  ) : null}
                  <Persona x={xx} y={yy} alto={aa} {...asp} andando={andando} paso={frame / 4 + rnd(id + "p") * 6} brazo={lleva ? 0.55 : arriba} espejo={rnd(id + "e") > 0.5} contorno={Math.max(0.6, 1.4 - k)} />
                </g>
              );
            })}
            {pancartas
              .filter((p) => p.fila === f)
              .map((p) => {
                const w = p.texto.length * alto * 0.2 + alto * 0.5;
                const h = alto * 0.38;
                const ola = Math.sin(frame / 14 + p.x) * 3;
                return (
                  <g key={p.texto} transform={`translate(${p.x} ${y - alto * 0.98 + ola})`}>
                    <line x1={-w / 2 + 6} y1={0} x2={-w / 2 + 6} y2={alto * 0.6} stroke={P.forja} strokeWidth={alto * 0.035} />
                    <line x1={w / 2 - 6} y1={0} x2={w / 2 - 6} y2={alto * 0.6} stroke={P.forja} strokeWidth={alto * 0.035} />
                    <path d={`M ${-w / 2} ${-h} Q 0 ${-h + 6} ${w / 2} ${-h} L ${w / 2} 0 Q 0 6 ${-w / 2} 0 Z`} fill={p.color ?? P.blanco} stroke={P.carbon} strokeWidth={2} />
                    <text x={0} y={-h * 0.28} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={h * 0.68} fill={p.color === P.verde ? P.blanco : P.verdeOscuro} letterSpacing={1}>
                      {p.texto}
                    </text>
                  </g>
                );
              })}
            {nieblaOp > 0.02 ? <rect x={-100} y={y - alto * 1.9} width={1280} height={alto * 2.2} fill={niebla} opacity={nieblaOp * 0.35} /> : null}
          </g>
        );
      })}
    </g>
  );
};
