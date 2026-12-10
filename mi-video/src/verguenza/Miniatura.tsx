import { AbsoluteFill } from "remotion";
import { Multitud } from "../andalucia/Gente";
import { FachadaMadrid, Metropolis, VerjaGrande } from "./decorados";
import { Defs, F, P, Papel } from "./estilo";
import { Trabajador } from "./personajes";

/** Portada vertical: la Verja en plena Gran Vía (hipotético). Texto en la franja central 3:4. */
export const MiniaturaVerguenza: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.marino }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      <rect width={1080} height={1920} fill="url(#cieloFrio)" />
      <FachadaMadrid x={560} y={1560} ancho={260} alto={820} semilla="gv1" cupula />
      <FachadaMadrid x={820} y={1560} ancho={300} alto={700} semilla="gv2" />
      <Metropolis x={330} y={1560} escala={0.92} />
      <rect x={-20} y={1560} width={1120} height={400} fill="#5A5C66" />
      <Multitud semilla="mq" filas={4} yFondo={1600} yFrente={1880} altoFondo={110} altoFrente={230} porFila={12} banderas={0} andando={false} />
      <VerjaGrande x0={-100} x1={1200} y={1700} alto={1000} paso={80} barrote={22} color="#1E2128" />
      <Trabajador x={540} y={1900} alto={360} />
      <rect width={1080} height={1920} fill={P.marino} opacity={0.35} />
      <rect x={0} y={250} width={1080} height={760} fill={P.marino} opacity={0.82} />
      <rect x={300} y={300} width={480} height={64} fill={P.rojo} />
      <text x={540} y={346} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.blanco} letterSpacing={8}>
        OPINIÓN
      </text>
      {[
        ["¿Y SI LA VERJA", 500, P.blanco],
        ["ESTUVIERA", 630, P.blanco],
        ["EN MADRID?", 760, P.amarillo],
      ].map(([t, y, c]) => (
        <g key={t as string}>
          <text x={546} y={(y as number) + 7} textAnchor="middle" fontFamily={F.titular} fontSize={124} fill={P.carbon} letterSpacing={-3}>
            {t as string}
          </text>
          <text x={540} y={y as number} textAnchor="middle" fontFamily={F.titular} fontSize={124} fill={c as string} letterSpacing={-3}>
            {t as string}
          </text>
        </g>
      ))}
      <text x={540} y={880} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={38} fill={P.blanco} letterSpacing={3}>
        11.000 ESPAÑOLES LA CRUZAN CADA DÍA EN LA LÍNEA
      </text>
      <text x={540} y={960} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={30} fill={P.frioClaro} letterSpacing={6}>
        ILUSTRACIÓN · SITUACIÓN HIPOTÉTICA
      </text>
    </svg>
    <Papel tono={0.1} />
  </AbsoluteFill>
);
