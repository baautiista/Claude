/**
 * Decorados: Congreso, cocina linense, la Verja, mapa aéreo de La Línea y Gibraltar (coordenadas
 * reales simplificadas), mapa de España, Gran Vía (edificio Metrópolis), Paseo de Gracia
 * (Casa Batlló), plató de televisión y la ciudad de noche.
 */
import { random, useCurrentFrame } from "remotion";
import { F, P, T } from "./estilo";

export { Penon } from "../robar/Decorado";
export { Casa, Farola } from "../andalucia/Ciudad";

const rnd = (s: string) => random(s);

/* ---------- Congreso ---------- */

/** Hemiciclo: filas curvas de escaños rojos bajo una luz fría. */
export const Hemiciclo: React.FC<{ readonly frame: number }> = ({ frame }) => (
  <g>
    <rect width={1080} height={1920} fill="#1C2440" />
    <ellipse cx={540} cy={300} rx={900} ry={500} fill="url(#luzFria)" opacity={0.35} />
    {Array.from({ length: 9 }).map((_, i) => {
      const y = 620 + i * 120;
      const r = 900 + i * 160;
      return (
        <g key={i}>
          <path d={`M ${540 - r} ${y + 300} Q 540 ${y - 120} ${540 + r} ${y + 300} L ${540 + r} ${y + 360} Q 540 ${y - 60} ${540 - r} ${y + 360} Z`} fill="url(#escanos)" stroke={P.carbon} strokeWidth={3} />
          {Array.from({ length: 14 }).map((__, k) => {
            const xx = 40 + k * 76 + (i % 2) * 38;
            const yy = y + 30 + Math.pow((xx - 540) / 540, 2) * 120;
            const bota = Math.sin(frame / 7 + k + i) > 0.9 ? -6 : 0;
            return <circle key={k} cx={xx} cy={yy + bota} r={13} fill={["#2B2E3A", "#4A4F5E", "#6B6F7A", "#C9A485"][(k + i) % 4]} opacity={0.75} />;
          })}
        </g>
      );
    })}
    <rect width={1080} height={1920} fill="#3D5A9C" opacity={0.25} style={{ mixBlendMode: "multiply" }} />
  </g>
);

/** Papel volando (página arrugada). */
export const Hoja: React.FC<{ readonly x: number; readonly y: number; readonly giro: number; readonly escala?: number }> = ({ x, y, giro, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <path d="M -50 -64 L 46 -58 L 52 60 L -46 66 Z" fill={P.blanco} {...T} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-34} y1={-40 + i * 20} x2={34} y2={-38 + i * 20} stroke={P.gris} strokeWidth={4} />
    ))}
  </g>
);

