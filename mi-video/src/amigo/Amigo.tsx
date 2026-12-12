/**
 * Amigo Invisible Linense — vídeo explicativo (1080 × 1920, 30 fps, ≈ 54 s).
 * Interfaz ficticia con el estilo de la web (Fraunces + Plus Jakarta Sans, crema, terracota, tinta).
 * Solo se muestran las funciones que nombra el guion.
 */
import type { Caption } from "@remotion/captions";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { MARCA } from "../marca/marca";
import { ESCENAS, type EscenaId } from "./config";
import datos from "./locucion-tiempos.json";

export const A = {
  crema: "#F7F1E8",
  arena: "#EFE3D0",
  papel: "#FFFBF5",
  tinta: "#14213D",
  terracota: "#B5452D",
  naranja: "#E8955A",
  oro: "#D9A441",
  verde: "#4F7A5E",
  mar: "#3E7FA6",
  gris: "#8A8578",
} as const;
const SERIF = "Fraunces";
const SANS = "Plus Jakarta Sans";
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-italic.woff2"), weight: "400", style: "italic" });
for (const w of ["500", "700", "800"]) loadFont({ family: SANS, url: staticFile(`amigo/fonts/plus-jakarta-sans-latin-${w}-normal.woff2`), weight: w });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
const muelle = Easing.bezier(0.3, 1.45, 0.6, 1);
const p = (f: number, a: number, b: number, e = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 4, maxCaracteresSubtitulo: 26 });
export const duracionAmigo = tiempos.duracionTotal();
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

/* ---------- Fondo: La Línea en Navidad, sin recargar ---------- */

const Guirnalda: React.FC<{ readonly y: number; readonly f: number; readonly fase?: number }> = ({ y, f, fase = 0 }) => (
  <g>
    <path d={`M -20 ${y} Q 270 ${y + 70} 540 ${y + 10} T 1100 ${y}`} stroke="#5B5447" strokeWidth={2.5} fill="none" opacity={0.6} />
    {Array.from({ length: 15 }).map((_, i) => {
      const x = -10 + i * 78;
      const t = x / 1100;
      const yy = y + Math.sin(t * Math.PI * 2) * 30 + 30 * (1 - Math.abs(t * 2 - 1)) * 0.4;
      const on = 0.55 + 0.45 * Math.sin(f / 9 + i * 1.7 + fase);
      const col = [A.oro, A.terracota, "#F3D27A", A.verde][i % 4];
      return (
        <g key={i}>
          <circle cx={x} cy={yy + 14} r={18} fill={col} opacity={0.18 * on} />
          <ellipse cx={x} cy={yy + 14} rx={7} ry={10} fill={col} opacity={0.6 + 0.4 * on} />
        </g>
      );
    })}
  </g>
);

/** Paraguas suspendidos (decoración de calle). */
const Paraguas: React.FC<{ readonly f: number }> = ({ f }) => (
  <g>
    {[
      { x: 120, y: 110, c: A.terracota, s: 1 },
      { x: 330, y: 60, c: A.oro, s: 0.8 },
      { x: 760, y: 70, c: A.verde, s: 0.85 },
      { x: 960, y: 120, c: A.mar, s: 1 },
    ].map((u, i) => (
      <g key={i} transform={`translate(${u.x} ${u.y + Math.sin(f / 30 + i) * 6}) rotate(${Math.sin(f / 40 + i) * 4}) scale(${u.s})`} opacity={0.85}>
        <line x1={0} y1={-80} x2={0} y2={-10} stroke="#5B5447" strokeWidth={2} />
        <path d="M -60 0 Q -60 -52 0 -56 Q 60 -52 60 0 Q 45 -10 30 0 Q 15 -10 0 0 Q -15 -10 -30 0 Q -45 -10 -60 0 Z" fill={u.c} />
        <path d="M 0 -56 L 0 22 Q 0 32 -10 30" stroke="#5B5447" strokeWidth={3} fill="none" />
      </g>
    ))}
  </g>
);

