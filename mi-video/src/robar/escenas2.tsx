/**
 * Escenas 6–10: la frontera, la Verja (1969), las oportunidades, los eventos y el estigma.
 */
import { interpolate, random, useCurrentFrame } from "remotion";
import { camara, Lienzo, type PropsEscena } from "./base";
import { Chimenea, Edificio, Esfera, Farola, Iglesia, LUGARES, MapaCadiz, Palmera, Penon, PuertaFrontera } from "./Decorado";
import { clamp, F, lerp, P, prog, Rotulo, salto, Titular } from "./estilo";
import { Linense, Vecino } from "./Personaje";

/* =====================================================================
   6 · LA FRONTERA: miles de vecinos cruzan; los servicios se pagan aquí
   ===================================================================== */

const ROPAS = [P.blanco, P.azul, "#E67E22", P.tinta, P.mediterraneo, P.terracota, P.amarillo, "#5C6B7A"];

const Factura: React.FC<{ readonly x: number; readonly y: number; readonly giro: number; readonly escala?: number }> = ({ x, y, giro, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <rect x={-50} y={-66} width={100} height={132} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
    <text x={0} y={-36} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={22} fill={P.tinta}>
      FACTURA
    </text>
    {[-14, 2, 18, 34].map((yy) => (
      <line key={yy} x1={-36} y1={yy} x2={36} y2={yy} stroke={P.tinta} strokeWidth={2} opacity={0.4} />
    ))}
    <text x={30} y={56} textAnchor="end" fontFamily={F.titular} fontSize={18} fill={P.terracota}>
      €
    </text>
  </g>
);

export const Frontera: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const cruzan = w(0, "cruzan");
  const cotizaciones = w(1, "cotizaciones");
  const limpieza = w(1, "limpieza");
  const farolas = w(1, "farolas");
  const asfalto = w(1, "asfalto");
  const pagamos = w(1, "pagamos");
  const calle = limpieza - 10;
  // la moneda de la escena anterior llega convertida en rueda
  const rueda = interpolate(frame, [0, 14], [1, 0], clamp);
  return (
    <Lienzo fondo={P.profundo}>
      {frame < calle ? (
        <g>
          <rect width={1080} height={1200} fill="url(#cieloAlba)" />
          <circle cx={900} cy={1020} r={90} fill="#F6C87A" opacity={0.85} />
          <Penon x={-80} y={480} ancho={1240} tono="alba" />
          {/* Gibraltar al otro lado */}
          <path d="M 0 1040 L 1080 1040 L 1080 1200 L 0 1200 Z" fill="#B9A58E" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={i * 140 + 10} y={990 - (i % 3) * 30} width={110} height={60 + (i % 3) * 30} fill="#D8C9B4" stroke={P.tinta} strokeWidth={2.5} />
          ))}
          {/* calzada de la frontera */}
          <path d="M 0 1200 L 1080 1200 L 1080 1920 L 0 1920 Z" fill="#8A847A" />
          <path d="M 440 1200 L 640 1200 L 980 1920 L 100 1920 Z" fill="#6F6A62" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={536 - i * 2} y={1220 + i * 90} width={8 + i * 3} height={40 + i * 8} fill={P.amarillo} opacity={0.85} />
          ))}
          <PuertaFrontera x={540} y={1210} escala={0.85} cierre={0} />
          {/* bandera española en su mástil */}
          <line x1={980} y1={1210} x2={980} y2={760} stroke={P.gris} strokeWidth={8} />
          <path d={`M 980 770 C ${1010 + Math.sin(frame / 6) * 6} ${760} ${1040} ${790 + Math.sin(frame / 5) * 6} 1070 775 L 1070 845 C 1040 860 1010 ${840 + Math.sin(frame / 6) * 5} 980 845 Z`} fill="#C8312A" stroke={P.tinta} strokeWidth={3} />
          <path d={`M 980 790 C 1010 782 1040 ${808 + Math.sin(frame / 5) * 5} 1070 795 L 1070 825 C 1040 838 1010 ${820 + Math.sin(frame / 6) * 4} 980 826 Z`} fill={P.amarillo} />
          {/* reloj: empieza la jornada */}
          <g transform="translate(150 880)">
            <line x1={0} y1={0} x2={0} y2={330} stroke={P.tinta} strokeWidth={10} />
            <rect x={-110} y={-70} width={220} height={110} rx={14} fill={P.tinta} />
            <text x={0} y={14} textAnchor="middle" fontFamily={F.titular} fontSize={70} fill={P.lima}>
              {`07:${String(Math.min(59, Math.floor(frame / 4))).padStart(2, "0")}`}
            </text>
          </g>
          {/* la marea de trabajadores que cruza hacia Gibraltar */}
          {Array.from({ length: 34 }).map((_, i) => {
            const t = ((frame * 0.006 + random(`t${i}`)) % 1) as number;
            const y = lerp(1960, 1220, t);
            const esc = lerp(1.15, 0.28, t);
            const x = 540 + (random(`x${i}`) - 0.5) * lerp(900, 220, t);
            return <Vecino key={i} x={x} y={y} escala={esc} ropa={ROPAS[i % ROPAS.length]} pantalon={i % 3 ? P.profundo : P.tinta} andando fase={frame / 4 + i} espalda mochila={i % 4 === 0 ? P.terracota : undefined} />;
          })}
          {/* flujo de cotizaciones hacia el otro lado */}
          {frame > cotizaciones - 6
            ? Array.from({ length: 6 }).map((_, i) => {
                const t = ((frame - cotizaciones + i * 8) % 48) / 48;
                return <path key={i} d={`M ${360 + i * 60} ${1800 - t * 600} l 0 -60 l -18 18 M ${360 + i * 60} ${1740 - t * 600} l 18 18`} stroke={P.lima} strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * t)} />;
              })
            : null}
          <Rotulo texto="COTIZACIONES → AL OTRO LADO" x={540} y={1120} desde={cotizaciones} ancla="middle" fondo={P.lima} giro={-2} />
          <Titular lineas={["GIBRALTAR"]} x={540} y={300} tam={120} desde={cruzan + 6} ancla="middle" color={P.blanco} />
          <g opacity={prog(frame, cotizaciones, cotizaciones + 8)}>
            <Titular lineas={["UNA ECONOMÍA", "*TRANSFRONTERIZA."]} x={540} y={470} tam={78} desde={cotizaciones + 4} ancla="middle" />
          </g>
          {rueda > 0 ? (
            <g transform={`translate(540 1200) rotate(${frame * 14}) scale(${1 + rueda * 8})`} opacity={rueda}>
              <circle r={40} fill={P.tinta} />
              <circle r={22} fill={P.gris} stroke={P.tinta} strokeWidth={4} />
              {[0, 60, 120].map((a) => (
                <line key={a} x1={-22} y1={0} x2={22} y2={0} transform={`rotate(${a})`} stroke={P.tinta} strokeWidth={3} />
              ))}
            </g>
          ) : null}
        </g>
      ) : (
        <g>
          {/* de vuelta en La Línea, al caer la tarde: los servicios se pagan aquí */}
          <rect width={1080} height={1920} fill="url(#cieloOcaso)" />
          <Penon x={620} y={520} ancho={520} tono="ocaso" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Edificio key={i} x={-30 + i * 225} y={1180} ancho={210} plantas={5 + (i % 3)} color={["#F1C48E", P.blanco, "#E9A27F", P.crema, "#F1C48E"][i]} semilla={`f${i}`} luz={prog(frame, farolas, farolas + 30) * 0.5} />
          ))}
          <rect x={0} y={1180} width={1080} height={110} fill={P.cremaOscuro} stroke={P.tinta} strokeWidth={4} />
          <rect x={0} y={1290} width={1080} height={630} fill="#4A4844" />
          {/* baches que se asfaltan */}
          {[
            [200, 1420],
            [560, 1520],
            [860, 1400],
          ].map(([x, y], i) => {
            const tapa = prog(frame, asfalto + i * 5, asfalto + 10 + i * 5);
            return (
              <g key={i}>
                <ellipse cx={x} cy={y} rx={70} ry={22} fill="#2E2C29" stroke={P.tinta} strokeWidth={3} />
                <ellipse cx={x} cy={y} rx={78 * tapa} ry={26 * tapa} fill="#1F1E1C" />
              </g>
            );
          })}
          {/* farolas que se encienden una a una */}
          {[120, 400, 680, 960].map((x, i) => (
            <Farola key={x} x={x} y={1290} alto={300} encendida={prog(frame, farolas + i * 5, farolas + 6 + i * 5)} />
          ))}
          {/* camión de recogida y barrendero */}
          <g transform={`translate(${interpolate(frame, [calle, calle + 120], [1300, -400], clamp)} 1600)`}>
            <rect x={-200} y={-150} width={260} height={150} fill={P.verdePenon} stroke={P.tinta} strokeWidth={4} />
            <rect x={60} y={-120} width={110} height={120} fill={P.blanco} stroke={P.tinta} strokeWidth={4} />
            <rect x={80} y={-104} width={60} height={40} fill={P.mediterraneo} stroke={P.tinta} strokeWidth={2} />
            {[-140, 0, 130].map((cx) => (
              <circle key={cx} cx={cx} cy={6} r={28} fill={P.tinta} />
            ))}
          </g>
          <g>
            <Vecino x={300} y={1760} escala={1.1} ropa="#E67E22" pantalon={P.profundo} />
            <line x1={340} y1={1560} x2={250 + Math.sin(frame / 5) * 30} y2={1760} stroke="#7A5A3A" strokeWidth={8} />
            <path d={`M ${230 + Math.sin(frame / 5) * 30} 1760 l 50 0`} stroke={P.amarillo} strokeWidth={14} />
          </g>
          {/* la cartera municipal y las facturas */}
          <Linense x={800} y={1840} escala={0.95} expresion={frame > pagamos ? "serio" : "duda"} bolsa="ninguna" pose={{ hombroD: 50, codoD: 70, hombroI: 30, codoI: 60 }} />
          <g transform="translate(760 1440)" opacity={prog(frame, pagamos - 12, pagamos - 4)}>
            <rect x={-70} y={-46} width={140} height={92} rx={10} fill="#7A4A2A" stroke={P.tinta} strokeWidth={4} />
            <rect x={-70} y={-46} width={140} height={30} rx={8} fill="#8F5C36" stroke={P.tinta} strokeWidth={3} />
          </g>
          {frame > pagamos - 4
            ? Array.from({ length: 9 }).map((_, i) => {
                const t = Math.min(1, (frame - pagamos + 4 - i * 3) / 30);
                if (t <= 0) return null;
                return <Factura key={i} x={760 + (random(`fx${i}`) - 0.5) * 700 * t} y={1400 - t * (300 + random(`fy${i}`) * 500)} giro={(random(`fg${i}`) - 0.5) * 90 * t} escala={0.9} />;
              })
            : null}
          <Rotulo texto="LIMPIEZA" x={300} y={1880} desde={limpieza} fondo={P.amarillo} />
          <Rotulo texto="FAROLAS" x={400} y={940} desde={farolas} fondo={P.amarillo} />
          <Rotulo texto="ASFALTO" x={620} y={1340} desde={asfalto} fondo={P.amarillo} />
          <g opacity={prog(frame, pagamos, pagamos + 8)}>
            <Titular lineas={["UNOS SERVICIOS", "QUE HAY", "*QUE PAGAR."]} x={70} y={300} tam={92} desde={pagamos} />
          </g>
        </g>
      )}
    </Lienzo>
  );
};

