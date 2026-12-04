/**
 * Escenas 1–3: la ciudad en 1977, la bandera clandestina y el brazalete de la Balona.
 */
import { interpolate, useCurrentFrame } from "remotion";
import { Bandera } from "./Bandera";
import { capa, camara, mono, type PropsEscena } from "./base";
import { Casa, Coche70, Farola, Penon, Verja } from "./Ciudad";
import { Capa, clamp, Etiqueta, F, Haces, Lienzo, mezcla, Motas, P, prog, rnd, suave, T, Titular } from "./estilo";
import { aspecto, Persona } from "./Gente";

/* =========================================================
 * 1. UNA CIUDAD AL OTRO LADO DE LA VERJA
 * ======================================================= */

const NUBES = [
  { x: 120, y: 260, w: 340 },
  { x: 640, y: 180, w: 420 },
  { x: 880, y: 420, w: 260 },
  { x: 330, y: 520, w: 220 },
];

const CASAS1 = [
  { x: -80, ancho: 300, plantas: 3 },
  { x: 220, ancho: 230, plantas: 2 },
  { x: 450, ancho: 300, plantas: 3 },
  { x: 750, ancho: 210, plantas: 2 },
  { x: 960, ancho: 260, plantas: 3 },
];

export const Ciudad1977: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fCierre = w(0, "cierre");
  const fPero = w(1, "Pero");
  const fFuturo = w(1, "futuro");
  const cam = camara(frame, mono(0, w(0, "despertar"), fCierre - 12, w(0, "frontera") + 6, fPero + 4, fFuturo + 24, d), [
    { x: 540, y: 1300, z: 1.22 },
    { x: 540, y: 1020, z: 1.0 },
    { x: 560, y: 1060, z: 1.05 },
    { x: 610, y: 1150, z: 1.7 },
    { x: 600, y: 1160, z: 1.62 },
    { x: 640, y: 1240, z: 1.3 },
    { x: 650, y: 1240, z: 1.36 },
  ]);
  const color = interpolate(frame, [fPero, fFuturo + 14], [0.1, 1], clamp);
  const sepia = interpolate(frame, [fPero, fFuturo + 14], [0.75, 0.08], clamp);
  const sol = interpolate(frame, [0, d], [880, 610], clamp);
  const ban = prog(frame, fFuturo - 6, fFuturo + 26, suave);
  const fueraTit = fPero - 4;
  return (
    <>
      <Lienzo color={color} sepia={sepia} fondo="#BFA98A">
        {/* cielo del amanecer */}
        <rect width={1080} height={1920} fill="url(#cieloAlba)" />
        <g transform={capa(cam, 0.12)}>
          <circle cx={200} cy={sol} r={210} fill="#F7D79A" opacity={0.45} filter="url(#brillo)" />
          <circle cx={200} cy={sol} r={70} fill="#F8E3B4" />
          {NUBES.map((n, i) => (
            <g key={i} transform={`translate(${((n.x + frame * (0.25 + i * 0.08)) % 1500) - 200} ${n.y})`} opacity={0.75}>
              <ellipse cx={0} cy={0} rx={n.w / 2} ry={26} fill="#EADBC3" />
              <ellipse cx={-n.w * 0.15} cy={-18} rx={n.w * 0.25} ry={24} fill="#EADBC3" />
              <ellipse cx={0} cy={10} rx={n.w / 2} ry={10} fill="#C9B79D" opacity={0.6} />
            </g>
          ))}
        </g>
        {/* el Peñón al fondo */}
        <g transform={capa(cam, 0.4)}>
          <g opacity={0.82}>
            <Penon x={60} y={590} ancho={960} tono="alba" />
          </g>
          <rect x={-400} y={1120} width={1900} height={90} fill="#B9AE95" />
        </g>
        {/* el istmo y la Verja cerrada */}
        <g transform={capa(cam, 0.62)}>
          <rect x={-400} y={1110} width={1900} height={320} fill="#D3C19C" />
          <rect x={-400} y={1110} width={1900} height={320} fill="url(#tramaFina)" opacity={0.08} />
          <Verja x={-200} y={1190} ancho={1500} alto={118} />
          <g transform="translate(860 1190)">
            <rect x={-34} y={-120} width={68} height={120} fill="#CFC6AE" {...T} strokeWidth={2.5} />
            <path d="M -44 -120 L 0 -150 L 44 -120 Z" fill={P.teja} {...T} strokeWidth={2.5} />
            <rect x={-16} y={-96} width={32} height={26} fill="#2E2A25" />
          </g>
          {Array.from({ length: 7 }).map((_, i) => (
            <Persona key={i} x={430 + i * 46 + (i % 2) * 8} y={1214 + (i % 3) * 6} alto={64} {...aspecto(`v${i}`)} espalda espejo={i % 2 === 0} />
          ))}
          <text x={615} y={1290} textAnchor="middle" fontFamily={F.condensada} fontWeight={800} fontSize={20} fill={P.carbon} opacity={0.5} letterSpacing={3}>
            ADUANA
          </text>
        </g>
        {/* casas de La Línea */}
        <g transform={capa(cam, 0.86)}>
          {CASAS1.map((c, i) => (
            <Casa key={i} x={c.x} y={1580} ancho={c.ancho} plantas={c.plantas} semilla={`c1-${i}`} tienda={i === 2 ? "x" : undefined} />
          ))}
        </g>
        {/* calle */}
        <g transform={capa(cam, 1)}>
          <rect x={-300} y={1575} width={1700} height={70} fill="#CDBF9F" stroke={P.carbon} strokeWidth={3} />
          <rect x={-300} y={1645} width={1700} height={800} fill={P.asfalto} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={-260 + i * 160} y={1780} width={80} height={10} fill={P.blanco} opacity={0.55} />
          ))}
          <Farola x={120} y={1600} alto={330} />
          <Farola x={900} y={1600} alto={330} />
          <Coche70 x={((frame * 2.4) % 1800) - 500} y={1760} escala={0.85} color="#8D5A3B" giro={frame * 9} />
          {Array.from({ length: 5 }).map((_, i) => {
            const id = `t${i}`;
            const dir = i % 2 === 0 ? 1 : -1;
            const xx = ((rnd(id) * 1300 + dir * frame * (1.3 + rnd(id + "v"))) % 1400 + 1400) % 1400 - 160;
            return <Persona key={i} x={xx} y={1640 + (i % 2) * 8} alto={190 + (i % 3) * 14} {...aspecto(id)} ropa={{ ...aspecto(id).ropa, chaqueta: ["#5B4632", "#3F3A33", "#55624A"][i % 3] }} andando paso={frame / 5 + i} espejo={dir === -1} />;
          })}
        </g>
        <Motas n={16} opacidad={0.4} />
      </Lienzo>
      {/* la bandera del balcón, que no pierde su color */}
      <Capa>
        <g transform={capa(cam, 0.86)}>
          {ban > 0 ? (
            <g>
              <line x1={600} y1={1300} x2={600 + 130 * ban} y2={1300 - 150 * ban} stroke={P.forja} strokeWidth={7} />
              <g transform={`rotate(-10 ${600 + 130 * ban} ${1300 - 150 * ban})`}>
                <Bandera x={600 + 130 * ban} y={1300 - 150 * ban} ancho={290} viento={0.9} despliegue={ban} fase={1} />
              </g>
            </g>
          ) : null}
        </g>
        <Etiqueta texto="LA LÍNEA, 1977" x={540} y={360} tam={72} desde={w(0, "1977") - 4} hasta={fueraTit} fondo={P.verdeOscuro} />
        <text x={540} y={262} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={30} letterSpacing={6} fill={P.blanco} opacity={prog(frame, 4, 20) * (1 - prog(frame, fueraTit, fueraTit + 10))}>
          INFOLINENSE · ESPECIAL 4D
        </text>
        <Etiqueta texto="VERJA CERRADA DESDE 1969" x={540} y={480} tam={38} desde={w(0, "ocho")} hasta={fueraTit} fondo={P.carbon} color={P.blanco} />
        <text x={540} y={590} textAnchor="middle" fontFamily={F.condensada} fontWeight={700} fontSize={26} letterSpacing={5} fill={P.blanco} opacity={0.8 * prog(frame, 10, 24) * (1 - prog(frame, fCierre, fCierre + 10))}>
          RECREACIÓN ILUSTRADA
        </text>
      </Capa>
    </>
  );
};

