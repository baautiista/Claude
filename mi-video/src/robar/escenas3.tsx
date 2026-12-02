/**
 * Escenas 11–14: ¿privilegiados?, aquí nadie ha robado nada, la verdadera Línea y el desenlace.
 */
import { Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Lienzo, type PropsEscena } from "./base";
import { BarcaAtunara, Edificio, Farola, Iglesia, Mar, Moneda, Palmera, Penon } from "./Decorado";
import { clamp, F, lerp, P, prog, Rotulo, salto, Titular } from "./estilo";
import { Bolsa, Linense, Vecino } from "./Personaje";

/* =====================================================================
   11 · ¿PRIVILEGIADOS? (magnitudes relativas, sin cifras absolutas)
   ===================================================================== */

const Barra: React.FC<{ readonly x: number; readonly base: number; readonly alto: number; readonly color: string; readonly p: number; readonly etiqueta: string }> = ({ x, base, alto, color, p, etiqueta }) => (
  <g>
    <rect x={x + 8} y={base - alto * p + 8} width={120} height={alto * p} fill={P.tinta} opacity={0.6} />
    <rect x={x} y={base - alto * p} width={120} height={alto * p} fill={color} stroke={P.tinta} strokeWidth={4} />
    <rect x={x} y={base - alto * p} width={120} height={alto * p} fill="url(#trama)" opacity={0.12} />
    <text x={x + 60} y={base + 40} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={28} fill={P.tinta}>
      {etiqueta}
    </text>
  </g>
);

export const Privilegiados: React.FC<PropsEscena> = ({ w }) => {
  const frame = useCurrentFrame();
  const doble = w(0, "doble");
  const tres = w(0, "tres");
  const habitante = w(0, "habitante");
  const pPres = prog(frame, doble - 6, doble + 14, salto);
  const pDeuda = prog(frame, tres - 4, tres + 16, salto);
  // la balanza: a la izquierda la deuda de La Línea pesa; a la derecha, el presupuesto ajeno
  const giro = lerp(0, -14, pPres) + lerp(0, 22, pDeuda) + Math.sin(frame / 10) * 1.2;
  const pregunta = prog(frame, habitante + 4, habitante + 16, salto);
  return (
    <Lienzo fondo={P.crema}>
      <rect x={540} y={0} width={540} height={1920} fill="#D7E4EC" />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#tramaFina)" opacity={0.05} />
      <line x1={540} y1={300} x2={540} y2={1460} stroke={P.tinta} strokeWidth={4} strokeDasharray="10 10" />
      <Rotulo texto="LA LÍNEA" x={270} y={360} desde={2} ancla="middle" fondo={P.terracota} color={P.blanco} giro={-2} />
      <Rotulo texto="QUIEN NOS LO LLAMA" x={810} y={360} desde={6} ancla="middle" fondo={P.azul} color={P.blanco} giro={2} />
      {/* balanza */}
      <g transform="translate(540 470)">
        <path d="M -24 330 L 24 330 L 8 0 L -8 0 Z" fill={P.tinta} />
        <rect x={-70} y={326} width={140} height={20} fill={P.tinta} />
        <g transform={`rotate(${giro})`}>
          <rect x={-380} y={-8} width={760} height={16} fill={P.tinta} />
          <circle r={16} fill={P.amarillo} stroke={P.tinta} strokeWidth={4} />
          {[-1, 1].map((l) => (
            <g key={l} transform={`translate(${l * 370} 0) rotate(${-giro})`}>
              <path d="M 0 0 L -90 200 M 0 0 L 90 200" stroke={P.tinta} strokeWidth={3} />
              <path d="M -110 200 C -110 250 110 250 110 200 Z" fill={P.tinta} />
              {l === -1 ? (
                <g transform={`translate(0 190) scale(${0.3 + pDeuda * 0.7})`}>
                  <path d="M -80 0 C -100 -90 -40 -150 0 -150 C 40 -150 100 -90 80 0 Z" fill="#4A4540" stroke={P.tinta} strokeWidth={5} />
                  <text x={0} y={-50} textAnchor="middle" fontFamily={F.titular} fontSize={34} fill={P.blanco}>
                    DEUDA
                  </text>
                </g>
              ) : (
                <g>
                  {Array.from({ length: Math.round(pPres * 12) }).map((_, k) => (
                    <Moneda key={k} x={-70 + (k % 6) * 28} y={186 - Math.floor(k / 6) * 26} r={18} />
                  ))}
                </g>
              )}
            </g>
          ))}
        </g>
      </g>
      {/* gráficos comparativos */}
      <Barra x={70} base={1380} alto={180} color={P.terracota} p={pPres} etiqueta="LA LÍNEA" />
      <Barra x={220} base={1380} alto={340} color={P.azul} p={pPres} etiqueta="ELLOS" />
      <text x={205} y={1460} textAnchor="middle" fontFamily={F.titular} fontSize={34} fill={P.tinta} opacity={pPres}>
        PRESUPUESTO
      </text>
      <Barra x={620} base={1380} alto={330} color={P.terracota} p={pDeuda} etiqueta="LA LÍNEA" />
      <Barra x={770} base={1380} alto={110} color={P.azul} p={pDeuda} etiqueta="ELLOS" />
      <text x={755} y={1460} textAnchor="middle" fontFamily={F.titular} fontSize={30} fill={P.tinta} opacity={pDeuda}>
        DEUDA POR HABITANTE
      </text>
      <g opacity={pPres * (1 - pDeuda)}>
        <Titular lineas={["CASI EL DOBLE", "DE PRESUPUESTO."]} x={540} y={930} tam={80} desde={doble} ancla="middle" color={P.blanco} />
      </g>
      <g opacity={pDeuda * (1 - pregunta)}>
        <Titular lineas={["TRES VECES MENOS DEUDA", "POR HABITANTE."]} x={540} y={930} tam={62} desde={tres} ancla="middle" color={P.blanco} />
      </g>
      {pregunta > 0 ? (
        <g transform={`translate(540 250) scale(${pregunta}) rotate(-3)`}>
          <text x={8} y={8} textAnchor="middle" fontFamily={F.titular} fontSize={96} fill={P.tinta}>
            ¿PRIVILEGIADOS?
          </text>
          <text x={0} y={0} textAnchor="middle" fontFamily={F.titular} fontSize={96} fill={P.lima} stroke={P.tinta} strokeWidth={4}>
            ¿PRIVILEGIADOS?
          </text>
        </g>
      ) : null}
    </Lienzo>
  );
};

