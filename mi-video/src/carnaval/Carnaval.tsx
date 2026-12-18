/**
 * Carnavalinense × InfoLinense — «Los protagonistas del Carnaval de la Concha Fina 2027» (PARTE 1).
 * 1080 × 1920, 30 fps. Termina EXACTAMENTE en «Y nuestra Diosa del Carnaval de la Concha Fina 2027 será…»,
 * sobre un fondo dorado animado que sigue en movimiento (sin fundido, sin créditos, sin cierre musical).
 *
 * CONTINUACIÓN (parte 2, la revelación):
 *  - Último fotograma de esta parte: FOTOGRAMA_FINAL (índice) — la parte 2 empieza en FOTOGRAMA_FINAL + 1.
 *  - Sin música de fondo (a petición): solo locución y efectos breves. Si se añade música, que sea sobre el vídeo ya unido.
 *  - El fondo dorado es <FondoSuspense t={...} />: para continuar sin saltos, renderizarlo en la parte 2 con
 *    t = SEGUNDO_FINAL + segundos transcurridos (es una función del tiempo, sin estado).
 */
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { crearTiempos, type DatosLocucion } from "../marca/guion";
import { FUENTE, MARCA } from "../marca/marca";
import { ESCENAS, type EscenaId } from "./config";
import datos from "./locucion-tiempos.json";

