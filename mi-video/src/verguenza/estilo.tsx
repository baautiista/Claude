/**
 * Sistema visual de «Quizás el problema no sea Gibraltar».
 * Ilustración editorial: Madrid y la política en tonos fríos; La Línea y sus trabajadores, cálidos.
 */
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Defs as DefsBase } from "../andalucia/estilo";

export { Papel } from "../andalucia/estilo";

export const P = {
  azul: "#1F5EFF",
  marino: "#061E5C",
  blanco: "#F4F0E7",
  carbon: "#171717",
  rojo: "#D8322B",
  amarillo: "#F2B53A",
  ambar: "#E89B2E",
  // fríos (Madrid, política)
  frio: "#7F93B8",
  frioClaro: "#C9D3E6",
  frioOscuro: "#2B3A5C",
  acero: "#5B6680",
  // cálidos (La Línea)
  cal: "#F1E6CF",
  calSombra: "#D8C7A4",
  arena: "#E7CF9C",
  teja: "#B5603C",
  piel: "#D29A72",
  pielSombra: "#A96F4C",
  mar: "#2F6E9E",
  marClaro: "#5E9CC6",
  roca: "#DCD3BF",
  verde: "#5E7046",
  asfalto: "#3C3B40",
  gris: "#8E8A82",
  granate: "#8B2420",
} as const;

export const F = { titular: "Archivo Black", condensada: "Barlow Condensed", texto: "Archivo" } as const;
loadFont({ family: F.titular, url: staticFile("verguenza/fonts/archivo-black-latin-400-normal.woff2"), weight: "400" });
for (const w of ["700", "800"]) loadFont({ family: F.condensada, url: staticFile(`verguenza/fonts/barlow-condensed-latin-${w}-normal.woff2`), weight: w });
for (const w of ["700", "800"]) loadFont({ family: F.texto, url: staticFile(`verguenza/fonts/archivo-latin-${w}-normal.woff2`), weight: w });

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const curva = Easing.bezier(0.45, 0, 0.2, 1);
export const suave = Easing.bezier(0.25, 0.1, 0.1, 1);
export const salto = Easing.bezier(0.3, 1.5, 0.6, 1);
export const golpe = Easing.bezier(0.7, 0, 0.2, 1);
export const prog = (f: number, a: number, b: number, e: (t: number) => number = curva) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const T = { stroke: P.carbon, strokeWidth: 3, strokeLinejoin: "round" as const };

/** Cámara: centra (x, y) del mundo con zoom z. */
export type Toma = { readonly x: number; readonly y: number; readonly z: number };
export const camara = (f: number, claves: readonly number[], tomas: readonly Toma[], e: (t: number) => number = curva): Toma => {
  const cl = claves.reduce<number[]>((acc, c) => [...acc, acc.length ? Math.max(c, acc[acc.length - 1] + 1) : c], []);
  const op = { ...clamp, easing: e };
  return {
    x: interpolate(f, cl, tomas.map((t) => t.x), op),
    y: interpolate(f, cl, tomas.map((t) => t.y), op),
    z: interpolate(f, cl, tomas.map((t) => t.z), op),
  };
};
/** Capa con parallax: f = 1 sigue a la cámara, f < 1 queda al fondo. */
export const capa = (c: Toma, f = 1) => {
  const z = 1 + (c.z - 1) * f;
  return `translate(540 960) scale(${z}) translate(${-(540 + (c.x - 540) * f)} ${-(960 + (c.y - 960) * f)})`;
};

export const Defs: React.FC = () => (
  <>
    <DefsBase />
    <defs>
      <linearGradient id="cieloAlbaV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1B2B55" />
        <stop offset="0.6" stopColor="#5A5E86" />
        <stop offset="1" stopColor="#E9A866" />
      </linearGradient>
      <linearGradient id="cieloNocheV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#040E2E" />
        <stop offset="1" stopColor="#14295E" />
      </linearGradient>
      <linearGradient id="cieloDiaV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8FB4D8" />
        <stop offset="1" stopColor="#EADFC8" />
      </linearGradient>
      <linearGradient id="cieloFrio" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9DB0CF" />
        <stop offset="1" stopColor="#DDE3EE" />
      </linearGradient>
      <radialGradient id="luzCalida" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFD48A" stopOpacity="0.85" />
        <stop offset="1" stopColor="#FFD48A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="luzFria" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#E6F0FF" stopOpacity="0.8" />
        <stop offset="1" stopColor="#E6F0FF" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sombraAbajo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.6" />
      </linearGradient>
      <pattern id="escanos" width="44" height="30" patternUnits="userSpaceOnUse">
        <rect width="44" height="30" fill="#8E2A24" />
        <rect x="4" y="4" width="36" height="18" rx="6" fill="#B23A30" />
        <rect x="0" y="26" width="44" height="4" fill="#5C1A16" />
      </pattern>
      <pattern id="azulejo" width="60" height="60" patternUnits="userSpaceOnUse">
        <rect width="60" height="60" fill="#EFE6D2" />
        <path d="M30 4 L56 30 L30 56 L4 30 Z" fill="none" stroke="#5E8DB3" strokeWidth="3" />
        <circle cx="30" cy="30" r="6" fill="#E3A23A" />
        <rect width="60" height="60" fill="none" stroke="#CDBF9F" strokeWidth="2" />
      </pattern>
      <pattern id="mosaico" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#9FC7C9" />
        <circle cx="4" cy="4" r="3" fill="#5E9CB5" />
        <circle cx="11" cy="10" r="3" fill="#D9B95A" />
      </pattern>
    </defs>
  </>
);

