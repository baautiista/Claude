/**
 * Promo navideña del Amigo Invisible Linense: 25 s, 1080 × 1920, 30 fps.
 * Las Tres Gracias en 3D con gorros de Papá Noel, regalos y cierre con el logo y la web. Azul noche y dorado.
 */
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MARCA } from "../marca/marca";
import { ESCENAS } from "./config";
import { Escenario, useModeloGracias } from "./Gracias3D";
import datos from "./locucion-tiempos.json";

const SERIF = "Fraunces";
const SANS = "Plus Jakarta Sans";
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: SERIF, url: staticFile("amigo/fonts/fraunces-latin-400-italic.woff2"), weight: "400", style: "italic" });
for (const w of ["500", "700", "800"]) loadFont({ family: SANS, url: staticFile(`amigo/fonts/plus-jakarta-sans-latin-${w}-normal.woff2`), weight: w });

export const DURACION_PROMO_AMIGO = 25 * 30;

const ORO = "#E3C06A";
const ORO_CLARO = "#F6E2A8";
const NOCHE = "#050F33";
const CREMA = "#F7F1E3";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
const salto = Easing.bezier(0.3, 1.45, 0.6, 1);
const p = (f: number, a: number, b: number, e: (t: number) => number = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

/* ---------- Locución: cada frase colocada en su momento de la pieza ---------- */

type Frase = { readonly inicio: number; readonly fin: number; readonly palabras: { readonly inicio: number; readonly fin: number }[] };
const FRASES = datos.frases as unknown as Record<string, Frase[]>;
/** Segundo en que empieza cada frase en el vídeo (escena, nº de frase, segundo). */
const COLOCACION: readonly [string, number, number][] = [
  ["regala", 0, 0.35],
  ["regalos", 0, 8.75],
  ["apuntate", 0, 12.3],
  ["web", 0, 19.35],
  ["web", 1, 22.85],
];
const TROZOS = COLOCACION.map(([esc, i, en]) => {
  const fr = FRASES[esc][i];
  const f0 = ESCENAS.find((e) => e.id === esc)!.frases[i];
  const texto = typeof f0 === "string" ? f0 : f0.texto;
  const pals = texto.split(" ");
  const d = en - fr.inicio;
  return { desde: fr.inicio, hasta: fr.fin, en, palabras: pals.map((t, k) => ({ t, ini: (fr.palabras[k]?.inicio ?? fr.inicio) + d, fin: (fr.palabras[k]?.fin ?? fr.fin) + d })) };
});

/* ---------- Subtítulos ---------- */

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / 30;
  const trozo = TROZOS.find((t) => s >= t.palabras[0].ini - 0.05 && s <= t.palabras[t.palabras.length - 1].fin + 0.3);
  if (!trozo) return null;
  // páginas de hasta 5 palabras
  const paginas: (typeof trozo.palabras)[] = [];
  for (let i = 0; i < trozo.palabras.length; i += 5) paginas.push(trozo.palabras.slice(i, i + 5));
  const pag = paginas.find((pg, k) => s < (paginas[k + 1]?.[0].ini ?? Infinity)) ?? paginas[paginas.length - 1];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 400, paddingLeft: 90, paddingRight: 90 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, lineHeight: 1.2, textAlign: "center", color: CREMA, background: "rgba(5,15,51,0.72)", border: `2px solid rgba(227,192,106,0.45)`, padding: "12px 24px 14px", borderRadius: 16 }}>
        {pag.map((w, k) => (
          <span key={k} style={{ opacity: s >= w.ini ? 1 : 0.4, color: /gratis|euro|regalo|linense|ilusión|invisible/i.test(w.t) ? ORO : undefined }}>
            {k ? " " : ""}
            {w.t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Ambiente: cielo, destellos y nieve dorada ---------- */

const Cielo: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 38%, #12307F 0%, #0A1F5C 38%, ${NOCHE} 75%)` }} />
);

const Destellos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="bokeh">
            <stop offset="0" stopColor={ORO_CLARO} stopOpacity="0.9" />
            <stop offset="1" stopColor={ORO} stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: 70 }).map((_, i) => {
          const vel = 0.6 + random(`v${i}`) * 1.6;
          const x = random(`x${i}`) * 1080 + Math.sin(frame / 40 + i) * 14;
          const y = ((random(`y${i}`) * 2100 + frame * vel) % 2100) - 90;
          const r = 1.5 + random(`r${i}`) * 4;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / (10 + (i % 7)) + i));
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? CREMA : ORO_CLARO} opacity={0.35 * tw} />;
        })}
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={`b${i}`} cx={random(`bx${i}`) * 1080} cy={random(`by${i}`) * 1920 + Math.sin(frame / 50 + i) * 20} r={30 + random(`br${i}`) * 60} fill="url(#bokeh)" opacity={0.18} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Textos ---------- */

