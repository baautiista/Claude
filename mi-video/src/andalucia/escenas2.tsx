/**
 * Escenas 4–6: rumbo al 4 de diciembre, Andalucía despierta y seis mil linenses en las calles.
 */
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { existe } from "../marca/marca";
import { Bandera } from "./Bandera";
import { capa, camara, mono, type PropsEscena } from "./base";
import { Casa, Palmera, Penon, Seat600 } from "./Ciudad";
import { Capa, clamp, Etiqueta, F, Haces, Lienzo, Motas, P, prog, suave, T, Titular } from "./estilo";
import { aspecto, Multitud, Persona } from "./Gente";

/* =========================================================
 * 4. RUMBO AL 4 DE DICIEMBRE
 * ======================================================= */

const OCUPANTES = [
  { pelo: "#2A1D15", canta: false },
  { pelo: "#5A3B23", melena: true, canta: false },
  { pelo: "#14110E", canta: false },
];

export const Seat: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fCano = w(1, "Cano");
  const fCant = w(1, "cantando");
  const llegada = prog(frame, fCano - 20, d, suave);
  const dist = interpolate(frame, [0, fCano - 20, d], [0, 22 * (fCano - 20), 22 * (fCano - 20) + 22 * (d - fCano + 20) * 0.45], clamp);
  const cam = camara(frame, [0, 60, d], [
    { x: 560, y: 1180, z: 1.3 },
    { x: 540, y: 1100, z: 1.05 },
    { x: 560, y: 1080, z: 1.0 },
  ]);
  const xCoche = 190 + Math.sin(frame / 40) * 12 + llegada * 60;
  const canta = frame > fCant - 4;
  const nombres = [
    { t: "FERNANDO", i: 0, y: 760, f: w(0, "Fernando") },
    { t: "ANA MARI", i: 1, y: 860, f: w(0, "Ana") },
    { t: "JUAN", i: 2, y: 960, f: w(0, "Juan") },
  ];
  const cartel = 1400 - (dist - 22 * w(0, "Algeciras") + 400) * 1;
  return (
    <>
      <Lienzo fondo="#E7C68F" sepia={0.12}>
        <rect width={1080} height={1920} fill="url(#cieloOro)" />
        <g transform={capa(cam, 0.15)}>
          <circle cx={820} cy={520} r={150} fill="#FBE6B5" opacity={0.6} filter="url(#brillo)" />
          <circle cx={820} cy={520} r={56} fill="#FCEFD0" />
        </g>
        {/* el Peñón se queda atrás */}
        <g transform={capa(cam, 0.3)}>
          <g transform={`translate(${-dist * 0.05} 0)`}>
            <g opacity={0.7}>
              <Penon x={-520} y={700} ancho={760} tono="ocaso" />
            </g>
          </g>
          {/* sierras del Campo de Gibraltar */}
          <path d={`M -400 1010 ${Array.from({ length: 16 }).map((_, i) => `Q ${-300 + i * 160 - ((dist * 0.12) % 160)} ${900 + (i % 3) * 30} ${-220 + i * 160 - ((dist * 0.12) % 160)} ${1000}`).join(" ")} L 1600 1100 L -400 1100 Z`} fill="#8C8B6A" opacity={0.75} />
        </g>
        {/* la bahía */}
        <g transform={capa(cam, 0.55)}>
          <rect x={-400} y={1040} width={1900} height={140} fill={P.mar} />
          {Array.from({ length: 18 }).map((_, i) => (
            <rect key={i} x={((i * 140 - dist * 0.3) % 1900 + 1900) % 1900 - 400} y={1060 + (i % 4) * 28} width={50} height={4} fill={P.blanco} opacity={0.5} />
          ))}
          <g transform={`translate(${900 - ((dist * 0.25) % 1600)} 1060)`}>
            <path d="M 0 0 L 200 0 L 180 26 L 12 26 Z" fill="#7A2E28" stroke={P.carbon} strokeWidth={2} />
            <rect x={140} y={-30} width={40} height={30} fill={P.blanco} stroke={P.carbon} strokeWidth={2} />
          </g>
          <rect x={-400} y={1170} width={1900} height={70} fill="#C2A774" />
          {/* matorral */}
          {Array.from({ length: 24 }).map((_, i) => (
            <circle key={i} cx={((i * 90 - dist * 0.55) % 2160 + 2160) % 2160 - 400} cy={1200} r={22 + (i % 3) * 10} fill={P.matorral} />
          ))}
        </g>
        {/* carretera */}
        <g transform={capa(cam, 1)}>
          <rect x={-400} y={1230} width={1900} height={240} fill={P.asfalto} />
          <rect x={-400} y={1230} width={1900} height={14} fill="#CFC6AE" />
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x={((i * 180 - dist) % 2520 + 2520) % 2520 - 400} y={1350} width={100} height={10} fill={P.blanco} opacity={0.8} />
          ))}
          {/* señal de Algeciras */}
          <g transform={`translate(${cartel} 1240)`}>
            <rect x={-6} y={-260} width={12} height={260} fill={P.forja} />
            <rect x={-150} y={-330} width={300} height={90} rx={8} fill="#2C5D8F" stroke={P.blanco} strokeWidth={6} />
            <text x={0} y={-270} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={54} fill={P.blanco} letterSpacing={2}>
              ALGECIRAS
            </text>
          </g>
          {/* Algeciras y la multitud al llegar */}
          <g transform={`translate(${1200 - llegada * 700} 0)`} opacity={Math.min(1, llegada * 2)}>
            {[0, 1, 2, 3].map((i) => (
              <Casa key={i} x={i * 240} y={1236} ancho={230} plantas={3 + (i % 2)} semilla={`alg${i}`} />
            ))}
            {Array.from({ length: 10 }).map((_, i) => {
              const a = aspecto(`al${i}`);
              return (
                <g key={i}>
                  {i % 3 === 0 ? <Bandera x={40 + i * 90} y={1000} ancho={90} viento={0.8} fase={i} mastil={240} /> : null}
                  <Persona x={30 + i * 90} y={1244} alto={170} {...a} andando paso={frame / 4 + i} brazo={i % 3 === 0 ? 0.6 : 0} />
                </g>
              );
            })}
          </g>
          <Seat600
            x={xCoche}
            y={1330}
            escala={2.1}
            giro={-dist * 3.5}
            ocupantes={OCUPANTES.map((o) => ({ ...o, canta }))}
            bandera={
              <g>
                <path d="M 104 -122 C 90 -126 80 -118 72 -112" stroke={P.piel} strokeWidth={12} strokeLinecap="round" fill="none" />
                <line x1={74} y1={-112} x2={60} y2={-178} stroke={P.forja} strokeWidth={4} />
                <Bandera x={60} y={-178} ancho={190} alto={124} viento={1} velocidad={2.4} sentido={-1} fase={2} />
              </g>
            }
          />
          {/* polvo de la carretera */}
          {Array.from({ length: 8 }).map((_, i) => {
            const k = ((frame * 2 + i * 13) % 40) / 40;
            return <circle key={i} cx={xCoche + 20 - k * 260} cy={1310 - k * 30 + (i % 3) * 6} r={8 + k * 26} fill="#D8C29A" opacity={0.45 * (1 - k)} />;
          })}
          {/* canciones de Carlos Cano: líneas de música que salen por la ventanilla */}
          {canta
            ? [0, 1, 2].map((i) => {
                const k = ((frame - fCant + i * 12) % 36) / 36;
                const x0 = xCoche + 2.1 * 180;
                const y0 = 1330 - 2.1 * 160;
                return <path key={i} d={`M ${x0 + k * 160} ${y0 - k * 200} q 20 -20 40 0 t 40 0 t 40 0`} stroke={P.blanco} strokeWidth={5} fill="none" strokeLinecap="round" opacity={(1 - k) * 0.9} />;
              })
            : null}
          {/* postes de teléfono en primer plano */}
          {Array.from({ length: 4 }).map((_, i) => {
            const x = ((i * 520 - dist * 1.7) % 2080 + 2080) % 2080 - 300;
            return (
              <g key={i}>
                <rect x={x} y={700} width={26} height={1300} fill="#3A2E22" />
                <rect x={x - 60} y={760} width={146} height={14} fill="#3A2E22" />
              </g>
            );
          })}
          <rect x={-400} y={1470} width={1900} height={600} fill="#B39A6B" />
          <rect x={-400} y={1470} width={1900} height={600} fill="url(#tramaFina)" opacity={0.08} />
        </g>
        <Motas n={14} opacidad={0.4} />
      </Lienzo>
      <Capa>
        <Etiqueta texto="4 DE DICIEMBRE DE 1977" x={540} y={330} tam={60} desde={w(0, "diciembre") - 6} fondo={P.verdeOscuro} />
        {nombres.map((n) => {
          const hx = xCoche + 2.1 * [222, 168, 112][n.i];
          const hy = 1330 - 2.1 * 140;
          const p = prog(frame, n.f - 2, n.f + 8);
          const sale = prog(frame, w(1, "con") - 6, w(1, "con") + 4);
          return (
            <g key={n.t} opacity={p * (1 - sale)}>
              <line x1={hx} y1={n.y + 14} x2={hx} y2={hy - 10} stroke={P.blanco} strokeWidth={3} strokeDasharray="6 6" />
              <circle cx={hx} cy={hy - 10} r={7} fill={P.blanco} stroke={P.carbon} strokeWidth={2} />
            </g>
          );
        })}
        {nombres.map((n) => (
          <Etiqueta key={n.t} texto={n.t} x={xCoche + 2.1 * [222, 168, 112][n.i]} y={n.y} tam={42} desde={n.f - 2} hasta={w(1, "con") - 6} fondo={P.blanco} color={P.carbon} />
        ))}
        <Etiqueta texto="SEAT 600" x={xCoche + 2.1 * 160} y={1560} tam={40} desde={w(0, "Seat")} hasta={w(1, "cantando")} fondo={P.carbon} />
        <Etiqueta texto="CANCIONES DE CARLOS CANO" x={540} y={460} tam={44} desde={w(1, "Carlos") - 4} fondo={P.verde} />
      </Capa>
    </>
  );
};