/* =====================================================================
   7 · 1969: EL CIERRE DE LA VERJA (recreación ilustrada, no documento)
   ===================================================================== */

const BAHIA = { lon0: -5.52, lat0: 36.26, k: 9000 };
const pb = (lon: number, lat: number) => [(lon - BAHIA.lon0) * BAHIA.k * 0.8, (BAHIA.lat0 - lat) * BAHIA.k] as const;
const COSTA_BAHIA: [number, number][] = [
  [-5.52, 36.26], [-5.37, 36.26], [-5.335, 36.2], [-5.33, 36.16], [-5.345, 36.155], [-5.355, 36.155], [-5.36, 36.165], [-5.38, 36.178], [-5.41, 36.183], [-5.43, 36.175],
  [-5.44, 36.155], [-5.445, 36.13], [-5.44, 36.1], [-5.52, 36.1],
];
const D_BAHIA = COSTA_BAHIA.map(([a, b], i) => `${i ? "L" : "M"} ${pb(a, b)[0]} ${pb(a, b)[1]}`).join(" ") + " Z";

const Rayones: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g opacity={0.5}>
      {Array.from({ length: 3 }).map((_, i) => {
        const x = random(`ry${Math.floor(frame / 3)}-${i}`) * 1080;
        return <line key={i} x1={x} y1={0} x2={x + (random(`rr${frame}${i}`) - 0.5) * 30} y2={1920} stroke={P.blanco} strokeWidth={1 + random(`rw${i}${frame}`) * 2} opacity={0.6} />;
      })}
      <rect width={1080} height={1920} fill={P.tinta} opacity={random(`flick${frame}`) * 0.08} />
    </g>
  );
};

