/**
 * Reel «InfoAcuerdo»: ≈ 35 s, 1080 × 1920, 30 fps.
 * Pantallas reales de infolinense.com/gibraltar (diseño de diciembre de 2026) capturadas en un móvil
 * (390 × 844 CSS, ×2) dentro de un teléfono, con movimientos de cámara limpios.
 * Locución de InfoLinense, música electrónica suave y un golpe de bajo en cada cambio de escena.
 * Las escenas y los toques del dedo se anclan a palabras de la locución.
 */
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { aFrames, crearTiempos, type DatosLocucion } from "../marca/guion";
import { ESCENAS as GUION, type EscenaId } from "./config";
import datos from "./locucion-tiempos.json";

export const C = { azul: "#1F5EFF", marino: "#061E5C", blanco: "#FFFFFF" } as const;
const FUENTE = "Schibsted Grotesk";
for (const w of ["500", "700", "800", "900"]) loadFont({ family: FUENTE, url: staticFile(`infoacuerdo/fonts/schibsted-grotesk-latin-${w}-normal.woff2`), weight: w });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.25, 0.1, 0.1, 1);
const golpe = Easing.bezier(0.7, 0, 0.2, 1);
const p = (f: number, a: number, b: number, e = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const cap = (r: string) => staticFile(`infoacuerdo/cap2/${r}`);
const n3 = (k: number) => String(Math.max(0, Math.round(k))).padStart(3, "0");
/** Índice de fotograma de captura entre a y b según el progreso del vídeo entre fa y fb. */
const tramo = (f: number, fa: number, fb: number, a: number, b: number) => Math.round(interpolate(f, [fa, fb], [a, b], clamp));

/* ---------- Tiempos desde la locución ---------- */

const tiempos = crearTiempos({ escenas: GUION, datos: datos as DatosLocucion, firmaSegundos: 0, colaFinal: 0.9, maxCaracteresSubtitulo: 24 });
export const DURACION_INFOACUERDO = tiempos.duracionTotal();
const ini = (id: EscenaId) => aFrames(tiempos.getEscena(id).inicio);
const fin = (id: EscenaId) => aFrames(tiempos.getEscena(id).fin);

type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

/* ---------- Teléfono ---------- */

const PANT = { x: 220, y: 470, w: 640, h: 1385 } as const;
const K = PANT.w / 390;
const BARRA = 72;
const aLienzo = (x: number, y: number) => ({ x: PANT.x + x * K, y: PANT.y + BARRA + y * K });

type Camara = { readonly x: number; readonly y: number; readonly z: number };
const CAM0: Camara = { x: 540, y: 1160, z: 1 };
const camara = (f: number, claves: number[], tomas: Camara[]) => {
  const cl = claves.reduce<number[]>((acc, c) => [...acc, acc.length ? Math.max(c, acc[acc.length - 1] + 1) : c], []);
  return {
    x: interpolate(f, cl, tomas.map((t) => t.x), { ...clamp, easing: suave }),
    y: interpolate(f, cl, tomas.map((t) => t.y), { ...clamp, easing: suave }),
    z: interpolate(f, cl, tomas.map((t) => t.z), { ...clamp, easing: suave }),
  };
};

const Telefono: React.FC<{ readonly children: React.ReactNode; readonly cam?: Camara; readonly temblor?: number; readonly entra?: number; readonly barra?: string }> = ({ children, cam = CAM0, temblor = 0, entra = 1, barra = "#0141EF" }) => {
  const f = useCurrentFrame();
  const tx = temblor * (random(`tx${f}`) - 0.5) * 18;
  const ty = temblor * (random(`ty${f}`) - 0.5) * 18;
  const dy = (1 - entra) * 900;
  const claro = barra === C.blanco;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty + dy}px) translate(540px, 1160px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: "0 0" }}>
      <div style={{ position: "absolute", left: PANT.x - 22, top: PANT.y - 22, width: PANT.w + 44, height: PANT.h + 44, borderRadius: 92, background: "#0A0D18", boxShadow: "0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 3px #2A3046" }} />
      <div style={{ position: "absolute", left: PANT.x, top: PANT.y, width: PANT.w, height: PANT.h, borderRadius: 72, overflow: "hidden", background: C.blanco }}>
        <div style={{ position: "absolute", left: 0, top: BARRA, width: PANT.w, height: PANT.h - BARRA, overflow: "hidden" }}>{children}</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: BARRA, background: barra, color: claro ? "#000" : "#FFF", fontFamily: FUENTE, fontWeight: 700, fontSize: 26 }}>
          <div style={{ position: "absolute", left: 66, top: 22 }}>9:41</div>
          <div style={{ position: "absolute", right: 56, top: 24, display: "flex", gap: 8, alignItems: "flex-end" }}>
            {[8, 12, 16, 20].map((h) => (
              <div key={h} style={{ width: 6, height: h, borderRadius: 2, background: "currentColor" }} />
            ))}
            <div style={{ width: 40, height: 20, borderRadius: 6, border: "2px solid currentColor", marginLeft: 8, padding: 2 }}>
              <div style={{ width: "80%", height: "100%", borderRadius: 3, background: "currentColor" }} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: PANT.w / 2 - 70, top: 14, width: 140, height: 40, borderRadius: 20, background: "#000" }} />
      </div>
    </AbsoluteFill>
  );
};

