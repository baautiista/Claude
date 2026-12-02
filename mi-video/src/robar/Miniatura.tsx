import { AbsoluteFill } from "remotion";
import { Edificio, Palmera, Penon } from "./Decorado";
import { Defs, F, P, PapelYGrano } from "./estilo";
import { Linense } from "./Personaje";

/** Portada del vídeo (1080 × 1920). Texto en la franja central 3:4. */
export const MiniaturaRobar: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.azul }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      <rect width={1080} height={1920} fill="url(#tramaBlanca)" opacity={0.08} />
      <circle cx={860} cy={520} r={150} fill={P.amarillo} />
      <Penon x={-60} y={820} ancho={1200} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Edificio key={i} x={-20 + i * 230} y={1380} ancho={210} plantas={4 + ((i * 3) % 4)} color={[P.blanco, "#F1C48E", P.crema, "#E9A27F", P.blanco][i]} semilla={`m${i}`} />
      ))}
      <Palmera x={150} y={1380} alto={300} />
      <rect x={0} y={1380} width={1080} height={540} fill={P.cremaOscuro} />
      {[
        ["TODO LO QUE", 360, P.blanco],
        ["A LA LÍNEA", 470, P.blanco],
        ["SE LE OLVIDÓ", 580, P.blanco],
      ].map(([t, y, c]) => (
        <g key={t as string}>
          <text x={548} y={(y as number) + 8} textAnchor="middle" fontFamily={F.titular} fontSize={110} fill={P.tinta}>
            {t as string}
          </text>
          <text x={540} y={y as number} textAnchor="middle" fontFamily={F.titular} fontSize={110} fill={c as string}>
            {t as string}
          </text>
        </g>
      ))}
      <text x={550} y={820} textAnchor="middle" fontFamily={F.titular} fontSize={230} fill={P.tinta}>
        ROBAR
      </text>
      <text x={540} y={810} textAnchor="middle" fontFamily={F.titular} fontSize={230} fill={P.lima} stroke={P.tinta} strokeWidth={5}>
        ROBAR
      </text>
      <Linense x={540} y={1840} escala={1.2} expresion="sorpresa" bolsa="abierta" apertura={1} pose={{ cabeza: -8 }} />
    </svg>
    <PapelYGrano />
  </AbsoluteFill>
);
