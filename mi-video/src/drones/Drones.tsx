/**
 * «Un cuento de Navidad en el cielo de La Línea»: montaje navideño del espectáculo de drones (≈ 2:55, 1080 × 1920).
 * Fuentes (vídeos facilitados por InfoLinense):
 *  - Vista aérea (horizontal 4K, con el audio limpio del espectáculo): public/drones/aer-<id>.mp4 y aud2-<id>.m4a.
 *  - Vista desde tierra (vertical, con el Peñón): public/drones/esp-<id>.mp4 (1 s de margen antes de cada tramo).
 *  - Despegue y aterrizaje en la pista: public/drones/despegue.mp4.
 * Las dos grabaciones van sincronizadas: tiempo aéreo = tiempo desde tierra + 15,85 s.
 * Toda la narración y la música son el audio de la vista aérea; cada tramo alterna las dos perspectivas.
 */
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { MARCA } from "../marca/marca";
import palabras from "./palabras2.json";
import config from "./tramos2.json";

const SERIF = "Fraunces";
const SANS = "Plus Jakarta Sans";
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-italic.woff2"), weight: "400", style: "italic" });
for (const w of ["500", "700", "800"]) loadFont({ family: SANS, url: staticFile(`amigo/fonts/plus-jakarta-sans-latin-${w}-normal.woff2`), weight: w });

