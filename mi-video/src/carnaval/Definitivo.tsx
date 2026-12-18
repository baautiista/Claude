/**
 * Carnaval de la Concha Fina 2027 — VERSIÓN DEFINITIVA (Carnavalinense × InfoLinense).
 * Reutiliza tal cual las escenas del vídeo principal (Carnaval.tsx) y su locución aprobada, e incorpora:
 *  - Jartible del Carnaval 2027 (Rocío Delgado Carrasco, «La Indu»), entre Dios Momo y los Voláores de Plata.
 *  - Tras «… será…»: redoble, golpe y revelación de Lola Bautista Lima; 1995 — 2027; sus Ninfas (Aitana y Ana);
 *    las tres juntas (Lola dorada en el centro, Ninfas azules a los lados) y cierre Carnavalinense × InfoLinense.
 * Las escenas existentes no cambian: solo se desplazan JART fotogramas a partir de los Voláores.
 */
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Candidata, CENTRO_RECORTE, Cierre, Explosion, type Id, imgCand, NinfaSlot, Nombre, NOMBRES, textoBlanco, textoOro } from "../candidatas/Candidatas";
import { FUENTE } from "../marca/marca";
import {
  AZUL,
  AZUL_CLARO,
  clamp,
  Confeti,
  DISPLAY,
  DURACION_CARNAVAL,
  EscenaPersona,
  fr,
  Franjas,
  golpe,
  ini,
  INICIO_SUSPENSE,
  lerp,
  Logos,
  MARINO,
  OROS,
  p,
  PIEZAS,
  Rayos,
  S,
  salto,
  Subtitulos,
  Suspense,
  TRANSICION,
} from "./Carnaval";
import vJartible from "./voz-jartible/locucion-tiempos.json";
import vMadre from "./voz-madre/locucion-tiempos.json";
import vCierre from "./voz-cierre/locucion-tiempos.json";

const FPS = 30;
type Pal = { readonly inicio: number; readonly fin: number };
type Voz = { frases: { texto: { inicio: number; fin: number; palabras: Pal[] }[] } };
const pal = (v: unknown) => (v as Voz).frases.texto[0].palabras;

/* ---------- Línea de tiempo ---------- */

const VOL = fr(ini("volaores")); // donde se inserta la Jartible
export const JART = 300; // 10,0 s
const E = DURACION_CARNAVAL + JART; // fin de «… será…» en la versión definitiva
const REDOBLE = 36; // 1,2 s de redoble antes del golpe
const G = E + REDOBLE; // golpe y revelación
const V = { lola: G + 6, madre: G + 48, ninfas: G + 271, cierre: G + 424 } as const;
const SLOT_AITANA = V.ninfas + 20;
const SLOT_ANA = SLOT_AITANA + 44;
const GRUPO = SLOT_ANA + 44;
const CIERRE = V.cierre - 4;
export const DURACION_DEFINITIVO = G + 561; // ≈ 72,5 s

/** Fotograma «antiguo» (vídeo principal) correspondiente a un fotograma de la versión definitiva. */
const antiguo = (f: number) => (f < VOL ? f : f >= VOL + JART ? f - JART : -1);
const nuevo = (fAnt: number) => (fAnt < VOL ? fAnt : fAnt + JART);

/* ---------- Subtítulos de las locuciones nuevas (mismo estilo que el vídeo) ---------- */

