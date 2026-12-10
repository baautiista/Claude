/**
 * Escenas 5–7: lejos de los despachos (mapa de España y la torre), ¿y si la Verja estuviera en
 * Madrid? (Gran Vía, Paseo de Gracia, match cut a la Verja real) y la pregunta final.
 */
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame } from "remotion";
import { Multitud, Persona } from "../andalucia/Gente";
import { MARCA } from "../marca/marca";
import { Casa, CasaAmatller, CasaBatllo, CIUDADES, D_ESPANA, FachadaMadrid, Farola, FarolaGracia, LucesCiudad, Metropolis, Penon, pe, VerjaGrande } from "./decorados";
import { camara, capa, clamp, Etiqueta, F, golpe, lerp, Lienzo, P, prog, Rotulo, suave, T } from "./estilo";
import type { PropsEscena } from "./escenas1";
import { Politico, Trabajador } from "./personajes";

const Svg: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {children}
    </svg>
  </AbsoluteFill>
);

/* =========================================================
 * 5. LEJOS DE LOS DESPACHOS
 * ======================================================= */

const VIAS: (keyof typeof CIUDADES)[][] = [
  ["madrid", "zaragoza", "barcelona"],
  ["madrid", "valencia"],
  ["madrid", "cordoba", "sevilla"],
  ["cordoba", "bobadilla", "malaga"],
  ["madrid", "valladolid", "coruna"],
  ["valladolid", "bilbao"],
  ["madrid", "alicante"],
];

