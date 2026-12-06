/**
 * Reel «InfoAcuerdo»: 35 s, 1080 × 1920, 30 fps.
 * Pantallas reales de infolinense.com/gibraltar capturadas en un móvil (390 × 844 CSS, ×2)
 * dentro de un teléfono, con movimientos de cámara limpios. Sin locución: música electrónica
 * suave y un golpe de bajo en cada cambio de escena.
 */
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";

export const C = { azul: "#1F5EFF", marino: "#061E5C", blanco: "#FFFFFF", tinta: "#0B1F5C", gris: "#8C93A8" } as const;
const FUENTE = "Schibsted Grotesk";
for (const w of ["500", "700", "800", "900"]) loadFont({ family: FUENTE, url: staticFile(`infoacuerdo/fonts/schibsted-grotesk-latin-${w}-normal.woff2`), weight: w });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.25, 0.1, 0.1, 1);
const golpe = Easing.bezier(0.7, 0, 0.2, 1);
const p = (f: number, a: number, b: number, e = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const cap = (r: string) => staticFile(`infoacuerdo/cap/${r}`);
const n3 = (k: number) => String(Math.max(0, Math.round(k))).padStart(3, "0");

/** Cortes (en fotogramas). */
export const ESCENAS = { gancho: 0, respuesta: 150, mapa: 270, explorador: 420, verificador: 540, chat: 690, simulador: 840, comparador: 930, cierre: 990, fin: 1050 } as const;
export const DURACION_INFOACUERDO = ESCENAS.fin;

/* ---------- Teléfono ---------- */

/** La pantalla del móvil: 390 CSS px → 640 px en el lienzo. */
const PANT = { x: 220, y: 470, w: 640, h: 1385 } as const;
const K = PANT.w / 390;
/** Pasa coordenadas CSS de la captura a coordenadas del lienzo. */
const BARRA = 72;
const aLienzo = (x: number, y: number) => ({ x: PANT.x + x * K, y: PANT.y + BARRA + y * K });

type Camara = { readonly x: number; readonly y: number; readonly z: number };
const CAM0: Camara = { x: 540, y: 1160, z: 1 };
const camara = (f: number, claves: number[], tomas: Camara[]) => ({
  x: interpolate(f, claves, tomas.map((t) => t.x), { ...clamp, easing: suave }),
  y: interpolate(f, claves, tomas.map((t) => t.y), { ...clamp, easing: suave }),
  z: interpolate(f, claves, tomas.map((t) => t.z), { ...clamp, easing: suave }),
});

const Telefono: React.FC<{ readonly children: React.ReactNode; readonly cam?: Camara; readonly temblor?: number; readonly entra?: number; readonly barra?: string }> = ({ children, cam = CAM0, temblor = 0, entra = 1, barra = C.blanco }) => {
  const f = useCurrentFrame();
  const tx = temblor * (random(`tx${f}`) - 0.5) * 18;
  const ty = temblor * (random(`ty${f}`) - 0.5) * 18;
  const dy = (1 - entra) * 900;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty + dy}px) translate(540px, 1160px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: "0 0" }}>
      {/* sombra y cuerpo */}
      <div style={{ position: "absolute", left: PANT.x - 22, top: PANT.y - 22, width: PANT.w + 44, height: PANT.h + 44, borderRadius: 92, background: "#0A0D18", boxShadow: "0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 3px #2A3046" }} />
      <div style={{ position: "absolute", left: PANT.x, top: PANT.y, width: PANT.w, height: PANT.h, borderRadius: 72, overflow: "hidden", background: C.blanco }}>
        <div style={{ position: "absolute", left: 0, top: BARRA, width: PANT.w, height: PANT.h - BARRA, overflow: "hidden" }}>{children}</div>
        {/* barra de estado */}
        <div style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: BARRA, background: barra, color: barra === C.blanco ? "#000" : "#FFF", fontFamily: FUENTE, fontWeight: 700, fontSize: 26 }}>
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
        {/* isla dinámica */}
        <div style={{ position: "absolute", left: PANT.w / 2 - 70, top: 14, width: 140, height: 40, borderRadius: 20, background: "#000" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Una captura a pantalla completa del móvil (780 × 1688). */
const Pantalla: React.FC<{ readonly src: string; readonly opacidad?: number }> = ({ src, opacidad = 1 }) => <Img src={cap(src)} style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: PANT.h, opacity: opacidad }} />;

