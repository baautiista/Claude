/**
 * Piezas ilustradas reutilizables: el Peñón (silueta real desde La Línea), mar, edificios linenses,
 * la iglesia de la Plaza de la Iglesia, barcos, fábricas, la frontera y el mapa de la provincia.
 */
import { random, useCurrentFrame } from "remotion";
import { P } from "./estilo";

const T = { stroke: P.tinta, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ---------- El Peñón ---------- */

/**
 * Silueta del Peñón vista desde el norte (La Línea / la frontera): flanco oeste empinado,
 * cumbre con antenas a la izquierda del centro, cara norte de caliza y la cresta que baja hacia el este.
 * Caja de 1000 × 560. `espejo` para vistas desde la playa de Levante.
 */
export const Penon: React.FC<{ readonly x: number; readonly y: number; readonly ancho: number; readonly espejo?: boolean; readonly tono?: "dia" | "ocaso" | "sepia" | "noche" | "alba"; readonly niebla?: number }> = ({
  x,
  y,
  ancho,
  espejo = false,
  tono = "dia",
  niebla = 0,
}) => {
  const s = ancho / 1000;
  const roca = { dia: P.roca, ocaso: "#F0C49A", sepia: P.sepiaClaro, noche: "#7D86A8", alba: "#E8C7B2" }[tono];
  const sombra = { dia: P.rocaSombra, ocaso: "#C98A6A", sepia: P.sepia, noche: "#4E5679", alba: "#B98F86" }[tono];
  const verde = { dia: P.verdePenon, ocaso: "#7D6B43", sepia: "#6F5B3F", noche: "#2F3B52", alba: "#5E6247" }[tono];
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -s : s} ${s}) translate(${espejo ? -1000 : 0} 0)`}>
      <path d="M 0 560 L 40 520 C 90 430 150 300 230 150 C 260 90 300 40 330 18 L 352 6 L 376 14 C 430 40 520 70 610 112 C 690 150 760 170 820 210 C 880 250 940 330 1000 430 L 1000 560 Z" fill={roca} {...T} strokeWidth={5} />
      {Array.from({ length: 22 }).map((_, i) => {
        const xx = 250 + i * 26 + random(`pe${i}`) * 10;
        const top = 60 + i * 9 + random(`pt${i}`) * 30;
        return <path key={i} d={`M ${xx} ${top} C ${xx + 6} ${top + 120} ${xx - 8} ${top + 260} ${xx + 4} ${520}`} stroke={sombra} strokeWidth={2 + random(`pw${i}`) * 3} fill="none" opacity={0.7} />;
      })}
      {/* repisas y grietas horizontales de la caliza */}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={`r${i}`} d={`M ${300 + i * 40} ${140 + i * 38} q 60 ${8 + i} 130 ${-4 + i * 2}`} stroke={sombra} strokeWidth={2.5} fill="none" opacity={0.6} />
      ))}
      <path d="M 330 18 C 300 160 330 340 300 560 L 40 560 L 40 520 C 90 430 150 300 230 150 C 260 90 300 40 330 18 Z" fill="url(#trama)" opacity={0.28} />
      <path d="M 352 6 L 376 14 C 430 40 520 70 610 112 C 690 150 760 170 820 210 C 880 250 940 330 1000 430 L 1000 470 C 930 380 870 300 800 262 C 720 220 640 200 560 160 C 480 120 420 80 360 40 Z" fill={verde} {...T} strokeWidth={3} />
      <path d="M 700 200 C 760 230 820 270 860 330 C 840 300 760 260 700 230 Z" fill={verde} opacity={0.8} />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={`m${i}`} cx={400 + i * 38} cy={60 + i * 22 + random(`mv${i}`) * 20} r={6 + random(`mr${i}`) * 8} fill={verde} opacity={0.9} />
      ))}
      <path d="M 345 8 L 345 -28 M 360 10 L 360 -16 M 340 -20 L 350 -20" stroke={P.tinta} strokeWidth={3} />
      {niebla > 0 ? <rect x={-20} y={-40} width={1040} height={620} fill={P.blanco} opacity={niebla} /> : null}
    </g>
  );
};

/* ---------- Mar ---------- */

export const Mar: React.FC<{ readonly y: number; readonly alto: number; readonly color?: string; readonly lineas?: string; readonly velocidad?: number }> = ({ y, alto, color = P.mar, lineas = P.blanco, velocidad = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={-20} y={y} width={1120} height={alto} fill={color} />
      <rect x={-20} y={y} width={1120} height={alto} fill="url(#tramaAzul)" opacity={0.25} />
      {Array.from({ length: 14 }).map((_, i) => {
        const yy = y + 14 + (i / 14) * alto * (0.3 + (i / 14) * 0.7);
        const fase = (frame * velocidad * (0.6 + i * 0.08) + i * 90) % 140;
        const largo = 18 + i * 5;
        return (
          <g key={i} opacity={0.55}>
            {Array.from({ length: 9 }).map((__, k) => {
              const xx = ((k * 150 + fase + random(`ola${i}-${k}`) * 60) % 1200) - 60;
              return <path key={k} d={`M ${xx} ${yy} q ${largo / 2} ${-4 - i * 0.3} ${largo} 0`} stroke={lineas} strokeWidth={2 + i * 0.12} fill="none" strokeLinecap="round" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/* ---------- Arquitectura linense ---------- */

export const Edificio: React.FC<{ readonly x: number; readonly y: number; readonly ancho: number; readonly plantas: number; readonly color?: string; readonly semilla?: string; readonly luz?: number; readonly sepia?: boolean }> = ({
  x,
  y,
  ancho,
  plantas,
  color = P.crema,
  semilla = "e",
  luz = 0,
  sepia = false,
}) => {
  const h = plantas * 46 + 20;
  const cols = Math.max(2, Math.floor(ancho / 46));
  const ventanaLuz = sepia ? P.sepiaClaro : "#FFD98A";
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-h} width={ancho} height={h} fill={color} {...T} strokeWidth={3.5} />
      <rect x={ancho * 0.72} y={-h} width={ancho * 0.28} height={h} fill="url(#trama)" opacity={0.18} />
      <rect x={-4} y={-h - 8} width={ancho + 8} height={10} fill={P.blanco} {...T} strokeWidth={3} />
      {random(`${semilla}t`) > 0.4 ? <rect x={ancho * 0.2} y={-h - 30} width={26} height={22} fill={P.cremaOscuro} {...T} strokeWidth={2.5} /> : null}
      {random(`${semilla}a`) > 0.5 ? <path d={`M ${ancho * 0.7} ${-h - 8} L ${ancho * 0.7} ${-h - 44} M ${ancho * 0.7 - 12} ${-h - 36} L ${ancho * 0.7 + 12} ${-h - 36}`} stroke={P.tinta} strokeWidth={2.5} /> : null}
      {Array.from({ length: plantas }).map((_, f) =>
        Array.from({ length: cols }).map((__, c) => {
          const wx = 10 + c * ((ancho - 20) / cols) + 4;
          const wy = -h + 26 + f * 46;
          const ww = (ancho - 20) / cols - 12;
          const enc = random(`${semilla}${f}-${c}`) < luz;
          const balcon = f < plantas - 1 && random(`${semilla}b${f}${c}`) > 0.45;
          return (
            <g key={`${f}-${c}`}>
              <rect x={wx} y={wy} width={ww} height={30} fill={enc ? ventanaLuz : P.profundo} opacity={enc ? 1 : 0.82} />
              {random(`${semilla}p${f}${c}`) > 0.55 && !enc ? <rect x={wx} y={wy} width={ww} height={12} fill={random(`${semilla}c${f}${c}`) > 0.5 ? P.terracota : P.mediterraneo} /> : null}
              {balcon ? (
                <g>
                  <rect x={wx - 4} y={wy + 26} width={ww + 8} height={5} fill={P.blanco} stroke={P.tinta} strokeWidth={2} />
                  {Array.from({ length: 5 }).map((___, k) => (
                    <line key={k} x1={wx - 2 + (k * (ww + 4)) / 4} y1={wy + 16} x2={wx - 2 + (k * (ww + 4)) / 4} y2={wy + 27} stroke={P.tinta} strokeWidth={1.6} />
                  ))}
                  <line x1={wx - 4} y1={wy + 16} x2={wx + ww + 4} y2={wy + 16} stroke={P.tinta} strokeWidth={2} />
                </g>
              ) : null}
            </g>
          );
        }),
      )}
      <rect x={6} y={-18} width={ancho - 12} height={18} fill={P.tinta} opacity={0.75} />
    </g>
  );
};

export const Palmera: React.FC<{ readonly x: number; readonly y: number; readonly alto?: number; readonly color?: string }> = ({ x, y, alto = 200, color = P.verdePenon }) => {
  const frame = useCurrentFrame();
  const v = Math.sin(frame / 25 + x) * 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M -6 0 C -4 ${-alto * 0.5} 6 ${-alto * 0.8} ${v * 0.5} ${-alto}`} stroke="#7A5A3A" strokeWidth={12} fill="none" strokeLinecap="round" />
      {[-70, -35, 0, 35, 70, 110, -110].map((a, i) => (
        <path
          key={i}
          d={`M ${v * 0.5} ${-alto} q ${Math.sin((a * Math.PI) / 180) * 50} ${-30 + Math.abs(a) * 0.3} ${Math.sin((a * Math.PI) / 180) * 100 + v} ${10 + Math.abs(a) * 0.5}`}
          stroke={color}
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

/** Farola fernandina de tres brazos (Plaza de la Iglesia / calle Real). */
export const Farola: React.FC<{ readonly x: number; readonly y: number; readonly alto?: number; readonly encendida?: number }> = ({ x, y, alto = 260, encendida = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {encendida > 0 ? <circle cx={0} cy={-alto + 10} r={90} fill="#FFD98A" opacity={0.35 * encendida} /> : null}
    <path d={`M -10 0 L 10 0 L 6 -20 L 4 ${-alto + 30} L -4 ${-alto + 30} L -6 -20 Z`} fill={P.tinta} />
    <path d={`M 0 ${-alto + 40} C -30 ${-alto + 40} -40 ${-alto + 20} -40 ${-alto + 6} M 0 ${-alto + 40} C 30 ${-alto + 40} 40 ${-alto + 20} 40 ${-alto + 6}`} stroke={P.tinta} strokeWidth={5} fill="none" />
    {[-40, 0, 40].map((dx, i) => {
      const dy = dx === 0 ? 14 : 0;
      return (
        <g key={i}>
          <path d={`M ${dx - 12} ${-alto + 6 - dy} L ${dx + 12} ${-alto + 6 - dy} L ${dx + 8} ${-alto - 22 - dy} L ${dx - 8} ${-alto - 22 - dy} Z`} fill={encendida > 0.5 ? "#FFE7A8" : P.blanco} stroke={P.tinta} strokeWidth={3} />
          <path d={`M ${dx - 10} ${-alto - 22 - dy} L ${dx} ${-alto - 32 - dy} L ${dx + 10} ${-alto - 22 - dy} Z`} fill={P.tinta} />
        </g>
      );
    })}
  </g>
);

/** Iglesia de la Inmaculada Concepción (Plaza de la Iglesia). */
export const Iglesia: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly ocre?: string }> = ({ x, y, escala = 1, ocre = P.ocre }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <path d="M -230 0 L -230 -170 L -120 -200 L -120 0 Z" fill={P.blanco} {...T} />
    <path d="M 230 0 L 230 -170 L 120 -200 L 120 0 Z" fill={P.blanco} {...T} />
    <rect x={-120} y={-330} width={240} height={330} fill={P.blanco} {...T} />
    <rect x={-120} y={-330} width={22} height={330} fill={ocre} {...T} strokeWidth={3} />
    <rect x={98} y={-330} width={22} height={330} fill={ocre} {...T} strokeWidth={3} />
    <path d="M -130 -330 L 0 -400 L 130 -330 Z" fill={P.blanco} {...T} />
    <path d="M -130 -330 L 0 -400 L 130 -330" fill="none" stroke={ocre} strokeWidth={10} />
    <circle cx={0} cy={-352} r={20} fill={P.blanco} {...T} strokeWidth={3} />
    <path d="M 0 -352 L 0 -366 M 0 -352 L 10 -348" stroke={P.tinta} strokeWidth={2.5} />
    <path d="M -84 -400 L -84 -500 C -60 -520 -40 -528 0 -540 C 40 -528 60 -520 84 -500 L 84 -400 Z" fill={P.blanco} {...T} />
    <path d="M -84 -500 C -60 -520 -40 -528 0 -540 C 40 -528 60 -520 84 -500" fill="none" stroke={ocre} strokeWidth={9} />
    {[-50, 0, 50].map((dx) => (
      <g key={dx}>
        <path d={`M ${dx - 16} -412 L ${dx - 16} -462 C ${dx - 16} -480 ${dx + 16} -480 ${dx + 16} -462 L ${dx + 16} -412 Z`} fill={P.profundo} stroke={ocre} strokeWidth={4} />
        <path d={`M ${dx - 9} -430 C ${dx - 9} -452 ${dx + 9} -452 ${dx + 9} -430 Z`} fill={P.ocre} stroke={P.tinta} strokeWidth={2} />
      </g>
    ))}
    <path d="M 0 -540 L 0 -566 M -9 -556 L 9 -556" stroke={P.tinta} strokeWidth={4} />
    <rect x={-18} y={-300} width={36} height={56} rx={14} fill={P.mediterraneo} {...T} strokeWidth={3} />
    <path d="M -44 0 L -44 -120 C -44 -160 44 -160 44 -120 L 44 0 Z" fill="#5B3A26" {...T} />
    <path d="M -54 -120 C -54 -172 54 -172 54 -120" fill="none" stroke={ocre} strokeWidth={8} />
    <rect x={-98} y={-210} width={196} height={14} fill={P.terracota} opacity={0.85} />
    <rect x={-226} y={-120} width={96} height={12} fill={P.terracota} opacity={0.85} />
    <rect x={130} y={-120} width={96} height={12} fill={P.terracota} opacity={0.85} />
    {Array.from({ length: 23 }).map((_, i) => (
      <line key={i} x1={-226 + i * 20} y1={0} x2={-226 + i * 20} y2={-44} stroke={P.tinta} strokeWidth={2.5} />
    ))}
    <line x1={-230} y1={-44} x2={230} y2={-44} stroke={P.tinta} strokeWidth={3} />
  </g>
);

/* ---------- Barcos ---------- */

export const BarcaAtunara: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly franja?: string; readonly fase?: number }> = ({ x, y, escala = 1, franja = P.azul, fase = 0 }) => {
  const frame = useCurrentFrame();
  const b = Math.sin(frame / 16 + fase) * 4;
  const g = Math.sin(frame / 20 + fase) * 2;
  return (
    <g transform={`translate(${x} ${y + b}) rotate(${g}) scale(${escala})`}>
      <path d="M -150 -40 L 150 -40 C 140 0 100 20 -110 20 C -140 10 -150 -20 -150 -40 Z" fill={P.blanco} {...T} />
      <path d="M -148 -26 L 146 -26 L 142 -12 L -144 -12 Z" fill={franja} />
      <rect x={-40} y={-100} width={80} height={60} fill={P.blanco} {...T} />
      <rect x={-26} y={-88} width={22} height={18} fill={P.mediterraneo} stroke={P.tinta} strokeWidth={2} />
      <line x1={70} y1={-40} x2={70} y2={-170} stroke={P.tinta} strokeWidth={4} />
      <line x1={70} y1={-150} x2={-60} y2={-110} stroke={P.tinta} strokeWidth={3} />
      <circle cx={70} cy={-176} r={7} fill="#FFE7A8" stroke={P.tinta} strokeWidth={2} />
      <circle cx={70} cy={-120} r={13} fill="none" stroke={P.terracota} strokeWidth={6} />
    </g>
  );
};

export const Mercante: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly casco?: string; readonly fase?: number; readonly sepia?: boolean }> = ({ x, y, escala = 1, casco = "#7A2E28", fase = 0, sepia = false }) => {
  const frame = useCurrentFrame();
  const b = Math.sin(frame / 30 + fase) * 2;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${escala})`}>
      {Array.from({ length: 4 }).map((_, i) => {
        const t = (frame / 40 + i / 4 + fase) % 1;
        return <circle key={i} cx={-250 + t * 90} cy={-170 - t * 110} r={12 + t * 30} fill={sepia ? P.sepiaClaro : P.cremaOscuro} opacity={0.6 * (1 - t)} />;
      })}
      <path d="M -330 -40 L 330 -40 L 300 30 L -310 30 Z" fill={sepia ? P.sepia : casco} {...T} />
      <path d="M -320 -10 L 318 -10" stroke={P.tinta} strokeWidth={3} opacity={0.5} />
      <rect x={-330} y={10} width={640} height={20} fill={sepia ? P.tinta : "#B23B2E"} opacity={0.75} />
      <path d="M -180 -40 L 280 -40" stroke={P.blanco} strokeWidth={5} />
      {[-120, -40, 40, 120, 200].map((dx) => (
        <rect key={dx} x={dx} y={-56} width={14} height={16} fill={P.blanco} stroke={P.tinta} strokeWidth={2} />
      ))}
      <rect x={-300} y={-140} width={100} height={100} fill={P.blanco} {...T} />
      {[0, 1, 2].map((f) => (
        <rect key={f} x={-292} y={-130 + f * 28} width={84} height={12} fill={P.profundo} opacity={0.8} />
      ))}
      <rect x={-262} y={-180} width={30} height={42} fill={sepia ? P.sepiaClaro : P.terracota} {...T} strokeWidth={3} />
      <line x1={260} y1={-40} x2={260} y2={-110} stroke={P.tinta} strokeWidth={4} />
    </g>
  );
};

/* ---------- Industria ---------- */

export const Chimenea: React.FC<{ readonly x: number; readonly y: number; readonly alto: number; readonly ancho?: number; readonly sepia?: boolean; readonly humo?: boolean; readonly crece?: number }> = ({
  x,
  y,
  alto,
  ancho = 34,
  sepia = false,
  humo = true,
  crece = 1,
}) => {
  const frame = useCurrentFrame();
  const h = alto * crece;
  const banda = sepia ? P.tinta : "#C8402E";
  const cuerpo = sepia ? P.sepiaClaro : P.blanco;
  return (
    <g transform={`translate(${x} ${y})`}>
      {humo && crece > 0.95
        ? Array.from({ length: 5 }).map((_, i) => {
            const t = (frame / 50 + i / 5 + x * 0.001) % 1;
            return <circle key={i} cx={t * 80} cy={-h - 10 - t * 160} r={10 + t * 34} fill={sepia ? P.sepia : P.cremaOscuro} opacity={0.55 * (1 - t)} />;
          })
        : null}
      <path d={`M ${-ancho / 2} 0 L ${-ancho * 0.38} ${-h} L ${ancho * 0.38} ${-h} L ${ancho / 2} 0 Z`} fill={cuerpo} {...T} strokeWidth={3} />
      {[0.06, 0.16, 0.26].map((k, i) => (
        <rect key={i} x={-ancho * 0.4} y={-h + h * k} width={ancho * 0.8} height={h * 0.05} fill={banda} />
      ))}
    </g>
  );
};

export const Esfera: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly sepia?: boolean }> = ({ x, y, r, sepia }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={-r * 0.7} y1={0} x2={-r * 0.5} y2={-r * 0.8} stroke={P.tinta} strokeWidth={3} />
    <line x1={r * 0.7} y1={0} x2={r * 0.5} y2={-r * 0.8} stroke={P.tinta} strokeWidth={3} />
    <circle cx={0} cy={-r * 1.3} r={r} fill={sepia ? P.sepiaClaro : P.blanco} {...T} strokeWidth={3} />
    <path d={`M ${r * 0.2} ${-r * 2.2} A ${r} ${r} 0 0 1 ${r} ${-r * 1.3} A ${r} ${r} 0 0 1 ${r * 0.2} ${-r * 0.35} Z`} fill="url(#trama)" opacity={0.3} />
  </g>
);

export const Moneda: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly giro?: number; readonly color?: string }> = ({ x, y, r = 22, giro = 0, color = P.amarillo }) => {
  const sx = Math.abs(Math.cos(giro));
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, sx)} 1)`}>
      <circle r={r} fill={color} stroke={P.tinta} strokeWidth={3} />
      <circle r={r * 0.68} fill="none" stroke={P.tinta} strokeWidth={2} opacity={0.6} />
      <text y={r * 0.36} textAnchor="middle" fontFamily="Archivo Black" fontSize={r} fill={P.tinta}>
        €
      </text>
    </g>
  );
};

