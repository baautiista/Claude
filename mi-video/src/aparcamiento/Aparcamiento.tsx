/**
 * «El nuevo aparcamiento de La Línea». 1080 × 1920, 30 fps, máximo 150 s.
 * Composición principal, versiones por escena, portada y subtítulos. Textos y cifras editables
 * desde el panel de props de Remotion Studio (esquema en datos.ts).
 */
import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { MARCA } from "../marca/marca";
import { ESCENAS, type EscenaId } from "./config";
import { DATOS_POR_DEFECTO, type Datos } from "./datos";
import { Canon, Cierre, Estadio, Gancho, Gratis, GruaEscena, Millones, Plazas, type Props, Sectores } from "./escenas";
import { C, CalleFondo, clamp, DatosCtx, Etiqueta, F, Parquimetro, Reportera } from "./piezas";
import datosVoz from "./locucion-tiempos.json";

const tiempos = crearTiempos({ escenas: ESCENAS, datos: datosVoz as DatosLocucion, firmaSegundos: 0, colaFinal: 6.2, maxCaracteresSubtitulo: 40 });
export const DURACION_APARCAMIENTO = Math.min(tiempos.duracionTotal(), 150 * 30);
const S = (escena: EscenaId, frase: number, palabra?: string, mas = 0) => tiempos.segundoDe({ escena, frase, palabra, mas });
const ini = (id: EscenaId) => tiempos.getEscena(id).inicio;

export const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props> }[] = [
  { id: "gancho", C: Gancho },
  { id: "plazas", C: Plazas },
  { id: "gratis", C: Gratis },
  { id: "sectores", C: Sectores },
  { id: "estadio", C: Estadio },
  { id: "grua", C: GruaEscena },
  { id: "canon", C: Canon },
  { id: "millones", C: Millones },
  { id: "cierre", C: Cierre },
];

/** Inicio y fin (fotogramas) de cada escena, para exportarlas por separado. */
export const tramoEscena = (id: EscenaId) => {
  const k = PIEZAS.findIndex((pz) => pz.id === id);
  const desde = k === 0 ? 0 : aFrames(ini(id));
  const hasta = k === PIEZAS.length - 1 ? DURACION_APARCAMIENTO : aFrames(ini(PIEZAS[k + 1].id));
  return { desde, hasta };
};

/* ───────────── Subtítulos: máx. dos líneas, 3–7 palabras ───────────── */

const VERDES = /^(verdes|gratis|gratuitamente|vecinos|residentes|linenses|prioridad|ingresos|barato)$/i;
const AMARILLAS = /^(madre|cuatro|cinco|millones|euros|euro|mil|quinientas|seis|tres|veintitrés|sectorizadas|julián|besteiro|bellavista|felipe|azul|estadio|media|hora|horas|sesenta|nueve|ciento|cuarenta|grúa|cepo|veinticinco|siete|inflación|diez|años|canon|triplicar|ochenta|doscientos|treinta|celebraba|cuestiona|concesionaria|ayuntamiento|medio|millón|tributa|límite)$/i;

