/**
 * «Todo lo que a La Línea se le olvidó robar» — montaje completo (1080 × 1920, 30 fps).
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { ESCENAS, type EscenaId } from "./config";
import { clamp, F, P, PapelYGrano } from "./estilo";
import { Autovia, Fondeaderos, Gancho, Suelo, Tren } from "./escenas1";
import { Estigma, Eventos, Frontera, Oportunidades, Verja } from "./escenas2";
import { Nadie, Privilegiados, Sonrisa, Verdadera } from "./escenas3";
import type { PropsEscena } from "./base";
import datos from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 5, maxCaracteresSubtitulo: 24 });
export const duracionRobar = tiempos.duracionTotal();

/** Segundo absoluto en que se dice una palabra. */
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;
const fin = (id: EscenaId) => tiempos.getEscena(id).fin;

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<PropsEscena> }[] = [
  { id: "gancho", C: Gancho },
  { id: "tren", C: Tren },
  { id: "autovia", C: Autovia },
  { id: "suelo", C: Suelo },
  { id: "fondeaderos", C: Fondeaderos },
  { id: "frontera", C: Frontera },
  { id: "verja", C: Verja },
  { id: "oportunidades", C: Oportunidades },
  { id: "eventos", C: Eventos },
  { id: "estigma", C: Estigma },
  { id: "privilegiados", C: Privilegiados },
  { id: "nadie", C: Nadie },
  { id: "verdadera", C: Verdadera },
  { id: "sonrisa", C: Sonrisa },
];

/* ---------- Subtítulos con tipografía cinética ---------- */

