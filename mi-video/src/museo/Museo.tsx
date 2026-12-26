/**
 * «Últimos días de Navidad en el Museo Cruz Herrera». 1080 × 1920, 30 fps, ~90 s.
 * Solo fotografías reales aportadas por InfoLinense; escenas ancladas a las palabras de la locución.
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { MARCA } from "../marca/marca";
import { C, clamp, F, lerp, p, salto, suave } from "../badenes/piezas";
import { ESCENAS, type EscenaId } from "./config";
import datos from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 4.5, maxCaracteresSubtitulo: 28 });
export const duracionMuseo = tiempos.duracionTotal();
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;

const ORO = "#E6C170";
const img = (n: string) => staticFile(`museo/${n}.jpg`);

/* ───────────── Encuadre de fotos (Ken Burns con puntos de imagen) ───────────── */

type Vista = { readonly z: number; readonly cx: number; readonly cy: number };
const tam = (n: string): [number, number] => (n.startsWith("bel-") ? [2000, 1500] : [1500, 2000]);
const marco = (n: string, v: Vista) => {
  const [iw, ih] = tam(n);
  const s = Math.max(1080 / iw, 1920 / ih) * v.z;
  const w = iw * s;
  const h = ih * s;
  const left = Math.min(0, Math.max(1080 - w, 540 - v.cx * w));
  const top = Math.min(0, Math.max(1920 - h, 960 - v.cy * h));
  return { left, top, w, h, pt: (u: number, q: number): [number, number] => [left + u * w, top + q * h] };
};
const mezcla = (a: Vista, b: Vista, t: number): Vista => ({ z: lerp(a.z, b.z, t), cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t) });

type Marca = { readonly u: number; readonly v: number; readonly r: number; readonly texto: string; readonly sub?: string; readonly en: number; readonly dx?: number; readonly dy?: number };
type Plano = { readonly src: string; readonly desde: number; readonly de: Vista; readonly a: Vista; readonly marcas?: readonly Marca[]; readonly pregunta?: { readonly texto: string; readonly en: number } };

