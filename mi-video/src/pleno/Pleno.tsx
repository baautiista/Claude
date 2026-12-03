/**
 * «La Línea no puede permitirse otro 1969»: minidocumental sobre el pleno del 3 de diciembre de 2026.
 * Montaje secuencial: locuciones (voz InfoLinense) + cortes con la voz original del pleno + gráficos SVG.
 */
import type { Caption } from "@remotion/captions";
import { Audio, Video } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { existe } from "../marca/marca";
import { PuertaFrontera, Penon } from "../robar/Decorado";
import { Defs, F as FR, P as PR } from "../robar/estilo";
import { Vecino } from "../robar/Personaje";
import { ESCENAS, type EscenaId } from "./config";
import datos from "./locucion-tiempos.json";
import palabrasPleno from "./palabras-pleno.json";

/* ---------- Identidad ---------- */

const C = { azul: "#1F5EFF", oscuro: "#061E5C", blanco: "#FFFFFF", morado: "#7B3FA0", negro: "#05060A", gris: "#C9CED8", lima: "#C7EF00", sepia: "#B79A6E" } as const;
const T = { titular: FR.titular, cond: FR.condensada, texto: "Inter" } as const;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const VIDEO = "pleno/pleno.mp4";

/* ---------- Tiempos de la locución ---------- */

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 0, maxCaracteresSubtitulo: 30 });
const tramoVoz = (id: EscenaId) => {
  const fr = tiempos.frasesTemporizadas(id);
  return { desde: fr[0].inicio - 0.05, hasta: fr[fr.length - 1].fin + 0.25 };
};

/* ---------- Guion de montaje ---------- */

type Quien = "franco" | "susana" | "sala";
type Visual =
  | "teaser"
  | "titulo"
  | "votos"
  | "francoBroll"
  | "susanaBroll"
  | "imperfecto"
  | "articulos"
  | "ciudad"
  | "reivindicaciones"
  | "conAcuerdo"
  | "cronologia"
  | "tension"
  | "cierre"
  | "recreacion"
  | "palabras"
  | "final";

type Pieza =
  | { readonly tipo: "voz"; readonly id: EscenaId; readonly visual: Visual }
  | { readonly tipo: "clip"; readonly a: number; readonly b: number; readonly quien: Quien; readonly rotulo?: string; readonly visual?: Visual; readonly zoom?: number }
  | { readonly tipo: "pausa"; readonly dur: number; readonly visual: Visual };