/* =========================================================
 * 5. ANDALUCÍA DESPIERTA (Plaza Alta, Algeciras)
 * ======================================================= */

const IglesiaPalma: React.FC = () => (
  <g transform="translate(540 1100)">
    <rect x={-330} y={-430} width={660} height={430} fill="#EDE3CC" {...T} />
    <rect x={-330} y={-430} width={660} height={430} fill="url(#tramaFina)" opacity={0.06} />
    <path d="M -350 -430 L 0 -560 L 350 -430 Z" fill="#E4D6B6" {...T} />
    <circle cx={0} cy={-470} r={34} fill="#8EA3A6" {...T} strokeWidth={2.5} />
    {[-250, -90, 90, 250].map((x) => (
      <rect key={x} x={x - 18} y={-420} width={36} height={420} fill="#D9B56C" stroke={P.carbon} strokeWidth={2} />
    ))}
    <path d="M -70 0 L -70 -200 A 70 70 0 0 1 70 -200 L 70 0 Z" fill="#4A3424" {...T} />
    {[-170, 170].map((x) => (
      <rect key={x} x={x - 30} y={-300} width={60} height={110} rx={30} fill="#2E2A25" />
    ))}
    {/* torre-campanario */}
    <g transform="translate(-420 0)">
      <rect x={-70} y={-720} width={140} height={720} fill="#EDE3CC" {...T} />
      <rect x={-80} y={-760} width={160} height={50} fill="#D9B56C" {...T} />
      <rect x={-40} y={-690} width={80} height={110} rx={40} fill="#2E2A25" />
      <path d="M -60 -760 C -60 -860 60 -860 60 -760 Z" fill="#3E7B8C" {...T} />
      <line x1={0} y1={-842} x2={0} y2={-900} stroke={P.carbon} strokeWidth={5} />
    </g>
  </g>
);

