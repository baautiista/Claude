/**
 * Escenas 7–8: una ciudad unida (pleno de 1979) y el gran final, de la Línea de 1977 a la de hoy.
 */
import { Img, interpolate, useCurrentFrame } from "remotion";
import { MARCA } from "../marca/marca";
import { Bandera, TelonBandera } from "./Bandera";
import { capa, camara, mono, type PropsEscena } from "./base";
import { Casa, Palmera, Penon, Seat600 } from "./Ciudad";
import { Capa, clamp, Etiqueta, F, Haces, Lienzo, Motas, P, prog, suave, T, Titular } from "./estilo";
import { aspecto, Multitud, Persona } from "./Gente";

/* =========================================================
 * 7. UNA CIUDAD UNIDA
 * ======================================================= */

const CONCEJALES = [
  { s: "cj1", pelo: "canoso" as const, chaqueta: "#2E3442", gafas: true },
  { s: "cj2", pelo: "largo" as const, chaqueta: "#6B4A2E" },
  { s: "cj3", pelo: "melena" as const, chaqueta: "#55624A" },
  { s: "cj4", pelo: "corto" as const, chaqueta: "#3F3A33", bigote: true },
  { s: "cj5", pelo: "rizo" as const, chaqueta: "#8A6A42", gafas: true },
];

export const Unida: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fCinco = w(0, "cinco");
  const fUnieron = w(0, "unieron");
  const cam = camara(frame, [0, d], [
    { x: 520, y: 1060, z: 1.04 },
    { x: 560, y: 1020, z: 1.16 },
  ]);
  const manos = CONCEJALES.map((_, i) => prog(frame, fCinco + i * ((fUnieron - fCinco) / 5), fCinco + i * ((fUnieron - fCinco) / 5) + 10, suave));
  return (
    <>
      <Lienzo fondo="#5A3D26" sepia={0.15}>
        {/* sala de plenos: madera, cortinaje y bandera presidiendo */}
        <g transform={capa(cam, 0.6)}>
          <rect x={-200} y={0} width={1500} height={1920} fill="#6B4A2E" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i}>
              <rect x={-200 + i * 100} y={0} width={100} height={1920} fill={i % 2 ? "#734F31" : "#654428"} />
              <rect x={-190 + i * 100} y={560} width={80} height={300} fill="none" stroke="#4E3420" strokeWidth={4} />
            </g>
          ))}
          <rect x={-200} y={520} width={1500} height={20} fill="#4E3420" />
          {/* cortinas */}
          <path d="M 120 0 C 160 300 110 700 160 1100 L 300 1100 C 260 700 300 300 260 0 Z" fill="#7A2E28" {...T} />
          <path d="M 960 0 C 920 300 970 700 920 1100 L 780 1100 C 820 700 780 300 820 0 Z" fill="#7A2E28" {...T} />
          {/* bandera de Andalucía presidiendo */}
          <rect x={534} y={300} width={12} height={780} fill={P.forja} />
          <circle cx={540} cy={294} r={14} fill={P.dorado} stroke={P.carbon} strokeWidth={3} />
          <Bandera x={546} y={320} ancho={300} alto={200} viento={0.55} velocidad={0.35} fase={1} />
          <circle cx={540} cy={640} r={260} fill="url(#foco)" opacity={0.5} />
        </g>
        <g transform={capa(cam, 1)}>
          {/* concejales */}
          {CONCEJALES.map((c, i) => {
            const a = aspecto(c.s);
            return (
              <Persona
                key={i}
                x={150 + i * 195}
                y={1500}
                alto={560}
                {...a}
                ropa={{ ...a.ropa, chaqueta: c.chaqueta, falda: false }}
                pelo={c.pelo}
                gafas={c.gafas ?? false}
                bigote={c.bigote ?? false}
                brazo={manos[i]}
                espejo={i > 2}
              />
            );
          })}
          {/* mesa con tapete */}
          <rect x={-100} y={1180} width={1280} height={40} fill="#4A3020" {...T} />
          <rect x={-100} y={1220} width={1280} height={420} fill={P.verdeOscuro} {...T} />
          <rect x={-100} y={1220} width={1280} height={420} fill="url(#tramaFina)" opacity={0.12} />
          {CONCEJALES.map((_, i) => (
            <g key={i} transform={`translate(${150 + i * 195} 1180)`}>
              <rect x={-60} y={-14} width={110} height={14} fill="#F3EFE4" stroke={P.carbon} strokeWidth={1.5} transform={`rotate(${-4 + i * 2})`} />
              <rect x={-52} y={-22} width={96} height={10} fill="#E8E1CF" stroke={P.carbon} strokeWidth={1.2} transform={`rotate(${3 - i})`} />
              <path d="M 60 0 L 60 -20 C 60 -70 30 -90 10 -100" stroke={P.forja} strokeWidth={5} fill="none" />
              <ellipse cx={8} cy={-104} rx={10} ry={14} fill={P.forja} />
              <rect x={44} y={-12} width={34} height={12} fill={P.forja} />
            </g>
          ))}
        </g>
        <Haces x={540} y={-300} angulo={6} opacidad={0.14} />
        <Motas n={18} opacidad={0.45} />
      </Lienzo>
      <Capa>
        <Etiqueta texto="1979 · PRIMER AYUNTAMIENTO DEMOCRÁTICO" x={540} y={1640} tam={36} desde={w(0, "primer") - 2} fondo={P.carbon} />
        {CONCEJALES.map((_, i) => {
          const p = manos[i];
          return p > 0 ? (
            <g key={i} transform={`translate(${(150 + i * 195 - cam.x) * cam.z + 540 + (i > 2 ? -10 : 10)} ${730}) scale(${p})`}>
              <circle r={34} fill={P.verde} stroke={P.blanco} strokeWidth={4} />
              <text y={14} textAnchor="middle" fontFamily={F.titular} fontSize={40} fill={P.blanco}>
                {i + 1}
              </text>
            </g>
          ) : null;
        })}
        <Titular lineas={["CINCO PARTIDOS.", "*UNA SOLA", "*REIVINDICACIÓN."]} x={540} y={330} tam={76} desde={fUnieron - 6} />
      </Capa>
    </>
  );
};