const SubsVoz: React.FC<{ readonly palabras: Pal[]; readonly texto: string; readonly por?: number }> = ({ palabras, texto, por = 4 }) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const w = texto.split(" ");
  const pags: number[][] = [];
  for (let i = 0; i < w.length; i += por) pags.push(Array.from({ length: Math.min(por, w.length - i) }, (_, k) => i + k));
  const pg = pags.find((pg, k) => s >= palabras[pg[0]].inicio - 0.05 && s < (pags[k + 1] ? palabras[pags[k + 1][0]].inicio : palabras[pg[pg.length - 1]].fin + 0.4));
  if (!pg) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, paddingLeft: 80, paddingRight: 80 }}>
      <div style={{ textAlign: "center", lineHeight: 1.12 }}>
        {pg.map((k) => {
          const a = palabras[k];
          const activa = s >= a.inicio && s < a.fin + 0.08;
          return (
            <span key={k} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: activa ? "#FFD23F" : s >= a.inicio ? "#FFFFFF" : "rgba(255,255,255,0.55)", WebkitTextStroke: `9px ${MARINO}`, paintOrder: "stroke fill", display: "inline-block", transform: `translateY(${activa ? -4 : 0}px)`, marginLeft: "0.2em", marginRight: "0.2em" }}>
              {w[k]}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.35, dur = 1.5 }) => (
  <Sequence from={en} durationInFrames={Math.round(dur * FPS)} layout="none">
    <Audio src={staticFile(`carnaval/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/* =========================================================
 * 5. JARTIBLE DEL CARNAVAL 2027
 * ======================================================= */

const JARTIBLE = { id: "jartible", color: "#3B67CE", color2: "#4368C7", escena: "momo" as const };

/** Corazones discretos que suben. */
const Corazones: React.FC<{ readonly t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 9 }).map((_, i) => {
      const k = (t * 0.28 + i / 9) % 1;
      const x = 90 + ((i * 137) % 900) + Math.sin(t * 2 + i) * 20;
      const y = 1500 - k * 1250;
      const s = 0.5 + (i % 3) * 0.2;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.sin(k * Math.PI) * 0.7}>
          <path d="M 0 22 C -34 -6 -50 -34 -28 -50 C -11 -62 0 -45 0 -34 C 0 -45 11 -62 28 -50 C 50 -34 34 -6 0 22 Z" fill={i % 2 ? "#FF3E7F" : "#FF8FB1"} />
        </g>
      );
    })}
  </svg>
);

const Jartible: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const p1 = p(f, 10, 30);
  return (
    <EscenaPersona
      per={JARTIBLE}
      d={JART}
      extras={
        <>
          {/* confeti dorado del diseño, que cae despacio */}
          <Img src={staticFile("carnaval/jartible-confeti.png")} style={{ position: "absolute", left: 0, top: 160 + ((t * 40) % 60), width: 1080, height: 1350, opacity: p1 }} />
          {/* el petirrojo del diseño, con un pequeño salto */}
          <Img src={staticFile("carnaval/jartible-petirrojo.png")} style={{ position: "absolute", left: 0, top: 160, width: 1080, height: 1350, opacity: p(f, 40, 55), transform: `translateY(${-Math.abs(Math.sin(t * 3)) * 10}px)` }} />
          <Corazones t={t} />
        </>
      }
    />
  );
};

/* =========================================================
 * 8. REVELACIÓN DE LOLA + 1995 — 2027
 * ======================================================= */

/** Polaroid con un recorte del collage de Lola (fotos de su infancia en el Carnaval). */
const Polaroid: React.FC<{ readonly r: readonly [number, number, number, number]; readonly x: number; readonly y: number; readonly ancho: number; readonly giro: number; readonly e: number; readonly t: number }> = ({ r, x, y, ancho, giro, e, t }) => {
  const [x0, y0, x1, y1] = r;
  const asp = ((y1 - y0) * 1687) / ((x1 - x0) * 1350);
  const alto = ancho * asp;
  const escala = ancho / ((x1 - x0) * 1350);
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin(t * 1.6 + x) * 8, width: ancho + 24, padding: "12px 12px 40px", background: "#FFFDF6", boxShadow: "0 18px 40px rgba(60,30,0,0.45)", transform: `rotate(${giro * e}deg) scale(${lerp(0.4, 1, e)}) translateZ(0)`, opacity: Math.min(1, e * 2) }}>
      <div style={{ width: ancho, height: alto, overflow: "hidden", position: "relative" }}>
        <Img src={imgCand("lola-collage")} style={{ position: "absolute", width: 1350 * escala, height: 1687 * escala, left: -x0 * 1350 * escala, top: -y0 * 1687 * escala, transform: `scale(${1 + t * 0.01})` }} />
      </div>
    </div>
  );
};

const FOTOS: readonly { r: [number, number, number, number]; x: number; y: number; ancho: number; giro: number }[] = [
  { r: [0.35, 0.0, 0.72, 0.28], x: 50, y: 590, ancho: 290, giro: -7 },
  { r: [0.81, 0.09, 1.0, 0.33], x: 70, y: 880, ancho: 150, giro: 6 },
  { r: [0.0, 0.0, 0.2, 0.22], x: 270, y: 870, ancho: 140, giro: -4 },
];

const Revelacion: React.FC = () => {
  const g = useCurrentFrame(); // 0 = golpe
  const t = g / FPS;
  const flash = interpolate(g, [-3, 2, 16], [0, 1, 0], clamp);
  const anillo = p(g, 0, 22);
  const m = V.madre - G;
  const pm = pal(vMadre);
  const fNuria = m + Math.round(pm[11].inicio * FPS);
  const f1995 = m + Math.round(pm[20].inicio * FPS);
  const bloque = p(g, m, m + 14, salto);
  const chip = p(g, 18, 30, salto) * (1 - p(g, m, m + 10));
  const realce = Math.sin(p(g, f1995 - 4, f1995 + 20) * Math.PI);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${lerp(16, 140, p(g, 1, 17, golpe))}% at 50% 44%)` }}>
        <Candidata id="lola" variante="diosa" f={g - 1} d={V.ninfas - G} ocultarTitulo={p(g, m - 6, m + 8)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 44%, rgba(255,250,225,${flash}) 0%, rgba(255,230,150,${flash * 0.8}) 45%, rgba(255,210,110,0) 100%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {g >= 0 ? <circle cx={540} cy={850} r={300 + anillo * 1400} fill="none" stroke="#FFF6D0" strokeWidth={30 * (1 - anillo)} opacity={1 - anillo} /> : null}
      </svg>
      <Explosion f={g} />
      <Confeti t={t} n={80} colores={OROS} semilla="rc1" estallido={{ x: 80, y: 1980, t0: 0 }} />
      <Confeti t={t} n={80} colores={OROS} semilla="rc2" estallido={{ x: 1000, y: 1980, t0: 0.08 }} />
      <Confeti t={t} n={45} colores={OROS} semilla="rlluvia" velocidad={0.8} />
      {/* fotos de infancia (del collage de su diseño), con profundidad */}
      {FOTOS.map((ft, i) => (
        <Polaroid key={i} {...ft} t={t} e={p(g, m + 10 + i * 8, m + 26 + i * 8, salto) * (1 - p(g, V.ninfas - G - 14, V.ninfas - G))} />
      ))}
      {/* 1995 — 2027 · 32 años después */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 240, opacity: Math.min(1, bloque * 2) * (1 - p(g, V.ninfas - G - 14, V.ninfas - G)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, fontFamily: "Fraunces", fontWeight: 600, fontSize: 118, lineHeight: 1, transform: `scale(${lerp(0.6, 1, bloque)})` }}>
          <span style={{ ...textoOro, transform: `scale(${1 + realce * 0.15})`, display: "inline-block" }}>1995</span>
          <span style={{ width: 70, height: 6, background: "linear-gradient(90deg, #FFF1B8, #E3B04B)", display: "inline-block", borderRadius: 3 }} />
          <span style={{ ...textoOro }}>2027</span>
        </div>
        <div style={{ marginTop: 18, fontFamily: DISPLAY, fontWeight: 900, fontSize: 66, letterSpacing: 3, textTransform: "uppercase", ...textoOro, transform: `scale(${lerp(0.4, 1, p(g, m + 6, m + 20, salto))})` }}>32 años después</div>
        <div style={{ marginTop: 14, fontFamily: "Fraunces", fontStyle: "italic", fontSize: 46, color: "#FFF6D8", textShadow: "0 3px 12px rgba(60,30,0,0.7)", opacity: p(g, fNuria - 4, fNuria + 10) }}>Nuria Lima · Diosa del Carnaval 1995</div>
      </AbsoluteFill>
      {/* nombre y rótulo */}
      <Sequence from={10} durationInFrames={V.ninfas - G - 4} layout="none">
        <NombreLola />
      </Sequence>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, letterSpacing: 2, textTransform: "uppercase", color: "#4A2E07", background: "linear-gradient(180deg, #FFF6D0 0%, #F6D36B 50%, #D9A642 100%)", padding: "10px 28px 12px", borderRadius: 12, boxShadow: "0 10px 26px rgba(60,30,0,0.45)", opacity: Math.min(1, chip * 2), transform: `scale(${lerp(0.3, 1, chip)}) rotate(${-2 * chip}deg)` }}>
          Diosa del Carnaval 2027
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NombreLola: React.FC = () => {
  const f = useCurrentFrame();
  return <Nombre id="lola" f={f} variante="diosa" y={1150} />;
};

