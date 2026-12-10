/**
 * Personajes: políticos y tertulianos (trajes fríos, gestos tensos) y el trabajador linense
 * (chaqueta amarilla, cálido). Ligeramente caricaturizados, con proporciones humanas.
 */
import { useCurrentFrame } from "remotion";
import { Persona, type PropsPersona } from "../andalucia/Gente";
import { P, T } from "./estilo";

type Busto = {
  readonly x: number;
  readonly y: number;
  readonly escala?: number;
  readonly espejo?: boolean;
  /** 0 = cerrada, 1 = gritando. */
  readonly boca?: number;
  /** Brazo delantero: 0 abajo, 1 en alto señalando. */
  readonly brazo?: number;
  readonly ceño?: number;
  /** Mirada horizontal (-1 a 1). */
  readonly mirada?: number;
};

/** Político en plano medio: traje, corbata, gesto enfadado. */
export const Politico: React.FC<Busto & { readonly traje?: string; readonly corbata?: string; readonly pelo?: "canoso" | "negro" | "calvo" }> = ({
  x,
  y,
  escala = 1,
  espejo = false,
  boca = 0,
  brazo = 0,
  ceño = 1,
  mirada = 0.4,
  traje = "#263552",
  corbata = P.granate,
  pelo = "negro",
}) => {
  const ex = 270 + brazo * 110;
  const ey = -270 - brazo * 300;
  const hx = 250 + brazo * 190;
  const hy = -110 - brazo * 660;
  const colorPelo = pelo === "canoso" ? "#B9B6AE" : "#2A2622";
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala})`}>
      {/* torso */}
      <path d="M -215 -470 C -240 -300 -225 -120 -205 0 L 205 0 C 225 -120 240 -300 215 -470 C 120 -525 -120 -525 -215 -470 Z" fill={traje} {...T} strokeWidth={5} />
      <path d="M 40 -500 C 120 -480 190 -400 205 -200 L 205 0 L 120 0 C 140 -200 120 -400 40 -500 Z" fill="#000" opacity={0.18} />
      <path d="M -62 -505 L 0 -320 L 62 -505 Z" fill="#F4F2EC" {...T} strokeWidth={4} />
      <path d="M -18 -488 L 18 -488 L 28 -320 L 0 -270 L -28 -320 Z" fill={corbata} {...T} strokeWidth={3} />
      <path d="M -62 -505 L -20 -330 L -90 -380 Z M 62 -505 L 20 -330 L 90 -380 Z" fill={traje} stroke={P.carbon} strokeWidth={4} />
      <circle cx={0} cy={-220} r={9} fill={P.carbon} />
      <circle cx={0} cy={-140} r={9} fill={P.carbon} />
      {/* cuello y cabeza */}
      <rect x={-40} y={-560} width={80} height={70} fill={P.piel} {...T} strokeWidth={4} />
      <g transform="translate(0 -650)">
        <ellipse cx={-92} cy={10} rx={18} ry={28} fill={P.piel} {...T} strokeWidth={4} />
        <ellipse cx={92} cy={10} rx={18} ry={28} fill={P.piel} {...T} strokeWidth={4} />
        <path d="M -88 -30 C -92 -120 92 -120 88 -30 L 90 60 C 80 130 40 150 0 150 C -40 150 -80 130 -90 60 Z" fill={P.piel} {...T} strokeWidth={5} />
        <path d="M 30 -100 C 80 -80 96 0 86 70 C 70 120 40 140 20 146 C 60 100 70 0 30 -100 Z" fill={P.pielSombra} opacity={0.4} />
        {pelo !== "calvo" ? <path d="M -92 -20 C -100 -130 100 -140 94 -24 C 70 -70 10 -80 -40 -64 C -60 -56 -80 -40 -92 -20 Z" fill={colorPelo} {...T} strokeWidth={4} /> : <path d="M -88 -10 C -92 -40 -86 -60 -80 -64 L -84 10 Z M 88 -10 C 92 -40 86 -60 80 -64 L 84 10 Z" fill="#9C978E" />}
        {/* cejas */}
        <path d={`M -62 ${-12 - ceño * 4} L -18 ${-4 + ceño * 10}`} stroke={P.carbon} strokeWidth={10} strokeLinecap="round" />
        <path d={`M 62 ${-12 - ceño * 4} L 18 ${-4 + ceño * 10}`} stroke={P.carbon} strokeWidth={10} strokeLinecap="round" />
        <circle cx={-40 + mirada * 8} cy={18} r={8} fill={P.carbon} />
        <circle cx={40 + mirada * 8} cy={18} r={8} fill={P.carbon} />
        <path d="M 0 20 L -12 70 L 10 72" stroke={P.pielSombra} strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={4} cy={104} rx={30 + boca * 6} ry={4 + boca * 24} fill="#3A0F0D" {...T} strokeWidth={4} />
        {boca > 0.3 ? <rect x={-20} y={92 - boca * 14} width={46} height={8} fill="#F4F2EC" /> : null}
        <path d="M -70 50 C -60 80 -50 90 -40 94" stroke={P.pielSombra} strokeWidth={4} fill="none" opacity={0.6} />
      </g>
      {/* brazo delantero */}
      <path d={`M 190 -455 Q ${ex + 40} ${ey} ${hx} ${hy}`} stroke={P.carbon} strokeWidth={98} fill="none" strokeLinecap="round" />
      <path d={`M 190 -455 Q ${ex + 40} ${ey} ${hx} ${hy}`} stroke={traje} strokeWidth={86} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={40} fill={P.piel} {...T} strokeWidth={5} />
      {brazo > 0.5 ? <rect x={hx + 20} y={hy - 18} width={70} height={26} rx={13} fill={P.piel} {...T} strokeWidth={4} transform={`rotate(${-30 * brazo} ${hx} ${hy})`} /> : null}
    </g>
  );
};

/** El trabajador linense en plano medio (cocina): camiseta y chaqueta amarilla que se pone. */
export const TrabajadorBusto: React.FC<Busto & { readonly chaqueta?: number; readonly taza?: number }> = ({ x, y, escala = 1, espejo = false, mirada = 0, chaqueta = 0, taza = 1, boca = 0 }) => {
  const f = useCurrentFrame();
  const resp = Math.sin(f / 16) * 3;
  return (
    <g transform={`translate(${x} ${y + resp}) scale(${espejo ? -escala : escala} ${escala})`}>
      <path d="M -200 -440 C -225 -300 -215 -120 -195 0 L 195 0 C 215 -120 225 -300 200 -440 C 110 -490 -110 -490 -200 -440 Z" fill="#6E7685" {...T} strokeWidth={5} />
      <path d="M -50 -470 C -30 -440 30 -440 50 -470" stroke={P.carbon} strokeWidth={5} fill="none" />
      {chaqueta > 0 ? (
        <g opacity={Math.min(1, chaqueta * 2)} transform={`translate(${(1 - chaqueta) * -260} 0)`}>
          <path d="M -215 -450 C -240 -300 -228 -120 -208 0 L -40 0 L -30 -300 L -70 -470 C -120 -475 -170 -470 -215 -450 Z" fill={P.amarillo} {...T} strokeWidth={5} />
          <path d="M 215 -450 C 240 -300 228 -120 208 0 L 40 0 L 30 -300 L 70 -470 C 120 -475 170 -470 215 -450 Z" fill={P.amarillo} {...T} strokeWidth={5} />
          <path d="M 120 -440 C 190 -380 210 -200 208 0 L 150 0 C 160 -200 150 -360 120 -440 Z" fill="#000" opacity={0.15} />
          <rect x={-180} y={-260} width={70} height={10} fill={P.blanco} opacity={0.9} />
          <rect x={110} y={-260} width={70} height={10} fill={P.blanco} opacity={0.9} />
        </g>
      ) : null}
      <rect x={-38} y={-530} width={76} height={70} fill={P.piel} {...T} strokeWidth={4} />
      <g transform={`translate(${mirada * 10} -620)`}>
        <ellipse cx={-88} cy={10} rx={17} ry={26} fill={P.piel} {...T} strokeWidth={4} />
        <ellipse cx={88} cy={10} rx={17} ry={26} fill={P.piel} {...T} strokeWidth={4} />
        <path d="M -84 -30 C -88 -118 88 -118 84 -30 L 86 60 C 76 128 40 146 0 146 C -40 146 -76 128 -86 60 Z" fill={P.piel} {...T} strokeWidth={5} />
        <path d="M -70 60 C -60 120 -30 140 0 142 C 30 140 60 120 70 60 C 50 90 -50 90 -70 60 Z" fill="#3A2C22" opacity={0.35} />
        <path d="M -90 -10 C -104 -120 104 -126 92 -16 C 80 -60 30 -84 -20 -70 C -50 -62 -76 -40 -90 -10 Z" fill="#2A1D15" {...T} strokeWidth={4} />
        <path d="M -60 -10 L -20 -6 M 20 -6 L 60 -10" stroke={P.carbon} strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={-38 + mirada * 10} cy={20} rx={7} ry={8} fill={P.carbon} />
        <ellipse cx={38 + mirada * 10} cy={20} rx={7} ry={8} fill={P.carbon} />
        <path d="M -54 34 q 16 6 30 0 M 24 34 q 16 6 30 0" stroke={P.pielSombra} strokeWidth={3} fill="none" opacity={0.7} />
        <path d="M 2 22 L -10 70 L 10 72" stroke={P.pielSombra} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M -26 100 Q 2 ${106 + boca * 10} 30 100`} stroke="#5A2A20" strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      {/* manos y taza */}
      {taza > 0 ? (
        <g opacity={taza}>
          <rect x={60} y={-210} width={90} height={110} rx={10} fill={P.blanco} {...T} strokeWidth={4} />
          <path d="M 150 -190 C 190 -190 190 -130 150 -130" stroke={P.carbon} strokeWidth={10} fill="none" />
          <path d="M 85 -230 C 75 -260 100 -270 90 -300 M 120 -230 C 110 -260 135 -270 125 -300" stroke={P.blanco} strokeWidth={5} fill="none" opacity={0.7} />
          <circle cx={60} cy={-150} r={34} fill={P.piel} {...T} strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

/** El trabajador de cuerpo entero (camina). Chaqueta amarilla, vaqueros. */
export const Trabajador: React.FC<Omit<PropsPersona, "ropa"> & { readonly mochila?: boolean }> = ({ mochila = true, ...p }) => (
  <g>
    {mochila ? (
      <g transform={`translate(${p.x} ${p.y}) scale(${p.alto / 100})`}>
        <rect x={p.espejo ? 4 : -18} y={-80} width={14} height={28} rx={4} fill="#3F4A5E" stroke={P.carbon} strokeWidth={1.4} />
      </g>
    ) : null}
    <Persona {...p} ropa={{ camisa: "#E9E1CC", pantalon: "#3B4A63", chaqueta: P.amarillo }} pelo={p.pelo ?? "corto"} colorPelo={p.colorPelo ?? "#2A1D15"} piel={p.piel ?? "#C98E66"} />
  </g>
);