const FPS = 30;
const CRUCE = 0.4;
const FIRMA = 3.2;
const MARGEN = 1;
const ORO = "#E3C06A";
const ORO_CLARO = "#F6E2A8";
const CREMA = "#F7F1E3";
const NOCHE = "#050F33";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
const p = (f: number, a: number, b: number, e: (t: number) => number = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

/* ---------- Línea de tiempo ---------- */

type Fuente = "aer" | "esp" | "desp";
type Pieza = { readonly fuente: Fuente; readonly src: string; readonly desde: number; readonly dur: number };
type TramoCfg = { readonly id: string; readonly a: readonly number[]; readonly orden?: string; readonly piezas?: readonly (readonly (string | number)[])[] };

const TRAMOS = (config.tramos as TramoCfg[]).map((t) => {
  const [a0, a1] = t.a;
  const dur = a1 - a0;
  let piezas: Pieza[];
  if (t.piezas) {
    // piezas explícitas: [fuente, segundo de la fuente, duración]
    piezas = t.piezas.map(([fuente, desde, d]) => {
      const f = fuente as Fuente;
      const src = f === "desp" ? "drones/despegue.mp4" : `drones/aer-${t.id}.mp4`;
      // los recortes aéreos empiezan 1 s antes del primer segundo aéreo usado en el tramo
      const base = f === "aer" ? (t.piezas!.find((q) => q[0] === "aer")![1] as number) - MARGEN : 0;
      return { fuente: f, src, desde: (desde as number) - base, dur: d as number };
    });
  } else {
    // mitad aérea y mitad desde tierra, en el orden indicado (sincronizadas)
    const d1 = Math.round(dur * 0.5 * 10) / 10;
    const aer = (desde: number, d: number): Pieza => ({ fuente: "aer", src: `drones/aer-${t.id}.mp4`, desde: MARGEN + desde, dur: d });
    const esp = (desde: number, d: number): Pieza => ({ fuente: "esp", src: `drones/esp-${t.id}.mp4`, desde: MARGEN + desde, dur: d });
    piezas = t.orden === "aer" ? [aer(0, d1), esp(d1, dur - d1)] : [esp(0, d1), aer(d1, dur - d1)];
  }
  return { id: t.id, a0, a1, dur, piezas };
});

const LINEA = (() => {
  let t = 0;
  return TRAMOS.map((tr, i) => {
    const r = { ...tr, en: t };
    t += tr.dur - (i < TRAMOS.length - 1 ? CRUCE : 0);
    return r;
  });
})();
const FIN_TRAMOS = LINEA[LINEA.length - 1].en + LINEA[LINEA.length - 1].dur;
export const DURACION_DRONES = Math.round((FIN_TRAMOS + FIRMA) * FPS);

/* ---------- Ambiente navideño: cielo, estrellas y destellos ---------- */

const Destellos: React.FC<{ readonly n?: number; readonly fuerza?: number }> = ({ n = 60, fuerza = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="halo">
            <stop offset="0" stopColor={ORO_CLARO} stopOpacity="0.9" />
            <stop offset="1" stopColor={ORO} stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: n }).map((_, i) => {
          const vel = 0.3 + random(`v${i}`) * 0.9;
          const x = random(`x${i}`) * 1080 + Math.sin(frame / 45 + i) * 12;
          const y = ((random(`y${i}`) * 2100 + frame * vel) % 2100) - 90;
          const r = 1.2 + random(`r${i}`) * 3.2;
          const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / (9 + (i % 7)) + i));
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? CREMA : ORO_CLARO} opacity={0.42 * tw * fuerza} />;
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          // destellos en cruz que aparecen y desaparecen
          const ciclo = 70 + (i % 3) * 20;
          const t = ((frame + i * 37) % ciclo) / ciclo;
          const e = Math.sin(t * Math.PI);
          const x = random(`gx${i}-${Math.floor((frame + i * 37) / ciclo)}`) * 1000 + 40;
          const y = random(`gy${i}-${Math.floor((frame + i * 37) / ciclo)}`) * 1500 + 120;
          return (
            <g key={`g${i}`} transform={`translate(${x} ${y}) scale(${e * fuerza})`} opacity={e * 0.9 * fuerza}>
              <circle r={14} fill="url(#halo)" />
              <path d="M 0 -22 L 3 -3 L 22 0 L 3 3 L 0 22 L -3 3 L -22 0 L -3 -3 Z" fill={ORO_CLARO} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Cielo: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(130% 70% at 50% 40%, #0F2668 0%, #081948 40%, ${NOCHE} 80%)` }} />;

/** Estrella de Navidad dibujada con trazo dorado, halo y rayos. */
const Estrella: React.FC<{ readonly e: number; readonly x: number; readonly y: number; readonly tam?: number }> = ({ e, x, y, tam = 1 }) => {
  const frame = useCurrentFrame();
  const puntas = 8;
  const pts = Array.from({ length: puntas * 2 }).map((_, i) => {
    const r = i % 2 ? 26 : i % 4 === 0 ? 110 : 62;
    const a = (i / (puntas * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  });
  const largo = 1400;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="aura">
          <stop offset="0" stopColor={ORO_CLARO} stopOpacity="0.85" />
          <stop offset="0.35" stopColor={ORO} stopOpacity="0.35" />
          <stop offset="1" stopColor={ORO} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${tam})`}>
        <circle r={260 * e} fill="url(#aura)" opacity={0.8 * e} />
        <g transform={`rotate(${frame * 0.25})`} opacity={0.55 * e}>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={-1.5} y={-300 * e} width={3} height={190 * e} fill={ORO_CLARO} opacity={i % 2 ? 0.35 : 0.7} transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <path d={`M ${pts.join(" L ")} Z`} fill={ORO} fillOpacity={p(e, 0.6, 1)} stroke={ORO_CLARO} strokeWidth={5} strokeDasharray={largo} strokeDashoffset={largo * (1 - Math.min(1, e * 1.4))} strokeLinejoin="round" />
        <circle r={12} fill="#FFFFFF" opacity={e} />
      </g>
    </svg>
  );
};

/* ---------- Vídeo ---------- */

/** Pieza aérea (horizontal) encajada en vertical: recorte central, bordes fundidos al cielo. */
const Aerea: React.FC<{ readonly pz: Pieza; readonly n: number }> = ({ pz, n }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, n], [1.0, 1.07]);
  const ancho = 1720;
  const alto = (ancho * 9) / 16;
  return (
    <AbsoluteFill>
      <Cielo />
      <div style={{ position: "absolute", left: (1080 - ancho) / 2, top: 560, width: ancho, height: alto, transform: `scale(${z})`, transformOrigin: "50% 60%", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 82%, transparent 100%)", maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 82%, transparent 100%)" }}>
        <OffthreadVideo src={staticFile(pz.src)} muted trimBefore={Math.round(pz.desde * FPS)} trimAfter={Math.round((pz.desde + pz.dur + 0.5) * FPS)} style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

const Vertical: React.FC<{ readonly pz: Pieza; readonly n: number }> = ({ pz, n }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, n], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <OffthreadVideo src={staticFile(pz.src)} muted trimBefore={Math.round(pz.desde * FPS)} trimAfter={Math.round((pz.desde + pz.dur + 0.5) * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const PiezaVideo: React.FC<{ readonly pz: Pieza; readonly primera: boolean }> = ({ pz, primera }) => {
  const frame = useCurrentFrame();
  const n = Math.round((pz.dur + CRUCE) * FPS);
  const op = primera ? 1 : interpolate(frame, [0, CRUCE * FPS], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: op }}>{pz.fuente === "aer" ? <Aerea pz={pz} n={n} /> : <Vertical pz={pz} n={n} />}</AbsoluteFill>;
};

const TramoVideo: React.FC<{ readonly tr: (typeof LINEA)[number] }> = ({ tr }) => {
  const frame = useCurrentFrame();
  const c = Math.round(CRUCE * FPS);
  let t = 0;
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [0, c], [0, 1], clamp) }}>
      {tr.piezas.map((pz, k) => {
        const desde = Math.round(t * FPS);
        t += pz.dur;
        return (
          <Sequence key={k} from={desde} durationInFrames={Math.round((pz.dur + CRUCE) * FPS)} layout="none">
            <PiezaVideo pz={pz} primera={k === 0} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const TramoAudio: React.FC<{ readonly tr: (typeof LINEA)[number]; readonly ultimo: boolean }> = ({ tr, ultimo }) => {
  const n = Math.round((tr.dur + (ultimo ? 1 : 0)) * FPS);
  const c = Math.round(CRUCE * FPS);
  return (
    <Audio
      src={staticFile(`drones/aud2-${tr.id}.m4a`)}
      trimBefore={MARGEN * FPS}
      trimAfter={Math.round((MARGEN + tr.dur + (ultimo ? 1 : 0)) * FPS)}
      volume={(f) => interpolate(f, [0, c, n - c, n], [tr.id === "apertura" ? 0 : 0.15, 1, 1, ultimo ? 0 : 0.15], clamp)}
    />
  );
};

/* ---------- Subtítulos ---------- */

type Pal = { readonly t: string; readonly a: number; readonly b: number };
const SUBS: Pal[] = LINEA.flatMap((tr) =>
  (palabras as Pal[]).filter((w) => w.a >= tr.a0 && w.b <= tr.a1 + 0.05).map((w) => ({ t: w.t, a: tr.en + (w.a - tr.a0), b: tr.en + (w.b - tr.a0) })),
);
const PAGINAS: Pal[][] = (() => {
  const ps: Pal[][] = [];
  let act: Pal[] = [];
  SUBS.forEach((w, i) => {
    const prev = SUBS[i - 1];
    const largo = act.map((x) => x.t).join(" ").length + w.t.length;
    if (act.length && (largo > 30 || (prev && w.a - prev.b > 0.6) || /[.?!]$/.test(prev?.t ?? ""))) {
      ps.push(act);
      act = [];
    }
    act.push(w);
  });
  if (act.length) ps.push(act);
  return ps;
})();
const DORADAS = /navidad|línea|corazón|sueños?|soñar|magia|mágico|cruz|herrera|arte|reyes|cascanueces|clara|estrella|ilusión|príncipe|reino|feliz/i;

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const i = PAGINAS.findIndex((pg, k) => s >= pg[0].a - 0.05 && s < Math.min(PAGINAS[k + 1]?.[0].a ?? Infinity, pg[pg.length - 1].b + 0.5));
  if (i < 0) return null;
  const pg = PAGINAS[i];
  const d = (s - pg[0].a) * FPS;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 90, paddingRight: 90 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, lineHeight: 1.2, textAlign: "center", color: CREMA, background: "rgba(5,15,51,0.62)", border: "2px solid rgba(227,192,106,0.4)", padding: "12px 26px 14px", borderRadius: 18, textShadow: "0 2px 10px rgba(0,0,0,0.6)", opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [10, 0], clamp)}px` }}>
        {pg.map((w, k) => (
          <span key={k} style={{ color: s >= w.a ? (DORADAS.test(w.t) ? ORO : CREMA) : "rgba(247,241,227,0.45)" }}>
            {k ? " " : ""}
            {w.t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Rótulos navideños ---------- */

const Oro: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: `linear-gradient(180deg, ${ORO_CLARO} 0%, ${ORO} 55%, #B8902F 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</span>
);

const Titulo: React.FC<{ readonly e: number; readonly e2: number; readonly y?: number }> = ({ e, e2, y = 560 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 70, paddingRight: 70 }}>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 84, color: ORO_CLARO, opacity: e, transform: `translateY(${(1 - e) * 24}px)`, textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>Un cuento de Navidad</div>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 96, lineHeight: 1.04, color: CREMA, textAlign: "center", letterSpacing: -1.5, marginTop: 10, opacity: e2, transform: `translateY(${(1 - e2) * 30}px) scale(${0.95 + 0.05 * e2})`, textShadow: "0 6px 34px rgba(0,0,0,0.65)" }}>
      en el cielo de <span style={{ whiteSpace: "nowrap" }}><Oro>La Línea</Oro></span>
    </div>
    <div style={{ width: 420 * e2, height: 3, background: `linear-gradient(90deg, transparent, ${ORO}, transparent)`, marginTop: 30 }} />
  </AbsoluteFill>
);

const Apertura: React.FC = () => {
  const f = useCurrentFrame();
  const estrella = p(f, 4, 46, Easing.bezier(0.3, 0.8, 0.3, 1));
  const sal = p(f, 245, 280);
  return (
    <AbsoluteFill style={{ opacity: 1 - sal }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,15,51,0.85) 0%, rgba(5,15,51,0.55) 40%, rgba(5,15,51,0.2) 70%, rgba(5,15,51,0.6) 100%)" }} />
      <Estrella e={estrella} x={540} y={400} />
      <Titulo e={p(f, 30, 52)} e2={p(f, 42, 70, Easing.bezier(0.3, 1.35, 0.6, 1))} />
    </AbsoluteFill>
  );
};

const Firma: React.FC = () => {
  const f = useCurrentFrame();
  const e = p(f, 0, 16);
  return (
    <AbsoluteFill style={{ opacity: e }}>
      <Cielo />
      <Destellos n={70} />
      <Estrella e={p(f, 2, 34)} x={540} y={560} tam={0.8} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 800 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 120, color: CREMA, opacity: p(f, 10, 26), transform: `translateY(${(1 - p(f, 10, 30)) * 20}px)`, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
          ¡Feliz <Oro>Navidad</Oro>!
        </div>
        <Img src={MARCA.logo} style={{ width: 380, marginTop: 70, opacity: p(f, 24, 40) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Brillo dorado breve en cada cambio de tramo. */
const Brillo: React.FC = () => {
  const f = useCurrentFrame();
  const e = Math.sin(p(f, 0, 18) * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(60% 40% at 50% 38%, rgba(246,226,168,${0.22 * e}) 0%, rgba(246,226,168,0) 70%)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(540 560) scale(${e * 1.4}) rotate(${f * 3})`} opacity={e}>
          <path d="M 0 -40 L 5 -5 L 40 0 L 5 5 L 0 40 L -5 5 L -40 0 L -5 -5 Z" fill={ORO_CLARO} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Composición ---------- */

export const DronesNavidad: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NOCHE }}>
    {LINEA.map((tr, i) => (
      <Sequence key={tr.id} name={tr.id} from={Math.round(tr.en * FPS)} durationInFrames={Math.round((tr.dur + (i === LINEA.length - 1 ? 1 : 0)) * FPS)} premountFor={FPS}>
        <TramoVideo tr={tr} />
        <TramoAudio tr={tr} ultimo={i === LINEA.length - 1} />
      </Sequence>
    ))}
    <Destellos n={40} fuerza={0.7} />
    {LINEA.slice(2, -1).map((tr) => (
      <Sequence key={`b-${tr.id}`} from={Math.round(tr.en * FPS)} durationInFrames={20} layout="none">
        <Brillo />
      </Sequence>
    ))}
    <Sequence name="Apertura" durationInFrames={Math.round(9.6 * FPS)}>
      <Apertura />
    </Sequence>
    <Subtitulos />
    <Sequence name="Firma" from={Math.round(FIN_TRAMOS * FPS) - 8}>
      <Firma />
    </Sequence>
  </AbsoluteFill>
);

/** Portada: el cascanueces sobre el Peñón, estrella, brillos y titular. */
export const MiniaturaDrones: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NOCHE }}>
    <OffthreadVideo src={staticFile("drones/esp-portada.mp4")} muted trimBefore={MARGEN * FPS} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,15,51,0.7) 0%, rgba(5,15,51,0.1) 22%, rgba(5,15,51,0.1) 52%, rgba(5,15,51,0.9) 72%, rgba(5,15,51,0.95) 100%)" }} />
    <Destellos n={50} />
    <Estrella e={1} x={540} y={250} tam={0.6} />
    <Titulo e={1} e2={1} y={1180} />
    <Img src={MARCA.logo} style={{ position: "absolute", left: 390, bottom: 180, width: 300 }} />
  </AbsoluteFill>
);
