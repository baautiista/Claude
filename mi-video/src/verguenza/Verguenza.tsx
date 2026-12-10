/**
 * «Quizás el problema no sea Gibraltar» — InfoLinense · Opinión. 1080 × 1920, 30 fps.
 * La línea de tiempo sale de la locución (sin acelerar). Versión con y sin subtítulos.
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { ESCENAS, type EscenaId } from "./config";
import { clamp, F, P, Papel } from "./estilo";
import { DosRealidades, RuidoPolitico, type PropsEscena } from "./escenas1";
import { EmigrarCadaManana, GrandesPalabras } from "./escenas2";
import { Lejos, PreguntaFinal, VerjaEnMadrid } from "./escenas3";
import datos from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 1.6, maxCaracteresSubtitulo: 26 });
export const duracionVerguenza = tiempos.duracionTotal();
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;
const fin = (id: EscenaId) => tiempos.getEscena(id).fin;

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<PropsEscena> }[] = [
  { id: "dos", C: DosRealidades },
  { id: "ruido", C: RuidoPolitico },
  { id: "emigrar", C: EmigrarCadaManana },
  { id: "palabras", C: GrandesPalabras },
  { id: "lejos", C: Lejos },
  { id: "madrid", C: VerjaEnMadrid },
  { id: "final", C: PreguntaFinal },
];

/* ---------- Subtítulos dinámicos ---------- */