export const Lejos: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fLejos = w(0, "demasiado");
  const fDesp = w(0, "despachos");
  const enTorre = f >= fDesp - 4;
  const [mx, my] = CIUDADES.madrid;
  const [lx, ly] = CIUDADES.laLinea;
  const cam = camara(f, [0, fLejos - 6, fLejos + 24, fDesp], [
    { x: mx, y: my, z: 1.9 },
    { x: 540, y: 900, z: 1.0 },
    { x: lx, y: ly, z: 2.8 },
    { x: lx, y: ly + 20, z: 3.0 },
  ]);
  const vias = prog(f, 4, fLejos - 6, suave);
  // torre de los despachos
  const fT = f - fDesp;
  const camT = camara(fT, [0, 40, d - fDesp], [
    { x: 540, y: 1500, z: 1.0 },
    { x: 540, y: 900, z: 1.0 },
    { x: 540, y: 520, z: 1.12 },
  ]);
  const cartas = [
    { t: "VOTOS", f: w(0, "votos"), dir: -1 },
    { t: "INVERSIONES", f: w(0, "inversiones"), dir: 1 },
    { t: "PRESUPUESTOS", f: w(0, "presupuestos"), dir: -1 },
  ];
  if (enTorre) {
    return (
      <>
        <Lienzo fondo="#1E2A4A">
          <rect width={1080} height={1920} fill="url(#cieloFrio)" />
          <g transform={capa(camT, 1)}>
            {/* la ciudad, diminuta al pie de la torre */}
            <rect x={-400} y={1700} width={1900} height={600} fill="#D8C9A6" />
            <g transform="translate(120 1700) scale(0.22)">
              <Penon x={0} y={-600} ancho={900} tono="dia" />
            </g>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={40 + i * 26} y={1688 - (i % 3) * 6} width={20} height={14 + (i % 3) * 6} fill={P.cal} stroke={P.carbon} strokeWidth={1.5} />
            ))}
            <text x={200} y={1760} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={30} fill={P.carbon} letterSpacing={3}>
              LA LÍNEA
            </text>
            {/* la torre */}
            <path d="M 420 1700 L 460 -200 L 760 -200 L 800 1700 Z" fill="#8FA3C6" {...T} strokeWidth={5} />
            {Array.from({ length: 34 }).map((_, k) =>
              Array.from({ length: 5 }).map((__, i) => {
                const y = 1640 - k * 56;
                const inset = ((1700 - y) / 1900) * 40;
                return <rect key={`${k}${i}`} x={430 + inset + i * ((360 - inset * 2) / 5)} y={y} width={(360 - inset * 2) / 5 - 10} height={36} fill={k > 27 ? "#E9F0FF" : "#4E6290"} opacity={0.9} />;
              }),
            )}
            {/* despachos en lo alto */}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${500 + i * 100} ${70 + (i % 2) * 56}) scale(0.14)`}>
                <Politico x={0} y={0} escala={1} boca={Math.abs(Math.sin(f / 4 + i))} brazo={0.3} traje="#1E2840" mirada={i - 1} />
              </g>
            ))}
            {cartas.map((c) => {
              const e = prog(f, c.f - 2, c.f + 26, suave);
              if (e <= 0) return null;
              return (
                <g key={c.t} transform={`translate(${610 + c.dir * e * 520} ${140 + e * 120 - Math.sin(e * Math.PI) * 120}) rotate(${c.dir * e * 18})`} opacity={1 - prog(f, c.f + 28, c.f + 40)}>
                  <rect x={-170} y={-50} width={340} height={100} rx={10} fill={P.amarillo} {...T} strokeWidth={4} />
                  <text x={0} y={18} textAnchor="middle" fontFamily={F.titular} fontSize={c.t.length > 10 ? 38 : 50} fill={P.marino}>
                    {c.t}
                  </text>
                </g>
              );
            })}
          </g>
          <rect width={1080} height={1920} fill="#2B3A6C" opacity={0.15} style={{ mixBlendMode: "multiply" }} />
        </Lienzo>
        <Svg>
          <Rotulo lineas={["LEJOS DE", "*LOS DESPACHOS"]} y={330} tam={84} desde={4} />
        </Svg>
      </>
    );
  }
  return (
    <Lienzo fondo="#9DB4D6">
      <g transform={capa(cam, 1)}>
        <rect x={-500} y={-500} width={2100} height={2900} fill="#7F9CC6" />
        <rect x={-500} y={-500} width={2100} height={2900} fill="url(#rayado)" opacity={0.06} />
        <path d={D_ESPANA} fill="#ECE6D8" stroke={P.carbon} strokeWidth={4} strokeLinejoin="round" />
        {/* vías */}
        {VIAS.map((ruta, i) => {
          const pts = ruta.map((c) => CIUDADES[c]);
          const dd = pts.slice(1).reduce((acc, p, k) => acc + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
          return (
            <g key={i}>
              <path d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`} stroke={P.carbon} strokeWidth={7} fill="none" strokeDasharray={`${dd * vias} ${dd}`} />
              <path d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`} stroke={P.blanco} strokeWidth={3} fill="none" strokeDasharray="6 8" opacity={vias} />
            </g>
          );
        })}
        <path d={`M ${CIUDADES.bobadilla.join(" ")} L ${CIUDADES.algeciras.join(" ")}`} stroke={P.carbon} strokeWidth={4} fill="none" strokeDasharray="3 6" opacity={vias} />
        {Object.entries(CIUDADES)
          .filter(([k]) => !["madrid", "laLinea", "bobadilla"].includes(k))
          .map(([k, [x, y]]) => (
            <circle key={k} cx={x} cy={y} r={7} fill={P.blanco} stroke={P.carbon} strokeWidth={3} />
          ))}
        {/* Madrid: edificios institucionales, focos y conexiones */}
        <g transform={`translate(${mx} ${my})`}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M 0 0 L ${-220 + i * 220 + Math.sin(f / 12 + i) * 80} -500 L ${-160 + i * 220 + Math.sin(f / 12 + i) * 80} -500 Z`} fill="#EAF2FF" opacity={0.18} />
          ))}
          <rect x={-60} y={-70} width={120} height={70} fill="#C9D3E6" {...T} strokeWidth={3} />
          {[-45, -15, 15, 45].map((x) => (
            <rect key={x} x={x - 6} y={-62} width={12} height={58} fill="#EEF2FA" />
          ))}
          <path d="M -70 -70 L 0 -104 L 70 -70 Z" fill="#AEBBD3" {...T} strokeWidth={3} />
          <rect x={60} y={-150} width={40} height={150} fill="#7F93B8" {...T} strokeWidth={3} />
          <rect x={-110} y={-120} width={44} height={120} fill="#9AACCB" {...T} strokeWidth={3} />
          <path d="M -30 -104 C -30 -140 30 -140 30 -104 Z" fill="#5B6680" {...T} strokeWidth={3} />
          <circle r={130 + Math.sin(f / 6) * 10} fill="url(#luzFria)" opacity={0.5} />
        </g>
        <text x={mx} y={my + 50} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={34} fill={P.marino} letterSpacing={4}>
          MADRID
        </text>
        {/* La Línea, pequeña junto al Peñón */}
        <g transform={`translate(${lx + 6} ${ly + 8}) scale(0.03)`}>
          <Penon x={-200} y={-500} ancho={900} tono="dia" />
        </g>
        <circle cx={lx} cy={ly} r={5} fill={P.amarillo} stroke={P.carbon} strokeWidth={2} />
        <text x={lx + 14} y={ly - 8} fontFamily={F.condensada} fontWeight={800} fontSize={14} fill={P.carbon} letterSpacing={1} opacity={prog(f, fLejos, fLejos + 20)}>
          LA LÍNEA
        </text>
      </g>
      <rect width={1080} height={1920} fill="#2B3A6C" opacity={0.12} style={{ mixBlendMode: "multiply" }} />
    </Lienzo>
  );
};