export const Verja: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fabricas = w(0, "fábricas");
  const polo = w(0, "polo");
  const cerrarnos = w(0, "cerrarnos");
  const verja = w(0, "Verja");
  const familias = w(1, "familias.");
  const cierre = prog(frame, cerrarnos - 4, verja + 2, (t) => t * t);
  const golpe = interpolate(frame, [verja + 2, verja + 4, verja + 14], [0, 1, 0], clamp);
  const sacude = golpe * Math.sin(frame * 3) * 14;
  const mapa = frame < cerrarnos - 6;
  const fabricasXY: [number, number, number][] = [
    [-5.395, 36.19, 1],
    [-5.405, 36.188, 0.8],
    [-5.415, 36.186, 1.15],
    [-5.425, 36.182, 0.9],
    [-5.437, 36.168, 0.85],
    [-5.443, 36.148, 0.7],
    [-5.385, 36.193, 0.75],
  ];
  return (
    <Lienzo fondo={P.sepiaClaro} semilla={9}>
      <g transform={`translate(${sacude} ${sacude * 0.4})`} filter="url(#sepiaF)">
        {mapa ? (
          <g transform={camara(lerp(860, 900, prog(frame, 0, cerrarnos)), 760, lerp(0.78, 0.9, prog(frame, 0, cerrarnos)), 1000)}>
            <rect x={-500} y={-500} width={2200} height={2600} fill="#BFA97F" />
            <rect x={-500} y={-500} width={2200} height={2600} fill="url(#tramaFina)" opacity={0.12} />
            <path d={D_BAHIA} fill="#E9DDC0" stroke={P.tinta} strokeWidth={5} filter="url(#tinta)" />
            <path d={D_BAHIA} fill="url(#trama)" opacity={0.08} />
            {/* La Línea, sin fábricas */}
            <text x={pb(-5.35, 36.18)[0] + 10} y={pb(-5.35, 36.18)[1]} fontFamily={F.titular} fontSize={42} fill={P.tinta}>
              LA LÍNEA
            </text>
            <path d={`M ${pb(-5.355, 36.156)[0]} ${pb(-5.355, 36.156)[1]} L ${pb(-5.336, 36.156)[0]} ${pb(-5.336, 36.156)[1]}`} stroke={P.tinta} strokeWidth={8} strokeDasharray="10 6" />
            {fabricasXY.map(([lo, la, e], i) => {
              const [x, y] = pb(lo, la);
              const c = prog(frame, fabricas + i * 4, fabricas + 14 + i * 4, salto);
              return (
                <g key={i}>
                  <Chimenea x={x} y={y} alto={260 * e} ancho={28} sepia crece={c} />
                  {i % 2 ? <Esfera x={x + 46} y={y} r={22 * c} sepia /> : null}
                </g>
              );
            })}
            <Rotulo texto="EL POLO INDUSTRIAL" x={pb(-5.425, 36.21)[0]} y={pb(-5.425, 36.21)[1] - 280} desde={polo} ancla="middle" fondo={P.blanco} />
          </g>
        ) : (
          <g>
            {/* la carretera vacía del otro lado y el Peñón */}
            <rect width={1080} height={1920} fill="#D6C6A4" />
            <Penon x={-120} y={360} ancho={1320} tono="sepia" />
            <path d="M 0 1120 L 1080 1120 L 1080 1920 L 0 1920 Z" fill="#A99878" />
            <path d="M 420 1120 L 660 1120 L 1000 1920 L 80 1920 Z" fill="#8D7E63" />
            {/* la Verja que se cierra: las chimeneas se han vuelto barrotes */}
            {[-1, 1].map((l) => (
              <g key={l}>
                {Array.from({ length: 14 }).map((_, k) => {
                  const xCerrado = 540 + l * (20 + k * 38);
                  const xAbierto = 540 + l * (560 + k * 38);
                  const x = lerp(xAbierto, xCerrado, cierre);
                  return (
                    <g key={k}>
                      <rect x={x - 7} y={640} width={14} height={900} fill={P.tinta} />
                      <path d={`M ${x - 14} 650 L ${x} 600 L ${x + 14} 650 Z`} fill={P.tinta} />
                    </g>
                  );
                })}
                <rect x={l === -1 ? lerp(-560, 0, cierre) : lerp(1100, 540, cierre)} y={700} width={540} height={18} fill={P.tinta} />
                <rect x={l === -1 ? lerp(-560, 0, cierre) : lerp(1100, 540, cierre)} y={1450} width={540} height={18} fill={P.tinta} />
              </g>
            ))}
            {/* familias de espaldas ante la Verja */}
            {Array.from({ length: 11 }).map((_, i) => (
              <Vecino key={i} x={90 + i * 92} y={1640 + (i % 2) * 20} escala={1.05} ropa={["#6D5B45", "#9C8A6C", "#4E4234", "#B8A584"][i % 4]} pantalon={P.tinta} falda={i % 3 !== 2} espalda brazoArriba={i % 4 === 1} />
            ))}
            {frame > familias - 20
              ? Array.from({ length: 14 }).map((_, i) => {
                  const p = prog(frame, familias - 20 + i * 2, familias - 8 + i * 2);
                  return <Vecino key={`b${i}`} x={40 + i * 76} y={1840} escala={1.3 * p} ropa={["#5A4A38", "#8E7B5E", "#3E352A"][i % 3]} pantalon={P.tinta} falda={i % 2 === 0} espalda />;
                })
              : null}
            <Linense x={930} y={1900} escala={0.75} expresion="triste" bolsa="mano" pose={{ cabeza: -6 }} />
            <g opacity={prog(frame, verja + 6, verja + 14)}>
              <Titular lineas={["1969"]} x={540} y={300} tam={230} desde={verja + 6} ancla="middle" color={P.blanco} />
              <Titular lineas={["EL DÍA QUE CAMBIÓ", "NUESTRA HISTORIA"]} x={540} y={440} tam={74} desde={verja + 14} ancla="middle" color={P.blanco} />
            </g>
          </g>
        )}
        {mapa ? <Titular lineas={["1969"]} x={540} y={330} tam={200} desde={2} ancla="middle" color={P.tinta} sombra={false} /> : null}
      </g>
      <Rayones />
      <rect width={1080} height={1920} fill={P.blanco} opacity={golpe * 0.5} />
      <rect width={1080} height={1920} fill={P.tinta} opacity={interpolate(frame, [d - 14, d], [0, 0.6], clamp)} />
    </Lienzo>
  );
};