loadFont({ family: "Fraunces", url: staticFile("amigo/fonts/fraunces-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: "Fraunces", url: staticFile("amigo/fonts/fraunces-latin-400-italic.woff2"), weight: "400", style: "italic" });

const FPS = 30;
export const SEGUNDO_FINAL = 42.6;
export const DURACION_CARNAVAL = Math.round(SEGUNDO_FINAL * FPS); // 1278 fotogramas
export const FOTOGRAMA_FINAL = DURACION_CARNAVAL - 1; // 1277

export const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 1.03, maxCaracteresSubtitulo: 24 });
/** Fotograma (del vídeo principal) en que empieza la escena de suspense. */
export const INICIO_SUSPENSE = Math.round(tiempos.getEscena("suspense").inicio * 30);
export const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
export const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;
export const fr = (s: number) => Math.round(s * FPS);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
export const salto = Easing.bezier(0.3, 1.55, 0.55, 1);
export const golpe = Easing.bezier(0.7, 0, 0.2, 1);
export const p = (f: number, a: number, b: number, e: (t: number) => number = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const img = (n: string) => staticFile(`carnaval/${n}.png`);

export const CARNAVAL = ["#FFD23F", "#FF3E7F", "#3EC1FF", "#7CE04A", "#3A86FF", "#FF8A1E", "#FFFFFF"];
export const AZUL = "#0141EF";
export const AZUL_CLARO = "#3A86FF";
export const MARINO = "#01207A";
export const PLATA = ["#FFFFFF", "#DDE3EE", "#B9C3D6", "#8C98B0", "#EEF2F8"];
export const OROS = ["#FFF1B8", "#F6D36B", "#E3B04B", "#C9922E", "#FFFFFF"];
export const DISPLAY = FUENTE.display;

/* =========================================================
 * Recursos comunes
 * ======================================================= */

/** Confeti: lluvia continua (t en segundos) o explosión desde un punto. */
export const Confeti: React.FC<{ readonly n?: number; readonly colores?: readonly string[]; readonly semilla?: string; readonly estallido?: { x: number; y: number; t0: number }; readonly velocidad?: number; readonly t: number }> = ({
  n = 70,
  colores = CARNAVAL,
  semilla = "c",
  estallido,
  velocidad = 1,
  t,
}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = (k: string) => random(`${semilla}-${k}-${i}`);
      let x: number;
      let y: number;
      let op = 1;
      if (estallido) {
        const dt = t - estallido.t0;
        if (dt < 0) return null;
        const ang = -Math.PI / 2 + (r("a") - 0.5) * 2.2;
        const v = 900 + r("v") * 1400;
        x = estallido.x + Math.cos(ang) * v * dt * 0.8 + Math.sin(dt * 6 + i) * 20;
        y = estallido.y + Math.sin(ang) * v * dt + 1400 * dt * dt;
        op = interpolate(dt, [0, 0.1, 2.0, 2.6], [0, 1, 1, 0], clamp);
      } else {
        const vel = (140 + r("v") * 220) * velocidad;
        x = r("x") * 1080 + Math.sin(t * (1 + r("w") * 2) + i) * 40;
        y = ((r("y") * 2200 + t * vel) % 2200) - 140;
      }
      const giro = (t * (200 + r("g") * 500) + r("g0") * 360) % 360;
      const c = colores[Math.floor(r("c") * colores.length)];
      const forma = r("f");
      const tam = 10 + r("s") * 16;
      return (
        <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)})`} opacity={op}>
          {forma < 0.55 ? (
            <rect x={-tam / 2} y={-tam / 4} width={tam} height={tam / 2} fill={c} transform={`scale(1 ${Math.cos(t * 8 + i).toFixed(2)})`} />
          ) : forma < 0.8 ? (
            <circle r={tam / 3} fill={c} />
          ) : (
            <path d={`M ${-tam} 0 q ${tam / 2} ${-tam / 2} ${tam} 0 t ${tam} 0`} stroke={c} strokeWidth={4} fill="none" />
          )}
        </g>
      );
    })}
  </svg>
);

/** Serpentinas onduladas que cruzan la pantalla. */
const Serpentinas: React.FC<{ readonly t: number; readonly colores?: readonly string[]; readonly n?: number }> = ({ t, colores = CARNAVAL, n = 5 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const y0 = 200 + i * 360 + Math.sin(t + i) * 30;
      const fase = t * 2 + i;
      const d = Array.from({ length: 14 })
        .map((_, k) => {
          const x = -100 + k * 100;
          const y = y0 + Math.sin(k * 0.8 + fase) * 50 + k * 18;
          return `${k ? "L" : "M"} ${x} ${y.toFixed(1)}`;
        })
        .join(" ");
      return <path key={i} d={d} stroke={colores[i % colores.length]} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.55} strokeDasharray="1300" strokeDashoffset={1300 - ((t * 500 + i * 200) % 2600)} />;
    })}
  </svg>
);

/** Rayos giratorios de feria. */
export const Rayos: React.FC<{ readonly t: number; readonly colores: readonly string[]; readonly op?: number; readonly cy?: number }> = ({ t, colores, op = 0.35, cy = 900 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(540 ${cy}) rotate(${t * 12})`} opacity={op}>
      {Array.from({ length: 24 }).map((_, i) => {
        const a0 = (i / 24) * Math.PI * 2;
        const a1 = ((i + 0.5) / 24) * Math.PI * 2;
        return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 2000} ${Math.sin(a0) * 2000} L ${Math.cos(a1) * 2000} ${Math.sin(a1) * 2000} Z`} fill={colores[i % colores.length]} />;
      })}
    </g>
  </svg>
);

/** Barra de logos: Carnavalinense e InfoLinense, con el mismo peso. */
export const Logos: React.FC<{ readonly e: number; readonly arriba?: number }> = ({ e, arriba = 120 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: arriba, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 70px", opacity: e }}>
    <Img src={img("logo-carnavalinense")} style={{ height: 74, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.5))" }} />
    <Img src={MARCA.logo} style={{ height: 50, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.5))" }} />
  </div>
);

/** Texto cinético con contorno de color. */
export const Cinetico: React.FC<{ readonly texto: string; readonly e: number; readonly color?: string; readonly borde?: string; readonly tam?: number; readonly giro?: number; readonly fondo?: string }> = ({ texto, e, color = "#FFFFFF", borde = "#1A0B3A", tam = 64, giro = -3, fondo }) => (
  <div
    style={{
      fontFamily: DISPLAY,
      fontWeight: 900,
      fontSize: tam,
      lineHeight: 1,
      color,
      textTransform: "uppercase",
      letterSpacing: -1,
      WebkitTextStroke: fondo ? undefined : `${Math.round(tam / 9)}px ${borde}`,
      paintOrder: "stroke fill",
      background: fondo,
      padding: fondo ? "10px 22px 14px" : undefined,
      borderRadius: fondo ? 14 : undefined,
      transform: `scale(${lerp(0.2, 1, e)}) rotate(${giro * e}deg)`,
      opacity: Math.min(1, e * 3),
      textAlign: "center",
      boxShadow: fondo ? "0 10px 24px rgba(0,0,0,0.35)" : undefined,
    }}
  >
    {texto}
  </div>
);

/* =========================================================
 * Transición: franjas de colores en diagonal
 * ======================================================= */

export const Franjas: React.FC<{ readonly colores: readonly string[] }> = ({ colores }) => {
  const f = useCurrentFrame();
  const q = f / 16; // 0 → 1 cubre, 1 → 2 descubre
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {colores.map((c, i) => {
        const d = i * 0.06;
        const x = interpolate(q - d, [0, 1, 2], [-2600, -300, 2200], { ...clamp, easing: golpe });
        return <div key={i} style={{ position: "absolute", left: x, top: -600 + i * 0, width: 1700, height: 3200, background: c, transform: "rotate(18deg)", transformOrigin: "0 0", marginLeft: i * 160 }} />;
      })}
    </AbsoluteFill>
  );
};

/* =========================================================
 * 1. APERTURA
 * ======================================================= */

const Apertura: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const izq = p(f, 2, 16, salto);
  const der = p(f, 6, 20, salto);
  const x = p(f, 12, 22, salto);
  const tit = p(f, 18, 30, salto);
  const anio = p(f, 30, 42, salto);
  const prota = p(f, fr(S("apertura", 0, "protagonistas") - ini("apertura")) - 4, fr(S("apertura", 0, "protagonistas") - ini("apertura")) + 8, salto);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 45%, #3A86FF 0%, #0141EF 55%, #01207A 100%)" }}>
      <Rayos t={t} colores={["#FF3E7F", "#FFD23F", "#3EC1FF", "#7CE04A", "#3A86FF", "#FF8A1E"]} op={0.28} cy={880} />
      <Serpentinas t={t} />
      {/* logos frente a frente */}
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
        <Img src={img("logo-carnavalinense")} style={{ width: 380, transform: `translateX(${(1 - izq) * -700}px) rotate(${(1 - izq) * -20}deg)` }} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, color: "#FFD23F", transform: `scale(${x})` }}>×</div>
        <Img src={MARCA.logo} style={{ width: 300, transform: `translateX(${(1 - der) * 700}px) rotate(${(1 - der) * 20}deg)` }} />
      </div>
      {/* título */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 640 }}>
        <div style={{ transform: `scale(${lerp(2.2, 1, tit)})`, opacity: Math.min(1, tit * 3) }}>
          <Cinetico texto="Carnaval de la" e={1} tam={78} borde={MARINO} giro={0} />
        </div>
        <div style={{ marginTop: 12, transform: `scale(${lerp(2.2, 1, tit)}) rotate(-4deg)`, opacity: Math.min(1, tit * 3) }}>
          <Cinetico texto="Concha Fina" e={1} tam={132} color="#FFD23F" borde={MARINO} giro={0} />
        </div>
        <div style={{ marginTop: 18, transform: `translateY(${(1 - anio) * 200}px) scale(${lerp(0.3, 1, anio)})`, opacity: Math.min(1, anio * 3) }}>
          <Cinetico texto="2027" e={1} tam={210} color="#FF3E7F" borde="#FFFFFF" giro={0} />
        </div>
        <div style={{ marginTop: 26 }}>
          <Cinetico texto="Los protagonistas" e={prota} tam={64} fondo="#FFD23F" color={MARINO} giro={-3} />
        </div>
      </AbsoluteFill>
      <Confeti t={t} n={90} estallido={{ x: 120, y: 1950, t0: 0.5 }} semilla="ea" />
      <Confeti t={t} n={90} estallido={{ x: 960, y: 1950, t0: 0.6 }} semilla="eb" />
      <Confeti t={t} n={50} semilla="ap" />
    </AbsoluteFill>
  );
};

/* =========================================================
 * 2–4. PROTAGONISTAS: diseño original por capas, con profundidad
 * ======================================================= */

export type Persona = { readonly id: string; readonly color: string; readonly color2: string; readonly escena: EscenaId };

/** Lienzo del diseño (4:5) colocado en vertical: 1080 × 1350 desde y = 160. */
const LIENZO_Y = 160;
const Lienzo: React.FC<{ readonly src: string; readonly style?: React.CSSProperties; readonly recorte?: string }> = ({ src, style, recorte }) => (
  <Img src={src} style={{ position: "absolute", left: 0, top: LIENZO_Y, width: 1080, height: 1350, clipPath: recorte, ...style }} />
);

export const EscenaPersona: React.FC<{ readonly per: Persona; readonly d: number; readonly extras?: React.ReactNode }> = ({ per, d, extras }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const entra = p(f, 0, 18, golpe);
  const rec = p(f, 4, 26, salto);
  const tit = p(f, 8, 22, salto);
  const nom = p(f, 16, 30, salto);
  const deriva = interpolate(f, [0, d], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: per.color }}>
      {/* fondo (teatro) con zoom lento: plano más profundo */}
      <Img src={img(`${per.id}-fondo`)} style={{ position: "absolute", left: (1080 - 1536) / 2, top: 0, width: 1536, height: 1920, transform: `scale(${lerp(1.18, 1.05, entra) + deriva * 0.06}) translateY(${deriva * -20}px)`, filter: "saturate(1.15)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${per.color} 0%, ${per.color}EE 14%, ${per.color}55 34%, ${per.color}00 50%, ${per.color}33 68%, ${per.color}DD 84%, ${per.color2} 100%)` }} />
      <Rayos t={t} colores={["#FFFFFF", "#FFFFFF00"]} op={0.08} cy={700} />
      <Confeti t={t} n={34} semilla={`${per.id}-fondo`} velocidad={0.6} />
      {/* recorte de los protagonistas: plano medio, entra desde abajo y respira */}
      <Lienzo
        src={img(`${per.id}-recorte`)}
        style={{
          transform: `translateY(${(1 - rec) * 500 + deriva * -30}px) scale(${lerp(1.15, 1, rec) + Math.sin(t * 2) * 0.006})`,
          transformOrigin: "50% 100%",
          opacity: Math.min(1, rec * 2),
          filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.45))",
        }}
      />
      {/* textos del diseño: el título baja, los nombres suben */}
      <Lienzo src={img(`${per.id}-texto`)} recorte="inset(0 0 70% 0)" style={{ transform: `translateY(${(1 - tit) * -260}px) scale(${lerp(1.3, 1, tit)})`, transformOrigin: "50% 10%", opacity: Math.min(1, tit * 2), filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))" }} />
      <Lienzo src={img(`${per.id}-texto`)} recorte="inset(72% 0 0 0)" style={{ transform: `translateY(${(1 - nom) * 260}px)`, opacity: Math.min(1, nom * 2), filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }} />
      {extras}
      <Confeti t={t} n={26} semilla={`${per.id}-frente`} velocidad={1.3} />
    </AbsoluteFill>
  );
};