/** Lienzo SVG con filtro de color animable (frialdad, desaturación final). */
export const Lienzo: React.FC<{ readonly children: React.ReactNode; readonly fondo?: string; readonly filtro?: string }> = ({ children, fondo = P.blanco, filtro }) => (
  <AbsoluteFill style={{ backgroundColor: fondo, filter: filtro }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Defs />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Palabra en bloque tridimensional (extrusión) que cae y rebota. */
export const PalabraBloque: React.FC<{
  readonly texto: string;
  readonly x: number;
  readonly y: number;
  readonly tam: number;
  readonly desde: number;
  readonly giro?: number;
  readonly color?: string;
  readonly cara?: string;
  readonly congelado?: number | null;
  readonly caida?: number;
}> = ({ texto, x, y, tam, desde, giro = 0, color = P.blanco, cara = P.rojo, congelado = null, caida = 900 }) => {
  const f0 = useCurrentFrame();
  const f = congelado !== null && f0 > congelado ? congelado : f0;
  if (f < desde) return null;
  const t = (f - desde) / 30;
  // caída con un rebote amortiguado
  const g = 5200;
  const tc = Math.sqrt((2 * caida) / g);
  const dy = t < tc ? -caida + 0.5 * g * t * t : -Math.abs(Math.sin((t - tc) * 9)) * 60 * Math.exp(-(t - tc) * 5);
  const rot = giro * Math.min(1, t / tc);
  const prof = tam * 0.12;
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${rot})`}>
      {Array.from({ length: 6 }).map((_, i) => (
        <text key={i} x={(prof * (6 - i)) / 6} y={(prof * (6 - i)) / 6} textAnchor="middle" fontFamily={F.titular} fontSize={tam} fill={cara} stroke={P.carbon} strokeWidth={2} letterSpacing={-tam * 0.02}>
          {texto}
        </text>
      ))}
      <text x={0} y={0} textAnchor="middle" fontFamily={F.titular} fontSize={tam} fill={color} stroke={P.carbon} strokeWidth={4} paintOrder="stroke" letterSpacing={-tam * 0.02}>
        {texto}
      </text>
    </g>
  );
};

/** Rótulo editorial (Archivo Black) que entra por máscara, línea a línea. `*` = línea en rojo. */
export const Rotulo: React.FC<{
  readonly lineas: readonly string[];
  readonly x?: number;
  readonly y: number;
  readonly tam: number;
  readonly desde: number;
  readonly hasta?: number;
  readonly color?: string;
  readonly fondo?: string | null;
  readonly paso?: number;
}> = ({ lineas, x = 540, y, tam, desde, hasta = Infinity, color = P.blanco, fondo = null, paso = 4 }) => {
  const f = useCurrentFrame();
  const sal = hasta === Infinity ? 0 : prog(f, hasta, hasta + 8);
  return (
    <g opacity={1 - sal}>
      {lineas.map((l, i) => {
        const e = prog(f, desde + i * paso, desde + i * paso + 12, golpe);
        const rojo = l.startsWith("*");
        const t = rojo ? l.slice(1) : l;
        const yy = y + i * tam * 1.04;
        const ancho = t.length * tam * 0.66 + tam * 0.5;
        return (
          <g key={i}>
            <clipPath id={`rot-${y}-${i}-${desde}`}>
              <rect x={x - ancho / 2 - 20} y={yy - tam} width={(ancho + 40) * e} height={tam * 1.3} />
            </clipPath>
            <g clipPath={`url(#rot-${y}-${i}-${desde})`}>
              {fondo ? <rect x={x - ancho / 2} y={yy - tam * 0.92} width={ancho} height={tam * 1.18} fill={rojo ? P.rojo : fondo} /> : null}
              <text x={x + (fondo ? 0 : 5)} y={yy + (fondo ? 0 : 6)} textAnchor="middle" fontFamily={F.titular} fontSize={tam} fill={fondo ? "transparent" : P.carbon} opacity={0.8} letterSpacing={-tam * 0.02}>
                {t}
              </text>
              <text x={x} y={yy} textAnchor="middle" fontFamily={F.titular} fontSize={tam} fill={!fondo && rojo ? P.rojo : color} letterSpacing={-tam * 0.02}>
                {t}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Etiqueta pequeña condensada (p. ej. «SITUACIÓN HIPOTÉTICA»). */
export const Etiqueta: React.FC<{ readonly texto: string; readonly x: number; readonly y: number; readonly tam?: number; readonly desde: number; readonly fondo?: string; readonly color?: string }> = ({ texto, x, y, tam = 38, desde, fondo = P.rojo, color = P.blanco }) => {
  const f = useCurrentFrame();
  const e = prog(f, desde, desde + 10, golpe);
  const ancho = texto.length * tam * 0.52 + tam;
  return (
    <g opacity={e > 0 ? 1 : 0}>
      <rect x={x - ancho / 2} y={y - tam} width={ancho * e} height={tam * 1.35} fill={fondo} />
      <text x={x} y={y} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={tam} fill={color} letterSpacing={tam * 0.08} opacity={prog(f, desde + 4, desde + 12)}>
        {texto}
      </text>
    </g>
  );
};