/** Tiempos de corte (segundos del vídeo original), comprobados con la transcripción palabra a palabra. */
const MONTAJE: readonly Pieza[] = [
  { tipo: "voz", id: "n1", visual: "teaser" },
  { tipo: "clip", a: 1213.0, b: 1217.7, quien: "franco", zoom: 1.35 },
  { tipo: "pausa", dur: 4.4, visual: "titulo" },
  { tipo: "voz", id: "n2", visual: "votos" },
  { tipo: "voz", id: "n3", visual: "francoBroll" },
  { tipo: "clip", a: 45.4, b: 51.95, quien: "franco" },
  { tipo: "clip", a: 71.3, b: 76.7, quien: "franco", rotulo: "EL PP SE ABSTIENE EN LA VOTACIÓN DE URGENCIA" },
  { tipo: "voz", id: "n4", visual: "susanaBroll" },
  { tipo: "clip", a: 620.25, b: 626.2, quien: "susana", rotulo: "EL PP DEFIENDE APLAZAR EL TRATADO PARA REVISARLO" },
  { tipo: "clip", a: 692.1, b: 694.8, quien: "susana", rotulo: "EL PP DEFIENDE APLAZAR EL TRATADO PARA REVISARLO" },
  { tipo: "clip", a: 706.35, b: 714.6, quien: "susana", rotulo: "EL PP DEFIENDE APLAZAR EL TRATADO PARA REVISARLO" },
  { tipo: "clip", a: 784.4, b: 792.9, quien: "susana", rotulo: "EL PP DEFIENDE APLAZAR EL TRATADO PARA REVISARLO" },
  { tipo: "clip", a: 880.0, b: 882.2, quien: "franco", zoom: 1.3 },
  { tipo: "clip", a: 927.3, b: 939.7, quien: "franco" },
  { tipo: "voz", id: "n5", visual: "susanaBroll" },
  { tipo: "clip", a: 958.75, b: 963.2, quien: "franco" },
  { tipo: "clip", a: 997.6, b: 1003.1, quien: "franco" },
  { tipo: "voz", id: "n6", visual: "imperfecto" },
  { tipo: "voz", id: "n7", visual: "articulos" },
  { tipo: "clip", a: 1005.55, b: 1034.3, quien: "sala", zoom: 1.15 },
  { tipo: "pausa", dur: 2.6, visual: "articulos" },
  { tipo: "clip", a: 1127.55, b: 1137.6, quien: "franco" },
  { tipo: "voz", id: "n8", visual: "ciudad" },
  { tipo: "voz", id: "n9", visual: "reivindicaciones" },
  { tipo: "clip", a: 1171.9, b: 1181.0, quien: "franco", zoom: 1.3 },
  { tipo: "pausa", dur: 2.4, visual: "conAcuerdo" },
  { tipo: "voz", id: "n10", visual: "cronologia" },
  { tipo: "clip", a: 300.15, b: 305.7, quien: "franco" },
  { tipo: "clip", a: 319.7, b: 326.4, quien: "franco", zoom: 1.3 },
  { tipo: "voz", id: "n11", visual: "tension" },
  { tipo: "clip", a: 1186.6, b: 1205.0, quien: "sala" },
  { tipo: "clip", a: 1213.0, b: 1222.6, quien: "franco", zoom: 1.3 },
  { tipo: "clip", a: 1225.4, b: 1229.6, quien: "sala" },
  { tipo: "clip", a: 1245.0, b: 1262.4, quien: "sala", rotulo: "SUSANA GONZÁLEZ ABANDONA EL PLENO" },
  { tipo: "voz", id: "n12", visual: "cierre" },
  { tipo: "clip", a: 1213.0, b: 1217.7, quien: "franco", visual: "recreacion" },
  { tipo: "pausa", dur: 4.6, visual: "palabras" },
  { tipo: "pausa", dur: 4.4, visual: "final" },
];

type Colocada = Pieza & { readonly desde: number; readonly dur: number };
const COLOCADAS: Colocada[] = (() => {
  let t = 0;
  return MONTAJE.map((p) => {
    const dur = p.tipo === "voz" ? tramoVoz(p.id).hasta - tramoVoz(p.id).desde : p.tipo === "clip" ? p.b - p.a : p.dur;
    const c = { ...p, desde: t, dur } as Colocada;
    t += dur;
    return c;
  });
})();
const TOTAL = COLOCADAS.reduce((a, p) => a + p.dur, 0);
export const duracionPleno = aFrames(TOTAL);

/* ---------- Piezas visuales comunes ---------- */

const NOMBRES: Record<Quien, { nombre: string; cargo: string } | null> = {
  franco: { nombre: "JUAN FRANCO", cargo: "Alcalde de La Línea" },
  susana: { nombre: "SUSANA GONZÁLEZ", cargo: "Portavoz del Partido Popular" },
  sala: null,
};

/** Plano del pleno: tarjeta 16:9 con fondo desenfocado y acercamiento moderado. */
const PlanoPleno: React.FC<{ readonly desde: number; readonly quien: Quien; readonly zoom?: number; readonly mudo?: boolean; readonly dur: number }> = ({ desde, quien, zoom = 1.18, mudo = false, dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur], [1.02, zoom], clamp);
  const origen = quien === "susana" ? "70% 42%" : quien === "franco" ? "50% 38%" : "50% 50%";
  const trim = Math.round(desde * 30);
  return (
    <AbsoluteFill style={{ backgroundColor: C.negro }}>
      <AbsoluteFill style={{ filter: "blur(34px) brightness(0.45) saturate(1.2)", scale: 1.25 }}>
        <Video src={staticFile(VIDEO)} trimBefore={trim} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 608, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ width: "100%", height: "100%", scale: z, transformOrigin: origen }}>
          <Video src={staticFile(VIDEO)} trimBefore={trim} muted={mudo} objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ position: "absolute", top: 18, right: 18, fontFamily: T.cond, fontWeight: 700, fontSize: 24, color: C.blanco, backgroundColor: "rgba(5,6,10,0.55)", padding: "3px 10px", letterSpacing: 1 }}>PLENO · 3 DIC 2026</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 552, height: 8, backgroundColor: C.azul }} />
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{ readonly texto: string; readonly top?: number; readonly color?: string }> = ({ texto, top = 250, color = C.azul }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
      <div style={{ display: "inline", fontFamily: T.titular, fontSize: 60, lineHeight: 1.22, color: C.blanco, backgroundColor: color, padding: "4px 16px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{texto}</div>
    </div>
  );
};

const Nombre: React.FC<{ readonly quien: Quien }> = ({ quien }) => {
  const frame = useCurrentFrame();
  const n = NOMBRES[quien];
  if (!n) return null;
  const p = interpolate(frame, [4, 14], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, top: 1188, opacity: p, translate: `${(1 - p) * -40}px 0px` }}>
      <div style={{ fontFamily: T.titular, fontSize: 44, color: C.blanco }}>{n.nombre}</div>
      <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 32, color: quien === "susana" ? "#7FB2FF" : C.lima, letterSpacing: 1 }}>{n.cargo.toUpperCase()}</div>
    </div>
  );
};