/* =========================================================
 * 9. LAS TRES JUNTAS: Lola (dorada) en el centro, Ninfas (azules) a los lados
 * ======================================================= */

const Trio: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const lado = (id: Id, x: number, k: number) => {
    const W = 720;
    const H = (W * 1350) / 1080;
    const e = p(f, k * 4, k * 4 + 16, salto);
    return (
      <Img
        key={id}
        src={imgCand(`${id}-recorte`)}
        style={{ position: "absolute", left: x - W * CENTRO_RECORTE[id], top: 1920 - H - 260, width: W, height: H, transform: `translateY(${(1 - e) * 300}px) scale(${1 + Math.sin(t * 2 + k) * 0.005})`, opacity: Math.min(1, e * 2), filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))", WebkitMaskImage: "linear-gradient(180deg, #000 82%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 82%, transparent 100%)" }}
      />
    );
  };
  const W = 820;
  const H = (W * 1350) / 1080;
  const el = p(f, 2, 20, salto);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(90deg, ${AZUL} 0%, ${AZUL_CLARO} 30%, #E8B64A 42%, #FFE6A0 50%, #E8B64A 58%, ${AZUL_CLARO} 70%, ${AZUL} 100%)` }}>
      <Rayos t={t} colores={["#FFF4CC", "#FFF4CC00"]} op={0.22} cy={900} />
      {lado("aitana", 230, 0)}
      {lado("ana", 860, 1)}
      {/* Lola, la Diosa, en el centro y un poco más adelante, con halo dorado */}
      <Img
        src={imgCand("lola-recorte")}
        style={{ position: "absolute", left: 540 - W * CENTRO_RECORTE.lola, top: 1920 - H - 230, width: W, height: H, transform: `translateY(${(1 - el) * 300}px)`, opacity: Math.min(1, el * 2), filter: "drop-shadow(0 0 40px rgba(255,214,120,0.8)) drop-shadow(0 18px 30px rgba(0,0,0,0.45))", WebkitMaskImage: "linear-gradient(180deg, #000 82%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 82%, transparent 100%)" }}
      />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${MARINO}00 60%, ${MARINO}BB 76%, ${MARINO} 92%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, textTransform: "uppercase", ...textoOro, transform: `scale(${lerp(0.4, 1, p(f, 4, 16, salto))})` }}>Diosa y Ninfas 2027</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 20, right: 20, top: 1340, display: "flex", justifyContent: "space-between" }}>
        {(["aitana", "lola", "ana"] as const).map((id, k) => (
          <div key={id} style={{ width: 340, textAlign: "center", opacity: p(f, 8 + k * 3, 18 + k * 3) }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: id === "lola" ? 62 : 50, lineHeight: 1, textTransform: "uppercase", ...(id === "lola" ? textoOro : { ...textoBlanco, WebkitTextStroke: `7px ${MARINO}` }) }}>{NOMBRES[id].nombre}</div>
            <div style={{ fontFamily: FUENTE.texto, fontWeight: 800, fontSize: 22, color: id === "lola" ? "#FFE7A0" : "#DCE6FF", textTransform: "uppercase", marginTop: 6 }}>{NOMBRES[id].apellidos}</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 22, color: id === "lola" ? "#FFD23F" : "#BFD6FF", textTransform: "uppercase", marginTop: 6, letterSpacing: 1 }}>{id === "lola" ? "Diosa" : "Ninfa"}</div>
          </div>
        ))}
      </div>
      <Confeti t={t} n={70} colores={[...OROS, "#FFFFFF", "#3EC1FF"]} semilla="trio" />
    </AbsoluteFill>
  );
};

