/**
 * Piezas de «El nuevo aparcamiento de La Línea»: paleta, tipografías, mapa por capas
 * (extraídas del plano oficial del Anexo IV), reportera de InfoLinense, coche, parquímetro y textos.
 */
import { loadFont } from "@remotion/fonts";
import { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FUENTE } from "../marca/marca";
import datosVoz from "./locucion-tiempos.json";
import { DATOS_POR_DEFECTO, type Datos } from "./datos";

loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-var.woff2"), weight: "100 900" });
loadFont({ family: "Manrope", url: staticFile("fonts/Manrope-var.woff2"), weight: "200 800" });

export const C = {
  azul: "#1F5EFF",
  marino: "#061E5C",
  marinoProf: "#03123D",
  blanco: "#FFFFFF",
  verde: "#20CD83",
  amarillo: "#FFD34D",
  rojo: "#E30613",
  naranja: "#FF7900",
  zbe: "#9DF5CB",
  azulCiudad: "#3F80FF",
  frontera: "#7DD8FF",
  disuasorio: "#B47CFF",
  playa: "#F2B36B",
  tinta: "#0B1640",
} as const;

export const F = {
  titular: "Montserrat, Poppins",
  rotulo: "Manrope, Inter",
  texto: FUENTE.texto,
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
export const salto = Easing.bezier(0.3, 1.45, 0.6, 1);
export const p = (f: number, a: number, b: number, e: (t: number) => number = suave) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], { ...clamp, easing: e }));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const num = (n: number, dec = 0) => n.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" } as unknown as Intl.NumberFormatOptions);

/* ───────────── Datos editables (props de la composición) ───────────── */

export const DatosCtx = createContext<Datos>(DATOS_POR_DEFECTO);
export const useDatos = () => useContext(DatosCtx);

/* ───────────── Mapa (geometría del plano oficial, 1255 × 885 px) ───────────── */

export const MW = 1255;
export const MH = 885;
export type Cam = { readonly x: number; readonly y: number; readonly z: number };
export type CapaId = "verde" | "zbe" | "azul" | "frontera" | "disuasorio" | "verano" | "sector";
export const COLOR_CAPA: Record<CapaId, string> = {
  verde: C.verde,
  zbe: C.zbe,
  azul: C.azulCiudad,
  frontera: C.frontera,
  disuasorio: C.disuasorio,
  verano: C.playa,
  sector: C.amarillo,
};
export type Capa = { readonly id: CapaId; readonly op?: number; readonly pinta?: number; readonly desde?: readonly [number, number]; readonly color?: string };

export const mezclaCam = (a: Cam, b: Cam, t: number): Cam => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: a.z * Math.pow(b.z / a.z, t) });

/** Escala de pantalla y posición del mapa para una cámara. */
export const encuadre = (cam: Cam, cy = 820) => {
  const k = (1080 / MW) * cam.z;
  return { k, left: 540 - cam.x * k, top: cy - cam.y * k, w: MW * k, h: MH * k };
};

const capaUrl = (id: string) => staticFile(`aparcamiento/mapa/general-${id}.png`);

/** Capa coloreada a partir de la máscara del plano; «pinta» la revela en círculo desde «desde». */
const CapaColor: React.FC<{ readonly id: string; readonly color: string; readonly op: number; readonly pinta: number; readonly desde: readonly [number, number]; readonly w: number; readonly h: number; readonly k: number }> = ({ id, color, op, pinta, desde, w, h, k }) => {
  if (op <= 0 || pinta <= 0) return null;
  const R = Math.hypot(w, h) * pinta;
  const cx = desde[0] * k;
  const cy = desde[1] * k;
  const mask = pinta >= 1 ? `url(${capaUrl(id)})` : `url(${capaUrl(id)}), radial-gradient(circle at ${cx}px ${cy}px, #000 ${R}px, transparent ${R + 80}px)`;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: color,
        opacity: op,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    />
  );
};