/* =========================================================
 * 6. ¿Y SI LA VERJA ESTUVIERA EN MADRID?
 * ======================================================= */

const Prensa: React.FC<{ readonly f: number; readonly y: number; readonly op: number }> = ({ f, y, op }) => (
  <g opacity={op}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${120 + i * 270} ${y})`}>
        <Persona x={0} y={0} alto={260} ropa={{ camisa: "#3E4A60", pantalon: "#2F2C28", chaqueta: "#55607A" }} pelo={i % 2 ? "melena" : "corto"} brazo={0.6} />
        <rect x={10} y={-210} width={70} height={46} rx={6} fill="#22252C" stroke={P.carbon} strokeWidth={2} />
        <circle cx={78} cy={-188} r={14} fill="#5B6680" />
        {(f + i * 7) % 23 < 2 ? <circle cx={80} cy={-188} r={60} fill="#FFFFFF" opacity={0.9} /> : null}
      </g>
    ))}
  </g>
);

const Helicoptero: React.FC<{ readonly f: number; readonly x: number; readonly y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x + Math.sin(f / 20) * 30} ${y + Math.sin(f / 13) * 10})`}>
    <ellipse rx={90} ry={44} fill="#3E4A60" {...T} />
    <rect x={60} y={-10} width={150} height={16} fill="#3E4A60" {...T} strokeWidth={2} />
    <line x1={-160 * Math.cos(f)} y1={-56} x2={160 * Math.cos(f)} y2={-56} stroke={P.carbon} strokeWidth={6} />
    <path d="M -60 -10 C -50 -36 0 -40 20 -10 Z" fill="#9DB4D6" />
    <text x={0} y={22} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={22} fill={P.blanco}>
      TV
    </text>
  </g>
);

const Cola: React.FC<{ readonly f: number; readonly semilla: string; readonly y: number; readonly p: number }> = ({ semilla, y, p }) => (
  <g opacity={p}>
    <Multitud semilla={semilla} filas={4} yFondo={y} yFrente={y + 230} altoFondo={110} altoFrente={210} porFila={12} banderas={0} andando={false} />
  </g>
);