const Fuente: React.FC = () => (
  <g transform="translate(540 1230)">
    <ellipse cx={0} cy={0} rx={300} ry={60} fill="#3E6F9E" {...T} />
    {Array.from({ length: 16 }).map((_, i) => (
      <rect key={i} x={-290 + i * 36} y={-8} width={30} height={30} fill={i % 2 ? "#E8C05A" : "#F1ECDD"} stroke="#2C5D8F" strokeWidth={3} />
    ))}
    <rect x={-30} y={-150} width={60} height={150} fill="#E8DFC9" {...T} />
    <ellipse cx={0} cy={-150} rx={90} ry={22} fill="#E8DFC9" {...T} />
  </g>
);

export const Despierta: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fMillon = w(0, "millón");
  const fLin = w(1, "linenses");
  const fY = w(1, "Y");
  const cam = camara(frame, mono(0, fMillon - 10, fMillon + 40, fY, fLin + 4, d), [
    { x: 540, y: 1560, z: 1.75 },
    { x: 540, y: 1300, z: 1.25 },
    { x: 540, y: 1060, z: 0.86 },
    { x: 540, y: 1060, z: 0.84 },
    { x: 700, y: 1420, z: 1.3 },
    { x: 700, y: 1430, z: 1.34 },
  ]);
  const cuenta = Math.round(interpolate(frame, [fMillon - 6, fMillon + 30], [0, 1500000], { ...clamp, easing: suave }) / 1000) * 1000;
  const fmt = cuenta.toLocaleString("es-ES").replace(/,/g, ".");
  const fueraTit = fY - 6;
  const marca = prog(frame, fLin - 4, fLin + 18);
  return (
    <>
      <Lienzo fondo="#E9C98E" sepia={0.12}>
        <rect width={1080} height={1920} fill="url(#cieloOro)" />
        <g transform={capa(cam, 0.6)}>
          <IglesiaPalma />
          <Palmera x={80} y={1120} alto={420} />
          <Palmera x={1000} y={1120} alto={380} />
          <rect x={-600} y={1090} width={2300} height={900} fill="#D8C9A6" />
          <Fuente />
        </g>
        <g transform={capa(cam, 1)}>
          <Multitud
            semilla="plaza"
            filas={10}
            yFondo={1150}
            yFrente={1980}
            altoFondo={70}
            altoFrente={430}
            porFila={18}
            x0={-500}
            x1={1580}
            banderas={0.24}
            brazos={0.7}
            niebla="#E9C98E"
            pancartas={[
              { texto: "ESTATUTO DE AUTONOMÍA", fila: 3, x: 330 },
              { texto: "ANDALUCÍA", fila: 2, x: 820, color: P.verde },
              { texto: "LA LÍNEA", fila: 5, x: 700, color: P.verde },
            ]}
          />
          {/* señalamos a los linenses */}
          {marca > 0 ? (
            <ellipse cx={700} cy={1268} rx={190} ry={90} fill="none" stroke={P.blanco} strokeWidth={8} strokeDasharray={`${marca * 900} 900`} transform="rotate(-6 700 1268)" />
          ) : null}
        </g>
        <Haces x={700} y={-300} angulo={18} opacidad={0.2} />
        <Motas n={20} opacidad={0.5} />
      </Lienzo>
      <Capa>
        <Etiqueta texto="PLAZA ALTA · ALGECIRAS" x={540} y={300} tam={40} desde={6} hasta={fMillon - 10} fondo={P.carbon} />
        {frame >= fMillon - 6 && frame < fueraTit + 10 ? (
          <g opacity={1 - prog(frame, fueraTit, fueraTit + 10)}>
            <text x={545} y={446} textAnchor="middle" fontFamily={F.titular} fontSize={128} fill={P.carbon} opacity={0.85}>
              {fmt}
            </text>
            <text x={540} y={440} textAnchor="middle" fontFamily={F.titular} fontSize={128} fill={P.blanco}>
              {fmt}
            </text>
          </g>
        ) : null}
        <Etiqueta texto="ANDALUCES" x={540} y={540} tam={58} desde={fMillon + 14} hasta={fueraTit} fondo={P.verde} />
        <Titular lineas={["UNA MISMA", "*REIVINDICACIÓN"]} x={540} y={690} tam={76} desde={w(0, "autonomía") - 8} hasta={fueraTit} />
        <Etiqueta texto="TAMBIÉN LOS LINENSES" x={540} y={420} tam={56} desde={fLin - 2} fondo={P.verdeOscuro} />
      </Capa>
    </>
  );
};