/** Página completa con desplazamiento (scroll en px CSS) y cabecera fija real. */
const Pagina: React.FC<{ readonly src: string; readonly scroll: number; readonly opacidad?: number }> = ({ src, scroll, opacidad = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: opacidad }}>
    <Img src={cap(src)} style={{ position: "absolute", left: 0, top: -scroll * K, width: PANT.w }} />
    {scroll > 50 ? (
      <div style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: 58 * K, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" }}>
        <Img src={cap("verif2/000.png")} style={{ width: PANT.w }} />
      </div>
    ) : null}
  </div>
);

/** Dedo que pulsa en un punto de la pantalla (coordenadas CSS de la captura). */
const Dedo: React.FC<{ readonly x: number; readonly y: number; readonly en: number; readonly desde?: { x: number; y: number } }> = ({ x, y, en, desde }) => {
  const f = useCurrentFrame();
  const llega = p(f, en - 14, en - 2);
  const sale = p(f, en + 10, en + 22);
  if (f < en - 14 || f > en + 24) return null;
  const o = desde ?? { x: x + 70, y: y + 260 };
  const cx = interpolate(llega, [0, 1], [o.x, x]) + sale * 60;
  const cy = interpolate(llega, [0, 1], [o.y, y]) + sale * 220;
  const pulsa = f >= en - 2 && f <= en + 4 ? 0.9 : 1;
  const onda = p(f, en - 1, en + 14);
  return (
    <>
      {f >= en - 1 ? <div style={{ position: "absolute", left: x * K - 40 * onda - 10, top: y * K - 40 * onda - 10, width: 20 + 80 * onda, height: 20 + 80 * onda, borderRadius: "50%", border: `5px solid ${C.azul}`, opacity: 1 - onda }} /> : null}
      <svg width={160} height={420} viewBox="0 0 160 420" style={{ position: "absolute", left: cx * K - 52, top: cy * K - 26, transform: `scale(${pulsa}) rotate(-12deg)`, transformOrigin: "52px 26px", opacity: Math.min(llega * 2, 1 - sale), filter: "drop-shadow(0 18px 24px rgba(6,30,92,0.35))" }}>
        <path d="M 22 40 C 22 10 82 10 82 40 L 86 230 C 120 240 150 270 150 320 L 150 420 L 10 420 L 12 300 C 12 270 18 250 22 230 Z" fill="#F2C9A8" stroke="#C99877" strokeWidth={4} />
        <path d="M 34 34 C 34 18 70 18 70 34 L 70 62 C 60 70 44 70 34 62 Z" fill="#FBE3D2" stroke="#C99877" strokeWidth={3} />
      </svg>
    </>
  );
};

/* ---------- Rótulos ---------- */