/* =========================================================
 * Composición
 * ======================================================= */

export const CarnavalDefinitivo: React.FC = () => {
  const frame = useCurrentFrame();
  const fa = antiguo(frame);
  // logos como en el principal; también durante la Jartible y la revelación; fuera en el cierre (lo protagonizan)
  const logosAnt = fa >= 0 ? p(fa, fr(ini("pregoneros")), fr(ini("pregoneros")) + 12) * (1 - p(fa, fr(ini("suspense")) - 20, fr(ini("suspense")))) : 1;
  const logos = frame < E ? logosAnt : p(frame, V.madre, V.madre + 12) * (1 - p(frame, CIERRE - 8, CIERRE));
  const iniSusp = nuevo(INICIO_SUSPENSE);
  return (
    <AbsoluteFill style={{ backgroundColor: MARINO }}>
      {/* escenas existentes, sin cambios (desplazadas a partir de los Voláores) */}
      {PIEZAS.filter((pz) => pz.id !== "suspense").map(({ id, C }, k) => {
        const desdeAnt = k === 0 ? 0 : fr(ini(id));
        const hastaAnt = fr(ini(PIEZAS[k + 1].id));
        return (
          <Sequence key={id} name={id} from={nuevo(desdeAnt)} durationInFrames={hastaAnt - desdeAnt} premountFor={FPS}>
            <C d={hastaAnt - desdeAnt} />
          </Sequence>
        );
      })}
      <Sequence name="jartible" from={VOL} durationInFrames={JART} premountFor={FPS}>
        <Jartible />
      </Sequence>
      {/* suspense: igual que en el principal y continúa durante el redoble */}
      <Sequence name="suspense" from={iniSusp} durationInFrames={G + 18 - iniSusp} premountFor={FPS}>
        <Suspense ocultarTexto={p(frame, G - 8, G + 2)} />
      </Sequence>
      <Sequence name="revelación" from={G - 1} durationInFrames={V.ninfas - G + 26} premountFor={FPS}>
        <Sequence from={1} layout="none">
          <Revelacion />
        </Sequence>
      </Sequence>
      <Sequence name="ninfa Aitana" from={SLOT_AITANA - 2} durationInFrames={SLOT_ANA - SLOT_AITANA + 2} premountFor={FPS}>
        <NinfaSlot id="aitana" />
      </Sequence>
      <Sequence name="ninfa Ana" from={SLOT_ANA} durationInFrames={GRUPO - SLOT_ANA + 4} premountFor={FPS}>
        <NinfaSlot id="ana" />
      </Sequence>
      <Sequence name="las tres" from={GRUPO} durationInFrames={CIERRE - GRUPO + 20} premountFor={FPS}>
        <Trio />
      </Sequence>
      <Sequence name="cierre" from={CIERRE} premountFor={FPS}>
        <Cierre />
      </Sequence>
      {/* transiciones: las del principal (desplazadas) + las nuevas */}
      {Object.entries(TRANSICION).map(([id, cols]) => (
        <Sequence key={`tr-${id}`} from={nuevo(fr(ini(id as never))) - 16} durationInFrames={34}>
          <Franjas colores={cols} />
        </Sequence>
      ))}
      <Sequence from={VOL - 16} durationInFrames={34}>
        <Franjas colores={["#FF3E7F", "#FFD23F", "#3B67CE"]} />
      </Sequence>
      {[SLOT_AITANA, GRUPO, CIERRE].map((en, k) => (
        <Sequence key={`trn-${k}`} from={en - 16} durationInFrames={36}>
          <Franjas colores={k === 2 ? ["#FFF1B8", "#E3B04B", AZUL] : ["#FFFFFF", AZUL_CLARO, AZUL]} />
        </Sequence>
      ))}
      <Logos e={logos} />
      {/* subtítulos: los del principal (en sus mismos tramos) y los de las locuciones nuevas */}
      <Sequence durationInFrames={VOL}>
        <Subtitulos />
      </Sequence>
      <Sequence from={VOL + JART} durationInFrames={fr(ini("suspense")) - VOL}>
        <Sequence from={-VOL} layout="none">
          <Subtitulos />
        </Sequence>
      </Sequence>
      <Sequence from={VOL + 6} durationInFrames={JART - 6}>
        <SubsVoz palabras={pal(vJartible)} texto="Y Rocío Delgado Carrasco, nuestra querida Indu, será la Jartible del Carnaval 2027. Toda una vida de pasión por las coplas, contagiando su alegría desde cada butaca del teatro." />
      </Sequence>
      <Sequence from={V.madre} durationInFrames={V.ninfas - V.madre}>
        <SubsVoz palabras={pal(vMadre)} texto="Treinta y dos años después, sigue los pasos de su madre, Nuria Lima, quien también fue Diosa del Carnaval en 1995." />
      </Sequence>
      <Sequence from={V.cierre} durationInFrames={DURACION_DEFINITIVO - V.cierre}>
        <SubsVoz palabras={pal(vCierre)} texto="¡Enhorabuena a todos los protagonistas! ¡Que viva el Carnaval de la Concha Fina!" />
      </Sequence>
      {/* locución: la aprobada del principal, partida en dos para hacer hueco a la Jartible, y las nuevas */}
      <Sequence durationInFrames={VOL} layout="none">
        <Audio src={staticFile("carnaval/locucion.mp3")} />
      </Sequence>
      <Sequence from={VOL + JART} layout="none">
        <Audio src={staticFile("carnaval/locucion.mp3")} trimBefore={VOL} />
      </Sequence>
      <Sequence from={VOL + 6} layout="none">
        <Audio src={staticFile("carnaval/voz-jartible/locucion.mp3")} />
      </Sequence>
      <Sequence from={V.lola} layout="none">
        <Audio src={staticFile("carnaval/voz-lola/locucion.mp3")} volume={1.1} />
      </Sequence>
      <Sequence from={V.madre} layout="none">
        <Audio src={staticFile("carnaval/voz-madre/locucion.mp3")} />
      </Sequence>
      <Sequence from={V.ninfas} layout="none">
        <Audio src={staticFile("carnaval/voz-ninfas/locucion.mp3")} />
      </Sequence>
      <Sequence from={V.cierre} layout="none">
        <Audio src={staticFile("carnaval/voz-cierre/locucion.mp3")} />
      </Sequence>
      {/* redoble y golpe musical (de la música carnavalera del proyecto), que se apaga tras el golpe */}
      <Sequence from={E} durationInFrames={REDOBLE + 70} layout="none">
        <Audio src={staticFile("carnaval/musica.mp3")} trimBefore={Math.round(46.8 * FPS)} volume={(f) => interpolate(f, [0, 8, REDOBLE, REDOBLE + 20, REDOBLE + 60], [0.25, 0.6, 0.8, 0.45, 0], clamp)} />
      </Sequence>
      {/* efectos: los del principal, desplazados, y los nuevos */}
      <Sfx src="confeti" en={fr(0.45)} vol={0.4} />
      <Sfx src="golpe" en={fr(0.6)} vol={0.35} />
      {Object.keys(TRANSICION).map((id) => (
        <Sfx key={id} src="whoosh" en={nuevo(fr(ini(id as never) - 0.45))} vol={0.3} dur={1} />
      ))}
      <Sfx src="whoosh" en={VOL - 14} vol={0.3} dur={1} />
      <Sfx src="confeti" en={VOL + 8} vol={0.3} />
      <Sfx src="confeti" en={fr(ini("pregoneros") + 0.1)} vol={0.25} />
      <Sfx src="brillo" en={nuevo(fr(S("volaores", 0, "Miguel") - 0.2))} vol={0.35} />
      <Sfx src="brillo" en={nuevo(fr(S("volaores", 1) - 0.15))} vol={0.35} />
      <Sfx src="brillo" en={nuevo(fr(S("volaores", 2) - 0.1))} vol={0.35} />
      <Sfx src="brillo" en={nuevo(fr(S("diosa", 0, "aniversario")))} vol={0.4} />
      <Sfx src="golpe" en={G} vol={0.55} />
      <Sfx src="confeti" en={G + 1} vol={0.45} />
      <Sfx src="brillo" en={G + 4} vol={0.4} />
      <Sfx src="brillo" en={V.madre + 4} vol={0.3} />
      {[SLOT_AITANA, SLOT_ANA, GRUPO].map((en) => (
        <Sfx key={en} src="whoosh" en={en - 12} vol={0.28} dur={1} />
      ))}
      <Sfx src="brillo" en={CIERRE} vol={0.4} />
      <Sfx src="confeti" en={CIERRE + 4} vol={0.4} />
      <Sfx src="confeti" en={V.cierre + 60} vol={0.35} />
    </AbsoluteFill>
  );
};