/** Corazón que late entre los pregoneros. */
const Corazon: React.FC<{ readonly e: number; readonly t: number }> = ({ e, t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(560 820) scale(${e * (1 + Math.sin(t * 9) * 0.06)})`} opacity={Math.min(1, e * 2)}>
      <path d="M 0 40 C -60 -10 -90 -60 -50 -90 C -20 -110 0 -80 0 -60 C 0 -80 20 -110 50 -90 C 90 -60 60 -10 0 40 Z" fill="#FF3E7F" stroke="#FFFFFF" strokeWidth={8} />
    </g>
  </svg>
);

/** Destellos dorados junto a la lámpara de Momo. */
const Lampara: React.FC<{ readonly t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 14 }).map((_, i) => {
      const k = (t * 0.8 + i / 14) % 1;
      const x = 330 + Math.sin(i * 7) * 60 + k * 40;
      const y = 1330 - k * 380;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${Math.sin(k * Math.PI)})`}>
          <path d="M 0 -16 L 3 -3 L 16 0 L 3 3 L 0 16 L -3 3 L -16 0 L -3 -3 Z" fill="#FFE27A" />
        </g>
      );
    })}
  </svg>
);

const PREGONEROS: Persona = { id: "pregoneros", color: AZUL, color2: AZUL_CLARO, escena: "pregoneros" };
const INFANTIL: Persona = { id: "infantil", color: "#1C7C60", color2: "#36937A", escena: "infantil" };
const MOMO: Persona = { id: "momo", color: "#BC5E74", color2: "#D16B86", escena: "momo" };