/** Peñón y mar en línea fina, al pie de la pantalla. */
const Horizonte: React.FC<{ readonly f: number; readonly fuerza?: number }> = ({ f, fuerza = 1 }) => (
  <g opacity={0.55 * fuerza}>
    <path d="M 560 1800 L 620 1770 C 660 1700 700 1620 760 1580 L 778 1574 L 790 1580 C 860 1610 940 1640 1000 1700 C 1040 1740 1070 1770 1100 1800 Z" fill="#D9CDB6" stroke={A.tinta} strokeWidth={2.5} />
    <path d="M 778 1574 C 850 1600 950 1650 1100 1780" stroke={A.verde} strokeWidth={5} fill="none" opacity={0.6} />
    <rect x={-20} y={1800} width={1120} height={140} fill="#BFD3DC" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${((i * 160 + f * 0.6) % 1240) - 80} ${1830 + (i % 3) * 30} q 18 -6 36 0 t 36 0`} stroke={A.papel} strokeWidth={3} fill="none" />
    ))}
  </g>
);

const Fondo: React.FC<{ readonly children?: React.ReactNode; readonly horizonte?: number }> = ({ children, horizonte = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: A.crema }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 40%, #FBE9D6 0%, rgba(247,241,232,0) 70%)" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Paraguas f={f} />
        <Guirnalda y={20} f={f} />
        <Horizonte f={f} fuerza={horizonte} />
        {Array.from({ length: 16 }).map((_, i) => (
          <circle key={i} cx={(random(`n${i}`) * 1100 + Math.sin(f / 50 + i) * 20) % 1100} cy={(random(`m${i}`) * 1900 + f * (0.6 + random(`v${i}`))) % 1920} r={2 + random(`r${i}`) * 3} fill={A.oro} opacity={0.35} />
        ))}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Titular grande ---------- */

/** Titular en Fraunces; `*palabra*` va en cursiva terracota. */
const Titular: React.FC<{ readonly texto: string; readonly desde: number; readonly y?: number; readonly tam?: number; readonly hasta?: number }> = ({ texto, desde, y = 200, tam = 86, hasta = Infinity }) => {
  const f = useCurrentFrame();
  const e = p(f, desde, desde + 14);
  const sal = hasta === Infinity ? 0 : p(f, hasta - 8, hasta);
  const partes = texto.split("*");
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 70, paddingRight: 70, opacity: e * (1 - sal) }}>
      <div style={{ fontFamily: SERIF, fontWeight: 400, fontSize: tam, lineHeight: 1.08, color: A.tinta, textAlign: "center", letterSpacing: -1, transform: `translateY(${(1 - e) * 26}px)` }}>
        {partes.map((t, i) =>
          i % 2 ? (
            <span key={i} style={{ fontStyle: "italic", color: A.terracota }}>
              {t}
            </span>
          ) : (
            <span key={i}>{t}</span>
          ),
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Teléfono con la interfaz ficticia ---------- */

const PANT = { x: 270, y: 470, w: 540, h: 1170 } as const;
const K = PANT.w / 390;

const Telefono: React.FC<{ readonly children: React.ReactNode; readonly entra?: number; readonly zoom?: { x: number; y: number; z: number } }> = ({ children, entra = 1, zoom = { x: 540, y: 1055, z: 1 } }) => (
  <AbsoluteFill style={{ transform: `translateY(${(1 - entra) * 1100}px) translate(540px, 1055px) scale(${zoom.z}) translate(${-zoom.x}px, ${-zoom.y}px)`, transformOrigin: "0 0" }}>
    <div style={{ position: "absolute", left: PANT.x - 18, top: PANT.y - 18, width: PANT.w + 36, height: PANT.h + 36, borderRadius: 78, background: "#1E2433", boxShadow: "0 40px 90px rgba(20,33,61,0.28)" }} />
    <div style={{ position: "absolute", left: PANT.x, top: PANT.y, width: PANT.w, height: PANT.h, borderRadius: 62, overflow: "hidden", background: A.crema }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: PANT.h / K, transform: `scale(${K})`, transformOrigin: "0 0", fontFamily: SANS, color: A.tinta }}>
        {/* barra de estado */}
        <div style={{ height: 44, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 30px", fontSize: 14, fontWeight: 700 }}>
          <span>9:41</span>
          <span style={{ letterSpacing: 2 }}>●●● ▮</span>
        </div>
        <div style={{ position: "absolute", left: 140, top: 10, width: 110, height: 30, borderRadius: 16, background: "#000" }} />
        {/* cabecera */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 18px 12px", borderBottom: "1px solid #E5D9C6" }}>
          <svg width={30} height={34} viewBox="0 0 38 44">
            <defs>
              <linearGradient id="cielo-logo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F5E3CF" />
                <stop offset="1" stopColor="#E8955A" />
              </linearGradient>
            </defs>
            <rect width={38} height={44} rx={6} fill="url(#cielo-logo)" />
            <path d="M 4 40 L 9 34 C 13 26 17 20 22 18 L 24 18 C 28 22 32 28 36 40 Z" fill={A.tinta} />
          </svg>
          <div style={{ lineHeight: 1.05 }}>
            <div style={{ fontFamily: SERIF, fontSize: 15 }}>El Gran Amigo</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 15 }}>Invisible Linense</div>
          </div>
        </div>
        <div style={{ position: "relative" }}>{children}</div>
      </div>
    </div>
  </AbsoluteFill>
);

/** Dedo que toca (coordenadas en px CSS del móvil, bajo la cabecera). */
const Toque: React.FC<{ readonly x: number; readonly y: number; readonly en: number }> = ({ x, y, en }) => {
  const f = useCurrentFrame();
  if (f < en - 14 || f > en + 20) return null;
  const llega = p(f, en - 14, en - 1);
  const sale = p(f, en + 8, en + 20);
  const onda = p(f, en - 1, en + 14);
  const cx = x + (1 - llega) * 60 + sale * 50;
  const cy = y + (1 - llega) * 220 + sale * 200;
  return (
    <>
      {f >= en - 1 ? <div style={{ position: "absolute", left: x - 8 - 30 * onda, top: y - 8 - 30 * onda, width: 16 + 60 * onda, height: 16 + 60 * onda, borderRadius: "50%", border: `3px solid ${A.terracota}`, opacity: 1 - onda }} /> : null}
      <svg width={90} height={240} viewBox="0 0 160 420" style={{ position: "absolute", left: cx - 29, top: cy - 15, opacity: Math.min(llega * 2, 1 - sale), transform: `rotate(-12deg) scale(${f >= en - 2 && f <= en + 3 ? 0.92 : 1})`, transformOrigin: "29px 15px", filter: "drop-shadow(0 10px 14px rgba(20,33,61,0.25))" }}>
        <path d="M 22 40 C 22 10 82 10 82 40 L 86 230 C 120 240 150 270 150 320 L 150 420 L 10 420 L 12 300 C 12 270 18 250 22 230 Z" fill="#E9BB97" stroke="#B98A68" strokeWidth={4} />
        <path d="M 34 34 C 34 18 70 18 70 34 L 70 62 C 60 70 44 70 34 62 Z" fill="#F8DCC8" stroke="#B98A68" strokeWidth={3} />
      </svg>
    </>
  );
};

const Boton: React.FC<{ readonly texto: string; readonly pulsado?: boolean; readonly ancho?: string | number; readonly secundario?: boolean }> = ({ texto, pulsado = false, ancho = "100%", secundario = false }) => (
  <div style={{ width: ancho, padding: "14px 18px", borderRadius: 999, background: secundario ? "transparent" : A.terracota, color: secundario ? A.terracota : "#fff", border: `2px solid ${A.terracota}`, fontWeight: 800, fontSize: 17, textAlign: "center", transform: `scale(${pulsado ? 0.95 : 1})`, boxShadow: secundario ? "none" : "0 6px 16px rgba(181,69,45,0.25)" }}>{texto}</div>
);

const Tarjeta: React.FC<{ readonly children: React.ReactNode; readonly activa?: number; readonly estilo?: React.CSSProperties }> = ({ children, activa = 0, estilo }) => (
  <div style={{ background: A.papel, borderRadius: 18, padding: 16, border: `2px solid ${activa > 0.5 ? A.terracota : "#EADFCC"}`, boxShadow: activa > 0.5 ? "0 10px 24px rgba(181,69,45,0.2)" : "0 4px 10px rgba(20,33,61,0.06)", transform: `scale(${1 + activa * 0.04})`, ...estilo }}>{children}</div>
);

/* ---------- Escenas ---------- */

const Gancho: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const abre = p(f, 4, 30, suave);
  const carta = p(f, 18, 44, muelle);
  return (
    <Fondo>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 1180) scale(${1.05 + f / 600})`}>
          <rect x={-330} y={-40} width={660} height={420} rx={18} fill="#F1E3CC" stroke="#CDB89A" strokeWidth={3} />
          {/* carta que sale */}
          <g transform={`translate(0 ${-carta * 330})`}>
            <rect x={-280} y={-200} width={560} height={420} rx={10} fill={A.papel} stroke="#E0D1B8" strokeWidth={2} />
            <text x={-230} y={-120} fontFamily={SERIF} fontStyle="italic" fontSize={44} fill={A.tinta}>
              Querida vecina,
            </text>
            {[0, 1, 2].map((i) => (
              <line key={i} x1={-230} y1={-50 + i * 60} x2={210 - i * 60} y2={-50 + i * 60} stroke="#E3D6C1" strokeWidth={4} strokeDasharray={`${p(f, 36 + i * 6, 50 + i * 6) * 500} 500`} />
            ))}
          </g>
          <path d="M -330 -40 L 330 -40 L 330 380 L -330 380 Z" fill="#F1E3CC" stroke="#CDB89A" strokeWidth={3} />
          <path d="M -330 380 L 0 150 L 330 380" fill="#EAD8BC" stroke="#CDB89A" strokeWidth={3} />
          <path d={`M -330 -40 L 0 ${-40 + 240 * (1 - abre * 2)} L 330 -40 Z`} fill="#E6D2B4" stroke="#CDB89A" strokeWidth={3} />
          <text x={-260} y={300} fontFamily={SANS} fontWeight={800} fontSize={20} fill={A.gris} letterSpacing={3}>
            PARA
          </text>
          <text x={-260} y={345} fontFamily={SERIF} fontStyle="italic" fontSize={40} fill={A.tinta}>
            Un vecino de La Línea
          </text>
          {carta > 0.6
            ? Array.from({ length: 10 }).map((_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r = 120 + (f - 30) * 6;
                return <path key={i} d="M 0 -12 L 4 -4 L 12 0 L 4 4 L 0 12 L -4 4 L -12 0 L -4 -4 Z" fill={A.oro} transform={`translate(${Math.cos(a) * r} ${-300 + Math.sin(a) * r * 0.6}) scale(${Math.max(0, 1.4 - (f - 30) / 30)})`} />;
              })
            : null}
        </g>
      </svg>
      <Titular texto="El regalo *no se compra.*" desde={2} y={250} tam={104} hasta={w(1) - 2} />
      <Titular texto="Se *prepara.*" desde={w(1) - 2} y={300} tam={150} />
    </Fondo>
  );
};