/* =========================================================
 * 6. SEIS MIL LINENSES EN LAS CALLES
 * ======================================================= */

const VP = { x: 540, y: 1000 };
/** Proyección de un punto de fachada: lado (-1 izq, 1 dcha), profundidad z ≥ 1, altura h (0 = suelo). */
const pf = (lado: -1 | 1, z: number, h: number): [number, number] => {
  const xn = lado === -1 ? -60 : 1140;
  const yn = 1760 - h * 900;
  return [VP.x + (xn - VP.x) / z, VP.y + (yn - VP.y) / z];
};
const quad = (lado: -1 | 1, z0: number, z1: number, h0: number, h1: number) => {
  const a = pf(lado, z0, h0);
  const b = pf(lado, z1, h0);
  const c = pf(lado, z1, h1);
  const e = pf(lado, z0, h1);
  return `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]} L ${e[0]} ${e[1]} Z`;
};
const TRAMOS = [1, 1.5, 2.1, 2.9, 3.9, 5.3, 7.2, 10];
const COLORES = ["#EFE8D8", "#E7D2A6", "#F1E9D6", "#DDBE8E", "#E9DCC4", "#D7C5A0", "#EFE8D8"];

const Fachadas: React.FC<{ readonly lado: -1 | 1; readonly frame: number }> = ({ lado, frame }) => (
  <g>
    {TRAMOS.slice(0, -1).map((z0, i) => {
      const z1 = TRAMOS[i + 1];
      const alto = 0.78 + ((i * 7 + (lado === 1 ? 3 : 0)) % 4) * 0.1;
      const c = COLORES[(i + (lado === 1 ? 2 : 0)) % COLORES.length];
      const plantas = alto > 0.95 ? 3 : 2;
      const cols = 2;
      return (
        <g key={i}>
          <path d={quad(lado, z0, z1, 0, alto)} fill={c} stroke={P.carbon} strokeWidth={2.5 / Math.sqrt(z0)} />
          <path d={quad(lado, z0, z1, alto, alto + 0.03)} fill={P.calSombra} stroke={P.carbon} strokeWidth={1.5} />
          <path d={quad(lado, z0, z1, 0, 0.06)} fill="#8A6A4E" opacity={0.85} />
          {Array.from({ length: plantas }).map((_, k) =>
            Array.from({ length: cols }).map((__, j) => {
              const za = z0 + ((z1 - z0) * (j + 0.28)) / cols;
              const zb = z0 + ((z1 - z0) * (j + 0.72)) / cols;
              const ha = 0.12 + k * ((alto - 0.1) / plantas);
              const hb = ha + (alto - 0.1) / plantas - 0.1;
              const bandera = (i + j + k + (lado === 1 ? 1 : 0)) % 4 === 0 && k > 0;
              const [bx, by] = pf(lado, (za + zb) / 2, ha - 0.02);
              return (
                <g key={`${k}${j}`}>
                  <path d={quad(lado, za, zb, ha, hb)} fill="#2E2A25" />
                  <path d={quad(lado, za - 0.04, zb + 0.04, ha - 0.035, ha - 0.015)} fill={P.forja} />
                  {bandera ? (
                    <g transform={`translate(${bx} ${by}) scale(${1.4 / za})`}>
                      <Bandera x={0} y={0} ancho={lado === -1 ? 150 : 150} alto={110} viento={0.25} fase={i + j} sentido={lado === -1 ? 1 : -1} velocidad={0.6} />
                    </g>
                  ) : null}
                </g>
              );
            }),
          )}
        </g>
      );
    })}
    {frame < 0 ? null : null}
  </g>
);

