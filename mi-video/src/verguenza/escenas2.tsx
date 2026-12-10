/**
 * Escenas 3–4: emigrar cada mañana (mapa aéreo, rutina, ciclo, «EMIGRAR» → barrotes)
 * y las grandes palabras (atriles, torres de discursos, el suelo que se agrieta).
 */
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { Multitud, Persona } from "../andalucia/Gente";
import { Atril, Casa, Flujo, MapaAereo, pa, Reloj, VerjaGrande } from "./decorados";
import { camara, capa, clamp, F, golpe, lerp, Lienzo, P, prog, Rotulo, suave, T } from "./estilo";
import type { PropsEscena } from "./escenas1";
import { Politico, Trabajador } from "./personajes";

const Svg: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {children}
    </svg>
  </AbsoluteFill>
);

/* ---------- Viñetas de la rutina ---------- */

const Despertador: React.FC<{ readonly f: number }> = ({ f }) => {
  const vib = Math.sin(f * 2.2) * 6;
  return (
    <g>
      <rect width={1080} height={1920} fill="#2A2238" />
      <circle cx={540} cy={1000} r={600} fill="url(#luzCalida)" opacity={0.5} />
      <rect x={-50} y={1260} width={1200} height={700} fill="#5A3B26" />
      <g transform={`translate(${540 + vib} 1080) rotate(${vib / 2})`}>
        <rect x={-300} y={-200} width={600} height={360} rx={50} fill="#1E1E24" {...T} strokeWidth={8} />
        <rect x={-250} y={-150} width={500} height={240} rx={20} fill="#2D0E0C" />
        <text x={0} y={60} textAnchor="middle" fontFamily={F.titular} fontSize={210} fill="#FF4A3A" letterSpacing={6}>
          {f % 16 < 10 ? "06:00" : "06 00"}
        </text>
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${200 - i * 40} ${760 - i * 30} q -40 60 0 120 M ${880 + i * 40} ${760 - i * 30} q 40 60 0 120`} stroke={P.amarillo} strokeWidth={10} fill="none" opacity={(f + i * 4) % 12 < 8 ? 1 : 0.2} strokeLinecap="round" />
      ))}
    </g>
  );
};

const Fichar: React.FC<{ readonly f: number }> = ({ f }) => {
  const mete = prog(f, 0, 12, suave);
  return (
    <g>
      <rect width={1080} height={1920} fill="#C9C2B4" />
      <rect x={250} y={500} width={580} height={900} rx={30} fill="#7E8794" {...T} strokeWidth={8} />
      <rect x={310} y={580} width={460} height={220} fill="#1D2430" />
      <text x={540} y={730} textAnchor="middle" fontFamily={F.titular} fontSize={110} fill="#7CF0A0">
        07:02
      </text>
      <rect x={470} y={880} width={140} height={20} fill={P.carbon} />
      <g transform={`translate(0 ${lerp(-380, 0, mete)})`}>
        <rect x={480} y={880} width={120} height={300} fill={P.blanco} {...T} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={495} y1={960 + i * 40} x2={585} y2={960 + i * 40} stroke={P.gris} strokeWidth={4} />
        ))}
        <path d="M 600 1050 C 700 1040 760 1080 820 1160 L 1100 1360 L 1100 1600 L 700 1400 C 640 1330 600 1250 590 1160 Z" fill={P.piel} {...T} strokeWidth={6} />
        <path d="M 900 1260 L 1100 1300 L 1100 1500 Z" fill={P.amarillo} {...T} strokeWidth={6} />
      </g>
    </g>
  );
};

const Bici: React.FC<{ readonly f: number }> = ({ f }) => (
  <g>
    <rect width={1080} height={1920} fill="url(#cieloAlbaV)" />
    <VerjaGrande x0={-100} x1={1200} y={1500} alto={700} paso={70} barrote={14} color="#2A2D36" />
    <rect x={-100} y={1500} width={1300} height={500} fill="#4A4744" />
    <g transform={`translate(${200 + f * 6} 1480)`}>
      {[-170, 170].map((cx) => (
        <g key={cx} transform={`translate(${cx} 0)`}>
          <circle r={130} fill="none" stroke={P.carbon} strokeWidth={14} />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={0} y1={0} x2={0} y2={-124} stroke={P.carbon} strokeWidth={3} transform={`rotate(${i * 45 + f * 14})`} />
          ))}
        </g>
      ))}
      <path d="M -170 0 L -40 -200 L 120 -200 L 170 0 M -40 -200 L 0 0 L 120 -200 M 0 0 L -170 0" stroke={P.amarillo} strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d={`M 0 0 L ${-40 + Math.cos(f / 2) * 60} ${-120 + Math.sin(f / 2) * 60}`} stroke="#3B4A63" strokeWidth={34} strokeLinecap="round" />
    </g>
  </g>
);

const Despedida: React.FC<{ readonly f: number }> = ({ f }) => (
  <g>
    <rect width={1080} height={1920} fill="#2B2033" />
    <rect x={180} y={420} width={720} height={1200} fill="#FFD48A" {...T} strokeWidth={14} />
    <circle cx={540} cy={900} r={700} fill="url(#luzCalida)" opacity={0.7} />
    <Persona x={420} y={1560} alto={520} ropa={{ camisa: "#C98262", pantalon: "#46556B" }} pelo="melena" colorPelo="#3B2A1E" piel="#D7A27C" brazo={0.8 + 0.2 * Math.sin(f / 3)} />
    <Persona x={600} y={1560} alto={300} ropa={{ camisa: "#6F8C9A", pantalon: "#7B6A4C" }} pelo="rizo" colorPelo="#2A1D15" piel="#D7A27C" brazo={0.9 + 0.1 * Math.sin(f / 2.4)} />
    <g transform={`translate(${lerp(0, 260, prog(f, 0, 24))} 0)`}>
      <Trabajador x={780} y={1700} alto={640} espalda andando paso={f / 3} />
    </g>
    <rect x={-20} y={1620} width={1120} height={320} fill="#4A3A2E" />
  </g>
);

/* =========================================================
 * 3. EMIGRAR CADA MAÑANA
 * ======================================================= */

export const EmigrarCadaManana: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fCada = w(1, "cada");
  const fOport = w(1, "oportunidades");
  const fFaltan = w(1, "faltan");
  const fCiclo = w(2);
  const fEmigrar = w(3, "emigrar");
  const t = f / 30;
  const enMapa = f < fCada || (f >= fOport && f < fCiclo);
  const vin = Math.floor(interpolate(f, [fCada, fOport], [0, 4], clamp));
  const fv = f - (fCada + (vin * (fOport - fCada)) / 4);
  // mapa aéreo
  const camMapa =
    f < fCada
      ? camara(f, [0, 70, fCada], [
          { x: 400, y: 600, z: 3.2 },
          { x: 540, y: 960, z: 0.98 },
          { x: 560, y: 1000, z: 1.05 },
        ])
      : camara(f - fOport, [0, fCiclo - fOport], [
          { x: 560, y: 1100, z: 1.25 },
          { x: 560, y: 1020, z: 1.1 },
        ]);
  const alba = interpolate(f, [0, 60], [0.55, 0], clamp);
  const flujo = interpolate(f, [w(1, "Quizás"), w(1, "once")], [0.15, 1], clamp);
  const tratado = prog(f, w(0, "verdadero") - 6, w(0, "verdadero") + 8, golpe) * (1 - prog(f, w(0, "tratado") + 10, w(0, "tratado") + 24));
  const apaga = prog(f, fFaltan - 6, fFaltan + 14);
  // ciclo casa → verja → trabajo → casa
  const nCiclos = 2;
  const per = (fEmigrar - 8 - fCiclo) / nCiclos;
  const qc = (((f - fCiclo) % per) + per) % per / per;
  const ida = qc < 0.42;
  const vuelta = qc > 0.58;
  const xw = ida ? lerp(180, 880, qc / 0.42) : vuelta ? lerp(880, 180, (qc - 0.58) / 0.42) : 880;
  const sol = Math.sin(qc * Math.PI);
  const cieloDia = Math.max(0, sol);
  // EMIGRAR → barrotes
  const estira = prog(f, fEmigrar + 14, fEmigrar + 40, golpe);
  return (
    <>
      {enMapa ? (
        <Lienzo fondo={P.mar}>
          <g transform={capa(camMapa, 1)}>
            <MapaAereo frame={f} luzCalida={1 - apaga * 0.6} />
            <Flujo t={t} intensidad={f < fCada ? flujo : 1} />
            {apaga > 0 ? <path d={`M ${pa(-5.39, 36.205)[0]} ${pa(-5.39, 36.205)[1]} L ${pa(-5.39, 36.181)[0]} ${pa(-5.39, 36.181)[1]} L ${pa(-5.3585, 36.1545)[0]} ${pa(-5.3585, 36.1545)[1]} L ${pa(-5.3395, 36.1548)[0]} ${pa(-5.3395, 36.1548)[1]} L ${pa(-5.3465, 36.205)[0]} ${pa(-5.3465, 36.205)[1]} Z`} fill={P.marino} opacity={apaga * 0.45} /> : null}
            {apaga > 0 ? <circle cx={pa(-5.35, 36.13)[0]} cy={pa(-5.35, 36.13)[1]} r={260} fill="url(#luzCalida)" opacity={apaga} /> : null}
          </g>
          <rect width={1080} height={1920} fill="#0B1A45" opacity={alba} />
        </Lienzo>
      ) : null}
      {enMapa ? (
        <Svg>
          <g transform={capa(camMapa, 1)}>
            <text x={pa(-5.357, 36.188)[0]} y={pa(-5.357, 36.188)[1]} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.carbon} letterSpacing={4} opacity={0.75}>
              LA LÍNEA
            </text>
            <text x={pa(-5.347, 36.122)[0]} y={pa(-5.347, 36.122)[1]} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.carbon} letterSpacing={4} opacity={0.75}>
              GIBRALTAR
            </text>
          </g>
          {tratado > 0 ? (
            <g transform={`translate(540 ${lerp(1000, 900, tratado)}) rotate(${-6 + (1 - tratado) * 20})`} opacity={tratado}>
              <rect x={-230} y={-290} width={460} height={580} fill={P.blanco} stroke={P.carbon} strokeWidth={5} />
              <text x={0} y={-180} textAnchor="middle" fontFamily={F.titular} fontSize={66} fill={P.marino}>
                TRATADO
              </text>
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={i} x1={-180} y1={-110 + i * 40} x2={160 - (i % 3) * 40} y2={-110 + i * 40} stroke={P.gris} strokeWidth={8} />
              ))}
              <circle cx={130} cy={220} r={44} fill={P.granate} opacity={0.85} />
            </g>
          ) : null}
          {f >= w(1, "once") - 4 && f < fCada ? <Rotulo lineas={["11.000", "*CADA DÍA"]} y={330} tam={150} desde={w(1, "once") - 4} color={P.amarillo} /> : null}
          {f >= fOport ? <Rotulo lineas={["OPORTUNIDADES"]} y={330} tam={96} desde={fOport} hasta={fCiclo - 8} /> : null}
          {f >= fFaltan ? <Rotulo lineas={["*QUE FALTAN AQUÍ"]} y={460} tam={80} desde={fFaltan} hasta={fCiclo - 8} /> : null}
        </Svg>
      ) : null}
      {!enMapa && f < fCiclo ? (
        <Lienzo fondo="#2A2238">
          <g transform={`translate(540 960) scale(${1.04 + fv / 300}) translate(-540 -960)`}>
            {vin === 0 ? <Despertador f={fv} /> : vin === 1 ? <Fichar f={fv} /> : vin === 2 ? <Bici f={fv} /> : <Despedida f={fv} />}
          </g>
        </Lienzo>
      ) : null}
      {f >= fCiclo && f < fEmigrar ? (
        <Lienzo fondo="#1B2B55">
          <rect width={1080} height={1920} fill="url(#cieloNocheV)" />
          <rect width={1080} height={1920} fill="url(#cieloDiaV)" opacity={cieloDia} />
          <circle cx={lerp(80, 1000, qc)} cy={900 - sol * 500} r={70} fill={sol > 0.15 ? "#FFD97A" : "#E8EDF5"} />
          <g transform="translate(0 0)">
            <Casa x={-40} y={1500} ancho={300} plantas={3} semilla="ciclo" luces={1 - cieloDia} />
            <text x={110} y={980} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={46} fill={P.blanco} letterSpacing={6}>
              ESPAÑA
            </text>
            {/* lugar de trabajo: grúa y hotel */}
            <rect x={800} y={880} width={260} height={620} fill="#AEB6C6" stroke={P.carbon} strokeWidth={4} />
            {Array.from({ length: 8 }).map((_, k) => (
              <rect key={k} x={820} y={910 + k * 70} width={220} height={40} fill={cieloDia > 0.4 ? "#5B6680" : "#FFE3A3"} />
            ))}
            <path d="M 700 1500 L 700 600 M 700 620 L 1000 620 M 700 620 L 640 620" stroke="#E8B23A" strokeWidth={14} />
            <text x={930} y={840} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={46} fill={P.blanco} letterSpacing={6}>
              GIBRALTAR
            </text>
            <VerjaGrande x0={480} x1={600} y={1500} alto={520} paso={30} barrote={9} color="#20232B" />
            <rect x={-20} y={1500} width={1120} height={420} fill="#4A4744" />
            <Trabajador x={xw} y={1640} alto={300} andando={ida || vuelta} paso={f / 2.6} espejo={vuelta} />
          </g>
          <rect width={1080} height={1920} fill="#0B1A45" opacity={(1 - cieloDia) * 0.35} />
        </Lienzo>
      ) : null}
      {f >= fEmigrar - 8 ? (
        <Lienzo fondo={P.marino}>
          <rect width={1080} height={1920} fill={P.marino} />
          <Multitud semilla="emig" filas={3} yFondo={1600} yFrente={1760} altoFondo={90} altoFrente={150} porFila={14} banderas={0} andando />
          <g opacity={estira}>
            <VerjaGrande x0={20} x1={1060} y={1900} alto={1500 * estira} paso={150} barrote={64} color={P.blanco} />
          </g>
          <g transform={`translate(540 1000) scale(1 ${1 + estira * 7}) translate(-540 -1000)`} opacity={1 - estira}>
            <text x={540} y={1000} textAnchor="middle" fontFamily={F.titular} fontSize={190} fill={P.blanco} letterSpacing={-4} opacity={prog(f, fEmigrar - 4, fEmigrar + 4)}>
              «EMIGRAR»
            </text>
          </g>
        </Lienzo>
      ) : null}
    </>
  );
};

/* =========================================================
 * 4. LAS GRANDES PALABRAS
 * ======================================================= */

const Torre: React.FC<{ readonly x: number; readonly base: number; readonly alto: number; readonly palabra: string; readonly color: string; readonly f: number; readonly lado: 1 | -1 }> = ({ x, base, alto, palabra, color, f, lado }) => {
  const piezas = Math.max(0, Math.floor(alto / 150));
  return (
    <g>
      {Array.from({ length: piezas }).map((_, i) => {
        const y = base - (i + 1) * 150;
        const ola = Math.sin(f / 8 + i) * 8;
        const w = 420 - i * 12;
        return (
          <g key={i} transform={`translate(${x + ola * lado} ${y}) rotate(${(i % 2 ? 2 : -2) * lado})`}>
            <rect x={-w / 2} y={0} width={w} height={136} fill={i % 2 ? color : P.blanco} stroke={P.carbon} strokeWidth={4} />
            <text x={0} y={94} textAnchor="middle" fontFamily={F.titular} fontSize={palabra.length > 8 ? 40 : 70} fill={i % 2 ? P.blanco : color} letterSpacing={-1}>
              {palabra}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export const GrandesPalabras: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fNacion = w(0, "nación");
  const fJusticia = w(0, "justicia");
  const fMientras = w(1, "mientras");
  const fAqui = w(1, "aquí");
  const altoI = interpolate(f, [fNacion - 10, fNacion + 30, d], [0, 900, 1050], clamp);
  const altoD = interpolate(f, [fJusticia - 10, fJusticia + 30, d], [0, 900, 1050], clamp);
  const grieta = prog(f, fMientras - 6, fMientras + 30);
  const cam = camara(f, [0, fMientras, d], [
    { x: 540, y: 1100, z: 1.12 },
    { x: 540, y: 1000, z: 0.96 },
    { x: 540, y: 1080, z: 1.05 },
  ]);
  const tir = Math.sin(f / 6) * 10;
  const xT = interpolate(f, [fAqui - 30, d], [-100, 1180], clamp);
  return (
    <Lienzo fondo="#1A2340">
      <g transform={capa(cam, 0.6)}>
        <rect x={-400} y={-400} width={1900} height={1950} fill="#25304F" />
        <circle cx={540} cy={300} r={700} fill="url(#luzFria)" opacity={0.25} />
      </g>
      <g transform={capa(cam, 1)}>
        {/* sombras de las torres sobre la gente */}
        <path d={`M 150 1520 L 330 1520 L ${640} 1920 L ${-200} 1920 Z`} fill="#000" opacity={0.3 * Math.min(1, altoI / 600)} />
        <path d={`M 750 1520 L 930 1520 L ${1300} 1920 L ${460} 1920 Z`} fill="#000" opacity={0.3 * Math.min(1, altoD / 600)} />
        <Torre x={190} base={1060} alto={altoI} palabra="NACIÓN" color={P.rojo} f={f} lado={1} />
        <Torre x={890} base={1060} alto={altoD} palabra="JUSTICIA SOCIAL" color={P.azul} f={f} lado={-1} />
        <Politico x={240} y={1520} escala={0.55} boca={Math.abs(Math.sin(f / 3))} brazo={0.7} traje="#27324D" mirada={1} />
        <Politico x={840} y={1520} escala={0.55} espejo boca={Math.abs(Math.sin(f / 3 + 1))} brazo={0.7} traje="#3A3F4F" mirada={1} />
        <Atril x={240} y={1520} color="#3B4A6B" />
        <Atril x={840} y={1520} color="#5A3A44" />
        {/* la bandera que ambos se disputan */}
        <g transform={`rotate(${tir} 540 1500)`}>
          <line x1={540} y1={1500} x2={540} y2={1000} stroke="#2A2D36" strokeWidth={12} />
          <path d={`M 546 1010 Q ${640} ${990 + tir * 2} 760 1020 L 760 1160 Q 640 ${1130 + tir * 2} 546 1150 Z`} fill={P.blanco} stroke={P.carbon} strokeWidth={4} />
        </g>
        <path d={`M 340 1230 Q 440 1100 540 ${1180 + tir}`} stroke="#C9B48A" strokeWidth={5} fill="none" />
        <path d={`M 740 1230 Q 640 1100 540 ${1180 + tir}`} stroke="#C9B48A" strokeWidth={5} fill="none" />
        {/* suelo que se agrieta: la falta de oportunidades */}
        <rect x={-300} y={1520} width={1700} height={500} fill="#3B3A41" />
        <text x={540} y={1640} textAnchor="middle" fontFamily={F.titular} fontSize={72} fill="#5A5A62" letterSpacing={2} transform={`rotate(${grieta * 3} 540 1640)`} opacity={1 - grieta * 0.6}>
          OPORTUNIDADES
        </text>
        <path
          d={`M 540 1520 L ${540 - 40 * grieta} ${1560 + 60 * grieta} L ${540 + 30 * grieta} ${1620 + 80 * grieta} L ${540 - 60 * grieta} ${1700 + 120 * grieta} L ${540 + 20 * grieta} ${1800 + 120 * grieta} L ${540 + 60 * grieta} ${1700 + 120 * grieta} L ${540 + 70 * grieta} ${1620 + 80 * grieta} L ${540 + 20 * grieta} ${1560 + 60 * grieta} Z`}
          fill="#0A0A0C"
          stroke={P.rojo}
          strokeWidth={3}
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M 540 ${1560 + i * 40} l ${(i % 2 ? 1 : -1) * 220 * grieta} ${30 * grieta}`} stroke="#0A0A0C" strokeWidth={5} />
        ))}
        {/* los vecinos siguen caminando hacia Gibraltar */}
        <g transform={`translate(${(f * 2) % 260 - 260} 0)`}>
          {Array.from({ length: 9 }).map((_, i) => (
            <Trabajador key={i} x={i * 160} y={1880} alto={130} andando paso={f / 3 + i} mochila={false} />
          ))}
        </g>
        <Trabajador x={xT} y={1800} alto={240} andando paso={f / 3} />
      </g>
      <rect width={1080} height={1920} fill="#3E5A9C" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
    </Lienzo>
  );
};

export { random as _r, Reloj as _Reloj, suave as _suave };