export const Mapa: React.FC<{
  readonly cam: Cam;
  readonly cy?: number;
  readonly capas: readonly Capa[];
  readonly base?: number;
  readonly children?: React.ReactNode;
}> = ({ cam, cy = 820, capas, base = 1, children }) => {
  const e = encuadre(cam, cy);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: e.left, top: e.top, width: e.w, height: e.h }}>
        <CapaColor id="mar" color={C.azul} op={0.42 * base} pinta={1} desde={[0, 0]} w={e.w} h={e.h} k={e.k} />
        <CapaColor id="edificios" color="#C9D6F5" op={0.55 * base} pinta={1} desde={[0, 0]} w={e.w} h={e.h} k={e.k} />
        <CapaColor id="calles" color={C.blanco} op={0.6 * base} pinta={1} desde={[0, 0]} w={e.w} h={e.h} k={e.k} />
        {capas.map((c) => (
          <CapaColor key={c.id} id={c.id} color={c.color ?? COLOR_CAPA[c.id]} op={c.op ?? 1} pinta={c.pinta ?? 1} desde={c.desde ?? [640, 480]} w={e.w} h={e.h} k={e.k} />
        ))}
        <svg viewBox={`0 0 ${MW} ${MH}`} width={e.w} height={e.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {children}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta de lugar en el mapa (tamaño constante en pantalla). */
export const Lugar: React.FC<{ readonly x: number; readonly y: number; readonly k: number; readonly texto: string; readonly e: number; readonly color?: string; readonly arriba?: boolean }> = ({ x, y, k, texto, e, color = C.blanco, arriba = true }) => {
  if (e <= 0) return null;
  const s = 1 / k;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, e * 1.5)}>
      <circle r={9 * e} fill={color} stroke={C.marino} strokeWidth={3} />
      <g transform={`translate(0 ${arriba ? -24 : 24}) scale(${0.6 + 0.4 * e})`}>
        <rect x={-texto.length * 11 - 18} y={-24} width={texto.length * 22 + 36} height={48} rx={12} fill={C.marino} stroke={color} strokeWidth={3} />
        <text textAnchor="middle" y={10} fontFamily={F.rotulo} fontWeight={800} fontSize={28} fill={C.blanco}>
          {texto}
        </text>
      </g>
    </g>
  );
};

/* ───────────── Coche (vista cenital) ───────────── */

export const Coche: React.FC<{ readonly x: number; readonly y: number; readonly ang: number; readonly s?: number; readonly color?: string; readonly luces?: boolean }> = ({ x, y, ang, s = 1, color = C.azul, luces = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
    <ellipse cx={1} cy={2} rx={23} ry={12} fill="rgba(0,0,0,0.35)" />
    <rect x={-22} y={-10.5} width={44} height={21} rx={7} fill={color} stroke="#0A2A8F" strokeWidth={1.5} />
    <rect x={4} y={-8} width={10} height={16} rx={3} fill="#BFD3FF" />
    <rect x={-15} y={-8} width={7} height={16} rx={2.5} fill="#9DB8F5" />
    <rect x={-6} y={-8.5} width={9} height={17} rx={2} fill="#2A6BFF" />
    {luces ? (
      <>
        <circle cx={22} cy={-6} r={2.4} fill="#FFF6C8" />
        <circle cx={22} cy={6} r={2.4} fill="#FFF6C8" />
      </>
    ) : null}
  </g>
);

/** Posición y ángulo a lo largo de una polilínea (t de 0 a 1). */
export const enRuta = (pts: readonly (readonly [number, number])[], t: number) => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const u = seg[i] === 0 ? 0 : Math.min(1, d / seg[i]);
      const a = pts[i];
      const b = pts[i + 1];
      return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    d -= seg[i];
  }
  return { x: pts[0][0], y: pts[0][1], ang: 0 };
};

/* ───────────── Reportera de InfoLinense (personaje original) ───────────── */

type Palabra = { inicio: number; fin: number };
const PALABRAS: Palabra[] = Object.values((datosVoz as { frases: Record<string, { palabras: Palabra[] }[]> }).frases).flatMap((fs) => fs.flatMap((fr) => fr.palabras));

/** Apertura de boca según las palabras de la locución (0 cerrada, 1 abierta). */
export const bocaEn = (t: number) => {
  const w = PALABRAS.find((q) => t >= q.inicio - 0.02 && t <= q.fin);
  if (!w) return 0;
  return 0.3 + 0.7 * Math.abs(Math.sin((t - w.inicio) * 17));
};