/** Bocadillo de diálogo con garabatos (sin texto legible). */
export const Bocadillo: React.FC<{ readonly x: number; readonly y: number; readonly escala: number; readonly espejo?: boolean; readonly signo?: string }> = ({ x, y, escala, espejo = false, signo = "!" }) => (
  <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala})`}>
    <path d="M -150 -90 L 150 -90 Q 180 -90 180 -60 L 180 50 Q 180 80 150 80 L -40 80 L -100 140 L -80 80 L -150 80 Q -180 80 -180 50 L -180 -60 Q -180 -90 -150 -90 Z" fill={P.blanco} {...T} strokeWidth={6} />
    <text x={0} y={36} textAnchor="middle" fontFamily={F.titular} fontSize={120} fill={P.rojo} transform={espejo ? "scale(-1 1)" : undefined}>
      {signo}
    </text>
  </g>
);

/* ---------- Casa del trabajador ---------- */

export const Cocina: React.FC<{ readonly hora: number }> = ({ hora }) => (
  <g>
    <rect width={1080} height={1920} fill="url(#azulejo)" />
    <rect width={1080} height={1920} fill="#3A2614" opacity={0.18} />
    {/* ventana todavía de noche */}
    <rect x={640} y={420} width={330} height={360} fill="url(#cieloAlbaV)" {...T} strokeWidth={10} />
    <line x1={805} y1={420} x2={805} y2={780} stroke={P.carbon} strokeWidth={8} />
    <line x1={640} y1={600} x2={970} y2={600} stroke={P.carbon} strokeWidth={8} />
    {/* reloj de pared */}
    <Reloj x={330} y={420} r={92} hora={hora} />
    {/* estante y bombilla */}
    <rect x={60} y={980} width={420} height={24} fill="#7A4E2D" {...T} />
    <line x1={540} y1={0} x2={540} y2={220} stroke={P.carbon} strokeWidth={4} />
    <circle cx={540} cy={240} r={30} fill="#FFE3A3" stroke={P.carbon} strokeWidth={4} />
    <circle cx={540} cy={240} r={420} fill="url(#luzCalida)" opacity={0.55} />
    {/* mesa */}
    <rect x={-40} y={1470} width={1160} height={60} fill="#8A5A34" {...T} strokeWidth={5} />
    <rect x={-40} y={1530} width={1160} height={420} fill="#6E4527" />
  </g>
);

export const Reloj: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly hora: number }> = ({ x, y, r, hora }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 10} fill={P.carbon} />
    <circle r={r} fill={P.blanco} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 ? 18 : 28)} stroke={P.carbon} strokeWidth={i % 3 ? 3 : 6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={P.carbon} strokeWidth={9} strokeLinecap="round" transform={`rotate(${(hora % 12) * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={P.rojo} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hora % 1) * 360})`} />
    <circle r={8} fill={P.carbon} />
  </g>
);

/** Televisor de tubo sobre la encimera (marco; el contenido va en un clip aparte). */
export const MarcoTele: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x - 40} y={y - 40} width={w + 80} height={h + 110} rx={36} fill="#2A2A2E" {...T} strokeWidth={6} />
    <circle cx={x + w - 20} cy={y + h + 38} r={12} fill="#555" />
    <circle cx={x + w - 60} cy={y + h + 38} r={12} fill="#555" />
    <rect x={x + 40} y={y + h + 70} width={w - 80} height={30} fill="#1E1E22" />
  </g>
);

/* ---------- La Verja ---------- */

/** Verja grande: barrotes con puntas, travesaños y alambre de espino. `x0..x1`, suelo en `y`. */
export const VerjaGrande: React.FC<{ readonly x0: number; readonly x1: number; readonly y: number; readonly alto: number; readonly paso?: number; readonly color?: string; readonly barrote?: number }> = ({ x0, x1, y, alto, paso = 64, color = "#22252C", barrote = 18 }) => {
  const n = Math.ceil((x1 - x0) / paso);
  return (
    <g>
      {Array.from({ length: n + 1 }).map((_, i) => {
        const x = x0 + i * paso;
        return (
          <g key={i}>
            <rect x={x - barrote / 2} y={y - alto} width={barrote} height={alto} fill={color} />
            <rect x={x - barrote / 2 + 3} y={y - alto} width={4} height={alto} fill="#FFFFFF" opacity={0.12} />
            <path d={`M ${x - barrote * 0.9} ${y - alto} L ${x} ${y - alto - barrote * 2.2} L ${x + barrote * 0.9} ${y - alto} Z`} fill={color} />
          </g>
        );
      })}
      <rect x={x0 - 30} y={y - alto + 40} width={x1 - x0 + 60} height={barrote * 1.1} fill={color} />
      <rect x={x0 - 30} y={y - 60} width={x1 - x0 + 60} height={barrote * 1.1} fill={color} />
      <path d={`M ${x0 - 30} ${y - alto - barrote * 3} ${Array.from({ length: Math.ceil((x1 - x0 + 60) / 40) }).map((_, i) => `q 20 -26 40 0`).join(" ")}`} stroke={color} strokeWidth={5} fill="none" />
      <path d={`M ${x0 - 30} ${y - alto - barrote * 3} ${Array.from({ length: Math.ceil((x1 - x0 + 60) / 40) }).map((_, i) => `q 20 26 40 0`).join(" ")}`} stroke={color} strokeWidth={4} fill="none" opacity={0.8} />
    </g>
  );
};

/* ---------- Cifra 11.000 hecha de trabajadores ---------- */

const GLIFOS: Record<string, string[]> = {
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
};
const CELDAS = (() => {
  const out: { cx: number; cy: number }[] = [];
  let col = 0;
  for (const ch of "11.000") {
    const g = GLIFOS[ch];
    g.forEach((fila, r) => [...fila].forEach((c, k) => c === "#" && out.push({ cx: col + k, cy: r })));
    col += g[0].length + 1;
  }
  return { celdas: out, columnas: col - 1 };
})();

/** «11.000» formado por siluetas de trabajadores que llegan a su sitio. p: 0→1. */
export const Cifra11000: React.FC<{ readonly x: number; readonly y: number; readonly celda: number; readonly p: number; readonly color?: string }> = ({ x, y, celda, p, color = P.amarillo }) => {
  const frame = useCurrentFrame();
  const ancho = CELDAS.columnas * celda;
  return (
    <g transform={`translate(${x - ancho / 2} ${y})`}>
      {CELDAS.celdas.map((c, i) => {
        const id = `c${i}`;
        const retardo = rnd(id) * 0.45;
        const t = Math.max(0, Math.min(1, (p - retardo) / 0.55));
        const e = 1 - Math.pow(1 - t, 3);
        const sx = (rnd(id + "x") - 0.5) * 1400 + ancho / 2;
        const sy = 900 + rnd(id + "y") * 500;
        const tx = c.cx * celda + celda / 2;
        const ty = c.cy * celda + celda / 2;
        const px = sx + (tx - sx) * e;
        const py = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 120;
        const s = celda / 40;
        const bob = e >= 1 ? Math.sin(frame / 5 + i) * 1.2 : Math.abs(Math.sin(frame / 3 + i)) * -3;
        if (t <= 0) return null;
        return (
          <g key={i} transform={`translate(${px} ${py + bob}) scale(${s})`} opacity={Math.min(1, t * 3)}>
            <circle cx={0} cy={-14} r={6.5} fill={i % 5 === 0 ? P.blanco : color} stroke={P.carbon} strokeWidth={1.6} />
            <path d="M -9 18 L -8 -2 Q 0 -8 8 -2 L 9 18 Z" fill={i % 5 === 0 ? P.blanco : color} stroke={P.carbon} strokeWidth={1.6} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Mapa aéreo de La Línea y Gibraltar ---------- */

/** Proyección local (≈ 190 px por km): lon −5,385…−5,330, lat 36,200…36,105. */
export const pa = (lon: number, lat: number): [number, number] => [70 + (lon + 5.385) * 17081, -40 + (36.2 - lat) * 21090];
const camino = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? "L" : "M"} ${pa(lo, la)[0].toFixed(1)} ${pa(lo, la)[1].toFixed(1)}`).join(" ") + " Z";

