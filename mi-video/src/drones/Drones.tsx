/**
 * «Un cuento de Navidad en el cielo de La Línea»: montaje del espectáculo de drones (≈ 2:50, 1080 × 1920).
 * Fuentes (vídeos reales de InfoLinense):
 *  - public/drones/esp-*.mp4: tramos del espectáculo con la narración (original 4K HDR de 13:20, convertido a 1080p SDR).
 *  - public/drones/despegue.mp4: despegue y aterrizaje de los drones en la pista, con el Peñón al fondo.
 * Se conserva la voz del narrador y la música originales; cada tramo es una frase del cuento con su figura.
 * Hueco previsto: cuando llegue el vídeo desde otra perspectiva, se añade como fuente "otra" en TRAMOS.
 */
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, FUENTE, MARCA } from "../marca/marca";
import palabras from "./palabras.json";

const FPS = 30;
const CRUCE = 0.35; // segundos de fundido entre tramos

type Fuente = "esp" | "desp";
type Tramo = {
  readonly id: string;
  /** vídeo: fuente y segundos [desde, hasta] */
  readonly v: readonly [Fuente, number, number];
  /** audio del espectáculo: segundos [desde, hasta] (por defecto, el mismo tramo del vídeo) */
  readonly a?: readonly [number, number];
  /** recorte de audio (public/drones/esp-<clip>.mp4) si no es el del propio tramo */
  readonly aClip?: string;
};

const TRAMOS: readonly Tramo[] = [
  { id: "apertura", v: ["esp", 769.8, 773.8], a: [60.0, 64.0], aClip: "musica" },
  { id: "intro", v: ["desp", 15.0, 32.4], a: [39.1, 56.5] },
  { id: "arbol", v: ["esp", 81.6, 92.0] },
  { id: "soldado", v: ["esp", 104.6, 113.2] },
  { id: "reloj", v: ["esp", 149.8, 159.0] },
  { id: "ratones", v: ["esp", 227.6, 236.5] },
  { id: "batalla", v: ["esp", 274.8, 283.8] },
  { id: "clara", v: ["esp", 331.0, 339.4] },
  { id: "principe", v: ["esp", 364.8, 374.0] },
  { id: "reino", v: ["esp", 404.2, 414.2] },
  { id: "corazon", v: ["esp", 480.6, 489.25] },
  { id: "esferas", v: ["esp", 516.0, 525.4] },
  { id: "reyes", v: ["esp", 546.6, 557.3] },
  { id: "cruz", v: ["esp", 576.6, 587.2] },
  { id: "museo", v: ["esp", 639.2, 648.6] },
  { id: "diez", v: ["esp", 694.6, 703.4] },
  { id: "magico", v: ["esp", 767.2, 776.0] },
  { id: "final", v: ["desp", 50.0, 62.0], a: [796.9, 800.5] },
];
const FIRMA = 2.4;

/** Línea de tiempo: cada tramo empieza CRUCE segundos antes de que acabe el anterior. */
const LINEA = (() => {
  let t = 0;
  return TRAMOS.map((tr, i) => {
    const dur = tr.v[2] - tr.v[1];
    const r = { ...tr, en: t, dur };
    t += dur - (i < TRAMOS.length - 1 ? CRUCE : 0);
    return r;
  });
})();
const FIN_TRAMOS = LINEA[LINEA.length - 1].en + LINEA[LINEA.length - 1].dur;
export const DURACION_DRONES = Math.round((FIN_TRAMOS + FIRMA) * FPS);

/**
 * Del original (4K HDR, 13:20) solo se convierten los tramos usados, con 1 s de margen:
 * public/drones/esp-<id>.mp4 empieza 1 s antes del segundo indicado en TRAMOS.
 */