const Circulo: React.FC<{ readonly x: number; readonly y: number; readonly m: Marca; readonly f: number }> = ({ x, y, m, f }) => {
  const e = p(f, m.en, m.en + 14);
  if (e <= 0) return null;
  const lx = x + (m.dx ?? 0);
  const ly = y + (m.dy ?? -m.r - 150);
  const et = p(f, m.en + 8, m.en + 20, salto);
  const L = 2 * Math.PI * m.r;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={x} cy={y} r={m.r} fill="none" stroke={ORO} strokeWidth={8} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - e)} transform={`rotate(-90 ${x} ${y})`} style={{ filter: "drop-shadow(0 0 10px rgba(230,193,112,0.7))" }} />
        <line x1={x + ((lx - x) * m.r) / Math.hypot(lx - x, ly - y)} y1={y + ((ly - y) * m.r) / Math.hypot(lx - x, ly - y)} x2={lerp(x, lx, 0.82)} y2={lerp(y, ly, 0.82)} stroke={ORO} strokeWidth={5} opacity={et} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: Math.min(Math.max(lx, 260), 820), top: ly, transform: `translate(-50%, -50%) scale(${et})`, background: C.azul, color: C.blanco, padding: "14px 28px 16px", borderRadius: 16, borderLeft: `8px solid ${ORO}`, boxShadow: "0 10px 30px rgba(0,0,0,0.35)", whiteSpace: "nowrap", textAlign: "left" }}>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 40, lineHeight: 1.1 }}>{m.texto}</div>
        {m.sub ? <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 27, color: ORO, marginTop: 4 }}>{m.sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** Sucesión de planos con corte seco, pequeño empuje de cámara y destello suave. */
const Planos: React.FC<{ readonly planos: readonly Plano[]; readonly d: number; readonly brillo?: number }> = ({ planos, d, brillo = 1 }) => {
  const f = useCurrentFrame();
  let i = 0;
  planos.forEach((pl, k) => {
    if (f >= pl.desde) i = k;
  });
  const pl = planos[i];
  const fin = Math.max((planos[i + 1]?.desde ?? d), pl.desde + 1);
  const t = interpolate(f, [pl.desde, fin], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const empuje = interpolate(f, [pl.desde, pl.desde + 10], [1.06, 1], { ...clamp, easing: suave });
  const v = mezcla(pl.de, pl.a, t);
  const m = marco(pl.src, { ...v, z: v.z * empuje });
  const flash = i > 0 ? interpolate(f, [pl.desde, pl.desde + 7], [0.35, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.marino }}>
      <Img src={img(pl.src)} style={{ position: "absolute", left: m.left, top: m.top, width: m.w, height: m.h, filter: `brightness(${brillo})` }} />
      {(pl.marcas ?? []).map((mk) => {
        const [x, y] = m.pt(mk.u, mk.v);
        return <Circulo key={mk.texto} x={x} y={y} m={mk} f={f} />;
      })}
      {pl.pregunta ? <Pildora texto={pl.pregunta.texto} f={f} en={pl.pregunta.en} y={1180} grande /> : null}
      <AbsoluteFill style={{ backgroundColor: "#FFF7E6", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ───────────── Rótulos ───────────── */

const Velo: React.FC<{ readonly alto?: number; readonly fuerza?: number }> = ({ alto = 720, fuerza = 0.88 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,30,92,${fuerza}) 0px, rgba(6,30,92,${fuerza * 0.6}) ${alto * 0.55}px, rgba(6,30,92,0) ${alto}px)` }} />
);

/** Número de sección que «rueda» desde 00. */
const Rodillo: React.FC<{ readonly n: number; readonly e: number; readonly size: number }> = ({ n, e, size }) => {
  const h = size * 1.05;
  return (
    <div style={{ display: "flex", height: h, overflow: "hidden", fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: `${h}px`, color: ORO, fontVariantNumeric: "tabular-nums" }}>
      <span>0</span>
      <div style={{ display: "flex", flexDirection: "column", transform: `translateY(${-n * h * e}px)` }}>
        {Array.from({ length: n + 1 }, (_, k) => (
          <span key={k}>{k}</span>
        ))}
      </div>
    </div>
  );
};

const Calendario: React.FC<{ readonly s?: number; readonly color?: string }> = ({ s = 30, color = C.marino }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

const Rotulo: React.FC<{ readonly n: number; readonly titulo: string; readonly sub: string; readonly fecha?: string; readonly cierra: number; readonly ancho?: number }> = ({ n, titulo, sub, fecha, cierra, ancho = 900 }) => {
  const f = useCurrentFrame();
  const e = p(f, 2, 20);
  const fuera = p(f, cierra, cierra + 10);
  const chip = p(f, cierra + 4, cierra + 16, salto);
  return (
    <AbsoluteFill>
      {fuera < 1 ? (
        <div style={{ position: "absolute", left: 80, top: 230, width: ancho, opacity: 1 - fuera, transform: `translateY(${-30 * fuera}px)` }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 18, transform: `translateX(${(1 - e) * -60}px)`, opacity: e }}>
            <Rodillo n={n} e={p(f, 4, 26)} size={132} />
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 132, lineHeight: 1, color: "rgba(255,255,255,0.35)", marginBottom: 8 }}>/</div>
          </div>
          <div style={{ marginTop: 6, fontFamily: F.rotulo, fontWeight: 900, fontSize: 64, lineHeight: 1.04, color: C.blanco, textTransform: "uppercase", letterSpacing: -0.5, clipPath: `inset(0 ${100 - 100 * p(f, 8, 24)}% 0 0)`, textShadow: "0 4px 18px rgba(0,0,0,0.35)" }}>{titulo}</div>
          <div style={{ marginTop: 12, fontFamily: F.texto, fontWeight: 600, fontSize: 36, lineHeight: 1.2, color: C.blanco, opacity: p(f, 16, 28), textShadow: "0 3px 14px rgba(0,0,0,0.45)" }}>{sub}</div>
          {fecha ? (
            <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 12, background: ORO, color: C.marino, fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, padding: "10px 22px", borderRadius: 999, transform: `scale(${p(f, 24, 36, salto)})`, transformOrigin: "left center" }}>
              <Calendario />
              {fecha}
            </div>
          ) : null}
        </div>
      ) : null}
      {chip > 0 ? (
        <div style={{ position: "absolute", left: 80, top: 230, display: "flex", alignItems: "center", gap: 14, transform: `scale(${chip})`, transformOrigin: "left center" }}>
          <div style={{ width: 74, height: 74, borderRadius: 37, background: ORO, color: C.marino, fontFamily: F.display, fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>{`0${n}`}</div>
          <div style={{ background: "rgba(6,30,92,0.85)", color: C.blanco, fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, padding: "12px 22px", borderRadius: 14, textTransform: "uppercase" }}>{titulo}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Pildora: React.FC<{ readonly texto: string; readonly f: number; readonly en: number; readonly y: number; readonly hasta?: number; readonly grande?: boolean }> = ({ texto, f, en, y, hasta, grande = false }) => {
  const e = p(f, en, en + 10, salto);
  const s = hasta === undefined ? 0 : p(f, hasta, hasta + 8);
  if (e <= 0 || s >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: 1 - s }}>
      <div style={{ transform: `scale(${e})`, background: grande ? ORO : C.azul, color: grande ? C.marino : C.blanco, fontFamily: F.rotulo, fontWeight: 900, fontSize: grande ? 54 : 42, padding: grande ? "16px 36px" : "12px 30px", borderRadius: 999, textTransform: "uppercase", letterSpacing: 1, boxShadow: "0 10px 30px rgba(0,0,0,0.35)", border: grande ? "none" : `3px solid ${ORO}` }}>{texto}</div>
    </div>
  );
};

/** Destellos dorados flotando (decoración navideña discreta). */
const Destellos: React.FC<{ readonly n?: number; readonly op?: number; readonly semilla?: string }> = ({ n = 26, op = 0.8, semilla = "d" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, k) => {
        const x = random(`${semilla}x${k}`) * 1080;
        const v = 0.6 + random(`${semilla}v${k}`) * 1.4;
        const y = (((random(`${semilla}y${k}`) * 2100 - f * v) % 2100) + 2100) % 2100 - 90;
        const s = 3 + random(`${semilla}s${k}`) * 7;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (9 + k % 7) + k));
        return <div key={k} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: ORO, opacity: op * tw, boxShadow: `0 0 ${s * 3}px ${ORO}` }} />;
      })}
    </AbsoluteFill>
  );
};

const Estrella: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly e: number; readonly color?: string }> = ({ x, y, s, e, color = ORO }) => (
  <svg width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: "absolute", left: x - s, top: y - s, transform: `scale(${e}) rotate(${e * 45}deg)`, opacity: Math.min(1, e * 1.5) }}>
    <path d="M0 -1 C0.08 -0.2 0.2 -0.08 1 0 C0.2 0.08 0.08 0.2 0 1 C-0.08 0.2 -0.2 0.08 -1 0 C-0.2 -0.08 -0.08 -0.2 0 -1Z" fill={color} />
  </svg>
);

/* ───────────── Escena 1: introducción ───────────── */

type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

const TARJETAS = [
  { src: "bel-nacimiento", n: 1, t: "Belén tradicional", fx: 0.45, fy: 0.5 },
  { src: "pm-general", n: 2, t: "Alma de Belén", fx: 0.5, fy: 0.72 },
  { src: "act-exposicion", n: 3, t: "Pequeños artistas", fx: 0.55, fy: 0.45 },
  { src: "arbol-a", n: 4, t: "El árbol", fx: 0.42, fy: 0.45 },
] as const;

const Intro: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const cuatro = w(0, "cuatro", -0.1);
  const montaje = ["bel-nacimiento2", "pm-tresgracias", "act-exposicion", "arbol-detalle", "pm-reyes", "bel-fuente2"];
  const paso = Math.max(8, Math.floor(cuatro / montaje.length));
  const planos: Plano[] = montaje.map((src, k) => ({ src, desde: k * paso, de: { z: 1.25, cx: 0.5, cy: 0.5 }, a: { z: 1.1, cx: 0.5, cy: 0.5 } }));
  const grid = p(f, cuatro, cuatro + 12);
  const empuje = p(f, d - 30, d, Easing.in(Easing.cubic));
  const tit = p(f, 4, 18);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {grid < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - grid }}>
          <Planos planos={planos} d={cuatro} />
        </AbsoluteFill>
      ) : null}
      {grid > 0 ? (
        <AbsoluteFill style={{ opacity: grid, transform: `scale(${lerp(1, 2.35, empuje)})`, transformOrigin: "300px 1010px" }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, #10307E 0%, ${C.marino} 70%)` }} />
          <Destellos n={20} op={0.6} semilla="intro" />
          {TARJETAS.map((tj, k) => {
            const e = p(f, cuatro + 4 + k * 5, cuatro + 16 + k * 5, salto);
            const col = k % 2;
            const fil = Math.floor(k / 2);
            const x = 80 + col * 470;
            const y = 700 + fil * 620;
            const flota = Math.sin((f + k * 20) / 22) * 6;
            const luz = f > w(1, "historias", -0.3) ? p(f, w(1, "historias", -0.3) + k * 4, w(1, "historias", -0.3) + 10 + k * 4) : 0;
            return (
              <div key={tj.src} style={{ position: "absolute", left: x, top: y + flota, width: 450, height: 590, transform: `scale(${e}) rotate(${(k % 2 ? 1.5 : -1.5) * (1 - luz * 0.6)}deg)`, borderRadius: 22, overflow: "hidden", boxShadow: `0 18px 40px rgba(0,0,0,0.45), 0 0 ${30 * luz}px ${ORO}`, border: `5px solid ${luz > 0.5 ? ORO : C.blanco}` }}>
                <Img src={img(tj.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${tj.fx * 100}% ${tj.fy * 100}%` }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 20px 16px", background: "linear-gradient(0deg, rgba(6,30,92,0.95), rgba(6,30,92,0))", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 58, height: 58, borderRadius: 29, background: ORO, color: C.marino, fontFamily: F.display, fontWeight: 700, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{`0${tj.n}`}</div>
                  <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, color: C.blanco, lineHeight: 1.05 }}>{tj.t}</div>
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}
      <Velo alto={760} fuerza={0.9 - grid * 0.2} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 225, opacity: tit * (1 - empuje), transform: `translateY(${(1 - tit) * 30}px)` }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: F.rotulo, fontWeight: 800, fontSize: 28, color: C.marino, background: ORO, padding: "8px 18px", borderRadius: 8, letterSpacing: 2 }}>CULTURA · NAVIDAD</div>
        <div style={{ marginTop: 18, fontFamily: F.rotulo, fontWeight: 900, fontSize: 74, lineHeight: 1.02, color: C.blanco, textTransform: "uppercase", letterSpacing: -1, textShadow: "0 6px 24px rgba(0,0,0,0.4)" }}>
          Últimos días para disfrutar de la Navidad
        </div>
        <div style={{ marginTop: 10, fontFamily: F.rotulo, fontWeight: 900, fontSize: 58, lineHeight: 1.04, color: ORO, textTransform: "uppercase", clipPath: `inset(0 ${100 - 100 * p(f, 14, 30)}% 0 0)` }}>en el Museo Cruz Herrera</div>
      </div>
      <Estrella x={960} y={250} s={34} e={p(f, 10, 26, salto)} />
      <Estrella x={1000} y={330} s={18} e={p(f, 16, 30, salto)} />
    </AbsoluteFill>
  );
};

/* ───────────── Escena 2: belén tradicional ───────────── */

const Belen: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const planos: Plano[] = [
    { src: "bel-calle2", desde: 0, de: { z: 1.05, cx: 0.3, cy: 0.5 }, a: { z: 1.15, cx: 0.6, cy: 0.5 } },
    { src: "bel-fuente2", desde: w(1, "calles", -0.15), de: { z: 1.05, cx: 0.35, cy: 0.45 }, a: { z: 1.1, cx: 0.6, cy: 0.4 } },
    { src: "bel-fuente", desde: w(1, "viviendas", -0.15), de: { z: 1.2, cx: 0.55, cy: 0.55 }, a: { z: 1.05, cx: 0.45, cy: 0.5 } },
    { src: "bel-calle", desde: w(1, "comercios", -0.15), de: { z: 1.25, cx: 0.33, cy: 0.33 }, a: { z: 1.12, cx: 0.4, cy: 0.42 } },
    { src: "bel-ovejas", desde: w(1, "pastores", -0.15), de: { z: 1.0, cx: 0.75, cy: 0.5 }, a: { z: 1.12, cx: 0.55, cy: 0.6 } },
    {
      src: "bel-nacimiento2",
      desde: w(1, "hoguera", -0.15),
      de: { z: 1.05, cx: 0.5, cy: 0.6 },
      a: { z: 1.45, cx: 0.53, cy: 0.66 },
      marcas: [{ u: 0.535, v: 0.66, r: 150, texto: "Una hoguera con humo", sub: "detalle real del belén", en: w(1, "humo", -0.4), dx: -60, dy: -420 }],
    },
    { src: "bel-angel", desde: w(2, undefined, -0.1), de: { z: 1.1, cx: 0.52, cy: 0.42 }, a: { z: 1.3, cx: 0.52, cy: 0.35 } },
  ];
  const tags: [string, string][] = [["calles", "Calles"], ["viviendas", "Viviendas"], ["comercios", "Comercios"], ["pastores", "Pastores"]];
  return (
    <AbsoluteFill>
      <Planos planos={planos} d={d} />
      <Velo alto={680} />
      <Rotulo n={1} titulo="El belén tradicional" sub="Asociación Belenista Linense Bethleem" fecha="Hasta el 9 de enero" cierra={w(1, undefined, -0.3)} />
      {tags.map(([pal, txt], k) => (
        <Pildora key={pal} texto={txt} f={f} en={w(1, pal, -0.1)} hasta={tags[k + 1] ? w(1, tags[k + 1][0], -0.15) : w(1, "hoguera", -0.15)} y={400} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <Estrella key={k} x={[200, 880, 760, 320][k]} y={[560, 430, 760, 900][k]} s={[30, 24, 18, 22][k]} e={p(f, w(2, "artesanía", -0.2) + k * 4, w(2, "artesanía", 0) + k * 4 + 10, salto) * (1 - p(f, d - 12, d))} />
      ))}
      <Pildora texto="Obra de artesanía" f={f} en={w(2, "artesanía", -0.1)} y={400} grande />
    </AbsoluteFill>
  );
};

/* ───────────── Escena 3: Alma de Belén (Playmobil) ───────────── */

const Playmobil: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const nacho = w(2, "Nacho", -0.15);
  const planos: Plano[] = [
    { src: "pm-general", desde: 0, de: { z: 1.0, cx: 0.5, cy: 0.6 }, a: { z: 1.25, cx: 0.45, cy: 0.66 } },
    { src: "pm-reyes", desde: w(1, "recreado", -0.15), de: { z: 1.15, cx: 0.5, cy: 0.5 }, a: { z: 1.05, cx: 0.45, cy: 0.55 } },
    {
      src: "pm-pintura",
      desde: w(1, "escenas", -0.15),
      de: { z: 1.1, cx: 0.5, cy: 0.45 },
      a: { z: 1.2, cx: 0.45, cy: 0.42 },
      marcas: [{ u: 0.5, v: 0.34, r: 120, texto: "Cuadros en miniatura", en: w(1, "escenas", 0.25), dx: 0, dy: 310 }],
    },
    {
      src: "pm-escultura",
      desde: w(1, "guiños", -0.15),
      de: { z: 1.05, cx: 0.5, cy: 0.5 },
      a: { z: 1.2, cx: 0.55, cy: 0.45 },
      marcas: [{ u: 0.6, v: 0.355, r: 170, texto: "Taller de escultura", en: w(1, "guiños", 0.2), dx: -120, dy: 330 }],
    },
    {
      src: "pm-tresgracias",
      desde: w(2, "Tres", -0.3),
      de: { z: 1.05, cx: 0.45, cy: 0.5 },
      a: { z: 1.2, cx: 0.42, cy: 0.52 },
      marcas: [{ u: 0.41, v: 0.5, r: 330, texto: "Las Tres Gracias", sub: "de la plaza de la Iglesia", en: w(2, "Tres", -0.1), dx: 40, dy: 430 }],
    },
    { src: "pm-general", desde: nacho, de: { z: 1.45, cx: 0.25, cy: 0.72 }, a: { z: 1.45, cx: 0.75, cy: 0.62 }, pregunta: { texto: "¿Lo encuentras?", en: nacho + 6 } },
  ];
  return (
    <AbsoluteFill>
      <Planos planos={planos} d={d} />
      <Velo alto={700} />
      <Rotulo n={2} titulo="Alma de Belén" sub="Un belén de Playmobil muy linense" fecha="Hasta el 9 de enero" cierra={w(1, undefined, -0.3)} />
      {(() => {
        const en = w(1, "Gema", -0.1);
        const e = p(f, en, en + 12, salto);
        const s = p(f, w(1, "escenas", -0.3), w(1, "escenas", 0));
        if (e <= 0 || s >= 1) return null;
        return (
          <div style={{ position: "absolute", left: 80, right: 80, top: 360, display: "flex", justifyContent: "center", opacity: 1 - s }}>
            <div style={{ transform: `scale(${e})`, background: "rgba(6,30,92,0.9)", border: `3px solid ${ORO}`, borderRadius: 22, padding: "18px 30px", textAlign: "center" }}>
              <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 26, color: ORO, letterSpacing: 3, textTransform: "uppercase" }}>Creado por</div>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 44, color: C.blanco, lineHeight: 1.15 }}>Gema Garrido</div>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 44, color: C.blanco, lineHeight: 1.15 }}>Miguel Ángel Carrascal</div>
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

/* ───────────── Escena 4: pequeños artistas ───────────── */

const TRAZOS = [
  { d: "M120 1180 q40 -30 80 0 t80 0 t80 0 t80 0", c: "#E53935" },
  { d: "M890 520 l22 48 l52 6 l-38 36 l10 52 l-46 -26 l-46 26 l10 -52 l-38 -36 l52 -6 z", c: "#F2C230" },
  { d: "M160 760 c-40 -40 -100 0 -60 50 l60 60 l60 -60 c40 -50 -20 -90 -60 -50 z", c: "#E53935" },
  { d: "M920 1210 c30 -40 80 -10 60 30 c-20 40 -80 30 -80 -20 c0 -60 90 -80 120 -20", c: "#1F5EFF" },
  { d: "M700 1300 q40 -60 90 0 q40 60 90 0", c: "#2E9E5B" },
];

const Garabatos: React.FC<{ readonly f: number; readonly desde: number }> = ({ f, desde }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {TRAZOS.map((t, k) => {
      const e = p(f, desde + k * 10, desde + k * 10 + 22);
      return <path key={k} d={t.d} fill="none" stroke={t.c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e} style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))" }} />;
    })}
  </svg>
);

const Lapiz: React.FC<{ readonly f: number; readonly desde: number }> = ({ f, desde }) => {
  const t = p(f, desde, desde + 40);
  const x = lerp(140, 470, t);
  const y = 1180 + Math.sin(t * Math.PI * 8) * 16 - 70;
  if (t <= 0 || t >= 1) return null;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", left: x - 10, top: y - 10, transform: "rotate(-35deg)", transformOrigin: "10px 110px" }}>
      <rect x="40" y="0" width="22" height="90" rx="3" fill="#F2C230" stroke="#7A5A10" strokeWidth="3" />
      <path d="M40 90 L51 116 L62 90 Z" fill="#F4D7A8" stroke="#7A5A10" strokeWidth="3" />
      <path d="M47 104 L51 116 L55 104 Z" fill="#E53935" />
    </svg>
  );
};

const Artistas: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const planos: Plano[] = [
    { src: "act-exposicion", desde: 0, de: { z: 1.55, cx: 0.32, cy: 0.6 }, a: { z: 1.55, cx: 0.7, cy: 0.6 } },
    { src: "act-colorea", desde: w(0, "coloreando", -0.15), de: { z: 1.3, cx: 0.45, cy: 0.5 }, a: { z: 1.15, cx: 0.45, cy: 0.55 } },
    { src: "act-exposicion", desde: w(0, "exponiéndolos", -0.15), de: { z: 1.0, cx: 0.55, cy: 0.5 }, a: { z: 1.25, cx: 0.65, cy: 0.42 } },
    { src: "act-arbol", desde: w(1, "deseos", -0.2), de: { z: 1.1, cx: 0.45, cy: 0.55 }, a: { z: 1.25, cx: 0.45, cy: 0.52 } },
    { src: "act-recorta", desde: w(1, "cartas", -0.2), de: { z: 1.05, cx: 0.45, cy: 0.5 }, a: { z: 1.2, cx: 0.45, cy: 0.58 } },
  ];
  return (
    <AbsoluteFill>
      <Planos planos={planos} d={d} />
      <Velo alto={700} />
      <Garabatos f={f} desde={10} />
      <Lapiz f={f} desde={10} />
      <Rotulo n={3} titulo="Pequeños artistas" sub="¡Expón tu dibujo en el museo!" fecha="Hasta el 5 de enero" cierra={w(0, "exponiéndolos", -0.3)} />
      <Pildora texto="Deseos de Año Nuevo" f={f} en={w(1, "deseos", -0.1)} hasta={w(1, "cartas", -0.2)} y={400} />
      <Pildora texto="Cartas a los Reyes Magos" f={f} en={w(1, "cartas", -0.1)} y={400} />
    </AbsoluteFill>
  );
};

/* ───────────── Escena 5: el significado del árbol ───────────── */

/** Recorte del árbol (1000 × 1935) dentro de la foto «arbol-c»: x 256, y 65. */
const RECORTE = { x: 256, y: 65, w: 1000, h: 1935 };
const DESTINO = { x: 460, y: 330, s: 0.5736 };
const pt = (u: number, v: number): [number, number] => [DESTINO.x + u * DESTINO.s, DESTINO.y + v * DESTINO.s];

const ELEMENTOS = [
  { pal: "Pañuelos", u: 325, v: 900, ly: 880, t: "Pañuelos de seda", s: "Los tejidos de sus retratos" },
  { pal: "flores,", u: 425, v: 225, ly: 430, t: "Flores", s: "El color de sus pinturas" },
  { pal: "peinetas", u: 312, v: 625, ly: 580, t: "Peinetas", s: "La tradición andaluza" },
  { pal: "paletas", u: 500, v: 737, ly: 730, t: "Paletas pintadas", s: "Las mujeres de Cruz Herrera" },
  { pal: "decoran", u: 875, v: 1800, ly: 1180, t: "Paletas originales", s: "El legado artístico familiar" },
] as const;

const Arbol: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const vuelo = p(f, w(0, "inspirado", -0.2), w(0, "inspirado", 1.2), Easing.inOut(Easing.cubic));
  const foto = 1 - p(f, w(0, "inspirado", -0.4), w(0, "inspirado", 0.6));
  const pinc = w(2, "115", -0.25);
  const oscuro = p(f, pinc - 6, pinc + 24);
  const fin = p(f, d - 16, d);
  const m = marco("arbol-c", { z: 1, cx: 0.5, cy: 0.5 });
  const sFoto = m.w / 1500;
  const ini0 = { x: m.left + RECORTE.x * sFoto, y: m.top + RECORTE.y * sFoto, s: sFoto };
  const x = lerp(ini0.x, DESTINO.x, vuelo);
  const y = lerp(ini0.y, DESTINO.y, vuelo);
  const s = lerp(ini0.s, DESTINO.s, vuelo);
  /* Deriva lenta durante el homenaje: la cámara se acerca a los pinceles. */
  const acerca = p(f, pinc, d, Easing.inOut(Easing.sin));
  const cuenta = Math.round(115 * p(f, pinc + 4, pinc + 46, Easing.out(Easing.cubic)));
  const adamuz = w(3, "Adamuz", -0.1);
  const urda = w(3, "Urda.", -0.1);
  const homen = w(4, undefined, -0.1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 45%, #17388F 0%, ${C.marino} 62%, #030F33 100%)` }} />
      <Destellos n={30} op={0.7 * (1 - oscuro * 0.5)} semilla="arbol" />
      <AbsoluteFill style={{ opacity: foto }}>
        <Img src={img("arbol-c")} style={{ position: "absolute", left: m.left, top: m.top, width: m.w, height: m.h }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + acerca * 0.08})`, transformOrigin: "720px 820px", filter: `brightness(${1 - oscuro * 0.72}) saturate(${1 - oscuro * 0.4})` }}>
        <Img src={staticFile("museo/arbol-recorte.png")} style={{ position: "absolute", left: x, top: y, width: RECORTE.w * s, height: RECORTE.h * s, filter: `drop-shadow(0 30px 50px rgba(0,0,0,${0.5 * vuelo}))` }} />
        <div style={{ position: "absolute", left: DESTINO.x + 140, top: DESTINO.y + 1080, width: 320, height: 40, borderRadius: "50%", background: "rgba(230,193,112,0.25)", filter: "blur(18px)", opacity: vuelo }} />
      </AbsoluteFill>
      {/* Elementos señalados */}
      {oscuro < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - oscuro }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {ELEMENTOS.map((el) => {
              const en = w(1, el.pal, -0.1);
              const e = p(f, en, en + 14);
              const [tx, ty] = pt(el.u, el.v);
              const sx = 440;
              const sy = el.ly + 56;
              return (
                <g key={el.t} opacity={e > 0 ? 1 : 0}>
                  <path d={`M ${sx} ${sy} L ${lerp(sx, tx, e)} ${lerp(sy, ty, e)}`} stroke={ORO} strokeWidth={4} fill="none" strokeLinecap="round" />
                  <circle cx={tx} cy={ty} r={14 * p(f, en + 10, en + 18, salto)} fill="none" stroke={ORO} strokeWidth={5} />
                  <circle cx={tx} cy={ty} r={5 * p(f, en + 10, en + 18)} fill={ORO} />
                </g>
              );
            })}
          </svg>
          {ELEMENTOS.map((el) => {
            const en = w(1, el.pal, -0.1);
            const e = p(f, en, en + 12, salto);
            return (
              <div key={el.t} style={{ position: "absolute", left: 70, top: el.ly, width: 370, transform: `translateX(${(1 - e) * -40}px)`, opacity: Math.min(1, e * 1.4), background: "rgba(31,94,255,0.92)", borderRadius: 16, borderLeft: `7px solid ${ORO}`, padding: "14px 18px 16px" }}>
                <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 34, color: C.blanco, lineHeight: 1.05 }}>{el.t}</div>
                <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 25, color: "#FFE7B0", marginTop: 4, lineHeight: 1.15 }}>{el.s}</div>
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}
      {vuelo > 0.6 ? <Rotulo n={4} titulo="El significado del árbol" sub="Inspirado en las mujeres de Cruz Herrera" cierra={w(1, undefined, -0.4)} ancho={560} /> : null}
      {/* Homenaje: 115 pinceles */}
      {oscuro > 0 ? (
        <AbsoluteFill style={{ opacity: oscuro * (1 - fin * 0.3) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 300, lineHeight: 1, color: ORO, fontVariantNumeric: "tabular-nums", textShadow: `0 0 60px rgba(230,193,112,0.45)` }}>{cuenta}</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 60, color: C.blanco, letterSpacing: 6, marginTop: -6 }}>PINCELES</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 600, fontSize: 52, color: ORO, marginTop: 14, opacity: p(f, pinc + 40, pinc + 60), letterSpacing: 4 }}>115 VIDAS</div>
          </div>
          {[
            { n: 46, t: "víctimas de Adamuz", en: adamuz },
            { n: 69, t: "víctimas de Urda", en: urda },
          ].map((r, k) => {
            const e = p(f, r.en, r.en + 18);
            return (
              <div key={r.t} style={{ position: "absolute", left: 150, right: 150, top: 1000 + k * 120, opacity: e, transform: `translateY(${(1 - e) * 20}px)` }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.blanco, fontVariantNumeric: "tabular-nums" }}>{r.n}</span>
                  <span style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 36, color: C.blanco }}>{r.t}</span>
                </div>
                <div style={{ height: 6, marginTop: 6, width: `${(r.n / 69) * 100 * p(f, r.en + 4, r.en + 34)}%`, background: ORO, borderRadius: 3 }} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 120, right: 120, top: 1270, textAlign: "center", fontFamily: F.texto, fontStyle: "italic", fontWeight: 500, fontSize: 36, lineHeight: 1.3, color: "#FFE7B0", opacity: p(f, homen, homen + 24) }}>
            Un homenaje desde La Línea
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── Escena 6: horarios ───────────── */

const Pin: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 24 24" fill={ORO}>
    <path d="M12 2c-4 0-7 3-7 7 0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" />
  </svg>
);

const Horarios: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const logo = d - 40;
  const sale = p(f, logo - 10, logo);
  const filas = [
    { a: "Lunes a viernes", b: ["10:00 – 14:00 h", "17:00 – 20:00 h"] },
    { a: "Sábados", b: ["10:00 – 14:00 h"] },
  ];
  const gratis = w(1, "gratuita", -0.1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <Img src={img("arbol-detalle")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", opacity: 0.18, filter: "blur(10px)", transform: `scale(${1.1 + f / 3000})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.6), rgba(6,30,92,0.92))" }} />
      <Destellos n={18} op={0.6} semilla="hor" />
      <AbsoluteFill style={{ opacity: 1 - sale, transform: `scale(${1 - sale * 0.04})` }}>
        <div style={{ position: "absolute", left: 80, right: 80, top: 230, textAlign: "center", transform: `scale(${p(f, 0, 14, salto)})` }}>
          <div style={{ fontFamily: F.rotulo, fontWeight: 900, fontSize: 76, lineHeight: 1.02, color: C.blanco, textTransform: "uppercase" }}>¡Todavía estás</div>
          <div style={{ fontFamily: F.rotulo, fontWeight: 900, fontSize: 76, lineHeight: 1.02, color: ORO, textTransform: "uppercase" }}>a tiempo!</div>
        </div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 470, opacity: p(f, 10, 22), transform: `translateY(${(1 - p(f, 10, 22)) * 20}px)`, display: "flex", alignItems: "center", gap: 18, background: C.azul, borderRadius: 22, padding: "22px 28px" }}>
          <Pin />
          <div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 44, color: C.blanco, lineHeight: 1.1 }}>Museo Cruz Herrera</div>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 32, color: "#DCE6FF" }}>Avenida de España, 7</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 650, background: "rgba(255,255,255,0.97)", borderRadius: 22, padding: "10px 30px", boxShadow: "0 18px 40px rgba(0,0,0,0.3)" }}>
          {filas.map((r, k) => {
            const e = p(f, 18 + k * 8, 30 + k * 8);
            return (
              <div key={r.a} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0", borderBottom: "2px solid #E3E8F5", opacity: e, transform: `translateX(${(1 - e) * 30}px)` }}>
                <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 36, color: C.marino }}>{r.a}</div>
                <div style={{ textAlign: "right" }}>
                  {r.b.map((h) => (
                    <div key={h} style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 36, color: C.azul, fontVariantNumeric: "tabular-nums" }}>{h}</div>
                  ))}
                </div>
              </div>
            );
          })}
          <div style={{ padding: "20px 0", opacity: p(f, 34, 46) }}>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 36, color: "#D11447" }}>Cerrado</div>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 30, color: C.marino, lineHeight: 1.25 }}>Domingos, 31 de diciembre, 1 y 6 de enero</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${p(f, gratis, gratis + 12, salto)}) rotate(-3deg)`, background: ORO, color: C.marino, fontFamily: F.rotulo, fontWeight: 900, fontSize: 58, padding: "16px 40px", borderRadius: 16, letterSpacing: 2, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>ENTRADA GRATUITA</div>
        </div>
      </AbsoluteFill>
      {f >= logo - 4 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ opacity: p(f, logo - 4, logo + 8), transform: `scale(${lerp(0.85, 1, p(f, logo - 4, logo + 16, salto))})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <Img src={MARCA.logo} style={{ width: 620 }} />
            <div style={{ height: 5, width: 420 * p(f, logo + 6, logo + 24), background: ORO, borderRadius: 3 }} />
          </div>
          <Estrella x={850} y={830} s={30} e={p(f, logo + 8, logo + 22, salto)} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── Composición ───────────── */

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props> }[] = [
  { id: "intro", C: Intro },
  { id: "belen", C: Belen },
  { id: "playmobil", C: Playmobil },
  { id: "artistas", C: Artistas },
  { id: "arbol", C: Arbol },
  { id: "horarios", C: Horarios },
];