const MiEspacio: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T = w(0, "Preparar") + 4;
  const zoom = { x: 540, y: interpolate(f, [0, T, d], [1055, 1070, 1080], clamp), z: interpolate(f, [0, T, d], [1, 1.05, 1.06], clamp) };
  return (
    <Fondo horizonte={0.6}>
      <Telefono entra={p(f, 0, 14, suave)} zoom={zoom}>
        <div style={{ padding: "22px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.terracota }}>MI ESPACIO</div>
          <div style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1.1, marginTop: 8 }}>
            ¡Hola, <span style={{ fontStyle: "italic", color: A.terracota }}>linense!</span>
          </div>
          <div style={{ fontSize: 16, color: "#4A5368", marginTop: 10, lineHeight: 1.4 }}>Aquí preparas tu regalo para tu amigo invisible.</div>
          <Tarjeta estilo={{ marginTop: 22 }}>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.gris }}>TU REGALO</div>
            <div style={{ fontFamily: SERIF, fontSize: 24, marginTop: 6 }}>Todavía sin preparar</div>
            <div style={{ height: 8, borderRadius: 4, background: "#EFE3D0", marginTop: 14 }}>
              <div style={{ width: "8%", height: 8, borderRadius: 4, background: A.naranja }} />
            </div>
            <div style={{ marginTop: 18 }}>
              <Boton texto="Preparar mi regalo" pulsado={f >= T - 1 && f <= T + 4} />
            </div>
          </Tarjeta>
        </div>
        <Toque x={195} y={320} en={T} />
      </Telefono>
      <Titular texto="Entra en *Mi espacio*" desde={4} y={230} tam={88} />
    </Fondo>
  );
};

