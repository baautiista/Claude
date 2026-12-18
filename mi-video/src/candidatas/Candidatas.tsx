/**
 * Carnaval de la Concha Fina 2027 — fragmentos complementarios (Carnavalinense × InfoLinense).
 *  01 Ninfas2027 (≈ 9,4 s): presentación de las tres Ninfas con sus diseños azules.
 *  02–04 DiosaAitana / DiosaLola / DiosaAna (6,0 s cada uno, idénticos salvo la candidata):
 *     continuación directa del vídeo principal (src/carnaval/Carnaval.tsx). Empiezan en el estado exacto en que termina
 *     aquel (fondo dorado = FondoSuspense con t = 42,6 s + tiempo, texto «… SERÁ…» todavía en pantalla) y revelan a la Diosa.
 * Misma voz, tipografías, colores y efectos que el vídeo principal.
 */
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cinetico, clamp, Confeti, DISPLAY, Franjas, golpe, lerp, Logos, MARINO, OROS, p, Rayos, salto, SEGUNDO_FINAL, Suspense, DURACION_CARNAVAL, INICIO_SUSPENSE, AZUL, AZUL_CLARO } from "../carnaval/Carnaval";
import { FUENTE } from "../marca/marca";
import ninfasT from "./ninfas/locucion-tiempos.json";

const FPS = 30;
export const DURACION_DIOSA = 180; // 6,0 s, igual para las tres
export const DURACION_NINFAS = 282; // 9,4 s

type Id = "aitana" | "lola" | "ana";
const NOMBRES: Record<Id, { readonly nombre: string; readonly apellidos: string }> = {
  aitana: { nombre: "Aitana", apellidos: "Morilla González" },
  lola: { nombre: "Lola", apellidos: "Bautista Lima" },
  ana: { nombre: "Ana", apellidos: "Sabán Galeote" },
};
/** Posición horizontal del recorte dentro de su lienzo (0–1), para centrarlas en el grupo. */
const CENTRO_RECORTE: Record<Id, number> = { aitana: 0.63, lola: 0.68, ana: 0.71 };

const img = (n: string) => staticFile(`carnaval/candidatas/${n}.png`);

const AZUL_NINFA = "#223B81";
const ORO_DIOSA = "#B68014";

const textoOro: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF8DC 0%, #FFE08A 35%, #E8B13E 60%, #FFF1B8 80%, #C98E22 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(80,40,0,0.55))",
};
const textoBlanco: React.CSSProperties = { color: "#FFFFFF", WebkitTextStroke: `10px ${MARINO}`, paintOrder: "stroke fill" };

/* =========================================================
 * Composición de una candidata (diseño original por capas)
 * ======================================================= */

/** Lienzo del diseño 4:5 apoyado en el borde inferior: el recorte nunca queda cortado dentro de la imagen. */
const LIENZO_Y = 1920 - 1350;