/* =========================================================
 * 8. EL GRAN FINAL
 * ======================================================= */

/** Recuerdo enmarcado (tarjeta sepia) con una mini ilustración dentro. */
const Recuerdo: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly giro: number; readonly p: number; readonly id: string; readonly children: React.ReactNode; readonly pie: string }> = ({
  x,
  y,
  w,
  h,
  giro,
  p,
  id,
  children,
  pie,
}) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y + (1 - p) * 220}) rotate(${giro * p}) scale(${0.85 + 0.15 * p})`} opacity={Math.min(1, p * 1.6)}>
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w + 0} height={h + 70} fill={P.carbon} opacity={0.45} />
      <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 90} fill="#EFE6D0" stroke={P.carbon} strokeWidth={3} />
      <clipPath id={`rec-${id}`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#rec-${id})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#CBB48A" />
        {children}
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#A98654" opacity={0.25} style={{ mixBlendMode: "multiply" }} />
      </g>
      <text x={0} y={h / 2 + 52} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={40} fill={P.carbon} letterSpacing={4}>
        {pie}
      </text>
    </g>
  );
};

/** La Línea de hoy: torres frente al mar, paseo con palmeras, puerto deportivo y el Peñón. */
const LineaHoy: React.FC<{ readonly frame: number }> = ({ frame }) => (
  <g>
    <g opacity={0.85}>
      <Penon x={130} y={640} ancho={900} tono="dia" />
    </g>
    <rect x={-400} y={1060} width={1900} height={200} fill="#3F7F9A" />
    {Array.from({ length: 20 }).map((_, i) => (
      <rect key={i} x={((i * 120 + frame * 0.6) % 1900) - 400} y={1080 + (i % 5) * 34} width={60} height={4} fill={P.blanco} opacity={0.6} />
    ))}
    {/* puerto deportivo */}
    {Array.from({ length: 9 }).map((_, i) => (
      <g key={i} transform={`translate(${660 + i * 46} 1180)`}>
        <line x1={0} y1={0} x2={0} y2={-150 - (i % 3) * 30} stroke={P.carbon} strokeWidth={3} />
        <path d="M -30 0 L 30 0 L 22 16 L -22 16 Z" fill={P.blanco} stroke={P.carbon} strokeWidth={2} />
      </g>
    ))}
    {/* torres de viviendas */}
    {[
      { x: -60, w: 200, h: 560, c: "#F1E9D6" },
      { x: 150, w: 170, h: 700, c: "#E7D2A6" },
      { x: 330, w: 220, h: 480, c: "#EFE8D8" },
      { x: 560, w: 150, h: 380, c: "#DDBE8E" },
      { x: 900, w: 240, h: 520, c: "#F1E9D6" },
    ].map((t, i) => (
      <g key={i}>
        <rect x={t.x} y={1520 - t.h} width={t.w} height={t.h} fill={t.c} {...T} />
        {Array.from({ length: Math.floor(t.h / 60) }).map((_, k) => (
          <g key={k}>
            <rect x={t.x + 10} y={1520 - t.h + 20 + k * 60} width={t.w - 20} height={30} fill="#5D7D8A" opacity={0.85} />
            <rect x={t.x + 4} y={1520 - t.h + 48 + k * 60} width={t.w - 8} height={8} fill={P.blanco} stroke={P.carbon} strokeWidth={1.2} />
          </g>
        ))}
        <rect x={t.x + t.w - 22} y={1520 - t.h} width={22} height={t.h} fill={P.carbon} opacity={0.12} />
      </g>
    ))}
    {/* paseo marítimo */}
    <rect x={-400} y={1515} width={1900} height={500} fill="#D7C7A3" stroke={P.carbon} strokeWidth={3} />
    {Array.from({ length: 30 }).map((_, i) => (
      <rect key={i} x={-400 + i * 64} y={1515} width={32} height={500} fill="#CDBB94" />
    ))}
    {[60, 340, 720, 1000].map((x, i) => (
      <Palmera key={x} x={x} y={1560} alto={360 + (i % 2) * 60} />
    ))}
  </g>
);

export const GranFinal: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fAulas = w(0, "aulas");
  const fGradas = w(0, "gradas");
  const fCalles = w(0, "calles");
  const fHist = w(0, "historia");
  const fPorque = w(1, "Porque");
  const fTambien = w(2, "También");
  const fLucho = w(2, "luchó");
  // clímax del himno (≈ 11 s después del inicio de la escena, ver Andalucia.tsx)
  const fClimax = fLucho + 34;
  const fDia = fClimax + 150;
  const fLogo = fDia + 92;
  const enHoy = frame >= fTambien + 6;
  const camRec = camara(frame, [0, fPorque, fTambien + 6], [
    { x: 540, y: 960, z: 1.0 },
    { x: 540, y: 940, z: 1.12 },
    { x: 540, y: 900, z: 1.6 },
  ]);
  const camHoy = camara(frame, mono(fTambien + 6, fClimax, d), [
    { x: 540, y: 1280, z: 1.45 },
    { x: 540, y: 1000, z: 1.0 },
    { x: 540, y: 980, z: 0.96 },
  ]);
  const ciudad1977 = prog(frame, fPorque - 6, fPorque + 20);
  const tarjetas = [fAulas, fGradas, fCalles, fHist].map((f) => prog(frame, f - 4, f + 14, suave) * (1 - prog(frame, fPorque - 4, fPorque + 14)));
  const telon = interpolate(frame, [fTambien - 12, fTambien + 16], [0, 1], clamp);
  const izado = prog(frame, fClimax - 40, fClimax + 30, suave);
  const color = interpolate(frame, [fTambien + 6, fClimax], [0.55, 1], clamp);
  const oscuro = prog(frame, fLogo - 10, fLogo + 14);
  return (
    <>
      {!enHoy ? (
        <Lienzo fondo={P.verdeOscuro} sepia={0.1}>
          <rect width={1080} height={1920} fill={P.verdeOscuro} />
          <rect width={1080} height={1920} fill="url(#tramaVerde)" opacity={0.4} />
          {/* la Línea de 1977, en sepia, aparece tras los recuerdos */}
          {ciudad1977 > 0 ? (
            <g opacity={ciudad1977} style={{ filter: "sepia(0.85) saturate(0.6)" }} transform={capa(camRec, 0.7)}>
              <rect width={1080} height={1920} fill="url(#cieloAlba)" />
              <Penon x={60} y={590} ancho={960} tono="sepia" />
              <rect x={-300} y={1150} width={1700} height={500} fill="#C9B691" />
              {[-80, 220, 450, 750, 960].map((x, i) => (
                <Casa key={i} x={x} y={1600} ancho={[300, 230, 300, 210, 260][i]} plantas={[3, 2, 3, 2, 3][i]} semilla={`c1-${i}`} />
              ))}
              <rect x={-300} y={1600} width={1700} height={400} fill={P.asfalto} />
              <Multitud semilla="fin77" filas={4} yFondo={1640} yFrente={1900} altoFondo={140} altoFrente={300} porFila={8} banderas={0.35} brazos={0.6} niebla="#C9B691" />
            </g>
          ) : null}
          <g transform={capa(camRec, 1)}>
            <Recuerdo x={300} y={560} w={400} h={300} giro={-6} p={tarjetas[0]} id="aulas" pie="SUS AULAS">
              <g transform="translate(-200 -150)">
                <rect width={400} height={300} fill="#9DB7BB" />
                <rect x={30} y={140} width={340} height={200} fill="#EADFC6" {...T} />
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={55 + i * 80} y={180} width={40} height={70} fill="#2F3A3A" />
                ))}
                <rect x={196} y={20} width={6} height={124} fill={P.forja} />
                <Bandera x={202} y={24} ancho={130} viento={1} fase={2} />
              </g>
            </Recuerdo>
            <Recuerdo x={780} y={700} w={380} h={300} giro={5} p={tarjetas[1]} id="gradas" pie="SUS GRADAS">
              <g transform="translate(-190 -150)">
                <rect width={380} height={300} fill="#B9B0A2" />
                {Array.from({ length: 4 }).map((_, f) =>
                  Array.from({ length: 14 }).map((__, i) => <circle key={`${f}${i}`} cx={i * 30 + 10} cy={20 + f * 26} r={9} fill={["#3A3633", "#8B847A", "#5C5650"][(i + f) % 3]} />),
                )}
                <rect x={0} y={120} width={380} height={180} fill="#4F7A3A" />
                <g transform="translate(70 160) scale(0.42)">
                  <rect x={0} y={0} width={320} height={300} fill="#F2F0EA" stroke={P.carbon} strokeWidth={6} />
                  {[0, 1, 2].map((i) => (
                    <rect key={i} x={30 + i * 100} y={0} width={46} height={300} fill="#1D1D1B" />
                  ))}
                  <rect x={300} y={60} width={120} height={60} fill={P.verde} stroke={P.carbon} strokeWidth={5} />
                  <rect x={300} y={80} width={120} height={20} fill={P.blanco} />
                  <circle cx={160} cy={-70} r={70} fill={P.piel} stroke={P.carbon} strokeWidth={6} />
                  <path d="M 90 -80 C 90 -160 230 -160 230 -80 C 200 -110 120 -110 90 -80 Z" fill="#2A1D15" />
                </g>
              </g>
            </Recuerdo>
            <Recuerdo x={320} y={1030} w={420} h={300} giro={4} p={tarjetas[2]} id="calles" pie="SUS CALLES">
              <g transform="translate(-210 -150)">
                <rect width={420} height={300} fill="#D8C9A6" />
                <Multitud semilla="rec" filas={4} yFondo={150} yFrente={300} altoFondo={50} altoFrente={140} porFila={7} x0={-20} x1={440} banderas={0.4} brazos={0.6} niebla="#D8C9A6" />
              </g>
            </Recuerdo>
            <Recuerdo x={760} y={1160} w={380} h={260} giro={-5} p={tarjetas[3]} id="seat" pie="RUMBO AL 4D">
              <g transform="translate(-190 -130)">
                <rect width={380} height={260} fill="#E0B571" />
                <rect x={0} y={190} width={380} height={70} fill={P.asfalto} />
                <Seat600 x={40} y={210} escala={0.95} ocupantes={[{ pelo: "#2A1D15" }, { pelo: "#5A3B23", melena: true }, { pelo: "#14110E" }]} bandera={<Bandera x={60} y={-178} ancho={150} viento={1} sentido={-1} velocidad={2} />} />
              </g>
            </Recuerdo>
          </g>
          <Motas n={20} opacidad={0.5} />
        </Lienzo>
      ) : (
        <Lienzo fondo="#9FBFC4" color={color}>
          <rect width={1080} height={1920} fill="url(#cieloOro)" />
          <g transform={capa(camHoy, 0.15)}>
            <circle cx={760} cy={620} r={260} fill="#FBE6B5" opacity={0.55} filter="url(#brillo)" />
          </g>
          <g transform={capa(camHoy, 0.55)}>
            <LineaHoy frame={frame} />
          </g>
          {/* la gran bandera ondea sobre la ciudad */}
          <g transform={capa(camHoy, 0.8)}>
            <rect x={150} y={1660 - 1380 * izado} width={16} height={1700} fill={P.forja} />
            <circle cx={158} cy={1660 - 1380 * izado - 8} r={18} fill={P.dorado} stroke={P.carbon} strokeWidth={3} />
            <Bandera x={166} y={1660 - 1380 * izado + 6} ancho={800} alto={500} viento={0.9 * izado + 0.1} velocidad={0.9} despliegue={Math.max(0.3, izado)} segmentos={32} fase={0} />
          </g>
          <Haces x={800} y={-300} angulo={22} opacidad={0.22} />
          <Motas n={24} opacidad={0.55} />
          {/* franja oscura para los rótulos finales */}
          <g transform={capa(camHoy, 0)} opacity={prog(frame, fClimax - 6, fClimax + 14)}>
            <rect x={0} y={820} width={1080} height={1100} fill="url(#sombraSuelo)" />
            <rect x={0} y={1060} width={1080} height={860} fill="url(#sombraSuelo)" />
          </g>
          {/* fundido a verde oscuro para la firma */}
          <rect width={1080} height={1920} fill={P.verdeOscuro} opacity={oscuro * 0.88} />
        </Lienzo>
      )}
      <Capa>
        <TelonBandera p={telon} />
        {/* cartela de papel para los rótulos finales */}
        {frame > fClimax - 8 && oscuro < 1 ? (
          <g opacity={1 - oscuro}>
            <rect x={70} y={1066} width={940 * prog(frame, fClimax - 8, fClimax + 8, suave)} height={384} fill={P.carbon} opacity={0.5} transform="translate(12 12)" />
            <rect x={70} y={1066} width={940 * prog(frame, fClimax - 8, fClimax + 8, suave)} height={384} fill={P.blanco} />
            <rect x={70} y={1066} width={940 * prog(frame, fClimax - 2, fClimax + 14, suave)} height={14} fill={P.verde} />
            <rect x={70} y={1436} width={940 * prog(frame, fClimax - 2, fClimax + 14, suave)} height={14} fill={P.verde} />
          </g>
        ) : null}
        <Titular lineas={["ANDALUCÍA TAMBIÉN", "SE CONSTRUYÓ", "*DESDE LA LÍNEA."]} x={540} y={1190} tam={72} desde={fClimax + 4} hasta={fDia - 12} color={P.carbon} sombra={null} />
        <g opacity={1 - prog(frame, fLogo - 10, fLogo + 4)}>
          <Etiqueta texto="4 DE DICIEMBRE" x={540} y={1200} tam={84} desde={fDia} fondo={P.verde} />
          <Titular lineas={["DÍA DE LA BANDERA", "*DE ANDALUCÍA"]} x={540} y={1340} tam={70} desde={fDia + 10} color={P.carbon} sombra={null} />
        </g>
        {oscuro > 0 ? (
          <g opacity={oscuro}>
            <foreignObject x={190} y={760} width={700} height={400}>
              <div style={{ width: 700, height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
                <Img src={MARCA.logo} style={{ width: 560, transform: `scale(${0.94 + 0.06 * oscuro})` }} />
              </div>
            </foreignObject>
            <Bandera x={420} y={1180} ancho={240} viento={0.8} fase={3} velocidad={0.8} />
            <text x={540} y={1440} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={36} letterSpacing={8} fill={P.blanco} opacity={0.85}>
              EDICIÓN ESPECIAL 4D
            </text>
          </g>
        ) : null}
      </Capa>
    </>
  );
};