const CLAVES = /^(cuatro|museo|cruz|herrera|navidades|historias|belén|bethleem|detalles|hoguera|humo|artesanía|playmobil|linense|gema|garrido|miguel|ángel|carrascal|guiños|tres|gracias|nacho|falgueras|artistas|dibujos|deseos|cartas|reyes|magos|árbol|pañuelos|seda|flores|peinetas|paletas|115|pinceles|víctima|adamuz|urda|homenaje|gratuita|horarios|guarda)$/i;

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
    const fin = Math.min(sig ? sig[0].startMs : Infinity, pg[pg.length - 1].endMs + 300);
    return ms >= pg[0].startMs && ms < fin;
  });
  if (i < 0) return null;
  const pag = paginas[i];
  const d = frame - (pag[0].startMs / 1000) * 30;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 90, paddingRight: 90 }}>
      <div style={{ fontFamily: F.texto, fontWeight: 800, fontSize: 48, lineHeight: 1.22, textAlign: "center", color: C.blanco, background: "rgba(6,30,92,0.9)", padding: "12px 24px 14px", borderRadius: 14, maxWidth: 900, opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [12, 0], clamp)}px` }}>
        {pag.map((c, k) => {
          const pal = c.text.trimStart();
          const clave = CLAVES.test(pal.replace(/[,.:;…?!¿¡«»"]/g, ""));
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: ms >= c.startMs ? 1 : 0.45 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { color: ORO } : undefined}>{pal}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.3, dur = 1.5 }) => (
  <Sequence from={Math.max(0, aFrames(en))} durationInFrames={aFrames(dur)} layout="none">
    <Audio src={staticFile(`museo/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/** Transición: barrido azul con filo dorado entre secciones. */