const Candidata: React.FC<{ readonly id: Id; readonly variante: "ninfa" | "diosa"; readonly f: number; readonly d: number; readonly retraso?: number }> = ({ id, variante, f, d, retraso = 0 }) => {
  const t = f / FPS;
  const g = f - retraso;
  const color = variante === "ninfa" ? AZUL_NINFA : ORO_DIOSA;
  const fondo = p(g, 0, 22, golpe);
  const rec = p(g, 0, 20, salto);
  const tit = p(g, 8, 26);
  const deriva = interpolate(f, [0, d], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: color }}>
      {/* collage de fotos de carnaval: plano profundo, con zoom lento */}
      <Img src={img(`${id}-collage`)} style={{ position: "absolute", left: (1080 - 1536) / 2, top: 0, width: 1536, height: 1920, transform: `scale(${lerp(1.3, 1.06, fondo) + deriva * 0.05})`, filter: variante === "diosa" ? "sepia(0.35) saturate(1.2)" : "saturate(1.05)" }} />
      <AbsoluteFill
        style={{
          background:
            variante === "ninfa"
              ? `linear-gradient(180deg, ${MARINO}F0 0%, ${AZUL}99 22%, ${AZUL_CLARO}55 45%, ${AZUL_NINFA}99 70%, ${AZUL_NINFA} 86%)`
              : "linear-gradient(180deg, #4A2E07EE 0%, #A8721D99 22%, #F6D36B44 45%, #B68014AA 70%, #8A5A12 88%)",
        }}
      />
      {variante === "diosa" ? <Rayos t={t * 0.8} colores={["#FFF4CC", "#FFF4CC00"]} op={0.16} cy={900} /> : <Rayos t={t * 0.6} colores={["#FFFFFF", "#FFFFFF00"]} op={0.08} cy={900} />}
      {/* título manuscrito del diseño («Ninfa Carnaval» / «Diosa Carnaval»), que se escribe de izquierda a derecha */}
      <Img src={img(variante === "ninfa" ? "titulo-ninfa" : "titulo-diosa")} style={{ position: "absolute", left: 0, top: LIENZO_Y - 300, width: 1080, height: 1350, clipPath: `inset(0 ${(1 - tit) * 100}% 0 0)`, opacity: 0.9, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.35))" }} />
      {/* recorte de la candidata */}
      <Img
        src={img(`${id}-recorte`)}
        style={{
          position: "absolute",
          left: 0,
          top: LIENZO_Y,
          width: 1080,
          height: 1350,
          transform: `translateY(${(1 - rec) * 260 - deriva * 20}px) scale(${lerp(0.82, 1, rec) + Math.sin(t * 2) * 0.006})`,
          transformOrigin: "60% 100%",
          opacity: Math.min(1, rec * 2),
          filter: `drop-shadow(0 20px 40px rgba(0,0,0,0.45))${variante === "diosa" ? " drop-shadow(0 0 30px rgba(255,214,120,0.55))" : ""}`,
        }}
      />
      {/* degradado inferior para los nombres */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${color}00 60%, ${color}CC 74%, ${color}F2 86%)` }} />
    </AbsoluteFill>
  );
};

/** Nombre con animación tipográfica: nombre grande letra a letra y apellidos debajo. */
const Nombre: React.FC<{ readonly id: Id; readonly f: number; readonly variante: "ninfa" | "diosa"; readonly y?: number; readonly escala?: number }> = ({ id, f, variante, y = 1240, escala = 1 }) => {
  const { nombre, apellidos } = NOMBRES[id];
  const estilo = variante === "diosa" ? textoOro : textoBlanco;
  const ap = p(f, 6 + nombre.length * 1.5, 16 + nombre.length * 1.5, salto);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, transform: `scale(${escala})`, transformOrigin: `50% ${y}px` }}>
      <div style={{ display: "flex", fontFamily: DISPLAY, fontWeight: 900, fontSize: 150, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: -2 }}>
        {nombre.split("").map((c, i) => {
          const e = p(f, i * 1.5, i * 1.5 + 10, salto);
          return (
            <span key={i} style={{ ...estilo, display: "inline-block", opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 80}px) scale(${lerp(1.8, 1, e)})` }}>
              {c}
            </span>
          );
        })}
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 68, lineHeight: 1.0, textTransform: "uppercase", marginTop: 8, ...estilo, opacity: Math.min(1, ap * 2), transform: `translateY(${(1 - ap) * 40}px)` }}>{apellidos}</div>
    </AbsoluteFill>
  );
};