/* =========================================================
 * 2. LA BANDERA CLANDESTINA
 * ======================================================= */

const Escuela: React.FC = () => (
  <g>
    {/* fachada institucional de tres plantas */}
    <rect x={70} y={1500} width={940} height={1420} fill="#EADFC6" {...T} strokeWidth={4} />
    <rect x={70} y={1500} width={940} height={1420} fill="url(#tramaFina)" opacity={0.06} />
    <rect x={56} y={1470} width={968} height={36} fill="#D9C9A6" {...T} />
    {Array.from({ length: 24 }).map((_, i) => (
      <rect key={i} x={74 + i * 39} y={1430} width={20} height={40} fill="#E2D5B8" stroke={P.carbon} strokeWidth={1.6} />
    ))}
    <rect x={56} y={1420} width={968} height={14} fill="#D9C9A6" {...T} strokeWidth={2} />
    {/* pilastras */}
    {[70, 380, 700, 990].map((x) => (
      <rect key={x} x={x - 2} y={1506} width={24} height={1414} fill="#D9C9A6" stroke={P.carbon} strokeWidth={2} />
    ))}
    {[0, 1, 2].map((k) => (
      <g key={k}>
        <rect x={60} y={1940 + k * 440 - 440 + 420} width={960} height={14} fill="#D9C9A6" stroke={P.carbon} strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 140 + i * 150;
          const y = 1560 + k * 440;
          if (k === 2 && (i === 2 || i === 3)) return null;
          return (
            <g key={i}>
              <rect x={x} y={y} width={90} height={230} fill="#2F3A3A" {...T} strokeWidth={2.5} />
              <path d={`M ${x} ${y} a 45 45 0 0 1 90 0`} fill="#D9C9A6" stroke={P.carbon} strokeWidth={2} />
              <line x1={x + 45} y1={y} x2={x + 45} y2={y + 230} stroke={P.blanco} strokeWidth={3} opacity={0.6} />
              <line x1={x} y1={y + 90} x2={x + 90} y2={y + 90} stroke={P.blanco} strokeWidth={3} opacity={0.6} />
              <rect x={x - 8} y={y + 228} width={106} height={10} fill="#D9C9A6" stroke={P.carbon} strokeWidth={1.5} />
            </g>
          );
        })}
      </g>
    ))}
    {/* portada y rótulo */}
    <rect x={430} y={2560} width={220} height={360} fill="#4A3424" {...T} />
    <path d="M 430 2560 a 110 110 0 0 1 220 0 Z" fill="#D9C9A6" {...T} />
    <line x1={540} y1={2570} x2={540} y2={2920} stroke={P.carbon} strokeWidth={3} />
    <rect x={330} y={2370} width={420} height={110} fill="#F3EFE4" {...T} />
    <text x={540} y={2416} textAnchor="middle" fontFamily={F.serif} fontWeight={700} fontSize={34} fill={P.carbon} letterSpacing={2}>
      ESCUELA DE
    </text>
    <text x={540} y={2458} textAnchor="middle" fontFamily={F.serif} fontWeight={700} fontSize={38} fill={P.carbon} letterSpacing={3}>
      MAGISTERIO
    </text>
    {/* azulejo de la calle */}
    <g transform="translate(120 2600)">
      <rect x={0} y={0} width={200} height={110} rx={6} fill="#F1ECDD" {...T} strokeWidth={3} />
      <rect x={8} y={8} width={184} height={94} rx={4} fill="none" stroke="#2C5D8F" strokeWidth={5} />
      <text x={100} y={44} textAnchor="middle" fontFamily={F.serif} fontWeight={700} fontSize={22} fill="#2C5D8F">
        CALLE
      </text>
      <text x={100} y={80} textAnchor="middle" fontFamily={F.serif} fontWeight={700} fontSize={30} fill="#2C5D8F">
        CARBONEROS
      </text>
    </g>
    {/* acera */}
    <rect x={-300} y={2920} width={1700} height={300} fill="#BDAE8E" stroke={P.carbon} strokeWidth={3} />
  </g>
);