/* ---------- Frontera ---------- */

/** Puesto de la frontera: pilares de piedra con bolas y cancelas de hierro. `cierre` 0 abierta, 1 cerrada. */
export const PuertaFrontera: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly cierre?: number; readonly sepia?: boolean }> = ({ x, y, escala = 1, cierre = 0, sepia = false }) => {
  const piedra = sepia ? P.sepiaClaro : "#E9E1CF";
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {[-1, 1].map((l) => (
        <g key={`h${l}`} transform={`translate(${l * 260} 0) scale(${l === -1 ? 1 : -1} 1)`}>
          <g transform={`scale(${Math.max(0.06, cierre)} 1)`}>
            <rect x={0} y={-250} width={260} height={10} fill={P.tinta} />
            <rect x={0} y={-20} width={260} height={8} fill={P.tinta} />
            {Array.from({ length: 13 }).map((_, k) => (
              <g key={k}>
                <line x1={10 + k * 20} y1={-250} x2={10 + k * 20} y2={-10} stroke={P.tinta} strokeWidth={5} />
                <path d={`M ${4 + k * 20} -250 L ${10 + k * 20} -266 L ${16 + k * 20} -250 Z`} fill={P.tinta} />
              </g>
            ))}
          </g>
        </g>
      ))}
      {[-1, 1].map((l) => (
        <g key={l} transform={`translate(${l * 300} 0)`}>
          <rect x={-40} y={-330} width={80} height={330} fill={piedra} {...T} />
          <path d="M -40 -330 L 40 -330 L 48 -346 L -48 -346 Z" fill={piedra} {...T} strokeWidth={3} />
          <circle cx={0} cy={-374} r={26} fill={sepia ? P.sepia : P.tinta} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <line key={k} x1={-40} y1={-300 + k * 50} x2={40} y2={-300 + k * 50} stroke={P.tinta} strokeWidth={1.5} opacity={0.35} />
          ))}
        </g>
      ))}
    </g>
  );
};

