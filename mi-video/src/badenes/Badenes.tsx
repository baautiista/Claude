/**
 * «Los badenes de La Línea: quién responde por los errores y por qué son necesarios».
 * 1080 × 1920, 30 fps. Escenas y subtítulos sincronizados con la locución (sin acelerar).
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Freeze, Img } from "remotion";
import { MARCA } from "../marca/marca";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { ESCENAS, type EscenaId } from "./config";
import { Accidente, Cierre, Clausula37, Contrato, Control, Coste, Intro, Pero, type Props, Recepcion, Reflexion, Sirven, Velocidad } from "./escenas";
import { C, clamp, F } from "./piezas";
import datos from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 4, maxCaracteresSubtitulo: 28 });
export const duracionBadenes = tiempos.duracionTotal();
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props> }[] = [
  { id: "intro", C: Intro },
  { id: "contrato", C: Contrato },
  { id: "clausula37", C: Clausula37 },
  { id: "coste", C: Coste },
  { id: "control", C: Control },
  { id: "recepcion", C: Recepcion },
  { id: "pero", C: Pero },
  { id: "velocidad", C: Velocidad },
  { id: "accidente", C: Accidente },
  { id: "sirven", C: Sirven },
  { id: "reflexion", C: Reflexion },
  { id: "cierre", C: Cierre },
];

const CLAVES = /^(badén|badenes|error|errores|responde|público|pagará|euro|supervisión|supervisada|cláusula|37|39|responsable|defectos|garantía|riesgo|ventura|empresa|adjudicataria|ayuntamiento|coste|dirección|facultativa|inspeccionar|deficiencias|recepción|rectificación|control|velocidad|accidente|parque|infantil|heridos|vulnerables|atropellos|responsabilidad|compartida|vida)$/i;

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
      <div style={{ fontFamily: F.texto, fontWeight: 800, fontSize: 48, lineHeight: 1.22, textAlign: "center", color: C.blanco, background: "rgba(6,30,92,0.88)", padding: "12px 24px 14px", borderRadius: 14, maxWidth: 900, opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [12, 0], clamp)}px` }}>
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
    <Audio src={staticFile(`badenes/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);
const Ambiente: React.FC<{ readonly src: string; readonly desde: number; readonly hasta: number; readonly vol: number }> = ({ src, desde, hasta, vol }) => {
  const n = aFrames(hasta - desde);
  return (
    <Sequence from={aFrames(desde)} durationInFrames={n} layout="none">
      <Audio src={staticFile(`badenes/sfx/${src}.mp3`)} loop volume={(f) => interpolate(f, [0, 15, n - 15, n], [0, vol, vol, 0], clamp)} />
    </Sequence>
  );
};

/** Transición: barrido azul entre escenas. */
const Barridos: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cortes = PIEZAS.slice(1).map((pz) => ini(pz.id)).filter((x) => x !== ini("pero") && x !== ini("accidente"));
  const c = cortes.find((x) => t > x - 0.25 && t < x + 0.25);
  if (c === undefined) return null;
  const q = (t - (c - 0.25)) / 0.5;
  return <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: q < 0.5 ? `inset(0 ${(1 - q * 2) * 100}% 0 0)` : `inset(0 0 0 ${(q - 0.5) * 2 * 100}%)` }} />;
};

