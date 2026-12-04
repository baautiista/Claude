import { AbsoluteFill } from "remotion";
import { Bandera } from "./Bandera";
import { Penon, Seat600 } from "./Ciudad";
import { Defs, F, P, Papel } from "./estilo";
import { Multitud } from "./Gente";

/** Portada vertical del especial 4D. Texto principal en la franja central 3:4. */
export const MiniaturaAndalucia: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.verdeOscuro }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      <rect width={1080} height={1920} fill="url(#cieloOro)" />
      <g opacity={0.75}>
        <Penon x={120} y={980} ancho={900} tono="sepia" />
      </g>
      <rect x={0} y={1400} width={1080} height={520} fill="#C9B691" />
      <Multitud semilla="mini" filas={6} yFondo={1440} yFrente={1960} altoFondo={90} altoFrente={330} porFila={10} banderas={0.3} brazos={0.8} andando={false} niebla="#C9B691" />
      <rect width={1080} height={1920} fill={P.verdeOscuro} opacity={0.35} />
      <rect x={0} y={200} width={1080} height={760} fill={P.verdeOscuro} opacity={0.75} />
      <rect x={0} y={200} width={1080} height={760} fill="url(#tramaClara)" opacity={0.06} />
      <text x={540} y={300} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={42} letterSpacing={10} fill={P.blanco}>
        ESPECIAL 4D · 1977–1979
      </text>
      {[
        ["CUANDO", 450, P.blanco, 130],
        ["LA LÍNEA", 590, P.blanco, 150],
        ["LUCHÓ POR", 730, P.blanco, 130],
        ["ANDALUCÍA", 880, "#5FC487", 150],
      ].map(([t, y, c, s]) => (
        <g key={t as string}>
          <text x={548} y={(y as number) + 8} textAnchor="middle" fontFamily={F.titular} fontSize={s as number} fill={P.carbon} letterSpacing={-2}>
            {t as string}
          </text>
          <text x={540} y={y as number} textAnchor="middle" fontFamily={F.titular} fontSize={s as number} fill={c as string} letterSpacing={-2}>
            {t as string}
          </text>
        </g>
      ))}
      <g transform="rotate(-6 540 1200)">
        <Bandera x={250} y={1010} ancho={600} viento={0.9} fase={2.2} />
      </g>
      <Seat600 x={120} y={1640} escala={1.4} ocupantes={[{ pelo: "#2A1D15" }, { pelo: "#5A3B23", melena: true }, { pelo: "#14110E" }]} bandera={<Bandera x={60} y={-178} ancho={170} viento={1} sentido={-1} fase={1} />} />
    </svg>
    <Papel tono={0.15} />
  </AbsoluteFill>
);
