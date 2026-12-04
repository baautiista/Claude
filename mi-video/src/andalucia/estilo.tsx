/**
 * Sistema visual de «Cuando La Línea luchó por Andalucía» (especial 4D).
 * Novela gráfica documental con eco de cartel político de los setenta:
 * tintas planas, trama de imprenta, papel envejecido y grano.
 */
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { COLOR } from "../marca/marca";

export const P = {
  verde: "#00843D",
  verdeOscuro: "#06452E",
  verdeClaro: "#3FA866",
  blanco: "#F3EFE4",
  carbon: "#1B1C1A",
  sepia: "#8A6E4B",
  sepiaClaro: "#D8C6A2",
  papel: "#E9DFC6",
  papelOscuro: "#CDBE9B",
  dorado: "#C9A24A",
  doradoViejo: "#A8873F",
  caramelo: "#C8913F",
  azul: COLOR.azul,
  // ciudad
  cal: "#EFE8D8",
  calSombra: "#CFC4AC",
  albero: "#D9B56C",
  teja: "#A8573A",
  forja: "#262522",
  piel: "#C98E66",
  pielSombra: "#A26C4B",
  cieloDia: "#BFD4D2",
  mar: "#4E7F8E",
  marOscuro: "#2D5560",
  roca: "#E3DAC4",
  rocaSombra: "#B5AA8F",
  matorral: "#5D6B45",
  gris: "#8E8B83",
  asfalto: "#4A4844",
} as const;

export const F = { titular: "Archivo Black", condensada: "Barlow Condensed", texto: "Archivo", serif: "Cormorant Garamond" } as const;
loadFont({ family: F.titular, url: staticFile("andalucia/fonts/archivo-black-latin-400-normal.woff2"), weight: "400" });
for (const w of ["700", "800"]) loadFont({ family: F.condensada, url: staticFile(`andalucia/fonts/barlow-condensed-latin-${w}-normal.woff2`), weight: w });
for (const w of ["700", "800"]) loadFont({ family: F.texto, url: staticFile(`andalucia/fonts/archivo-latin-${w}-normal.woff2`), weight: w });
loadFont({ family: F.serif, url: staticFile("andalucia/fonts/cormorant-garamond-latin-700-normal.woff2"), weight: "700" });

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const curva = Easing.bezier(0.45, 0, 0.2, 1);
export const suave = Easing.bezier(0.33, 0, 0.15, 1);
export const salto = Easing.bezier(0.34, 1.4, 0.64, 1);
export const prog = (frame: number, a: number, b: number, e: (t: number) => number = curva) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const T = { stroke: P.carbon, strokeWidth: 3, strokeLinejoin: "round" as const };
export const rnd = (s: string) => random(s);

/** Mezcla de dos colores hex (t=0 → a, t=1 → b). */
export const mezcla = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};