/* ---------- Mapa de la provincia ---------- */

const LON0 = -6.46;
const LAT0 = 36.97;
const K = 900;
const COS = Math.cos((36.5 * Math.PI) / 180);
export const proy = (lon: number, lat: number) => [(lon - LON0) * K * COS, (LAT0 - lat) * K] as const;

const CONTORNO: [number, number][] = [
  [-6.36, 36.79], [-6.43, 36.74], [-6.4, 36.68], [-6.36, 36.62], [-6.33, 36.6], [-6.25, 36.59], [-6.22, 36.55], [-6.26, 36.52], [-6.3, 36.535], [-6.27, 36.49],
  [-6.21, 36.44], [-6.19, 36.38], [-6.16, 36.33], [-6.09, 36.27], [-6.04, 36.19], [-5.93, 36.18], [-5.84, 36.11], [-5.77, 36.07], [-5.7, 36.05], [-5.61, 36.005],
  [-5.53, 36.03], [-5.44, 36.07], [-5.43, 36.12], [-5.43, 36.17], [-5.39, 36.18], [-5.36, 36.168], [-5.355, 36.155], [-5.335, 36.155], [-5.33, 36.18], [-5.31, 36.22],
  [-5.27, 36.28], [-5.25, 36.3], [-5.3, 36.36], [-5.37, 36.42], [-5.4, 36.52], [-5.35, 36.6], [-5.38, 36.7], [-5.3, 36.78], [-5.2, 36.84], [-5.14, 36.9],
  [-5.22, 36.95], [-5.4, 36.93], [-5.55, 36.9], [-5.7, 36.92], [-5.85, 36.95], [-6.0, 36.93], [-6.12, 36.88], [-6.22, 36.84], [-6.3, 36.8],
];
const GIBRALTAR: [number, number][] = [[-5.355, 36.155], [-5.335, 36.155], [-5.338, 36.125], [-5.348, 36.11], [-5.36, 36.13]];
const caminoDe = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? "L" : "M"} ${proy(lo, la)[0].toFixed(1)} ${proy(lo, la)[1].toFixed(1)}`).join(" ") + " Z";
export const D_PROVINCIA = caminoDe(CONTORNO);
export const D_GIBRALTAR = caminoDe(GIBRALTAR);

export const LUGARES = {
  laLinea: proy(-5.35, 36.168),
  gibraltar: proy(-5.347, 36.135),
  sanRoque: proy(-5.385, 36.21),
  estacion: proy(-5.405, 36.225),
  algeciras: proy(-5.45, 36.13),
  losBarrios: proy(-5.49, 36.18),
  tarifa: proy(-5.6, 36.02),
  rota: proy(-6.357, 36.62),
  cadiz: proy(-6.29, 36.53),
  chiclana: proy(-6.15, 36.42),
  jerez: proy(-6.13, 36.68),
  sanlucar: proy(-6.35, 36.78),
  jimena: proy(-5.45, 36.43),
  arcos: proy(-5.81, 36.75),
} as const;

/** Mapa ilustrado de la provincia de Cádiz. */
export const MapaCadiz: React.FC<{ readonly tierra?: string; readonly mar?: string; readonly sepia?: boolean; readonly destacarLinea?: number }> = ({ tierra = P.crema, mar = P.mediterraneo, sepia = false, destacarLinea = 0 }) => {
  const frame = useCurrentFrame();
  const [lx, ly] = LUGARES.laLinea;
  return (
    <g>
      <rect x={-1500} y={-1500} width={4000} height={4000} fill={sepia ? P.sepiaClaro : mar} />
      <rect x={-1500} y={-1500} width={4000} height={4000} fill="url(#tramaAzul)" opacity={sepia ? 0 : 0.18} />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M ${-40 + i * 30} ${520 + i * 40} q 20 -8 40 0 q 20 8 40 0`} stroke={P.blanco} strokeWidth={2.5} fill="none" opacity={0.6} transform={`translate(${Math.sin(frame / 30 + i) * 6} 0)`} />
      ))}
      <path d={D_PROVINCIA} fill={P.tinta} transform="translate(7 8)" opacity={0.85} />
      <path d={D_PROVINCIA} fill={tierra} stroke={P.tinta} strokeWidth={4} strokeLinejoin="round" filter="url(#tinta)" />
      <path d={D_PROVINCIA} fill="url(#tramaFina)" opacity={0.08} />
      <path d="M 640 120 C 700 160 760 260 740 380 C 720 300 680 220 620 170 Z" fill={P.verdePenon} opacity={0.35} />
      <path d="M 560 330 C 620 360 660 420 640 500 C 610 440 580 400 540 380 Z" fill={P.verdePenon} opacity={0.3} />
      <path d={D_GIBRALTAR} fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={3} />
      {destacarLinea > 0 ? <circle cx={lx} cy={ly} r={30 + Math.sin(frame / 6) * 4} fill="none" stroke={P.lima} strokeWidth={7} opacity={destacarLinea} /> : null}
    </g>
  );
};