const CLAVES = /^(once|mil|frontera|soberanía|banderas|culpas|emigrar|nación|justicia|social|madrid|barcelona|verja|gibraltar|despachos|paro|españoles)$/i;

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
  const d = frame - (pag[0].startMs / 1000) * 30;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 410, paddingLeft: 90, paddingRight: 90 }}>
      <div
        style={{
          fontFamily: F.texto,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.22,
          textAlign: "center",
          color: P.blanco,
          backgroundColor: "rgba(6,30,92,0.86)",
          padding: "12px 24px 14px",
          maxWidth: 900,
          boxShadow: `6px 6px 0 ${P.carbon}`,
          opacity: interpolate(d, [0, 3], [0, 1], clamp),
          translate: `0px ${interpolate(d, [0, 5], [14, 0], clamp)}px`,
        }}
      >
        {pag.map((c, k) => {
          const pal = c.text.trimStart();
          const limpia = pal.replace(/[,.:;…?!¿«»"]/g, "");
          const clave = CLAVES.test(limpia);
          const dicha = ms >= c.startMs;
          const rebote = clave && dicha ? interpolate(ms - c.startMs, [0, 110, 240], [0.75, 1.15, 1.05], clamp) : 1;
          return (
            <span key={k} style={{ whiteSpace: "pre", opacity: dicha ? 1 : 0.42 }}>
              {c.text.startsWith(" ") ? " " : ""}
              <span style={clave ? { display: "inline-block", color: P.amarillo, fontFamily: F.titular, fontWeight: 400, textTransform: "uppercase", scale: String(rebote), letterSpacing: -1, margin: "0 0.22em" } : undefined}>{pal}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Tipografía cinética (palabras contundentes) ---------- */

type Cinetica = { readonly escena: EscenaId; readonly frase: number; readonly palabra: string; readonly texto: string; readonly color?: string };
const CINETICAS: Cinetica[] = [
  { escena: "dos", frase: 0, palabra: "Madrid", texto: "MADRID" },
  { escena: "dos", frase: 0, palabra: "trastos", texto: "¡SE TIRAN LOS TRASTOS!", color: P.rojo },
  { escena: "dos", frase: 0, palabra: "aquí", texto: "AQUÍ", color: P.amarillo },
  { escena: "dos", frase: 0, palabra: "mañana", texto: "CADA MAÑANA", color: P.amarillo },
  { escena: "emigrar", frase: 0, palabra: "Quizás...", texto: "QUIZÁS…" },
  { escena: "emigrar", frase: 0, palabra: "tratado.", texto: "¿EL TRATADO?", color: P.rojo },
  { escena: "emigrar", frase: 1, palabra: "vergonzoso", texto: "VERGONZOSO", color: P.rojo },
  { escena: "emigrar", frase: 1, palabra: "territorio", texto: "OTRO TERRITORIO" },
  { escena: "emigrar", frase: 1, palabra: "tierra.", texto: "SU PROPIA TIERRA", color: P.amarillo },
  { escena: "emigrar", frase: 2, palabra: "Españoles", texto: "ESPAÑOLES" },
  { escena: "emigrar", frase: 2, palabra: "Muy", texto: "MUY ESPAÑOLES", color: P.rojo },
  { escena: "palabras", frase: 0, palabra: "boca", texto: "SE LLENAN LA BOCA", color: P.rojo },
  { escena: "palabras", frase: 1, palabra: "aquí", texto: "AQUÍ SEGUIMOS", color: P.amarillo },
  { escena: "lejos", frase: 0, palabra: "lejos", texto: "DEMASIADO LEJOS", color: P.rojo },
  { escena: "madrid", frase: 2, palabra: "normalizaría", texto: "¿SE NORMALIZARÍA?", color: P.rojo },
  { escena: "final", frase: 1, palabra: "nosotros", texto: "NOSOTROS", color: P.amarillo },
  { escena: "final", frase: 2, palabra: "pregunto...", texto: "PREGUNTO…" },
];
const momentos = () => CINETICAS.map((c) => ({ ...c, en: tiempos.segundoDe({ escena: c.escena, frase: c.frase, palabra: c.palabra }) }));

const PalabrasCineticas: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const lista = useMemo(momentos, []);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {lista.map((c, i) => {
        const dt = t - c.en + 0.05;
        if (dt < 0 || dt > 1.15) return null;
        const entra = interpolate(dt, [0, 0.12], [1.9, 1], clamp);
        const sale = interpolate(dt, [0.95, 1.15], [1, 0], clamp);
        const sacude = dt < 0.18 ? Math.sin(dt * 90) * 10 * (1 - dt / 0.18) : 0;
        const tam = c.texto.length > 14 ? 92 : c.texto.length > 9 ? 116 : 150;
        return (
          <AbsoluteFill key={i} style={{ alignItems: "center", justifyContent: "center", paddingTop: 260 + (i % 2) * 80 }}>
            <div
              style={{
                fontFamily: F.titular,
                fontSize: tam,
                lineHeight: 0.95,
                letterSpacing: -tam * 0.03,
                color: c.color ?? P.blanco,
                textAlign: "center",
                maxWidth: 960,
                transform: `translate(${sacude}px, 0) rotate(${i % 2 ? 3 : -3}deg) scale(${entra * sale})`,
                opacity: sale,
                textShadow: `7px 7px 0 ${P.carbon}, -2px -2px 0 ${P.carbon}, 2px -2px 0 ${P.carbon}, -2px 2px 0 ${P.carbon}`,
              }}
            >
              {c.texto}
            </div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** Zoom de golpe en cada palabra contundente y en cada cambio de escena; crece a lo largo del vídeo. */
const Golpes: React.FC<{ readonly children: React.ReactNode; readonly total: number }> = ({ children, total }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const lista = useMemo(() => [...momentos().map((m) => m.en), ...ESCENAS.slice(1).map((e) => tiempos.getEscena(e.id).inicio)], []);
  const fuerza = 0.035 + 0.04 * Math.min(1, t / total);
  const final = tiempos.segundoDe({ escena: "final", frase: 3 }) - 1;
  let z = 0;
  for (const m of lista) {
    const dt = t - m;
    if (dt >= 0 && dt < 0.6) z += fuerza * Math.exp(-dt * 9);
  }
  if (t > final) z = 0;
  return <AbsoluteFill style={{ transform: `scale(${1 + z})` }}>{children}</AbsoluteFill>;
};

/** Destello en los cortes de escena. */
const Destellos: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cortes = ESCENAS.slice(1).map((e) => tiempos.getEscena(e.id).inicio);
  const c = cortes.find((x) => t >= x - 0.05 && t < x + 0.2);
  if (c === undefined) return null;
  const o = interpolate(t - c, [-0.05, 0, 0.2], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: cortes.indexOf(c) % 2 ? P.azul : P.blanco, opacity: o, mixBlendMode: "screen" }} />;
};

/* ---------- Sonido ---------- */

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.4, dur = 3 }) => {
  const n = aFrames(dur);
  return (
    <Sequence name={`SFX ${src}`} from={Math.max(0, aFrames(en))} durationInFrames={n} layout="none">
      <Audio src={staticFile(`verguenza/sfx/${src}.mp3`)} volume={(f) => vol * interpolate(f, [0, 3, n - 8, n], [0, 1, 1, 0], clamp)} />
    </Sequence>
  );
};

const Ambiente: React.FC<{ readonly src: string; readonly desde: number; readonly hasta: number; readonly vol: number }> = ({ src, desde, hasta, vol }) => {
  const n = aFrames(hasta - desde);
  return (
    <Sequence name={`Ambiente ${src}`} from={aFrames(desde)} durationInFrames={n} layout="none">
      <Audio src={staticFile(`verguenza/sfx/${src}.mp3`)} loop volume={(f) => 0.7 * interpolate(f, [0, 12, n - 12, n], [0, vol, vol, 0], clamp)} />
    </Sequence>
  );
};

/** Momento en que cae al suelo una palabra-bloque (caída de 1100 px con g = 5200 px/s²). */
const CAIDA = Math.sqrt((2 * 1100) / 5200);

export const QuizasElProblemaNoEsGibraltar: React.FC<{ readonly subtitulos: boolean }> = ({ subtitulos }) => {
  const { fps } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const pero = S("ruido", 2, "Pero");
  const pregunta = S("final", 3);
  const quizas = S("final", 4);
  const total = duracionVerguenza / fps;
  const volMusica = (fr: number) => {
    const s = fr / fps;
    return interpolate(
      s,
      [0, 0.05, pero - 0.2, pero + 0.3, ini("emigrar"), ini("madrid"), fin("madrid"), S("final", 2) - 0.3, pregunta - 0.3, pregunta + 0.5, quizas - 0.6, quizas + 0.6, total - 1.2, total],
      [0, 0.34, 0.34, 0.14, 0.34, 0.36, 0.34, 0.28, 0.1, 0.04, 0.04, 0.42, 0.42, 0],
      clamp,
    );
  };
  const palabras = [S("ruido", 0, "soberanía"), S("ruido", 0, "banderas"), S("ruido", 0, "cede"), S("ruido", 1, "culpas"), S("ruido", 1, "platós"), S("ruido", 1, "Congreso")];
  return (
    <AbsoluteFill style={{ backgroundColor: P.marino }}>
      <Golpes total={total}>
      {PIEZAS.map(({ id, C }, k) => {
        const desde = k === 0 ? 0 : aFrames(ini(id));
        const hasta = k === PIEZAS.length - 1 ? duracionVerguenza : aFrames(ini(PIEZAS[k + 1].id));
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={fps}>
            <C d={hasta - desde} w={w} />
          </Sequence>
        );
      })}
      </Golpes>
      <Destellos />
      <PalabrasCineticas />
      <Papel tono={0.12} grano={0.13} />
      {subtitulos ? (
        <Sequence name="Subtítulos" durationInFrames={aFrames(pregunta - 0.1)}>
          <Subtitulos captions={captions} />
        </Sequence>
      ) : null}

      <Audio name="Locución" src={staticFile("verguenza/locucion.mp3")} />
      <Audio name="Música" src={staticFile("verguenza/musica.mp3")} volume={volMusica} />

      {momentos().map((m, i) => (
        <Sfx key={`k${i}`} src={m.escena === "dos" && m.palabra === "mañana" ? "tick" : "impacto"} en={m.en - 0.03} vol={0.32} dur={1} />
      ))}
      {ESCENAS.slice(1).map((e) => (
        <Sfx key={`c${e.id}`} src="whoosh" en={ini(e.id) - 0.25} vol={0.35} dur={1} />
      ))}
      {/* 1. Congreso → cocina → frontera */}
      <Ambiente src="murmullo" desde={0} hasta={S("dos", 0, "aquí")} vol={0.4} />
      <Sfx src="papeles" en={0.1} vol={0.55} />
      <Sfx src="papeles" en={1.6} vol={0.45} />
      <Sfx src="interferencia" en={S("dos", 0, "aquí", -0.35)} vol={0.45} dur={1.2} />
      <Ambiente src="reloj" desde={S("dos", 0, "aquí")} hasta={S("dos", 1, "Once", -0.3)} vol={0.4} />
      <Sfx src="puerta" en={S("dos", 1, "Once", -0.45)} vol={0.4} dur={1.5} />
      <Ambiente src="trafico" desde={S("dos", 1, "Once", -0.3)} hasta={ini("ruido")} vol={0.22} />
      <Ambiente src="pasos" desde={S("dos", 1, "Once", -0.3)} hasta={ini("ruido")} vol={0.4} />
      {/* 2. Plató */}
      <Ambiente src="plato" desde={ini("ruido")} hasta={pero} vol={0.3} />
      {palabras.map((s, i) => (
        <Sfx key={i} src="golpe" en={s + CAIDA} vol={0.55} dur={1.5} />
      ))}
      <Sfx src="congelar" en={pero - 0.1} vol={0.6} dur={1.6} />
      {/* 3. Emigrar */}
      <Ambiente src="pasos" desde={S("emigrar", 1, "once")} hasta={S("emigrar", 1, "cada")} vol={0.35} />
      <Sfx src="despertador" en={S("emigrar", 1, "cada")} vol={0.5} dur={0.8} />
      <Sfx src="papeles" en={S("emigrar", 1, "cada", 0.65)} vol={0.4} dur={0.8} />
      <Ambiente src="reloj" desde={S("emigrar", 2)} hasta={S("emigrar", 3, "emigrar")} vol={0.35} />
      <Sfx src="verja" en={S("emigrar", 3, "emigrar", 0.5)} vol={0.75} />
      {/* 4. Grandes palabras */}
      <Ambiente src="murmullo" desde={ini("palabras")} hasta={fin("palabras")} vol={0.22} />
      <Sfx src="golpe" en={S("palabras", 1, "mientras")} vol={0.6} dur={1.5} />
      {/* 5. Lejos */}
      <Sfx src="golpe" en={S("lejos", 0, "despachos", -0.15)} vol={0.5} dur={1.5} />
      {/* 6. Madrid y Barcelona (hipotético) → Verja real */}
      <Ambiente src="trafico" desde={ini("madrid")} hasta={S("madrid", 2)} vol={0.25} />
      <Sfx src="verja" en={S("madrid", 0, "verja", 0.4)} vol={0.95} />
      <Ambiente src="helicoptero" desde={S("madrid", 0, "verja", 1.0)} hasta={S("madrid", 2)} vol={0.25} />
      <Sfx src="camaras" en={S("madrid", 0, "verja", 1.1)} vol={0.4} />
      <Sfx src="verja" en={S("madrid", 1, "Gracia", 0.4)} vol={0.95} />
      <Sfx src="camaras" en={S("madrid", 1, "Gracia", 1.1)} vol={0.4} />
      <Sfx src="interferencia" en={S("madrid", 2, undefined, -0.3)} vol={0.4} dur={0.8} />
      <Ambiente src="pasos" desde={S("madrid", 2)} hasta={fin("madrid")} vol={0.4} />
      {/* 7. La pregunta final */}
      <Ambiente src="noche" desde={ini("final")} hasta={pregunta} vol={0.3} />
      <Sfx src="verja" en={ini("final") + 0.2} vol={0.3} />
      <Sfx src="puerta" en={S("final", 1, "verja", -0.4)} vol={0.35} dur={1.5} />
    </AbsoluteFill>
  );
};

export const ConSubtitulos: React.FC = () => <QuizasElProblemaNoEsGibraltar subtitulos />;
export const SinSubtitulos: React.FC = () => <QuizasElProblemaNoEsGibraltar subtitulos={false} />;