/* =====================================================================
   8 · LAS OPORTUNIDADES QUE NO LLEGARON
   ===================================================================== */

const Discontinua: React.FC<{ readonly solida: number; readonly children: React.ReactNode }> = ({ solida, children }) => (
  <g>
    <g opacity={solida}>{children}</g>
    <g opacity={1 - solida} style={{ fill: "none" }} fill="none" stroke={P.lima} strokeWidth={5} strokeDasharray="14 10">
      {children}
    </g>
  </g>
);

export const Oportunidades: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const empleo = w(0, "empleo");
  const decadas = w(0, "décadas");
  const campus = w(0, "campus");
  const estrategia = w(1, "estrategia");
  const caiga = w(1, "caiga");
  const inversiones = w(1, "inversiones");
  const ano = Math.round(interpolate(frame, [0, decadas + 30], [1970, 2025], clamp));
  const se = (desde: number) => 1 - prog(frame, desde + 26, desde + 40);
  return (
    <Lienzo fondo="#A9B4BE">
      <rect width={1080} height={1920} fill="url(#tramaAzul)" opacity={0.12} />
      {/* calendario que pasa décadas */}
      <g transform="translate(830 330) rotate(4)">
        <rect x={-150} y={-150} width={300} height={300} fill={P.blanco} stroke={P.tinta} strokeWidth={5} />
        <rect x={-150} y={-150} width={300} height={70} fill={P.terracota} stroke={P.tinta} strokeWidth={5} />
        <text x={0} y={60} textAnchor="middle" fontFamily={F.titular} fontSize={96} fill={P.tinta}>
          {ano}
        </text>
      </g>
      {Array.from({ length: 16 }).map((_, i) => {
        const t = ((frame - i * 5) % 80) / 80;
        if (frame < i * 5 || frame > decadas + 40) return null;
        return (
          <rect key={i} x={680 + Math.sin(t * 6 + i) * 120} y={220 + t * 1500} width={170} height={170} fill={P.blanco} stroke={P.tinta} strokeWidth={3} transform={`rotate(${t * 200 + i * 20} ${760} ${300 + t * 1500})`} opacity={1 - t * 0.5} />
        );
      })}
      {/* hojas acumuladas en el suelo */}
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={`p${i}`} x={560 + random(`px${i}`) * 480} y={1750 - Math.min(i, frame / 6) * 4} width={130} height={30} fill={P.blanco} stroke={P.tinta} strokeWidth={2} transform={`rotate(${(random(`pr${i}`) - 0.5) * 30} ${620 + random(`px${i}`) * 480} 1760)`} opacity={frame / 6 > i ? 1 : 0} />
      ))}
      {/* los tres proyectos que nunca llegan: se quedan en líneas discontinuas */}
      <g opacity={prog(frame, empleo - 6, empleo + 4)} transform="translate(80 700)">
        <Discontinua solida={se(empleo)}>
          <path d="M 0 300 L 0 120 L 80 70 L 80 120 L 160 70 L 160 120 L 240 70 L 240 300 Z" fill="#6E7A86" stroke={P.tinta} strokeWidth={4} />
          <rect x={190} y={-40} width={36} height={160} fill="#6E7A86" stroke={P.tinta} strokeWidth={4} />
          <rect x={60} y={180} width={110} height={140} fill={P.blanco} stroke={P.tinta} strokeWidth={3} transform="rotate(-8 115 250)" />
        </Discontinua>
        <text x={120} y={380} textAnchor="middle" fontFamily={F.titular} fontSize={48} fill={P.lima} stroke={P.tinta} strokeWidth={2}>
          EMPLEO
        </text>
      </g>
      <g opacity={prog(frame, campus - 6, campus + 4)} transform="translate(380 760)">
        <Discontinua solida={se(campus)}>
          <path d="M 0 260 L 0 90 L 160 20 L 320 90 L 320 260 Z" fill="#8C97A2" stroke={P.tinta} strokeWidth={4} />
          {[40, 100, 160, 220, 280].map((x) => (
            <rect key={x} x={x - 12} y={110} width={24} height={150} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
          ))}
        </Discontinua>
        <text x={160} y={330} textAnchor="middle" fontFamily={F.titular} fontSize={48} fill={P.lima} stroke={P.tinta} strokeWidth={2}>
          UNIVERSIDAD
        </text>
      </g>
      <g opacity={prog(frame, inversiones - 10, inversiones)} transform="translate(780 640)">
        <Discontinua solida={se(inversiones)}>
          <path d="M 0 360 L 0 0 L 220 0 M 0 40 L 60 0 M 170 0 L 170 120" stroke={P.amarillo} strokeWidth={14} fill="none" />
          <rect x={140} y={120} width={60} height={70} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
        </Discontinua>
        <text x={100} y={420} textAnchor="middle" fontFamily={F.titular} fontSize={48} fill={P.lima} stroke={P.tinta} strokeWidth={2}>
          INVERSIÓN
        </text>
      </g>
      {/* un joven linense hace la maleta para estudiar fuera */}
      <g transform={`translate(${interpolate(frame, [campus + 10, campus + 90], [0, -520], clamp)} 0)`} opacity={prog(frame, campus, campus + 8)}>
        <Vecino x={380} y={1700} escala={1.2} ropa={P.mediterraneo} pantalon={P.profundo} andando={frame > campus + 10} fase={frame / 4} mochila={P.terracota} maleta espejo />
        <Rotulo texto="A ESTUDIAR FUERA" x={380} y={1360} desde={campus + 6} ancla="middle" fondo={P.blanco} />
      </g>
      {/* la Verja que cae y un futuro todavía por construir */}
      <g opacity={prog(frame, estrategia - 6, estrategia + 4)}>
        {Array.from({ length: 18 }).map((_, k) => {
          const x = 30 + k * 60;
          const sube = prog(frame, caiga + k * 1.5, caiga + 14 + k * 1.5);
          return (
            <g key={k} opacity={1 - sube} transform={`translate(0 ${-sube * 600})`}>
              <rect x={x - 6} y={1180} width={12} height={520} fill={P.tinta} />
              <path d={`M ${x - 12} 1190 L ${x} 1150 L ${x + 12} 1190 Z`} fill={P.tinta} />
            </g>
          );
        })}
        <g opacity={prog(frame, caiga + 10, caiga + 30)} fill="none" stroke={P.lima} strokeWidth={5} strokeDasharray="12 9">
          <path d="M 60 1700 L 60 1460 L 180 1460 L 180 1700 M 220 1700 L 220 1380 L 340 1380 L 340 1700 M 380 1700 L 380 1520 L 520 1520 L 520 1700 M 580 1700 L 580 1420 L 700 1360 L 820 1420 L 820 1700 M 880 1700 L 880 1300 L 1000 1300 L 1000 1700" />
        </g>
      </g>
      <Linense x={540} y={1880} escala={0.8} expresion={frame > caiga ? "ilusion" : "duda"} bolsa="mano" pose={{ hombroI: 160 - Math.sin(frame / 12) * 10, codoI: 10, cabeza: -10, mirada: 0 }} />
      <Titular lineas={["EMPLEO.", "UNIVERSIDAD.", "INVERSIÓN."]} x={70} y={260} tam={84} desde={empleo} paso={Math.max(4, Math.round((campus - empleo) / 2))} color={P.blanco} />
      <g opacity={prog(frame, inversiones, inversiones + 6)}>
        <Titular lineas={["OPORTUNIDADES", "*REALES."]} x={540} y={1240} tam={88} desde={inversiones} ancla="middle" />
      </g>
    </Lienzo>
  );
};