const Pregoneros: React.FC<{ readonly d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const a = fr(S("pregoneros", 0, "matrimonio") - ini("pregoneros"));
  const fin = fr(S("pregoneros", 1, "comparsistas") - ini("pregoneros"));
  const cor = p(f, a - 4, a + 8, salto) * (1 - p(f, fin, fin + 8));
  const chip = p(f, a - 2, a + 10, salto) * (1 - p(f, fin, fin + 8));
  return (
    <EscenaPersona
      per={PREGONEROS}
      d={d}
      extras={
        <>
          <Corazon e={cor} t={t} />
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 1000 }}>
            <Cinetico texto="Unidos por el Carnaval" e={chip} tam={50} fondo="#FFD23F" color={MARINO} giro={-4} />
          </AbsoluteFill>
        </>
      }
    />
  );
};

const Infantil: React.FC<{ readonly d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const a = fr(S("infantil", 0, "Volaoras,") - ini("infantil"));
  const b = fr(S("infantil", 0, "Falla.") - ini("infantil"));
  const c1 = p(f, a - 6, a + 6, salto) * (1 - p(f, b - 14, b - 6));
  const c2 = p(f, b - 8, b + 4, salto);
  return (
    <EscenaPersona
      per={INFANTIL}
      d={d}
      extras={
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 1020 }}>
          <div style={{ position: "absolute", top: 1020 }}>
            <Cinetico texto="Las Volaoras · chiriparsa infantil" e={c1} tam={42} fondo="#FFD23F" color="#0E4A38" giro={3} />
          </div>
          <div style={{ position: "absolute", top: 1020 }}>
            <Cinetico texto="¡Rumbo al Gran Teatro Falla!" e={c2} tam={48} fondo="#FF3E7F" color="#FFFFFF" giro={-3} />
          </div>
        </AbsoluteFill>
      }
    />
  );
};

const Momo: React.FC<{ readonly d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const a = fr(S("momo", 0, "comparsas") - ini("momo"));
  const b = fr(S("momo", 0, "chirigotas,") - ini("momo"));
  return (
    <EscenaPersona
      per={MOMO}
      d={d}
      extras={
        <>
          <Lampara t={t} />
          <div style={{ position: "absolute", left: 70, top: 1040 }}>
            <Cinetico texto="Comparsas" e={p(f, a - 4, a + 8, salto)} tam={46} fondo="#FFD23F" color="#6B1E36" giro={-6} />
          </div>
          <div style={{ position: "absolute", right: 70, top: 1120 }}>
            <Cinetico texto="Chirigotas" e={p(f, b - 4, b + 8, salto)} tam={46} fondo="#3EC1FF" color="#0B1E4A" giro={5} />
          </div>
        </>
      }
    />
  );
};

/* =========================================================
 * 5. VOLÁORES DE PLATA: azul y plata
 * ======================================================= */

const AZUL_PLATA = "#0D2156";
const textoPlata: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #E2E8F2 40%, #9AA6BD 55%, #F4F7FB 75%, #B7C1D3 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.45))",
};

/** Voláor (pez volador plateado del diseño, entero) que cruza volando. */
const Volaor: React.FC<{ readonly t: number; readonly t0: number; readonly y0: number; readonly dir?: 1 | -1; readonly escala?: number; readonly pequeno?: boolean; readonly arco?: number; readonly dur?: number }> = ({ t, t0, y0, dir = 1, escala = 1, pequeno = false, arco = 240, dur = 2.4 }) => {
  const k = (t - t0) / dur;
  if (k < 0 || k > 1) return null;
  const w = pequeno ? 379 : 755;
  const h = pequeno ? 289 : 571;
  const x = dir === 1 ? lerp(-w * escala - 40, 1080 + 40, k) : lerp(1080 + 40, -w * escala - 40, k);
  const y = y0 - Math.sin(k * Math.PI) * arco;
  const ang = Math.cos(k * Math.PI) * -14;
  return (
    <Img
      src={img(pequeno ? "volaor-pez-pequeno" : "volaor-pez-grande")}
      style={{ position: "absolute", left: x, top: y - (h * escala) / 2, width: w * escala, height: h * escala, transform: `scaleX(${dir === 1 ? -1 : 1}) rotate(${ang}deg) scaleY(${1 + Math.sin(t * 26) * 0.035})`, filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.45))" }}
    />
  );
};