const ESPANA_LOCAL: [number, number][] = [
  [-5.39, 36.205], [-5.39, 36.181], [-5.372, 36.17], [-5.364, 36.161], [-5.3585, 36.1545], [-5.3395, 36.1548], [-5.3405, 36.165], [-5.342, 36.175], [-5.344, 36.185], [-5.3465, 36.205],
];
const GIB_LOCAL: [number, number][] = [
  [-5.3585, 36.1545], [-5.3395, 36.1548], [-5.339, 36.153], [-5.3395, 36.15], [-5.3405, 36.146], [-5.34, 36.14], [-5.3395, 36.133], [-5.3385, 36.126], [-5.339, 36.118], [-5.342, 36.1115], [-5.346, 36.1095],
  [-5.35, 36.113], [-5.352, 36.118], [-5.354, 36.125], [-5.3555, 36.132], [-5.357, 36.138], [-5.3565, 36.144], [-5.3585, 36.149], [-5.36, 36.152],
];
const ROCA: [number, number][] = [[-5.352, 36.144], [-5.3415, 36.145], [-5.3405, 36.135], [-5.341, 36.125], [-5.344, 36.115], [-5.348, 36.114], [-5.351, 36.125], [-5.3525, 36.135]];
export const D_ESPANA_LOCAL = camino(ESPANA_LOCAL);
export const D_GIB_LOCAL = camino(GIB_LOCAL);
export const D_ROCA = camino(ROCA);
export const PASO = pa(-5.348, 36.1546);

