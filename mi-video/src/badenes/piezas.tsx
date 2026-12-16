/**
 * Piezas gráficas de «Los badenes de La Línea»: paleta, isometría, vehículos, maquinaria,
 * documentos, velocímetro, técnico y personas.
 */
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLOR, FUENTE } from "../marca/marca";

export const C = {
  azul: COLOR.azul,
  marino: COLOR.azulOscuro,
  blanco: "#FFFFFF",
  lima: COLOR.lima,
  rosa: COLOR.rosa,
  tinta: "#0B1640",
  gris: "#C9D3EA",
  grisOscuro: "#5C6B92",
  asfalto: "#27324F",
  acera: "#8FA3D9",
  amarillo: "#FFC83D",
  piel: "#E7B08C",
} as const;
export const F = FUENTE;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = Easing.bezier(0.25, 0.1, 0.15, 1);
export const salto = Easing.bezier(0.3, 1.5, 0.6, 1);
export const golpe = Easing.bezier(0.7, 0, 0.2, 1);
export const p = (f: number, a: number, b: number, e: (t: number) => number = suave) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- Isometría ---------- */

const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);
/** Proyección isométrica: x a la derecha-abajo, y a la izquierda-abajo, z hacia arriba. */
export const iso = (x: number, y: number, z = 0, o = { x: 540, y: 900 }, s = 1): [number, number] => [o.x + (x - y) * COS * s, o.y + (x + y) * SIN * s - z * s];
export const poli = (pts: [number, number][]) => `M ${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ")} Z`;
/** Caja isométrica (x, y, z = esquina; w, d, h = tamaños). */
export const Caja: React.FC<{ readonly x: number; readonly y: number; readonly z?: number; readonly w: number; readonly d: number; readonly h: number; readonly color: string; readonly o?: { x: number; y: number } }> = ({ x, y, z = 0, w, d, h, color, o }) => {
  const P = (a: number, b: number, c: number) => iso(a, b, c, o);
  return (
    <g>
      <path d={poli([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={color} style={{ filter: "brightness(0.78)" }} />
      <path d={poli([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)])} fill={color} style={{ filter: "brightness(0.62)" }} />
      <path d={poli([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={color} />
    </g>
  );
};

/* ---------- Vehículos y maquinaria (vista lateral) ---------- */

export const Coche: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly color?: string; readonly giro?: number; readonly espejo?: boolean; readonly frena?: number }> = ({ x, y, escala = 1, color = C.blanco, giro = 0, espejo = false, frena = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala}) rotate(${frena * 2})`}>
    <ellipse cx={0} cy={4} rx={150} ry={10} fill="#000" opacity={0.25} />
    <path d="M -150 -30 L -140 -70 L -70 -80 L -40 -120 L 60 -120 L 100 -80 L 150 -70 L 155 -30 Z" fill={color} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 -112 L 52 -112 L 84 -80 L -58 -80 Z" fill={C.azul} opacity={0.75} />
    <line x1={12} y1={-112} x2={12} y2={-80} stroke={C.tinta} strokeWidth={5} />
    <rect x={130} y={-66} width={18} height={10} rx={3} fill={C.amarillo} />
    <rect x={-150} y={-62} width={12} height={10} rx={3} fill={frena > 0.3 ? C.rosa : "#B33"} />
    {frena > 0.3 ? <circle cx={-150} cy={-57} r={26} fill={C.rosa} opacity={0.35} /> : null}
    {[-90, 95].map((cx) => (
      <g key={cx} transform={`translate(${cx} -25)`}>
        <circle r={28} fill={C.tinta} />
        <circle r={13} fill={C.gris} />
        <line x1={0} y1={0} x2={0} y2={-12} stroke={C.tinta} strokeWidth={4} transform={`rotate(${giro})`} />
      </g>
    ))}
  </g>
);

export const Excavadora: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly brazo?: number }> = ({ x, y, escala = 1, brazo = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-120} y={-40} width={220} height={40} rx={20} fill={C.tinta} />
    {[-90, -45, 0, 45, 75].map((cx) => (
      <circle key={cx} cx={cx} cy={-20} r={13} fill={C.grisOscuro} />
    ))}
    <rect x={-100} y={-130} width={170} height={90} rx={10} fill={C.amarillo} stroke={C.tinta} strokeWidth={5} />
    <rect x={-80} y={-190} width={80} height={70} rx={8} fill={C.amarillo} stroke={C.tinta} strokeWidth={5} />
    <rect x={-70} y={-180} width={60} height={40} fill={C.azul} opacity={0.6} />
    <g transform={`translate(60 -110) rotate(${-30 + brazo * 25})`}>
      <rect x={0} y={-14} width={160} height={28} rx={10} fill={C.amarillo} stroke={C.tinta} strokeWidth={5} />
      <g transform={`translate(160 0) rotate(${60 - brazo * 40})`}>
        <rect x={0} y={-11} width={120} height={22} rx={8} fill={C.amarillo} stroke={C.tinta} strokeWidth={5} />
        <path d="M 120 -10 L 160 -10 L 150 40 L 110 30 Z" fill={C.grisOscuro} stroke={C.tinta} strokeWidth={5} />
      </g>
    </g>
  </g>
);

/* ---------- Documentos ---------- */

export const Documento: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly h?: number; readonly giro?: number; readonly children?: React.ReactNode; readonly titulo?: string }> = ({ x, y, w = 560, h = 720, giro = 0, children, titulo = "PLIEGO DE CLÁUSULAS" }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w} height={h} rx={14} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={C.blanco} />
    <rect x={-w / 2} y={-h / 2} width={w} height={70} rx={14} fill={C.marino} />
    <rect x={-w / 2} y={-h / 2 + 50} width={w} height={20} fill={C.marino} />
    <text x={-w / 2 + 34} y={-h / 2 + 46} fontFamily={F.rotulo} fontWeight={800} fontSize={26} fill={C.blanco} letterSpacing={2}>
      {titulo}
    </text>
    {children}
  </g>
);

/** Líneas de texto simuladas. */
export const Renglones: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly n: number; readonly paso?: number; readonly color?: string }> = ({ x, y, w, n, paso = 30, color = "#D7DEEE" }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <rect key={i} x={x} y={y + i * paso} width={w * (i % 4 === 3 ? 0.6 : 1 - (i % 3) * 0.08)} height={12} rx={6} fill={color} />
    ))}
  </g>
);

/* ---------- Velocímetro ---------- */

export const Velocimetro: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly valor: number; readonly limite?: number; readonly max?: number }> = ({ x, y, r = 230, valor, limite = 30, max = 80 }) => {
  const ang = (v: number) => -210 + (Math.min(v, max) / max) * 240;
  const pol = (a: number, rr: number) => [x + Math.cos((a * Math.PI) / 180) * rr, y + Math.sin((a * Math.PI) / 180) * rr];
  const arco = (a0: number, a1: number, rr: number) => {
    const [x0, y0] = pol(a0, rr);
    const [x1, y1] = pol(a1, rr);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const exceso = valor > limite;
  const [nx, ny] = pol(ang(valor), r * 0.78);
  return (
    <g>
      <circle cx={x} cy={y} r={r + 24} fill={C.marino} stroke={C.blanco} strokeWidth={6} />
      <path d={arco(ang(0), ang(limite), r)} stroke={C.lima} strokeWidth={26} fill="none" />
      <path d={arco(ang(limite), ang(max), r)} stroke={C.rosa} strokeWidth={26} fill="none" opacity={0.85} />
      {Array.from({ length: 9 }).map((_, i) => {
        const v = i * 10;
        const [a, b] = pol(ang(v), r - 30);
        const [c2, d2] = pol(ang(v), r - 60);
        const [tx, ty] = pol(ang(v), r - 92);
        return (
          <g key={i}>
            <line x1={a} y1={b} x2={c2} y2={d2} stroke={C.blanco} strokeWidth={5} />
            <text x={tx} y={ty + 12} textAnchor="middle" fontFamily={F.display} fontWeight={700} fontSize={32} fill={C.blanco}>
              {v}
            </text>
          </g>
        );
      })}
      <line x1={x} y1={y} x2={nx} y2={ny} stroke={exceso ? C.rosa : C.lima} strokeWidth={12} strokeLinecap="round" />
      <circle cx={x} cy={y} r={22} fill={C.blanco} />
      <text x={x} y={y + r * 0.55} textAnchor="middle" fontFamily={F.texto} fontWeight={800} fontSize={30} fill={C.blanco} letterSpacing={3}>
        KM/H
      </text>
    </g>
  );
};

/** Señal de límite de velocidad. */
export const Senal30: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-6} y={0} width={12} height={220} fill={C.grisOscuro} />
    <circle cx={0} cy={0} r={62} fill={C.blanco} stroke="#D7263D" strokeWidth={16} />
    <text x={0} y={22} textAnchor="middle" fontFamily={F.display} fontWeight={800} fontSize={62} fill={C.tinta}>
      30
    </text>
  </g>
);

/* ---------- Personas ---------- */

/** Figura sencilla (estilo pictograma editorial). */
export const Figura: React.FC<{ readonly x: number; readonly y: number; readonly alto?: number; readonly color?: string; readonly paso?: number; readonly andando?: boolean; readonly baston?: boolean; readonly casco?: boolean; readonly espejo?: boolean }> = ({ x, y, alto = 200, color = C.blanco, paso = 0, andando = false, baston = false, casco = false, espejo = false }) => {
  const s = alto / 200;
  const sw = andando ? Math.sin(paso) * 18 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -s : s} ${s})`}>
      <circle cx={0} cy={-176} r={22} fill={C.piel} />
      {casco ? <path d="M -26 -180 C -26 -212 26 -212 26 -180 L 32 -178 L -32 -178 Z" fill={C.amarillo} stroke={C.tinta} strokeWidth={4} /> : null}
      <path d="M -26 -148 Q 0 -158 26 -148 L 22 -70 L -22 -70 Z" fill={color} />
      <path d={`M -10 -72 L ${-12 + sw} 0 M 10 -72 L ${12 - sw} 0`} stroke={C.tinta} strokeWidth={18} strokeLinecap="round" />
      <path d={`M -24 -140 L ${-34 - sw * 0.6} -84 M 24 -140 L ${baston ? 44 : 34 + sw * 0.6} ${baston ? -90 : -84}`} stroke={color} strokeWidth={14} strokeLinecap="round" />
      {baston ? <line x1={46} y1={-92} x2={56} y2={0} stroke={C.tinta} strokeWidth={7} strokeLinecap="round" /> : null}
    </g>
  );
};

/** Tic de verificación y aspa de aviso. */
export const Tic: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly p: number }> = ({ x, y, r = 60, p: e }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`} opacity={Math.min(1, e * 2)}>
    <circle r={r} fill={C.lima} />
    <path d={`M ${-r * 0.42} 0 L ${-r * 0.1} ${r * 0.32} L ${r * 0.45} ${-r * 0.3}`} stroke={C.tinta} strokeWidth={r * 0.18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Aviso: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly p: number }> = ({ x, y, r = 60, p: e }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${e * (1 + 0.05 * Math.sin(f / 3))})`} opacity={Math.min(1, e * 2)}>
      <path d={`M 0 ${-r} L ${r * 0.95} ${r * 0.7} L ${-r * 0.95} ${r * 0.7} Z`} fill={C.rosa} stroke={C.blanco} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-6} y={-r * 0.45} width={12} height={r * 0.6} rx={5} fill={C.blanco} />
      <circle cx={0} cy={r * 0.38} r={8} fill={C.blanco} />
    </g>
  );
};

/** Etiqueta de sección (caja azul). */
export const Seccion: React.FC<{ readonly texto: string; readonly desde?: number }> = ({ texto, desde = 0 }) => {
  const f = useCurrentFrame();
  const e = p(f, desde, desde + 10, golpe);
  return (
    <g opacity={e}>
      <rect x={80} y={210} width={(texto.length * 19 + 44) * e} height={52} fill={C.azul} />
      <text x={102} y={246} fontFamily={F.rotulo} fontWeight={800} fontSize={28} fill={C.blanco} letterSpacing={4} opacity={p(f, desde + 4, desde + 12)}>
        {texto}
      </text>
    </g>
  );
};