/** Explosión radial de partículas doradas desde el medallón. */
const Explosion: React.FC<{ readonly f: number; readonly x?: number; readonly y?: number }> = ({ f, x = 540, y = 850 }) => {
  const t = f / FPS;
  if (t < 0) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 160 }).map((_, i) => {
        const a = random(`ea${i}`) * Math.PI * 2;
        const v = 600 + random(`ev${i}`) * 1500;
        const d = v * t * (1 - Math.min(0.6, t * 0.35));
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + 300 * t * t;
        const r = 2 + random(`er${i}`) * 7;
        const op = interpolate(t, [0, 0.05, 1.2, 2.0], [0, 1, 0.9, 0], clamp);
        return i % 4 === 0 ? (
          <path key={i} d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" transform={`translate(${px} ${py}) scale(${r / 5}) rotate(${t * 300})`} fill="#FFF6D0" opacity={op} />
        ) : (
          <circle key={i} cx={px} cy={py} r={r} fill={OROS[i % OROS.length]} opacity={op} />
        );
      })}
    </svg>
  );
};

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol?: number; readonly dur?: number }> = ({ src, en, vol = 0.35, dur = 1.5 }) => (
  <Sequence from={en} durationInFrames={Math.round(dur * FPS)} layout="none">
    <Audio src={staticFile(`carnaval/sfx/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/* =========================================================
 * 02–04. NOMBRAMIENTO DE LA DIOSA (idénticos)
 * ======================================================= */

/** Tiempos fijos, iguales para las tres. */
const T = { retiraTexto: 4, golpe: 12, revela: 13, voz: 18, nombre: 22, rotulo: 30, logos: 48 } as const;

const Diosa: React.FC<{ readonly id: Id }> = ({ id }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const flash = interpolate(f, [T.golpe - 3, T.golpe + 2, T.golpe + 16], [0, 1, 0], clamp);
  const anillo = p(f, T.golpe, T.golpe + 22);
  const rot = p(f, T.rotulo, T.rotulo + 12, salto);
  // continuación exacta del vídeo principal: el Suspense sigue desde su fotograma 1278
  const desplazamiento = DURACION_CARNAVAL - INICIO_SUSPENSE;
  return (
    <AbsoluteFill style={{ backgroundColor: ORO_DIOSA }}>
      <Sequence from={-desplazamiento} durationInFrames={desplazamiento + T.revela + 16} layout="none">
        <Suspense ocultarTexto={p(f, T.retiraTexto, T.golpe + 2)} />
      </Sequence>
      {/* revelación */}
      <Sequence from={T.revela} layout="none">
        <AbsoluteFill style={{ clipPath: `circle(${lerp(16, 140, p(f, T.revela, T.revela + 16, golpe))}% at 50% 44%)` }}>
          <Candidata id={id} variante="diosa" f={f - T.revela} d={DURACION_DIOSA - T.revela} />
        </AbsoluteFill>
      </Sequence>
      {/* destello y onda de luz */}
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 44%, rgba(255,250,225,${flash}) 0%, rgba(255,230,150,${flash * 0.8}) 45%, rgba(255,210,110,0) 100%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {f >= T.golpe ? <circle cx={540} cy={850} r={300 + anillo * 1400} fill="none" stroke="#FFF6D0" strokeWidth={30 * (1 - anillo)} opacity={1 - anillo} /> : null}
      </svg>
      <Explosion f={f - T.golpe} />
      <Confeti t={t} n={80} colores={OROS} semilla="dc1" estallido={{ x: 80, y: 1980, t0: T.golpe / FPS }} />
      <Confeti t={t} n={80} colores={OROS} semilla="dc2" estallido={{ x: 1000, y: 1980, t0: T.golpe / FPS + 0.08 }} />
      <Sequence from={T.revela + 10} layout="none">
        <Confeti t={t} n={50} colores={OROS} semilla="dlluvia" velocidad={0.9} />
      </Sequence>
      <Sequence from={T.nombre} layout="none">
        <NombreSec id={id} variante="diosa" y={1150} />
      </Sequence>
      {/* rótulo bajo el nombre */}
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, letterSpacing: 2, textTransform: "uppercase", color: "#4A2E07", background: "linear-gradient(180deg, #FFF6D0 0%, #F6D36B 50%, #D9A642 100%)", padding: "10px 28px 12px", borderRadius: 12, boxShadow: "0 10px 26px rgba(60,30,0,0.45)", opacity: Math.min(1, rot * 2), transform: `scale(${lerp(0.3, 1, rot)}) rotate(${-2 * rot}deg)` }}>
          Diosa del Carnaval 2027
        </div>
      </div>
      <Logos e={p(f, T.logos, T.logos + 12)} />
      {/* sonido: golpe musical (estallido de la música carnavalera) + efectos + voz */}
      <Sequence from={T.golpe - 5} layout="none">
        <Audio src={staticFile("carnaval/musica.mp3")} trimBefore={Math.round(47.85 * FPS)} volume={(fr) => interpolate(fr, [0, 4, DURACION_DIOSA - T.golpe - 10, DURACION_DIOSA - T.golpe + 5], [0.9, 0.75, 0.6, 0], clamp)} />
      </Sequence>
      <Sfx src="golpe" en={T.golpe} vol={0.55} />
      <Sfx src="confeti" en={T.golpe + 1} vol={0.45} />
      <Sfx src="brillo" en={T.golpe + 4} vol={0.4} />
      <Sequence from={T.voz} layout="none">
        <Audio src={staticFile(`candidatas/${id}/locucion.mp3`)} volume={1.15} />
      </Sequence>
    </AbsoluteFill>
  );
};

const NombreSec: React.FC<{ readonly id: Id; readonly variante: "ninfa" | "diosa"; readonly y?: number }> = ({ id, variante, y }) => {
  const f = useCurrentFrame();
  return <Nombre id={id} f={f} variante={variante} y={y} />;
};

export const DiosaAitana: React.FC = () => <Diosa id="aitana" />;
export const DiosaLola: React.FC = () => <Diosa id="lola" />;
export const DiosaAna: React.FC = () => <Diosa id="ana" />;

/* =========================================================
 * 01. LAS TRES NINFAS (azul)
 * ======================================================= */

type Pal = { readonly inicio: number; readonly fin: number };
const PALABRAS = (ninfasT as unknown as { frases: { texto: { palabras: Pal[] }[] } }).frases.texto[0].palabras;
const TEXTO_NINFAS = "Las Ninfas del Carnaval de la Concha Fina 2027 son Aitana Morilla González, Lola Bautista Lima y Ana Sabán Galeote.".split(" ");

/** Tramos iguales (1,4 s) para cada Ninfa, anclados a su nombre en la locución. */
const SLOT = 42;
const INICIO_SLOTS = 90; // 3,0 s: justo antes de «Aitana»
const ORDEN: readonly Id[] = ["aitana", "lola", "ana"];
const INICIO_GRUPO = INICIO_SLOTS + SLOT * 3; // 7,2 s

const SubtitulosNinfas: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  // páginas de 4 palabras
  const pags: number[][] = [];
  for (let i = 0; i < TEXTO_NINFAS.length; i += 4) pags.push(Array.from({ length: Math.min(4, TEXTO_NINFAS.length - i) }, (_, k) => i + k));
  const pg = pags.find((pg, k) => s >= PALABRAS[pg[0]].inicio - 0.05 && s < (pags[k + 1] ? PALABRAS[pags[k + 1][0]].inicio : PALABRAS[pg[pg.length - 1]].fin + 0.4));
  if (!pg) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, paddingLeft: 80, paddingRight: 80 }}>
      <div style={{ textAlign: "center", lineHeight: 1.12 }}>
        {pg.map((k) => {
          const w = PALABRAS[k];
          const activa = s >= w.inicio && s < w.fin + 0.08;
          return (
            <span key={k} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: activa ? "#FFD23F" : s >= w.inicio ? "#FFFFFF" : "rgba(255,255,255,0.55)", WebkitTextStroke: `9px ${MARINO}`, paintOrder: "stroke fill", display: "inline-block", transform: `translateY(${activa ? -4 : 0}px)`, marginLeft: "0.2em", marginRight: "0.2em" }}>
              {TEXTO_NINFAS[k]}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const AperturaNinfas: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tit = p(f, 2, 18, salto);
  const an = p(f, 16, 30, salto);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 45%, ${AZUL_CLARO} 0%, ${AZUL} 55%, ${MARINO} 100%)` }}>
      <Rayos t={t} colores={["#FFFFFF", "#FFFFFF00"]} op={0.12} cy={880} />
      <Confeti t={t} n={60} colores={["#FFFFFF", "#BFD6FF", "#3EC1FF", "#FFD23F"]} semilla="n0" />
      <Logos e={p(f, 0, 12)} />
      <Img src={img("titulo-ninfa")} style={{ position: "absolute", left: 40, top: 220, width: 1000, height: 1250, clipPath: `inset(0 ${(1 - tit) * 100}% 0 0)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 900 }}>
        <div style={{ transform: `scale(${lerp(2, 1, an)})`, opacity: Math.min(1, an * 2) }}>
          <Cinetico texto="Ninfas del Carnaval" e={1} tam={78} borde={MARINO} giro={0} />
        </div>
        <div style={{ marginTop: 14, transform: `scale(${lerp(0.3, 1, p(f, 24, 38, salto))})`, opacity: p(f, 24, 30) }}>
          <Cinetico texto="2027" e={1} tam={180} color="#FFD23F" borde={MARINO} giro={-3} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const NinfaSlot: React.FC<{ readonly id: Id }> = ({ id }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Candidata id={id} variante="ninfa" f={f} d={SLOT + 8} />
      <Nombre id={id} f={f - 4} variante="ninfa" y={1150} />
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Cinetico texto="Ninfa del Carnaval 2027" e={p(f, 10, 20, salto)} tam={44} fondo="#FFFFFF" color={AZUL} giro={-2} />
      </div>
    </AbsoluteFill>
  );
};

const GrupoNinfas: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const xs = [230, 540, 850];
  const W = 760;
  const H = (W * 1350) / 1080;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 45%, ${AZUL_CLARO} 0%, ${AZUL} 55%, ${MARINO} 100%)` }}>
      <Rayos t={t} colores={["#FFFFFF", "#FFFFFF00"]} op={0.12} cy={1000} />
      <Img src={img("titulo-ninfa")} style={{ position: "absolute", left: 140, top: 230, width: 800, height: 1000, opacity: 0.35 }} />
      {/* las tres, de pie, cada una sobre su posición; la del centro un poco más adelante */}
      {([0, 2, 1] as const).map((k) => {
        const id = ORDEN[k];
        const e = p(f, k * 3, k * 3 + 16, salto);
        const w = k === 1 ? W * 1.06 : W;
        const h = k === 1 ? H * 1.06 : H;
        return (
          <Img
            key={id}
            src={img(`${id}-recorte`)}
            style={{ position: "absolute", left: xs[k] - w * CENTRO_RECORTE[id], top: 1920 - h - 120, width: w, height: h, transform: `translateY(${(1 - e) * 300}px) scale(${1 + Math.sin(t * 2 + k) * 0.005})`, opacity: Math.min(1, e * 2), filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))", WebkitMaskImage: "linear-gradient(180deg, #000 85%, transparent 100%)", maskImage: "linear-gradient(180deg, #000 85%, transparent 100%)" }}
          />
        );
      })}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${MARINO}00 62%, ${MARINO}CC 82%, ${MARINO} 100%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <Cinetico texto="Las Ninfas 2027" e={p(f, 6, 18, salto)} tam={84} borde={MARINO} giro={-2} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 30, right: 30, top: 1430, display: "flex", justifyContent: "space-between" }}>
        {ORDEN.map((id, k) => (
          <div key={id} style={{ width: 330, textAlign: "center", opacity: p(f, 10 + k * 3, 20 + k * 3), transform: `translateY(${(1 - p(f, 10 + k * 3, 22 + k * 3, salto)) * 30}px)` }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 52, lineHeight: 1, textTransform: "uppercase", ...textoBlanco, WebkitTextStroke: `7px ${MARINO}` }}>{NOMBRES[id].nombre}</div>
            <div style={{ fontFamily: FUENTE.texto, fontWeight: 800, fontSize: 24, color: "#DCE6FF", textTransform: "uppercase", marginTop: 6 }}>{NOMBRES[id].apellidos}</div>
          </div>
        ))}
      </div>
      <Confeti t={t} n={70} colores={["#FFFFFF", "#BFD6FF", "#3EC1FF", "#FFD23F"]} semilla="ng" />
    </AbsoluteFill>
  );
};