const dentro = (lon: number, lat: number, poly: [number, number][]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** Manzanas de La Línea (rejilla recortada por la costa). */
export const MANZANAS = (() => {
  const out: [number, number][] = [];
  for (let la = 36.158; la < 36.2; la += 0.0016) for (let lo = -5.372; lo < -5.343; lo += 0.0019) if (dentro(lo + 0.0008, la + 0.0006, ESPANA_LOCAL) && dentro(lo, la, ESPANA_LOCAL)) out.push([lo, la]);
  return out;
})();

export const MapaAereo: React.FC<{ readonly frame: number; readonly luzCalida?: number }> = ({ frame, luzCalida = 1 }) => {
  const [rx0, ry0] = pa(-5.36, 36.152);
  const [rx1, ry1] = pa(-5.3395, 36.1505);
  return (
    <g>
      <rect x={-600} y={-600} width={2400} height={3400} fill={P.mar} />
      {Array.from({ length: 40 }).map((_, i) => (
        <path key={i} d={`M ${((i * 97) % 1300) - 150 + Math.sin(frame / 30 + i) * 10} ${(i * 211) % 2200} q 20 -6 40 0 t 40 0`} stroke={P.marClaro} strokeWidth={3} fill="none" opacity={0.6} />
      ))}
      <path d={D_ESPANA_LOCAL} fill={P.arena} {...T} strokeWidth={4} />
      {MANZANAS.map(([lo, la], i) => {
        const [x, y] = pa(lo, la);
        const luz = rnd(`m${i}`);
        return <rect key={i} x={x} y={y} width={26} height={27} fill={luz > 0.7 ? P.teja : P.cal} stroke={P.calSombra} strokeWidth={1.5} opacity={0.9 * luzCalida + 0.1} />;
      })}
      <path d={D_GIB_LOCAL} fill="#C9C6BC" {...T} strokeWidth={4} />
      <path d={D_ROCA} fill={P.roca} stroke={P.carbon} strokeWidth={3} />
      <path d={D_ROCA} fill={P.verde} opacity={0.55} transform="translate(10 0)" />
      <path d={`M ${pa(-5.347, 36.1445)[0]} ${pa(-5.347, 36.1445)[1]} L ${pa(-5.3455, 36.115)[0]} ${pa(-5.3455, 36.115)[1]}`} stroke={P.carbon} strokeWidth={4} opacity={0.5} />
      {Array.from({ length: 24 }).map((_, i) => {
        const [x, y] = pa(-5.3562 + (i % 3) * 0.0016, 36.145 - Math.floor(i / 3) * 0.0022);
        return <rect key={i} x={x} y={y} width={24} height={36} fill="#A9A7A0" stroke="#8D8B84" strokeWidth={1.5} />;
      })}
      {/* pista del aeropuerto */}
      <rect x={rx0} y={ry0} width={rx1 - rx0} height={ry1 - ry0 + 26} fill="#3F3E44" stroke={P.carbon} strokeWidth={3} />
      <line x1={rx0 + 20} y1={(ry0 + ry1 + 26) / 2} x2={rx1 - 20} y2={(ry0 + ry1 + 26) / 2} stroke={P.blanco} strokeWidth={3} strokeDasharray="22 16" />
      {/* la Verja */}
      <line x1={pa(-5.3585, 36.1546)[0]} y1={pa(-5.3585, 36.1546)[1]} x2={pa(-5.3395, 36.1549)[0]} y2={pa(-5.3395, 36.1549)[1]} stroke={P.rojo} strokeWidth={9} strokeDasharray="4 7" />
      <text x={pa(-5.37, 36.142)[0]} y={pa(-5.37, 36.142)[1]} fontFamily={F.condensada} fontWeight={800} fontSize={30} fill={P.blanco} letterSpacing={3} textAnchor="middle" opacity={0.85}>
        BAHÍA DE
      </text>
      <text x={pa(-5.37, 36.142)[0]} y={pa(-5.37, 36.142)[1] + 34} fontFamily={F.condensada} fontWeight={800} fontSize={30} fill={P.blanco} letterSpacing={3} textAnchor="middle" opacity={0.85}>
        ALGECIRAS
      </text>
      <text x={pa(-5.3345, 36.172)[0]} y={pa(-5.3345, 36.172)[1]} fontFamily={F.condensada} fontWeight={800} fontSize={28} fill={P.blanco} letterSpacing={3} textAnchor="middle" opacity={0.85} transform={`rotate(90 ${pa(-5.3345, 36.172)[0]} ${pa(-5.3345, 36.172)[1]})`}>
        MAR MEDITERRÁNEO
      </text>
    </g>
  );
};

/** Flujo de trabajadores: puntos que salen de las casas, cruzan la Verja y entran en Gibraltar. t en segundos. */
export const Flujo: React.FC<{ readonly t: number; readonly n?: number; readonly intensidad?: number; readonly color?: string; readonly vuelta?: boolean }> = ({ t, n = 900, intensidad = 1, color = P.amarillo, vuelta = false }) => {
  const [gx, gy] = PASO;
  return (
    <g>
      {Array.from({ length: Math.round(n * intensidad) }).map((_, i) => {
        const m = MANZANAS[Math.floor(rnd(`f${i}`) * MANZANAS.length)];
        const [sx, sy] = pa(m[0] + 0.0008, m[1] + 0.0008);
        const [dx, dy] = pa(-5.3555 + rnd(`d${i}`) * 0.004, 36.128 + rnd(`e${i}`) * 0.016);
        const ciclo = 6 + rnd(`c${i}`) * 3;
        let q = ((t + rnd(`o${i}`) * ciclo) % ciclo) / ciclo;
        if (vuelta) q = 1 - q;
        const d1 = Math.hypot(gx - sx, gy - sy);
        const d2 = Math.hypot(dx - gx, dy - gy);
        const k = q * (d1 + d2);
        const [x, y] = k < d1 ? [sx + ((gx - sx) * k) / d1, sy + ((gy - sy) * k) / d1] : [gx + ((dx - gx) * (k - d1)) / d2, gy + ((dy - gy) * (k - d1)) / d2];
        const cola = k > d1 - 60 && k < d1 + 20 ? 1 : 0;
        return <circle key={i} cx={x + (rnd(`j${i}`) - 0.5) * 14 * (1 - cola)} cy={y} r={3.6} fill={color} stroke={P.carbon} strokeWidth={0.8} />;
      })}
    </g>
  );
};

/* ---------- Mapa de España ---------- */

export const pe = (lon: number, lat: number): [number, number] => [40 + (lon + 9.6) * 79, 470 + (44.2 - lat) * 103];
const ESPANA: [number, number][] = [
  [-8.87, 41.87], [-8.9, 42.1], [-8.85, 42.5], [-9.1, 42.9], [-9.3, 43.15], [-8.4, 43.4], [-7.9, 43.75], [-7.1, 43.55], [-5.9, 43.6], [-4.5, 43.4], [-3.8, 43.48], [-3.0, 43.35], [-1.8, 43.38],
  [-1.4, 43.25], [-0.7, 42.9], [0.0, 42.7], [0.7, 42.85], [1.45, 42.45], [2.2, 42.4], [3.17, 42.43], [3.3, 42.32], [3.2, 41.9], [2.8, 41.65], [2.2, 41.35], [1.2, 41.1], [0.8, 40.7],
  [0.0, 40.05], [-0.3, 39.45], [0.2, 38.8], [-0.5, 38.3], [-0.75, 37.6], [-1.6, 37.2], [-2.0, 36.75], [-2.9, 36.75], [-4.4, 36.7], [-5.0, 36.45], [-5.35, 36.16], [-5.45, 36.07], [-5.6, 36.0],
  [-6.0, 36.2], [-6.3, 36.5], [-6.45, 36.8], [-6.9, 37.15], [-7.4, 37.18], [-7.5, 37.6], [-7.25, 38.0], [-7.1, 38.4], [-7.0, 38.8], [-7.3, 39.4], [-7.0, 39.7], [-6.9, 40.2], [-6.85, 40.6],
  [-6.9, 41.0], [-6.55, 41.35], [-6.2, 41.6], [-6.6, 41.95], [-7.2, 41.88], [-7.9, 41.85], [-8.2, 42.1],
];
export const D_ESPANA = ESPANA.map(([lo, la], i) => `${i ? "L" : "M"} ${pe(lo, la)[0].toFixed(1)} ${pe(lo, la)[1].toFixed(1)}`).join(" ") + " Z";
export const CIUDADES = {
  madrid: pe(-3.7, 40.42),
  barcelona: pe(2.17, 41.39),
  valencia: pe(-0.38, 39.47),
  sevilla: pe(-5.98, 37.39),
  malaga: pe(-4.42, 36.72),
  zaragoza: pe(-0.88, 41.65),
  valladolid: pe(-4.72, 41.65),
  coruna: pe(-8.4, 43.37),
  bilbao: pe(-2.93, 43.26),
  cordoba: pe(-4.78, 37.88),
  bobadilla: pe(-4.72, 37.04),
  algeciras: pe(-5.45, 36.13),
  laLinea: pe(-5.35, 36.17),
  alicante: pe(-0.48, 38.35),
} as const;

/* ---------- Gran Vía (Madrid) ---------- */

/** Edificio Metrópolis: fachada curva, cúpula de pizarra con nervios dorados y la Victoria alada. */
export const Metropolis: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-230} y={-620} width={460} height={620} fill="#EDE7DA" {...T} strokeWidth={4} />
    <rect x={-230} y={-620} width={460} height={620} fill="url(#tramaFina)" opacity={0.06} />
    {[-170, -60, 60, 170].map((cx) => (
      <g key={cx}>
        <rect x={cx - 22} y={-560} width={44} height={260} fill="#E2DACA" stroke={P.carbon} strokeWidth={2} />
        <rect x={cx - 30} y={-300} width={60} height={20} fill="#D6CCB8" stroke={P.carbon} strokeWidth={2} />
      </g>
    ))}
    {Array.from({ length: 3 }).map((_, k) =>
      Array.from({ length: 4 }).map((__, i) => <rect key={`${k}${i}`} x={-200 + i * 110 + 20} y={-260 + k * 80} width={50} height={56} rx={6} fill="#3B4560" stroke={P.carbon} strokeWidth={2} />),
    )}
    <rect x={-250} y={-640} width={500} height={30} fill="#D6CCB8" {...T} />
    {/* tambor y estatuas */}
    <rect x={-170} y={-760} width={340} height={120} fill="#E6DECD" {...T} />
    {[-130, -45, 45, 130].map((cx) => (
      <g key={cx}>
        <rect x={cx - 14} y={-750} width={28} height={100} fill="#D9CFBC" stroke={P.carbon} strokeWidth={2} />
        <circle cx={cx} cy={-775} r={12} fill="#B7AD99" stroke={P.carbon} strokeWidth={2} />
      </g>
    ))}
    {/* cúpula */}
    <path d="M -175 -760 C -175 -930 175 -930 175 -760 Z" fill="#222634" {...T} strokeWidth={4} />
    {[-120, -60, 0, 60, 120].map((cx) => (
      <path key={cx} d={`M ${cx} -760 C ${cx * 0.7} -850 ${cx * 0.35} -880 0 -890`} stroke="#D4A63C" strokeWidth={5} fill="none" />
    ))}
    <rect x={-175} y={-772} width={350} height={14} fill="#D4A63C" stroke={P.carbon} strokeWidth={2} />
    <rect x={-20} y={-930} width={40} height={50} fill="#D4A63C" stroke={P.carbon} strokeWidth={2} />
    {/* Victoria alada (silueta) */}
    <g transform="translate(0 -935)" fill="#D4A63C" stroke={P.carbon} strokeWidth={2}>
      <path d="M -8 0 L -6 -80 C -6 -96 6 -96 6 -80 L 8 0 Z" />
      <circle cx={0} cy={-104} r={11} />
      <path d="M -4 -80 C -60 -120 -90 -150 -96 -180 C -70 -150 -40 -120 -2 -92 Z" />
      <path d="M 4 -80 C 60 -120 90 -150 96 -180 C 70 -150 40 -120 2 -92 Z" />
      <path d="M 6 -84 L 34 -120 L 38 -114 L 10 -78 Z" />
    </g>
  </g>
);

