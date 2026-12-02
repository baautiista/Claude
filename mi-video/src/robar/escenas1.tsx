/**
 * Escenas 1–5: el gancho, el tren, la autovía, los 19 km² y los fondeaderos.
 */
import { interpolate, random, useCurrentFrame } from "remotion";
import { camara, Lienzo, type PropsEscena } from "./base";
import { Edificio, LUGARES, MapaCadiz, Mar, Mercante, Moneda, Palmera, Penon, proy } from "./Decorado";
import { clamp, F, lerp, P, prog, Rotulo, salto, Titular } from "./estilo";
import { Linense } from "./Personaje";

/* =====================================================================
   1 · EL GANCHO: la provincia señala a La Línea; la bolsa está vacía.
   ===================================================================== */

const Bocadillo: React.FC<{ readonly x: number; readonly y: number; readonly hacia: readonly [number, number]; readonly desde: number; readonly tam?: number; readonly giro?: number; readonly color?: string }> = ({ x, y, hacia, desde, tam = 1, giro = 0, color = P.blanco }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, desde, desde + 9, salto);
  const tiembla = Math.sin(frame * 1.7 + x) * 2 * (p > 0.9 ? 1 : 0);
  if (p <= 0) return null;
  const [hx, hy] = hacia;
  const ang = Math.atan2(hy - y, hx - x);
  const cola = `M ${Math.cos(ang + 0.5) * 70 * tam} ${Math.sin(ang + 0.5) * 50 * tam} L ${(hx - x) * 0.45} ${(hy - y) * 0.45} L ${Math.cos(ang - 0.5) * 70 * tam} ${Math.sin(ang - 0.5) * 50 * tam} Z`;
  return (
    <g transform={`translate(${x + tiembla} ${y}) rotate(${giro}) scale(${p})`}>
      <path d={cola} fill={P.tinta} transform="translate(6 6)" />
      <ellipse cx={6} cy={6} rx={120 * tam} ry={70 * tam} fill={P.tinta} />
      <path d={cola} fill={color} stroke={P.tinta} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={120 * tam} ry={70 * tam} fill={color} stroke={P.tinta} strokeWidth={5} filter="url(#tintaFina)" />
      <text x={0} y={18 * tam} textAnchor="middle" fontFamily={F.titular} fontSize={54 * tam} fill={P.tinta}>
        ¡ROBAN!
      </text>
    </g>
  );
};