/** Asteriscos plateados del diseño, dibujados en vector para que nunca queden cortados al girar. */
const Asteriscos: React.FC<{ readonly t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    {[
      [120, 300, 150],
      [960, 520, 190],
      [80, 1350, 210],
      [1000, 1550, 140],
      [560, 1780, 120],
      [880, 120, 110],
    ].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${t * (i % 2 ? 10 : -8) + i * 20}) scale(${1 + Math.sin(t * 1.5 + i) * 0.05})`} opacity={0.16}>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <rect key={k} x={-r * 0.16} y={-r} width={r * 0.32} height={r * 2} rx={r * 0.08} fill="#DDE3EE" transform={`rotate(${k * 30})`} />
        ))}
      </g>
    ))}
  </svg>
);

type Premiado = { readonly id: string; readonly capas: readonly string[]; readonly recorte?: string; readonly nombre: readonly string[]; readonly premio: string };
const PREMIADOS: readonly Premiado[] = [
  { id: "bau", capas: ["volaor-bau-collage"], recorte: "volaor-bau-recorte", nombre: ["“Bau” Miguel Ángel", "Bautista Crespo"], premio: "Voláor de Plata · Carnavalero en activo" },
  { id: "valdivia", capas: ["volaor-valdivia-collage"], recorte: "volaor-valdivia-recorte", nombre: ["Miguel Ángel", "Valdivia Brito"], premio: "Voláor de Plata · Carnavalero en descanso" },
  { id: "faeles", capas: ["volaor-faeles-foto"], nombre: ["Los Faeles"], premio: "Voláor de Plata póstumo · 1ª agrupación linense en el Falla" },
];

/** Tarjeta de un premiado: marco plateado del diseño, fotos dentro, recorte que sobresale y nombre en plata. */
const Tarjeta: React.FC<{ readonly pr: Premiado; readonly f: number; readonly dur: number }> = ({ pr, f, dur }) => {
  const t = f / FPS;
  const e = p(f, 0, 16, salto);
  const sal = p(f, dur - 8, dur, golpe);
  const brillo = ((f - 10) / 40) % 1.6;
  const cambio = pr.capas.length > 1 ? p(f, dur * 0.45, dur * 0.45 + 10) : 0;
  const nom = p(f, 8, 20, salto);
  const W = 1000;
  const H = 1250;
  return (
    <div style={{ position: "absolute", left: 40, top: 285, width: W, height: H, transform: `translateX(${(1 - e) * 1100 - sal * 1100}px) rotate(${(1 - e) * 8 - sal * 8}deg)` }}>
      <Img src={img("volaor-marco")} style={{ position: "absolute", inset: 0, width: W, height: H }} />
      {/* fotos dentro del marco (las capas del diseño ya vienen colocadas en su sitio) */}
      {pr.capas.map((c, i) => (
        <Img key={c} src={img(c)} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: i === 0 ? 1 : cambio, clipPath: "inset(0 0 30% 0)" }} />
      ))}
      {/* reflejo plateado que barre el marco */}
      <div style={{ position: "absolute", left: "7%", top: "6.5%", width: "86%", height: "69%", overflow: "hidden", mixBlendMode: "screen", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: -200, left: `${brillo * 100 - 30}%`, width: 120, height: 1400, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "rotate(20deg)" }} />
      </div>
      {pr.recorte ? <Img src={img(pr.recorte)} style={{ position: "absolute", inset: 0, width: W, height: H, transform: `translateY(${(1 - e) * 80}px) scale(${1 + Math.sin(t * 2) * 0.006})`, transformOrigin: "50% 70%", filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.5))" }} /> : null}
      {/* nombre */}
      <div style={{ position: "absolute", left: 40, right: 40, top: H * 0.765, opacity: Math.min(1, nom * 2), transform: `translateY(${(1 - nom) * 60}px)` }}>
        {pr.nombre.map((l) => (
          <div key={l} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: pr.nombre.length > 1 ? 66 : 92, lineHeight: 1.0, textTransform: "uppercase", letterSpacing: -1, ...textoPlata }}>
            {l}
          </div>
        ))}
        <div style={{ fontFamily: FUENTE.texto, fontWeight: 800, fontSize: 28, color: "#DCE6FF", marginTop: 12, letterSpacing: 1, textTransform: "uppercase" }}>{pr.premio}</div>
      </div>
    </div>
  );
};

const Volaores: React.FC<{ readonly d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i0 = ini("volaores");
  const marcas = [fr(S("volaores", 0, "Miguel") - i0) - 6, fr(S("volaores", 1) - i0) - 4, fr(S("volaores", 2) - i0) - 2, d + 12];
  const tit = p(f, 0, 14, salto);
  const titSal = p(f, marcas[0] - 4, marcas[0] + 6);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 40%, #1E3F8F 0%, ${AZUL_PLATA} 55%, #050F2E 100%)` }}>
      <Asteriscos t={t} />
      <Confeti t={t} n={60} colores={PLATA} semilla="plata" velocidad={0.8} />
      {/* título */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - titSal }}>
        <div style={{ transform: `scale(${lerp(2, 1, tit)})`, opacity: Math.min(1, tit * 2), textAlign: "center" }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 150, lineHeight: 0.95, textTransform: "uppercase", ...textoPlata }}>Voláores</div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, lineHeight: 0.95, textTransform: "uppercase", ...textoPlata }}>de Plata</div>
        </div>
      </AbsoluteFill>
      {/* rótulo fijo arriba mientras pasan las tarjetas */}
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: titSal, fontFamily: DISPLAY, fontWeight: 900, fontSize: 52, textTransform: "uppercase", letterSpacing: 2, ...textoPlata }}>Voláores de Plata 2027</div>
      {PREMIADOS.map((pr, i) => (
        <Sequence key={pr.id} from={marcas[i]} durationInFrames={marcas[i + 1] - marcas[i] + 8} layout="none">
          <Tarjeta pr={pr} f={f - marcas[i]} dur={marcas[i + 1] - marcas[i] + 8} />
        </Sequence>
      ))}
      {/* los voláores vuelan por zonas sin texto: bajo el título al principio y por la franja inferior entre tarjetas */}
      <Volaor t={t} t0={0} y0={1480} escala={0.7} arco={120} dur={Math.min(1.6, marcas[0] / FPS - 0.1)} />
      <Volaor t={t} t0={0.1} y0={560} dir={-1} pequeno escala={0.9} arco={90} dur={Math.min(1.5, marcas[0] / FPS - 0.2)} />
      <Volaor t={t} t0={marcas[1] / FPS - 0.9} y0={1800} dir={-1} escala={0.42} arco={60} />
      <Volaor t={t} t0={marcas[2] / FPS - 0.9} y0={1800} escala={0.42} arco={60} />
    </AbsoluteFill>
  );
};