export const Ninfas2027: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: MARINO }}>
    <Sequence durationInFrames={INICIO_SLOTS + 8}>
      <AperturaNinfas />
    </Sequence>
    {ORDEN.map((id, k) => (
      <Sequence key={id} from={INICIO_SLOTS + k * SLOT} durationInFrames={SLOT + 8} premountFor={FPS}>
        <NinfaSlot id={id} />
      </Sequence>
    ))}
    <Sequence from={INICIO_GRUPO} premountFor={FPS}>
      <GrupoNinfas />
    </Sequence>
    {[INICIO_SLOTS, INICIO_SLOTS + SLOT, INICIO_SLOTS + SLOT * 2, INICIO_GRUPO].map((en, k) => (
      <Sequence key={k} from={en - 12} durationInFrames={30}>
        <Franjas colores={["#FFFFFF", AZUL_CLARO, AZUL]} />
      </Sequence>
    ))}
    {/* subtítulos solo en la apertura: después, cada nombre ya está escrito en pantalla */}
    <Sequence durationInFrames={INICIO_SLOTS - 6}>
      <SubtitulosNinfas />
    </Sequence>
    <Audio src={staticFile("candidatas/ninfas/locucion.mp3")} />
    <Sfx src="confeti" en={2} vol={0.3} />
    {[INICIO_SLOTS, INICIO_SLOTS + SLOT, INICIO_SLOTS + SLOT * 2].map((en) => (
      <Sfx key={en} src="whoosh" en={en - 12} vol={0.28} dur={1} />
    ))}
    <Sfx src="brillo" en={INICIO_GRUPO} vol={0.4} />
    <Sfx src="confeti" en={INICIO_GRUPO + 4} vol={0.3} />
  </AbsoluteFill>
);

export { SEGUNDO_FINAL };