export const BanderaClandestina: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fIzaron = w(0, "izaron");
  const fBandera = w(0, "bandera");
  const fMag = w(0, "Magisterio");
  const fDurante = w(1, "Durante");
  const fLevante = w(1, "levante");
  const fDirector = w(1, "director");
  const fRetirar = w(1, "retirarla");
  const cam = camara(frame, mono(0, fIzaron, fBandera + 14, fMag - 10, fMag + 4, fDurante + 4, fLevante + 6, fDirector, d), [
    { x: 540, y: 1360, z: 1.55 },
    { x: 540, y: 1330, z: 1.5 },
    { x: 540, y: 1220, z: 1.2 },
    { x: 540, y: 1240, z: 1.2 },
    { x: 470, y: 2700, z: 1.1 },
    { x: 470, y: 2680, z: 1.05 },
    { x: 560, y: 1290, z: 0.98 },
    { x: 640, y: 1320, z: 1.04 },
    { x: 580, y: 1300, z: 1.14 },
  ]);
  // la bandera sube por el mástil y, al final, se retira
  const sube = prog(frame, fIzaron + 4, fBandera + 18, suave);
  const baja = prog(frame, fRetirar, fRetirar + 26, suave);
  const yB = 1430 - 360 * sube + 360 * baja;
  const viento = interpolate(frame, [0, fLevante - 6, fLevante + 8], [0.35, 0.5, 1], clamp) * (1 - baja * 0.6);
  const noche = interpolate(frame, [fMag - 8, fMag + 4, fDurante, fLevante], [0.62, 0.32, 0.3, 0], clamp);
  const director = prog(frame, fDirector - 8, fDirector + 8, suave);
  const reloj = prog(frame, fDurante - 2, fDurante + 12, suave) * (1 - prog(frame, fDirector - 4, fDirector + 6));
  const giro = interpolate(frame, [fDurante, fDirector], [0, 720], clamp);
  return (
    <>
      <Lienzo fondo="#22322E" sepia={0.12}>
        <rect width={1080} height={1920} fill="url(#cieloDia)" />
        <rect width={1080} height={1920} fill="url(#cieloNoche)" opacity={noche * 1.4} />
        <g transform={capa(cam, 0.25)}>
          {Array.from({ length: 30 }).map((_, i) => (
            <circle key={i} cx={rnd(`e${i}`) * 1300 - 100} cy={rnd(`f${i}`) * 1400 + 300} r={1.5 + rnd(`g${i}`) * 2} fill="#F3EFE4" opacity={noche * 1.2} />
          ))}
          {/* tejados vecinos al fondo */}
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={-200 + i * 220} y={1380 + (i % 3) * 40} width={200} height={900} fill="#B9AA8A" stroke={P.carbon} strokeWidth={2} />
          ))}
        </g>
        <g transform={capa(cam, 1)}>
          <Escuela />
          {/* mástil */}
          <rect x={534} y={1050} width={10} height={380} fill={P.forja} />
          <circle cx={539} cy={1046} r={9} fill={P.dorado} stroke={P.carbon} strokeWidth={2} />
          <line x1={548} y1={1050} x2={548} y2={1420} stroke="#E8E1CF" strokeWidth={1.5} />
          {/* estudiantes, a escondidas */}
          {[
            { x: 440, s: "e1", pelo: "melena" as const, brazo: 0.2 },
            { x: 600, s: "e2", pelo: "largo" as const, brazo: 1 },
            { x: 690, s: "e3", pelo: "afro" as const, brazo: 0 },
          ].map((e, i) => {
            const a = aspecto(e.s);
            const tira = i === 1 ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 6)) * (frame > fIzaron && frame < fBandera + 18 ? 1 : 0) : e.brazo;
            const huyen = prog(frame, fMag - 10, fMag);
            return (
              <g key={i} opacity={1 - huyen}>
                <Persona x={e.x} y={1430} alto={230} {...a} pelo={e.pelo} brazo={tira} espejo={i === 2} />
              </g>
            );
          })}
          {/* bandera doblada en manos (antes de izarla) */}
          {sube < 0.05 ? (
            <g transform="translate(450 1340)">
              <rect x={-10} y={-10} width={90} height={40} fill={P.verde} stroke={P.carbon} strokeWidth={2} />
              <rect x={-10} y={3} width={90} height={14} fill={P.blanco} />
            </g>
          ) : null}
          {/* el director sale a la azotea */}
          {director > 0 ? (
            <g opacity={director} transform={`translate(${(1 - director) * 80} 0)`}>
              <Persona x={850} y={1430} alto={240} ropa={{ camisa: "#E9E1CC", pantalon: "#2F2C28", chaqueta: "#2E3442" }} pelo="canoso" colorPelo="#A8A398" gafas bigote brazo={0.45 + 0.1 * Math.sin(frame / 4)} espejo />
            </g>
          ) : null}
          {/* levante: líneas de viento */}
          {Array.from({ length: 9 }).map((_, i) => {
            const x = ((frame * 26 + i * 260) % 1700) - 300;
            const y = 900 + i * 70;
            return <path key={i} d={`M ${x} ${y} q 60 -14 120 0 t 120 0`} stroke="#F3EFE4" strokeWidth={3} fill="none" opacity={viento > 0.6 ? 0.45 : 0} strokeLinecap="round" />;
          })}
        </g>
        {noche < 0.05 ? <Haces x={900} y={-200} angulo={26} opacidad={0.18} /> : null}
        <rect width={1080} height={1920} fill="#0E1C2A" opacity={noche * 0.55} style={{ mixBlendMode: "multiply" }} />
      </Lienzo>
      <Capa>
        <g transform={capa(cam, 1)}>
          {sube > 0.02 ? <Bandera x={548} y={yB} ancho={300} alto={200} viento={viento} fase={0} velocidad={1.2 + viento * 0.4} despliegue={Math.max(0.25, Math.min(1, sube * 1.2) * (1 - baja * 0.7))} /> : null}
        </g>
        <Etiqueta texto="OCTUBRE DE 1977" x={540} y={330} tam={60} desde={w(0, "octubre") - 2} hasta={fMag - 10} fondo={P.verdeOscuro} />
        <Titular lineas={["UNA BANDERA", "*IZADA A ESCONDIDAS"]} x={540} y={470} tam={70} desde={w(0, "escondidas") - 4} hasta={fMag - 10} />
        {/* casi dos horas */}
        {reloj > 0 ? (
          <g opacity={reloj} transform={`translate(830 430) scale(${0.8 + reloj * 0.2})`}>
            <circle r={104} fill={P.blanco} stroke={P.carbon} strokeWidth={6} />
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1={0} y1={-90} x2={0} y2={i % 3 === 0 ? -72 : -80} stroke={P.carbon} strokeWidth={i % 3 === 0 ? 6 : 3} transform={`rotate(${i * 30})`} />
            ))}
            <path d={`M 0 0 L 0 -94 A 94 94 0 ${giro % 360 > 180 ? 1 : 0} 1 ${94 * Math.sin((giro % 360) * (Math.PI / 180))} ${-94 * Math.cos((giro % 360) * (Math.PI / 180))} Z`} fill={P.verde} opacity={0.35} />
            <line x1={0} y1={0} x2={0} y2={-80} stroke={P.carbon} strokeWidth={6} strokeLinecap="round" transform={`rotate(${giro})`} />
            <line x1={0} y1={0} x2={0} y2={-52} stroke={P.carbon} strokeWidth={9} strokeLinecap="round" transform={`rotate(${giro / 12})`} />
            <circle r={9} fill={P.verde} stroke={P.carbon} strokeWidth={3} />
            <text x={0} y={160} textAnchor="middle" fontFamily={F.titular} fontSize={46} fill={P.blanco} stroke={P.carbon} strokeWidth={10} paintOrder="stroke">
              CASI 2 HORAS
            </text>
          </g>
        ) : null}
      </Capa>
    </>
  );
};