export const Gancho: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const roba = w(1, "«roba»");
  const pero = w(2, "pero");
  const olvidado = w(2, "olvidado");
  const [lx, ly] = LUGARES.laLinea;
  const zoom = interpolate(frame, [0, roba, pero, pero + 22], [0.95, 1.05, 1.2, 9], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const cx = interpolate(frame, [0, pero, pero + 22], [500, 470, lx], clamp);
  const cy = interpolate(frame, [0, pero, pero + 22], [470, 520, ly], clamp);
  const corte = pero + 18;
  const voces: [number, number, number, number][] = [
    [LUGARES.jerez[0] - 40, LUGARES.jerez[1] - 60, 0, -6],
    [LUGARES.cadiz[0] + 60, LUGARES.cadiz[1] + 40, 5, 5],
    [LUGARES.arcos[0] + 120, LUGARES.arcos[1] - 40, 9, -3],
    [LUGARES.chiclana[0] + 120, LUGARES.chiclana[1] + 120, 13, 4],
    [LUGARES.algeciras[0] - 210, LUGARES.algeciras[1] - 120, 17, -5],
    [LUGARES.rota[0] + 70, LUGARES.rota[1] - 130, 21, 3],
    [LUGARES.jimena[0] + 130, LUGARES.jimena[1] - 20, 25, -4],
  ];
  const sube = prog(frame, corte, corte + 14, salto);
  const abre = prog(frame, olvidado, olvidado + 10);
  const polilla = frame - olvidado - 6;
  return (
    <Lienzo fondo={P.azul}>
      {frame < corte ? (
        <g transform={camara(cx, cy, zoom)}>
          <MapaCadiz tierra={P.amarillo} mar={P.azul} destacarLinea={prog(frame, 6, 18)} />
          {(
            [
              ["Jerez", LUGARES.jerez],
              ["Cádiz", LUGARES.cadiz],
              ["Algeciras", LUGARES.algeciras],
              ["Tarifa", LUGARES.tarifa],
            ] as const
          ).map(([n, [x, y]]) => (
            <text key={n} x={x + 10} y={y} fontFamily={F.condensada} fontWeight={700} fontSize={26} fill={P.tinta} opacity={0.7}>
              {n}
            </text>
          ))}
          <text x={lx + 26} y={ly - 10} fontFamily={F.titular} fontSize={30} fill={P.tinta}>
            LA LÍNEA
          </text>
          {voces.map(([x, y, dd, g], i) => (
            <Bocadillo key={i} x={x} y={y} hacia={[lx, ly]} desde={roba + dd - 6} tam={0.85} giro={g} color={i % 3 === 0 ? P.lima : P.blanco} />
          ))}
        </g>
      ) : (
        <g>
          <rect width={1080} height={1920} fill={P.azul} />
          <rect width={1080} height={1920} fill="url(#tramaBlanca)" opacity={0.08} />
          <circle cx={820} cy={430} r={140} fill={P.amarillo} />
          <circle cx={820} cy={430} r={140} fill="url(#trama)" opacity={0.15} />
          <Titular lineas={["TODO LO QUE", "A LA LÍNEA", "SE LE OLVIDÓ"]} x={70} y={330} tam={112} desde={olvidado - 8} paso={5} />
          <Penon x={-60} y={760} ancho={1200} tono="dia" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Edificio key={i} x={-20 + i * 230} y={1330} ancho={210} plantas={4 + ((i * 3) % 4)} color={[P.blanco, "#F1C48E", P.crema, "#E9A27F", P.blanco][i]} semilla={`g${i}`} />
          ))}
          <Palmera x={150} y={1330} alto={300} />
          <Palmera x={960} y={1330} alto={260} />
          <rect x={0} y={1330} width={1080} height={600} fill={P.cremaOscuro} />
          <rect x={0} y={1330} width={1080} height={600} fill="url(#trama)" opacity={0.08} />
          <path d="M 0 1330 L 1080 1330" stroke={P.tinta} strokeWidth={5} />
          <g opacity={prog(frame, olvidado + 4, olvidado + 12)}>
            <Titular lineas={["*ROBAR"]} x={540} y={790} tam={210} desde={olvidado + 4} ancla="middle" />
          </g>
          <g transform={`translate(0 ${(1 - sube) * 700})`}>
            <Linense x={540} y={1800} escala={1.22} expresion={abre > 0.6 ? "sorpresa" : "duda"} bolsa="abierta" apertura={abre} pose={{ cabeza: abre > 0.6 ? -8 : 4, mirada: abre > 0.6 ? 0 : -1 }} />
          </g>
          {polilla > 0 && polilla < 60 ? (
            <g transform={`translate(${540 + polilla * 6 + Math.sin(polilla / 3) * 30} ${1440 - polilla * 9})`}>
              <path d="M 0 0 C -16 -14 -26 -2 -18 6 C -10 10 -4 6 0 0 C 4 6 10 10 18 6 C 26 -2 16 -14 0 0 Z" fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={2.5} transform={`scale(1 ${0.6 + Math.abs(Math.sin(polilla))})`} />
            </g>
          ) : null}
        </g>
      )}
      <rect width={1080} height={1920} fill={P.blanco} opacity={interpolate(frame, [corte - 3, corte, corte + 6], [0, 0.85, 0], clamp)} />
    </Lienzo>
  );
};

/* =====================================================================
   2 · EL TREN QUE NUNCA LLEGA
   ===================================================================== */

const VIA_NORTE: [number, number][] = [
  [-5.3, 36.68],
  [-5.36, 36.6],
  [-5.42, 36.5],
  [-5.45, 36.43],
  [-5.42, 36.33],
  [-5.405, 36.225],
  [-5.44, 36.17],
  [-5.45, 36.13],
];