const Pantalla: React.FC<{ readonly src: string; readonly opacidad?: number }> = ({ src, opacidad = 1 }) => <Img src={cap(src)} style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: 844 * K, opacity: opacidad }} />;

const DedoSvg: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly opacidad: number }> = ({ x, y, escala = 1, opacidad }) => (
  <svg width={160} height={420} viewBox="0 0 160 420" style={{ position: "absolute", left: x * K - 52, top: y * K - 26, transform: `scale(${escala}) rotate(-12deg)`, transformOrigin: "52px 26px", opacity: opacidad, filter: "drop-shadow(0 18px 24px rgba(6,30,92,0.35))" }}>
    <path d="M 22 40 C 22 10 82 10 82 40 L 86 230 C 120 240 150 270 150 320 L 150 420 L 10 420 L 12 300 C 12 270 18 250 22 230 Z" fill="#F2C9A8" stroke="#C99877" strokeWidth={4} />
    <path d="M 34 34 C 34 18 70 18 70 34 L 70 62 C 60 70 44 70 34 62 Z" fill="#FBE3D2" stroke="#C99877" strokeWidth={3} />
  </svg>
);

/** Dedo que pulsa en un punto de la pantalla (coordenadas CSS de la captura) en el fotograma `en`. */
const Dedo: React.FC<{ readonly x: number; readonly y: number; readonly en: number; readonly desde?: { x: number; y: number } }> = ({ x, y, en, desde }) => {
  const f = useCurrentFrame();
  if (f < en - 14 || f > en + 24) return null;
  const llega = p(f, en - 14, en - 2);
  const sale = p(f, en + 10, en + 22);
  const o = desde ?? { x: x + 70, y: y + 260 };
  const cx = interpolate(llega, [0, 1], [o.x, x]) + sale * 60;
  const cy = interpolate(llega, [0, 1], [o.y, y]) + sale * 220;
  const onda = p(f, en - 1, en + 14);
  return (
    <>
      {f >= en - 1 ? <div style={{ position: "absolute", left: x * K - 40 * onda - 10, top: y * K - 40 * onda - 10, width: 20 + 80 * onda, height: 20 + 80 * onda, borderRadius: "50%", border: `5px solid ${C.azul}`, opacity: 1 - onda }} /> : null}
      <DedoSvg x={cx} y={cy} escala={f >= en - 2 && f <= en + 4 ? 0.9 : 1} opacidad={Math.min(llega * 2, 1 - sale)} />
    </>
  );
};