/** Fachadas madrileñas de la Gran Vía (cornisas, miradores, cúpulas). */
export const FachadaMadrid: React.FC<{ readonly x: number; readonly y: number; readonly ancho: number; readonly alto: number; readonly semilla: string; readonly cupula?: boolean }> = ({ x, y, ancho, alto, semilla, cupula = false }) => {
  const color = ["#E9DFCB", "#DCCDB2", "#E4D6C0", "#D2C3A8", "#EFE6D6"][Math.floor(rnd(semilla) * 5)];
  const plantas = Math.floor(alto / 110);
  const cols = Math.max(2, Math.floor(ancho / 90));
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-alto} width={ancho} height={alto} fill={color} {...T} />
      <rect x={-8} y={-alto - 22} width={ancho + 16} height={22} fill="#C9BBA0" {...T} strokeWidth={2.5} />
      {cupula ? <path d={`M ${ancho * 0.2} ${-alto - 22} C ${ancho * 0.2} ${-alto - 160} ${ancho * 0.8} ${-alto - 160} ${ancho * 0.8} ${-alto - 22} Z`} fill="#3A4152" {...T} /> : null}
      {Array.from({ length: plantas }).map((_, k) =>
        Array.from({ length: cols }).map((__, i) => (
          <g key={`${k}${i}`}>
            <rect x={(ancho / cols) * i + ancho / cols / 2 - 20} y={-alto + 30 + k * 110} width={40} height={62} fill="#4A5570" stroke={P.carbon} strokeWidth={2} />
            <rect x={(ancho / cols) * i + ancho / cols / 2 - 28} y={-alto + 92 + k * 110} width={56} height={8} fill="#BFB196" />
          </g>
        )),
      )}
      <rect x={0} y={-90} width={ancho} height={90} fill="#3E3A36" opacity={0.85} />
    </g>
  );
};

