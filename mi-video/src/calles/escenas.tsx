/**
 * Las seis escenas de «Las calles de La Línea: ya hay un proyecto».
 * Todas las ilustraciones son recreaciones (rotuladas como tales); no hay fotos reales de las calles.
 */
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame } from "remotion";
import { Penon } from "../robar/Decorado";
import { MARCA } from "../marca/marca";
import { C, Caja, Coche, clamp, F, golpe, iso, lerp, p, poli, salto, suave, Tic } from "../badenes/piezas";

export type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

/* =========================================================
 * Comunes
 * ======================================================= */

const Lienzo: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="rej" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="2" />
          </pattern>
          <radialGradient id="luz" cx="0.5" cy="0.42" r="0.62">
            <stop offset="0" stopColor={C.azul} stopOpacity="0.6" />
            <stop offset="1" stopColor={C.azul} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#luz)" />
        <rect width={1080} height={1920} fill="url(#rej)" transform={`translate(0 ${(f * 0.4) % 60})`} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** Titular en Poppins; `*texto*` en lima. Entra palabra a palabra. */
const Titular: React.FC<{ readonly texto: string; readonly desde: number; readonly y: number; readonly tam?: number; readonly hasta?: number }> = ({ texto, desde, y, tam = 78, hasta = Infinity }) => {
  const f = useCurrentFrame();
  const sal = hasta === Infinity ? 0 : p(f, hasta - 8, hasta);
  let on = false;
  const pals = texto.split(" ").map((t) => {
    if (t.startsWith("*")) on = true;
    const r = { t: t.replace(/\*/g, ""), r: on };
    if (t.endsWith("*")) on = false;
    return r;
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 80, paddingRight: 80, opacity: 1 - sal }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: tam, lineHeight: 1.06, textAlign: "center", letterSpacing: -1.5, color: C.blanco }}>
        {pals.map((q, i) => {
          const e = p(f, desde + i * 2.5, desde + i * 2.5 + 10, salto);
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: Math.min(1, e * 1.5), transform: `translateY(${(1 - e) * 40}px)`, color: q.r ? C.lima : C.blanco }}>
              {q.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta de sección (caja azul) en HTML. */
const Seccion: React.FC<{ readonly texto: string }> = ({ texto }) => {
  const f = useCurrentFrame();
  const e = p(f, 0, 10, golpe);
  return (
    <div style={{ position: "absolute", left: 80, top: 206, background: C.azul, color: C.blanco, fontFamily: F.rotulo, fontWeight: 800, fontSize: 28, letterSpacing: 4, padding: "8px 20px", clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` }}>
      {texto}
    </div>
  );
};

/** Aviso de que la imagen es una recreación, no una foto real. */
const Recreacion: React.FC<{ readonly oscuro?: boolean }> = ({ oscuro = false }) => (
  <div style={{ position: "absolute", right: 80, top: 212, fontFamily: F.rotulo, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: oscuro ? C.marino : C.blanco, border: `2px solid ${oscuro ? C.marino : "rgba(255,255,255,0.7)"}`, padding: "6px 12px", borderRadius: 6, background: oscuro ? "rgba(255,255,255,0.6)" : "rgba(6,30,92,0.45)" }}>
    RECREACIÓN
  </div>
);

/** Contorno irregular (bache, charco) alrededor de (cx, cy). */
const mancha = (cx: number, cy: number, rx: number, ry: number, semilla: string, n = 26, amp = 0.28): [number, number][] =>
  Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + amp * (random(`${semilla}-${i}`) - 0.5) * 2 + 0.12 * Math.sin(a * 3 + random(semilla) * 6);
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
  });

/** Grieta: paseo aleatorio. */
const grieta = (x: number, y: number, pasos: number, semilla: string, dir = 0): string => {
  let a = dir;
  let px = x;
  let py = y;
  let d = `M ${x} ${y}`;
  for (let i = 0; i < pasos; i++) {
    a += (random(`${semilla}-a${i}`) - 0.5) * 1.1;
    const l = 18 + random(`${semilla}-l${i}`) * 26;
    px += Math.cos(a) * l;
    py += Math.sin(a) * l;
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
};

/** Asfalto deteriorado visto desde arriba (recreación): grano, parches, grietas, línea gastada y baches con agua. */
const Asfalto: React.FC<{ readonly ancho: number; readonly alto: number; readonly semilla: string; readonly baches: readonly [number, number, number][]; readonly linea?: number }> = ({ ancho, alto, semilla, baches, linea }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id={`charco-${semilla}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5C7FD6" />
          <stop offset="0.55" stopColor="#1B2C5E" />
          <stop offset="1" stopColor="#0C1430" />
        </linearGradient>
      </defs>
      <rect width={ancho} height={alto} fill="#353945" />
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={`pa${i}`} x={random(`${semilla}px${i}`) * ancho * 0.8} y={random(`${semilla}py${i}`) * alto * 0.85} width={120 + random(`${semilla}pw${i}`) * 220} height={90 + random(`${semilla}ph${i}`) * 160} fill={i % 2 ? "#2C303A" : "#3E4350"} opacity={0.9} />
      ))}
      {Array.from({ length: Math.round((ancho * alto) / 1800) }).map((_, i) => (
        <circle key={`g${i}`} cx={random(`${semilla}gx${i}`) * ancho} cy={random(`${semilla}gy${i}`) * alto} r={1 + random(`${semilla}gr${i}`) * 2.6} fill={random(`${semilla}gc${i}`) > 0.5 ? "#FFFFFF" : "#000000"} opacity={0.05 + random(`${semilla}go${i}`) * 0.1} />
      ))}
      {linea !== undefined
        ? Array.from({ length: 6 }).map((_, i) => (
            <rect key={`l${i}`} x={linea - 9} y={i * (alto / 5.5) - 20} width={18} height={alto / 9} fill="#E9E6DA" opacity={0.25 + random(`${semilla}lo${i}`) * 0.4} />
          ))
        : null}
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={`c${i}`} d={grieta(random(`${semilla}cx${i}`) * ancho, random(`${semilla}cy${i}`) * alto, 9, `${semilla}c${i}`, random(`${semilla}cd${i}`) * 6)} stroke="#121419" strokeWidth={3 + random(`${semilla}cw${i}`) * 3} fill="none" strokeLinejoin="round" opacity={0.85} />
      ))}
      {baches.map(([x, y, r], i) => {
        const s = `${semilla}b${i}`;
        return (
          <g key={s}>
            <path d={poli(mancha(x, y, r * 1.18, r * 0.92, `${s}o`))} fill="#4B505C" />
            <path d={poli(mancha(x, y, r, r * 0.76, `${s}i`, 26, 0.3))} fill="#15171C" />
            <path d={poli(mancha(x + r * 0.08, y + r * 0.05, r * 0.72, r * 0.5, `${s}w`, 22, 0.25))} fill={`url(#charco-${semilla})`} />
            <ellipse cx={x - r * 0.15 + Math.sin(f / 14 + i) * 4} cy={y - r * 0.08} rx={r * 0.32} ry={r * 0.07} fill="#FFFFFF" opacity={0.22} />
            {Array.from({ length: 6 }).map((_, k) => (
              <circle key={k} cx={x + (random(`${s}sx${k}`) - 0.5) * r * 2.2} cy={y + (random(`${s}sy${k}`) - 0.5) * r * 1.7} r={3 + random(`${s}sr${k}`) * 5} fill="#1E2128" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/* =========================================================
 * 1. ¿Y LAS CALLES?
 * ======================================================= */

const COMENTARIOS = ["¿Cuándo van a arreglar las calles?", "¿Y los baches?", "Hace falta asfaltar."];

const Comentario: React.FC<{ readonly texto: string; readonly e: number; readonly i: number }> = ({ texto, e, i }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.96)", borderRadius: 26, padding: "18px 26px 18px 18px", alignSelf: i % 2 ? "flex-end" : "flex-start", opacity: Math.min(1, e * 2), transform: `translateX(${(1 - e) * (i % 2 ? 80 : -80)}px) scale(${0.9 + 0.1 * e})`, boxShadow: "0 16px 40px rgba(0,0,0,0.35)" }}>
    <svg width={64} height={64} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={[C.azul, "#8FA3D9", C.marino][i]} />
      <circle cx={32} cy={25} r={11} fill={C.blanco} />
      <path d="M 12 54 C 16 40 48 40 52 54 Z" fill={C.blanco} />
    </svg>
    <div>
      <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 22, color: "#6B7590" }}>Comentario vecinal</div>
      <div style={{ fontFamily: F.texto, fontWeight: 800, fontSize: 40, color: C.tinta }}>{texto}</div>
    </div>
  </div>
);

export const Calles: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fProy = w(1, "cuenta");
  const fuera = p(f, fProy - 16, fProy - 4);
  const tit = p(f, fProy - 6, fProy + 8, salto);
  const zoom = interpolate(f, [0, d], [1.18, 1.02], { ...clamp, easing: suave });
  const fotos = [p(f, 10, 24, salto), p(f, 34, 48, salto)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#22252E" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${interpolate(f, [0, d], [-20, 20])}px, 0px)` }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Asfalto ancho={1080} alto={1920} semilla="calle" linea={700} baches={[[380, 760, 170], [760, 1240, 120], [240, 1500, 90], [820, 470, 80]]} />
        </svg>
      </AbsoluteFill>
      {/* dos «fotos» más, recortadas en tarjetas */}
      {[
        { x: 560, y: 1020, g: 5, s: "t1", b: [[200, 160, 95]] as [number, number, number][] },
        { x: 90, y: 1170, g: -6, s: "t2", b: [[150, 180, 70], [300, 110, 50]] as [number, number, number][] },
      ].map((t, i) => (
        <div key={t.s} style={{ position: "absolute", left: t.x, top: t.y, width: 430, height: 330, border: "8px solid #fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 24px 50px rgba(0,0,0,0.5)", transform: `rotate(${t.g}deg) scale(${fotos[i]})`, opacity: Math.min(1, fotos[i] * 2) * (1 - fuera * 0.85) }}>
          <svg width={430} height={330} viewBox="0 0 430 330">
            <Asfalto ancho={430} alto={330} semilla={t.s} baches={t.b} />
          </svg>
        </div>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.75) 0%, rgba(6,30,92,0.15) 40%, rgba(6,30,92,0.15) 70%, rgba(6,30,92,0.6) 100%)" }} />
      <AbsoluteFill style={{ paddingTop: 330, paddingLeft: 80, paddingRight: 80, gap: 28, display: "flex", flexDirection: "column", opacity: 1 - fuera, transform: `translateY(${-fuera * 60}px)` }}>
        {COMENTARIOS.map((t, i) => (
          <Comentario key={t} texto={t} i={i} e={p(f, 6 + i * 22, 18 + i * 22, salto)} />
        ))}
      </AbsoluteFill>
      {/* titular */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 260 }}>
        <div style={{ background: C.azul, padding: "26px 44px 34px", transform: `scale(${lerp(1.4, 1, tit)}) rotate(-2deg)`, opacity: Math.min(1, tit * 2), boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 104, lineHeight: 0.98, color: C.blanco, textAlign: "center", letterSpacing: -2 }}>
            YA HAY UN
            <br />
            <span style={{ color: C.lima }}>PROYECTO</span>
          </div>
        </div>
      </AbsoluteFill>
      <Recreacion />
    </AbsoluteFill>
  );
};

/* =========================================================
 * 2. UNA INVERSIÓN MILLONARIA
 * ======================================================= */

const euros = (v: number) => {
  const [e, c] = v.toFixed(2).split(".");
  return `${e.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${c} €`;
};
const miles = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Inversion: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fMill = w(0, "millones");
  const fEur = w(0, "euros");
  const f21 = w(0, "21");
  const fCalles = w(0, "calles,");
  const fDoce = w(0, "doce");
  const cuenta = interpolate(f, [fMill - 14, fEur + 16], [0, 3653871.78], { ...clamp, easing: suave });
  const O = { x: 540, y: 820 };
  const filas = 3;
  const cols = 7;
  const cel = 92;
  const dato = (en: number) => p(f, en - 4, en + 12, salto);
  const giro = interpolate(f, [0, d], [-1, 1]);
  return (
    <AbsoluteFill>
      <Lienzo>
        {/* 21 tramos de calle en isométrico: se levantan y se iluminan al decir «21 calles» */}
        <g transform={`translate(${giro * 10} 0)`}>
          {Array.from({ length: filas * cols }).map((_, i) => {
            const cx = (i % cols) * (cel + 18) - (cols * (cel + 18)) / 2;
            const cy = Math.floor(i / cols) * (cel + 18) - (filas * (cel + 18)) / 2;
            const e = p(f, f21 - 6 + i * 1.2, f21 + 6 + i * 1.2, salto);
            return <Caja key={i} x={cx} y={cy} z={0} w={cel} d={cel} h={8 + e * 26} color={e > 0.5 ? C.lima : "#2D4A9E"} o={O} />;
          })}
        </g>
      </Lienzo>
      <Seccion texto="LA INVERSIÓN" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, color: "#B9C7EE", letterSpacing: 3 }}>PRESUPUESTO DEL PROYECTO</div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 98, color: C.blanco, letterSpacing: -3, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>{euros(cuenta)}</div>
        <div style={{ width: 760 * p(f, fEur, fEur + 14), height: 10, background: C.lima, marginTop: 4 }} />
      </AbsoluteFill>
      {/* datos */}
      <AbsoluteFill style={{ paddingTop: 1090, paddingLeft: 70, paddingRight: 70, display: "flex", flexDirection: "row", gap: 22, justifyContent: "center", alignItems: "flex-start" }}>
        {[
          { n: "21", u: "calles", en: f21, icono: "calle" },
          { n: "28.743", u: "m² de pavimento", en: fCalles + 6, icono: "m2" },
          { n: "12", u: "meses de ejecución", en: fDoce, icono: "reloj" },
        ].map((x) => {
          const e = dato(x.en);
          return (
            <div key={x.u} style={{ width: 300, background: "rgba(255,255,255,0.08)", border: "3px solid rgba(255,255,255,0.18)", borderRadius: 22, padding: "20px 18px 22px", opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 50}px)` }}>
              <svg width={70} height={70} viewBox="0 0 70 70">
                {x.icono === "calle" ? (
                  <g>
                    <path d="M 22 66 L 30 4 L 40 4 L 48 66 Z" fill={C.lima} />
                    <path d="M 35 10 L 35 20 M 35 30 L 35 40 M 35 50 L 35 60" stroke={C.marino} strokeWidth={4} />
                  </g>
                ) : x.icono === "m2" ? (
                  <g>
                    <rect x={6} y={6} width={58} height={58} fill="none" stroke={C.lima} strokeWidth={6} />
                    <path d="M 6 25 L 64 25 M 6 45 L 64 45 M 25 6 L 25 64 M 45 6 L 45 64" stroke={C.lima} strokeWidth={3} opacity={0.6} />
                  </g>
                ) : (
                  <g>
                    {Array.from({ length: 12 }).map((_, k) => {
                      const a0 = (k / 12) * Math.PI * 2 - Math.PI / 2 + 0.05;
                      const a1 = ((k + 1) / 12) * Math.PI * 2 - Math.PI / 2 - 0.05;
                      const on = p(f, x.en + k * 1.5, x.en + k * 1.5 + 4) > 0.5;
                      return <path key={k} d={`M ${35 + Math.cos(a0) * 31} ${35 + Math.sin(a0) * 31} A 31 31 0 0 1 ${35 + Math.cos(a1) * 31} ${35 + Math.sin(a1) * 31}`} stroke={on ? C.lima : "#3B4E8C"} strokeWidth={8} fill="none" />;
                    })}
                  </g>
                )}
              </svg>
              <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 62, color: C.blanco, lineHeight: 1.05, marginTop: 6 }}>{x.n === "28.743" ? miles(28743 * p(f, x.en - 4, x.en + 20)) : x.n}</div>
              <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: "#DCE5FF", lineHeight: 1.15 }}>{x.u}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 3. LAS CALLES BENEFICIADAS
 * ======================================================= */

const NOMBRES: readonly { readonly t: string; readonly dicha?: string }[] = [
  { t: "Diego Reina Muñoz" },
  { t: "Góngora" },
  { t: "San Felipe" },
  { t: "Castellar" },
  { t: "Blanca de los Ríos", dicha: "Blanca" },
  { t: "Villegas" },
  { t: "Jacinto Verdaguer" },
  { t: "Callejón Pimienta" },
  { t: "Goya" },
  { t: "Teatro", dicha: "Teatro," },
  { t: "Balmes", dicha: "Balmes" },
  { t: "Olivo" },
  { t: "Coruña" },
  { t: "Avenida María Guerrero", dicha: "María" },
  { t: "Lutgardo López Ramírez" },
  { t: "Almería" },
  { t: "Zona Virgen de la Palma / Luz / Mercado del Junquillo", dicha: "Junquillo." },
  { t: "Prim", dicha: "Prim," },
  { t: "Galileo" },
];

export const Lista: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const deriva = interpolate(f, [0, d], [30, -30]);
  return (
    <AbsoluteFill>
      <Lienzo>{null}</Lienzo>
      <Seccion texto="LAS CALLES" />
      <Titular texto="Las calles del *proyecto*" desde={2} y={290} tam={72} />
      <AbsoluteFill style={{ paddingTop: 420, paddingLeft: 60, paddingRight: 60 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", transform: `translateY(${deriva}px)` }}>
          {NOMBRES.map((n, i) => {
            const e = p(f, i * 2.4, i * 2.4 + 12, salto);
            const en = n.dicha ? w(0, n.dicha) : 1e6;
            const h = n.dicha ? p(f, en - 4, en + 8, salto) : 0;
            const largo = n.t.length > 30;
            return (
              <div
                key={n.t}
                style={{
                  fontFamily: F.rotulo,
                  fontWeight: 800,
                  fontSize: largo ? 30 : 36,
                  lineHeight: 1.1,
                  padding: "14px 22px",
                  borderRadius: 12,
                  maxWidth: largo ? 760 : undefined,
                  textAlign: "center",
                  color: h > 0.5 ? C.marino : C.blanco,
                  background: h > 0.5 ? C.lima : "rgba(255,255,255,0.08)",
                  border: `3px solid ${h > 0.5 ? C.lima : "rgba(255,255,255,0.35)"}`,
                  opacity: Math.min(1, e * 2),
                  transform: `translateY(${(1 - e) * 40}px) scale(${1 + 0.1 * h * (1 - p(f, en + 10, en + 22))})`,
                  boxShadow: h > 0.5 ? "0 12px 30px rgba(196,233,16,0.35)" : "none",
                }}
              >
                {n.t}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 4. MUCHO MÁS QUE ASFALTAR: sección de la calle en 3D
 * ======================================================= */

const O4 = { x: 400, y: 880 };
const LARGO = 600;
const ANCHO = 360;
const Z_TIERRA = 230;
const Z_FIRME = 40;
const Z_ASF = 26;

/** Tubería a lo largo de x, saliendo por la cara de corte (x = LARGO). */
const Tubo: React.FC<{ readonly yc: number; readonly zc: number; readonly r: number; readonly x0: number; readonly x1: number; readonly color: string; readonly roto?: boolean; readonly flujo?: number }> = ({ yc, zc, r, x0, x1, color, roto = false, flujo = 0 }) => {
  const f = useCurrentFrame();
  const elipse = (x: number) => Array.from({ length: 28 }).map((_, i) => iso(x, yc + r * Math.cos((i / 28) * Math.PI * 2), zc + r * Math.sin((i / 28) * Math.PI * 2), O4));
  const a = elipse(x0);
  const b = elipse(x1);
  const u = [iso(1, 0, 0, O4)[0] - iso(0, 0, 0, O4)[0], iso(1, 0, 0, O4)[1] - iso(0, 0, 0, O4)[1]];
  const n = [-u[1], u[0]];
  const dot = (q: [number, number]) => q[0] * n[0] + q[1] * n[1];
  const mx = (l: [number, number][]) => l.reduce((m, q) => (dot(q) > dot(m) ? q : m));
  const mn = (l: [number, number][]) => l.reduce((m, q) => (dot(q) < dot(m) ? q : m));
  const [p0, p1] = [iso(x0, yc, zc, O4), iso(x1, yc, zc, O4)];
  return (
    <g>
      <path d={poli([mx(a), mx(b), mn(b), mn(a)])} fill={color} />
      <path d={`M ${mx(a)[0]} ${mx(a)[1]} L ${mx(b)[0]} ${mx(b)[1]}`} stroke="#000" strokeOpacity={0.25} strokeWidth={6} />
      <path d={poli(b)} fill={color} style={{ filter: "brightness(0.8)" }} />
      <path d={poli(elipse(x1).map((q, i) => [lerp(q[0], iso(x1, yc, zc, O4)[0], 0.28), lerp(q[1], iso(x1, yc, zc, O4)[1], 0.28)] as [number, number]).filter((_, i) => i >= 0))} fill="#0A0F1E" />
      {roto ? <path d={`M ${lerp(p0[0], p1[0], 0.7)} ${lerp(p0[1], p1[1], 0.7) - r} l 10 18 l -12 10 l 14 16`} stroke="#2A0A12" strokeWidth={5} fill="none" /> : null}
      {roto ? <circle cx={lerp(p0[0], p1[0], 0.72)} cy={lerp(p0[1], p1[1], 0.72) + r * 0.6 + ((f * 3) % 40)} r={6} fill="#7FA6FF" opacity={1 - ((f * 3) % 40) / 40} /> : null}
      {flujo > 0
        ? Array.from({ length: 5 }).map((_, k) => {
            const t = ((f / 40 + k / 5) % 1) * 0.8 + 0.1;
            const q = [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)];
            return <circle key={k} cx={q[0]} cy={q[1]} r={r * 0.22} fill={C.blanco} opacity={0.65 * flujo} />;
          })
        : null}
    </g>
  );
};

const PASOS = [
  { t: "Nuevas tuberías de abastecimiento", f: 1, palabra: "potable" },
  { t: "Renovación del saneamiento", f: 1, palabra: "saneamiento." },
  { t: "Reparación del firme", f: 2, palabra: "evitar" },
  { t: "5 cm de nuevo asfalto", f: 2, palabra: "asfaltada" },
];

export const Subsuelo: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fBaches = w(0, "baches.");
  const fFr1 = w(1);
  const fTub = w(1, "tuberías");
  const fFirme = w(2, "evitar");
  const fAsf = w(2, "asfaltada");
  const fAv = w(2, "avería.");
  const fuera = p(f, fFr1 - 4, fFr1 + 18, golpe); // se retira el asfalto antiguo
  const viejaSale = p(f, fTub - 8, fTub + 14, suave);
  const nuevaEntra = p(f, fTub + 10, fTub + 30, suave);
  const firmeOk = p(f, fFirme - 6, fFirme + 14);
  const nuevoAsf = p(f, fAsf - 8, fAsf + 10, golpe);
  const fin = p(f, fAv - 4, fAv + 10, salto);
  const tachado = p(f, fBaches - 2, fBaches + 8);
  const zAsfV = Z_TIERRA + Z_FIRME + fuera * 260;
  const zAsfN = Z_TIERRA + Z_FIRME + (1 - nuevoAsf) * 320;
  const zoom = interpolate(f, [0, d], [1.08, 0.98], { ...clamp, easing: suave });
  const P = (x: number, y: number, z: number) => iso(x, y, z, O4);
  const tubos = [
    { yc: 110, zc: 160, r: 34, nueva: C.blanco },
    { yc: 250, zc: 90, r: 56, nueva: C.lima },
  ];
  return (
    <AbsoluteFill>
      <Lienzo>
        <g transform={`translate(540 960) scale(${zoom}) translate(-540 -960)`}>
          {/* sombra */}
          <path d={poli([P(-30, -30, 0), P(LARGO + 200, -30, 0), P(LARGO + 200, ANCHO + 30, 0), P(-30, ANCHO + 30, 0)])} fill="#000" opacity={0.25} transform="translate(0 30)" />
          {/* tierra */}
          <Caja x={0} y={0} z={0} w={LARGO} d={ANCHO} h={Z_TIERRA} color="#6E5C49" o={O4} />
          {/* estratos en la cara de corte */}
          {[60, 130, 190].map((z) => (
            <path key={z} d={`M ${P(LARGO, 0, z)[0]} ${P(LARGO, 0, z)[1]} L ${P(LARGO, ANCHO, z)[0]} ${P(LARGO, ANCHO, z)[1]}`} stroke="#000" strokeOpacity={0.12} strokeWidth={4} />
          ))}
          {/* tuberías: las viejas salen, las nuevas entran */}
          {tubos.map((t, i) => (
            <g key={`v${i}`} opacity={1 - viejaSale}>
              <Tubo yc={t.yc} zc={t.zc} r={t.r} x0={LARGO - 40 + viejaSale * 420} x1={LARGO + 140 + viejaSale * 420} color="#B5586A" roto />
            </g>
          ))}
          {tubos.map((t, i) => (
            <g key={`n${i}`} opacity={nuevaEntra}>
              <Tubo yc={t.yc} zc={t.zc} r={t.r} x0={LARGO - 40 + (1 - nuevaEntra) * 420} x1={LARGO + 140 + (1 - nuevaEntra) * 420} color={t.nueva} flujo={fin} />
            </g>
          ))}
          {/* firme: agrietado → reparado */}
          <Caja x={0} y={0} z={Z_TIERRA} w={LARGO} d={ANCHO} h={Z_FIRME} color={firmeOk > 0.5 ? "#9AA1AF" : "#7C7F86"} o={O4} />
          <g opacity={1 - firmeOk}>
            {[0, 1, 2].map((k) => (
              <path key={k} d={grieta(P(80 + k * 170, 60 + k * 90, Z_TIERRA + Z_FIRME)[0], P(80 + k * 170, 60 + k * 90, Z_TIERRA + Z_FIRME)[1], 6, `firme${k}`, 0.5)} stroke="#2E3138" strokeWidth={4} fill="none" />
            ))}
          </g>
          {/* asfalto antiguo con baches, que se retira */}
          <g opacity={1 - fuera} transform={`translate(${fuera * 120} 0)`}>
            <Caja x={0} y={0} z={zAsfV} w={LARGO} d={ANCHO} h={Z_ASF} color="#3A3E49" o={O4} />
            {[
              [170, 120, 60],
              [420, 250, 48],
              [300, 60, 34],
            ].map(([x, y, r], k) => (
              <path key={k} d={poli(mancha(x, y, r, r * 0.8, `iso${k}`).map(([a, b]) => P(a, b, zAsfV + Z_ASF)))} fill="#14161B" />
            ))}
          </g>
          {/* asfalto nuevo: 5 cm */}
          <g opacity={nuevoAsf}>
            <Caja x={0} y={0} z={zAsfN} w={LARGO} d={ANCHO} h={Z_ASF} color="#2A2E38" o={O4} />
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={poli([P(40 + k * 150, 176, zAsfN + Z_ASF), P(120 + k * 150, 176, zAsfN + Z_ASF), P(120 + k * 150, 186, zAsfN + Z_ASF), P(40 + k * 150, 186, zAsfN + Z_ASF)])} fill="#F2F2EE" />
            ))}
          </g>
          {/* cota de 5 cm en la esquina */}
          <g opacity={p(f, fAsf + 6, fAsf + 16)}>
            <path d={`M ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[0] - 26} ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[1]} l 0 ${-Z_ASF} M ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[0] - 36} ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[1]} l 20 0 M ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[0] - 36} ${P(300, ANCHO, Z_TIERRA + Z_FIRME)[1] - Z_ASF} l 20 0`} stroke={C.lima} strokeWidth={5} />
            <text x={P(300, ANCHO, Z_TIERRA + Z_FIRME)[0] - 46} y={P(300, ANCHO, Z_TIERRA + Z_FIRME)[1] - 2} textAnchor="end" fontFamily={F.display} fontWeight={800} fontSize={44} fill={C.lima}>
              5 cm
            </text>
          </g>
          <Tic x={P(LARGO, ANCHO, Z_TIERRA + 120)[0] + 70} y={P(LARGO, ANCHO, Z_TIERRA + 120)[1] - 60} r={62} p={fin} />
        </g>
      </Lienzo>
      <Seccion texto="BAJO EL ASFALTO" />
      <Recreacion />
      <Titular texto="Mucho más que *asfaltar*" desde={2} y={290} tam={76} hasta={fFr1 + 4} />
      {/* «tapar baches» tachado */}
      <AbsoluteFill style={{ paddingTop: 480, alignItems: "center", opacity: p(f, 10, 20) * (1 - p(f, fFr1, fFr1 + 8)) }}>
        <div style={{ position: "relative", fontFamily: F.rotulo, fontWeight: 800, fontSize: 46, color: C.blanco, background: "rgba(255,255,255,0.1)", padding: "10px 26px", borderRadius: 12 }}>
          Tapar baches
          <div style={{ position: "absolute", left: 14, top: "52%", height: 8, width: `${tachado * 92}%`, background: C.rosa, borderRadius: 4 }} />
        </div>
      </AbsoluteFill>
      {/* lista de trabajos que se acumula */}
      <AbsoluteFill style={{ paddingTop: 290, paddingLeft: 80, paddingRight: 80, gap: 12, display: "flex", flexDirection: "column" }}>
        {PASOS.map((s) => {
          const en = w(s.f, s.palabra);
          const e = p(f, en - 6, en + 8, salto);
          return (
            <div key={s.t} style={{ display: "flex", alignItems: "center", gap: 16, opacity: Math.min(1, e * 2), transform: `translateX(${(1 - e) * -60}px)` }}>
              <svg width={44} height={44} viewBox="0 0 44 44">
                <circle cx={22} cy={22} r={22} fill={C.lima} />
                <path d="M 12 22 L 19 29 L 32 15" stroke={C.marino} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 40, color: C.blanco, lineHeight: 1.1 }}>{s.t}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      {/* rótulos de las piezas */}
      <AbsoluteFill style={{ opacity: p(f, fFr1, fFr1 + 10) * (1 - p(f, fTub - 8, fTub)) }}>
        <div style={{ position: "absolute", left: 650, top: 700, fontFamily: F.rotulo, fontWeight: 800, fontSize: 28, color: C.marino, background: C.rosa, padding: "6px 14px" }}>Tuberías antiguas</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 5. DOS POSIBLES MEJORAS
 * ======================================================= */

export const Mejoras: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const fEsp = w(0, "Espronceda");
  const fRub = w(0, "Rubio,");
  const fSup = w(0, "superando");
  const fTre = w(0, "treinta");
  const fSin = w(0, "incrementar");
  const unir = p(f, fSup - 6, fSup + 14, golpe);
  const barra = interpolate(f, [fSup, fTre + 20], [28743, 30813], { ...clamp, easing: suave });
  const sello = p(f, fSin - 4, fSin + 10, salto);
  const tarjeta = (nombre: string, m2: number, en: number, lado: number, i: number) => {
    const e = p(f, en - 6, en + 10, salto);
    const n = Math.round(m2 * p(f, en - 2, en + 18));
    return (
      <div key={nombre} style={{ width: 430, height: 470, background: C.blanco, borderRadius: 26, padding: "26px 28px", opacity: Math.min(1, e * 2), transform: `translate(0px, ${(1 - e) * 80}px) rotate(${(i === 0 ? -2 : 2) * (1 - unir)}deg) scale(${1 - 0.08 * unir})`, boxShadow: "0 24px 50px rgba(0,0,0,0.4)", display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: C.azul }}>MEJORA OPCIONAL</div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 40, lineHeight: 1.05, color: C.marino, marginTop: 6 }}>{nombre}</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={300} height={190} viewBox="-150 -95 300 190">
            {(() => {
              const s = lado * e;
              const q = (x: number, y: number): [number, number] => iso(x, y, 0, { x: 0, y: -s * 0.5 });
              return (
                <g>
                  <path d={poli([q(0, 0), q(s, 0), q(s, s), q(0, s)])} fill={C.azul} />
                  <path d={poli([q(0, 0), q(s, 0), q(s, s), q(0, s)])} fill="none" stroke={C.marino} strokeWidth={3} strokeDasharray="10 8" />
                </g>
              );
            })()}
          </svg>
        </div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 76, color: C.azul, lineHeight: 1 }}>
          {miles(n)} m²
        </div>
      </div>
    );
  };
  const pct = (v: number) => ((v - 0) / 32000) * 100;
  return (
    <AbsoluteFill>
      <Lienzo>{null}</Lienzo>
      <Seccion texto="DOS POSIBLES MEJORAS" />
      <AbsoluteFill style={{ paddingTop: 290, alignItems: "center" }}>
        <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 34, color: "#DCE5FF", opacity: p(f, 4, 16) }}>Mejoras opcionales de la licitación</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ paddingTop: 370, display: "flex", flexDirection: "row", justifyContent: "center", gap: 30 }}>
        {tarjeta("Pasaje Espronceda", 360, fEsp, 110, 0)}
        {tarjeta("Glorieta Andrés Rubio", 1710, fRub, 240, 1)}
      </AbsoluteFill>
      {/* suma */}
      <AbsoluteFill style={{ paddingTop: 880, alignItems: "center" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 96, color: C.lima, opacity: unir, transform: `scale(${lerp(1.5, 1, p(f, fSup - 6, fSup + 10, salto))})` }}>+2.070 m²</div>
      </AbsoluteFill>
      {/* barra: de 28.743 a más de 30.000 m² */}
      <AbsoluteFill style={{ paddingTop: 1030, paddingLeft: 80, paddingRight: 80, opacity: p(f, fSup + 4, fSup + 14) }}>
        <div style={{ position: "relative", height: 70, background: "rgba(255,255,255,0.1)", borderRadius: 14, overflow: "visible" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct(28743)}%`, background: C.azul, borderRadius: "14px 0 0 14px" }} />
          <div style={{ position: "absolute", left: `${pct(28743)}%`, top: 0, bottom: 0, width: `${pct(barra) - pct(28743)}%`, background: C.lima }} />
          <div style={{ position: "absolute", left: `${pct(30000)}%`, top: -18, bottom: -18, width: 5, background: C.blanco }} />
          <div style={{ position: "absolute", left: `${pct(30000)}%`, top: 82, transform: "translateX(-50%)", fontFamily: F.rotulo, fontWeight: 800, fontSize: 28, color: C.blanco, whiteSpace: "nowrap" }}>30.000 m²</div>
          <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.blanco }}>{miles(barra)} m²</div>
        </div>
      </AbsoluteFill>
      {/* sello */}
      <AbsoluteFill style={{ paddingTop: 1180, alignItems: "center" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 58, color: C.marino, background: C.lima, padding: "12px 34px", transform: `rotate(-3deg) scale(${lerp(1.8, 1, sello)})`, opacity: sello, boxShadow: "0 16px 40px rgba(0,0,0,0.35)" }}>SIN COSTE ADICIONAL</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 6. CIERRE: la calle renovada, por encima y por debajo
 * ======================================================= */