/* ---------- Rótulos ---------- */

const Rotulo: React.FC<{ readonly lineas: readonly string[]; readonly desde: number; readonly y?: number; readonly tam?: number }> = ({ lineas, desde, y = 200, tam = 74 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
      {lineas.map((l, i) => {
        const e = p(f, desde + i * 4, desde + i * 4 + 12, golpe);
        return (
          <div key={i} style={{ overflow: "hidden", marginBottom: 10, clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` }}>
            <div style={{ fontFamily: FUENTE, fontWeight: 900, fontSize: tam, lineHeight: 1.02, letterSpacing: -1.5, color: C.blanco, background: C.azul, padding: "10px 26px 14px", textTransform: "uppercase", transform: `translateY(${(1 - e) * 30}px)` }}>{l}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Fondo: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: C.marino }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)", backgroundSize: "34px 34px" }} />
    <div style={{ position: "absolute", width: 1200, height: 1200, left: -60, top: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(31,94,255,0.45), rgba(31,94,255,0) 65%)" }} />
    {children}
  </AbsoluteFill>
);

/* ---------- 1. Gancho ---------- */

const COMENTARIOS = [
  { u: "jose.campogib", c: "#E8A33B", t: "Este acuerdo es secreto por algo 🤨", likes: 23, hace: "2 h" },
  { u: "mari_linense", c: "#3BA37A", t: "Yo no lo he visto, a saber qué ocultan", likes: 41, hace: "1 h" },
  { u: "antonio.r.81", c: "#C0476A", t: "Nadie nos explica nada", likes: 57, hace: "34 min" },
];

const Comentarios: React.FC<{ readonly f: number; readonly aparece: readonly number[] }> = ({ f, aparece }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FUENTE }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 560, background: "linear-gradient(160deg, #1F5EFF, #061E5C)", opacity: 0.92 }} />
    <div style={{ position: "absolute", top: 340, left: 0, right: 0, bottom: 0, background: C.blanco, borderRadius: "34px 34px 0 0", boxShadow: "0 -10px 30px rgba(0,0,0,0.2)" }}>
      <div style={{ width: 70, height: 8, borderRadius: 4, background: "#D7DAE3", margin: "16px auto 0" }} />
      <div style={{ textAlign: "center", fontWeight: 800, fontSize: 30, color: "#111", marginTop: 18 }}>Comentarios</div>
      <div style={{ height: 1, background: "#EEE", marginTop: 20 }} />
      {COMENTARIOS.map((c, i) => {
        const e = p(f, aparece[i], aparece[i] + 12, golpe);
        const corazon = f > aparece[i] + 16 ? 1 : 0;
        return (
          <div key={c.u} style={{ display: "flex", gap: 20, padding: "30px 28px 8px", opacity: e, transform: `translateY(${(1 - e) * 40}px)` }}>
            <div style={{ width: 74, height: 74, borderRadius: "50%", background: c.c, color: C.blanco, fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{c.u[0].toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 25, color: "#222" }}>
                <b>{c.u}</b> <span style={{ color: "#999", fontWeight: 500 }}>{c.hace}</span>
              </div>
              <div style={{ fontSize: 34, lineHeight: 1.25, color: "#111", marginTop: 6, fontWeight: 500 }}>{c.t}</div>
              <div style={{ fontSize: 24, color: "#999", marginTop: 10, fontWeight: 700 }}>Responder</div>
            </div>
            <div style={{ textAlign: "center", color: corazon ? "#ED4956" : "#999", fontSize: 22, fontWeight: 700, paddingTop: 30 }}>
              <svg width={34} height={34} viewBox="0 0 24 24">
                <path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" fill={corazon ? "#ED4956" : "none"} stroke={corazon ? "#ED4956" : "#999"} strokeWidth={2} />
              </svg>
              <div>{c.likes + corazon}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", bottom: 60, left: 24, right: 24, height: 80, borderRadius: 40, border: "2px solid #E3E5EC", color: "#AAA", fontSize: 28, display: "flex", alignItems: "center", paddingLeft: 30 }}>Añade un comentario…</div>
    </div>
  </div>
);

const Gancho: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const S = w(1) - 1; // «¿Secreto?»
  const cam = camara(f, [0, S - 8, S, d], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1200, z: 1.05 },
    { x: 470, y: 1110, z: 1.55 },
    { x: 470, y: 1120, z: 1.62 },
  ]);
  const temblor = interpolate(f, [S - 1, S + 2, S + 14], [0, 1, 0], clamp);
  const sale = p(f, d - 12, d, golpe);
  const s = p(f, S, S + 9, Easing.bezier(0.2, 1.6, 0.4, 1));
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-sale * 1200}px)` }}>
        <Telefono cam={cam} temblor={temblor} entra={p(f, 0, 10, golpe)} barra="#1F5EFF">
          <Comentarios f={f} aparece={[2, w(0, "algo") - 2, w(0, "algo") + 10]} />
        </Telefono>
      </div>
      {f >= S ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 900 }}>
          <div style={{ fontFamily: FUENTE, fontWeight: 900, fontSize: 190, color: C.blanco, letterSpacing: -6, transform: `scale(${s}) rotate(-4deg)`, textShadow: `10px 10px 0 ${C.azul}`, opacity: 1 - sale }}>¿SECRETO?</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- 2. Respuesta ---------- */

const LogoInfoAcuerdo: React.FC<{ readonly tam: number; readonly color?: string }> = ({ tam, color = C.blanco }) => (
  <div style={{ display: "flex", alignItems: "center", gap: tam * 0.18 }}>
    <Img src={staticFile("infoacuerdo/icono.png")} style={{ width: tam, height: tam }} />
    <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: tam * 0.62, letterSpacing: -tam * 0.02, color }}>
      Info<span style={{ color: C.azul }}>Acuerdo</span>
    </div>
  </div>
);

const Respuesta: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const logo = p(f, 0, 12, Easing.bezier(0.2, 1.4, 0.4, 1));
  const t1 = p(f, w(0, "Pues") - 2, w(0, "Pues") + 10, golpe);
  const t2 = p(f, w(0, "páginas") - 8, w(0, "páginas") + 6, golpe);
  const fc = w(0, "explicadas") - 4;
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino, alignItems: "center", justifyContent: "center", padding: "0 90px", fontFamily: FUENTE }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(31,94,255,0.35), rgba(31,94,255,0) 70%)", top: 320 }} />
      <div style={{ transform: `scale(${0.6 + logo * 0.4})`, opacity: logo, marginBottom: 70 }}>
        <LogoInfoAcuerdo tam={150} />
      </div>
      <div style={{ fontWeight: 900, fontSize: 92, color: C.blanco, textAlign: "center", lineHeight: 1, letterSpacing: -2, opacity: t1, transform: `translateY(${(1 - t1) * 40}px)` }}>Pues aquí lo tienes.</div>
      <div style={{ fontWeight: 700, fontSize: 46, color: "#C9D6FF", textAlign: "center", lineHeight: 1.22, marginTop: 34, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)` }}>
        Meses de trabajo de <span style={{ color: C.blanco, fontWeight: 900 }}>InfoLinense</span> para acercar el acuerdo a la ciudadanía.
      </div>
      <div style={{ marginTop: 60, display: "flex", gap: 14 }}>
        {["1.019 páginas", "336 artículos", "43 anexos"].map((c, i) => {
          const e = p(f, fc + i * 5, fc + i * 5 + 10, golpe);
          return <div key={c} style={{ fontWeight: 800, fontSize: 32, color: C.blanco, background: C.azul, padding: "10px 20px", opacity: e, transform: `translateY(${(1 - e) * 20}px)` }}>{c}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3. Mapa ---------- */

const Mapa: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T = w(0, "toca") + 4;
  const m = aLienzo(88.2, 208);
  const k = f < T + 2 ? 0 : tramo(f, T + 2, T + 14, 1, 4);
  const cam = camara(f, [0, 14, T - 4, T + 20, d], [
    { x: 540, y: 1300, z: 0.92 },
    { x: 540, y: 1160, z: 1 },
    { x: m.x + 140, y: m.y + 160, z: 1.32 },
    { x: 540, y: 1520, z: 1.22 },
    { x: 540, y: 1540, z: 1.26 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 12, golpe)}>
        <Pantalla src={`mapa/${n3(k)}.png`} />
        <Dedo x={88.2} y={208} en={T} />
      </Telefono>
      <Rotulo lineas={["MAPAS:", "cada rincón,", "qué dice el acuerdo"]} desde={6} tam={64} y={130} />
    </Fondo>
  );
};

/* ---------- 4. Explorador ---------- */

const Explorador: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T = w(0, "sencillo");
  const k = f < T + 2 ? tramo(f, 0, T - 16, 0, 14) : tramo(f, T + 10, d, 15, 24);
  const cam = camara(f, [0, T - 16, T + 6, d], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1100, z: 1.06 },
    { x: 600, y: 1060, z: 1.22 },
    { x: 540, y: 1120, z: 1.2 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 10, golpe)}>
        <Pantalla src={`doc/${n3(k)}.png`} />
        <Dedo x={263.8} y={244.6} en={T} />
      </Telefono>
      <Rotulo lineas={["CADA ARTÍCULO,", "EXPLICADO FÁCIL"]} desde={4} />
    </Fondo>
  );
};

/* ---------- 5. Verificador ---------- */

const Verificador: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T = Math.max(w(0, "verificador") + 2, Math.round(d * 0.5));
  const k = f < T + 2 ? tramo(f, 4, T - 14, 0, 30) : tramo(f, T + 10, T + 32, 31, 43);
  const cam = camara(f, [0, 16, T, T + 34, d], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1260, z: 1.14 },
    { x: 540, y: 1300, z: 1.16 },
    { x: 540, y: 1120, z: 1.12 },
    { x: 540, y: 1080, z: 1.2 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 10, golpe)}>
        <Pantalla src={`verif/${n3(k)}.png`} />
        <Dedo x={70.1} y={486.2} en={T} />
      </Telefono>
      <Rotulo lineas={["VERIFICADOR", "DE BULOS"]} desde={4} />
    </Fondo>
  );
};

/* ---------- 6. GIB IA ---------- */

const Chat: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T = w(0, "GIB") - 2;
  let k: number;
  if (f < 6) k = 0;
  else if (f < T + 2) k = tramo(f, 6, T - 8, 1, 16);
  else if (f < T + 18) k = 17 + (Math.floor((f - T) / 6) % 2);
  else k = tramo(f, T + 22, d - 4, 21, 34);
  const cam = camara(f, [0, 14, T, T + 22, d], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1360, z: 1.1 },
    { x: 540, y: 1380, z: 1.12 },
    { x: 540, y: 1060, z: 1.12 },
    { x: 540, y: 1100, z: 1.12 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 10, golpe)} barra="#000D30">
        <Pantalla src={`chat/${n3(k)}.png`} />
        <Dedo x={354} y={598.4} en={T} />
      </Telefono>
      <Rotulo lineas={["PREGÚNTALE", "LO QUE QUIERAS"]} desde={4} />
    </Fondo>
  );
};

/* ---------- 7. Simulador ---------- */

const Simulador: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const T1 = Math.max(10, w(0, "Marca") + 2);
  const T2 = T1 + 16;
  const k = f < T1 + 2 ? 0 : f < T2 + 2 ? 1 : f < T2 + 8 ? 2 : tramo(f, T2 + 8, d - 4, 3, 17);
  const cam = camara(f, [0, 10, T2 + 6, d], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1420, z: 1.12 },
    { x: 540, y: 1420, z: 1.12 },
    { x: 540, y: 1120, z: 1.04 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 8, golpe)}>
        <Pantalla src={`simu/${n3(k)}.png`} />
        <Dedo x={103.5} y={641.4} en={T1} />
        <Dedo x={286.5} y={641.4} en={T2} desde={{ x: 170, y: 760 }} />
      </Telefono>
      <Rotulo lineas={["¿Y A MÍ", "CÓMO ME AFECTA?"]} desde={4} />
    </Fondo>
  );
};

/* ---------- 8. Comparador ---------- */

const Comparador: React.FC<Props> = ({ d }) => {
  const f = useCurrentFrame();
  // en la web el deslizador va de «Con el acuerdo» (0) a «Antes» (100): lo arrastramos de Antes a Con el acuerdo
  const v = interpolate(f, [8, d - 18], [20, 0], { ...clamp, easing: suave });
  const x = 78.4 + (216.25 * v) / 20;
  const y = 568.4;
  const cam = { x: 540, y: interpolate(f, [0, d], [1330, 1290], clamp), z: 1.3 };
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 8, golpe)}>
        <Pantalla src={`comp/${n3(v)}.png`} />
        {f >= 4 && f <= d - 10 ? <DedoSvg x={x} y={y} opacidad={p(f, 4, 8) * (1 - p(f, d - 16, d - 10))} /> : null}
      </Telefono>
      <Rotulo lineas={["ANTES Y DESPUÉS.", "¿Y SIN ACUERDO?"]} desde={2} y={150} tam={70} />
    </Fondo>
  );
};

/* ---------- 9. Cierre ---------- */

const Cierre: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const logo = p(f, 0, 12, Easing.bezier(0.2, 1.4, 0.4, 1));
  const linea = p(f, 8, 26);
  const url = p(f, 10, 22, golpe);
  const sub = p(f, w(1) - 4, w(1) + 8, golpe);
  return (
    <AbsoluteFill style={{ backgroundColor: C.blanco, alignItems: "center", justifyContent: "center", fontFamily: FUENTE }}>
      <div style={{ transform: `scale(${0.7 + logo * 0.3})`, opacity: logo }}>
        <LogoInfoAcuerdo tam={170} color={C.marino} />
      </div>
      <div style={{ width: 760 * linea, height: 12, background: C.azul, marginTop: 50, borderRadius: 6 }} />
      <div style={{ fontWeight: 900, fontSize: 76, color: C.marino, letterSpacing: -2, marginTop: 56, opacity: url, transform: `translateY(${(1 - url) * 30}px)` }}>
        infolinense.com<span style={{ color: C.azul }}>/gibraltar</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 48, color: C.azul, marginTop: 26, opacity: sub }}>Infórmate antes de opinar.</div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje ---------- */

const PIEZAS: { readonly id: EscenaId; readonly C: React.FC<Props> }[] = [
  { id: "gancho", C: Gancho },
  { id: "respuesta", C: Respuesta },
  { id: "mapa", C: Mapa },
  { id: "explorador", C: Explorador },
  { id: "verificador", C: Verificador },
  { id: "chat", C: Chat },
  { id: "simulador", C: Simulador },
  { id: "comparador", C: Comparador },
  { id: "cierre", C: Cierre },
];

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol: number; readonly dur?: number }> = ({ src, en, vol, dur = 40 }) => (
  <Sequence from={Math.max(0, en)} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`infoacuerdo/${src}.mp3`)} volume={vol} />
  </Sequence>
);

const segundo = (id: EscenaId, frase: number, palabra?: string) => aFrames(tiempos.segundoDe({ escena: id, frase, palabra }));

export const InfoAcuerdoReel: React.FC = () => {
  const f = useCurrentFrame();
  const cortes = PIEZAS.slice(1).map((pz) => ini(pz.id));
  const barrido = cortes.map((c) => interpolate(f, [c - 5, c, c + 6], [0, 1, 2], clamp)).find((v) => v > 0 && v < 2) ?? 0;
  const finVoz = fin("cierre");
  // toques del dedo (fotogramas absolutos), para el clic
  const toques = [
    segundo("mapa", 0, "toca") + 4,
    segundo("explorador", 0, "sencillo"),
    Math.max(segundo("verificador", 0, "verificador") + 2, ini("verificador") + Math.round((ini("chat") - ini("verificador")) * 0.5)),
    segundo("chat", 0, "GIB") - 2,
    Math.max(ini("simulador") + 10, segundo("simulador", 0, "Marca") + 2),
    Math.max(ini("simulador") + 10, segundo("simulador", 0, "Marca") + 2) + 16,
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {PIEZAS.map(({ id, C: Pieza }, i) => {
        const desde = ini(id);
        const hasta = i === PIEZAS.length - 1 ? DURACION_INFOACUERDO : ini(PIEZAS[i + 1].id);
        const w = (frase: number, palabra?: string, mas = 0) => aFrames(tiempos.segundoDe({ escena: id, frase, palabra, mas })) - desde;
        return (
          <Sequence key={id} name={id} from={desde} durationInFrames={hasta - desde} premountFor={30}>
            <Pieza d={hasta - desde} w={w} />
          </Sequence>
        );
      })}
      {barrido > 0 ? <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: barrido <= 1 ? `inset(0 ${(1 - barrido) * 100}% 0 0)` : `inset(0 0 0 ${(barrido - 1) * 100}%)` }} /> : null}

      <Audio name="Locución" src={staticFile("infoacuerdo/locucion.mp3")} />
      <Audio name="Música" src={staticFile("infoacuerdo/musica.mp3")} volume={(fr) => interpolate(fr, [0, 6, finVoz - 50, finVoz - 20, DURACION_INFOACUERDO - 12, DURACION_INFOACUERDO], [0, 0.2, 0.2, 0.42, 0.42, 0], clamp)} />
      {[segundo("gancho", 1) - 1, ...cortes].map((en) => (
        <Sfx key={`g${en}`} src="golpe" en={en} vol={0.6} />
      ))}
      {cortes.map((c) => (
        <Sfx key={`w${c}`} src="whoosh" en={c - 6} vol={0.2} dur={14} />
      ))}
      {toques.map((en) => (
        <Sfx key={`t${en}`} src="clic" en={en - 1} vol={0.45} dur={6} />
      ))}
    </AbsoluteFill>
  );
};

/** Portada vertical (texto principal en la franja central 3:4). */
export const MiniaturaInfoAcuerdo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.marino, fontFamily: FUENTE }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)", backgroundSize: "34px 34px" }} />
    <AbsoluteFill style={{ transform: "translate(170px, 330px) rotate(8deg) scale(0.9)", transformOrigin: "540px 1160px" }}>
      <Telefono>
        <Pantalla src="verif/043.png" />
      </Telefono>
    </AbsoluteFill>
    <AbsoluteFill style={{ padding: "330px 80px 0" }}>
      <div style={{ fontWeight: 900, fontSize: 150, color: C.blanco, letterSpacing: -5, lineHeight: 0.95, textShadow: `8px 8px 0 ${C.azul}`, transform: "rotate(-3deg)" }}>¿SECRETO?</div>
      <div style={{ fontWeight: 900, fontSize: 86, color: C.marino, background: C.blanco, alignSelf: "flex-start", padding: "8px 24px", marginTop: 40, letterSpacing: -2 }}>AQUÍ TIENES</div>
      <div style={{ fontWeight: 900, fontSize: 86, color: C.blanco, background: C.azul, alignSelf: "flex-start", padding: "8px 24px", marginTop: 12, letterSpacing: -2 }}>EL ACUERDO</div>
      <div style={{ marginTop: 40 }}>
        <LogoInfoAcuerdo tam={90} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
