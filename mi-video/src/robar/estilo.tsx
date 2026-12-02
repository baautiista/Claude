/**
 * Sistema visual de «Todo lo que a La Línea se le olvidó robar».
 * Ilustración editorial con tinta, trama de impresión (risografía), papel y grano.
 */
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const P = {
  azul: "#1F5EFF",
  profundo: "#061E5C",
  lima: "#C7EF00",
  blanco: "#F7F3E8",
  tinta: "#171717",
  crema: "#E8DFC8",
  mediterraneo: "#71B8D5",
  terracota: "#C66A49",
  amarillo: "#EABF59",
  // derivados naturales
  cremaOscuro: "#D3C6A6",
  arena: "#E4CF9E",
  piel: "#D69A6E",
  pielSombra: "#B4744D",
  verdePenon: "#6E7B4C",
  roca: "#EDE6D3",
  rocaSombra: "#BDB49D",
  mar: "#3E86B5",
  marProfundo: "#1D4F80",
  ocre: "#D9A441",
  sepia: "#8A6E4B",
  sepiaClaro: "#D9C7A3",
  gris: "#8F8C86",
} as const;

export const F = { titular: "Archivo Black", condensada: "Barlow Condensed", texto: "Archivo" } as const;
loadFont({ family: F.titular, url: staticFile("robar/fonts/archivo-black-latin-400-normal.woff2"), weight: "400" });
for (const w of ["600", "700", "800"]) loadFont({ family: F.condensada, url: staticFile(`robar/fonts/barlow-condensed-latin-${w}-normal.woff2`), weight: w });
for (const w of ["500", "700", "800"]) loadFont({ family: F.texto, url: staticFile(`robar/fonts/archivo-latin-${w}-normal.woff2`), weight: w });

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const curva = Easing.bezier(0.45, 0, 0.2, 1);
export const salto = Easing.bezier(0.34, 1.56, 0.64, 1);

/** Progreso 0→1 entre dos fotogramas con curva editorial. */
export const prog = (frame: number, a: number, b: number, e: (t: number) => number = curva) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Definiciones compartidas: contorno de tinta irregular, tramas de impresión y rayados.
 * Se incluye una vez en cada SVG de escena.
 */
export const Defs: React.FC<{ readonly semilla?: number }> = ({ semilla = 3 }) => (
  <defs>
    {/* Bordes ligeramente temblorosos, como recortados o entintados a mano */}
    <filter id="tinta" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={semilla} result="r" />
      <feDisplacementMap in="SourceGraphic" in2="r" scale="5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="tintaFina" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed={semilla + 4} result="r" />
      <feDisplacementMap in="SourceGraphic" in2="r" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    {/* Trama de puntos (sombras de impresión) */}
    <pattern id="trama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <circle cx="4.5" cy="4.5" r="2.1" fill={P.tinta} />
    </pattern>
    <pattern id="tramaFina" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <circle cx="3" cy="3" r="1.1" fill={P.tinta} />
    </pattern>
    <pattern id="tramaAzul" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
      <circle cx="4" cy="4" r="1.8" fill={P.profundo} />
    </pattern>
    <pattern id="tramaBlanca" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
      <circle cx="4" cy="4" r="1.5" fill={P.blanco} />
    </pattern>
    <pattern id="rayado" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="7" stroke={P.tinta} strokeWidth="1.6" />
    </pattern>
    <pattern id="rayadoBlanco" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke={P.blanco} strokeWidth="1.4" />
    </pattern>
    <pattern id="ladrillo" width="40" height="20" patternUnits="userSpaceOnUse">
      <path d="M0 0H40M0 10H40M10 0V10M30 10V20" stroke={P.tinta} strokeOpacity="0.18" strokeWidth="1.5" fill="none" />
    </pattern>
    <filter id="sepiaF">
      <feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0  0.35 0.69 0.17 0 0  0.27 0.53 0.13 0 0  0 0 0 1 0" />
    </filter>
    <filter id="frio">
      <feColorMatrix type="saturate" values="0.35" />
    </filter>
    <linearGradient id="cieloDia" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8CC7DF" />
      <stop offset="1" stopColor="#E9E2CC" />
    </linearGradient>
    <linearGradient id="cieloOcaso" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3B4F8C" />
      <stop offset="0.45" stopColor="#D9825B" />
      <stop offset="1" stopColor="#F2C46D" />
    </linearGradient>
    <linearGradient id="cieloAlba" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2C3D6E" />
      <stop offset="0.6" stopColor="#C98C79" />
      <stop offset="1" stopColor="#F1CE8E" />
    </linearGradient>
  </defs>
);