const OPCIONES = [
  { icono: "✉️", t: "Carta", palabra: "carta" },
  { icono: "🖼️", t: "Postal de La Línea", palabra: "postal" },
  { icono: "🎶", t: "Canción dedicada", palabra: "canción" },
  { icono: "📸", t: "Foto", palabra: "foto" },
  { icono: "📜", t: "Poema", palabra: "poema…" },
  { icono: "✨", t: "Sorpresa creativa", palabra: "sorpresa" },
];

const Opciones: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const enF = OPCIONES.map((o, i) => (i < 5 ? w(0, o.palabra) : w(1, o.palabra)));
  const T = w(1, "creativa") + 6;
  return (
    <Fondo horizonte={0.6}>
      <Telefono>
        <div style={{ padding: "20px 18px" }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.terracota }}>PREPARAR MI REGALO</div>
          <div style={{ fontFamily: SERIF, fontSize: 30, marginTop: 6 }}>¿Qué le preparas?</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 18 }}>
            {OPCIONES.map((o, i) => {
              const e = p(f, 2 + i * 3, 12 + i * 3, muelle);
              const activa = interpolate(f, [enF[i] - 3, enF[i] + 2, enF[i] + 22, enF[i] + 30], [0, 1, 1, i === 5 ? 1 : 0], clamp);
              return (
                <div key={o.t} style={{ opacity: e, transform: `translateY(${(1 - e) * 30}px)` }}>
                  <Tarjeta activa={activa} estilo={{ height: 132, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 34 }}>{o.icono}</div>
                    <div style={{ fontFamily: SERIF, fontSize: 21, lineHeight: 1.1 }}>{o.t}</div>
                  </Tarjeta>
                </div>
              );
            })}
          </div>
        </div>
        <Toque x={290} y={505} en={T} />
      </Telefono>
      <Titular texto="Elige *tu regalo*" desde={4} y={230} tam={92} />
    </Fondo>
  );
};