export const VerjaEnMadrid: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fVerja = w(0, "verja");
  const fBcn = w(1);
  const fGracia = w(1, "Gracia");
  const fMatch = w(2);
  const fOnce = w(2, "once");
  const escena = f < fBcn ? "madrid" : f < fMatch ? "bcn" : "linea";
  const desc = (f0: number) => {
    const t = (f - f0) / 30;
    if (t < 0) return -1600;
    const caida = Math.min(1, t / 0.45);
    return -1600 * (1 - caida * caida) + (caida >= 1 ? -Math.abs(Math.sin((t - 0.45) * 14)) * 40 * Math.exp(-(t - 0.45) * 6) : 0);
  };
  const temblor = (f0: number) => (f > f0 + 13 && f < f0 + 24 ? (random(`v${f}`) - 0.5) * 22 : 0);
  // match cut: zoom a la verja y aparición de la Verja real
  const zoomMatch = prog(f, fMatch - 10, fMatch + 4, golpe);
  const camL = camara(f - fMatch, [0, 30, d - fMatch], [
    { x: 540, y: 1100, z: 1.6 },
    { x: 540, y: 1000, z: 1.0 },
    { x: 540, y: 960, z: 0.95 },
  ]);
  const apaga = prog(f, fMatch + 10, fMatch + 50);
  if (escena === "linea") {
    return (
      <>
        <Lienzo fondo="#1B2340">
          <g transform={capa(camL, 0.3)}>
            <rect x={-300} y={-300} width={1700} height={2600} fill="url(#cieloAlbaV)" />
          </g>
          <g transform={capa(camL, 0.5)} opacity={0.9}>
            <Penon x={60} y={560} ancho={960} tono="alba" />
          </g>
          <g transform={capa(camL, 1)}>
            <rect x={-400} y={1250} width={1900} height={900} fill="#9C8F7A" />
            <Prensa f={f} y={1820} op={1 - apaga} />
            <Cola f={f} semilla="lineaq" y={1330} p={1} />
            <VerjaGrande x0={-200} x1={1300} y={1500} alto={720} paso={60} barrote={16} color="#20232B" />
            <rect x={-400} y={1500} width={1900} height={60} fill="#7E735F" />
            {Array.from({ length: 10 }).map((_, i) => (
              <Trabajador key={i} x={-60 + i * 130 + ((f * 1.4) % 130)} y={1760 + (i % 2) * 18} alto={230} andando paso={f / 3 + i} mochila={i % 3 === 0} />
            ))}
          </g>
          {/* los focos se apagan */}
          <rect width={1080} height={1920} fill="#FFFFFF" opacity={(1 - apaga) * 0.12} />
          <rect width={1080} height={1920} fill="#081333" opacity={apaga * 0.25} />
        </Lienzo>
        <Svg>
          <Etiqueta texto="LA LÍNEA · GIBRALTAR · LA VERJA REAL" x={540} y={290} tam={38} desde={2} fondo={P.marino} />
          {f >= fOnce - 4 ? <Rotulo lineas={["11.000", "*CADA MAÑANA"]} y={470} tam={130} desde={fOnce - 4} color={P.amarillo} /> : null}
        </Svg>
      </>
    );
  }
  const madrid = escena === "madrid";
  const f0 = madrid ? fVerja : fGracia;
  const local = madrid ? f : f - fBcn;
  const cam = camara(local, [0, 40, 120], [
    { x: 540, y: 1000, z: 1.12 },
    { x: 540, y: 980, z: 1.0 },
    { x: 540, y: 980, z: 0.98 },
  ]);
  const cola = prog(f, f0 + 18, f0 + 50);
  const prensa = prog(f, f0 + 30, f0 + 50);
  const zoom = escena === "bcn" ? zoomMatch : 0;
  return (
    <>
      <Lienzo fondo="#B9C6DC">
        <g transform={`translate(540 1150) scale(${1 + zoom * 2.4}) translate(-540 -1150) translate(${temblor(f0)} 0)`}>
          <rect width={1080} height={1920} fill="url(#cieloFrio)" />
          <g transform={capa(cam, 0.6)}>
            {madrid ? (
              <g>
                <FachadaMadrid x={560} y={1500} ancho={260} alto={820} semilla="gv1" cupula />
                <FachadaMadrid x={820} y={1500} ancho={300} alto={700} semilla="gv2" />
                <FachadaMadrid x={-60} y={1500} ancho={180} alto={760} semilla="gv3" />
                <Metropolis x={330} y={1500} escala={0.92} />
              </g>
            ) : (
              <g>
                <CasaAmatller x={150} y={1500} escala={0.85} />
                <CasaBatllo x={560} y={1500} escala={0.9} />
                <FachadaMadrid x={780} y={1500} ancho={320} alto={760} semilla="pg1" />
                <FarolaGracia x={940} y={1560} escala={1} />
              </g>
            )}
          </g>
          <g transform={capa(cam, 1)}>
            <rect x={-400} y={1500} width={1900} height={600} fill="#5A5C66" />
            {Array.from({ length: 10 }).map((_, i) => (
              <rect key={i} x={-300 + i * 180} y={1640} width={90} height={12} fill={P.blanco} opacity={0.7} />
            ))}
            {local < 40 ? (
              <g>
                {[0, 1, 2].map((i) => (
                  <rect key={i} x={((local * 14 + i * 400) % 1600) - 300} y={1560 + i * 40} width={180} height={60} rx={12} fill={["#C8312B", "#E9E3D6", "#3E4A60"][i]} stroke={P.carbon} strokeWidth={3} />
                ))}
              </g>
            ) : null}
            <Cola f={f} semilla={madrid ? "gvq" : "pgq"} y={1560} p={cola} />
            <Prensa f={f} y={1880} op={prensa} />
            <g transform={`translate(0 ${desc(f0)})`}>
              <VerjaGrande x0={-200} x1={1300} y={1640} alto={900} paso={70} barrote={20} color="#1E2128" />
            </g>
            {f > f0 + 12 && f < f0 + 40
              ? Array.from({ length: 10 }).map((_, i) => (
                  <circle key={i} cx={-100 + i * 140} cy={1640 - (f - f0 - 12) * 3} r={30 + (f - f0 - 12) * 3} fill="#CFC6B4" opacity={Math.max(0, 0.5 - (f - f0 - 12) / 56)} />
                ))
              : null}
          </g>
          <g transform={capa(cam, 0.4)} opacity={prensa}>
            <Helicoptero f={f} x={760} y={420} />
          </g>
        </g>
      </Lienzo>
      <Svg>
        <Etiqueta texto="SITUACIÓN HIPOTÉTICA" x={540} y={260} tam={44} desde={2} fondo={P.rojo} />
        <Etiqueta texto={madrid ? "GRAN VÍA · MADRID" : "PASEO DE GRACIA · BARCELONA"} x={540} y={340} tam={38} desde={madrid ? w(0, "Gran") - 2 : fGracia - 4} fondo={P.marino} />
        {prensa > 0 ? (
          <g opacity={prensa}>
            <rect x={60} y={1160} width={960} height={64} fill={P.rojo} />
            <text x={84} y={1206} fontFamily={F.condensada} fontWeight={800} fontSize={40} fill={P.blanco} letterSpacing={1}>
              ÚLTIMA HORA (HIPOTÉTICO)
            </text>
            <rect x={60} y={1224} width={960} height={70} fill={P.blanco} />
            <text x={84} y={1272} fontFamily={F.titular} fontSize={34} fill={P.carbon}>
              {madrid ? "UNA VERJA CORTA LA GRAN VÍA" : "UNA VERJA CORTA EL PASEO DE GRACIA"}
            </text>
          </g>
        ) : null}
      </Svg>
    </>
  );
};