/* =====================================================================
   9 · LOS GRANDES EVENTOS que siempre acababan en otra parte
   ===================================================================== */

const Trofeo: React.FC<{ readonly escala?: number }> = ({ escala = 1 }) => (
  <g transform={`scale(${escala})`}>
    <path d="M -40 -80 L 40 -80 C 40 -20 20 0 0 4 C -20 0 -40 -20 -40 -80 Z" fill={P.amarillo} stroke={P.tinta} strokeWidth={4} />
    <path d="M -40 -70 C -70 -70 -70 -30 -36 -30 M 40 -70 C 70 -70 70 -30 36 -30" stroke={P.tinta} strokeWidth={5} fill="none" />
    <rect x={-8} y={4} width={16} height={26} fill={P.amarillo} stroke={P.tinta} strokeWidth={3} />
    <rect x={-30} y={30} width={60} height={18} fill={P.tinta} />
  </g>
);
const Balon: React.FC<{ readonly escala?: number; readonly giro?: number }> = ({ escala = 1, giro = 0 }) => (
  <g transform={`scale(${escala}) rotate(${giro})`}>
    <circle r={40} fill={P.blanco} stroke={P.tinta} strokeWidth={4} />
    <path d="M 0 -14 L 13 -4 L 8 12 L -8 12 L -13 -4 Z" fill={P.tinta} />
    <path d="M 0 -14 L 0 -40 M 13 -4 L 38 -12 M 8 12 L 24 32 M -8 12 L -24 32 M -13 -4 L -38 -12" stroke={P.tinta} strokeWidth={3} />
  </g>
);
const Escenario: React.FC<{ readonly escala?: number }> = ({ escala = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`scale(${escala})`}>
      <path d={`M -40 -60 L ${-200 + Math.sin(frame / 8) * 60} -400 L ${-120 + Math.sin(frame / 8) * 60} -400 Z`} fill={P.amarillo} opacity={0.5} />
      <path d={`M 40 -60 L ${200 - Math.sin(frame / 9) * 60} -400 L ${120 - Math.sin(frame / 9) * 60} -400 Z`} fill={P.amarillo} opacity={0.5} />
      <rect x={-90} y={-60} width={180} height={60} fill={P.tinta} />
      <path d="M -100 -60 L -100 -150 L 100 -150 L 100 -60" stroke={P.tinta} strokeWidth={8} fill="none" />
      <rect x={-80} y={-148} width={40} height={30} fill={P.terracota} />
      <rect x={40} y={-148} width={40} height={30} fill={P.terracota} />
    </g>
  );
};