/* ---------- Paseo de Gracia (Barcelona) ---------- */

/** Casa Batlló: fachada ondulada con mosaico, balcones-máscara, columnas óseas y tejado de escamas. */
export const CasaBatllo: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -230 0 L -230 -760 C -200 -790 -160 -770 -120 -800 C -60 -840 0 -800 60 -830 C 120 -860 170 -820 230 -800 L 230 0 Z" fill="url(#mosaico)" {...T} strokeWidth={5} />
    {/* tejado de escamas */}
    <path d="M -230 -760 C -160 -880 -40 -960 60 -950 C 150 -940 210 -880 230 -800 C 160 -830 80 -880 0 -860 C -80 -840 -170 -790 -230 -760 Z" fill="#3E8C80" {...T} strokeWidth={4} />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M ${-180 + i * 44} ${-820 - Math.sin(i / 2.5) * 70} a 22 22 0 0 1 44 0`} fill={i % 2 ? "#D66A4E" : "#E2B25A"} stroke={P.carbon} strokeWidth={2} />
    ))}
    {/* torre con la cruz */}
    <rect x={-210} y={-930} width={46} height={170} rx={20} fill="#E7D9BE" {...T} strokeWidth={3} />
    <circle cx={-187} cy={-950} r={26} fill="#C9A24A" {...T} strokeWidth={3} />
    <path d="M -187 -990 L -187 -920 M -210 -955 L -164 -955" stroke={P.carbon} strokeWidth={5} />
    {/* balcones-máscara */}
    {Array.from({ length: 4 }).map((_, k) =>
      [-130, 0, 130].map((cx) => (
        <g key={`${k}${cx}`} transform={`translate(${cx + (k % 2) * 14} ${-650 + k * 120})`}>
          <path d="M -46 0 C -46 -30 46 -30 46 0 L 40 40 C 20 52 -20 52 -40 40 Z" fill="#EFE8D8" {...T} strokeWidth={3} />
          <ellipse cx={-18} cy={4} rx={10} ry={13} fill="#2B2E3A" />
          <ellipse cx={18} cy={4} rx={10} ry={13} fill="#2B2E3A" />
          <rect x={-34} y={44} width={68} height={60} rx={10} fill="#3B4560" />
        </g>
      )),
    )}
    {/* planta noble con columnas óseas */}
    <path d="M -230 -150 C -150 -200 -80 -170 0 -200 C 80 -170 150 -200 230 -150 L 230 0 L -230 0 Z" fill="#D9CDB1" {...T} strokeWidth={4} />
    {[-170, -85, 0, 85, 170].map((cx) => (
      <path key={cx} d={`M ${cx - 10} 0 C ${cx - 18} -60 ${cx + 12} -100 ${cx - 4} -170 L ${cx + 8} -170 C ${cx + 22} -100 ${cx - 6} -60 ${cx + 10} 0 Z`} fill="#EFE8D8" stroke={P.carbon} strokeWidth={2.5} />
    ))}
  </g>
);

/** Casa Amatller (vecina): fachada escalonada con esgrafiado. */
export const CasaAmatller: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -200 0 L -200 -700 L -150 -700 L -150 -760 L -100 -760 L -100 -820 L -50 -820 L -50 -880 L 50 -880 L 50 -820 L 100 -820 L 100 -760 L 150 -760 L 150 -700 L 200 -700 L 200 0 Z" fill="#E9C8B0" {...T} strokeWidth={4} />
    <path d="M -200 -700 L 200 -700 L 200 -500 L -200 -500 Z" fill="url(#rayado)" opacity={0.15} />
    {Array.from({ length: 4 }).map((_, k) =>
      [-120, 0, 120].map((cx) => <rect key={`${k}${cx}`} x={cx - 26} y={-620 + k * 140} width={52} height={90} rx={4} fill="#3B4560" stroke={P.carbon} strokeWidth={2} />),
    )}
  </g>
);

/** Farola-banco modernista del Paseo de Gracia. */
export const FarolaGracia: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -90 0 C -90 -40 90 -40 90 0 Z" fill="#E8E2D6" {...T} strokeWidth={3} />
    <path d="M -4 -30 C -10 -160 10 -260 0 -380" stroke="#26303A" strokeWidth={10} fill="none" />
    <path d="M 0 -320 C 40 -330 60 -360 70 -390 M 0 -320 C -40 -330 -60 -360 -70 -390" stroke="#26303A" strokeWidth={7} fill="none" />
    {[-70, 70, 0].map((cx) => (
      <circle key={cx} cx={cx} cy={cx === 0 ? -390 : -396} r={14} fill="#F6E7B8" stroke="#26303A" strokeWidth={3} />
    ))}
  </g>
);

/* ---------- Plató y atriles ---------- */

/** Plató de tertulia: pantallas con banderas, mesa curva y focos. */
export const Plato: React.FC<{ readonly frame: number }> = ({ frame }) => (
  <g>
    <rect width={1080} height={1920} fill="#141B33" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${70 + i * 330} 360)`}>
        <rect width={290} height={200} fill="#20325F" stroke="#4B6BB0" strokeWidth={4} />
        {i === 1 ? (
          <g>
            <rect x={20} y={30} width={250} height={140} fill="#C8312B" />
            <rect x={20} y={65} width={250} height={70} fill="#F0C33C" />
          </g>
        ) : (
          <g>
            <rect x={20} y={30} width={250} height={140} fill="#23408E" />
            <path d="M 20 30 L 270 170 M 270 30 L 20 170" stroke={P.blanco} strokeWidth={22} />
            <path d="M 20 30 L 270 170 M 270 30 L 20 170" stroke="#C8312B" strokeWidth={8} />
            <path d="M 145 30 L 145 170 M 20 100 L 270 100" stroke={P.blanco} strokeWidth={34} />
            <path d="M 145 30 L 145 170 M 20 100 L 270 100" stroke="#C8312B" strokeWidth={18} />
          </g>
        )}
        <rect width={290} height={200} fill="#000" opacity={0.15 + 0.1 * Math.sin(frame / 4 + i)} />
      </g>
    ))}
    {[200, 540, 880].map((x, i) => (
      <path key={x} d={`M ${x} 0 L ${x - 140} 900 L ${x + 140} 900 Z`} fill="#BFD4FF" opacity={0.07 + 0.03 * Math.sin(frame / 9 + i)} />
    ))}
    <path d="M -100 1500 Q 540 1300 1180 1500 L 1180 1580 Q 540 1380 -100 1580 Z" fill="#2B3B66" {...T} strokeWidth={4} />
    <path d="M -100 1580 Q 540 1380 1180 1580 L 1180 1920 L -100 1920 Z" fill="#1F2B4D" />
  </g>
);