/* =========================================================
 * 6. RECUPERACIÓN DE LA DIOSA: 1987 → 2027
 * ======================================================= */

/** Cifra que gira como un marcador mecánico de «de» a «a». */
export const Rodillo: React.FC<{ readonly de: string; readonly a: string; readonly e: number; readonly tam: number }> = ({ de, a, e, tam }) => (
  <div style={{ position: "relative", height: tam * 1.05, overflow: "hidden", display: "inline-block", width: tam * 0.62 }}>
    <div style={{ transform: `translateY(${-e * tam * 1.05}px)` }}>
      <div style={{ height: tam * 1.05 }}>{de}</div>
      <div style={{ height: tam * 1.05 }}>{a}</div>
    </div>
  </div>
);

const Diosa: React.FC<{ readonly d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i0 = ini("diosa");
  const aAniv = fr(S("diosa", 0, "aniversario") - i0);
  const aBaker = fr(S("diosa", 0, "Silvia") - i0);
  const aDiosa = fr(S("diosa", 0, "Diosa") - i0);
  const oro = p(f, 0, d * 0.8); // de sepia a oro brillante
  const giro = p(f, aAniv - 6, aAniv + 16, Easing.bezier(0.6, 0, 0.3, 1.2));
  const entra = p(f, 0, 14, salto);
  const cuarenta = p(f, aAniv + 6, aAniv + 20, salto);
  const baker = p(f, aBaker - 4, aBaker + 10) * (1 - p(f, aDiosa - 8, aDiosa));
  const diosa = p(f, aDiosa - 6, aDiosa + 10, salto);
  const TAM = 250;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(100% 70% at 50% 42%, ${oro > 0.5 ? "#7A5418" : "#4A3A26"} 0%, #2A1A06 70%, #140C02 100%)` }}>
      <AbsoluteFill style={{ background: "radial-gradient(100% 70% at 50% 42%, #D9A642 0%, #8A5E17 45%, #2B1A04 100%)", opacity: oro }} />
      <Rayos t={t * 0.5} colores={["#FFE9A8", "#FFE9A800"]} op={0.12 + 0.12 * oro} cy={760} />
      {/* marco art déco */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }} opacity={entra}>
        <rect x={70} y={300} width={940} height={1100} fill="none" stroke="#F6D36B" strokeWidth={3} strokeDasharray="4120" strokeDashoffset={4120 * (1 - entra)} />
        <rect x={92} y={322} width={896} height={1056} fill="none" stroke="#F6D36B" strokeOpacity={0.5} strokeWidth={1.5} />
        {[0, 1, 2, 3].map((k) => {
          const x = k % 2 ? 1010 : 70;
          const y = k < 2 ? 300 : 1400;
          return <path key={k} d="M -30 0 L 0 -30 L 30 0 L 0 30 Z" transform={`translate(${x} ${y})`} fill="#F6D36B" />;
        })}
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}>
        <div style={{ fontFamily: "Fraunces", fontStyle: "italic", fontSize: 56, color: "#FFF1B8", opacity: baker, transform: `translateY(${(1 - baker) * 20}px)`, height: 80 }}>Silvia Baker · 1987</div>
        {/* 1987 → 2027 */}
        <div style={{ display: "flex", fontFamily: "Fraunces", fontWeight: 600, fontSize: TAM, lineHeight: 1.05, color: "#FFE7A0", transform: `scale(${lerp(0.7, 1, entra)})`, opacity: entra, textShadow: `0 0 ${30 + 40 * oro}px rgba(255,210,110,${0.3 + 0.4 * oro})`, filter: `sepia(${1 - oro}) saturate(${0.6 + oro})` }}>
          <Rodillo de="1" a="2" e={giro} tam={TAM} />
          <Rodillo de="9" a="0" e={p(f, aAniv - 3, aAniv + 19, Easing.bezier(0.6, 0, 0.3, 1.2))} tam={TAM} />
          <Rodillo de="8" a="2" e={p(f, aAniv, aAniv + 22, Easing.bezier(0.6, 0, 0.3, 1.2))} tam={TAM} />
          <Rodillo de="7" a="7" e={0} tam={TAM} />
        </div>
        <div style={{ marginTop: 24, fontFamily: DISPLAY, fontWeight: 900, fontSize: 76, letterSpacing: 4, textTransform: "uppercase", background: "linear-gradient(180deg, #FFF6D0 0%, #F6D36B 45%, #B9862A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", transform: `scale(${lerp(0.4, 1, cuarenta)})`, opacity: cuarenta }}>
          40 años de historia
        </div>
        <div style={{ width: 600 * cuarenta, height: 3, background: "linear-gradient(90deg, transparent, #F6D36B, transparent)", marginTop: 22 }} />
        <div style={{ marginTop: 40, fontFamily: "Fraunces", fontStyle: "italic", fontSize: 78, color: "#FFF6D8", opacity: Math.min(1, diosa * 2), transform: `scale(${lerp(0.6, 1, diosa)})`, textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}>
          vuelve la Diosa del Carnaval
        </div>
      </AbsoluteFill>
      <Confeti t={t} n={50} colores={OROS} semilla="oro6" velocidad={-0.35} />
    </AbsoluteFill>
  );
};

/* =========================================================
 * 7. SUSPENSE: fondo dorado animado (continúa en la parte 2)
 * ======================================================= */