export const Cierre: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fVemos = w(0, "vemos,");
  const fDebajo = w(0, "debajo.");
  const fLogo = w(0, "debajo.") + 26;
  const baja = p(f, fVemos + 4, fDebajo + 6, suave);
  const logo = p(f, fLogo, fLogo + 14, golpe);
  const xCoche = ((f * 9) % 1700) - 300;
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <AbsoluteFill style={{ transform: `translateY(${-baja * 420}px)` }}>
        <svg width={1080} height={2400} viewBox="0 0 1080 2400">
          <defs>
            <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1F5EFF" />
              <stop offset="1" stopColor="#8FB0FF" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1250} fill="url(#cielo)" />
          <g opacity={0.9}>
            <Penon x={760} y={1010} ancho={620} />
          </g>
          {/* edificios */}
          {[
            [0, 640, 190, "#F3EDE0"],
            [190, 560, 170, "#E2D7C2"],
            [360, 700, 210, "#F6F2EA"],
            [570, 610, 150, "#DCCFB7"],
            [720, 680, 200, "#F3EDE0"],
            [920, 590, 160, "#E8DFCC"],
          ].map(([x, y, a, c], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={a as number} height={1110 - (y as number)} fill={c as string} />
              {Array.from({ length: 4 }).map((_, k) =>
                Array.from({ length: 2 }).map((_, j) => <rect key={`${k}${j}`} x={(x as number) + 26 + j * ((a as number) / 2)} y={(y as number) + 40 + k * 100} width={(a as number) / 2 - 52} height={56} fill="#2D4A9E" opacity={0.85} />),
              )}
            </g>
          ))}
          {/* palmeras */}
          {[150, 640].map((x) => (
            <g key={x} transform={`translate(${x} 1110)`}>
              <path d="M -8 0 Q 4 -150 -4 -300 L 6 -300 Q 16 -150 8 0 Z" fill="#7A5B3A" />
              {[-1, -0.5, 0, 0.5, 1].map((k) => (
                <path key={k} d={`M 0 -300 Q ${k * 80} ${-350 + Math.abs(k) * 10} ${k * 150} ${-270 + Math.abs(k) * 50}`} stroke="#2E8B57" strokeWidth={18} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(f / 30 + k) * 2})`} />
              ))}
            </g>
          ))}
          {/* acera con bordillo azul y blanco */}
          <rect y={1110} width={1080} height={40} fill="#D9D4C7" />
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x={i * 80} y={1146} width={40} height={14} fill={i % 2 ? C.azul : C.blanco} />
          ))}
          {/* calzada nueva */}
          <rect y={1160} width={1080} height={120} fill="#262A33" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={i * 170 + 20} y={1214} width={100} height={10} fill="#F4F2EA" />
          ))}
          <g transform={`translate(${xCoche} 1230)`}>
            <Coche x={0} y={0} escala={0.9} color={C.blanco} />
          </g>
          {/* corte del subsuelo */}
          <rect y={1280} width={1080} height={26} fill="#9AA1AF" />
          <rect y={1306} width={1080} height={1094} fill="#5E4E3E" />
          {Array.from({ length: 40 }).map((_, i) => (
            <circle key={i} cx={random(`t${i}`) * 1080} cy={1330 + random(`u${i}`) * 900} r={3 + random(`v${i}`) * 6} fill="#000" opacity={0.15} />
          ))}
          {/* tuberías nuevas */}
          {[
            { y: 1460, h: 70, c: C.blanco, t: "AGUA POTABLE" },
            { y: 1620, h: 120, c: C.lima, t: "SANEAMIENTO" },
          ].map((t) => (
            <g key={t.t}>
              <rect x={-20} y={t.y} width={1120} height={t.h} rx={t.h / 2} fill={t.c} />
              <rect x={-20} y={t.y + t.h * 0.15} width={1120} height={t.h * 0.18} fill="#FFFFFF" opacity={0.35} />
              {Array.from({ length: 8 }).map((_, k) => (
                <circle key={k} cx={((f * 4 + k * 150) % 1200) - 60} cy={t.y + t.h / 2} r={t.h * 0.16} fill={C.azul} opacity={0.55} />
              ))}
              <text x={80} y={t.y - 14} fontFamily={F.rotulo} fontWeight={800} fontSize={30} fill={C.blanco} letterSpacing={2}>
                {t.t}
              </text>
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.9) 0%, rgba(6,30,92,0.4) 28%, rgba(6,30,92,0) 40%)" }} />
      <Recreacion />
      <AbsoluteFill style={{ paddingTop: 300, paddingLeft: 80, paddingRight: 80, gap: 14 }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 92, lineHeight: 1, color: C.blanco, letterSpacing: -2, opacity: p(f, 0, 12), transform: `translateY(${(1 - p(f, 0, 12, salto)) * 30}px)` }}>
          3,65 <span style={{ color: C.lima }}>MILLONES</span>
          <br />
          DE EUROS
        </div>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 46, lineHeight: 1.12, color: C.blanco, marginTop: 20, opacity: p(f, fVemos - 6, fVemos + 6), transform: `translateX(${(1 - p(f, fVemos - 6, fVemos + 8, salto)) * -50}px)` }}>NO SOLO EN LA SUPERFICIE.</div>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 46, lineHeight: 1.12, color: C.marino, background: C.lima, alignSelf: "flex-start", padding: "6px 16px", opacity: p(f, fDebajo - 10, fDebajo + 2), transform: `translateX(${(1 - p(f, fDebajo - 10, fDebajo + 4, salto)) * -50}px)` }}>
          TAMBIÉN BAJO NUESTROS PIES.
        </div>
      </AbsoluteFill>
      {/* firma */}
      <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: `circle(${logo * 120}% at 50% 50%)`, justifyContent: "center", alignItems: "center" }}>
        <Img src={MARCA.logo} style={{ width: 560, opacity: p(f, fLogo + 8, fLogo + 18), transform: `scale(${lerp(0.9, 1, p(f, fLogo + 8, fLogo + 22, salto))})` }} />
      </AbsoluteFill>
      {d < 0 ? null : null}
    </AbsoluteFill>
  );
};

/* =========================================================
 * Portada
 * ======================================================= */

export const Portada: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#22252E" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Asfalto ancho={1080} alto={1920} semilla="calle" linea={700} baches={[[380, 760, 170], [760, 1240, 120], [240, 1500, 90], [820, 470, 80]]} />
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.55) 0%, rgba(6,30,92,0.2) 45%, rgba(6,30,92,0.75) 100%)" }} />
    <Recreacion />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
      <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 40, color: C.blanco, background: C.azul, padding: "8px 22px", letterSpacing: 4, marginBottom: 26 }}>LAS CALLES DE LA LÍNEA</div>
      <div style={{ background: C.azul, padding: "26px 44px 34px", transform: "rotate(-2deg)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 124, lineHeight: 0.98, color: C.blanco, textAlign: "center", letterSpacing: -2 }}>
          YA HAY UN
          <br />
          <span style={{ color: C.lima }}>PROYECTO</span>
        </div>
      </div>
      <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 46, color: C.marino, background: C.lima, padding: "10px 26px", marginTop: 40 }}>21 CALLES · 3,65 MILLONES €</div>
    </AbsoluteFill>
    <Img src={MARCA.logo} style={{ position: "absolute", left: 80, top: 1500, width: 320 }} />
  </AbsoluteFill>
);