/* =========================================================
 * 3. EL BRAZALETE DE LA BALONA
 * ======================================================= */

/** Mano de costurera: manga, dorso y dedos con uñas. `pinza` junta índice y pulgar. */
const Mano: React.FC<{ readonly x: number; readonly y: number; readonly giro: number; readonly pinza?: boolean }> = ({ x, y, giro, pinza = false }) => {
  const dedos = pinza ? [{ a: -8, l: 96 }, { a: 22, l: 70 }, { a: 38, l: 62 }] : [{ a: -18, l: 104 }, { a: -4, l: 116 }, { a: 10, l: 110 }, { a: 24, l: 92 }];
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <path d="M -40 120 L -300 260 L -340 150 L -60 30 Z" fill="#C9A27A" {...T} />
      {Array.from({ length: 4 }).map((_, i) => (
        <circle key={i} cx={-130 - i * 50} cy={130 + i * 22} r={9} fill="#E8B04B" opacity={0.7} />
      ))}
      <path d="M -60 30 L -40 120 L -46 130 L -74 34 Z" fill="#F0E6D2" stroke={P.carbon} strokeWidth={2} />
      <path d="M -50 40 C -40 -10 20 -30 70 -24 C 110 -18 120 30 96 64 C 70 100 0 120 -36 110 Z" fill={P.piel} {...T} />
      {dedos.map((d, i) => (
        <g key={i} transform={`translate(${60 + i * 6} ${-4 + i * 22}) rotate(${d.a})`}>
          <rect x={0} y={-15} width={d.l} height={30} rx={15} fill={P.piel} {...T} strokeWidth={2.5} />
          <rect x={d.l - 26} y={-10} width={20} height={18} rx={8} fill="#E9C3A6" stroke={P.pielSombra} strokeWidth={1.5} />
          <line x1={d.l * 0.45} y1={-12} x2={d.l * 0.45} y2={-2} stroke={P.pielSombra} strokeWidth={1.5} />
        </g>
      ))}
      {/* pulgar */}
      <g transform={`translate(30 70) rotate(${pinza ? -22 : 30})`}>
        <rect x={0} y={-16} width={pinza ? 104 : 80} height={32} rx={16} fill={P.piel} {...T} strokeWidth={2.5} />
        <rect x={(pinza ? 104 : 80) - 28} y={-11} width={22} height={19} rx={8} fill="#E9C3A6" stroke={P.pielSombra} strokeWidth={1.5} />
      </g>
      <path d="M -30 60 C 0 90 40 96 80 70" stroke={P.pielSombra} strokeWidth={3} fill="none" opacity={0.5} />
    </g>
  );
};