/** Fondo dorado vivo. Depende solo de t (segundos absolutos del vídeo): la parte 2 lo puede seguir sin saltos. */
export const FondoSuspense: React.FC<{ readonly t: number }> = ({ t }) => {
  const zoom = 1 + (t - 38) * 0.012;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 65% at 50% 44%, #FFE6A0 0%, #E8B64A 30%, #A8721D 62%, #4A2E07 100%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Rayos t={t * 1.6} colores={["#FFF4CC", "#FFF4CC00"]} op={0.35} cy={850} />
        {/* máscaras y estrellas de carnaval girando alrededor del centro */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 0.35;
            const x = 540 + Math.cos(a) * 430;
            const y = 850 + Math.sin(a) * 600;
            const s = 0.9 + Math.sin(t * 3 + i) * 0.1;
            return i % 2 ? (
              <g key={i} transform={`translate(${x} ${y}) rotate(${t * 40 + i * 30}) scale(${s})`} opacity={0.75}>
                <path d="M 0 -46 L 13 -13 L 46 0 L 13 13 L 0 46 L -13 13 L -46 0 L -13 -13 Z" fill="#FFF8DD" />
              </g>
            ) : (
              <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t + i) * 15}) scale(${s})`} opacity={0.7}>
                {/* antifaz */}
                <path d="M -70 -10 C -70 -40 -20 -40 0 -18 C 20 -40 70 -40 70 -10 C 70 25 30 30 0 12 C -30 30 -70 25 -70 -10 Z" fill="#FFF3C4" stroke="#8A5A12" strokeWidth={4} />
                <ellipse cx={-32} cy={-6} rx={16} ry={10} fill="#8A5A12" />
                <ellipse cx={32} cy={-6} rx={16} ry={10} fill="#8A5A12" />
              </g>
            );
          })}
          {/* medallón de luz: aquí aparecerá la Diosa */}
          <circle cx={540} cy={850} r={300 + Math.sin(t * 4) * 8} fill="none" stroke="#FFF8DD" strokeWidth={6} opacity={0.85} />
          <circle cx={540} cy={850} r={330 + Math.sin(t * 4 + 1) * 10} fill="none" stroke="#FFF8DD" strokeWidth={2} opacity={0.5} strokeDasharray="8 14" transform={`rotate(${t * 20} 540 850)`} />
          <circle cx={540} cy={850} r={290} fill="url(#luzCentro)" />
          <defs>
            <radialGradient id="luzCentro">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75 + Math.sin(t * 6) * 0.1} />
              <stop offset="1" stopColor="#FFF1B8" stopOpacity={0} />
            </radialGradient>
          </defs>
        </svg>
      </AbsoluteFill>
      {/* partículas doradas que suben */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 90 }).map((_, i) => {
          const v = 120 + random(`pv${i}`) * 260;
          const x = random(`px${i}`) * 1080 + Math.sin(t * 2 + i) * 18;
          const y = 2000 - ((random(`py${i}`) * 2100 + t * v) % 2100);
          const r = 2 + random(`pr${i}`) * 5;
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? "#FFF6D0" : "#FFFFFF"} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i))} />;
        })}
      </svg>
      <Confeti t={t} n={40} colores={OROS} semilla="oro7" velocidad={0.9} />
    </AbsoluteFill>
  );
};

export const Suspense: React.FC<{ readonly ocultarTexto?: number; readonly d?: number }> = ({ ocultarTexto = 0 }) => {
  const f = useCurrentFrame();
  const i0 = ini("suspense");
  const t = i0 + f / FPS;
  const palabras = ["Y nuestra", "Diosa del Carnaval", "de la Concha Fina 2027", "será…"];
  const anclas = [S("suspense", 0), S("suspense", 0, "Diosa"), S("suspense", 0, "Concha"), S("suspense", 0, "será")].map((s) => fr(s - i0));
  const entra = p(f, 0, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: entra }}>
        <FondoSuspense t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1230, opacity: 1 - ocultarTexto, transform: `translateY(${ocultarTexto * -60}px) scale(${1 + ocultarTexto * 0.25})` }}>
        {palabras.map((w, i) => {
          const e = p(f, anclas[i] - 4, anclas[i] + 8, salto);
          const ultima = i === palabras.length - 1;
          return (
            <div key={w} style={{ fontFamily: i === 1 ? "Fraunces" : DISPLAY, fontStyle: i === 1 ? "italic" : "normal", fontWeight: i === 1 ? 600 : 900, fontSize: ultima ? 120 : i === 1 ? 86 : 52, lineHeight: 1.08, color: ultima ? "#FFFFFF" : "#3A2205", textTransform: i === 1 ? "none" : "uppercase", opacity: Math.min(1, e * 2), transform: `scale(${lerp(0.5, 1, e) * (ultima ? 1 + Math.sin(f / 4) * 0.02 : 1)})`, textShadow: ultima ? "0 0 30px rgba(255,255,255,0.9), 0 6px 20px rgba(120,70,0,0.6)" : "0 2px 10px rgba(255,240,200,0.6)", WebkitTextStroke: ultima ? "4px #8A5A12" : undefined, paintOrder: "stroke fill" }}>
              {w}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * Subtítulos dinámicos (escenas 1–6; en la 7 el texto ya es protagonista)
 * ======================================================= */

export const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const caps = tiempos.subtitulos();
  const paginas: (typeof caps)[] = [];
  let act: typeof caps = [];
  for (const c of caps) {
    act.push(c);
    if (c.pageBreakAfter) {
      paginas.push(act);
      act = [];
    }
  }
  if (act.length) paginas.push(act);
  const i = paginas.findIndex((pg, k) => ms >= pg[0].startMs && ms < Math.min(paginas[k + 1]?.[0].startMs ?? Infinity, pg[pg.length - 1].endMs + 250));
  if (i < 0) return null;
  const pg = paginas[i];
  const d = frame - (pg[0].startMs / 1000) * FPS;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, paddingLeft: 80, paddingRight: 80 }}>
      <div style={{ textAlign: "center", lineHeight: 1.12, transform: `scale(${interpolate(d, [0, 4], [0.85, 1], clamp)})` }}>
        {pg.map((c, k) => {
          const activa = ms >= c.startMs && ms < c.endMs + 80;
          const dicha = ms >= c.startMs;
          return (
            <span key={k} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: activa ? "#FFD23F" : dicha ? "#FFFFFF" : "rgba(255,255,255,0.55)", WebkitTextStroke: "9px #01207A", paintOrder: "stroke fill", display: "inline-block", transform: `translateY(${activa ? -4 : 0}px)`, marginLeft: "0.2em", marginRight: "0.2em" }}>
              {c.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* =========================================================
 * Composición
 * ======================================================= */

export const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.35, dur = 1.5 }) => (
  <Sequence from={Math.max(0, fr(en))} durationInFrames={fr(dur)} layout="none">
    <Audio src={staticFile(`carnaval/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