const Titulo: React.FC<{ readonly arriba: string; readonly grande: React.ReactNode; readonly desde: number; readonly hasta: number; readonly y?: number }> = ({ arriba, grande, desde, hasta, y = 270 }) => {
  const f = useCurrentFrame();
  const e = p(f, desde, desde + 18) * (1 - p(f, hasta - 10, hasta));
  const e2 = p(f, desde + 8, desde + 28, salto);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 70, paddingRight: 70, opacity: e }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 62, color: ORO_CLARO, letterSpacing: 0.5, transform: `translateY(${(1 - e) * 20}px)` }}>{arriba}</div>
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: 1.02, color: CREMA, textAlign: "center", letterSpacing: -1.5, marginTop: 8, transform: `translateY(${(1 - e2) * 30}px) scale(${0.94 + 0.06 * e2})`, textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>{grande}</div>
      <div style={{ width: 300 * e2, height: 3, background: `linear-gradient(90deg, transparent, ${ORO}, transparent)`, marginTop: 26 }} />
    </AbsoluteFill>
  );
};

const Oro: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: `linear-gradient(180deg, ${ORO_CLARO} 0%, ${ORO} 55%, #B8902F 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</span>
);

/* ---------- Escena 2: lo que sale de los regalos ---------- */

const ABRE = [6.0, 7.1, 8.2];

const Carta: React.FC = () => (
  <svg width={250} height={200} viewBox="0 0 250 200">
    <rect x={10} y={50} width={230} height={140} rx={10} fill={CREMA} />
    <rect x={30} y={10} width={190} height={150} rx={6} fill="#FFFDF7" stroke="#E8DCC0" strokeWidth={2} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M 50 ${48 + i * 24} q 30 -8 60 0 t 60 0 t 30 0`} stroke="#8A7A5A" strokeWidth={3} fill="none" opacity={0.7} />
    ))}
    <path d="M 10 50 L 125 125 L 240 50 L 240 190 L 10 190 Z" fill="#EFE5CF" />
    <path d="M 10 190 L 125 120 L 240 190" fill="none" stroke="#D9CBA8" strokeWidth={3} />
    <circle cx={125} cy={128} r={20} fill="#B3122E" />
    <text x={125} y={136} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={22} fill={ORO_CLARO}>
      L
    </text>
  </svg>
);

const Foto: React.FC = () => (
  <svg width={220} height={250} viewBox="0 0 220 250">
    <rect x={0} y={0} width={220} height={250} rx={6} fill="#FFFDF7" />
    <defs>
      <linearGradient id="atardecer" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1B3A8F" />
        <stop offset="0.6" stopColor="#F2A65A" />
        <stop offset="1" stopColor="#F6D58E" />
      </linearGradient>
    </defs>
    <rect x={14} y={14} width={192} height={180} fill="url(#atardecer)" />
    {/* el Peñón al atardecer */}
    <path d="M 14 160 L 60 150 L 120 92 L 150 100 L 176 128 L 206 148 L 206 194 L 14 194 Z" fill="#2A2540" />
    <rect x={14} y={170} width={192} height={24} fill="#1E3F8C" opacity={0.85} />
    <circle cx={70} cy={120} r={14} fill="#FFE7A8" opacity={0.9} />
    <text x={110} y={228} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={22} fill="#5A4E35">
      Nuestro rincón
    </text>
  </svg>
);