export const Eventos: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const torneos = w(0, "torneos");
  const eventos = w(0, "eventos");
  const rota = w(1, "Rota");
  const cadiz = w(1, "Cádiz");
  const chiclana = w(1, "Chiclana");
  const destinos: [readonly [number, number], number, string][] = [
    [LUGARES.rota, rota, "ROTA"],
    [LUGARES.cadiz, cadiz, "CÁDIZ"],
    [LUGARES.chiclana, chiclana, "CHICLANA"],
  ];
  const objetos = [0, 1, 2, 3, 4, 5];
  return (
    <Lienzo fondo={P.mediterraneo}>
      <g transform={camara(470, 470, 1.02, 860)}>
        <MapaCadiz tierra={P.crema} mar={P.mediterraneo} />
        {/* objetos que revolotean y acaban en otros municipios */}
        {objetos.map((i) => {
          const [dest, cuando] = destinos[i % 3];
          const aparece = prog(frame, torneos - 10 + i * 4, torneos + i * 4, salto);
          const vuela = prog(frame, cuando - 6 + Math.floor(i / 3) * 4, cuando + 14 + Math.floor(i / 3) * 4);
          const ox = 470 + Math.cos(frame / 22 + i) * 260;
          const oy = 360 + Math.sin(frame / 18 + i * 2) * 140;
          const x = lerp(ox, dest[0] + (i > 2 ? 40 : -10), vuela);
          const y = lerp(oy, dest[1] - 40, vuela);
          const e = lerp(1, 0.55, vuela) * aparece;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {i % 3 === 0 ? <Trofeo escala={e} /> : i % 3 === 1 ? <Balon escala={e} giro={frame * 6} /> : <Escenario escala={e * 0.6} />}
            </g>
          );
        })}
        {destinos.map(([[x, y], cuando, nombre]) => (
          <g key={nombre}>
            <circle cx={x} cy={y} r={14 * prog(frame, cuando - 4, cuando + 4, salto)} fill={P.lima} stroke={P.tinta} strokeWidth={3} />
            <Rotulo texto={nombre} x={x + 30} y={y + 14} desde={cuando - 2} fondo={P.blanco} tam={40} />
          </g>
        ))}
        <circle cx={LUGARES.laLinea[0]} cy={LUGARES.laLinea[1]} r={14} fill={P.terracota} stroke={P.tinta} strokeWidth={3} />
      </g>
      {/* carteles genéricos que revolotean (sin fechas ni nombres reales) */}
      {["GRAN TORNEO", "CONCIERTO", "CAMPEONATO", "FESTIVAL"].map((t, i) => {
        const p = prog(frame, eventos + i * 6, eventos + 14 + i * 6, salto);
        const x = 160 + i * 250 + Math.sin(frame / 20 + i) * 20;
        const y = 330 + (i % 2) * 120 + Math.cos(frame / 17 + i) * 16;
        return (
          <g key={t} transform={`translate(${x} ${y}) rotate(${(i % 2 ? 6 : -6) + Math.sin(frame / 14 + i) * 3}) scale(${p})`}>
            <rect x={-110} y={-140} width={220} height={280} fill={[P.amarillo, P.terracota, P.azul, P.lima][i]} stroke={P.tinta} strokeWidth={5} />
            <text x={0} y={-60} textAnchor="middle" fontFamily={F.titular} fontSize={30} fill={i === 2 ? P.blanco : P.tinta}>
              {t}
            </text>
            <circle cx={0} cy={30} r={56} fill={P.blanco} opacity={0.6} />
          </g>
        );
      })}
      {/* el linense mira desde La Línea, con sus entradas imaginarias */}
      <Linense x={820} y={1800} escala={0.85} expresion="triste" bolsa="mano" pose={{ hombroI: 60, codoI: 60, cabeza: -12, mirada: -1 }} />
      <g transform="translate(600 1330) rotate(-12)" opacity={prog(frame, torneos, torneos + 8)}>
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${k * 22} ${k * 14})`}>
            <rect x={-70} y={-34} width={140} height={68} fill={P.blanco} stroke={P.tinta} strokeWidth={3} strokeDasharray={k ? "0" : "0"} />
            <text x={0} y={10} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={30} fill={P.tinta}>
              ENTRADA
            </text>
          </g>
        ))}
      </g>
      {/* los carteles se multiplican y tapan la pantalla (paso a la escena del estigma) */}
    </Lienzo>
  );
};

/* =====================================================================
   10 · EL ESTIGMA: los recortes oscuros se rasgan y aparece la ciudad viva
   ===================================================================== */

const Hoja: React.FC<{ readonly x: number; readonly y: number; readonly giro: number; readonly ancho: number; readonly alto: number; readonly etiqueta?: string; readonly sale: number }> = ({ x, y, giro, ancho, alto, etiqueta, sale }) => (
  <g transform={`translate(${x + sale * 900} ${y - sale * 700}) rotate(${giro + sale * 60})`} opacity={1 - sale * 0.8}>
    <rect x={-ancho / 2 + 8} y={-alto / 2 + 8} width={ancho} height={alto} fill={P.tinta} opacity={0.5} />
    <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} fill="#8D8A84" stroke={P.tinta} strokeWidth={4} />
    <rect x={-ancho / 2 + 20} y={-alto / 2 + 20} width={ancho - 40} height={44} fill="#3B3936" />
    {Array.from({ length: Math.floor((alto - 100) / 22) }).map((_, i) => (
      <line key={i} x1={-ancho / 2 + 20} y1={-alto / 2 + 90 + i * 22} x2={ancho / 2 - 20 - (i % 3) * 30} y2={-alto / 2 + 90 + i * 22} stroke="#4A4743" strokeWidth={8} />
    ))}
    {etiqueta ? (
      <g transform="rotate(-8)">
        <rect x={-ancho * 0.36} y={-30} width={ancho * 0.72} height={70} fill="none" stroke="#B8352A" strokeWidth={7} />
        <text x={0} y={22} textAnchor="middle" fontFamily={F.titular} fontSize={46} fill="#B8352A">
          {etiqueta}
        </text>
      </g>
    ) : null}
  </g>
);

export const Estigma: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const estereotipo = w(0, "estereotipo");
  const juzgan = w(1, "juzgan");
  const vecinos = w(1, "vecinos");
  const color = prog(frame, juzgan, vecinos + 6);
  const hojas: [number, number, number, number, number, string?][] = [
    [240, 560, -8, 520, 420, "TÓPICO"],
    [800, 620, 7, 520, 460],
    [520, 900, -3, 640, 420, "PREJUICIO"],
    [200, 1180, 6, 520, 440],
    [840, 1200, -6, 520, 460, "ETIQUETA"],
    [540, 1480, 4, 700, 440, "ESTEREOTIPO"],
    [200, 1700, -5, 520, 420],
    [860, 1720, 8, 520, 420],
  ];
  return (
    <Lienzo fondo={P.crema}>
      {/* la ciudad real, viva, que estaba debajo */}
      <g filter={color < 0.5 ? "url(#frio)" : undefined}>
        <rect width={1080} height={1100} fill="url(#cieloDia)" />
        <Penon x={340} y={320} ancho={760} />
        <Iglesia x={300} y={1100} escala={0.75} />
        <Edificio x={560} y={1100} ancho={240} plantas={6} color="#F1C48E" semilla="s1" />
        <Edificio x={810} y={1100} ancho={260} plantas={5} color={P.blanco} semilla="s2" />
        <Palmera x={60} y={1100} alto={320} />
        <Farola x={520} y={1150} alto={300} />
        <rect x={0} y={1100} width={1080} height={820} fill="#E6D5B4" />
        <rect x={0} y={1100} width={1080} height={820} fill="url(#tramaFina)" opacity={0.08} />
        {/* gente: familias, estudiantes, deportistas, artistas, comerciantes, pescadores, profesionales */}
        <g>
          <path d="M 760 1180 L 1060 1180 L 1040 1240 L 780 1240 Z" fill={P.terracota} stroke={P.tinta} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={780 + k * 52} y={1180} width={26} height={60} fill={P.blanco} opacity={0.8} />
          ))}
          <rect x={800} y={1240} width={220} height={110} fill={P.amarillo} stroke={P.tinta} strokeWidth={3} />
          <Vecino x={900} y={1420} escala={0.9} ropa={P.blanco} pantalon={P.terracota} sonrie />
          <Vecino x={120} y={1500} escala={1.0} ropa={P.mediterraneo} pantalon={P.profundo} sonrie />
          <Vecino x={200} y={1520} escala={0.6} ropa={P.amarillo} pantalon={P.azul} sonrie />
          <Vecino x={270} y={1500} escala={0.95} ropa={P.terracota} falda pantalon={P.azul} sonrie />
          <Vecino x={430} y={1620} escala={1.05} ropa={P.azul} pantalon={P.crema} mochila={P.lima} sonrie />
          <Vecino x={520} y={1640} escala={1.0} ropa={P.lima} pantalon={P.profundo} mochila={P.terracota} sonrie falda />
          {/* deportista con balón */}
          <Vecino x={660} y={1560} escala={1.0} ropa={P.blanco} pantalon={P.azul} brazoArriba sonrie />
          <g transform="translate(720 1330)">
            <Balon escala={0.5} giro={frame * 5} />
          </g>
          {/* pintora con caballete */}
          <g transform="translate(980 1700)">
            <path d="M -60 0 L -30 -170 L 0 0 M -30 -170 L -30 0" stroke="#7A5A3A" strokeWidth={6} fill="none" />
            <rect x={-80} y={-200} width={100} height={80} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
            <path d="M -70 -150 C -50 -180 -30 -130 0 -170" stroke={P.terracota} strokeWidth={6} fill="none" />
          </g>
          <Vecino x={890} y={1760} escala={1.05} ropa={P.terracota} pantalon={P.tinta} sonrie canas />
          {/* pescador con red */}
          <Vecino x={170} y={1820} escala={1.1} ropa="#3E6B8A" pantalon={P.amarillo} sonrie canas />
          <path d="M 210 1700 C 260 1720 300 1780 290 1830 M 220 1730 L 290 1760 M 230 1760 L 295 1790 M 250 1700 L 240 1830 M 270 1715 L 262 1830" stroke={P.cremaOscuro} strokeWidth={3} fill="none" />
          {/* joven emprendedora con portátil */}
          <Vecino x={620} y={1840} escala={1.1} ropa={P.tinta} pantalon={P.mediterraneo} sonrie falda />
          <rect x={650} y={1660} width={80} height={50} fill={P.gris} stroke={P.tinta} strokeWidth={3} transform="rotate(-8 690 1685)" />
        </g>
      </g>
      {/* los recortes oscuros de los prejuicios, que una mano arranca */}
      {hojas.map(([x, y, g, an, al, et], i) => {
        const aparece = prog(frame, i * 3, i * 3 + 10, salto);
        const sale = prog(frame, juzgan + i * 4, juzgan + 14 + i * 4, (t) => t * t);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${aparece}) translate(${-x} ${-y})`}>
            <Hoja x={x} y={y} giro={g} ancho={an} alto={al} etiqueta={frame > estereotipo - 10 ? et : undefined} sale={sale} />
          </g>
        );
      })}
      {/* la mano */}
      {frame > juzgan - 8 && frame < juzgan + 50 ? (
        <g transform={`translate(${interpolate(frame, [juzgan - 8, juzgan + 50], [200, 1200], clamp)} ${interpolate(frame, [juzgan - 8, juzgan + 50], [1400, 300], clamp)}) rotate(-30)`}>
          <path d="M -60 120 L -40 -20 C -40 -60 -20 -70 -10 -40 L -6 -100 C -6 -124 18 -124 20 -100 L 22 -110 C 22 -136 48 -136 48 -108 L 50 -96 C 52 -120 76 -116 76 -92 L 74 -40 C 90 -60 112 -50 104 -26 L 70 60 L 50 140 Z" fill={P.piel} stroke={P.tinta} strokeWidth={5} />
          <path d="M -70 120 L 60 150 L 50 260 L -90 230 Z" fill={P.azul} stroke={P.tinta} strokeWidth={5} />
        </g>
      ) : null}
      <g opacity={prog(frame, vecinos, vecinos + 6)}>
        <Titular lineas={["SOMOS MUCHO MÁS", "QUE UN", "*ESTEREOTIPO."]} x={70} y={250} tam={92} desde={vecinos} />
      </g>
    </Lienzo>
  );
};