const Locomotora: React.FC<{ readonly x: number; readonly y: number; readonly giro: number; readonly escala?: number }> = ({ x, y, giro, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <rect x={-60} y={-18} width={120} height={36} rx={8} fill={P.terracota} stroke={P.tinta} strokeWidth={4} />
    <rect x={-40} y={-12} width={20} height={24} fill={P.blanco} stroke={P.tinta} strokeWidth={2} />
    <rect x={-6} y={-12} width={20} height={24} fill={P.blanco} stroke={P.tinta} strokeWidth={2} />
    <rect x={40} y={-14} width={18} height={28} fill={P.amarillo} stroke={P.tinta} strokeWidth={2} />
  </g>
);

export const Tren: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const vias = w(0, "vías");
  const anden = w(0, "tren,") + 14;
  const pts = VIA_NORTE.map(([lo, la]) => proy(lo, la));
  const dVia = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const largo = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const dib = prog(frame, vias - 6, vias + 20);
  const t = prog(frame, vias + 4, anden - 8);
  const idx = Math.min(pts.length - 2, Math.floor(t * (pts.length - 3)));
  const lt = t * (pts.length - 3) - idx;
  const tx = lerp(pts[idx][0], pts[idx + 1][0], lt);
  const ty = lerp(pts[idx][1], pts[idx + 1][1], lt);
  const giro = (Math.atan2(pts[idx + 1][1] - pts[idx][1], pts[idx + 1][0] - pts[idx][0]) * 180) / Math.PI;
  const [lx, ly] = LUGARES.laLinea;
  const [ex, ey] = LUGARES.estacion;
  const r = frame - anden;
  const ciclo = Math.max(0, r - 20);
  const dia = (Math.sin(ciclo / 6) + 1) / 2;
  const anos = Math.floor(ciclo / 12);
  const fin = d - 18;
  const hacia = prog(frame, fin, d);
  return (
    <Lienzo fondo={P.azul}>
      {frame < anden ? (
        <g transform={camara(lerp(560, 600, prog(frame, 0, anden)), 650, interpolate(frame, [0, anden], [1.7, 2.3], clamp), 860)}>
          <MapaCadiz tierra={P.crema} mar={P.mediterraneo} />
          <path d={dVia} fill="none" stroke={P.tinta} strokeWidth={7} strokeDasharray={`${largo * dib} ${largo}`} />
          <path d={dVia} fill="none" stroke={P.blanco} strokeWidth={3} strokeDasharray="6 8" opacity={dib} />
          <path d={`M ${ex} ${ey} L ${lx} ${ly}`} stroke={P.terracota} strokeWidth={4} strokeDasharray="5 9" opacity={prog(frame, anden - 30, anden - 15)} />
          <circle cx={ex} cy={ey} r={9} fill={P.tinta} />
          <text x={ex - 18} y={ey - 16} textAnchor="end" fontFamily={F.condensada} fontWeight={800} fontSize={20} fill={P.tinta}>
            ESTACIÓN SAN ROQUE–LA LÍNEA
          </text>
          <circle cx={lx} cy={ly} r={14} fill={P.lima} stroke={P.tinta} strokeWidth={3} />
          <text x={lx + 18} y={ly + 8} fontFamily={F.titular} fontSize={24} fill={P.tinta}>
            LA LÍNEA ?
          </text>
          <Locomotora x={tx} y={ty} giro={giro} escala={0.32} />
        </g>
      ) : (
        <g>
          <rect width={1080} height={1920} fill={P.profundo} />
          <rect width={1080} height={1920} fill={P.mediterraneo} opacity={dia} />
          <circle cx={540 + Math.cos(ciclo / 6) * 420} cy={520 - Math.sin(ciclo / 6) * 260} r={60} fill={dia > 0.5 ? P.amarillo : P.blanco} opacity={0.9} />
          <Penon x={420} y={700} ancho={760} tono={dia > 0.5 ? "dia" : "noche"} />
          <path d="M 0 1180 L 1080 1180 L 1080 1460 L 0 1460 Z" fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={5} />
          <path d="M 0 1180 L 1080 1180" stroke={P.amarillo} strokeWidth={12} />
          <rect x={0} y={1460} width={1080} height={460} fill="#6B6255" />
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x={i * 80} y={1500} width={22} height={170} fill="#5A3F2A" opacity={0.85} />
          ))}
          {[1520, 1640].map((yy) => (
            <path key={yy} d={`M -20 ${yy} L 1100 ${yy}`} stroke={P.tinta} strokeWidth={9} />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={`m${i}`} d={`M ${60 + i * 105} 1680 q -10 -50 0 -${50 + (anos % 5) * 8} M ${70 + i * 105} 1680 q 15 -30 25 -${40 + (anos % 4) * 6}`} stroke={P.verdePenon} strokeWidth={6} fill="none" opacity={Math.min(1, ciclo / 40)} />
          ))}
          <g transform="translate(540 930)">
            <rect x={-12} y={0} width={24} height={250} fill={P.gris} stroke={P.tinta} strokeWidth={4} />
            <rect x={-330} y={-74} width={660} height={110} fill="#3E4447" stroke={P.tinta} strokeWidth={5} filter="url(#tintaFina)" />
            <rect x={-330} y={-74} width={16} height={110} fill={P.verdePenon} />
            <text x={10} y={-6} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={58} fill={P.blanco} letterSpacing={2}>
              LA LÍNEA DE LA CONCEPCIÓN
            </text>
          </g>
          <g transform="translate(860 840)">
            <circle r={70} fill={P.blanco} stroke={P.tinta} strokeWidth={6} />
            <line x1={0} y1={0} x2={Math.sin(ciclo / 2) * 52} y2={-Math.cos(ciclo / 2) * 52} stroke={P.tinta} strokeWidth={5} strokeLinecap="round" />
            <line x1={0} y1={0} x2={Math.sin(ciclo / 24) * 36} y2={-Math.cos(ciclo / 24) * 36} stroke={P.terracota} strokeWidth={7} strokeLinecap="round" />
          </g>
          <g opacity={prog(frame, anden + 24, anden + 34)}>
            <text x={80} y={1080} fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.blanco}>
              ESPERANDO…
            </text>
            <text x={80} y={1150} fontFamily={F.titular} fontSize={70} fill={P.lima}>
              {anos === 1 ? "1 AÑO" : `${anos} AÑOS`}
            </text>
          </g>
          <path d="M 640 1180 L 640 1110 L 1000 1110 L 1000 1180" fill="none" stroke={P.tinta} strokeWidth={8} />
          <rect x={630} y={1090} width={380} height={24} fill={P.terracota} stroke={P.tinta} strokeWidth={4} />
          <path d={`M 1000 1090 L ${1000 - Math.min(80, ciclo)} 1090 M 1000 1090 L 1000 ${1090 - Math.min(60, ciclo * 0.8)} M 1000 1090 L ${1000 - Math.min(56, ciclo * 0.7)} ${1090 - Math.min(42, ciclo * 0.55)}`} stroke={P.blanco} strokeWidth={2} opacity={0.8} />
          <Linense x={420} y={1430} escala={1.05} expresion={anos > 2 ? "triste" : "duda"} bolsa="mano" pose={{ hombroI: 70, codoI: 80, cabeza: -10, mirada: -1 }} />
          <Titular lineas={["SIN ESTACIÓN", "*DE TREN"]} x={540} y={300} tam={110} desde={anden + 30} ancla="middle" giro={-3} />
        </g>
      )}
      {hacia > 0 ? (
        <g opacity={hacia}>
          <path d={`M ${540 - 30 - hacia * 400} 1920 L ${540 - 8 - hacia * 160} 0 L ${540 + 8 + hacia * 160} 0 L ${540 + 30 + hacia * 400} 1920 Z`} fill="#3A3A3F" />
          <path d="M 540 1920 L 540 0" stroke={P.blanco} strokeWidth={10} strokeDasharray="70 60" opacity={hacia} />
        </g>
      ) : null}
    </Lienzo>
  );
};