const Sorpresa: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fR = w(0, "receta");
  const fL = w(0, "lista");
  const fRec = w(0, "recomendación…");
  const fA = w(1, "adivinanza:");
  const T = w(1, "botón") - 2;
  const scroll = interpolate(f, [fA - 10, fA + 10], [0, 250], { ...clamp, easing: suave });
  const zoom = { x: 540, y: interpolate(f, [fA - 10, fA + 10, d], [1055, 1075, 1080], clamp), z: interpolate(f, [fA - 10, fA + 10, d], [1, 1.05, 1.06], clamp) };
  const respuesta = p(f, T + 2, T + 14, muelle);
  const entra = (fx: number) => p(f, fx - 6, fx + 8, muelle);
  return (
    <Fondo horizonte={0.6}>
      <Telefono zoom={zoom}>
        <div style={{ padding: "18px 18px", transform: `translateY(${-scroll}px)` }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.terracota }}>✨ SORPRESA CREATIVA</div>
          <div style={{ fontFamily: SERIF, fontSize: 28, marginTop: 6 }}>Ideas para empezar</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            <div style={{ opacity: entra(fR), transform: `translateX(${(1 - entra(fR)) * 80}px)` }}>
              <Tarjeta activa={interpolate(f, [fR, fR + 4, fL - 2, fL], [0, 1, 1, 0], clamp)}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>🍲 Receta con historia</div>
                <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 16, color: "#4A5368", marginTop: 6 }}>«Las tortillitas que hacía mi abuela cada Nochebuena…»</div>
              </Tarjeta>
            </div>
            <div style={{ opacity: entra(fL), transform: `translateX(${(1 - entra(fL)) * 80}px)` }}>
              <Tarjeta activa={interpolate(f, [fL, fL + 4, fRec - 2, fRec], [0, 1, 1, 0], clamp)}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>📝 Mi lista de 5 ideas para ti</div>
                <div style={{ fontSize: 14, color: "#4A5368", marginTop: 6, lineHeight: 1.5 }}>
                  1. Un paseo por Levante · 2. Ver el Peñón al atardecer · 3. Un café en la plaza · 4. Una canción de Navidad · 5. Llamar a quien echas de menos
                </div>
              </Tarjeta>
            </div>
            <div style={{ opacity: entra(fRec), transform: `translateX(${(1 - entra(fRec)) * 80}px)` }}>
              <Tarjeta activa={interpolate(f, [fRec, fRec + 4, fA - 2, fA], [0, 1, 1, 0], clamp)}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>💡 Te recomiendo…</div>
                <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 16, color: "#4A5368", marginTop: 6 }}>una película para ver en familia estas fiestas.</div>
              </Tarjeta>
            </div>
            <div style={{ opacity: entra(fA), transform: `translateX(${(1 - entra(fA)) * 80}px)` }}>
              <Tarjeta activa={f > fA ? 1 : 0}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>❓ Adivinanza</div>
                <div style={{ fontFamily: SERIF, fontSize: 19, marginTop: 8, lineHeight: 1.3 }}>
                  Soy de piedra y miro al mar;
                  <br />
                  desde La Línea me ves sin parar.
                  <br />
                  ¿Quién soy?
                </div>
                <div style={{ marginTop: 14, position: "relative", height: 52 }}>
                  <div style={{ position: "absolute", inset: 0, opacity: 1 - respuesta }}>
                    <Boton texto="Descubrir la respuesta" pulsado={f >= T - 1 && f <= T + 4} />
                  </div>
                  <div style={{ position: "absolute", inset: 0, opacity: respuesta, transform: `scale(${0.7 + respuesta * 0.3})`, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 999, background: "#F3E2C9", fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: A.terracota }}>
                    ¡El Peñón!
                  </div>
                </div>
              </Tarjeta>
            </div>
          </div>
        </div>
        <Toque x={195} y={790 - 250 + 18} en={T} />
      </Telefono>
      <Titular texto="Una *sorpresa creativa*" desde={4} y={230} tam={88} />
    </Fondo>
  );
};

const Dibujo: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fD = w(0, "dibujar,");
  const fS = w(0, "subir");
  const traza = p(f, fD - 4, fD + 30, Easing.inOut(Easing.quad));
  const sube = p(f, fS + 4, fS + 18, muelle);
  // corazón con una estrella
  const D = "M 195 330 C 120 270 90 220 120 180 C 145 148 185 160 195 195 C 205 160 245 148 270 180 C 300 220 270 270 195 330 Z";
  const largo = 900;
  const punta = { x: 120 + traza * 150, y: 180 + Math.sin(traza * Math.PI * 2) * 70 };
  return (
    <Fondo horizonte={0.6}>
      <Telefono>
        <div style={{ padding: "18px 18px" }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.terracota }}>DIBUJA O SUBE UNA IMAGEN</div>
          <div style={{ marginTop: 14, height: 380, borderRadius: 18, background: "#fff", border: "2px dashed #E0D1B8", position: "relative", overflow: "hidden" }}>
            <svg width={354} height={380} viewBox="0 70 390 380">
              <path d={D} fill="none" stroke={A.terracota} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${traza * largo} ${largo}`} />
            </svg>
            {sube > 0 ? (
              <div style={{ position: "absolute", inset: 0, background: A.crema, opacity: sube, transform: `scale(${0.6 + 0.4 * sube})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FotoIlustrada ancho={300} />
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <Boton texto="✏️ Dibujar" ancho="50%" secundario />
            <Boton texto="🖼️ Subir imagen" ancho="50%" pulsado={f >= fS - 1 && f <= fS + 4} />
          </div>
        </div>
        {traza > 0 && traza < 1 ? <Toque x={punta.x} y={punta.y + 40} en={f + 1} /> : null}
        <Toque x={290} y={500} en={fS} />
      </Telefono>
      <Titular texto="Dibuja o *sube una imagen*" desde={2} y={230} tam={84} />
      {d < 0 ? null : null}
    </Fondo>
  );
};