/** Foto con movimiento lento (no inventada: fotos reales de La Línea). */
const Foto: React.FC<{ readonly src: string; readonly dur: number; readonly pie?: string; readonly dir?: 1 | -1 }> = ({ src, dur, pie, dir = 1 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: C.oscuro, overflow: "hidden" }}>
      {existe(src) ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: 1.12 + p * 0.1, translate: `${dir * (p - 0.5) * 60}px 0px` }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.7) 0%, rgba(6,30,92,0) 30%, rgba(6,30,92,0) 55%, rgba(5,6,10,0.85) 100%)" }} />
      {pie ? <div style={{ position: "absolute", right: 40, top: 220, fontFamily: T.cond, fontWeight: 700, fontSize: 26, color: C.blanco, backgroundColor: "rgba(5,6,10,0.55)", padding: "3px 10px" }}>{pie}</div> : null}
    </AbsoluteFill>
  );
};

/** Sucesión de planos (segundos relativos). */
const Sucesion: React.FC<{ readonly planos: readonly { dur: number; el: React.ReactNode }[] }> = ({ planos }) => {
  let t = 0;
  return (
    <>
      {planos.map((pl, i) => {
        const desde = aFrames(t);
        t += pl.dur;
        return (
          <Sequence key={i} from={desde} durationInFrames={aFrames(pl.dur) + (i === planos.length - 1 ? 300 : 2)} layout="none">
            <AbsoluteFill>{pl.el}</AbsoluteFill>
          </Sequence>
        );
      })}
    </>
  );
};

/* ---------- Ilustraciones SVG (recreaciones, nunca presentadas como fotos) ---------- */