const Rotulo: React.FC<{ readonly lineas: readonly string[]; readonly desde: number; readonly y?: number; readonly tam?: number; readonly hasta?: number; readonly fondo?: string }> = ({ lineas, desde, y = 240, tam = 70, hasta = Infinity, fondo = C.azul }) => {
  const f = useCurrentFrame();
  const sal = hasta === Infinity ? 0 : p(f, hasta - 8, hasta);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, opacity: 1 - sal }}>
      {lineas.map((l, i) => {
        const e = p(f, desde + i * 4, desde + i * 4 + 12, golpe);
        return (
          <div key={i} style={{ overflow: "hidden", marginBottom: 10, clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` }}>
            <div style={{ fontFamily: FUENTE, fontWeight: 900, fontSize: tam, lineHeight: 1.02, letterSpacing: -1.5, color: C.blanco, background: fondo, padding: "10px 26px 14px", textTransform: "uppercase", transform: `translateY(${(1 - e) * 30}px)` }}>{l}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- 1. Gancho: comentarios ---------- */

const COMENTARIOS = [
  { u: "jose.campogib", c: "#E8A33B", t: "Este acuerdo es secreto por algo 🤨", likes: 23, hace: "2 h" },
  { u: "mari_linense", c: "#3BA37A", t: "Yo no lo he visto, a saber qué ocultan", likes: 41, hace: "1 h" },
  { u: "antonio.r.81", c: "#C0476A", t: "Nadie nos explica nada", likes: 57, hace: "34 min" },
];

const Comentarios: React.FC<{ readonly f: number }> = ({ f }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FUENTE }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 560, background: "linear-gradient(160deg, #1F5EFF, #061E5C)", opacity: 0.92 }} />
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, bottom: 0, background: C.blanco, borderRadius: "34px 34px 0 0", boxShadow: "0 -10px 30px rgba(0,0,0,0.2)" }}>
      <div style={{ width: 70, height: 8, borderRadius: 4, background: "#D7DAE3", margin: "16px auto 0" }} />
      <div style={{ textAlign: "center", fontWeight: 800, fontSize: 30, color: "#111", marginTop: 18 }}>Comentarios</div>
      <div style={{ height: 1, background: "#EEE", marginTop: 20 }} />
      {COMENTARIOS.map((c, i) => {
        const e = p(f, 12 + i * 26, 24 + i * 26, golpe);
        const corazon = f > 30 + i * 26 ? 1 : 0;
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
              <svg width={34} height={34} viewBox="0 0 24 24" style={{ transform: `scale(${1 + corazon * 0.15 * Math.max(0, 1 - (f - 30 - i * 26) / 8)})` }}>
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

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camara(f, [0, 88, 96, 150], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1200, z: 1.04 },
    { x: 470, y: 1180, z: 1.55 },
    { x: 470, y: 1190, z: 1.6 },
  ]);
  const temblor = interpolate(f, [94, 97, 110], [0, 1, 0], clamp);
  const sale = p(f, 138, 150, golpe);
  const s = p(f, 95, 104, Easing.bezier(0.2, 1.6, 0.4, 1));
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-sale * 1200}px)` }}>
        <Telefono cam={cam} temblor={temblor} entra={p(f, 0, 12, golpe)}>
          <Comentarios f={f} />
        </Telefono>
      </div>
      {f >= 95 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 900 }}>
          <div style={{ fontFamily: FUENTE, fontWeight: 900, fontSize: 190, color: C.blanco, letterSpacing: -6, transform: `scale(${s}) rotate(-4deg)`, textShadow: `10px 10px 0 ${C.azul}`, opacity: 1 - sale }}>¿SECRETO?</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- 2. Respuesta: logo y cifras ---------- */

const LogoInfoAcuerdo: React.FC<{ readonly tam: number; readonly color?: string }> = ({ tam, color = C.blanco }) => (
  <div style={{ display: "flex", alignItems: "center", gap: tam * 0.18 }}>
    <Img src={staticFile("infoacuerdo/icono.png")} style={{ width: tam, height: tam }} />
    <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: tam * 0.62, letterSpacing: -tam * 0.02, color }}>
      Info<span style={{ color: C.azul }}>Acuerdo</span>
    </div>
  </div>
);

const Respuesta: React.FC = () => {
  const f = useCurrentFrame();
  const logo = p(f, 2, 16, Easing.bezier(0.2, 1.4, 0.4, 1));
  const t1 = p(f, 18, 30, golpe);
  const t2 = p(f, 32, 46, golpe);
  const cifras = p(f, 52, 64, golpe);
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
      <div style={{ marginTop: 60, display: "flex", gap: 14, opacity: cifras, transform: `translateY(${(1 - cifras) * 20}px)` }}>
        {["1.019 páginas", "336 artículos", "43 anexos"].map((c, i) => (
          <div key={c} style={{ fontWeight: 800, fontSize: 32, color: C.blanco, background: C.azul, padding: "10px 20px", opacity: p(f, 52 + i * 5, 60 + i * 5) }}>{c}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3–8. Las herramientas en el móvil ---------- */

const Fondo: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: C.marino }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)", backgroundSize: "34px 34px" }} />
    <div style={{ position: "absolute", width: 1200, height: 1200, left: -60, top: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(31,94,255,0.45), rgba(31,94,255,0) 65%)" }} />
    {children}
  </AbsoluteFill>
);

const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const T = 52; // toque en el camión del relleno
  const m = aLienzo(88.5, 129.5);
  const cam = camara(f, [0, 16, T - 4, T + 18, 150], [
    { x: 540, y: 1300, z: 0.9 },
    { x: 540, y: 1160, z: 1 },
    { x: m.x + 120, y: m.y + 220, z: 1.35 },
    { x: 540, y: 1480, z: 1.25 },
    { x: 540, y: 1500, z: 1.28 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 14, golpe)}>
        <Pantalla src="mapa/000.png" />
        <Pantalla src="mapa/001.png" opacidad={p(f, T + 2, T + 8)} />
        <Dedo x={88.5} y={129.5} en={T} />
      </Telefono>
      <Rotulo lineas={["MAPAS:", "cada rincón,", "qué dice el acuerdo"]} desde={8} tam={64} y={130} />
    </Fondo>
  );
};

const Explorador: React.FC = () => {
  const f = useCurrentFrame();
  const T = 58;
  const scroll = interpolate(f, [0, 40, T + 10, 120], [760, 1000, 1000, 1060], { ...clamp, easing: suave });
  const boton = { x: 263.8, y: 1132.4 - scroll };
  const cam = camara(f, [0, 30, T + 8, 120], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1160, z: 1.0 },
    { x: 560, y: 1150, z: 1.18 },
    { x: 540, y: 1180, z: 1.22 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 12, golpe)}>
        <Pagina src="doc-juridico-full.png" scroll={scroll} />
        <Pagina src="doc-sencillo-full.png" scroll={scroll} opacidad={p(f, T + 2, T + 12)} />
        <Dedo x={boton.x} y={boton.y} en={T} />
      </Telefono>
      <Rotulo lineas={["CADA ARTÍCULO,", "EXPLICADO FÁCIL"]} desde={6} y={200} />
    </Fondo>
  );
};