/** Textura de papel, grano y viñeta sobre todo el vídeo. `tono` tiñe el papel (sepia en 1969). */
export const PapelYGrano: React.FC<{ readonly tono?: number; readonly grano?: number }> = ({ tono = 0, grano = 0.16 }) => {
  const frame = useCurrentFrame();
  const s = frame % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.32 }}>
        <filter id="fibras">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.5" numOctaves="3" seed={2} />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.36  0 0 0 1.2 -0.35" />
        </filter>
        <rect width="1080" height="1920" filter="url(#fibras)" />
      </svg>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: grano }}>
        <filter id={`grano${s}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="1" seed={s} />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grano${s})`} />
      </svg>
      {tono > 0 ? <AbsoluteFill style={{ backgroundColor: "#B08A57", mixBlendMode: "multiply", opacity: 0.35 * tono }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(23,23,23,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Titular grande que entra por palabras (Archivo Black). `*` = lima. */
export const Titular: React.FC<{
  readonly lineas: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly tam: number;
  readonly desde: number;
  readonly color?: string;
  readonly ancla?: "start" | "middle" | "end";
  readonly sombra?: boolean;
  readonly giro?: number;
  readonly paso?: number;
}> = ({ lineas, x, y, tam, desde, color = P.blanco, ancla = "start", sombra = true, giro = 0, paso = 4 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`rotate(${giro} ${x} ${y})`}>
      {lineas.map((l, i) => {
        const p = prog(frame, desde + i * paso, desde + i * paso + 12, salto);
        const lima = l.startsWith("*");
        const t = lima ? l.slice(1) : l;
        const yy = y + i * tam * 0.98;
        return (
          <g key={i} opacity={Math.min(1, p * 2)} transform={`translate(0 ${(1 - p) * 40}) translate(${x} ${yy}) scale(${0.85 + p * 0.15}) translate(${-x} ${-yy})`}>
            {sombra ? (
              <text x={x + 7} y={yy + 7} textAnchor={ancla} fontFamily={F.titular} fontSize={tam} fill={P.tinta} letterSpacing={-tam * 0.02}>
                {t}
              </text>
            ) : null}
            <text x={x} y={yy} textAnchor={ancla} fontFamily={F.titular} fontSize={tam} fill={lima ? P.lima : color} letterSpacing={-tam * 0.02}>
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Etiqueta condensada (Barlow Condensed) con fondo de papel recortado. */
export const Rotulo: React.FC<{ readonly texto: string; readonly x: number; readonly y: number; readonly tam?: number; readonly desde: number; readonly fondo?: string; readonly color?: string; readonly giro?: number; readonly ancla?: "start" | "middle" | "end" }> = ({
  texto,
  x,
  y,
  tam = 44,
  desde,
  fondo = P.blanco,
  color = P.tinta,
  giro = -2,
  ancla = "start",
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, desde, desde + 10, salto);
  const ancho = texto.length * tam * 0.48 + tam * 0.8;
  const x0 = ancla === "start" ? x : ancla === "middle" ? x - ancho / 2 : x - ancho;
  return (
    <g transform={`rotate(${giro} ${x} ${y}) translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`} opacity={p > 0 ? 1 : 0}>
      <rect x={x0 + 5} y={y - tam * 0.95 + 5} width={ancho} height={tam * 1.25} fill={P.tinta} />
      <rect x={x0} y={y - tam * 0.95} width={ancho} height={tam * 1.25} fill={fondo} filter="url(#tintaFina)" />
      <text x={x0 + tam * 0.4} y={y} fontFamily={F.condensada} fontWeight={800} fontSize={tam} fill={color} letterSpacing={1}>
        {texto}
      </text>
    </g>
  );
};

/** Pequeñas motas de polvo/papel flotando (vida en el aire). */
export const Motas: React.FC<{ readonly n?: number; readonly color?: string; readonly opacidad?: number }> = ({ n = 18, color = P.blanco, opacidad = 0.5 }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={opacidad}>
      {Array.from({ length: n }).map((_, i) => {
        const x = (random(`mx${i}`) * 1180 + frame * (0.2 + random(`mv${i}`) * 0.5)) % 1180 - 50;
        const y = random(`my${i}`) * 1920 + Math.sin(frame / 30 + i) * 14;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`mr${i}`) * 3} fill={color} />;
      })}
    </g>
  );
};