export const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<{ readonly d: number }> }[] = [
  { id: "apertura", C: Apertura },
  { id: "pregoneros", C: Pregoneros },
  { id: "infantil", C: Infantil },
  { id: "momo", C: Momo },
  { id: "volaores", C: Volaores },
  { id: "diosa", C: Diosa },
  { id: "suspense", C: Suspense },
];

export const TRANSICION: Record<string, readonly string[]> = {
  pregoneros: ["#FFD23F", "#FF3E7F", AZUL],
  infantil: ["#FF8A1E", "#7CE04A", "#1C7C60"],
  momo: ["#3EC1FF", "#FFD23F", "#BC5E74"],
  volaores: ["#FFFFFF", "#B9C3D6", "#0D2156"],
  diosa: ["#FFF1B8", "#E3B04B", "#7A5418"],
};

export const CarnavalProtagonistas: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const logos = p(frame, fr(ini("pregoneros")), fr(ini("pregoneros")) + 12) * (1 - p(frame, fr(ini("suspense")) - 20, fr(ini("suspense"))));
  return (
    <AbsoluteFill style={{ backgroundColor: MARINO }}>
      {PIEZAS.map(({ id, C }, k) => {
        const desde = k === 0 ? 0 : fr(ini(id));
        const hasta = k === PIEZAS.length - 1 ? DURACION_CARNAVAL : fr(ini(PIEZAS[k + 1].id));
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={FPS}>
            <C d={hasta - desde} />
          </Sequence>
        );
      })}
      {Object.entries(TRANSICION).map(([id, cols]) => (
        <Sequence key={`tr-${id}`} name={`transición ${id}`} from={fr(ini(id as EscenaId)) - 16} durationInFrames={34}>
          <Franjas colores={cols} />
        </Sequence>
      ))}
      <Logos e={logos} />
      <Sequence name="Subtítulos" durationInFrames={fr(ini("suspense"))}>
        <Subtitulos />
      </Sequence>
      <Audio name="Locución" src={staticFile("carnaval/locucion.mp3")} />
      <Sfx src="confeti" en={0.45} vol={0.4} />
      <Sfx src="golpe" en={0.6} vol={0.35} />
      {Object.keys(TRANSICION).map((id) => (
        <Sfx key={id} src="whoosh" en={ini(id as EscenaId) - 0.45} vol={0.3} dur={1} />
      ))}
      <Sfx src="confeti" en={ini("pregoneros") + 0.1} vol={0.25} />
      <Sfx src="brillo" en={S("volaores", 0, "Miguel") - 0.2} vol={0.35} />
      <Sfx src="brillo" en={S("volaores", 1) - 0.15} vol={0.35} />
      <Sfx src="brillo" en={S("volaores", 2) - 0.1} vol={0.35} />
      <Sfx src="brillo" en={S("diosa", 0, "aniversario")} vol={0.4} />
      {s < 0 ? null : null}
    </AbsoluteFill>
  );
};

/** Portada: los dos medios, el Carnaval 2027 y los protagonistas. */
export const MiniaturaCarnaval: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 45%, #3A86FF 0%, #0141EF 55%, #01207A 100%)" }}>
    <Rayos t={0.4} colores={["#FF3E7F", "#FFD23F", "#3EC1FF", "#7CE04A", "#3A86FF", "#FF8A1E"]} op={0.25} cy={1000} />
    <Img src={img("pregoneros-recorte")} style={{ position: "absolute", left: -180, top: 640, width: 980, height: 1225 }} />
    <Img src={img("momo-recorte")} style={{ position: "absolute", left: 380, top: 700, width: 900, height: 1125 }} />
    <Img src={img("infantil-recorte")} style={{ position: "absolute", left: 120, top: 860, width: 860, height: 1075 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(1,32,122,0.95) 0%, rgba(1,32,122,0.6) 30%, rgba(1,32,122,0) 45%)" }} />
    <Logos e={1} arriba={130} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
      <Cinetico texto="Protagonistas del" e={1} tam={70} giro={0} borde={MARINO} />
      <div style={{ marginTop: 10 }}>
        <Cinetico texto="Carnaval 2027" e={1} tam={120} color="#FFD23F" borde={MARINO} giro={-3} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Cinetico texto="Concha Fina" e={1} tam={56} fondo="#FF3E7F" color="#FFFFFF" giro={2} />
      </div>
    </AbsoluteFill>
    <Confeti t={1.2} n={60} semilla="portada" />
  </AbsoluteFill>
);
