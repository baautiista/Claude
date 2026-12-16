/**
 * «Las calles de La Línea: ya hay un proyecto». 1080 × 1920, 30 fps, máximo 60 s.
 * Escenas y subtítulos sincronizados con la locución (sin acelerar).
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { C, clamp, F } from "../badenes/piezas";
import { ESCENAS, type EscenaId } from "./config";
import { Calles, Cierre, Portada, Inversion, Lista, Mejoras, type Props, Subsuelo } from "./escenas";
import datos from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 4.4, maxCaracteresSubtitulo: 28 });
/** Nunca más de 60 s. */
export const duracionCalles = Math.min(tiempos.duracionTotal(), 60 * 30);
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props> }[] = [
  { id: "calles", C: Calles },
  { id: "inversion", C: Inversion },
  { id: "lista", C: Lista },
  { id: "subsuelo", C: Subsuelo },
  { id: "mejoras", C: Mejoras },
  { id: "cierre", C: Cierre },
];

const CLAVES = /^(calles|proyecto|millones|euros|21|doce|meses|blanca|ríos|maría|guerrero|prim|teatro|balmes|junquillo|baches|tuberías|potable|saneamiento|avería|espronceda|andrés|rubio|treinta|mil|metros|cuadrados|debajo)$/i;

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
          const clave = CLAVES.test(pal.replace(/[,.:;…?!¿«»"]/g, ""));
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: ms >= c.startMs ? 1 : 0.45 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { color: C.lima } : undefined}>{pal}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.3, dur = 1.5 }) => (
  <Sequence from={Math.max(0, aFrames(en))} durationInFrames={aFrames(dur)} layout="none">
    <Audio src={staticFile(`calles/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/** Transición: barrido azul entre escenas. */
const Barridos: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = PIEZAS.slice(1).map((pz) => ini(pz.id));
  const c = cortes.find((x) => t > x - 0.22 && t < x + 0.22);
  if (c === undefined) return null;
  const q = (t - (c - 0.22)) / 0.44;
  return <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: q < 0.5 ? `inset(${(1 - q * 2) * 100}% 0 0 0)` : `inset(0 0 ${(q - 0.5) * 2 * 100}% 0)` }} />;
};

export const CallesLaLinea: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const total = durationInFrames / fps;
  const finVoz = S("cierre", 0, "debajo.", 0.6);
  const volMusica = (fr: number) => {
    const s = fr / fps;
    return interpolate(s, [0, 0.3, finVoz - 0.4, finVoz + 0.4, total - 1.2, total], [0, 0.17, 0.17, 0.3, 0.3, 0], clamp);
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
      <Audio name="Locución" src={staticFile("calles/locucion.mp3")} />
      <Audio name="Música" src={staticFile("calles/musica.mp3")} volume={volMusica} />
      {PIEZAS.slice(1).map((pz) => (
        <Sfx key={pz.id} src="whoosh" en={ini(pz.id) - 0.2} vol={0.22} dur={1} />
      ))}
      {[0, 1, 2].map((i) => (
        <Sfx key={i} src="pop" en={(6 + i * 22) / 30} vol={0.22} dur={0.6} />
      ))}
      <Sfx src="sello" en={S("calles", 1, "proyecto.", -0.15)} vol={0.4} />
      <Sfx src="contador" en={S("inversion", 0, "millones", -0.4)} vol={0.25} />
      <Sfx src="pop" en={S("inversion", 0, "21")} vol={0.22} dur={0.6} />
      <Sfx src="pop" en={S("inversion", 0, "doce")} vol={0.22} dur={0.6} />
      {["Blanca", "María", "Prim,", "Teatro,", "Balmes", "Junquillo."].map((x) => (
        <Sfx key={x} src="pop" en={S("lista", 0, x)} vol={0.18} dur={0.5} />
      ))}
      <Sfx src="obra" en={S("subsuelo", 1, undefined, -0.1)} vol={0.22} dur={2} />
      <Sfx src="papel" en={S("subsuelo", 1, "tuberías")} vol={0.22} />
      <Sfx src="check" en={S("subsuelo", 2, "avería.")} vol={0.3} />
      <Sfx src="pop" en={S("mejoras", 0, "Espronceda")} vol={0.22} dur={0.6} />
      <Sfx src="pop" en={S("mejoras", 0, "Rubio,")} vol={0.22} dur={0.6} />
      <Sfx src="sello" en={S("mejoras", 0, "incrementar")} vol={0.4} />
      <Sfx src="whoosh" en={S("cierre", 0, "debajo.", 0.7)} vol={0.25} dur={1} />
    </AbsoluteFill>
  );
};

/** Portada vertical: los baches y «Ya hay un proyecto». */
export const MiniaturaCalles: React.FC = () => <Portada />;