const Barridos: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = PIEZAS.slice(1).filter((pz) => pz.id !== "belen").map((pz) => ini(pz.id));
  const c = cortes.find((x) => t > x - 0.22 && t < x + 0.22);
  if (c === undefined) return null;
  const q = (t - (c - 0.22)) / 0.44;
  const clip = q < 0.5 ? `inset(0 0 0 ${(1 - q * 2) * 100}%)` : `inset(0 ${(q - 0.5) * 2 * 100}% 0 0)`;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      <AbsoluteFill style={{ backgroundColor: C.azul, borderLeft: `14px solid ${ORO}` }} />
    </AbsoluteFill>
  );
};

export const MuseoNavidad: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const total = durationInFrames / fps;
  const finVoz = S("horarios", 2, "museo.", 0.5);
  const pinc = S("arbol", 2, "115", -0.4);
  const volMusica = (fr: number) => {
    const s = fr / fps;
    return interpolate(s, [0, 0.3, pinc - 0.5, pinc + 0.5, S("arbol", 4, "están.", 0.2), S("horarios", 0, undefined, 0), finVoz - 0.3, finVoz + 0.5, total - 1.5, total], [0, 0.2, 0.2, 0.13, 0.13, 0.2, 0.2, 0.34, 0.34, 0], clamp);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {PIEZAS.map(({ id, C: Pieza }, k) => {
        const desde = k === 0 ? 0 : aFrames(ini(id));
        const hasta = k === PIEZAS.length - 1 ? durationInFrames : aFrames(ini(PIEZAS[k + 1].id));
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={fps}>
            <Pieza d={hasta - desde} w={w} />
          </Sequence>
        );
      })}
      <Barridos />
      <Sequence name="Subtítulos" durationInFrames={aFrames(finVoz)}>
        <Subtitulos captions={captions} />
      </Sequence>
      <Audio name="Locución" src={staticFile("museo/locucion.mp3")} />
      <Audio name="Música" src={staticFile("museo/musica.mp3")} volume={volMusica} />
      {PIEZAS.slice(2).filter((pz) => pz.id !== "arbol").map((pz) => (
        <Sfx key={pz.id} src="whoosh" en={ini(pz.id) - 0.2} vol={0.2} dur={1} />
      ))}
      <Sfx src="brillo" en={0.15} vol={0.25} dur={2} />
      <Sfx src="pop" en={S("intro", 0, "cuatro", 0.1)} vol={0.2} dur={0.6} />
      {[0, 1, 2, 3].map((k) => (
        <Sfx key={k} src="pop" en={S("intro", 0, "cuatro", 0.25) + k * 0.17} vol={0.14} dur={0.5} />
      ))}
      <Sfx src="whoosh" en={S("intro", 1, "desconocías.", -0.3)} vol={0.22} dur={1} />
      {["calles,", "viviendas,", "comercios,", "pastores"].map((x) => (
        <Sfx key={x} src="pop" en={S("belen", 1, x)} vol={0.13} dur={0.5} />
      ))}
      <Sfx src="brillo" en={S("belen", 2, "artesanía.", -0.2)} vol={0.22} dur={2} />
      <Sfx src="pop" en={S("playmobil", 1, "Gema")} vol={0.16} dur={0.6} />
      <Sfx src="check" en={S("playmobil", 2, "Tres", 0.1)} vol={0.2} />
      <Sfx src="papel" en={S("artistas", 0, undefined, 0.3)} vol={0.18} />
      <Sfx src="whoosh" en={ini("arbol") - 0.2} vol={0.16} dur={1} />
      <Sfx src="brillo" en={S("arbol", 0, "inspirado", -0.2)} vol={0.25} dur={2} />
      {["Pañuelos", "flores,", "peinetas", "paletas", "decoran"].map((x) => (
        <Sfx key={x} src="pop" en={S("arbol", 1, x)} vol={0.12} dur={0.5} />
      ))}
      <Sfx src="brillo" en={S("horarios", 1, "gratuita", -0.1)} vol={0.22} dur={2} />
      <Sfx src="brillo" en={total - 1.4} vol={0.2} dur={1.4} />
    </AbsoluteFill>
  );
};