const Cancion: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={250} height={200} viewBox="0 0 250 200">
      <rect x={0} y={0} width={250} height={200} rx={22} fill="#0B2A7A" stroke={ORO} strokeWidth={4} />
      <path d="M 90 40 L 90 110 M 90 40 L 150 28 L 150 98" stroke={ORO_CLARO} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={78} cy={112} rx={16} ry={12} fill={ORO_CLARO} />
      <ellipse cx={138} cy={100} rx={16} ry={12} fill={ORO_CLARO} />
      {Array.from({ length: 16 }).map((_, i) => {
        const h = 10 + Math.abs(Math.sin(f / 4 + i * 0.9)) * 34;
        return <rect key={i} x={30 + i * 12} y={172 - h} width={7} height={h} rx={3} fill={ORO} opacity={0.85} />;
      })}
    </svg>
  );
};

const Sorpresas: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / 30;
  const items = [
    { el: <Carta />, t: "Una carta", x: 230 },
    { el: <Foto />, t: "Una fotografía", x: 540 },
    { el: <Cancion />, t: "Una canción", x: 850 },
  ];
  const fuera = p(s, 11.4, 12.1);
  return (
    <AbsoluteFill style={{ opacity: 1 - fuera }}>
      {items.map((it, i) => {
        const e = p(s, ABRE[i] + 0.15, ABRE[i] + 0.85, salto);
        const y = interpolate(e, [0, 1], [1250, 640]);
        return (
          <div key={it.t} style={{ position: "absolute", left: it.x, top: y + Math.sin(s * 2 + i) * 8, transform: `translate(-50%, 0) scale(${0.3 + 0.7 * e}) rotate(${(i - 1) * 5 * e}deg)`, opacity: Math.min(1, e * 2), display: "flex", flexDirection: "column", alignItems: "center", filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.5))" }}>
            {it.el}
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: ORO_CLARO, marginTop: 14, whiteSpace: "nowrap", background: "rgba(5,15,51,0.82)", padding: "4px 18px 8px", borderRadius: 999 }}>{it.t}</div>
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,15,51,0.85) 0%, rgba(5,15,51,0.5) 22%, rgba(5,15,51,0) 34%)", opacity: p(s, 5.2, 6.0) }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 76, color: CREMA, opacity: p(s, 5.4, 6.0), transform: `translateY(${(1 - p(s, 5.4, 6.2, salto)) * 20}px)`, textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>
          Un regalo <Oro>hecho para ti</Oro>
        </div>
      </AbsoluteFill>
      {/* «gratis» cuando lo dice la voz */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1060 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: 6, color: NOCHE, background: `linear-gradient(180deg, ${ORO_CLARO}, ${ORO})`, padding: "10px 34px", borderRadius: 999, opacity: p(s, 9.6, 9.9), transform: `scale(${0.6 + 0.4 * p(s, 9.6, 10.1, salto)})` }}>100 % GRATIS</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Escena 4: logo y web ---------- */

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / 30;
  const velo = p(s, 19.0, 19.9);
  const logo = p(s, 19.5, 20.3, salto);
  const web = p(s, 20.0, 20.9, salto);
  return (
    <AbsoluteFill style={{ opacity: velo }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NOCHE} 0%, rgba(5,15,51,0.92) 52%, rgba(5,15,51,0.35) 78%, rgba(5,15,51,0) 100%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Img src={MARCA.logo} style={{ width: 520, opacity: logo, transform: `scale(${0.85 + 0.15 * logo})` }} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: ORO_CLARO, marginTop: 50, opacity: p(s, 19.8, 20.4) }}>Amigo Invisible Linense</div>
        <div style={{ width: 360 * web, height: 3, background: `linear-gradient(90deg, transparent, ${ORO}, transparent)`, marginTop: 30 }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1.02, textAlign: "center", letterSpacing: -2, marginTop: 34, opacity: web, transform: `translateY(${(1 - web) * 40}px)` }}>
          <span style={{ color: CREMA }}>amigoinvisible</span>
          <br />
          <Oro>.infolinense.com</Oro>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Composición ---------- */