const CLAVES = /^(roba|robar|robado|robamos|robarles|tren|autovía|19|kilómetros|cuadrados|fondeaderos|gibraltar|fábricas|empleo|universitario|privilegiados|sonrisa)$/i;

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
      <div style={{ fontFamily: F.texto, fontWeight: 800, fontSize: 50, lineHeight: 1.25, textAlign: "center", color: P.blanco, backgroundColor: "rgba(23,23,23,0.86)", padding: "12px 24px 14px", borderRadius: 6, maxWidth: 920, boxShadow: "6px 6px 0 rgba(23,23,23,0.35)", opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [12, 0], clamp)}px` }}>
        {pag.map((c, k) => {
          const pal = c.text.trimStart();
          const limpia = pal.replace(/[,.:;…?!«»"]/g, "");
          const clave = CLAVES.test(limpia);
          const dicha = ms >= c.startMs;
          const rebote = clave && dicha ? interpolate(ms - c.startMs, [0, 120, 260], [0.7, 1.18, 1.08], clamp) : 1;
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: dicha ? 1 : 0.45 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { display: "inline-block", margin: "0 0.12em", color: P.lima, fontFamily: F.titular, fontWeight: 400, textTransform: "uppercase", scale: String(rebote), letterSpacing: -1 } : undefined}>{pal}</span>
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
    <Audio src={staticFile(`robar/${src}.mp3`)} volume={vol} />
  </Sequence>
);

const Ambiente: React.FC<{ readonly src: string; readonly desde: number; readonly hasta: number; readonly vol: number }> = ({ src, desde, hasta, vol }) => {
  const dur = aFrames(hasta - desde);
  return (
    <Sequence name={`Ambiente ${src}`} from={aFrames(desde)} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`robar/${src}.mp3`)} loop volume={(f) => interpolate(f, [0, 15, dur - 15, dur], [0, vol, vol, 0], clamp)} />
    </Sequence>
  );
};

export const TodoLoQueSeLeOlvidoRobar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const t = frame / fps;
  // papel envejecido durante 1969
  const sepia = interpolate(t, [ini("verja") - 0.3, ini("verja") + 0.4, fin("verja") - 0.4, fin("verja") + 0.3], [0, 1, 1, 0], clamp);
  // música: cede ante la voz, calla al abrir la bolsa y en «Aquí nadie ha robado nada»
  const bolsa = S("gancho", 2, "olvidado");
  const nadie = S("nadie", 0, "Aquí");
  const volMusica = (f: number) => {
    const s = f / fps;
    const base = interpolate(
      s,
      [0, 0.6, ini("tren") + 1.8, ini("autovia") - 0.3, fin("verja") - 2.4, fin("verja") - 0.2, fin("estigma"), nadie - 0.5, nadie - 0.1, fin("nadie") - 1.2, ini("verdadera") + 4.8, ini("verdadera") + 5.8, fin("sonrisa") - 2, fin("sonrisa")],
      [0, 0.42, 0.42, 0.34, 0.34, 0.55, 0.34, 0.25, 0, 0, 0.42, 0.7, 0.62, 0],
      clamp,
    );
    const silencio = interpolate(s, [bolsa - 0.1, bolsa + 0.1, bolsa + 1.3, bolsa + 1.8], [1, 0.05, 0.05, 1], clamp);
    return base * silencio;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: P.crema }}>
      {PIEZAS.map(({ id, C }) => {
        const desde = aFrames(ini(id));
        const d = aFrames(fin(id)) - desde;
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={d} premountFor={fps}>
            <C d={d} w={w} />
          </Sequence>
        );
      })}
      <PapelYGrano tono={sepia} grano={0.16 + sepia * 0.1} />
      <Sequence name="Subtítulos" durationInFrames={aFrames(fin("sonrisa") - 2.2)}>
        <Subtitulos captions={captions} />
      </Sequence>

      <Audio name="Locución" src={staticFile("robar/locucion.mp3")} />
      <Audio name="Música" src={staticFile("robar/musica.mp3")} volume={volMusica} />

      {/* efectos */}
      <Sfx src="whoosh" en={S("gancho", 2, "pero", 0.5)} vol={0.4} />
      <Sfx src="bolsa" en={bolsa} vol={0.6} />
      <Sfx src="comico" en={bolsa + 0.35} vol={0.45} />
      <Sfx src="silbato" en={S("tren", 0, "vías")} vol={0.35} />
      <Sfx src="reloj" en={S("tren", 0, "tren", 0.9)} vol={0.4} />
      <Sfx src="coches" en={ini("autovia") + 0.2} vol={0.35} />
      <Sfx src="pop" en={S("autovia", 0, "suelo", -0.25)} vol={0.4} />
      <Sfx src="pop" en={S("suelo", 0, "19")} vol={0.5} />
      <Sfx src="monedas" en={S("suelo", 1, "arcas", -0.3)} vol={0.4} />
      <Ambiente src="playa" desde={ini("fondeaderos")} hasta={fin("fondeaderos")} vol={0.22} />
      <Sfx src="sirena" en={S("fondeaderos", 0, "fondeaderos")} vol={0.3} />
      <Sfx src="monedas" en={S("fondeaderos", 1, "dinero")} vol={0.45} />
      <Sfx src="monedas" en={S("fondeaderos", 1, "dinero", 0.9)} vol={0.35} />
      <Ambiente src="calle" desde={ini("frontera")} hasta={fin("frontera")} vol={0.16} />
      <Sfx src="camion" en={S("frontera", 1, "limpieza", -0.3)} vol={0.35} />
      <Sfx src="pop" en={S("frontera", 1, "farolas")} vol={0.35} />
      <Sfx src="whoosh" en={S("frontera", 1, "pagamos")} vol={0.4} />
      <Sfx src="latido" en={ini("verja") + 0.1} vol={0.5} />
      <Sfx src="verja" en={S("verja", 0, "Verja", 0.05)} vol={0.85} dur={5} />
      <Sfx src="calendario" en={ini("oportunidades") + 0.2} vol={0.35} />
      <Sfx src="calendario" en={S("oportunidades", 0, "décadas")} vol={0.3} />
      <Sfx src="whoosh" en={S("eventos", 0, "torneos")} vol={0.35} />
      <Sfx src="pop" en={S("eventos", 1, "Rota")} vol={0.45} />
      <Sfx src="pop" en={S("eventos", 1, "Cádiz")} vol={0.45} />
      <Sfx src="pop" en={S("eventos", 1, "Chiclana")} vol={0.45} />
      <Sfx src="rasgado" en={S("estigma", 1, "juzgan")} vol={0.5} />
      <Sfx src="rasgado" en={S("estigma", 1, "juzgan", 0.5)} vol={0.4} />
      <Sfx src="rasgado" en={S("estigma", 1, "juzgan", 1.0)} vol={0.35} />
      <Sfx src="monedas" en={S("privilegiados", 0, "doble")} vol={0.35} />
      <Sfx src="pop" en={S("privilegiados", 0, "habitante", 0.3)} vol={0.45} />
      <Sfx src="bolsa" en={ini("nadie") + 0.15} vol={0.5} />
      <Sfx src="latido" en={S("nadie", 0, "nada", 0.5)} vol={0.55} />
      <Ambiente src="calle" desde={ini("verdadera")} hasta={fin("verdadera") - 4} vol={0.22} />
      <Ambiente src="playa" desde={fin("verdadera") - 5} hasta={fin("sonrisa") - 1} vol={0.2} />
      <Sfx src="whoosh" en={S("sonrisa", 0, "sonrisa")} vol={0.4} />
    </AbsoluteFill>
  );
};