/* =====================================================================
   3 · LA AUTOVÍA: recta hacia todas partes, laberinto al llegar a La Línea
   ===================================================================== */

/** Contorno ilustrado del término municipal de La Línea (istmo entre la bahía y el Mediterráneo). */
export const D_TERMINO = "M 330 360 C 420 330 600 330 740 350 L 760 520 C 770 700 800 900 790 1100 C 785 1250 760 1380 720 1480 L 380 1480 C 360 1380 340 1250 330 1100 C 320 900 290 700 300 520 Z";

export const Autovia: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const directa = w(0, "directa");
  const suelo = w(0, "suelo");
  const crecer = w(0, "crecer.");
  const cenital = suelo - 8;
  const avance = frame * 22;
  return (
    <Lienzo fondo={P.mediterraneo}>
      {frame < cenital ? (
        <g>
          <rect width={1080} height={760} fill="url(#cieloDia)" />
          <path d="M 0 700 C 200 600 380 640 540 610 C 700 580 860 620 1080 600 L 1080 760 L 0 760 Z" fill={P.verdePenon} opacity={0.75} />
          <path d="M 0 760 L 1080 760 L 1080 1920 L 0 1920 Z" fill="#C9B98C" />
          <path d="M 0 760 L 1080 760 L 1080 1920 L 0 1920 Z" fill="url(#tramaFina)" opacity={0.08} />
          <path d="M 470 760 L 610 760 L 1180 1920 L -100 1920 Z" fill="#3A3A3F" />
          {Array.from({ length: 12 }).map((_, i) => {
            const k = ((i * 160 + avance) % 1920) / 1920;
            const y = 760 + k * k * 1160;
            return <rect key={i} x={540 - 4 - k * 12} y={y} width={8 + k * 24} height={20 + k * 110} fill={P.blanco} />;
          })}
          {[0, 1, 2].map((i) => {
            const k = ((frame * 0.03 + i * 0.37) % 1) ** 2;
            return (
              <g key={i} transform={`translate(${540 + (i - 1) * 260 * k + 60 * k} ${770 + k * 1100}) scale(${0.1 + k * 1.6})`}>
                <rect x={-60} y={-40} width={120} height={60} rx={14} fill={[P.terracota, P.blanco, P.amarillo][i]} stroke={P.tinta} strokeWidth={4} />
                <rect x={-44} y={-36} width={88} height={22} rx={6} fill={P.profundo} />
                <rect x={-56} y={14} width={20} height={14} fill={P.tinta} />
                <rect x={36} y={14} width={20} height={14} fill={P.tinta} />
              </g>
            );
          })}
          <g transform="translate(760 560)" opacity={prog(frame, 0, 10)}>
            <rect x={-6} y={0} width={12} height={300} fill={P.gris} />
            <rect x={-200} y={-150} width={400} height={170} fill={P.azul} stroke={P.blanco} strokeWidth={6} />
            <text x={0} y={-84} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={50} fill={P.blanco}>
              La Línea
            </text>
            <path d={`M -60 -30 C -20 -60 ${10 + Math.sin(frame / 3) * 30} 10 40 -40 C 60 -70 80 -10 100 -30`} stroke={P.blanco} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
          <g opacity={prog(frame, directa, directa + 16)}>
            <path d="M 540 760 C 500 700 620 680 580 640 C 540 600 460 640 470 590 C 480 540 600 560 600 510 C 600 470 520 470 540 430" fill="none" stroke="#3A3A3F" strokeWidth={28} strokeLinecap="round" />
            <circle cx={470} cy={590} r={34} fill="none" stroke="#3A3A3F" strokeWidth={22} />
            <circle cx={600} cy={510} r={26} fill="none" stroke="#3A3A3F" strokeWidth={18} />
            {[
              [520, 690],
              [610, 620],
              [445, 640],
            ].map(([x, y], i) => (
              <path key={i} d={`M ${x} ${y} l -10 22 l 20 0 Z`} fill={P.terracota} stroke={P.tinta} strokeWidth={2} />
            ))}
            <g transform="translate(330 640) rotate(-6)">
              <rect x={-80} y={-30} width={160} height={50} fill={P.amarillo} stroke={P.tinta} strokeWidth={4} />
              <text x={0} y={8} textAnchor="middle" fontFamily={F.titular} fontSize={30} fill={P.tinta}>
                DESVÍO
              </text>
            </g>
          </g>
          <g transform={`translate(0 ${(1 - prog(frame, directa - 10, directa + 6, salto)) * 800})`}>
            <Linense x={540} y={1800} escala={1.15} expresion="duda" bolsa="mano" pose={{ hombroI: 80, codoI: 40, hombroD: 80, codoD: 40, cabeza: 6 }} />
            <g transform={`translate(540 1150) scale(${0.3 + prog(frame, directa, directa + 14) * 0.7} 1) rotate(-3)`}>
              <rect x={-420} y={-230} width={840} height={420} fill={P.blanco} stroke={P.tinta} strokeWidth={5} />
              {[-280, -140, 0, 140, 280].map((x) => (
                <line key={x} x1={x} y1={-230} x2={x} y2={190} stroke={P.tinta} strokeWidth={2} opacity={0.3} />
              ))}
              <path d="M -380 140 C -200 100 -260 -80 -60 -60 C 120 -40 40 120 200 80 C 300 50 260 -120 360 -180" stroke={P.terracota} strokeWidth={10} fill="none" strokeDasharray="20 14" />
              <path d="M -380 -160 C -300 -100 -320 60 -200 40 C -60 20 -120 -180 40 -150" stroke={P.azul} strokeWidth={8} fill="none" />
              <circle cx={360} cy={-180} r={18} fill={P.lima} stroke={P.tinta} strokeWidth={3} />
              <text x={330} y={-210} textAnchor="end" fontFamily={F.condensada} fontWeight={800} fontSize={34} fill={P.tinta}>
                ¿POR DÓNDE?
              </text>
            </g>
          </g>
        </g>
      ) : (
        <g>
          <Mar y={0} alto={1920} color={P.mediterraneo} />
          <path d={D_TERMINO} fill={P.crema} stroke={P.tinta} strokeWidth={6} strokeDasharray="3000" strokeDashoffset={3000 * (1 - prog(frame, cenital, cenital + 20))} />
          <path d={D_TERMINO} fill={P.crema} opacity={prog(frame, cenital + 10, cenital + 22)} />
          <path d="M 360 1490 L 740 1490" stroke={P.terracota} strokeWidth={10} strokeDasharray="20 12" opacity={prog(frame, cenital + 12, cenital + 20)} />
          <path d="M 320 350 L 750 345" stroke={P.tinta} strokeWidth={6} strokeDasharray="14 10" opacity={prog(frame, cenital + 12, cenital + 20)} />
          <Penon x={380} y={1500} ancho={360} />
          {Array.from({ length: 36 }).map((_, i) => {
            const col = i % 6;
            const fila = Math.floor(i / 6);
            const crece = prog(frame, crecer - 6 + i * 0.6, crecer + 8 + i * 0.6, salto);
            const empuje = interpolate(frame, [crecer + 14, crecer + 22, crecer + 30], [0, 1, 0], clamp);
            const x = 350 + col * 66 + (col === 0 ? -empuje * 16 : col === 5 ? empuje * 16 : 0);
            const y = 420 + fila * 170;
            return <rect key={i} x={x} y={y} width={52 * crece} height={130 * crece} fill={[P.blanco, "#F1C48E", "#E9A27F", P.crema][i % 4]} stroke={P.tinta} strokeWidth={3} />;
          })}
          <Rotulo texto="EL MAR" x={140} y={900} desde={crecer + 18} giro={-4} ancla="middle" />
          <Rotulo texto="EL MAR" x={940} y={1000} desde={crecer + 20} giro={4} ancla="middle" />
          <Rotulo texto="LA FRONTERA" x={540} y={1600} desde={crecer + 22} fondo={P.terracota} color={P.blanco} ancla="middle" />
          <Rotulo texto="SAN ROQUE" x={540} y={290} desde={crecer + 24} ancla="middle" giro={1} />
        </g>
      )}
    </Lienzo>
  );
};