export const PromoAmigoInvisible: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = frame / fps;
  const geo = useModeloGracias();
  const abre: [number, number, number] = [0, 1, 2].map((i) => p(s, ABRE[i], ABRE[i] + 0.7, Easing.bezier(0.2, 1.3, 0.5, 1)) * (1 - p(s, 11.7, 12.6))) as [number, number, number];
  const volMusica = (fr: number) => {
    const t = fr / fps;
    // más baja cuando habla, sube en las pausas y en el final
    const habla = TROZOS.some((tr) => t > tr.palabras[0].ini - 0.2 && t < tr.palabras[tr.palabras.length - 1].fin + 0.2);
    const base = habla ? 0.26 : 0.5;
    return base * interpolate(t, [0, 0.5, 24, 25], [0, 1, 1, 0], clamp);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: NOCHE }}>
      <Cielo />
      <Destellos />
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, near: 0.1, far: 50, position: [0, 1.2, 4.6] }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        {geo ? <Escenario abre={abre} geo={geo} /> : null}
      </ThreeCanvas>
      {/* viñeta */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(2,8,30,0.65) 100%)" }} />
      <Titulo arriba="Esta Navidad," grande={<>La Línea <Oro>se regala</Oro></>} desde={4} hasta={152} />
      <Sorpresas />
      <Titulo arriba="Apúntate gratis" grande={<>y sorprende a<br /><Oro>otro linense</Oro></>} desde={12.2 * 30} hasta={19.2 * 30} />
      <Final />
      <Subtitulos />
      {TROZOS.map((t, i) => (
        <Sequence key={i} from={Math.round(t.en * fps)} durationInFrames={Math.round((t.hasta - t.desde + 0.4) * fps)} layout="none">
          <Audio src={staticFile("promoamigo/locucion.mp3")} trimBefore={Math.round(t.desde * fps)} trimAfter={Math.round((t.hasta + 0.35) * fps)} />
        </Sequence>
      ))}
      <Audio src={staticFile("promoamigo/musica.mp3")} volume={volMusica} />
      {ABRE.map((a, i) => (
        <Sequence key={i} from={Math.round(a * fps)} durationInFrames={45} layout="none">
          <Audio src={staticFile("promoamigo/sfx/brillo.mp3")} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={Math.round(19.1 * fps)} durationInFrames={30} layout="none">
        <Audio src={staticFile("promoamigo/sfx/deslizar.mp3")} volume={0.25} />
      </Sequence>
      <Sequence from={Math.round(9.6 * fps)} durationInFrames={20} layout="none">
        <Audio src={staticFile("promoamigo/sfx/pop.mp3")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Portada vertical: las Tres Gracias con gorro y el titular. */
export const MiniaturaPromoAmigo: React.FC = () => {
  const { width, height } = useVideoConfig();
  const geo = useModeloGracias();
  return (
    <AbsoluteFill style={{ backgroundColor: NOCHE }}>
      <Cielo />
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, near: 0.1, far: 50, position: [0, 1.2, 4.6] }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        {geo ? <Escenario abre={[0, 0, 0]} geo={geo} /> : null}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(2,8,30,0.65) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: ORO_CLARO }}>Esta Navidad,</div>
        <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 120, lineHeight: 1, color: CREMA, textAlign: "center", letterSpacing: -2, textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>
          La Línea <Oro>se regala</Oro>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 530 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: NOCHE, background: `linear-gradient(180deg, ${ORO_CLARO}, ${ORO})`, padding: "10px 30px", borderRadius: 999 }}>AMIGO INVISIBLE LINENSE</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150 }}>
        <Img src={MARCA.logo} style={{ width: 320 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