export const BadenesLaLinea: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const total = durationInFrames / fps;
  const pero = ini("pero");
  const acc = ini("accidente");
  const sirven = ini("sirven");
  const cierre = ini("cierre");
  const volMusica = (fr: number) => {
    const s = fr / fps;
    return interpolate(
      s,
      [0, 0.4, pero - 0.3, pero, S("pero", 0, "pregunta:"), S("pero", 0, "pregunta:") + 1, acc - 0.5, acc + 0.5, sirven - 0.5, sirven + 0.8, cierre, cierre + 1, total - 1.5, total],
      [0, 0.2, 0.2, 0.0, 0.0, 0.2, 0.2, 0.09, 0.09, 0.2, 0.2, 0.28, 0.28, 0],
      clamp,
    );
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
      <Sequence name="Subtítulos" durationInFrames={aFrames(ini("cierre") + 0.2)}>
        <Subtitulos captions={captions} />
      </Sequence>
      <Audio name="Locución" src={staticFile("badenes/locucion.mp3")} />
      <Audio name="Música" src={staticFile("badenes/musica.mp3")} volume={volMusica} />
      {PIEZAS.slice(1).map((pz) => (
        <Sfx key={pz.id} src="whoosh" en={ini(pz.id) - 0.3} vol={pz.id === "accidente" || pz.id === "pero" ? 0 : 0.22} dur={1} />
      ))}
      <Ambiente src="obra" desde={0} hasta={ini("contrato")} vol={0.18} />
      <Sfx src="alerta" en={S("intro", 0, "error")} vol={0.3} />
      <Sfx src="papel" en={ini("contrato") + 0.1} vol={0.35} />
      <Sfx src="sello" en={S("contrato", 0, "empresa", -0.1)} vol={0.3} />
      <Sfx src="pop" en={S("clausula37", 0, "responde")} vol={0.25} dur={0.6} />
      <Sfx src="pop" en={S("clausula37", 0, "defectos")} vol={0.25} dur={0.6} />
      <Sfx src="sello" en={S("clausula37", 0, "garantía.", 0.3)} vol={0.4} />
      <Sfx src="sello" en={S("coste", 1, "pagará", -0.1)} vol={0.45} />
      <Sfx src="papel" en={S("coste", 1, "imputables", -0.1)} vol={0.3} />
      <Sfx src="check" en={S("coste", 2, "adjudicataria")} vol={0.3} />
      <Sfx src="pop" en={S("control", 0, "inspecciona")} vol={0.25} dur={0.6} />
      <Sfx src="papel" en={S("control", 0, "comprueba")} vol={0.25} />
      <Sfx src="alerta" en={S("recepcion", 1, "deficiencias")} vol={0.3} />
      <Sfx src="check" en={S("recepcion", 2, "corregir.", -0.3)} vol={0.35} />
      <Ambiente src="calle" desde={S("pero", 0, "pregunta:")} hasta={acc} vol={0.15} />
      <Sfx src="coche" en={S("velocidad", 0, "límite.", -0.4)} vol={0.35} dur={3} />
      <Sfx src="frenada" en={S("sirven", 1, "atropellos,")} vol={0.3} dur={2} />
      <Sfx src="frenada" en={S("reflexion", 1, "respetar", -0.2)} vol={0.25} dur={2} />
      <Ambiente src="calle" desde={ini("reflexion")} hasta={cierre + 1.5} vol={0.12} />
    </AbsoluteFill>
  );
};

export const MiniaturaBadenes: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.marino }}>
    <Freeze frame={150}><Intro d={330} w={(i) => (i === 0 ? 120 : 240)} /></Freeze>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.95) 0%, rgba(6,30,92,0.7) 45%, rgba(6,30,92,0) 70%)" }} />
    <AbsoluteFill style={{ paddingTop: 330, paddingLeft: 80, paddingRight: 80 }}>
      <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 36, color: C.blanco, background: C.azul, alignSelf: "flex-start", padding: "8px 20px", letterSpacing: 4 }}>OBRAS PÚBLICAS</div>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 112, lineHeight: 1.02, color: C.blanco, marginTop: 30, letterSpacing: -3 }}>
        Los badenes de <span style={{ color: C.lima }}>La Línea</span>
      </div>
      <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 48, lineHeight: 1.25, color: "#DCE5FF", marginTop: 26 }}>Quién responde por los errores y por qué son necesarios</div>
    </AbsoluteFill>
    <Img src={MARCA.logo} style={{ position: "absolute", left: 80, bottom: 420, width: 360 }} />
  </AbsoluteFill>
);
