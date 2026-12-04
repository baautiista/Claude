/**
 * «Cuando La Línea luchó por Andalucía» — especial 4D (1080 × 1920, 30 fps).
 * El Himno de Andalucía (instrumental) es la única música: se encaja para que su clímax
 * llegue justo después de «También luchó por ella» y su acorde final cierre el vídeo.
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { TelonBandera } from "./Bandera";
import type { PropsEscena } from "./base";
import { ESCENAS, type EscenaId } from "./config";
import { Capa, clamp, F, P, Papel } from "./estilo";
import { Balona, BanderaClandestina, Ciudad1977 } from "./escenas1";
import { Despierta, Seat, SeisMil } from "./escenas2";
import { GranFinal, Unida } from "./escenas3";
import datos from "./locucion-tiempos.json";

/** Segundo del himno en que arranca su gran final. */
const CLIMAX_HIMNO = 134.0;
const FIN_HIMNO = 145.6;
/** El clímax cae 34 fotogramas después de «luchó» (igual que en GranFinal). */
const RETARDO_CLIMAX = 34 / 30;

const base = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 0, maxCaracteresSubtitulo: 24 });
const tClimax = base.segundoDe({ escena: "final", frase: 2, palabra: "luchó" }) + RETARDO_CLIMAX;
export const INICIO_HIMNO = CLIMAX_HIMNO - tClimax;
const finVideo = FIN_HIMNO - INICIO_HIMNO;

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: finVideo - base.finDeEscenas(), maxCaracteresSubtitulo: 24 });
export const duracionAndalucia = tiempos.duracionTotal();

const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;
const fin = (id: EscenaId) => tiempos.getEscena(id).fin;
const finVoz = S("final", 2, "ella", 0.6);

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<PropsEscena> }[] = [
  { id: "ciudad", C: Ciudad1977 },
  { id: "bandera", C: BanderaClandestina },
  { id: "balona", C: Balona },
  { id: "seat", C: Seat },
  { id: "despierta", C: Despierta },
  { id: "seismil", C: SeisMil },
  { id: "unida", C: Unida },
  { id: "final", C: GranFinal },
];
/** Cambios de escena que se hacen con el paño de la bandera. */
const TELONES: EscenaId[] = ["balona", "despierta"];
const FUNDIDO = 8;

/* ---------- Subtítulos ---------- */

const CLAVES = /^(andalucía|bandera|1977|balona|brazalete|verdiblanco|600|millón|linenses|autonomía|seis|mil|cinco|luchó|andaluza|andaluces)$/i;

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
    const f = Math.min(sig ? sig[0].startMs : Infinity, p[p.length - 1].endMs + 350);
    return ms >= p[0].startMs && ms < f;
  });
  if (i < 0) return null;
  const pag = paginas[i];
  const d = frame - (pag[0].startMs / 1000) * 30;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 80, paddingRight: 80 }}>
      <div
        style={{
          fontFamily: F.texto,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.25,
          textAlign: "center",
          color: P.blanco,
          backgroundColor: "rgba(27,28,26,0.84)",
          borderBottom: `6px solid ${P.verde}`,
          padding: "12px 24px 12px",
          maxWidth: 920,
          opacity: interpolate(d, [0, 3], [0, 1], clamp),
          translate: `0px ${interpolate(d, [0, 5], [12, 0], clamp)}px`,
        }}
      >
        {pag.map((c, k) => {
          const pal = c.text.trimStart();
          const limpia = pal.replace(/[,.:;…?!«»"]/g, "");
          const clave = CLAVES.test(limpia);
          const dicha = ms >= c.startMs;
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: dicha ? 1 : 0.45 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { color: "#7ED39A" } : undefined}>{pal}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Sonido ---------- */

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.4, dur = 4 }) => (
  <Sequence name={`SFX ${src}`} from={Math.max(0, aFrames(en))} durationInFrames={aFrames(dur)} layout="none">
    <Audio src={staticFile(`andalucia/sfx/${src}.mp3`)} volume={(f) => vol * interpolate(f, [0, 6, aFrames(dur) - 12, aFrames(dur)], [0, 1, 1, 0], clamp)} />
  </Sequence>
);

const Ambiente: React.FC<{ readonly src: string; readonly desde: number; readonly hasta: number; readonly vol: number }> = ({ src, desde, hasta, vol }) => {
  const dur = aFrames(hasta - desde);
  return (
    <Sequence name={`Ambiente ${src}`} from={aFrames(desde)} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`andalucia/sfx/${src}.mp3`)} loop volume={(f) => interpolate(f, [0, 18, dur - 18, dur], [0, vol, vol, 0], clamp)} />
    </Sequence>
  );
};