const MARGEN = 1;
const clipEsp = (id: string) => staticFile(`drones/esp-${id}.mp4`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- Subtítulos de la narración ---------- */

type Pal = { readonly t: string; readonly a: number; readonly b: number };
/** Palabras del narrador colocadas en la línea de tiempo del montaje. */
const SUBS: Pal[] = LINEA.flatMap((tr) => {
  const [a0, a1] = tr.a ?? [tr.v[1], tr.v[2]];
  if (tr.id === "apertura") return [];
  return (palabras as Pal[])
    .filter((w) => w.a >= a0 && w.b <= a1 + 0.05)
    .filter((w) => !(w.a >= 489.2 && w.a < 490)) // voces del público tras «soñar»
    .map((w) => ({ t: w.t, a: tr.en + (w.a - a0), b: tr.en + (w.b - a0) }));
});
/** Páginas: se corta en pausas, en final de frase o a los ~30 caracteres. */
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

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const i = PAGINAS.findIndex((pg, k) => s >= pg[0].a - 0.05 && s < Math.min(PAGINAS[k + 1]?.[0].a ?? Infinity, pg[pg.length - 1].b + 0.5));
  if (i < 0) return null;
  const pg = PAGINAS[i];
  const d = (s - pg[0].a) * FPS;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 90, paddingRight: 90 }}>
      <div style={{ fontFamily: FUENTE.texto, fontWeight: 800, fontSize: 50, lineHeight: 1.2, textAlign: "center", color: COLOR.blanco, background: "rgba(6,30,92,0.78)", padding: "12px 26px 14px", borderRadius: 14, opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [10, 0], clamp)}px` }}>
        {pg.map((w, k) => (
          <span key={k} style={{ color: s >= w.a ? (/navidad|línea|corazón|sueños?|soñar|magia|cruz|herrera|arte|reyes|cascanueces|clara/i.test(w.t) ? COLOR.lima : COLOR.blanco) : "rgba(255,255,255,0.45)" }}>
            {k ? " " : ""}
            {w.t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Tramos de vídeo con fundido ---------- */

const TramoVideo: React.FC<{ readonly tr: (typeof LINEA)[number]; readonly ultimo: boolean }> = ({ tr, ultimo }) => {
  const frame = useCurrentFrame();
  const n = Math.round(tr.dur * FPS);
  const c = Math.round(CRUCE * FPS);
  const op = interpolate(frame, [0, c], [0, 1], clamp);
  const zoom = interpolate(frame, [0, n], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{ opacity: tr.id === "apertura" ? 1 : op }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {tr.v[0] === "esp" ? (
          <OffthreadVideo src={clipEsp(tr.id)} muted trimBefore={MARGEN * FPS} trimAfter={Math.round((MARGEN + tr.dur) * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <OffthreadVideo src={staticFile("drones/despegue.mp4")} muted trimBefore={Math.round(tr.v[1] * FPS)} trimAfter={Math.round(tr.v[2] * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </AbsoluteFill>
      {ultimo ? null : null}
    </AbsoluteFill>
  );
};

const TramoAudio: React.FC<{ readonly tr: (typeof LINEA)[number]; readonly ultimo: boolean }> = ({ tr, ultimo }) => {
  const n = Math.round(tr.dur * FPS);
  const c = Math.round(CRUCE * FPS);
  const [a0, a1] = tr.a ?? [tr.v[1], tr.v[2]];
  return (
    <Audio
      src={staticFile(`drones/aud-${tr.aClip ?? tr.id}.m4a`)}
      trimBefore={MARGEN * FPS}
      trimAfter={Math.round((MARGEN + a1 - a0) * FPS)}
      volume={(f) => interpolate(f, [0, c, n - c, n], [tr.id === "apertura" ? 1 : 0, 1, 1, ultimo ? 0 : 0.2], clamp)}
    />
  );
};

/* ---------- Rótulos ---------- */

const Apertura: React.FC = () => {
  const f = useCurrentFrame();
  const e = interpolate(f, [4, 20], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const sal = interpolate(f, [100, 116], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: 1 - sal }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.85) 0%, rgba(6,30,92,0.35) 30%, rgba(6,30,92,0) 45%)" }} />
      <div style={{ position: "absolute", left: 80, top: 210, background: COLOR.azul, color: COLOR.blanco, fontFamily: FUENTE.rotulo, fontWeight: 800, fontSize: 28, letterSpacing: 4, padding: "8px 20px", clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` }}>NAVIDAD</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, fontFamily: FUENTE.display, fontWeight: 800, fontSize: 92, lineHeight: 1.02, color: COLOR.blanco, letterSpacing: -2, opacity: e, transform: `translateY(${(1 - e) * 30}px)`, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        Un cuento de Navidad <span style={{ color: COLOR.lima }}>en el cielo de La Línea</span>
      </div>
    </AbsoluteFill>
  );
};

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const e = interpolate(f, [6, 18], [0, 1], clamp) * interpolate(f, [150, 165], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 80, top: 210, opacity: e, display: "flex", gap: 12, alignItems: "center" }}>
      <div style={{ background: COLOR.azul, color: COLOR.blanco, fontFamily: FUENTE.rotulo, fontWeight: 800, fontSize: 28, letterSpacing: 4, padding: "8px 20px" }}>NAVIDAD</div>
      <div style={{ fontFamily: FUENTE.rotulo, fontWeight: 700, fontSize: 30, color: COLOR.blanco, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>Espectáculo de drones</div>
    </div>
  );
};

const Firma: React.FC = () => {
  const f = useCurrentFrame();
  const e = interpolate(f, [0, 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.azul, clipPath: `circle(${e * 120}% at 50% 50%)`, justifyContent: "center", alignItems: "center" }}>
      <Img src={MARCA.logo} style={{ width: 560, opacity: interpolate(f, [8, 18], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

/* ---------- Composición ---------- */

export const DronesNavidad: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {LINEA.map((tr, i) => {
        const ultimo = i === LINEA.length - 1;
        return (
          <Sequence key={tr.id} name={tr.id} from={Math.round(tr.en * fps)} durationInFrames={Math.round(tr.dur * fps)} premountFor={fps}>
            <TramoVideo tr={tr} ultimo={ultimo} />
            <TramoAudio tr={tr} ultimo={ultimo} />
          </Sequence>
        );
      })}
      <Sequence name="Apertura" durationInFrames={Math.round(4.2 * fps)}>
        <Apertura />
      </Sequence>
      <Sequence name="Etiqueta" from={Math.round(LINEA[1].en * fps)} durationInFrames={Math.round(6 * fps)}>
        <Etiqueta />
      </Sequence>
      <Subtitulos />
      <Sequence name="Firma" from={Math.round(FIN_TRAMOS * fps) - 6}>
        <Firma />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Portada: el cascanueces sobre el Peñón y el titular. */
export const MiniaturaDrones: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={clipEsp("portada")} muted trimBefore={MARGEN * FPS} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.9) 0%, rgba(6,30,92,0.4) 30%, rgba(6,30,92,0) 45%)" }} />
    <div style={{ position: "absolute", left: 80, top: 210, background: COLOR.azul, color: COLOR.blanco, fontFamily: FUENTE.rotulo, fontWeight: 800, fontSize: 32, letterSpacing: 4, padding: "8px 20px" }}>NAVIDAD</div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, fontFamily: FUENTE.display, fontWeight: 800, fontSize: 100, lineHeight: 1.02, color: COLOR.blanco, letterSpacing: -2 }}>
      Un cuento de Navidad <span style={{ color: COLOR.lima }}>en el cielo de La Línea</span>
    </div>
    <Img src={MARCA.logo} style={{ position: "absolute", left: 80, bottom: 200, width: 300 }} />
  </AbsoluteFill>
);