/** Foto ilustrada (el Peñón al atardecer) para la demostración. */
const FotoIlustrada: React.FC<{ readonly ancho: number }> = ({ ancho }) => (
  <svg width={ancho} height={ancho * 0.75} viewBox="0 0 400 300" style={{ borderRadius: 14, boxShadow: "0 8px 20px rgba(20,33,61,0.2)" }}>
    <defs>
      <linearGradient id="foto-cielo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F3C79B" />
        <stop offset="1" stopColor="#E8955A" />
      </linearGradient>
    </defs>
    <rect width={400} height={300} fill="url(#foto-cielo)" />
    <circle cx={110} cy={150} r={34} fill="#FCE6B8" />
    <path d="M 150 230 L 180 214 C 200 170 222 120 252 104 L 262 100 L 270 104 C 310 120 350 150 400 200 L 400 230 Z" fill="#6E5A4C" />
    <rect y={226} width={400} height={74} fill="#5E8FB0" />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${30 + i * 95} ${250 + (i % 2) * 18} q 15 -5 30 0 t 30 0`} stroke="#F7F1E8" strokeWidth={3} fill="none" />
    ))}
  </svg>
);

const Foto: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const fPriv = w(0, "privado");
  const fRevisa = w(0, "revisa");
  const fEntrega = w(0, "entregarse.");
  const f1 = w(1, "Si");
  const fPend = w(1, "pendiente");
  const candado = p(f, fPriv - 4, fPriv + 8, muelle);
  const estado = f < fRevisa - 2 ? 0 : f < fEntrega + 6 ? 1 : f < f1 - 2 ? 2 : 3;
  const giro = (f * 12) % 360;
  return (
    <Fondo horizonte={0.6}>
      <Telefono>
        <div style={{ padding: "18px 18px" }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.terracota }}>📸 FOTO</div>
          <div style={{ marginTop: 14, position: "relative", display: "flex", justifyContent: "center" }}>
            <FotoIlustrada ancho={354} />
            <div style={{ position: "absolute", right: 10, top: 10, display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 999, background: A.tinta, color: "#fff", fontWeight: 800, fontSize: 15, opacity: candado, transform: `scale(${0.6 + 0.4 * candado})` }}>🔒 Privada</div>
          </div>
          <Tarjeta estilo={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: A.gris }}>ESTADO DE TU FOTO</div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 800, minHeight: 30 }}>
              {estado === 0 ? <span style={{ color: A.gris }}>Guardada en privado</span> : null}
              {estado === 1 ? (
                <>
                  <span style={{ display: "inline-block", width: 18, height: 18, borderRadius: "50%", border: `3px solid ${A.naranja}`, borderTopColor: "transparent", transform: `rotate(${giro}deg)` }} />
                  <span>Revisando antes de entregarse…</span>
                </>
              ) : null}
              {estado === 2 ? <span style={{ color: A.verde }}>✓ Revisada</span> : null}
              {estado === 3 ? <span style={{ color: A.terracota, opacity: p(f, f1 - 2, f1 + 8), transform: `scale(${1 + 0.06 * p(f, fPend - 4, fPend + 4) * (1 - p(f, fPend + 8, fPend + 16))})` }}>⏳ Pendiente de revisión por InfoLinense</span> : null}
            </div>
            {estado === 3 ? <div style={{ fontSize: 14, color: "#4A5368", marginTop: 8, opacity: p(f, f1, f1 + 10) }}>La revisión automática no está disponible ahora mismo.</div> : null}
          </Tarjeta>
        </div>
      </Telefono>
      <Titular texto="Tu foto, *en privado*" desde={2} y={230} tam={92} />
    </Fondo>
  );
};

const Gratis: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const fG = w(0, "gratis.");
  const fC = w(1, "comprar");
  const fE = w(1, "enviar");
  const g = p(f, fG - 6, fG + 8, muelle);
  const tacha = (fx: number) => p(f, fx, fx + 10);
  return (
    <Fondo>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: A.gris, opacity: p(f, 0, 10) }}>PARTICIPAR Y REGALAR ES</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 230, color: A.terracota, lineHeight: 1.1, transform: `scale(${0.5 + 0.5 * g})`, opacity: g }}>gratis</div>
      </AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {[
          { x: 340, fx: fC, t: "Nada que comprar", icon: "carrito" },
          { x: 740, fx: fE, t: "Nada que enviar", icon: "caja" },
        ].map((it) => {
          const e = p(f, it.fx - 8, it.fx + 4, muelle);
          return (
            <g key={it.t} transform={`translate(${it.x} 1020) scale(${e})`} opacity={e}>
              <circle r={150} fill={A.papel} stroke="#E0D1B8" strokeWidth={4} />
              {it.icon === "carrito" ? (
                <g stroke={A.tinta} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M -80 -50 L -55 -50 L -30 40 L 60 40 L 80 -20 L -45 -20" />
                  <circle cx={-20} cy={70} r={10} />
                  <circle cx={50} cy={70} r={10} />
                </g>
              ) : (
                <g stroke={A.tinta} strokeWidth={10} fill="none" strokeLinejoin="round">
                  <path d="M -70 -30 L 0 -65 L 70 -30 L 70 50 L 0 85 L -70 50 Z M -70 -30 L 0 5 L 70 -30 M 0 5 L 0 85" />
                </g>
              )}
              <line x1={-110} y1={-110} x2={-110 + 220 * tacha(it.fx)} y2={-110 + 220 * tacha(it.fx)} stroke={A.terracota} strokeWidth={16} strokeLinecap="round" />
              <text y={215} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill={A.tinta}>
                {it.t}
              </text>
            </g>
          );
        })}
      </svg>
    </Fondo>
  );
};

const Cierre: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fRegala = w(0, "regala.");
  const f1 = w(1);
  const url = p(f, w(1, "persona.") + 4, w(1, "persona.") + 18, suave);
  const sube = p(f, 0, d, suave);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1C2A4A" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="noche-amigo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#14213D" />
            <stop offset="0.7" stopColor="#3B4A6E" />
            <stop offset="1" stopColor="#E8955A" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#noche-amigo)" />
        <g transform={`translate(0 ${60 - sube * 60})`}>
          <path d="M 200 1520 L 300 1470 C 380 1330 460 1190 560 1130 L 590 1120 L 610 1130 C 740 1190 880 1270 1100 1440 L 1100 1520 Z" fill="#2B3557" />
          <path d="M 590 1120 C 720 1180 880 1280 1100 1430" stroke="#41507A" strokeWidth={10} fill="none" />
          <rect x={-20} y={1515} width={1120} height={420} fill="#2C5B7A" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M ${((i * 110 + f) % 1200) - 60} ${1560 + (i % 4) * 60} q 20 -6 40 0 t 40 0`} stroke="#F3D27A" strokeWidth={3} fill="none" opacity={0.5} />
          ))}
          {/* la ciudad iluminada */}
          {Array.from({ length: 14 }).map((_, i) => (
            <g key={i}>
              <rect x={-20 + i * 80} y={1440 - (i % 3) * 40} width={76} height={80 + (i % 3) * 40} fill="#22304F" />
              {[0, 1].map((k) => (
                <rect key={k} x={-8 + i * 80 + k * 30} y={1460 - (i % 3) * 40} width={14} height={16} fill="#F3D27A" opacity={0.5 + 0.5 * Math.sin(f / 12 + i + k)} />
              ))}
            </g>
          ))}
        </g>
      </svg>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Paraguas f={f} />
        <Guirnalda y={20} f={f} fase={1} />
        <Guirnalda y={280} f={f} fase={2} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, paddingLeft: 70, paddingRight: 70, textAlign: "center" }}>
        <div style={{ fontFamily: SERIF, fontSize: 96, lineHeight: 1.06, color: "#FFF7EC", opacity: p(f, 2, 16), transform: `translateY(${(1 - p(f, 2, 16)) * 30}px)` }}>
          Esta Navidad, La Línea <span style={{ fontStyle: "italic", color: "#F3B27A", opacity: p(f, fRegala - 6, fRegala + 6) }}>se regala.</span>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: "#FFF7EC", marginTop: 50, opacity: p(f, f1 - 4, f1 + 10) }}>Elige una idea y prepara algo hecho para esa persona.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 420, opacity: url, transform: `translateY(${(1 - url) * 30}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: A.tinta, background: "#FFF7EC", padding: "18px 34px", borderRadius: 999 }}>
          infolinense.com/<span style={{ color: A.terracota }}>amigoinvisible</span>
        </div>
        <Img src={MARCA.logo} style={{ width: 300, marginTop: 34 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Subtítulos ---------- */

const Subtitulos: React.FC<{ readonly captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const ms = (frame / 30) * 1000;
  const paginas = useMemo(() => {
    const ps: Caption[][] = [];
    let act: Caption[] = [];
    for (const c of captions) {
      act.push(c);
      if (c.pageBreakAfter) {
        ps.push(act);
        act = [];
      }
    }
    if (act.length) ps.push(act);
    return ps;
  }, [captions]);
  const i = paginas.findIndex((pg, k) => {
    const sig = paginas[k + 1];
    const fin = Math.min(sig ? sig[0].startMs : Infinity, pg[pg.length - 1].endMs + 350);
    return ms >= pg[0].startMs && ms < fin;
  });
  if (i < 0) return null;
  const pag = paginas[i];
  const d = frame - (pag[0].startMs / 1000) * 30;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 90, paddingRight: 90 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: 1.25, textAlign: "center", color: "#FFF7EC", background: "rgba(20,33,61,0.88)", padding: "12px 26px 14px", borderRadius: 22, maxWidth: 900, opacity: interpolate(d, [0, 4], [0, 1], clamp) }}>
        {pag.map((c, k) => (
          <span key={k} style={{ whiteSpace: "pre", opacity: ms >= c.startMs ? 1 : 0.45 }}>
            {c.text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje ---------- */

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props>; readonly subs: boolean }[] = [
  { id: "gancho", C: Gancho, subs: false },
  { id: "espacio", C: MiEspacio, subs: true },
  { id: "opciones", C: Opciones, subs: true },
  { id: "sorpresa", C: Sorpresa, subs: true },
  { id: "dibujo", C: Dibujo, subs: true },
  { id: "foto", C: Foto, subs: true },
  { id: "gratis", C: Gratis, subs: false },
  { id: "cierre", C: Cierre, subs: false },
];

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.35, dur = 1.5 }) => (
  <Sequence from={Math.max(0, aFrames(en))} durationInFrames={aFrames(dur)} layout="none">
    <Audio src={staticFile(`amigo/${src}.mp3`)} volume={vol} />
  </Sequence>
);

export const AmigoInvisibleLinense: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const subsVisibles = PIEZAS.some((pz) => {
    const e = tiempos.getEscena(pz.id);
    return pz.subs && frame / fps >= e.inicio - 0.1 && frame / fps < e.fin;
  });
  const total = durationInFrames / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: A.crema }}>
      {PIEZAS.map(({ id, C }, k) => {
        const desde = k === 0 ? 0 : aFrames(tiempos.getEscena(id).inicio);
        const hasta = k === PIEZAS.length - 1 ? durationInFrames : aFrames(tiempos.getEscena(PIEZAS[k + 1].id).inicio);
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={fps}>
            <Fundido>
              <C d={hasta - desde} w={w} />
            </Fundido>
          </Sequence>
        );
      })}
      {subsVisibles ? <Subtitulos captions={captions} /> : null}

      <Audio name="Locución" src={staticFile("amigo/locucion.mp3")} />
      <Audio name="Música" src={staticFile("amigo/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.6, S("cierre", 0) - 0.5, S("cierre", 0) + 0.5, total - 1.5, total], [0, 0.2, 0.2, 0.32, 0.32, 0], clamp)} />
      <Sfx src="sobre" en={0.1} vol={0.45} />
      <Sfx src="brillo" en={1.0} vol={0.3} />
      <Sfx src="toque" en={S("espacio", 0, "Preparar", 0.1)} vol={0.4} dur={0.3} />
      {["carta", "postal", "canción", "foto", "poema…"].map((p0) => (
        <Sfx key={p0} src="pop" en={S("opciones", 0, p0)} vol={0.25} dur={0.6} />
      ))}
      <Sfx src="pop" en={S("opciones", 1, "sorpresa")} vol={0.25} dur={0.6} />
      <Sfx src="toque" en={S("opciones", 1, "creativa", 0.2)} vol={0.4} dur={0.3} />
      <Sfx src="deslizar" en={S("sorpresa", 0, "receta", -0.2)} vol={0.3} />
      <Sfx src="toque" en={S("sorpresa", 1, "botón", -0.07)} vol={0.4} dur={0.3} />
      <Sfx src="brillo" en={S("sorpresa", 1, "botón")} vol={0.35} />
      <Sfx src="toque" en={S("dibujo", 0, "subir")} vol={0.4} dur={0.3} />
      <Sfx src="pop" en={S("foto", 0, "privado")} vol={0.3} dur={0.6} />
      <Sfx src="brillo" en={S("gratis", 0, "gratis.")} vol={0.35} />
      <Sfx src="brillo" en={S("cierre", 0, "regala.")} vol={0.35} />
    </AbsoluteFill>
  );
};

const Fundido: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

/** Portada vertical. */
export const MiniaturaAmigo: React.FC = () => (
  <Fondo>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, paddingLeft: 70, paddingRight: 70, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: A.terracota }}>NAVIDAD 2026 · LA LÍNEA</div>
      <div style={{ fontFamily: SERIF, fontSize: 132, lineHeight: 1.02, color: A.tinta, marginTop: 30 }}>
        El regalo
        <br />
        <span style={{ fontStyle: "italic", color: A.terracota }}>no se compra.</span>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, lineHeight: 1.3, color: A.tinta, marginTop: 40 }}>Así preparas tu regalo en el Amigo Invisible Linense</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: "#fff", background: A.terracota, padding: "16px 34px", borderRadius: 999, marginTop: 50 }}>Gratis · Sin comprar nada</div>
    </AbsoluteFill>
  </Fondo>
);