export const CuandoLaLineaLuchoPorAndalucia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const t = frame / fps;
  const volHimno = (f: number) => {
    const s = f / fps;
    return interpolate(s, [0, 1.5, finVoz - 0.4, tClimax - 0.2, finVideo - 1.2, finVideo], [0, 0.34, 0.34, 1, 1, 0], clamp);
  };
  // tono sepia general: más fuerte en 1977 y desaparece al llegar a la Línea de hoy
  const tono = interpolate(t, [0, ini("bandera"), S("final", 2, "También"), S("final", 2, "También", 0.6)], [0.5, 0.3, 0.3, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: P.verdeOscuro }}>
      {PIEZAS.map(({ id, C }, k) => {
        const desde = aFrames(ini(id)) - (k === 0 ? 0 : FUNDIDO);
        const d = aFrames(fin(id)) - desde;
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
        const conTelon = TELONES.includes(id);
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={k === PIEZAS.length - 1 ? durationInFrames - desde : d} premountFor={fps}>
            <Entrada fundido={k === 0 || conTelon ? 0 : FUNDIDO} desfase={k === 0 ? 0 : FUNDIDO} cortarEn={conTelon}>
              <C d={d} w={w} />
            </Entrada>
          </Sequence>
        );
      })}
      {/* paño de la bandera en los cambios de escena */}
      <Capa>
        {TELONES.map((id) => {
          const b = ini(id);
          return <TelonBandera key={id} p={interpolate(t, [b - 0.5, b + 0.4], [0, 1], clamp)} />;
        })}
      </Capa>
      <Papel tono={tono} />
      <Sequence name="Subtítulos" durationInFrames={aFrames(finVoz)}>
        <Subtitulos captions={captions} />
      </Sequence>

      <Audio name="Locución" src={staticFile("andalucia/locucion.mp3")} />
      <Audio name="Himno de Andalucía" src={staticFile("andalucia/himno.mp3")} trimBefore={aFrames(INICIO_HIMNO)} volume={volHimno} />

      {/* ambiente, siempre por debajo del himno */}
      <Ambiente src="viento" desde={0.3} hasta={ini("bandera")} vol={0.1} />
      <Sfx src="tela" en={S("bandera", 0, "izaron", 0.2)} vol={0.22} dur={3} />
      <Ambiente src="viento" desde={S("bandera", 1, "levante", -0.5)} hasta={fin("bandera") + 0.3} vol={0.3} />
      <Sfx src="tela" en={S("bandera", 1, "levante")} vol={0.4} dur={4} />
      {TELONES.map((id) => (
        <Sfx key={id} src="tela" en={ini(id) - 0.5} vol={0.32} dur={1.6} />
      ))}
      <Ambiente src="estadio" desde={S("balona", 1, "Salvador", -0.2)} hasta={fin("balona")} vol={0.22} />
      <Ambiente src="motor" desde={ini("seat")} hasta={fin("seat")} vol={0.22} />
      <Ambiente src="multitud" desde={ini("despierta")} hasta={fin("despierta")} vol={0.3} />
      <Ambiente src="multitud" desde={ini("seismil")} hasta={fin("seismil")} vol={0.3} />
      <Sfx src="tela" en={tClimax - 0.6} vol={0.4} dur={4} />
    </AbsoluteFill>
  );
};

/** Fundido de entrada de cada escena (salvo las que entran tras el paño de la bandera). */
const Entrada: React.FC<{ readonly children: React.ReactNode; readonly fundido: number; readonly desfase: number; readonly cortarEn: boolean }> = ({ children, fundido, desfase, cortarEn }) => {
  const frame = useCurrentFrame();
  if (cortarEn && frame < desfase) return null;
  const o = fundido > 0 ? interpolate(frame, [0, fundido], [0, 1], clamp) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