export const SeisMil: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fSeis = w(0, "seis");
  const fF1 = w(1, "La");
  const fAlm = w(1, "Almería");
  const cam = camara(frame, mono(0, fSeis - 6, fSeis + 30, fF1, d), [
    { x: 540, y: 1300, z: 1.4 },
    { x: 540, y: 1200, z: 1.2 },
    { x: 540, y: 1010, z: 0.98 },
    { x: 540, y: 1020, z: 1.0 },
    { x: 540, y: 1040, z: 1.08 },
  ]);
  const cifra = prog(frame, fSeis - 4, fSeis + 22, suave);
  const recorte = existe("andalucia/el-pais-1979.jpg");
  const pRec = prog(frame, w(0, "ciudad") - 4, w(0, "ciudad") + 14, suave) * (1 - prog(frame, fF1 - 4, fF1 + 8));
  return (
    <>
      <Lienzo fondo="#DCC9A1" sepia={0.1}>
        <rect width={1080} height={1920} fill="url(#cieloDia)" />
        <g transform={capa(cam, 0.5)}>
          <g opacity={0.78}>
            <Penon x={300} y={730} ancho={500} tono="dia" />
          </g>
        </g>
        <g transform={capa(cam, 1)}>
          {/* calle */}
          <path d={`M ${pf(-1, 1, 0)[0]} ${pf(-1, 1, 0)[1]} L ${VP.x - 6} ${VP.y + 40} L ${VP.x + 6} ${VP.y + 40} L ${pf(1, 1, 0)[0]} ${pf(1, 1, 0)[1]} L 1200 2000 L -120 2000 Z`} fill="#BFAE8C" />
          <Fachadas lado={-1} frame={frame} />
          <Fachadas lado={1} frame={frame} />
          {/* el 6.000 monumental, entre los edificios */}
          {cifra > 0 ? (
            <g transform={`translate(540 ${960 + (1 - cifra) * 300}) scale(${0.9 + 0.1 * cifra})`} opacity={Math.min(1, cifra * 1.4)}>
              <text x={10} y={12} textAnchor="middle" fontFamily={F.titular} fontSize={240} fill={P.carbon} opacity={0.8} letterSpacing={-8}>
                6.000
              </text>
              <text x={0} y={0} textAnchor="middle" fontFamily={F.titular} fontSize={240} fill={P.blanco} stroke={P.verdeOscuro} strokeWidth={6} letterSpacing={-8}>
                6.000
              </text>
              <rect x={-300} y={30} width={600 * cifra} height={26} fill={P.verde} />
            </g>
          ) : null}
          <Multitud
            semilla="seismil"
            filas={12}
            yFondo={1060}
            yFrente={1990}
            altoFondo={34}
            altoFrente={440}
            porFila={14}
            x0={-200}
            x1={1280}
            x0Fondo={470}
            x1Fondo={610}
            banderas={0.22}
            brazos={0.4}
            niebla="#DCC9A1"
            pancartas={[{ texto: "AUTONOMÍA", fila: 6, x: 540, color: P.verde }]}
          />
        </g>
        <Haces x={200} y={-300} angulo={-14} opacidad={0.16} />
        <Motas n={16} opacidad={0.4} />
      </Lienzo>
      <Capa>
        <Etiqueta texto="DICIEMBRE DE 1979" x={540} y={300} tam={56} desde={w(0, "Dos") - 2} hasta={fF1 - 6} fondo={P.verdeOscuro} />
        <Etiqueta texto="LINENSES" x={540} y={440} tam={64} desde={fSeis + 14} hasta={fF1 - 6} fondo={P.verde} />
        {recorte && pRec > 0 ? (
          <g transform={`translate(${780 + (1 - pRec) * 500} 640) rotate(4)`}>
            <foreignObject x={-220} y={-160} width={440} height={320}>
              <div style={{ width: 440, height: 320, background: "#F1ECDD", boxShadow: "10px 10px 0 rgba(27,28,26,0.5)", overflow: "hidden" }}>
                <Img src={staticFile("andalucia/el-pais-1979.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + (frame - w(0, "ciudad")) / 400})` }} />
              </div>
            </foreignObject>
          </g>
        ) : null}
        <Titular lineas={["MÁS QUE", "*ALMERÍA CAPITAL"]} x={540} y={420} tam={80} desde={fAlm - 8} />
      </Capa>
    </>
  );
};