/** Filtros y tramas compartidas (una vez por SVG). */
export const Defs: React.FC<{ readonly semilla?: number }> = ({ semilla = 5 }) => (
  <defs>
    <filter id="tinta" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={semilla} result="r" />
      <feDisplacementMap in="SourceGraphic" in2="r" scale="4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="tintaFina" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed={semilla + 3} result="r" />
      <feDisplacementMap in="SourceGraphic" in2="r" scale="2" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="desenfoque" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <filter id="desenfoqueFuerte" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <pattern id="trama" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <circle cx="4" cy="4" r="1.9" fill={P.carbon} />
    </pattern>
    <pattern id="tramaFina" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <circle cx="2.5" cy="2.5" r="0.9" fill={P.carbon} />
    </pattern>
    <pattern id="tramaVerde" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
      <circle cx="4" cy="4" r="1.7" fill={P.verdeOscuro} />
    </pattern>
    <pattern id="tramaClara" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
      <circle cx="4" cy="4" r="1.4" fill={P.blanco} />
    </pattern>
    <pattern id="rayado" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="7" stroke={P.carbon} strokeWidth="1.4" />
    </pattern>
    <pattern id="ladrillo" width="36" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 0H36M0 9H36M9 0V9M27 9V18" stroke={P.carbon} strokeOpacity="0.16" strokeWidth="1.3" fill="none" />
    </pattern>
    <pattern id="cesped" width="120" height="1920" patternUnits="userSpaceOnUse">
      <rect width="60" height="1920" fill="#4F7A3A" />
      <rect x="60" width="60" height="1920" fill="#46703A" />
    </pattern>
    <linearGradient id="cieloAlba" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2E4157" />
      <stop offset="0.55" stopColor="#9D8D7D" />
      <stop offset="1" stopColor="#E7C99A" />
    </linearGradient>
    <linearGradient id="cieloDia" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9FBFC4" />
      <stop offset="1" stopColor="#EAE2CC" />
    </linearGradient>
    <linearGradient id="cieloOro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5D7F86" />
      <stop offset="0.5" stopColor="#E0B571" />
      <stop offset="1" stopColor="#F4DDA6" />
    </linearGradient>
    <linearGradient id="cieloNoche" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0F2321" />
      <stop offset="1" stopColor="#2F4A40" />
    </linearGradient>
    <radialGradient id="foco" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFF4D6" stopOpacity="0.75" />
      <stop offset="1" stopColor="#FFF4D6" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="sombraSuelo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={P.carbon} stopOpacity="0" />
      <stop offset="1" stopColor={P.carbon} stopOpacity="0.55" />
    </linearGradient>
  </defs>
);

/** Lienzo SVG de escena con filtro de color (desaturación / sepia) animable. */
export const Lienzo: React.FC<{ readonly children: React.ReactNode; readonly fondo?: string; readonly semilla?: number; readonly color?: number; readonly sepia?: number }> = ({ children, fondo = P.papel, semilla, color = 1, sepia = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: fondo, filter: color < 0.999 || sepia > 0.001 ? `saturate(${color}) sepia(${sepia})` : undefined }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Defs semilla={semilla} />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Capa SVG suelta (para elementos que no deben heredar el filtro de color). */
export const Capa: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <Defs />
    {children}
  </svg>
);