/* =====================================================================
   12 · AQUÍ NADIE HA ROBADO NADA
   ===================================================================== */

export const Nadie: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const aqui = w(0, "Aquí");
  const nada = w(0, "nada.");
  const abre = prog(frame, 4, 22);
  const deja = prog(frame, nada + 8, nada + 30);
  const enSuelo = deja > 0.5;
  return (
    <Lienzo fondo={P.profundo}>
      <rect width={1080} height={1920} fill="url(#tramaAzul)" opacity={0.35} />
      {/* foco */}
      <path d="M 440 0 L 640 0 L 940 1820 L 140 1820 Z" fill={P.blanco} opacity={0.07} />
      <ellipse cx={540} cy={1810} rx={360} ry={50} fill={P.blanco} opacity={0.08} />
      <Titular lineas={["AQUÍ NADIE", "HA ROBADO", "*NADA."]} x={540} y={330} tam={128} desde={aqui} paso={Math.max(5, Math.round((nada - aqui) / 2))} ancla="middle" />
      <Linense x={enSuelo ? 450 : 540} y={1800} escala={1.55} expresion={enSuelo ? "serio" : "duda"} bolsa={enSuelo ? "ninguna" : "abierta"} apertura={abre} pose={{ cabeza: enSuelo ? 0 : -14, mirada: 0 }} />
      {enSuelo ? (
        <g transform={`translate(${lerp(560, 800, deja)} ${lerp(1400, 1530, deja)})`}>
          <Bolsa abierta={0.6} escala={0.95} giro={6} />
        </g>
      ) : null}
      <rect width={1080} height={1920} fill={P.tinta} opacity={interpolate(frame, [d - 10, d], [0, 0.4], clamp)} />
    </Lienzo>
  );
};

/* =====================================================================
   13 · LA VERDADERA LÍNEA: travelling dorado por la ciudad
   ===================================================================== */

const Lugar: React.FC<{ readonly x: number; readonly texto: string; readonly cam: number }> = ({ x, texto, cam }) => {
  const centro = Math.abs(x - cam - 540);
  const o = interpolate(centro, [0, 420, 600], [1, 1, 0], clamp);
  return (
    <g opacity={o}>
      <rect x={x - texto.length * 13 - 22} y={260} width={texto.length * 26 + 44} height={64} fill={P.tinta} />
      <text x={x} y={307} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.amarillo} letterSpacing={2}>
        {texto}
      </text>
    </g>
  );
};

