/**
 * Bandera de Andalucía ondeando (verde-blanco-verde, franjas iguales).
 * Malla de segmentos deformada por una onda que viaja desde el mástil, con sombreado según la pendiente.
 */
import { useCurrentFrame } from "remotion";
import { P } from "./estilo";

type Props = {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto?: number;
  /** Intensidad del viento (0 = colgando quieta, 1 = levante fuerte). */
  readonly viento?: number;
  /** Fase propia (para que no ondeen igual todas). */
  readonly fase?: number;
  /** Velocidad de la onda. */
  readonly velocidad?: number;
  /** 1 = sale hacia la derecha del mástil, -1 = hacia la izquierda. */
  readonly sentido?: 1 | -1;
  readonly mastil?: number;
  /** Porción desplegada (0–1) al izarla o retirarla. */
  readonly despliegue?: number;
  readonly segmentos?: number;
  readonly contorno?: boolean;
  readonly verde?: string;
  readonly blanco?: string;
  /** Multiplicador de la amplitud de la onda. */
  readonly amplitud?: number;
};

export const Bandera: React.FC<Props> = ({
  x,
  y,
  ancho,
  alto = ancho * 0.66,
  viento = 0.8,
  fase = 0,
  velocidad = 1,
  sentido = 1,
  mastil = 0,
  despliegue = 1,
  segmentos = 22,
  contorno = true,
  verde = P.verde,
  blanco = P.blanco,
  amplitud = 1,
}) => {
  const frame = useCurrentFrame();
  const t = (frame / 30) * velocidad * 5 + fase;
  const A = alto * (0.08 + 0.12 * viento) * amplitud;
  // caída: sin viento, la tela cuelga y se estrecha
  const caida = 1 - viento;
  const W = ancho * despliegue;
  const pt = (u: number, v: number): [number, number] => {
    const ola = Math.sin(u * 7.5 - t) * A * u + Math.sin(u * 13 - t * 1.6 + 1.3) * A * 0.25 * u;
    const px = x + sentido * (u * W * (1 - 0.07 * Math.abs(Math.sin(u * 7.5 - t)) * viento) * (1 - caida * 0.55));
    const py = y + v * alto * (1 - caida * 0.15 * u) + ola + caida * u * u * alto * 0.9 + v * u * Math.sin(u * 6 - t + 0.8) * A * 0.35;
    return [px, py];
  };
  const n = segmentos;
  const banda = (v0: number, v1: number) => {
    const arriba: string[] = [];
    const abajo: string[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const [ax, ay] = pt(u, v0);
      const [bx, by] = pt(u, v1);
      arriba.push(`${ax.toFixed(1)} ${ay.toFixed(1)}`);
      abajo.unshift(`${bx.toFixed(1)} ${by.toFixed(1)}`);
    }
    return `M ${arriba.join(" L ")} L ${abajo.join(" L ")} Z`;
  };
  // sombreado por segmentos según la pendiente de la onda
  const sombras = Array.from({ length: n }).map((_, i) => {
    const u0 = i / n;
    const u1 = (i + 1) / n;
    const pend = Math.cos(((u0 + u1) / 2) * 7.5 - t) * viento;
    const [a0x, a0y] = pt(u0, 0);
    const [a1x, a1y] = pt(u1, 0);
    const [b1x, b1y] = pt(u1, 1);
    const [b0x, b0y] = pt(u0, 1);
    return { d: `M ${a0x} ${a0y} L ${a1x} ${a1y} L ${b1x} ${b1y} L ${b0x} ${b0y} Z`, o: pend };
  });
  const hMastil = mastil;
  return (
    <g>
      {hMastil > 0 ? (
        <g>
          <rect x={x - (sentido === 1 ? 7 : -1)} y={y - 18} width={7} height={hMastil + 18} fill={P.forja} />
          <circle cx={x - sentido * 3.5} cy={y - 22} r={8} fill={P.dorado} stroke={P.carbon} strokeWidth={2} />
        </g>
      ) : null}
      {despliegue > 0.01 ? (
        <g>
          <path d={banda(0, 1 / 3)} fill={verde} />
          <path d={banda(1 / 3, 2 / 3)} fill={blanco} />
          <path d={banda(2 / 3, 1)} fill={verde} />
          {sombras.map((s, i) => (
            <path key={i} d={s.d} fill={s.o > 0 ? "#000" : "#FFF"} opacity={Math.abs(s.o) * (s.o > 0 ? 0.22 : 0.14)} />
          ))}
          {contorno ? <path d={banda(0, 1)} fill="none" stroke={P.carbon} strokeWidth={Math.max(1.5, ancho / 160)} strokeLinejoin="round" /> : null}
        </g>
      ) : null}
    </g>
  );
};

/** Gran paño de bandera que cruza la pantalla como transición (de derecha a izquierda). p: 0→1. */
export const TelonBandera: React.FC<{ readonly p: number; readonly sentido?: 1 | -1 }> = ({ p, sentido = -1 }) => {
  if (p <= 0 || p >= 1) return null;
  const ancho = 2600;
  const x = sentido === -1 ? 1080 + 200 - p * (ancho + 1500) : -200 - ancho + p * (ancho + 1500);
  return (
    <g transform="rotate(-8 540 960)">
      <Bandera x={x} y={-760} ancho={ancho} alto={3400} viento={1} amplitud={0.35} velocidad={1.4} segmentos={30} contorno={false} />
    </g>
  );
};