const Subtitulos: React.FC<{ readonly captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const ms = (frame / 30) * 1000;
  const paginas = useMemo(() => {
    const ps: Caption[][] = [];
    let act: Caption[] = [];
    for (const c of captions) {
      act.push(c);
      if (c.pageBreakAfter || act.length >= 7) {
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
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 395, paddingLeft: 100, paddingRight: 100 }}>
      <div style={{ fontFamily: F.titular, fontWeight: 800, fontSize: 50, lineHeight: 1.18, textAlign: "center", color: C.blanco, background: "rgba(3,18,61,0.88)", padding: "12px 26px 14px", borderRadius: 16, maxWidth: 860, opacity: interpolate(d, [0, 3], [0, 1], clamp), translate: `0px ${interpolate(d, [0, 5], [12, 0], clamp)}px` }}>
        {pag.map((c, k) => {
          const pal = c.text.trimStart();
          const limpia = pal.replace(/[,.:;…?!¿¡«»"]/g, "");
          const color = VERDES.test(limpia) ? C.verde : AMARILLAS.test(limpia) ? C.amarillo : undefined;
          return (
            <span key={k}>
              {k > 0 ? " " : ""}
              <span style={{ opacity: ms >= c.startMs ? 1 : 0.45, color }}>{pal}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.3, dur = 2 }) => (
  <Sequence from={Math.max(0, aFrames(en))} durationInFrames={aFrames(dur)} layout="none">
    <Audio src={staticFile(`aparcamiento/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/** Barrido azul en los cambios de escena sin transición propia. */
const Barridos: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = (["gratis", "estadio", "millones", "cierre"] as EscenaId[]).map((id) => ini(id));
  const c = cortes.find((x) => t > x - 0.22 && t < x + 0.22);
  if (c === undefined) return null;
  const q = (t - (c - 0.22)) / 0.44;
  const clip = q < 0.5 ? `inset(0 ${(1 - q * 2) * 100}% 0 0)` : `inset(0 0 0 ${(q - 0.5) * 2 * 100}%)`;
  return <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: clip }} />;
};

const src = (ruta: string) => (/^https?:/.test(ruta) ? ruta : staticFile(ruta));

const Video: React.FC<{ readonly datos: Datos }> = ({ datos }) => {
  const { fps } = useVideoConfig();
  const captions = useMemo(() => tiempos.subtitulos(), []);
  const total = DURACION_APARCAMIENTO / fps;
  const finVoz = S("cierre", 0, "ciudad?", 0.5);
  const hemer = S("canon", 1, undefined, -0.2);
  const presente = S("canon", 4, undefined, -0.2);
  const m = datos.volumenMusica;
  const volMusica = (fr: number) => {
    const s = fr / fps;
    return interpolate(s, [0, 0.3, hemer - 0.3, hemer + 0.2, presente - 0.3, presente + 0.3, finVoz - 0.3, finVoz + 0.6, total - 1.2, total], [0, m, m, m * 0.25, m * 0.25, m, m, m * 2, m * 2, 0], clamp);
  };
  return (
    <DatosCtx.Provider value={datos}>
      <AbsoluteFill style={{ backgroundColor: C.marino }}>
        {PIEZAS.map(({ id, C: Pieza }) => {
          const { desde, hasta } = tramoEscena(id);
          const w = (frase: number, palabra?: string, mas = 0) => aFrames(S(id, frase, palabra, mas)) - desde;
          return (
            <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={fps}>
              <Pieza d={hasta - desde} w={w} t0={desde / fps} />
            </Sequence>
          );
        })}
        <Barridos />
        {datos.subtitulos ? (
          <Sequence name="Subtítulos" durationInFrames={aFrames(finVoz)}>
            <Subtitulos captions={captions} />
          </Sequence>
        ) : null}
        <Audio name="Locución" src={src(datos.locucion)} />
        <Audio name="Música" src={src(datos.musica)} volume={volMusica} />
        <Sfx src="parquimetro" en={0.2} vol={0.18} />
        <Sfx src="monedas" en={S("gancho", 1, undefined, -0.05)} vol={0.3} />
        <Sfx src="frenazo" en={S("gancho", 2, undefined, -0.1)} vol={0.22} />
        <Sfx src="whoosh" en={S("gancho", 3, undefined, -0.1)} vol={0.25} dur={1} />
        <Sfx src="mapa" en={ini("plazas")} vol={0.25} />
        <Sfx src="contador" en={S("plazas", 0, "seis", -0.2)} vol={0.2} />
        <Sfx src="tique" en={S("plazas", 1, "cobrarte", -0.1)} vol={0.25} />
        <Sfx src="pop" en={S("plazas", 2, undefined, 0)} vol={0.2} dur={0.6} />
        <Sfx src="whoosh" en={ini("gratis") - 0.2} vol={0.2} dur={1} />
        <Sfx src="coche" en={ini("gratis") + 0.1} vol={0.2} dur={3} />
        <Sfx src="parquimetro" en={S("gratis", 0, "gratuitamente", -0.2)} vol={0.18} />
        <Sfx src="contador" en={S("gratis", 1, "tres", -0.3)} vol={0.2} />
        <Sfx src="pop" en={ini("sectores")} vol={0.2} dur={0.6} />
        <Sfx src="mapa" en={S("sectores", 1, undefined, -0.1)} vol={0.25} />
        <Sfx src="rotulador" en={S("sectores", 1, "Julián", 0)} vol={0.22} />
        <Sfx src="sello" en={S("sectores", 2, undefined, 0.3)} vol={0.25} />
        <Sfx src="mapa" en={ini("estadio") - 0.1} vol={0.25} />
        <Sfx src="tique" en={S("estadio", 2, undefined, 0)} vol={0.2} />
        <Sfx src="contador" en={S("estadio", 2, undefined, 0.1)} vol={0.18} />
        <Sfx src="pop" en={ini("grua")} vol={0.2} dur={0.6} />
        <Sfx src="grua" en={S("grua", 1, undefined, -0.1)} vol={0.25} dur={2.5} />
        <Sfx src="rebobinado" en={S("grua", 2, undefined, -0.4)} vol={0.28} />
        <Sfx src="pagina" en={S("grua", 2, undefined, 0.2)} vol={0.25} />
        <Sfx src="contador" en={S("grua", 4, undefined, 0)} vol={0.2} />
        <Sfx src="pop" en={ini("canon")} vol={0.2} dur={0.6} />
        <Sfx src="maquina" en={S("canon", 1, undefined, 0)} vol={0.3} />
        <Sfx src="sello" en={S("canon", 2, undefined, 0)} vol={0.35} />
        <Sfx src="pagina" en={S("canon", 3, undefined, -0.1)} vol={0.25} />
        <Sfx src="rotulador" en={S("canon", 3, undefined, 0.5)} vol={0.22} />
        <Sfx src="whoosh" en={S("canon", 4, undefined, -0.15)} vol={0.25} dur={1} />
        <Sfx src="transferencia" en={S("millones", 0, "medio", -0.2)} vol={0.25} />
        <Sfx src="contador" en={S("millones", 1, undefined, 0)} vol={0.2} />
        <Sfx src="transferencia" en={S("millones", 1, undefined, 2.3)} vol={0.25} />
        <Sfx src="coche" en={ini("cierre")} vol={0.15} dur={2} />
        <Sfx src="whoosh" en={finVoz} vol={0.22} dur={1} />
      </AbsoluteFill>
    </DatosCtx.Provider>
  );
};

export const AparcamientoLaLinea: React.FC<Datos> = (datos) => <Video datos={datos} />;

/** Una escena suelta (misma animación, audio y subtítulos que en el vídeo completo). */
export const escenaSuelta = (id: EscenaId) => {
  const Comp: React.FC<Datos> = (datos) => {
    const { desde } = tramoEscena(id);
    return (
      <Sequence from={-desde} layout="none">
        <Video datos={datos} />
      </Sequence>
    );
  };
  return Comp;
};

/* ───────────── Portada ───────────── */

export const MiniaturaAparcamiento: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.marino }}>
    <CalleFondo />
    <div style={{ position: "absolute", left: -20, top: 640, width: 330, height: 1210 }}>
      <Parquimetro pantalla="0,00 €" />
    </div>
    <div style={{ position: "absolute", left: 290, top: 680, width: 820, height: 1230 }}>
      <Reportera t={0} gesto={0.8} mira={-1} expr={0.7} />
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.96) 0%, rgba(6,30,92,0.8) 30%, rgba(6,30,92,0) 52%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 250 }}>
      <Etiqueta texto="Nuevo aparcamiento · La Línea" />
      <div style={{ marginTop: 22, fontFamily: F.titular, fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: C.blanco, textTransform: "uppercase", letterSpacing: -2 }}>
        ¿Pagar por
        <br />
        aparcar?
      </div>
      <div style={{ marginTop: 14, fontFamily: F.titular, fontWeight: 900, fontSize: 62, lineHeight: 1.0, color: C.amarillo, textTransform: "uppercase" }}>Lo que dicen los datos</div>
      <div style={{ marginTop: 26, display: "flex", gap: 14 }}>
        {[
          ["3 de cada 4", C.verde],
          ["5 millones: ¿quién paga?", C.amarillo],
        ].map(([t, c]) => (
          <div key={t} style={{ background: c, color: C.marino, fontFamily: F.titular, fontWeight: 900, fontSize: 34, padding: "8px 18px", borderRadius: 12 }}>
            {t}
          </div>
        ))}
      </div>
    </div>
    <img src={MARCA.logo} style={{ position: "absolute", left: 50, top: 1580, width: 250 }} />
  </AbsoluteFill>
);

export { DATOS_POR_DEFECTO };