const Nazareno: React.FC<{ readonly x: number; readonly y: number; readonly color?: string; readonly fase: number }> = ({ x, y, color = "#5B2A6E", fase }) => (
  <g transform={`translate(${x} ${y + Math.sin(fase) * 3})`}>
    <path d="M -30 0 L -22 -170 L 0 -290 L 22 -170 L 30 0 Z" fill={color} stroke={P.tinta} strokeWidth={4} />
    <circle cx={-8} cy={-200} r={4} fill={P.tinta} />
    <circle cx={8} cy={-200} r={4} fill={P.tinta} />
    <line x1={26} y1={-120} x2={40} y2={-200} stroke={P.blanco} strokeWidth={8} />
    <circle cx={40} cy={-206} r={8} fill="#FFD98A" />
  </g>
);

export const Verdadera: React.FC<PropsEscena> = ({ d }) => {
  const frame = useCurrentFrame();
  const cam = interpolate(frame, [0, d], [0, 5300], { ...clamp, easing: (t) => t * (0.85 + 0.15 * t) });
  const suelo = 1560;
  return (
    <Lienzo fondo="#F2C46D">
      <rect width={1080} height={1920} fill="url(#cieloOcaso)" />
      <circle cx={760} cy={700 + frame * 0.4} r={120} fill="#FFE1A0" opacity={0.85} />
      {/* fondo lejano: el Peñón y la bahía (parallax lento) */}
      <g transform={`translate(${-cam * 0.15} 0)`}>
        <Penon x={120} y={560} ancho={1100} tono="ocaso" />
        <Penon x={1700} y={760} ancho={700} tono="ocaso" niebla={0.3} />
      </g>
      {/* plano medio: la ciudad */}
      <g transform={`translate(${-cam} 0)`}>
        {/* 1 · la ciudad bajo el Peñón */}
        {[0, 1, 2, 3].map((i) => (
          <Edificio key={i} x={-40 + i * 230} y={suelo} ancho={210} plantas={4 + (i % 3)} color={["#F1C48E", P.blanco, "#E9A27F", P.crema][i]} semilla={`v${i}`} luz={0.3} />
        ))}
        <Lugar x={450} texto="EL PEÑÓN DESDE LA CIUDAD" cam={cam} />
        {/* 2 · La Atunara */}
        <rect x={900} y={1180} width={900} height={380} fill={P.mar} />
        <g transform="translate(900 0)">
          <g transform="scale(1)">
            <Mar y={1180} alto={200} color="#4E7FA6" lineas="#FFE1A0" />
          </g>
        </g>
        <rect x={900} y={1380} width={900} height={180} fill={P.arena} />
        <BarcaAtunara x={1080} y={1420} escala={0.9} franja={P.azul} />
        <BarcaAtunara x={1420} y={1470} escala={1.05} franja={P.terracota} fase={2} />
        <BarcaAtunara x={1680} y={1330} escala={0.6} franja={P.verdePenon} fase={4} />
        <Lugar x={1350} texto="LA ATUNARA" cam={cam} />
        {/* 3 · Plaza de la Iglesia */}
        <Iglesia x={2120} y={suelo} escala={0.95} />
        <Farola x={1880} y={suelo} alto={330} encendida={0.8} />
        <Farola x={2370} y={suelo} alto={330} encendida={0.8} />
        {[1900, 2050, 2250, 2400].map((x, i) => (
          <g key={x}>
            <path d={`M ${x - 70} ${suelo - 150} L ${x + 70} ${suelo - 150} L ${x} ${suelo - 190} Z`} fill={i % 2 ? P.blanco : P.amarillo} stroke={P.tinta} strokeWidth={3} />
            <line x1={x} y1={suelo - 150} x2={x} y2={suelo} stroke={P.tinta} strokeWidth={4} />
          </g>
        ))}
        <Lugar x={2120} texto="PLAZA DE LA IGLESIA" cam={cam} />
        {/* 4 · Calle Real */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Edificio x={2560 + i * 230} y={suelo} ancho={220} plantas={4} color={["#E9A27F", P.blanco, "#F1C48E"][i]} semilla={`r${i}`} luz={0.5} />
            <path d={`M ${2570 + i * 230} ${suelo - 70} L ${2770 + i * 230} ${suelo - 70} L ${2760 + i * 230} ${suelo - 40} L ${2580 + i * 230} ${suelo - 40} Z`} fill={[P.terracota, P.azul, P.verdePenon][i]} stroke={P.tinta} strokeWidth={3} />
          </g>
        ))}
        <Lugar x={2900} texto="CALLE REAL" cam={cam} />
        {/* 5 · Mercado de la Concepción */}
        <g transform={`translate(3500 ${suelo})`}>
          <rect x={-260} y={-300} width={520} height={300} fill={P.blanco} stroke={P.tinta} strokeWidth={4} />
          {[-180, -60, 60, 180].map((x) => (
            <path key={x} d={`M ${x - 40} 0 L ${x - 40} -140 C ${x - 40} -190 ${x + 40} -190 ${x + 40} -140 L ${x + 40} 0`} fill="#7A4A2A" stroke={P.tinta} strokeWidth={4} />
          ))}
          <rect x={-260} y={-330} width={520} height={34} fill={P.ocre} stroke={P.tinta} strokeWidth={4} />
          <text x={0} y={-230} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={44} fill={P.tinta}>
            MERCADO
          </text>
        </g>
        <Lugar x={3500} texto="MERCADO DE LA CONCEPCIÓN" cam={cam} />
        {/* 6 · Monumento a Camarón */}
        <g transform={`translate(4020 ${suelo})`}>
          <rect x={-90} y={-160} width={180} height={160} fill="#CFC2A8" stroke={P.tinta} strokeWidth={4} />
          <text x={0} y={-70} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={34} fill={P.tinta}>
            CAMARÓN
          </text>
          <path d="M -30 -160 L -24 -300 C -40 -330 -30 -380 0 -384 C 30 -380 40 -330 24 -300 L 30 -160 Z" fill="#6B5A3E" stroke={P.tinta} strokeWidth={4} />
          <circle cx={0} cy={-410} r={30} fill="#6B5A3E" stroke={P.tinta} strokeWidth={4} />
          <path d="M -26 -420 C -30 -460 30 -460 26 -420 C 40 -440 40 -400 30 -396" fill="#4E412C" />
        </g>
        <Lugar x={4020} texto="CAMARÓN" cam={cam} />
        {/* 7 · Carnaval y Feria */}
        <g transform={`translate(4600 ${suelo})`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={-260 + i * 70} y={-520} width={60} height={520} fill="none" stroke={[P.lima, P.terracota, P.amarillo, P.mediterraneo][i % 4]} strokeWidth={6} />
          ))}
          <path d="M -280 -520 C -200 -680 200 -680 280 -520" fill="none" stroke={P.amarillo} strokeWidth={14} strokeDasharray="4 14" strokeLinecap="round" />
          {Array.from({ length: 30 }).map((_, i) => (
            <circle key={i} cx={-260 + random(`cf${i}`) * 520} cy={-600 + ((frame * 3 + random(`cy${i}`) * 600) % 600)} r={5} fill={[P.lima, P.terracota, P.amarillo, P.azul][i % 4]} />
          ))}
        </g>
        <Lugar x={4600} texto="CARNAVAL · FERIA" cam={cam} />
        {/* 8 · Semana Santa */}
        <g transform={`translate(5200 ${suelo})`}>
          <rect x={-200} y={-200} width={400} height={80} fill="#B8873A" stroke={P.tinta} strokeWidth={4} />
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={i}>
              <line x1={-180 + i * 45} y1={-200} x2={-180 + i * 45} y2={-250} stroke={P.amarillo} strokeWidth={5} />
              <circle cx={-180 + i * 45} cy={-256} r={6 + Math.sin(frame / 3 + i) * 1.5} fill="#FFE1A0" />
            </g>
          ))}
          <path d="M -60 -260 L -40 -420 L 40 -420 L 60 -260 Z" fill="#7A3B5E" stroke={P.tinta} strokeWidth={4} />
          <Nazareno x={-280} y={0} fase={frame / 6} />
          <Nazareno x={280} y={0} fase={frame / 6 + 1} />
        </g>
        <Lugar x={5200} texto="SEMANA SANTA" cam={cam} />
        {/* 9 · Levante y Poniente al atardecer */}
        <g>
          <rect x={5600} y={1150} width={1000} height={410} fill="#E59A5E" />
          <Mar y={1150} alto={250} color="#C7744E" lineas="#FFE1A0" />
          <rect x={5600} y={1400} width={1000} height={160} fill={P.arena} />
        </g>
        <Lugar x={5900} texto="LEVANTE Y PONIENTE" cam={cam} />
        {/* suelo común */}
        <rect x={-200} y={suelo} width={7000} height={400} fill="#D9B47E" />
        <rect x={-200} y={suelo} width={7000} height={400} fill="url(#tramaFina)" opacity={0.08} />
      </g>
      {/* primer término: vecinos que pasean y charlan (parallax rápido) */}
      <g transform={`translate(${-cam * 1.25} 0)`}>
        {Array.from({ length: 26 }).map((_, i) => (
          <Vecino key={i} x={i * 280 + random(`vx${i}`) * 100} y={1780 + (i % 2) * 40} escala={1.05} ropa={[P.terracota, P.blanco, P.azul, P.amarillo, P.mediterraneo, P.lima][i % 6]} pantalon={i % 2 ? P.profundo : P.tinta} andando={i % 3 !== 0} fase={frame / 4 + i} sonrie falda={i % 4 === 1} canas={i % 5 === 0} espejo={i % 2 === 0} />
        ))}
        {[300, 1500, 2700, 3900, 5100, 6300].map((x) => (
          <Palmera key={x} x={x} y={1920} alto={420} color="#4F5A33" />
        ))}
      </g>
      {/* luz dorada */}
      <rect width={1080} height={1920} fill="#FFB25E" opacity={0.12} style={{ mixBlendMode: "screen" }} />
    </Lienzo>
  );
};

