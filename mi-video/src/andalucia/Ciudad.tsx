/**
 * Decorados: casas linenses (cal, cierros y balcones de forja, azoteas), la Verja cerrada,
 * el Seat 600, coches de época, farolas y la Iglesia de la Inmaculada.
 */
import { useCurrentFrame } from "remotion";
import { P, T, rnd } from "./estilo";

export { Penon, Palmera } from "../robar/Decorado";

const FACHADAS = [P.cal, "#EDE1C2", "#E7D2A6", "#F1E9D6", "#DDBE8E", "#E9DCC4", "#D7C5A0"];

/** Casa de dos o tres plantas con balcones de forja, cierros, persianas y azotea. */
export const Casa: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly plantas?: number;
  readonly semilla: string;
  readonly color?: string;
  readonly luces?: number;
  readonly bandera?: React.ReactNode;
  readonly tienda?: string;
}> = ({ x, y, ancho, plantas = 3, semilla, color, luces = 0, bandera, tienda }) => {
  const hp = 120;
  const alto = plantas * hp + 30;
  const fachada = color ?? FACHADAS[Math.floor(rnd(semilla + "c") * FACHADAS.length)];
  const vanos = Math.max(2, Math.round(ancho / 110));
  const paso = ancho / vanos;
  const zocalo = rnd(semilla + "z") > 0.5 ? "#9A6B47" : "#5E6B52";
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-alto} width={ancho} height={alto} fill={fachada} {...T} />
      <rect x={0} y={-alto} width={ancho} height={alto} fill="url(#tramaFina)" opacity={0.07} />
      {/* cornisa y pretil de azotea */}
      <rect x={-6} y={-alto - 14} width={ancho + 12} height={16} fill={fachada} {...T} strokeWidth={2.5} />
      {rnd(semilla + "b") > 0.5 ? (
        <g>
          {Array.from({ length: Math.floor(ancho / 26) }).map((_, i) => (
            <rect key={i} x={6 + i * 26} y={-alto - 34} width={12} height={20} fill={fachada} stroke={P.carbon} strokeWidth={1.5} />
          ))}
          <rect x={-6} y={-alto - 40} width={ancho + 12} height={8} fill={fachada} stroke={P.carbon} strokeWidth={2} />
        </g>
      ) : null}
      {/* zócalo */}
      <rect x={0} y={-36} width={ancho} height={36} fill={zocalo} opacity={0.85} {...T} strokeWidth={2} />
      {/* impostas */}
      {Array.from({ length: plantas - 1 }).map((_, k) => (
        <rect key={k} x={-3} y={-alto + 30 + (k + 1) * hp - 8} width={ancho + 6} height={7} fill={P.calSombra} stroke={P.carbon} strokeWidth={1.4} />
      ))}
      {Array.from({ length: plantas }).map((_, k) => {
        const yy = -alto + 30 + k * hp;
        const bajo = k === plantas - 1;
        return (
          <g key={k}>
            {Array.from({ length: vanos }).map((__, i) => {
              const cx = paso * i + paso / 2;
              const id = `${semilla}${k}${i}`;
              const w = Math.min(54, paso * 0.5);
              const h = bajo ? 82 : 74;
              const cierro = !bajo && rnd(id + "ci") > 0.72;
              const balcon = !bajo && !cierro && rnd(id + "ba") > 0.35;
              const abierta = rnd(id + "ab");
              const luz = luces > 0 && rnd(id + "l") > 0.55;
              if (bajo && tienda && i === 0) {
                return (
                  <g key={i}>
                    <rect x={cx - paso * 0.42} y={yy + 18} width={paso * 0.84} height={hp - 54} fill="#3A2F25" {...T} strokeWidth={2} />
                    <path d={`M ${cx - paso * 0.47} ${yy + 18} L ${cx + paso * 0.47} ${yy + 18} L ${cx + paso * 0.52} ${yy + 44} L ${cx - paso * 0.52} ${yy + 44} Z`} fill={P.teja} stroke={P.carbon} strokeWidth={2} />
                    {Array.from({ length: 6 }).map((___, r) => (
                      <path key={r} d={`M ${cx - paso * 0.47 + r * paso * 0.17} ${yy + 18} l 8 26`} stroke={P.blanco} strokeWidth={6} opacity={0.6} />
                    ))}
                  </g>
                );
              }
              return (
                <g key={i}>
                  <rect x={cx - w / 2} y={yy + 14} width={w} height={h} fill={luz ? "#F2C66E" : "#2E2A25"} {...T} strokeWidth={2} />
                  {luz ? <rect x={cx - w / 2 - 10} y={yy + 4} width={w + 20} height={h + 20} fill="#F2C66E" opacity={0.22 * luces} filter="url(#desenfoque)" /> : null}
                  {/* persiana de librillo enrollada a medias */}
                  <rect x={cx - w / 2} y={yy + 14} width={w} height={h * (0.25 + abierta * 0.5)} fill={rnd(id + "pv") > 0.5 ? "#6E8A5F" : "#B88A4F"} stroke={P.carbon} strokeWidth={1.5} />
                  {Array.from({ length: 5 }).map((___, r) => (
                    <line key={r} x1={cx - w / 2} x2={cx + w / 2} y1={yy + 18 + r * h * 0.12} y2={yy + 18 + r * h * 0.12} stroke={P.carbon} strokeWidth={0.8} opacity={0.4} />
                  ))}
                  <rect x={cx - w / 2 - 6} y={yy + 8} width={w + 12} height={7} fill={P.calSombra} stroke={P.carbon} strokeWidth={1.4} />
                  {cierro ? (
                    <g>
                      <rect x={cx - w / 2 - 12} y={yy + 30} width={w + 24} height={h - 4} fill="none" stroke={P.forja} strokeWidth={3} />
                      {Array.from({ length: 6 }).map((___, r) => (
                        <line key={r} x1={cx - w / 2 - 12 + (r * (w + 24)) / 5} x2={cx - w / 2 - 12 + (r * (w + 24)) / 5} y1={yy + 30} y2={yy + 26 + h} stroke={P.forja} strokeWidth={1.8} />
                      ))}
                      <path d={`M ${cx - w / 2 - 16} ${yy + 30} h ${w + 32} l -6 -10 h ${-w - 20} Z`} fill={P.forja} />
                      <path d={`M ${cx - w / 2 - 16} ${yy + 26 + h} h ${w + 32} v 8 h ${-w - 32} Z`} fill={P.calSombra} stroke={P.carbon} strokeWidth={1.5} />
                    </g>
                  ) : null}
                  {balcon ? (
                    <g>
                      <rect x={cx - w / 2 - 14} y={yy + h + 10} width={w + 28} height={8} fill={P.calSombra} stroke={P.carbon} strokeWidth={1.6} />
                      <rect x={cx - w / 2 - 12} y={yy + h - 22} width={w + 24} height={32} fill="none" stroke={P.forja} strokeWidth={2.4} />
                      {Array.from({ length: 8 }).map((___, r) => (
                        <line key={r} x1={cx - w / 2 - 12 + (r * (w + 24)) / 7} x2={cx - w / 2 - 12 + (r * (w + 24)) / 7} y1={yy + h - 22} y2={yy + h + 10} stroke={P.forja} strokeWidth={1.5} />
                      ))}
                      {rnd(id + "mc") > 0.55 ? (
                        <g>
                          <rect x={cx - w / 2 - 8} y={yy + h - 6} width={14} height={14} fill={P.teja} stroke={P.carbon} strokeWidth={1.2} />
                          <circle cx={cx - w / 2 - 1} cy={yy + h - 11} r={9} fill={P.matorral} />
                          <circle cx={cx - w / 2 + 3} cy={yy + h - 15} r={3} fill="#C2463A" />
                        </g>
                      ) : null}
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* portal */}
      <rect x={ancho / 2 - 24} y={-110} width={48} height={110} fill="#4A3424" {...T} strokeWidth={2} />
      <path d={`M ${ancho / 2 - 24} -110 a 24 24 0 0 1 48 0`} fill={P.calSombra} stroke={P.carbon} strokeWidth={2} />
      {/* sombra lateral */}
      <rect x={ancho - 18} y={-alto - 14} width={18} height={alto + 14} fill={P.carbon} opacity={0.12} />
      {bandera}
    </g>
  );
};

/** La Verja cerrada (1969–1982): verja metálica alta, garita y cancela con cadena. */
export const Verja: React.FC<{ readonly x: number; readonly y: number; readonly ancho: number; readonly alto?: number }> = ({ x, y, ancho, alto = 230 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-alto} width={ancho} height={10} fill={P.forja} />
    <rect x={0} y={-24} width={ancho} height={8} fill={P.forja} />
    {Array.from({ length: Math.floor(ancho / 16) }).map((_, i) => (
      <g key={i}>
        <line x1={6 + i * 16} y1={-alto} x2={6 + i * 16} y2={0} stroke={P.forja} strokeWidth={4} />
        <path d={`M ${1 + i * 16} ${-alto} L ${6 + i * 16} ${-alto - 14} L ${11 + i * 16} ${-alto} Z`} fill={P.forja} />
      </g>
    ))}
    {/* alambre de espino */}
    <path d={`M 0 ${-alto - 26} ${Array.from({ length: Math.floor(ancho / 20) }).map((_, i) => `Q ${i * 20 + 10} ${-alto - 38} ${i * 20 + 20} ${-alto - 26}`).join(" ")}`} stroke={P.forja} strokeWidth={2} fill="none" />
    {/* cancela con cadena */}
    <g transform={`translate(${ancho * 0.55} 0)`}>
      <rect x={-6} y={-alto - 20} width={12} height={alto + 20} fill={P.forja} />
      <path d={`M -40 ${-alto * 0.5} q 40 22 80 0`} stroke="#8C8579" strokeWidth={6} fill="none" strokeDasharray="10 4" />
      <rect x={-12} y={-alto * 0.5 + 6} width={24} height={26} rx={4} fill="#7D766A" stroke={P.carbon} strokeWidth={2} />
    </g>
  </g>
);

/** Seat 600 de perfil (mira a la derecha). Largo ≈ 320 px a escala 1. */
export const Seat600: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly escala?: number;
  readonly color?: string;
  readonly giro?: number;
  readonly ocupantes?: readonly { readonly pelo: string; readonly melena?: boolean; readonly canta?: boolean }[];
  readonly bandera?: React.ReactNode;
}> = ({ x, y, escala = 1, color = P.caramelo, giro = 0, ocupantes = [], bandera }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 3.2) * 1.4;
  const rueda = (cx: number) => (
    <g transform={`translate(${cx} -34)`}>
      <circle r={33} fill={P.carbon} />
      <circle r={20} fill="#D9D3C4" stroke={P.carbon} strokeWidth={2} />
      <g transform={`rotate(${giro})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <line key={a} x1={0} y1={0} x2={0} y2={-17} stroke={P.carbon} strokeWidth={2.5} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={5} fill={P.carbon} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx={160} cy={0} rx={170} ry={10} fill={P.carbon} opacity={0.3} />
      <g transform={`translate(0 ${vaiven})`}>
        {/* ventanas y ocupantes (detrás de la carrocería) */}
        <path d="M 78 -108 C 92 -150 120 -158 170 -158 C 214 -158 238 -152 254 -110 Z" fill="#9DB7BB" />
        {ocupantes.map((o, i) => {
          const cx = [222, 168, 112][i] ?? 140;
          return (
            <g key={i} transform={`translate(${cx} ${-112 + (i === 2 ? 4 : 0)})`}>
              {o.melena ? <path d="M -15 -18 C -18 4 -16 16 -12 18 L 12 18 C 16 6 16 -10 13 -18 Z" fill={o.pelo} /> : null}
              <ellipse cx={0} cy={-14} rx={13} ry={15} fill={P.piel} stroke={P.carbon} strokeWidth={2} />
              <path d="M -13 -18 C -14 -34 14 -34 13 -16 C 8 -24 -6 -24 -13 -18 Z" fill={o.pelo} />
              {o.canta ? <ellipse cx={8} cy={-6} rx={3} ry={3.5 + Math.abs(Math.sin(frame / 5 + i)) * 2.5} fill={P.carbon} /> : null}
            </g>
          );
        })}
        {/* carrocería */}
        <path
          d="M 8 -44 C 4 -70 14 -94 40 -102 L 74 -108 C 90 -152 118 -164 170 -164 C 218 -164 244 -156 262 -110 L 296 -100 C 318 -92 324 -70 322 -44 L 318 -34 L 12 -34 Z M 86 -110 L 248 -110 C 236 -148 214 -152 170 -152 C 124 -152 102 -146 86 -110 Z"
          fill={color}
          fillRule="evenodd"
          {...T}
          strokeWidth={3.5}
        />
        <path d="M 86 -110 L 248 -110 C 236 -148 214 -152 170 -152 C 124 -152 102 -146 86 -110 Z" fill="none" stroke={P.carbon} strokeWidth={3} />
        {/* montante central y puertas «suicidas» */}
        <line x1={168} y1={-152} x2={168} y2={-110} stroke={P.carbon} strokeWidth={5} />
        <path d="M 110 -108 L 110 -44 M 168 -108 L 168 -44 M 226 -108 L 226 -44" stroke={P.carbon} strokeWidth={2} opacity={0.6} />
        <rect x={150} y={-90} width={12} height={4} rx={2} fill="#E6E1D3" stroke={P.carbon} strokeWidth={1} />
        <rect x={176} y={-90} width={12} height={4} rx={2} fill="#E6E1D3" stroke={P.carbon} strokeWidth={1} />
        {/* reflejos y sombra */}
        <path d="M 30 -88 C 90 -100 240 -100 300 -88" stroke="#F3DDB0" strokeWidth={5} fill="none" opacity={0.7} />
        <path d="M 14 -52 L 320 -52 L 318 -34 L 12 -34 Z" fill={P.carbon} opacity={0.18} />
        {/* rejilla trasera del motor */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={20 + i * 6} y1={-80 + i * 4} x2={22 + i * 6} y2={-56} stroke={P.carbon} strokeWidth={1.6} opacity={0.6} />
        ))}
        {/* faro y piloto */}
        <circle cx={310} cy={-72} r={9} fill="#F5EBC9" stroke={P.carbon} strokeWidth={2.5} />
        <rect x={8} y={-70} width={8} height={14} rx={3} fill="#B8432F" stroke={P.carbon} strokeWidth={1.5} />
        {/* parachoques cromados */}
        <rect x={296} y={-46} width={34} height={8} rx={4} fill="#E6E1D3" stroke={P.carbon} strokeWidth={2} />
        <rect x={0} y={-46} width={30} height={8} rx={4} fill="#E6E1D3" stroke={P.carbon} strokeWidth={2} />
        {bandera}
      </g>
      {rueda(70)}
      {rueda(262)}
    </g>
  );
};

/** Coche de época genérico (Renault 8 / Simca), de perfil mirando a la derecha. */
export const Coche70: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number; readonly color?: string; readonly giro?: number }> = ({ x, y, escala = 1, color = "#6F8C9A", giro = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={180} cy={0} rx={190} ry={10} fill={P.carbon} opacity={0.3} />
    <path d="M 10 -40 L 14 -78 L 90 -86 L 120 -128 L 250 -128 L 290 -86 L 352 -80 L 358 -40 Z" fill={color} {...T} />
    <path d="M 128 -120 L 182 -120 L 182 -88 L 104 -88 Z M 192 -120 L 244 -120 L 276 -88 L 192 -88 Z" fill="#9DB7BB" stroke={P.carbon} strokeWidth={2.5} />
    <rect x={4} y={-46} width={360} height={9} rx={4} fill="#E6E1D3" stroke={P.carbon} strokeWidth={2} />
    {[80, 290].map((cx) => (
      <g key={cx} transform={`translate(${cx} -34)`}>
        <circle r={32} fill={P.carbon} />
        <circle r={17} fill="#CFC8B8" />
        <line x1={0} y1={0} x2={0} y2={-15} stroke={P.carbon} strokeWidth={3} transform={`rotate(${giro})`} />
      </g>
    ))}
  </g>
);

/** Farola de forja de fernandina. */
export const Farola: React.FC<{ readonly x: number; readonly y: number; readonly alto?: number; readonly luz?: number }> = ({ x, y, alto = 300, luz = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {luz > 0 ? <circle cx={0} cy={-alto + 10} r={70} fill="#F6D58C" opacity={0.35 * luz} filter="url(#brillo)" /> : null}
    <rect x={-5} y={-alto + 30} width={10} height={alto - 30} fill={P.forja} />
    <rect x={-14} y={-30} width={28} height={30} fill={P.forja} />
    <path d={`M -22 ${-alto + 30} L 22 ${-alto + 30} L 14 ${-alto - 14} L -14 ${-alto - 14} Z`} fill={luz > 0 ? "#F6D58C" : "#D7CFB6"} stroke={P.forja} strokeWidth={4} />
    <path d={`M -18 ${-alto - 14} L 18 ${-alto - 14} L 0 ${-alto - 34} Z`} fill={P.forja} />
  </g>
);

/** Iglesia de la Inmaculada (plaza de la Iglesia): fachada encalada y espadaña-torre. */
export const Inmaculada: React.FC<{ readonly x: number; readonly y: number; readonly escala?: number }> = ({ x, y, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x={-150} y={-300} width={300} height={300} fill={P.cal} {...T} />
    <path d="M -165 -300 L 0 -380 L 165 -300 Z" fill={P.cal} {...T} />
    <rect x={-150} y={-300} width={300} height={14} fill={P.albero} stroke={P.carbon} strokeWidth={2} />
    <path d="M -50 0 L -50 -150 A 50 50 0 0 1 50 -150 L 50 0 Z" fill="#4A3424" {...T} />
    <circle cx={0} cy={-235} r={30} fill="#8EA3A6" {...T} />
    {[-110, 110].map((xx) => (
      <rect key={xx} x={xx - 14} y={-260} width={28} height={250} fill={P.albero} stroke={P.carbon} strokeWidth={2} />
    ))}
    {/* torre */}
    <g transform="translate(200 0)">
      <rect x={-50} y={-470} width={100} height={470} fill={P.cal} {...T} />
      <rect x={-50} y={-470} width={100} height={12} fill={P.albero} stroke={P.carbon} strokeWidth={2} />
      <path d="M -30 -440 L -30 -380 A 30 30 0 0 1 30 -380 L 30 -440 Z" transform="scale(1 -1) translate(0 -820)" fill="#2E2A25" />
      <rect x={-56} y={-520} width={112} height={50} fill={P.cal} {...T} />
      <path d="M -40 -520 L 0 -600 L 40 -520 Z" fill={P.teja} {...T} />
      <line x1={0} y1={-600} x2={0} y2={-640} stroke={P.carbon} strokeWidth={4} />
      <line x1={-12} y1={-626} x2={12} y2={-626} stroke={P.carbon} strokeWidth={4} />
      <rect x={-22} y={-420} width={44} height={60} rx={22} fill="#2E2A25" />
    </g>
    <rect x={-150} y={-300} width={300} height={300} fill="url(#tramaFina)" opacity={0.06} />
  </g>
);