/* =====================================================================
   4 · 19 KM²: cuadrícula isométrica; una celda = 1 km²
   ===================================================================== */

const iso = (i: number, j: number, c = 26, x0 = 540, y0 = 600) => [x0 + (i - j) * c, y0 + (i + j) * c * 0.55] as const;

const Celda: React.FC<{ readonly i: number; readonly j: number; readonly c: number; readonly x0: number; readonly y0: number; readonly color: string; readonly alto?: number; readonly techo?: string }> = ({ i, j, c, x0, y0, color, alto = 0, techo }) => {
  const [x, y] = iso(i, j, c, x0, y0);
  const h = c * 0.55;
  const suelo = `M ${x} ${y - h} L ${x + c} ${y} L ${x} ${y + h} L ${x - c} ${y} Z`;
  if (alto <= 0) return <path d={suelo} fill={color} stroke={P.tinta} strokeWidth={1.4} />;
  return (
    <g>
      <path d={suelo} fill={color} stroke={P.tinta} strokeWidth={1.4} />
      <path d={`M ${x - c * 0.7} ${y} L ${x} ${y + h * 0.7} L ${x} ${y + h * 0.7 - alto} L ${x - c * 0.7} ${y - alto} Z`} fill={techo ?? P.blanco} stroke={P.tinta} strokeWidth={1.6} />
      <path d={`M ${x} ${y + h * 0.7} L ${x + c * 0.7} ${y} L ${x + c * 0.7} ${y - alto} L ${x} ${y + h * 0.7 - alto} Z`} fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={1.6} />
      <path d={`M ${x} ${y - h * 0.7 - alto} L ${x + c * 0.7} ${y - alto} L ${x} ${y + h * 0.7 - alto} L ${x - c * 0.7} ${y - alto} Z`} fill={techo ?? P.blanco} stroke={P.tinta} strokeWidth={1.6} />
    </g>
  );
};