/* =========================================================
 * 7. LA PREGUNTA FINAL
 * ======================================================= */

const PREGUNTA = ["¿NO", "LES", "DA", "VERGÜENZA", "QUE", "SIGAMOS", "DEPENDIENDO", "DE", "CRUZAR", "UNA", "FRONTERA", "PARA", "PODER", "VIVIR?"];
const LINEAS_PREGUNTA = [[0, 1, 2], [3], [4, 5], [6], [7, 8], [9, 10], [11, 12], [13]];

export const PreguntaFinal: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fDiscuten = w(1, "discuten");
  const fAsi = w(2);
  const fPreg = w(3);
  const fQuizas = w(4);
  const fin = d;
  // A: cruza la Verja de vuelta, de noche (y el «PARO» en las persianas)
  // B: calles de La Línea hasta su casa
  // C: la cámara se eleva sobre la ciudad
  const fB = w(1) - 6;
  const fC = fAsi - 10;
  const fase = f < fB ? "verja" : f < fC ? "calle" : "ciudad";
  const desat = prog(f, fC + 20, fPreg + 10);
  const filtro = `saturate(${1 - desat * 0.85})`;
  const tarjeta = prog(f, fQuizas - 6, fQuizas + 10, golpe);
  return (
    <>
      {fase === "verja" ? (
        <Lienzo fondo="#081333">
          <rect width={1080} height={1920} fill="url(#cieloNocheV)" />
          <g transform={`translate(${-f * 0.6} 0)`}>
            <Penon x={500} y={600} ancho={900} tono="noche" />
          </g>
          <rect x={-100} y={1350} width={1300} height={700} fill="#3A3A44" />
          {/* persianas bajadas */}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${60 + i * 330} 980)`}>
              <rect width={300} height={370} fill="#5C5E66" stroke={P.carbon} strokeWidth={4} />
              {Array.from({ length: 14 }).map((_, k) => (
                <line key={k} x1={0} y1={k * 26} x2={300} y2={k * 26} stroke="#44464E" strokeWidth={4} />
              ))}
              {i === 1 ? (
                <text x={150} y={240} textAnchor="middle" fontFamily={F.titular} fontSize={110} fill={P.rojo} opacity={prog(f, w(0, "paro") - 2, w(0, "paro") + 8)} transform={`rotate(-5 150 200)`}>
                  PARO
                </text>
              ) : null}
            </g>
          ))}
          <Farola x={1000} y={1360} alto={420} luz={1} />
          <VerjaGrande x0={-100} x1={1200} y={1700} alto={360} paso={46} barrote={11} color="#14161C" />
          <Trabajador x={interpolate(f, [0, fB], [1150, 520], clamp)} y={1830} alto={330} andando paso={f / 3.2} espejo />
          <rect width={1080} height={1920} fill="#0A1745" opacity={0.25} />
        </Lienzo>
      ) : null}
      {fase === "calle" ? (
        <Lienzo fondo="#0B1838">
          <rect width={1080} height={1920} fill="url(#cieloNocheV)" />
          <g transform={`translate(${-(f - fB) * 2.2} 0)`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Casa key={i} x={i * 280 - 60} y={1560} ancho={270} plantas={2 + (i % 2)} semilla={`n${i}`} luces={1} />
            ))}
            {[120, 680, 1240].map((x) => (
              <Farola key={x} x={x} y={1580} alto={400} luz={1} />
            ))}
            {/* por una ventana, la tele sigue con la discusión */}
            <g transform="translate(860 1330)" opacity={prog(f, fDiscuten - 6, fDiscuten + 6)}>
              <rect x={-70} y={-60} width={140} height={100} fill="#9FB4E0" stroke={P.carbon} strokeWidth={4} />
              <g transform="translate(-30 40) scale(0.08)">
                <Politico x={0} y={0} boca={Math.abs(Math.sin(f / 3))} brazo={0.8} />
              </g>
              <g transform="translate(34 40) scale(0.08)">
                <Politico x={0} y={0} espejo boca={Math.abs(Math.sin(f / 3 + 1))} brazo={0.8} />
              </g>
            </g>
            {/* su puerta y su familia */}
            <g transform="translate(1320 1560)">
              <rect x={-90} y={-260} width={180} height={260} fill="#FFD48A" stroke={P.carbon} strokeWidth={6} />
              <circle cx={0} cy={-120} r={260} fill="url(#luzCalida)" />
              <Persona x={-20} y={0} alto={230} ropa={{ camisa: "#C98262", pantalon: "#46556B" }} pelo="melena" colorPelo="#3B2A1E" piel="#D7A27C" brazo={0.4} />
              <Persona x={50} y={0} alto={140} ropa={{ camisa: "#6F8C9A", pantalon: "#7B6A4C" }} pelo="rizo" colorPelo="#2A1D15" piel="#D7A27C" brazo={0.9} />
            </g>
          </g>
          <rect x={-100} y={1560} width={1300} height={500} fill="#2E2E36" />
          <Trabajador x={interpolate(f, [fB, fC - 20], [200, 640], clamp)} y={1760} alto={330} andando={f < fC - 20} paso={f / 3.2} />
        </Lienzo>
      ) : null}
      {fase === "ciudad" ? (
        <Lienzo fondo="#061E5C" filtro={filtro}>
          <rect width={1080} height={1920} fill="url(#cieloNocheV)" />
          {(() => {
            const sube = prog(f, fC, fPreg, suave);
            return (
              <g transform={`translate(0 ${lerp(300, -80, sube)}) scale(${lerp(1.25, 1, sube)})`} style={{ transformOrigin: "540px 960px" }}>
                <Penon x={80} y={420} ancho={920} tono="noche" />
                {Array.from({ length: 18 }).map((_, i) => (
                  <circle key={i} cx={320 + (i % 6) * 60} cy={760 + Math.floor(i / 6) * 50} r={3} fill="#FFE7B0" opacity={0.7} />
                ))}
                <rect x={-200} y={960} width={1500} height={20} fill="#3A3F55" />
                <rect x={-200} y={980} width={1500} height={1200} fill="#14203F" />
                <LucesCiudad y0={1000} n={340} frame={f} calidez={1 - desat} />
                {/* la sombra de la Verja sobre la ciudad */}
                <g opacity={0.55 * prog(f, fC + 10, fC + 60)}>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <path key={i} d={`M ${-40 + i * 76} 980 L ${-20 + i * 76} 980 L ${-200 + i * 110} 2100 L ${-250 + i * 110} 2100 Z`} fill="#000" />
                  ))}
                </g>
              </g>
            );
          })()}
          <rect width={1080} height={1920} fill="#061E5C" opacity={prog(f, fPreg - 10, fPreg + 20) * 0.75} />
        </Lienzo>
      ) : null}
      <Svg>
        {/* la pregunta, palabra a palabra */}
        {f >= fPreg - 2 && tarjeta < 1
          ? LINEAS_PREGUNTA.map((linea, li) => (
              <text key={li} x={540} y={400 + li * 122} textAnchor="middle" fontFamily={F.titular} fontSize={li === 1 ? 118 : 96} fill={P.blanco} letterSpacing={-2} opacity={1 - tarjeta}>
                {linea.map((k) => {
                  const fw = w(3, PREGUNTA[k].replace(/[¿?]/g, "").toLowerCase().replace("vergüenza", "vergüenza")) ?? fPreg;
                  const o = prog(f, fw - 2, fw + 6);
                  return (
                    <tspan key={k} opacity={o} fill={k === 3 ? P.rojo : P.blanco}>
                      {PREGUNTA[k]}{" "}
                    </tspan>
                  );
                })}
              </text>
            ))
          : null}
        {tarjeta > 0 ? (
          <g>
            <rect width={1080} height={1920} fill={P.marino} opacity={tarjeta} />
            <Rotulo lineas={["QUIZÁS", "EL PROBLEMA", "*NO ES GIBRALTAR."]} y={760} tam={104} desde={fQuizas} />
            <rect x={340} y={1150} width={400 * prog(f, fQuizas + 30, fQuizas + 50)} height={8} fill={P.rojo} />
            <text x={540} y={1240} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.blanco} letterSpacing={8} opacity={prog(f, fQuizas + 40, fQuizas + 56)}>
              INFOLINENSE · OPINIÓN
            </text>
          </g>
        ) : null}
      </Svg>
      {tarjeta > 0 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 470, opacity: prog(f, fQuizas + 50, fQuizas + 66) }}>
          <Img src={MARCA.logo} style={{ width: 360 }} />
        </AbsoluteFill>
      ) : null}
      {f > fin ? null : null}
    </>
  );
};

export { CIUDADES as _c, pe as _pe };