/* ───────────── Portada ───────────── */

export const MiniaturaMuseo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.marino }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 62% 56%, #1C43A8 0%, ${C.marino} 60%, #030F33 100%)` }} />
    <Destellos n={34} op={0.8} semilla="portada" />
    {[
      { src: "bel-nacimiento2", x: 70, y: 820, r: -6, pos: "50% 60%" },
      { src: "pm-tresgracias", x: 90, y: 1170, r: 4, pos: "42% 50%" },
    ].map((q) => (
      <div key={q.src} style={{ position: "absolute", left: q.x, top: q.y, width: 330, height: 330, background: C.blanco, padding: 12, borderRadius: 8, transform: `rotate(${q.r}deg)`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
        <Img src={img(q.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: q.pos }} />
      </div>
    ))}
    <Img src={staticFile("museo/arbol-recorte.png")} style={{ position: "absolute", left: 430, top: 560, width: 1000 * 0.52, height: 1935 * 0.52, filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.55))" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 250 }}>
      <div style={{ display: "inline-block", fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.marino, background: ORO, padding: "8px 20px", borderRadius: 8, letterSpacing: 2 }}>4 PLANES · ÚLTIMOS DÍAS</div>
      <div style={{ marginTop: 20, fontFamily: F.rotulo, fontWeight: 900, fontSize: 92, lineHeight: 0.98, color: C.blanco, textTransform: "uppercase", textShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>La Navidad del</div>
      <div style={{ fontFamily: F.rotulo, fontWeight: 900, fontSize: 92, lineHeight: 0.98, color: ORO, textTransform: "uppercase" }}>Museo Cruz Herrera</div>
    </div>
    <Estrella x={980} y={270} s={40} e={1} />
    <Img src={MARCA.logo} style={{ position: "absolute", left: 80, top: 1580, width: 280 }} />
  </AbsoluteFill>
);