export const Suelo: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const diecinueve = w(0, "19");
  const otros = w(1, "otros");
  const diez = w(1, "diez");
  const hoteles = w(1, "hoteles");
  const arcas = w(1, "arcas.");
  const alejar = prog(frame, otros - 4, diez + 10);
  const z = lerp(1.6, 0.62, alejar);
  const cx = lerp(540, 620, alejar);
  const cy = lerp(1020, 960, alejar);
  const linea: [number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if (!(i === 3 && j === 4)) linea.push([i, j]);
  const cuenta = Math.round(interpolate(frame, [diecinueve - 10, diecinueve + 14], [0, 19], clamp));
  const C = 34;
  return (
    <Lienzo fondo={P.crema}>
      <rect width={1080} height={1920} fill="url(#tramaAzul)" opacity={0.08} />
      <g transform={camara(cx, cy, z, 980)}>
        <path d="M -400 600 L 540 1100 L 540 1700 L -400 1300 Z" fill={P.mediterraneo} opacity={0.85} />
        <path d="M 1480 600 L 540 1100 L 540 1700 L 1480 1300 Z" fill={P.mediterraneo} opacity={0.85} />
        {Array.from({ length: 190 }).map((_, k) => {
          const i = 6 + (k % 10);
          const j = -14 + Math.floor(k / 10);
          const aparece = prog(frame, diez - 6 + (k % 19) * 0.6, diez + 6 + (k % 19) * 0.6);
          if (aparece <= 0) return null;
          const hotel = random(`h${k}`) > 0.78 && frame > hoteles;
          return <Celda key={k} i={i} j={j} c={C} x0={540} y0={1000} color={random(`v${k}`) > 0.5 ? "#C9D69A" : "#D9E3A8"} alto={hotel ? 40 + random(`a${k}`) * 70 : 0} techo={P.blanco} />;
        })}
        {linea.map(([i, j], k) => (
          <Celda key={`l${k}`} i={i} j={j} c={C} x0={540} y0={1000} color={P.terracota} alto={frame > diecinueve - 10 + k ? 22 + random(`ll${k}`) * 34 : 0} techo={[P.blanco, "#F1C48E", "#E9A27F"][k % 3]} />
        ))}
        <g transform={`translate(${iso(1, 6, C, 540, 1000)[0] + 40} ${iso(1, 6, C, 540, 1000)[1]})`} opacity={prog(frame, hoteles - 10, hoteles)}>
          <path d="M 0 0 L 0 -220 L 150 -220" stroke={P.amarillo} strokeWidth={10} fill="none" />
          <line x1={120 + Math.sin(frame / 8) * 20} y1={-220} x2={120 + Math.sin(frame / 8) * 20} y2={-120} stroke={P.tinta} strokeWidth={3} />
          <rect x={98 + Math.sin(frame / 8) * 20} y={-120} width={44} height={60} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
          <text x={120} y={-240} textAnchor="middle" fontFamily={F.titular} fontSize={30} fill={P.tinta}>
            ¿DÓNDE?
          </text>
        </g>
        <g transform={`translate(${iso(12, -10, C, 540, 1000)[0]} ${iso(12, -10, C, 540, 1000)[1] - 60})`} opacity={prog(frame, arcas - 20, arcas - 10)}>
          <rect x={-90} y={-60} width={180} height={110} fill="#8A5A34" stroke={P.tinta} strokeWidth={5} />
          <path d="M -90 -60 C -90 -120 90 -120 90 -60 Z" fill="#9B6A40" stroke={P.tinta} strokeWidth={5} transform={`rotate(${-prog(frame, arcas - 16, arcas - 6) * 40} -90 -60)`} />
          {Array.from({ length: 8 }).map((_, i) => {
            const tt = (frame - arcas + 14 - i * 3) / 14;
            return tt > 0 && tt < 1 ? <Moneda key={i} x={-40 + i * 12} y={-200 + tt * 150} r={16} giro={frame / 3 + i} /> : null;
          })}
        </g>
      </g>
      <g transform={`translate(${lerp(540, 300, alejar)} ${lerp(470, 300, alejar)}) scale(${lerp(1, 0.6, alejar)})`}>
        <text x={8} y={8} textAnchor="middle" fontFamily={F.titular} fontSize={230} fill={P.tinta}>
          {cuenta} KM²
        </text>
        <text x={0} y={0} textAnchor="middle" fontFamily={F.titular} fontSize={230} fill={P.lima} stroke={P.tinta} strokeWidth={4}>
          {cuenta} KM²
        </text>
        <text x={0} y={70} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={54} fill={P.tinta}>
          ENTRE EL MAR Y UNA FRONTERA
        </text>
      </g>
      <g opacity={prog(frame, diez, diez + 10)}>
        <Titular lineas={["×10"]} x={800} y={560} tam={170} desde={diez} ancla="middle" color={P.azul} />
        <Rotulo texto="UNA CELDA = 1 KM²" x={540} y={1380} desde={diez + 10} ancla="middle" fondo={P.blanco} giro={0} tam={36} />
      </g>
    </Lienzo>
  );
};