/** Atril con micrófono y un panel de color. */
export const Atril: React.FC<{ readonly x: number; readonly y: number; readonly color: string; readonly escala?: number }> = ({ x, y, color, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -120 -260 L 120 -260 L 90 0 L -90 0 Z" fill={color} {...T} strokeWidth={5} />
    <path d="M -140 -290 L 140 -290 L 120 -255 L -120 -255 Z" fill="#2A2F3D" {...T} strokeWidth={4} />
    <path d="M 0 -290 C 0 -340 30 -360 50 -380" stroke={P.carbon} strokeWidth={6} fill="none" />
    <ellipse cx={56} cy={-388} rx={14} ry={20} fill={P.carbon} />
  </g>
);

/* ---------- Ciudad de noche ---------- */

/** Ventanas encendidas de la ciudad vista desde arriba (al fondo, el Peñón). */
export const LucesCiudad: React.FC<{ readonly y0: number; readonly n?: number; readonly frame: number; readonly calidez?: number }> = ({ y0, n = 260, frame, calidez = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = rnd(`lx${i}`) * 1200 - 60;
      const y = y0 + Math.pow(rnd(`ly${i}`), 0.8) * 700;
      const tw = 0.7 + 0.3 * Math.sin(frame / (10 + (i % 7)) + i);
      return <rect key={i} x={x} y={y} width={6 + (y - y0) / 120} height={5 + (y - y0) / 160} fill={calidez > 0.5 ? "#FFD27A" : "#E8EDF5"} opacity={tw} />;
    })}
  </g>
);