/* =====================================================================
   14 · EL DESENLACE: te robamos una sonrisa
   ===================================================================== */

/** Línea que recorre la ciudad: horizonte, costa y el Peñón (nace de la sonrisa). */
const D_LINEA_FINAL =
  "M 470 1255 C 520 1290 600 1290 650 1255 C 700 1220 800 1180 900 1180 L 1080 1180 M 0 1180 L 120 1180 C 160 1100 190 1000 240 900 C 270 840 300 800 320 780 L 336 774 L 352 778 C 400 800 470 820 540 850 C 620 880 690 900 760 940 C 830 980 890 1060 950 1180";

export const Sonrisa: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const aseguramos = w(0, "aseguramos");
  const sonrisa = w(0, "sonrisa.");
  const llega = prog(frame, 0, aseguramos + 10);
  const traza = prog(frame, sonrisa - 6, sonrisa + 40);
  const cartel = prog(frame, sonrisa + 26, sonrisa + 44);
  const logo = prog(frame, d - 80, d - 60, salto);
  return (
    <Lienzo fondo="#F2C46D">
      <g opacity={1 - cartel}>
        <rect width={1080} height={1920} fill="url(#cieloOcaso)" />
        <Penon x={520} y={720} ancho={640} tono="ocaso" />
        <Mar y={1180} alto={340} color="#C7744E" lineas="#FFE1A0" />
        <BarcaAtunara x={260} y={1300} escala={0.6} franja={P.azul} />
        <rect x={0} y={1500} width={1080} height={420} fill="#D9B47E" stroke={P.tinta} strokeWidth={4} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={i * 100} y1={1505} x2={i * 100 - 60} y2={1920} stroke={P.tinta} strokeWidth={2} opacity={0.25} />
        ))}
        <rect x={0} y={1470} width={1080} height={30} fill={P.blanco} stroke={P.tinta} strokeWidth={3} />
        <Linense x={360} y={1860} escala={1.0} expresion={frame > aseguramos ? "sonrisa" : "ilusion"} bolsa="ninguna" pose={{ hombroD: 70, codoD: 20, cabeza: 6, mirada: 1 }} />
        <g transform={`translate(${lerp(1300, 760, llega)} 0)`}>
          <Vecino x={0} y={1860} escala={2.4} ropa={P.terracota} pantalon={P.tinta} mochila={P.azul} maleta andando={llega < 1} fase={frame / 4} sonrie espejo />
        </g>
        <g transform="translate(150 1700)">
          <Bolsa abierta={0.4} escala={0.55} giro={-8} />
        </g>
      </g>
      {/* cartel final: la sonrisa se ha vuelto el paisaje linense */}
      <g opacity={cartel}>
        <rect width={1080} height={1920} fill={P.profundo} />
        <rect width={1080} height={1920} fill="url(#tramaAzul)" opacity={0.3} />
        <rect x={0} y={1180} width={1080} height={740} fill={P.azul} opacity={0.5} />
      </g>
      <path d={D_LINEA_FINAL} fill="none" stroke={P.lima} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 * (1 - traza)} />
      <g opacity={cartel}>
        <Titular lineas={["SI ALGO TE", "VAMOS A ROBAR,", "SERÁ UNA", "*SONRISA."]} x={540} y={300} tam={100} desde={sonrisa + 28} ancla="middle" color={P.blanco} />
        <text x={540} y={1330} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={58} fill={P.blanco} opacity={prog(frame, sonrisa + 50, sonrisa + 62)}>
          La Línea de la Concepción.
        </text>
        <text x={540} y={1400} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={52} fill={P.lima} opacity={prog(frame, sonrisa + 58, sonrisa + 70)}>
          Ven a conocernos.
        </text>
      </g>
      <foreignObject x={290} y={1450} width={500} height={160} opacity={logo}>
        <Img src={staticFile("marca/logo.png")} style={{ width: 500 }} />
      </foreignObject>
    </Lienzo>
  );
};