/* =====================================================================
   5 · LOS FONDEADEROS: los barcos aquí, las tasas fuera
   ===================================================================== */

const TorreSocorrista: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -70 0 L -60 -120 L 60 -120 L 70 0 Z" fill={P.terracota} stroke={P.tinta} strokeWidth={4} />
    <rect x={-74} y={-200} width={148} height={80} fill={P.terracota} stroke={P.tinta} strokeWidth={4} />
    {[-50, -20, 10, 40].map((xx) => (
      <line key={xx} x1={xx} y1={-196} x2={xx} y2={-160} stroke={P.tinta} strokeWidth={3} />
    ))}
    <path d="M -110 -200 L 0 -260 L 110 -200 Z" fill="#9C3F2A" stroke={P.tinta} strokeWidth={4} />
    <rect x={-20} y={-80} width={40} height={60} fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={3} />
  </g>
);

export const Fondeaderos: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fondeaderos = w(0, "fondeaderos");
  const mercantes = w(1, "mercantes");
  const dinero = w(1, "dinero");
  const puerto = w(1, "puerto.");
  const entra = prog(frame, 0, 18);
  const barcos: [number, number, number, string][] = [
    [300, 1010, 0.55, "#7A2E28"],
    [760, 980, 0.45, "#2F3A4A"],
    [980, 1050, 0.6, "#8C3A2C"],
    [120, 1090, 0.7, "#2B2F36"],
    [560, 1120, 0.85, "#7A2E28"],
  ];
  const final = d - 16;
  return (
    <Lienzo fondo={P.mediterraneo}>
      <g transform={`translate(0 ${(1 - entra) * 300})`}>
        <rect width={1080} height={1000} fill="url(#cieloDia)" />
        <Penon x={560} y={620} ancho={620} espejo niebla={0.25} />
        <Mar y={940} alto={420} color={P.mar} />
        {barcos.map(([x, y, e, c], i) => (
          <g key={i} opacity={prog(frame, fondeaderos - 30 + i * 5, fondeaderos - 18 + i * 5)}>
            <Mercante x={x} y={y} escala={e} casco={c} fase={i} />
          </g>
        ))}
        <path d="M 0 1330 C 200 1300 500 1320 700 1300 C 880 1285 1000 1300 1080 1290 L 1080 1920 L 0 1920 Z" fill={P.arena} stroke={P.tinta} strokeWidth={4} />
        <path d="M 0 1330 C 200 1300 500 1320 700 1300 C 880 1285 1000 1300 1080 1290 L 1080 1920 L 0 1920 Z" fill="url(#tramaFina)" opacity={0.12} />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M ${40 + i * 90} ${1400 + (i % 3) * 30} q 10 -26 4 -46 M ${50 + i * 90} ${1400 + (i % 3) * 30} q 18 -20 26 -34`} stroke={P.verdePenon} strokeWidth={5} fill="none" />
        ))}
        <TorreSocorrista x={190} y={1420} escala={0.9} />
      </g>
      {frame > dinero - 4
        ? Array.from({ length: 22 }).map((_, i) => {
            const b = barcos[i % barcos.length];
            const t = (frame - dinero + 4 - i * 4) / 34;
            if (t < 0 || t > 1) return null;
            const x = lerp(b[0], 1180, t);
            const y = b[1] - 60 - Math.sin(t * Math.PI) * (420 + (i % 4) * 60);
            return <Moneda key={i} x={x} y={y} r={22} giro={frame / 2 + i} />;
          })
        : null}
      <g opacity={prog(frame, dinero, dinero + 10)}>
        <path d="M 1080 760 L 980 760 L 980 700 L 1080 700" fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={4} />
        <path d="M 1000 700 L 1000 560 L 1080 560 M 1040 560 L 1040 620" stroke={P.terracota} strokeWidth={8} fill="none" />
        <Rotulo texto="OTRO PUERTO →" x={1040} y={500} desde={dinero + 4} ancla="end" fondo={P.amarillo} giro={3} />
      </g>
      <g transform={`translate(0 ${(1 - prog(frame, mercantes - 20, mercantes, salto)) * 700})`}>
        <Linense x={620} y={1780} escala={1.05} expresion={frame > dinero + 20 ? "triste" : "ilusion"} bolsa="abierta" apertura={1} pose={{ cabeza: -14, mirada: 1 }} />
      </g>
      <Titular lineas={["FONDEADEROS"]} x={540} y={260} tam={120} desde={fondeaderos - 4} ancla="middle" color={P.blanco} />
      <g opacity={prog(frame, dinero, dinero + 8)}>
        <Titular lineas={["LOS BARCOS,", "AQUÍ."]} x={70} y={480} tam={86} desde={mercantes} color={P.blanco} />
        <Titular lineas={["LAS TASAS,", "*FUERA."]} x={1010} y={700} tam={86} desde={puerto - 30} ancla="end" />
      </g>
      {frame > final - 26 ? (
        <g transform={`translate(${interpolate(frame, [final - 26, d], [900, 540], clamp)} ${interpolate(frame, [final - 26, final - 10, d], [700, 1500, 1200], clamp)}) rotate(${frame * 12}) scale(${interpolate(frame, [final - 10, d], [1, 9], clamp)})`}>
          <Moneda x={0} y={0} r={26} />
        </g>
      ) : null}
    </Lienzo>
  );
};