/** Papel, fibras, grano animado y viñeta sobre todo el vídeo. */
export const Papel: React.FC<{ readonly tono?: number; readonly grano?: number }> = ({ tono = 0, grano = 0.14 }) => {
  const frame = useCurrentFrame();
  const s = frame % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.3 }}>
        <filter id="fibrasA">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.45" numOctaves="3" seed={7} />
          <feColorMatrix values="0 0 0 0 0.56  0 0 0 0 0.49  0 0 0 0 0.36  0 0 0 1.2 -0.36" />
        </filter>
        <rect width="1080" height="1920" filter="url(#fibrasA)" />
      </svg>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: grano }}>
        <filter id={`granoA${s}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={s + 11} />
        </filter>
        <rect width="1080" height="1920" filter={`url(#granoA${s})`} />
      </svg>
      {tono > 0 ? <AbsoluteFill style={{ backgroundColor: "#A98654", mixBlendMode: "multiply", opacity: 0.32 * tono }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 52%, rgba(20,20,18,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Titular de cartel (Archivo Black) que entra línea a línea. `*` = línea en verde. */
export const Titular: React.FC<{
  readonly lineas: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly tam: number;
  readonly desde: number;
  readonly hasta?: number;
  readonly color?: string;
  readonly ancla?: "start" | "middle" | "end";
  readonly paso?: number;
  readonly sombra?: string | null;
}> = ({ lineas, x, y, tam, desde, hasta = Infinity, color = P.blanco, ancla = "middle", paso = 5, sombra = P.carbon }) => {
  const frame = useCurrentFrame();
  const sal = hasta === Infinity ? 0 : prog(frame, hasta, hasta + 10);
  return (
    <g opacity={1 - sal}>
      {lineas.map((l, i) => {
        const p = prog(frame, desde + i * paso, desde + i * paso + 14, suave);
        const verde = l.startsWith("*");
        const t = verde ? l.slice(1) : l;
        const yy = y + i * tam * 1.0;
        const mascara = `tit${x}-${y}-${i}`;
        return (
          <g key={i}>
            <clipPath id={mascara}>
              <rect x={-100} y={yy - tam * 0.95} width={1280} height={tam * 1.2} />
            </clipPath>
            <g clipPath={`url(#${mascara})`}>
              <g transform={`translate(0 ${(1 - p) * tam * 1.1})`}>
                {sombra ? (
                  <text x={x + 5} y={yy + 6} textAnchor={ancla} fontFamily={F.titular} fontSize={tam} fill={sombra} opacity={0.85} letterSpacing={-tam * 0.015}>
                    {t}
                  </text>
                ) : null}
                <text x={x} y={yy} textAnchor={ancla} fontFamily={F.titular} fontSize={tam} fill={verde ? P.verde : color} letterSpacing={-tam * 0.015}>
                  {t}
                </text>
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Fecha / etiqueta condensada sobre franja de color, con barrido. */
export const Etiqueta: React.FC<{ readonly texto: string; readonly x: number; readonly y: number; readonly tam?: number; readonly desde: number; readonly hasta?: number; readonly fondo?: string; readonly color?: string; readonly ancla?: "start" | "middle" }> = ({
  texto,
  x,
  y,
  tam = 46,
  desde,
  hasta = Infinity,
  fondo = P.verde,
  color = P.blanco,
  ancla = "middle",
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, desde, desde + 12, suave);
  const pt = prog(frame, desde + 5, desde + 16, suave);
  const sal = hasta === Infinity ? 0 : prog(frame, hasta, hasta + 10);
  const ancho = texto.length * tam * 0.5 + tam * 0.9;
  const x0 = ancla === "middle" ? x - ancho / 2 : x;
  return (
    <g opacity={1 - sal}>
      <rect x={x0} y={y - tam * 0.98} width={ancho * p} height={tam * 1.3} fill={fondo} />
      <rect x={x0} y={y + tam * 0.32} width={ancho * p} height={5} fill={P.carbon} opacity={0.6} />
      <text x={x0 + tam * 0.45} y={y} fontFamily={F.condensada} fontWeight={800} fontSize={tam} fill={color} letterSpacing={tam * 0.06} opacity={pt}>
        {texto}
      </text>
    </g>
  );
};

/** Haces de luz cinematográfica (polvo en suspensión). */
export const Haces: React.FC<{ readonly x: number; readonly y: number; readonly angulo?: number; readonly opacidad?: number }> = ({ x, y, angulo = 18, opacidad = 0.22 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo})`} style={{ mixBlendMode: "screen" }}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${i * 90 - 120} 0 L ${i * 90 - 60} 0 L ${i * 160 + 60} 2200 L ${i * 160 - 140} 2200 Z`} fill="#FFF1CF" opacity={opacidad * (0.6 + 0.4 * Math.sin(frame / 40 + i * 1.7))} filter="url(#desenfoqueFuerte)" />
      ))}
    </g>
  );
};

/** Motas de polvo flotando. */
export const Motas: React.FC<{ readonly n?: number; readonly color?: string; readonly opacidad?: number }> = ({ n = 22, color = "#FFF6DF", opacidad = 0.5 }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={opacidad}>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((rnd(`ax${i}`) * 1180 + frame * (0.15 + rnd(`av${i}`) * 0.5)) % 1180) - 50;
        const y = rnd(`ay${i}`) * 1920 + Math.sin(frame / 34 + i) * 16;
        return <circle key={i} cx={x} cy={y} r={1.4 + rnd(`ar${i}`) * 2.6} fill={color} />;
      })}
    </g>
  );
};