const Verificador: React.FC = () => {
  const f = useCurrentFrame();
  const ESCRITOS = 31;
  const T = 74; // toque en «Verificar»
  const k = f < T ? Math.min(ESCRITOS - 1, Math.floor(interpolate(f, [8, 66], [0, ESCRITOS - 1], clamp))) : Math.min(41, ESCRITOS + Math.floor(interpolate(f, [T + 14, T + 34], [0, 10], clamp)));
  const cam = camara(f, [0, 20, T, T + 34, 150], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1030, z: 1.15 },
    { x: 540, y: 1060, z: 1.15 },
    { x: 540, y: 1000, z: 1.2 },
    { x: 520, y: 960, z: 1.3 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 12, golpe)}>
        <Pantalla src={`verif2/${n3(k)}.png`} />
        <Dedo x={70} y={341} en={T} />
      </Telefono>
      <Rotulo lineas={["VERIFICADOR", "DE BULOS"]} desde={6} y={200} tam={76} />
    </Fondo>
  );
};

const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const T = 56; // enviar
  let k: number;
  if (f < 8) k = 0;
  else if (f < T) k = 1 + Math.floor(interpolate(f, [8, T - 6], [0, 15], clamp));
  else if (f < T + 22) k = 17 + (Math.floor((f - T) / 6) % 2);
  else k = 21 + Math.floor(interpolate(f, [T + 30, 146], [0, 14], clamp));
  const cam = camara(f, [0, 18, T, T + 26, 150], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1320, z: 1.12 },
    { x: 540, y: 1330, z: 1.12 },
    { x: 540, y: 980, z: 1.14 },
    { x: 540, y: 1060, z: 1.12 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 12, golpe)} barra="#0B1F5C">
        <Pantalla src={`chat2/${n3(k)}.png`} />
        <Dedo x={354} y={586} en={T} />
      </Telefono>
      <Rotulo lineas={["PREGÚNTALE", "LO QUE QUIERAS"]} desde={6} y={200} tam={76} />
    </Fondo>
  );
};

const Simulador: React.FC = () => {
  const f = useCurrentFrame();
  const T1 = 16;
  const T2 = 36;
  const scroll = interpolate(f, [T2 + 12, 84], [0, 1180], { ...clamp, easing: suave });
  const cam = camara(f, [0, 10, T2 + 8, 90], [
    { x: 540, y: 1160, z: 1.0 },
    { x: 540, y: 1200, z: 1.08 },
    { x: 540, y: 1200, z: 1.08 },
    { x: 540, y: 1100, z: 1.04 },
  ]);
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 8, golpe)}>
        {f < T1 + 2 ? <Pantalla src="simu/000.png" /> : f < T2 + 2 ? <Pantalla src="simu/001.png" /> : <Pagina src="simu-full.png" scroll={scroll} />}
        <Dedo x={105} y={214} en={T1} />
        <Dedo x={285} y={464} en={T2} desde={{ x: 160, y: 520 }} />
      </Telefono>
      <Rotulo lineas={["¿Y A MÍ", "CÓMO ME AFECTA?"]} desde={4} y={200} tam={76} />
    </Fondo>
  );
};