const RecreacionVerja: React.FC<{ readonly cierre?: number; readonly texto?: string }> = ({ cierre = 1, texto = "Recreación ilustrada · 1969" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#D6C6A4" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs semilla={5} />
        <g filter="url(#sepiaF)">
          <rect width={1080} height={1920} fill="#D6C6A4" />
          <Penon x={-120} y={420} ancho={1320} tono="sepia" />
          <path d="M 0 1180 L 1080 1180 L 1080 1920 L 0 1920 Z" fill="#A99878" />
          {[-1, 1].map((l) =>
            Array.from({ length: 14 }).map((_, k) => {
              const x = 540 + l * (20 + k * 38) + l * (1 - cierre) * 520;
              return (
                <g key={`${l}${k}`}>
                  <rect x={x - 7} y={700} width={14} height={900} fill={PR.tinta} />
                  <path d={`M ${x - 14} 710 L ${x} 660 L ${x + 14} 710 Z`} fill={PR.tinta} />
                </g>
              );
            }),
          )}
          <rect x={0} y={760} width={1080} height={16} fill={PR.tinta} />
          <rect x={0} y={1500} width={1080} height={16} fill={PR.tinta} />
          {Array.from({ length: 11 }).map((_, i) => (
            <Vecino key={i} x={90 + i * 92} y={1720 + (i % 2) * 20} escala={1.05} ropa={["#6D5B45", "#9C8A6C", "#4E4234", "#B8A584"][i % 4]} pantalon={PR.tinta} falda={i % 3 !== 2} espalda brazoArriba={i % 4 === 1} />
          ))}
        </g>
        {Array.from({ length: 2 }).map((_, i) => {
          const x = random(`rv${Math.floor(frame / 3)}${i}`) * 1080;
          return <line key={i} x1={x} y1={0} x2={x + 6} y2={1920} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 40, top: 1620, fontFamily: T.cond, fontWeight: 700, fontSize: 26, color: C.blanco, backgroundColor: "rgba(5,6,10,0.6)", padding: "3px 10px" }}>{texto}</div>
    </AbsoluteFill>
  );
};

/** Ilustración actual: vecinos que cruzan la frontera hacia Gibraltar al amanecer. */
const CruceIlustrado: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs semilla={7} />
        <rect width={1080} height={1200} fill="url(#cieloAlba)" />
        <Penon x={-80} y={480} ancho={1240} tono="alba" />
        <path d="M 0 1040 L 1080 1040 L 1080 1920 L 0 1920 Z" fill="#8A847A" />
        <path d="M 440 1200 L 640 1200 L 980 1920 L 100 1920 Z" fill="#6F6A62" />
        <PuertaFrontera x={540} y={1210} escala={0.85} cierre={0} />
        {Array.from({ length: 30 }).map((_, i) => {
          const t = (frame * 0.006 + random(`c${i}`)) % 1;
          const y = 1960 - t * 740;
          return <Vecino key={i} x={540 + (random(`cx${i}`) - 0.5) * (900 - t * 680)} y={y} escala={1.15 - t * 0.87} ropa={[PR.blanco, PR.azul, "#E67E22", PR.tinta, PR.mediterraneo, PR.terracota][i % 6]} pantalon={PR.profundo} andando fase={frame / 4 + i} espalda mochila={i % 4 === 0 ? PR.terracota : undefined} />;
        })}
      </svg>
      <div style={{ position: "absolute", right: 40, top: 220, fontFamily: T.cond, fontWeight: 700, fontSize: 26, color: C.blanco, backgroundColor: "rgba(5,6,10,0.55)", padding: "3px 10px" }}>Ilustración</div>
    </AbsoluteFill>
  );
};

/* ---------- Gráficos ---------- */

const Fondo: React.FC<{ readonly children?: React.ReactNode; readonly color?: string }> = ({ children, color = C.oscuro }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.6px)", backgroundSize: "14px 14px" }} />
    {children}
  </AbsoluteFill>
);

const Votos: React.FC = () => {
  const frame = useCurrentFrame();
  const barras = [
    { n: 59, t: "A FAVOR", c: C.azul },
    { n: 16, t: "EN CONTRA", c: C.morado },
    { n: 6, t: "ABSTENCIONES", c: C.gris },
  ];
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 60, right: 60, top: 230, fontFamily: T.cond, fontWeight: 800, fontSize: 40, color: C.lima, letterSpacing: 2 }}>1 DE DICIEMBRE · PARLAMENTO EUROPEO</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 290, fontFamily: T.titular, fontSize: 64, lineHeight: 1.05, color: C.blanco }}>Comisiones de Exteriores y Comercio</div>
      {barras.map((b, i) => {
        const p = interpolate(frame, [20 + i * 10, 50 + i * 10], [0, 1], clamp);
        return (
          <div key={b.t} style={{ position: "absolute", left: 60, top: 520 + i * 190, width: 960 }}>
            <div style={{ height: 110, width: Math.max(8, (b.n / 59) * 820 * p), backgroundColor: b.c, boxShadow: "8px 8px 0 rgba(0,0,0,0.35)" }} />
            <div style={{ position: "absolute", left: Math.max(8, (b.n / 59) * 820 * p) + 20, top: 0, fontFamily: T.titular, fontSize: 96, lineHeight: 1.1, color: C.blanco }}>{Math.round(b.n * p)}</div>
            <div style={{ marginTop: 8, fontFamily: T.cond, fontWeight: 800, fontSize: 34, color: C.gris, letterSpacing: 2 }}>{b.t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1130, opacity: p01(frame, 150, 165), borderTop: `6px solid ${C.lima}`, paddingTop: 18 }}>
        <div style={{ fontFamily: T.titular, fontSize: 92, color: C.blanco }}>16 DE DICIEMBRE</div>
        <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 40, color: C.gris }}>Votación prevista en el Parlamento Europeo</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1360, fontFamily: T.texto, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>Resultados leídos por el alcalde durante el pleno</div>
    </Fondo>
  );
};