/** Manos bordando el brazalete (plano detalle, luz de flexo). */
const Costura: React.FC<{ readonly f: number; readonly fin: number }> = ({ f, fin }) => {
  const puntadas = interpolate(f, [0, fin], [0.1, 1], clamp);
  const aguja = (f / 14) * Math.PI * 2;
  const ax = 640 + Math.cos(aguja) * 50 + puntadas * 120;
  const ay = 980 + Math.sin(aguja) * 70;
  return (
    <g>
      <rect width={1080} height={1920} fill="#5C3E28" />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M -20 ${i * 150 + 40} C 300 ${i * 150 + 10} 700 ${i * 150 + 80} 1100 ${i * 150 + 30}`} stroke="#4A301E" strokeWidth={6} fill="none" opacity={0.7} />
      ))}
      <circle cx={540} cy={900} r={700} fill="url(#foco)" />
      {/* tela del brazalete */}
      <g transform="rotate(-6 540 960)">
        <rect x={120} y={850} width={840} height={240} fill={P.verde} {...T} strokeWidth={4} />
        <rect x={120} y={930} width={840} height={80} fill={P.blanco} />
        <rect x={120} y={850} width={840} height={240} fill="url(#tramaFina)" opacity={0.08} />
        <line x1={140} y1={872} x2={140 + 800 * puntadas} y2={872} stroke="#F3EFE4" strokeWidth={4} strokeDasharray="14 10" />
        <line x1={140} y1={1068} x2={140 + 800 * puntadas} y2={1068} stroke="#F3EFE4" strokeWidth={4} strokeDasharray="14 10" />
        <path d={`M ${140 + 800 * puntadas} 1068 Q ${ax - 40} ${ay + 60} ${ax} ${ay}`} stroke="#F3EFE4" strokeWidth={2.5} fill="none" />
      </g>
      {/* mano izquierda: manga y dedos que sujetan la tela */}
      <Mano x={250} y={1020} giro={-20} />
      {/* mano derecha: pinza de índice y pulgar con la aguja */}
      <g transform={`translate(${ax} ${ay})`}>
        <line x1={6} y1={-6} x2={-70} y2={-96} stroke="#D8D4CC" strokeWidth={5} strokeLinecap="round" />
        <circle cx={-70} cy={-96} r={3} fill="none" stroke={P.carbon} strokeWidth={1.5} />
        <Mano x={-40} y={-30} giro={150} pinza />
      </g>
    </g>
  );
};

/** Gradas de un estadio de los setenta. */
const Estadio: React.FC<{ readonly frame: number }> = ({ frame }) => (
  <g>
    <rect width={1080} height={1920} fill="#C9CCC7" />
    <rect x={-300} y={200} width={1700} height={70} fill="#6D6A62" stroke={P.carbon} strokeWidth={3} />
    {Array.from({ length: 9 }).map((_, i) => (
      <line key={i} x1={-260 + i * 210} y1={270} x2={-260 + i * 210} y2={380} stroke={P.carbon} strokeWidth={6} />
    ))}
    {Array.from({ length: 11 }).map((_, f) =>
      Array.from({ length: 46 }).map((__, i) => {
        const x = -280 + i * 37 + (f % 2) * 18;
        const y = 300 + f * 52;
        const tono = ["#3A3633", "#8B847A", "#5C5650", "#B9B0A2", "#2A2724", "#E3DCCD"][Math.floor(rnd(`h${f}-${i}`) * 6)];
        const bota = Math.sin(frame / 5 + i * 0.7 + f) > 0.85 ? -6 : 0;
        return (
          <g key={`${f}-${i}`}>
            <rect x={x - 13} y={y + 6 + bota} width={26} height={30} rx={6} fill={tono} />
            <circle cx={x} cy={y + bota} r={10} fill={rnd(`p${f}-${i}`) > 0.5 ? "#C9A485" : "#A9876C"} />
          </g>
        );
      }),
    )}
    <rect x={-300} y={860} width={1700} height={26} fill="#E9E6DC" stroke={P.carbon} strokeWidth={3} />
    <rect x={-300} y={886} width={1700} height={1100} fill="url(#cesped)" />
    {/* torre de focos */}
    <g transform="translate(920 120)">
      <line x1={0} y1={0} x2={0} y2={300} stroke={P.carbon} strokeWidth={10} />
      <rect x={-70} y={-60} width={140} height={70} fill="#E8E4D6" stroke={P.carbon} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={-50 + i * 33} cy={-25} r={12} fill="#FFF8DE" stroke={P.carbon} strokeWidth={2} />
      ))}
    </g>
  </g>
);

/** El capitán (camiseta blanquinegra a rayas), plano medio. */
const Capitan: React.FC<{ readonly frame: number }> = ({ frame }) => {
  const resp = Math.sin(frame / 18) * 4;
  return (
    <g transform={`translate(0 ${resp})`}>
      <clipPath id="torsoCap">
        <path d="M 250 690 C 300 640 650 640 720 690 L 760 1000 L 720 1340 L 260 1340 L 220 1000 Z" />
      </clipPath>
      {/* brazos */}
      <path d="M 262 700 C 200 760 170 980 190 1260 L 280 1270 C 290 1050 300 860 330 760 Z" fill={P.piel} {...T} strokeWidth={4} />
      <path d="M 262 700 C 220 740 200 820 196 880 L 300 900 C 308 820 320 770 330 740 Z" fill="#F2F0EA" {...T} strokeWidth={4} />
      <path d="M 708 700 C 770 760 800 980 780 1260 L 690 1270 C 680 1050 670 860 640 760 Z" fill={P.piel} {...T} strokeWidth={4} />
      <path d="M 708 700 C 750 740 770 820 774 880 L 670 900 C 662 820 650 770 640 740 Z" fill="#F2F0EA" {...T} strokeWidth={4} />
      {/* torso con rayas */}
      <path d="M 250 690 C 300 640 650 640 720 690 L 760 1000 L 720 1340 L 260 1340 L 220 1000 Z" fill="#F2F0EA" {...T} strokeWidth={4} />
      <g clipPath="url(#torsoCap)">
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={250 + i * 96} y={600} width={46} height={800} fill="#1D1D1B" />
        ))}
        <path d="M 600 640 C 680 800 700 1100 660 1360 L 800 1360 L 800 640 Z" fill={P.carbon} opacity={0.22} />
      </g>
      <path d="M 250 690 C 300 640 650 640 720 690 L 760 1000 L 720 1340 L 260 1340 L 220 1000 Z" fill="none" {...T} strokeWidth={4} />
      {/* cuello de pico con tapeta */}
      <path d="M 410 660 L 485 760 L 560 660 Z" fill={P.piel} {...T} strokeWidth={3} />
      <path d="M 395 655 L 485 770 L 575 655 L 560 650 L 485 745 L 410 650 Z" fill="#1D1D1B" />
      {/* pantalón */}
      <rect x={262} y={1336} width={458} height={260} fill="#1D1D1B" {...T} />
      {/* cuello y cabeza */}
      <rect x={445} y={560} width={80} height={110} fill={P.piel} {...T} strokeWidth={3} />
      <g transform="translate(485 470)">
        <path d="M -105 -20 C -112 -120 -40 -170 20 -160 C 100 -150 125 -80 112 -10 C 118 20 110 60 100 70 L -100 70 C -116 40 -112 10 -105 -20 Z" fill="#2A1D15" {...T} />
        <ellipse cx={0} cy={10} rx={88} ry={108} fill={P.piel} {...T} strokeWidth={4} />
        <path d="M -92 -30 C -80 -120 80 -130 94 -36 C 60 -80 -20 -90 -92 -30 Z" fill="#2A1D15" />
        <path d="M -92 -40 C -110 0 -100 60 -86 70 L -80 0 Z M 92 -40 C 110 0 100 60 86 70 L 80 0 Z" fill="#2A1D15" />
        <path d="M -48 0 q 18 -12 34 0 M 16 0 q 18 -12 34 0" stroke={P.carbon} strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={-31} cy={12} r={6} fill={P.carbon} />
        <circle cx={33} cy={12} r={6} fill={P.carbon} />
        <path d="M 0 20 L -8 52 L 10 54" stroke={P.pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M -38 72 C -20 60 20 60 38 72 C 20 82 -20 82 -38 72 Z" fill="#2A1D15" />
        <path d="M 40 -40 C 70 0 74 60 50 100 C 80 70 90 10 70 -30 Z" fill={P.pielSombra} opacity={0.45} />
      </g>
    </g>
  );
};

/** Brazalete verdiblanco en el brazo izquierdo del capitán. `apagado` lo lleva a gris. */
const Brazalete: React.FC<{ readonly apagado: number }> = ({ apagado }) => {
  const v = mezcla(P.verde, "#7E7E78", apagado);
  const b = mezcla(P.blanco, "#CFCFC8", apagado);
  return (
    <g>
      <path d="M 646 920 C 690 935 740 935 782 918 L 786 1000 C 742 1016 690 1016 650 1000 Z" fill={v} {...T} strokeWidth={4} />
      <path d="M 648 947 C 690 961 740 961 784 945 L 785 973 C 742 988 690 988 649 973 Z" fill={b} />
      <path d="M 646 920 C 690 935 740 935 782 918 L 786 1000 C 742 1016 690 1016 650 1000 Z" fill="none" {...T} strokeWidth={4} />
      <path d="M 740 925 L 760 1006" stroke={P.carbon} strokeWidth={2} opacity={0.3} />
    </g>
  );
};

export const Balona: React.FC<PropsEscena> = ({ d, w }) => {
  const frame = useCurrentFrame();
  const fSal = w(1, "Salvador") - 4;
  const fBraz = w(1, "brazalete");
  const fSegun = w(2, "Según");
  const fProh = w(2, "prohibición");
  const enCampo = frame >= fSal;
  const cam = camara(frame, mono(fSal, fBraz - 30, fBraz + 20, fSegun + 6, fProh, d), [
    { x: 540, y: 980, z: 1.0 },
    { x: 560, y: 960, z: 1.12 },
    { x: 700, y: 960, z: 1.9 },
    { x: 690, y: 960, z: 1.82 },
    { x: 620, y: 980, z: 1.35 },
    { x: 620, y: 990, z: 1.3 },
  ]);
  const apagado = prog(frame, fProh - 4, fProh + 20);
  const sello = prog(frame, fProh - 2, fProh + 6, suave);
  const camCost = { x: 540, y: 960, z: 1 + frame / 600 };
  return (
    <>
      {!enCampo ? (
        <Lienzo fondo="#5C3E28" sepia={0.15}>
          <g transform={capa(camCost, 1)}>
            <Costura f={frame} fin={fSal} />
          </g>
          <Motas n={14} opacidad={0.5} />
        </Lienzo>
      ) : (
        <>
          <Lienzo color={0} sepia={0.18} fondo="#999">
            <g transform={capa(cam, 0.35)}>
              <Estadio frame={frame} />
            </g>
            <g transform={capa(cam, 1)}>
              <Capitan frame={frame} />
            </g>
            <Haces x={-100} y={-300} angulo={-20} opacidad={0.12} />
          </Lienzo>
          <Capa>
            <g transform={capa(cam, 1)}>
              <g transform={`translate(0 ${Math.sin(frame / 18) * 4})`}>
                <Brazalete apagado={apagado} />
                <ellipse cx={716} cy={962} rx={140} ry={90} fill={P.verde} opacity={0.18 * (1 - apagado)} filter="url(#brillo)" />
              </g>
            </g>
          </Capa>
        </>
      )}
      <Capa>
        <Titular lineas={["LA REIVINDICACIÓN", "*LLEGÓ AL FÚTBOL"]} x={540} y={420} tam={70} desde={w(0, "fútbol") - 10} hasta={fSal - 2} />
        <Etiqueta texto="SALVADOR MOTA · CAPITÁN DE LA BALONA" x={540} y={1240} tam={40} desde={w(1, "Mota")} hasta={fBraz - 4} fondo={P.carbon} />
        <Etiqueta texto="DOS PARTIDOS" x={540} y={1330} tam={44} desde={w(1, "dos")} hasta={fSegun} fondo={P.verde} />
        <Titular lineas={["UN BRAZALETE", "*QUE HIZO HISTORIA"]} x={540} y={1150} tam={74} desde={fBraz + 4} hasta={fProh - 8} />
        {sello > 0 ? (
          <g transform={`translate(540 1180) rotate(-9) scale(${1.6 - sello * 0.6})`} opacity={sello}>
            <rect x={-300} y={-80} width={600} height={140} fill="none" stroke={P.carbon} strokeWidth={10} />
            <text x={0} y={38} textAnchor="middle" fontFamily={F.titular} fontSize={110} fill={P.carbon} letterSpacing={4}>
              PROHIBIDO
            </text>
          </g>
        ) : null}
      </Capa>
    </>
  );
};