/** La voz del vídeo es masculina: la reportera reacciona y gesticula, pero no «habla» (sin sincronía labial). */
export const Reportera: React.FC<{ readonly t: number; readonly gesto?: number; readonly mira?: number; readonly expr?: number }> = ({ gesto = 0, mira = 0, expr = 0.3 }) => {
  const f = useCurrentFrame();
  const boca = expr * 0.55;
  const ciclo = f % 104;
  const parpado = ciclo < 4 ? Math.sin((ciclo / 4) * Math.PI) : 0;
  const resp = Math.sin(f / 22) * 2.2;
  const cab = Math.sin(f / 31) * 2 + gesto * 3;
  const brazoD = -28 + Math.sin(f / 9 + 1) * 9 * (0.5 + boca * 0.6) + gesto * -30;
  const manoI = Math.sin(f / 13) * 8 + gesto * 14;
  const ojoX = mira * 4;
  return (
    <svg viewBox="0 0 600 900" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="rp-piel" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#F6CFAE" />
          <stop offset="70%" stopColor="#E1A882" />
          <stop offset="100%" stopColor="#C68863" />
        </radialGradient>
        <linearGradient id="rp-abrigo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3A2C27" />
          <stop offset="60%" stopColor="#231914" />
          <stop offset="100%" stopColor="#140D0A" />
        </linearGradient>
        <radialGradient id="rp-pelo" cx="40%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#5B3A2A" />
          <stop offset="100%" stopColor="#24140D" />
        </radialGradient>
        <linearGradient id="rp-cuello" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A7454" />
          <stop offset="100%" stopColor="#5E4330" />
        </linearGradient>
        <radialGradient id="rp-ojo" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#6B4A2E" />
          <stop offset="100%" stopColor="#2C1A0F" />
        </radialGradient>
      </defs>
      {/* Cuerpo */}
      <g transform={`translate(0 ${resp})`}>
        <path d="M118 900 C120 700 150 560 210 520 L300 500 L390 520 C450 560 480 700 482 900 Z" fill="url(#rp-abrigo)" />
        <path d="M300 520 L300 900" stroke="#0E0907" strokeWidth={4} opacity={0.6} />
        {[640, 730, 820].map((y) => (
          <g key={y}>
            <circle cx={275} cy={y} r={9} fill="#120B08" stroke="#4A3A32" strokeWidth={2} />
            <circle cx={328} cy={y} r={9} fill="#120B08" stroke="#4A3A32" strokeWidth={2} />
          </g>
        ))}
        {/* Correa del bolso */}
        <path d="M410 520 C430 640 440 760 452 900" stroke="#7A5236" strokeWidth={16} fill="none" />
        {/* Blusa y cuello de pelo */}
        <path d="M262 470 L300 560 L338 470 Z" fill="#F3EEE4" />
        <path d="M190 515 C215 470 250 465 272 482 C258 520 250 560 262 610 C230 585 200 560 190 515 Z" fill="url(#rp-cuello)" />
        <path d="M410 515 C385 470 350 465 328 482 C342 520 350 560 338 610 C370 585 400 560 410 515 Z" fill="url(#rp-cuello)" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${200 + i * 15} ${505 + (i % 3) * 8} l${i % 2 ? 6 : -6} ${14}`} stroke="#B48B66" strokeWidth={2.5} opacity={0.7} strokeLinecap="round" />
        ))}
        {/* Micrófono de solapa IL */}
        <g transform="translate(244 560)">
          <rect x={-4} y={-2} width={8} height={26} rx={3} fill="#222" />
          <rect x={-16} y={18} width={32} height={26} rx={7} fill={C.azul} stroke="#fff" strokeWidth={2} />
          <text x={0} y={37} textAnchor="middle" fontFamily={F.titular} fontWeight={900} fontSize={16} fill="#fff">
            IL
          </text>
        </g>
        {/* Brazo derecho del personaje (izquierda de la imagen) gesticulando */}
        <g transform={`rotate(${brazoD} 205 560)`}>
          <path d="M205 545 C160 600 150 680 170 740 L215 730 C205 680 215 620 238 580 Z" fill="url(#rp-abrigo)" />
          <g transform={`rotate(${manoI} 192 742)`}>
            <path d="M168 738 C160 770 170 800 196 806 C222 810 232 786 226 760 L216 736 Z" fill="url(#rp-piel)" />
            <path d="M200 806 C214 812 228 806 236 794" stroke="#C68863" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
          <rect x={160} y={718} width={64} height={22} rx={10} fill="#3A2C27" />
        </g>
        {/* Brazo izquierdo con mano abierta */}
        <g transform={`rotate(${12 + Math.sin(f / 15) * 5 - gesto * 18} 395 560)`}>
          <path d="M395 545 C440 600 452 680 432 750 L388 740 C398 690 388 620 362 580 Z" fill="url(#rp-abrigo)" />
          <path d="M392 748 C382 780 392 812 418 814 C446 816 452 786 444 760 Z" fill="url(#rp-piel)" />
          <path d="M420 814 l-4 22 M430 812 l2 22 M440 806 l8 18" stroke="#E1A882" strokeWidth={9} strokeLinecap="round" />
          <rect x={382} y={728} width={66} height={22} rx={10} fill="#3A2C27" />
        </g>
      </g>
      {/* Cabeza */}
      <g transform={`rotate(${cab} 300 420) translate(0 ${resp * 0.6})`}>
        <path d="M282 400 L318 400 L322 480 L278 480 Z" fill="#D9A07C" />
        <path d="M168 250 C160 140 240 90 305 92 C380 94 448 150 440 255 C452 300 446 360 420 390 L392 330 L208 330 L182 392 C160 360 158 300 168 250 Z" fill="url(#rp-pelo)" />
        <ellipse cx={302} cy={285} rx={108} ry={128} fill="url(#rp-piel)" />
        <ellipse cx={196} cy={292} rx={16} ry={26} fill="#E1A882" />
        <ellipse cx={408} cy={292} rx={16} ry={26} fill="#E1A882" />
        <circle cx={196} cy={322} r={7} fill="none" stroke={C.azul} strokeWidth={4} />
        <circle cx={408} cy={322} r={7} fill="none" stroke={C.azul} strokeWidth={4} />
        {/* Flequillo */}
        <path d="M196 240 C210 170 270 150 330 160 C380 168 412 200 414 250 C380 210 330 200 290 214 C250 228 220 236 196 240 Z" fill="url(#rp-pelo)" />
        {/* Ojos */}
        {[255, 349].map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={290} rx={25} ry={28 * (1 - parpado * 0.95)} fill="#fff" />
            <circle cx={x + ojoX} cy={293} r={16 * (1 - parpado)} fill="url(#rp-ojo)" />
            <circle cx={x + ojoX + 5} cy={286} r={5 * (1 - parpado)} fill="#fff" />
            <path d={`M${x - 30} ${256 - boca * 4 - (i ? 2 : 0)} Q${x} ${242 - boca * 6} ${x + 30} ${258 - boca * 3}`} stroke="#3A2418" strokeWidth={7} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M300 300 C296 320 292 330 300 336" stroke="#B9785A" strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={240} cy={330} rx={20} ry={11} fill="#F08C8C" opacity={0.35} />
        <ellipse cx={366} cy={330} rx={20} ry={11} fill="#F08C8C" opacity={0.35} />
        {/* Boca */}
        <path d={`M268 360 Q302 ${366 + boca * 30} 336 360 Q302 ${362 + boca * 8} 268 360 Z`} fill="#7A2E2E" />
        <path d={`M268 360 Q302 352 336 360`} stroke="#B5524F" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Calle de fondo inspirada en la escena del parquímetro (desenfocada). */
export const CalleFondo: React.FC<{ readonly desenfoque?: number }> = ({ desenfoque = 9 }) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", filter: `blur(${desenfoque}px)` }}>
      <defs>
        <linearGradient id="cf-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C9D3DC" />
          <stop offset="100%" stopColor="#E9ECEE" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cf-cielo)" />
      <path d="M-40 700 L60 300 C120 180 200 140 260 220 C300 280 330 420 420 560 L480 700 Z" fill="#7F8C7A" />
      <path d="M60 300 C120 180 200 140 260 220 L230 420 Z" fill="#9AA493" />
      <rect x={430} y={0} width={240} height={760} fill="#F2F0EA" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={455} y={40 + i * 80} width={40} height={50} fill="#8A6B5A" opacity={0.7} />
      ))}
      <circle cx={850} cy={250} r={260} fill="#3C5A3A" />
      <circle cx={1000} cy={430} r={200} fill="#2F4A30" />
      <rect x={360} y={760} width={1080} height={1160} fill="#B9BCBD" />
      <rect x={0} y={1600} width={1080} height={320} fill="#A8A9A6" />
      <rect x={0} y={1590} width={1080} height={22} fill="#E3C23A" />
      <rect x={520} y={640} width={190} height={210} rx={14} fill="#8E9493" />
      <rect x={720} y={600} width={170} height={250} rx={14} fill="#4E9B5B" />
      <rect x={880} y={520} width={220} height={330} fill="#D6453B" />
      <ellipse cx={940} cy={880} rx={80} ry={50} fill="#2A2D33" />
      <rect x={600} y={740} width={150} height={80} rx={20} fill="#C3242A" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={760 + i * 90} y={1020} width={60} height={160} fill="#F4F4F2" opacity={0.85} />
      ))}
    </svg>
  </AbsoluteFill>
);

/** Parquímetro azul (genérico, sin marcas). */
export const Parquimetro: React.FC<{ readonly pantalla?: string; readonly brillo?: number }> = ({ pantalla = "", brillo = 0 }) => (
  <svg viewBox="0 0 300 1100" width="100%" height="100%">
    <defs>
      <linearGradient id="pq-cuerpo" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0E2F8E" />
        <stop offset="45%" stopColor="#2152D6" />
        <stop offset="100%" stopColor="#0B2577" />
      </linearGradient>
    </defs>
    <rect x={20} y={20} width={260} height={1080} rx={22} fill="url(#pq-cuerpo)" />
    <rect x={12} y={0} width={276} height={60} rx={16} fill="#0B2577" />
    <rect x={55} y={150} width={190} height={480} rx={14} fill="#C8CDD3" stroke="#8B939C" strokeWidth={4} />
    <rect x={75} y={175} width={150} height={95} rx={8} fill="#0D2A2A" />
    <text x={150} y={238} textAnchor="middle" fontFamily={F.titular} fontWeight={800} fontSize={44} fill={brillo > 0 ? C.verde : "#7DF0C0"}>
      {pantalla}
    </text>
    <rect x={75} y={290} width={70} height={46} rx={6} fill={C.azul} />
    <text x={110} y={322} textAnchor="middle" fontFamily={F.titular} fontWeight={900} fontSize={28} fill="#fff">
      P
    </text>
    <circle cx={190} cy={313} r={18} fill="#2B2F35" />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={85 + (i % 4) * 34} y={380 + Math.floor(i / 4) * 40} width={26} height={28} rx={5} fill="#E9ECEF" stroke="#9AA2AB" />
    ))}
    <rect x={85} y={530} width={130} height={20} rx={6} fill="#30363D" />
    <rect x={70} y={680} width={160} height={260} rx={10} fill="#0B2577" stroke="#06185A" strokeWidth={4} />
  </svg>
);

/* ───────────── Textos ───────────── */

export const Etiqueta: React.FC<{ readonly texto: string; readonly color?: string; readonly fondo?: string; readonly e?: number }> = ({ texto, color = C.marino, fondo = C.amarillo, e = 1 }) => (
  <div style={{ display: "inline-block", alignSelf: "flex-start", fontFamily: F.rotulo, fontWeight: 800, fontSize: 28, letterSpacing: 3, color, background: fondo, padding: "8px 18px", borderRadius: 8, textTransform: "uppercase", transform: `scale(${e})`, transformOrigin: "left center" }}>{texto}</div>
);

/** Texto que entra palabra a palabra. */
export const Cinetico: React.FC<{ readonly texto: string; readonly f: number; readonly en: number; readonly size?: number; readonly color?: string; readonly acento?: string; readonly paso?: number; readonly align?: "left" | "center" }> = ({ texto, f, en, size = 92, color = C.blanco, acento, paso = 3, align = "left" }) => {
  const palabras = texto.split(" ");
  return (
    <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: size, lineHeight: 1.0, color, textTransform: "uppercase", letterSpacing: -1, textAlign: align, textShadow: "0 6px 26px rgba(3,18,61,0.45)" }}>
      {palabras.map((w, i) => {
        const e = p(f, en + i * paso, en + i * paso + 9, salto);
        const marcada = acento && w.startsWith("*");
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: Math.min(1, e * 1.6), transform: `translateY(${(1 - e) * 40}px) scale(${0.85 + 0.15 * e})`, color: marcada ? acento : undefined }}>
            {w.replace(/^\*/, "")}
          </span>
        );
      })}
    </div>
  );
};

export const Fuente: React.FC<{ readonly texto: string; readonly op?: number; readonly top?: number }> = ({ texto, op = 1, top = 1330 }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, fontFamily: F.texto, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.78)", opacity: op, lineHeight: 1.3 }}>{texto}</div>
);