const Imperfecto: React.FC = () => {
  const frame = useCurrentFrame();
  const temas = ["Pensiones", "Empleo", "Fiscalidad", "Medio ambiente", "Inversiones"];
  return (
    <AbsoluteFill>
      <Foto src="pleno/autovia.jpg" dur={400} />
      <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.78)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 330, fontFamily: T.titular, fontSize: 118, lineHeight: 0.98, color: C.blanco }}>
        {["EL ACUERDO", "NO ES", "PERFECTO"].map((l, i) => (
          <div key={l} style={{ opacity: p01(frame, i * 5, i * 5 + 10), translate: `0px ${(1 - p01(frame, i * 5, i * 5 + 10)) * 40}px`, color: i === 2 ? C.lima : C.blanco }}>
            {l}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "flex", flexWrap: "wrap", gap: 18 }}>
        {temas.map((t, i) => (
          <div key={t} style={{ fontFamily: T.cond, fontWeight: 800, fontSize: 52, color: C.oscuro, backgroundColor: C.blanco, padding: "6px 20px", opacity: p01(frame, 30 + i * 8, 40 + i * 8) }}>
            {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Articulos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Fondo>
      {Array.from({ length: 14 }).map((_, i) => {
        const t = ((frame * 1.4 + i * 12) % 170) / 170;
        return (
          <div key={i} style={{ position: "absolute", left: 160 + (i % 3) * 40, top: 500, width: 620, height: 820, backgroundColor: "#F4F1E8", border: "2px solid #ccc", transformOrigin: "0% 50%", rotate: `${-6 + i * 0.6}deg`, scale: `${1 - t} 1`, opacity: 1 - t * 0.4, boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
            <div style={{ margin: 40, fontFamily: T.cond, fontWeight: 800, fontSize: 30, color: C.oscuro }}>ARTÍCULO {17 + i * 21}</div>
            {Array.from({ length: 14 }).map((__, k) => (
              <div key={k} style={{ margin: "0 40px 18px", height: 12, width: `${70 + random(`l${i}${k}`) * 30}%`, backgroundColor: "#B9BDC6" }} />
            ))}
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.95) 0%, rgba(6,30,92,0.2) 35%, rgba(6,30,92,0.2) 60%, rgba(6,30,92,0.95) 100%)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 240, fontFamily: T.titular, fontSize: 110, lineHeight: 1, color: C.lima }}>MÁS DE 300</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 350, fontFamily: T.titular, fontSize: 84, color: C.blanco }}>ARTÍCULOS</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1380, fontFamily: T.titular, fontSize: 66, lineHeight: 1.05, color: C.blanco, opacity: p01(frame, 40, 52) }}>¿QUÉ ARTÍCULOS DEBEN MODIFICARSE?</div>
    </Fondo>
  );
};

const Reivindicaciones: React.FC = () => {
  const frame = useCurrentFrame();
  const lista = [
    "Mejores condiciones laborales",
    "Soluciones para las pensiones",
    "Prestaciones por desempleo",
    "Fiscalidad y protección social",
    "Derechos de los pescadores",
    "Protección medioambiental",
    "Inversiones específicas para La Línea",
    "Infraestructuras y comunicaciones",
    "Diversificación económica",
    "Participación directa del Ayuntamiento",
  ];
  return (
    <AbsoluteFill>
      <Foto src="pleno/aerea-penon.jpg" dur={360} />
      <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.8)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 220, fontFamily: T.cond, fontWeight: 800, fontSize: 40, color: C.lima, letterSpacing: 2 }}>LO QUE PIDE LA MOCIÓN</div>
      {lista.map((t, i) => {
        const p = p01(frame, 6 + i * 9, 16 + i * 9);
        return (
          <div key={t} style={{ position: "absolute", left: 60, right: 60, top: 300 + i * 90, display: "flex", alignItems: "center", gap: 20, opacity: p, translate: `${(1 - p) * -60}px 0px` }}>
            <div style={{ width: 22, height: 22, backgroundColor: i % 2 ? C.morado : C.azul, border: "3px solid #fff" }} />
            <div style={{ fontFamily: T.cond, fontWeight: 800, fontSize: 50, color: C.blanco }}>{t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ConAcuerdo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Fondo color={C.azul}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 620, fontFamily: T.titular, fontSize: 130, lineHeight: 1, color: C.blanco }}>
        <div style={{ opacity: p01(frame, 0, 8) }}>CON UN</div>
        <div style={{ opacity: p01(frame, 4, 12) }}>ACUERDO.</div>
        <div style={{ opacity: p01(frame, 22, 30), color: C.oscuro }}>NO SIN UN</div>
        <div style={{ opacity: p01(frame, 26, 34), color: C.oscuro }}>ACUERDO.</div>
      </div>
    </Fondo>
  );
};

const Cronologia: React.FC = () => {
  const frame = useCurrentFrame();
  const hitos = [
    ["1969", "Cierre de la Verja"],
    ["1982", "Reapertura peatonal"],
    ["1985", "Reapertura completa"],
    ["2016", "Brexit"],
    ["2026", "Desmantelamiento de la Verja"],
  ];
  return (
    <AbsoluteFill>
      <RecreacionVerja />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,10,0.85) 0%, rgba(5,6,10,0.55) 45%, rgba(5,6,10,0) 70%)" }} />
      <div style={{ position: "absolute", left: 100, top: 240, width: 6, height: interpolate(frame, [0, 120], [0, 780], clamp), backgroundColor: C.blanco }} />
      {hitos.map(([a, t], i) => {
        const p = p01(frame, i * 24, i * 24 + 12);
        return (
          <div key={a} style={{ position: "absolute", left: 80, top: 220 + i * 160, display: "flex", alignItems: "center", gap: 28, opacity: p, translate: `${(1 - p) * -40}px 0px` }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: i === 0 ? C.lima : C.blanco, border: `6px solid ${C.negro}` }} />
            <div>
              <div style={{ fontFamily: T.titular, fontSize: 76, lineHeight: 1, color: i === 0 ? C.lima : C.blanco }}>{a}</div>
              <div style={{ fontFamily: T.cond, fontWeight: 800, fontSize: 40, color: C.blanco }}>{t}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Titulo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <RecreacionVerja />
      <AbsoluteFill style={{ backgroundColor: "rgba(5,6,10,0.62)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 520, fontFamily: T.titular, fontSize: 118, lineHeight: 0.98, color: C.blanco }}>
        {["LA LÍNEA", "NO PUEDE", "PERMITIRSE", "OTRO 1969"].map((l, i) => (
          <div key={l} style={{ opacity: p01(frame, 24 + i * 5, 34 + i * 5), color: i === 3 ? C.lima : C.blanco }}>
            {l}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1020, fontFamily: T.cond, fontWeight: 700, fontSize: 46, lineHeight: 1.15, color: C.gris, opacity: p01(frame, 50, 62) }}>El futuro del acuerdo de Gibraltar desata la tensión en el pleno municipal.</div>
    </AbsoluteFill>
  );
};

const Palabras: React.FC = () => {
  const frame = useCurrentFrame();
  const ps = ["DERECHOS.", "INVERSIONES.", "ESTABILIDAD FRONTERIZA.", "UN FUTURO PARA LA LÍNEA."];
  return (
    <AbsoluteFill>
      <CruceIlustrado />
      <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.6)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 520, fontFamily: T.titular, fontSize: 84, lineHeight: 1.12, color: C.blanco }}>
        {ps.map((p, i) => (
          <div key={p} style={{ opacity: p01(frame, i * 28, i * 28 + 10), color: i === 3 ? C.lima : C.blanco }}>
            {p}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.negro }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 740, textAlign: "center", fontFamily: T.titular, fontSize: 70, lineHeight: 1.12, color: C.blanco, opacity: p01(frame, 6, 22) }}>
        <span style={{ color: C.lima }}>1969:</span> UNA HISTORIA QUE LA LÍNEA NO OLVIDA.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", opacity: p01(frame, 40, 56) }}>
        <Img src={staticFile("marca/logo.png")} style={{ width: 460 }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Visuales de las locuciones ---------- */

const VisualVoz: React.FC<{ readonly visual: Visual; readonly dur: number }> = ({ visual, dur }) => {
  const plano = (a: number, quien: Quien, d: number, zoom?: number) => <PlanoPleno desde={a} quien={quien} mudo dur={aFrames(d)} zoom={zoom} />;
  switch (visual) {
    case "teaser":
      return (
        <Sucesion
          planos={[
            { dur: 3.0, el: plano(700, "susana", 3) },
            { dur: 2.6, el: plano(1022, "franco", 2.6, 1.3) },
            { dur: 2.8, el: plano(1208, "franco", 2.8, 1.35) },
            { dur: 3.2, el: plano(1250, "sala", 3.2) },
            { dur: 4.0, el: <RecreacionVerja /> },
            { dur: dur - 15.6, el: <CruceIlustrado /> },
          ]}
        />
      );
    case "titulo":
      return <Titulo />;
    case "votos":
      return <Votos />;
    case "francoBroll":
      return plano(900, "franco", dur);
    case "susanaBroll":
      return plano(640, "susana", dur, 1.3);
    case "imperfecto":
      return <Imperfecto />;
    case "articulos":
      return <Articulos />;
    case "ciudad":
      return (
        <Sucesion
          planos={[
            { dur: 3.2, el: <CruceIlustrado /> },
            { dur: 3.4, el: <Foto src="pleno/comercios.jpg" dur={100} pie="Centro de La Línea" /> },
            { dur: 3.4, el: <Foto src="pleno/barca-atardecer.jpg" dur={100} pie="Pescadores" dir={-1} /> },
            { dur: dur - 10, el: <Foto src="pleno/aerea-penon.jpg" dur={aFrames(dur - 10)} pie="La Línea y el Peñón" /> },
          ]}
        />
      );
    case "reivindicaciones":
      return <Reivindicaciones />;
    case "conAcuerdo":
      return <ConAcuerdo />;
    case "cronologia":
      return <Cronologia />;
    case "tension":
      return plano(1236, "sala", dur);
    case "cierre":
      return (
        <Sucesion
          planos={[
            { dur: 4.2, el: <Foto src="pleno/aerea-penon.jpg" dur={130} pie="La Línea y el Peñón" /> },
            { dur: 3.6, el: <CruceIlustrado /> },
            { dur: 3.6, el: <Foto src="pleno/barca-atardecer.jpg" dur={110} pie="Pescadores" /> },
            { dur: dur - 11.4, el: <Foto src="pleno/plaza-iglesia.jpg" dur={aFrames(dur - 11.4)} pie="Centro de La Línea" dir={-1} /> },
          ]}
        />
      );
    case "recreacion":
      return <RecreacionVerja />;
    case "palabras":
      return <Palabras />;
    case "final":
      return <Final />;
    default:
      return null;
  }
};

/* ---------- Subtítulos ---------- */

type Palabra = { t: string; a: number; b: number; s?: string | null };
const CLAVES = /^(miedo|aplazar|aplazase|aplazado|aplace|revisar|traspaso|poderes|1969|desalojo|artículos|artículo|urgencia|pensiones|descontento|desastre|cristal|incalculables|verja|gibraltar)$/i;

const construirSubtitulos = (): Caption[] => {
  const out: Caption[] = [];
  const pagina = (ws: { texto: string; ini: number; fin: number }[]) => {
    let car = 0;
    ws.forEach((p, k) => {
      car += p.texto.length + 1;
      const sig = ws[k + 1];
      const corte = !sig || car + sig.texto.length > 28 || (/[,.:;?!…]$/.test(p.texto) && car > 14);
      if (corte) car = 0;
      out.push({ text: (k ? " " : "") + p.texto, startMs: Math.round(p.ini * 1000), endMs: Math.round(p.fin * 1000), timestampMs: null, confidence: null, pageBreakAfter: corte });
    });
  };
  for (const c of COLOCADAS) {
    if (c.tipo === "voz") {
      const ini = tramoVoz(c.id).desde;
      for (const fr of tiempos.frasesTemporizadas(c.id)) pagina(fr.palabras.map((p) => ({ texto: p.texto, ini: c.desde + p.inicio - ini, fin: c.desde + p.fin - ini })));
    } else if (c.tipo === "clip") {
      const ws = (palabrasPleno as Palabra[]).filter((p) => p.a >= c.a - 0.05 && p.b <= c.b + 0.15);
      pagina(ws.map((p) => ({ texto: p.t, ini: c.desde + p.a - c.a, fin: c.desde + p.b - c.a })));
    }
  }
  return out;
};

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
  const i = paginas.findIndex((p, k) => {
    const sig = paginas[k + 1];
    const f = Math.min(sig ? sig[0].startMs : Infinity, p[p.length - 1].endMs + 300);
    return ms >= p[0].startMs && ms < f;
  });
  if (i < 0) return null;
  const pag = paginas[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 70, paddingRight: 70 }}>
      <div style={{ fontFamily: T.texto, fontWeight: 800, fontSize: 52, lineHeight: 1.22, textAlign: "center", color: C.blanco, backgroundColor: "rgba(5,6,10,0.84)", padding: "12px 24px", borderLeft: `8px solid ${C.azul}`, maxWidth: 940 }}>
        {pag.map((c, k) => {
          const w = c.text.trimStart();
          const clave = CLAVES.test(w.replace(/[,.:;…?!¿¡«»"]/g, ""));
          const dicha = ms >= c.startMs;
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: dicha ? 1 : 0.45 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { color: C.lima, fontFamily: T.titular, fontWeight: 400, textTransform: "uppercase", fontSize: 54 } : undefined}>{w}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Composición ---------- */

export const PlenoGibraltar: React.FC = () => {
  const { fps } = useVideoConfig();
  const captions = useMemo(construirSubtitulos, []);
  // Música: discreta bajo la voz; desaparece durante el enfrentamiento; vuelve emotiva al cierre.
  const tension = COLOCADAS.find((c) => c.tipo === "voz" && c.id === "n11")!;
  const cierre = COLOCADAS.find((c) => c.tipo === "voz" && c.id === "n12")!;
  const volMusica = (f: number) => {
    const s = f / fps;
    return interpolate(s, [0, 1, tension.desde - 1.2, tension.desde + 0.3], [0, 0.15, 0.15, 0], clamp);
  };
  const volFinal = (f: number) => {
    const s = f / fps;
    const d = TOTAL - cierre.desde + 0.5;
    return interpolate(s, [0, 1.5, d - 3, d], [0, 0.32, 0.32, 0], clamp);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.negro }}>
      {COLOCADAS.map((c, i) => {
        const desde = aFrames(c.desde);
        const dur = aFrames(c.desde + c.dur) - desde;
        if (c.tipo === "clip") {
          return (
            <Sequence key={i} name={`Corte ${Math.floor(c.a / 60)}:${String(Math.floor(c.a % 60)).padStart(2, "0")}`} from={desde} durationInFrames={dur}>
              {c.visual ? (
                <>
                  <VisualVoz visual={c.visual} dur={c.dur} />
                  <Sequence layout="none">
                    <Audio src={staticFile(VIDEO)} trimBefore={Math.round(c.a * 30)} />
                  </Sequence>
                </>
              ) : (
                <PlanoPleno desde={c.a} quien={c.quien} dur={dur} zoom={c.zoom} />
              )}
              {c.visual ? null : <Nombre quien={c.quien} />}
              {c.rotulo ? <Rotulo texto={c.rotulo} /> : null}
            </Sequence>
          );
        }
        if (c.tipo === "voz") {
          const { desde: va } = tramoVoz(c.id);
          return (
            <Sequence key={i} name={`Locución ${c.id}`} from={desde} durationInFrames={dur}>
              <VisualVoz visual={c.visual} dur={c.dur} />
              <Audio src={staticFile("pleno/locucion.mp3")} trimBefore={aFrames(va)} />
            </Sequence>
          );
        }
        return (
          <Sequence key={i} name={`Pausa ${c.visual}`} from={desde} durationInFrames={dur}>
            <VisualVoz visual={c.visual} dur={c.dur} />
          </Sequence>
        );
      })}
      <Subtitulos captions={captions} />
      {existe("pleno/musica.mp3") ? <Audio name="Música documental" src={staticFile("pleno/musica.mp3")} volume={volMusica} /> : null}
      {existe("pleno/musica-final.mp3") ? (
        <Sequence name="Música final" from={aFrames(cierre.desde - 0.5)}>
          <Audio src={staticFile("pleno/musica-final.mp3")} volume={volFinal} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