/** Figura recortada colocada por la cabeza: (hx, top) = centro de la cabeza y parte superior; wc = ancho del lienzo mostrado. */
const Figura: React.FC<{ readonly src: string; readonly cab: number; readonly y0: number; readonly hx: number; readonly top: number; readonly wc: number; readonly asp?: number; readonly halo?: boolean; readonly fundir?: number }> = ({ src, cab, y0, hx, top, wc, asp = 1688 / 1350, halo = false, fundir }) => {
  const hc = wc * asp;
  return (
    <Img
      src={src}
      style={{ position: "absolute", left: hx - cab * wc, top: top - y0 * hc, width: wc, height: hc, ...(fundir ? { WebkitMaskImage: `linear-gradient(180deg, #000 ${fundir * 100 - 8}%, transparent ${fundir * 100}%)`, maskImage: `linear-gradient(180deg, #000 ${fundir * 100 - 8}%, transparent ${fundir * 100}%)` } : {}), filter: halo ? "drop-shadow(0 0 45px rgba(255,214,120,0.95)) drop-shadow(0 14px 26px rgba(0,0,0,0.45))" : "drop-shadow(0 14px 26px rgba(0,0,0,0.45))" }}
    />
  );
};

/** Portada de la versión definitiva: todos los protagonistas, con la Diosa en el centro. */
export const MiniaturaDefinitivo: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${AZUL} 0%, ${AZUL_CLARO} 40%, #E8B64A 72%, #8A5A12 100%)` }}>
    <Rayos t={0.3} colores={["#FFF4CC", "#FFF4CC00"]} op={0.25} cy={1050} />
    {/* fila de atrás: Voláores de Plata, Dios Momo y Jartible */}
    <Figura src={staticFile("carnaval/volaor-bau-recorte.png")} cab={0.495} y0={0.019} hx={118} top={590} wc={400} fundir={0.69} />
    <Figura src={staticFile("carnaval/volaor-valdivia-recorte.png")} cab={0.489} y0={0.054} hx={330} top={620} wc={380} fundir={0.69} />
    <Figura src={staticFile("carnaval/momo-recorte.png")} cab={0.467} y0={0.169} hx={560} top={600} wc={470} />
    <Figura src={staticFile("carnaval/jartible-recorte.png")} cab={0.458} y0={0.213} hx={880} top={620} wc={460} asp={1687 / 1350} />
    {/* fila del medio: pregoneros, pregonera infantil y Los Faeles */}
    <Figura src={staticFile("carnaval/pregoneros-recorte.png")} cab={0.5} y0={0.177} hx={290} top={850} wc={600} />
    <Figura src={staticFile("carnaval/infantil-recorte.png")} cab={0.437} y0={0.077} hx={700} top={830} wc={500} />
    <div style={{ position: "absolute", left: 868, top: 900, width: 190, padding: "8px 8px 26px", background: "#F4F6FA", transform: "rotate(4deg)", boxShadow: "0 12px 24px rgba(0,0,0,0.45)" }}>
      <div style={{ width: 174, height: 134, overflow: "hidden", position: "relative" }}>
        <Img src={staticFile("carnaval/volaor-faeles-foto.png")} style={{ position: "absolute", width: 174 / 0.728, height: (174 / 0.728) * 1.25, left: -0.136 * (174 / 0.728), top: -0.112 * (174 / 0.728) * 1.25 }} />
      </div>
      <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 16, color: MARINO, textTransform: "uppercase" }}>Los Faeles</div>
    </div>
    {/* delante: las Ninfas y la Diosa en el centro */}
    <Figura src={imgCand("aitana-recorte")} cab={0.669} y0={0.113} hx={185} top={1170} wc={640} asp={1687 / 1350} />
    <Figura src={imgCand("ana-recorte")} cab={0.727} y0={0.191} hx={895} top={1185} wc={640} asp={1687 / 1350} />
    <Figura src={imgCand("lola-recorte")} cab={0.724} y0={0.08} hx={540} top={1120} wc={740} asp={1687 / 1350} halo />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${MARINO}F2 0%, ${MARINO}AA 22%, ${MARINO}00 32%, rgba(74,46,7,0) 78%, rgba(74,46,7,0.9) 92%)` }} />
    <Logos e={1} arriba={130} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 60, color: "#FFFFFF", textTransform: "uppercase", WebkitTextStroke: `9px ${MARINO}`, paintOrder: "stroke fill" }}>Protagonistas del</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, lineHeight: 1, color: "#FFD23F", textTransform: "uppercase", WebkitTextStroke: `12px ${MARINO}`, paintOrder: "stroke fill", transform: "rotate(-3deg)", marginTop: 4 }}>Carnaval 2027</div>
      <div style={{ marginTop: 12, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, color: "#FFFFFF", background: "#FF3E7F", padding: "6px 24px 8px", borderRadius: 14, textTransform: "uppercase", transform: "rotate(2deg)" }}>Concha Fina</div>
    </AbsoluteFill>
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 230 }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 40, letterSpacing: 2, textTransform: "uppercase", color: "#4A2E07", background: "linear-gradient(180deg, #FFF6D0 0%, #F6D36B 50%, #D9A642 100%)", padding: "12px 30px 14px", borderRadius: 12, boxShadow: "0 10px 26px rgba(60,30,0,0.5)" }}>Lola Bautista Lima · Diosa 2027</div>
    </AbsoluteFill>
    <Confeti t={1.1} n={60} colores={[...OROS, "#FFFFFF", "#FF3E7F", "#3EC1FF"]} semilla="portada-def" />
  </AbsoluteFill>
);