const Comparador: React.FC = () => {
  const f = useCurrentFrame();
  // en la web, el deslizador va de «Con el acuerdo» (0) a «Antes» (100): lo arrastramos de Antes a Con el acuerdo
  const v = interpolate(f, [8, 46], [20, 0], { ...clamp, easing: suave });
  const x = 78.4 + (216.25 * v) / 20;
  const y = 415.6;
  const agarre = f >= 6 && f <= 50;
  const cam = { x: 540, y: interpolate(f, [0, 60], [1050, 1000], clamp), z: 1.32 };
  return (
    <Fondo>
      <Telefono cam={cam} entra={p(f, 0, 8, golpe)}>
        <Pantalla src={`comp2/${n3(v)}.png`} />
        {agarre ? (
          <svg width={160} height={420} viewBox="0 0 160 420" style={{ position: "absolute", left: x * K - 52, top: y * K - 26, transform: "rotate(-12deg)", transformOrigin: "52px 26px", filter: "drop-shadow(0 18px 24px rgba(6,30,92,0.35))", opacity: p(f, 6, 10) * (1 - p(f, 46, 50)) }}>
            <path d="M 22 40 C 22 10 82 10 82 40 L 86 230 C 120 240 150 270 150 320 L 150 420 L 10 420 L 12 300 C 12 270 18 250 22 230 Z" fill="#F2C9A8" stroke="#C99877" strokeWidth={4} />
            <path d="M 34 34 C 34 18 70 18 70 34 L 70 62 C 60 70 44 70 34 62 Z" fill="#FBE3D2" stroke="#C99877" strokeWidth={3} />
          </svg>
        ) : null}
      </Telefono>
      <Rotulo lineas={["ANTES Y DESPUÉS.", "¿Y SIN ACUERDO?"]} desde={2} y={150} tam={70} />
    </Fondo>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const logo = p(f, 0, 12, Easing.bezier(0.2, 1.4, 0.4, 1));
  const linea = p(f, 8, 26);
  const url = p(f, 14, 26, golpe);
  const sub = p(f, 24, 36, golpe);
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

const PIEZAS: { readonly desde: number; readonly hasta: number; readonly C: React.FC }[] = [
  { desde: ESCENAS.gancho, hasta: ESCENAS.respuesta, C: Gancho },
  { desde: ESCENAS.respuesta, hasta: ESCENAS.mapa, C: Respuesta },
  { desde: ESCENAS.mapa, hasta: ESCENAS.explorador, C: Mapa },
  { desde: ESCENAS.explorador, hasta: ESCENAS.verificador, C: Explorador },
  { desde: ESCENAS.verificador, hasta: ESCENAS.chat, C: Verificador },
  { desde: ESCENAS.chat, hasta: ESCENAS.simulador, C: Chat },
  { desde: ESCENAS.simulador, hasta: ESCENAS.comparador, C: Simulador },
  { desde: ESCENAS.comparador, hasta: ESCENAS.cierre, C: Comparador },
  { desde: ESCENAS.cierre, hasta: ESCENAS.fin, C: Cierre },
];

const Sfx: React.FC<{ readonly src: string; readonly en: number; readonly vol: number; readonly dur?: number }> = ({ src, en, vol, dur = 40 }) => (
  <Sequence from={en} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`infoacuerdo/${src}.mp3`)} volume={vol} />
  </Sequence>
);

/** Toques del dedo (fotograma absoluto). */
const TOQUES = [ESCENAS.mapa + 52, ESCENAS.explorador + 58, ESCENAS.verificador + 74, ESCENAS.chat + 56, ESCENAS.simulador + 16, ESCENAS.simulador + 36, ESCENAS.comparador + 8];

export const InfoAcuerdoReel: React.FC = () => {
  const f = useCurrentFrame();
  // transición: barrido azul eléctrico entre escenas
  const barrido = PIEZAS.slice(1).map((pz) => interpolate(f, [pz.desde - 5, pz.desde, pz.desde + 6], [0, 1, 2], clamp)).find((v) => v > 0 && v < 2) ?? 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      {PIEZAS.map(({ desde, hasta, C: Pieza }) => (
        <Sequence key={desde} from={desde} durationInFrames={hasta - desde} premountFor={30}>
          <Pieza />
        </Sequence>
      ))}
      {barrido > 0 ? <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: barrido <= 1 ? `inset(0 ${(1 - barrido) * 100}% 0 0)` : `inset(0 0 0 ${(barrido - 1) * 100}%)` }} /> : null}

      <Audio src={staticFile("infoacuerdo/musica.mp3")} volume={(fr) => interpolate(fr, [0, 6, ESCENAS.fin - 30, ESCENAS.fin], [0, 0.55, 0.55, 0], clamp)} />
      {[95, ...PIEZAS.slice(1).map((pz) => pz.desde)].map((en) => (
        <Sfx key={`g${en}`} src="golpe" en={en} vol={en === 95 ? 0.9 : 0.75} />
      ))}
      {PIEZAS.slice(1).map((pz) => (
        <Sfx key={`w${pz.desde}`} src="whoosh" en={pz.desde - 6} vol={0.25} dur={14} />
      ))}
      {TOQUES.map((en) => (
        <Sfx key={`t${en}`} src="clic" en={en - 1} vol={0.5} dur={6} />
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
        <Pantalla src="verif2/041.png" />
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
