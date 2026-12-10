/**
 * Escenas 1–2: dos realidades (Congreso → cocina → frontera) y el ruido político (plató).
 */
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { Multitud } from "../andalucia/Gente";
import { Bocadillo, Casa, Cifra11000, Cocina, Farola, Hemiciclo, Hoja, MarcoTele, Penon, Plato, VerjaGrande } from "./decorados";
import { camara, capa, clamp, Etiqueta, golpe, Lienzo, P, PalabraBloque, prog, Rotulo, suave } from "./estilo";
import { Politico, Trabajador, TrabajadorBusto } from "./personajes";

export type PropsEscena = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

/* =========================================================
 * 1. DOS REALIDADES
 * ======================================================= */

/** La pelea en el Congreso (se ve a pantalla completa y, después, dentro del televisor). */
const Pelea: React.FC<{ readonly f: number }> = ({ f }) => {
  const bI = 0.5 + 0.5 * Math.sin(f / 5);
  const bD = 0.5 + 0.5 * Math.sin(f / 5 + 2.2);
  return (
    <g>
      <Hemiciclo frame={f} />
      <Politico x={250} y={1900} escala={1.05} boca={Math.abs(Math.sin(f / 3))} brazo={bI} traje="#25324F" corbata={P.granate} pelo="canoso" mirada={1} />
      <Politico x={830} y={1900} escala={1.05} espejo boca={Math.abs(Math.sin(f / 3 + 1.4))} brazo={bD} traje="#30384A" corbata="#2C4FA0" mirada={1} />
      {Array.from({ length: 14 }).map((_, i) => {
        const nace = (i * 9) % 60;
        const t = ((f - nace) % 54) / 54;
        if (f < nace) return null;
        const izq = i % 2 === 0;
        const x = izq ? 300 + t * 520 : 780 - t * 520;
        const y = 900 - Math.sin(t * Math.PI) * (260 + (i % 3) * 80) + (i % 4) * 30;
        return <Hoja key={i} x={x} y={y} giro={t * 720 * (izq ? 1 : -1)} escala={0.9 + (i % 3) * 0.2} />;
      })}
      <g opacity={prog(f, 10, 16)}>
        <Bocadillo x={330} y={520} escala={0.9 + 0.08 * Math.sin(f / 3)} signo="!" />
      </g>
      <g opacity={prog(f, 26, 32)}>
        <Bocadillo x={760} y={420} escala={0.9 + 0.08 * Math.sin(f / 3 + 1)} espejo signo="?!" />
      </g>
    </g>
  );
};

export const DosRealidades: React.FC<PropsEscena> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fAqui = w(0, "aquí");
  const fCampo = w(0, "Campo");
  const fManana = w(0, "mañana");
  const fSale = w(1, "Once") - 8;
  const fOnce = w(1, "Once");
  // A → B: el Congreso se encoge dentro del televisor
  const q = prog(f, fAqui - 18, fAqui + 10, golpe);
  const camCocina = camara(f, [fAqui - 18, fAqui + 10, fSale], [
    { x: 270, y: 850, z: 2.4 },
    { x: 540, y: 1000, z: 1.0 },
    { x: 600, y: 1020, z: 1.08 },
  ]);
  // pantalla de la tele en el mundo de la cocina
  const TV = { x: 110, y: 700, w: 330, h: 230 };
  const aPant = (x: number, y: number) => ({ x: 540 + (x - camCocina.x) * camCocina.z, y: 960 + (y - camCocina.y) * camCocina.z });
  const a = aPant(TV.x, TV.y);
  const b = aPant(TV.x + TV.w, TV.y + TV.h);
  const rect = { x: interpolate(q, [0, 1], [0, a.x]), y: interpolate(q, [0, 1], [0, a.y]), w: interpolate(q, [0, 1], [1080, b.x - a.x]), h: interpolate(q, [0, 1], [1920, b.y - a.y]) };
  const s = Math.max(rect.w / 1080, rect.h / 1920);
  const camPelea = camara(f, [0, 6, 34, fAqui], [
    { x: 540, y: 820, z: 1.9 },
    { x: 540, y: 860, z: 1.7 },
    { x: 540, y: 960, z: 1.0 },
    { x: 540, y: 990, z: 1.06 },
  ]);
  const temblor = interpolate(f, [0, 4, 18], [1, 1, 0], clamp) * 14;
  // C: el trabajador se levanta y se pone la chaqueta
  const levanta = prog(f, fManana - 6, fManana + 14);
  const chaqueta = prog(f, fManana + 4, fManana + 22, suave);
  // D: la calle y la frontera
  const enCalle = f >= fSale;
  const fc = f - fSale;
  const camCalle = camara(fc, [0, 40, d - fSale], [
    { x: 380, y: 1150, z: 1.25 },
    { x: 700, y: 1060, z: 1.0 },
    { x: 760, y: 980, z: 0.92 },
  ]);
  const xT = 260 + fc * 9;
  if (enCalle) {
    return (
      <>
        <Lienzo fondo="#2A2F55">
          <rect width={1080} height={1920} fill="url(#cieloAlbaV)" />
          <g transform={capa(camCalle, 0.2)}>
            <circle cx={900} cy={1100} r={260} fill="#FFC982" opacity={0.25} filter="url(#desenfoqueFuerte)" />
          </g>
          <g transform={capa(camCalle, 0.4)} opacity={0.85}>
            <Penon x={560} y={560} ancho={900} tono="alba" />
          </g>
          <g transform={capa(camCalle, 0.7)}>
            <rect x={-400} y={1180} width={2400} height={500} fill="#BBA78A" />
            <VerjaGrande x0={420} x1={1700} y={1300} alto={170} paso={30} barrote={7} color="#2A2D36" />
            <Multitud semilla="cola1" filas={4} yFondo={1300} yFrente={1430} altoFondo={70} altoFrente={120} porFila={16} x0={300} x1={1600} banderas={0} andando />
          </g>
          <g transform={capa(camCalle, 1)}>
            {[-260, 0, 240, 520].map((x, i) => (
              <Casa key={i} x={x - 300} y={1560} ancho={250} plantas={2 + (i % 2)} semilla={`cl${i}`} luces={0.8} />
            ))}
            <Farola x={-40} y={1580} alto={360} luz={1} />
            <rect x={-600} y={1560} width={2600} height={600} fill={P.asfalto} />
            <rect x={-600} y={1560} width={2600} height={40} fill="#9C8F7A" />
            <Trabajador x={xT} y={1640} alto={260} andando paso={f / 3.4} />
            {Array.from({ length: 6 }).map((_, i) => (
              <Trabajador key={i} x={xT - 260 - i * 130 + Math.sin(i) * 30} y={1650 + (i % 2) * 20} alto={220} andando paso={f / 3.4 + i} mochila={false} />
            ))}
          </g>
          <rect width={1080} height={1920} fill="#FFB05A" opacity={0.08} style={{ mixBlendMode: "overlay" }} />
        </Lienzo>
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <Cifra11000 x={540} y={430} celda={42} p={prog(f, fOnce - 4, fOnce + 40, suave)} />
            <Etiqueta texto="TRABAJADORES ESPAÑOLES CRUZAN A GIBRALTAR" x={540} y={820} tam={34} desde={fOnce + 30} fondo={P.marino} />
          </svg>
        </AbsoluteFill>
      </>
    );
  }
  return (
    <>
      {q > 0 ? (
        <Lienzo fondo="#3B2A1C">
          <g transform={capa(camCocina, 1)}>
            <Cocina hora={6.2 + f / 3000} />
            <MarcoTele x={TV.x} y={TV.y} w={TV.w} h={TV.h} />
            <TrabajadorBusto x={720} y={1480 - levanta * 120} escala={1.0} mirada={f > fCampo && f < fManana ? -1 : 0} chaqueta={chaqueta} taza={1 - levanta} />
            <rect x={-40} y={1470} width={1160} height={60} fill="#8A5A34" stroke={P.carbon} strokeWidth={5} />
            <rect x={-40} y={1530} width={1160} height={420} fill="#6E4527" />
          </g>
        </Lienzo>
      ) : null}
      <AbsoluteFill style={{ clipPath: `inset(${rect.y}px ${1080 - rect.x - rect.w}px ${1920 - rect.y - rect.h}px ${rect.x}px)` }}>
        <AbsoluteFill style={{ transform: `translate(${rect.x + (rect.w - 1080 * s) / 2}px, ${rect.y + (rect.h - 1920 * s) / 2}px) scale(${s})`, transformOrigin: "0 0" }}>
          <Lienzo fondo="#1C2440" filtro={q > 0.6 ? "saturate(0.7) contrast(1.15)" : undefined}>
            <g transform={`translate(${(random(`t${f}`) - 0.5) * temblor} ${(random(`u${f}`) - 0.5) * temblor}) ${capa(camPelea, 1)}`}>
              <Pelea f={f} />
            </g>
            {q > 0.3 ? <rect width={1080} height={1920} fill="url(#rayado)" opacity={0.25} /> : null}
          </Lienzo>
        </AbsoluteFill>
      </AbsoluteFill>
      {f < fAqui ? (
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <Etiqueta texto="MADRID · CONGRESO" x={540} y={290} tam={40} desde={w(0, "Madrid") - 4} fondo={P.marino} />
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* interferencia al cambiar de plano */}
      {f > fAqui - 4 && f < fAqui + 4 ? <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.25) 0 3px, rgba(0,0,0,0.2) 3px 7px)", mixBlendMode: "overlay" }} /> : null}
    </>
  );
};

/* =========================================================
 * 2. EL RUIDO POLÍTICO
 * ======================================================= */

const TERTULIANOS = [
  { x: 170, traje: "#2B3550", corbata: P.granate, pelo: "canoso" as const },
  { x: 420, traje: "#3A3F4F", corbata: "#2C4FA0", pelo: "negro" as const },
  { x: 670, traje: "#24304A", corbata: "#5B6680", pelo: "calvo" as const },
  { x: 920, traje: "#343B52", corbata: P.granate, pelo: "negro" as const },
];

export const RuidoPolitico: React.FC<PropsEscena> = ({ d, w }) => {
  const f0 = useCurrentFrame();
  const fPero = w(2, "Pero");
  const congelado = f0 >= fPero;
  const f = congelado ? fPero : f0;
  const fz = f0 - fPero;
  const cam = camara(f, [0, d], [
    { x: 540, y: 1040, z: 1.08 },
    { x: 540, y: 990, z: 1.0 },
  ]);
  const xT = 60 + f * 2.2;
  const yT = 1820;
  const zoomT = congelado ? camara(fz, [0, 26, 200], [
    { x: 540, y: 990, z: 1.0 },
    { x: xT + 30, y: yT - 160, z: 2.6 },
    { x: xT + 30, y: yT - 170, z: 2.7 },
  ]) : cam;
  const filtro = congelado ? `saturate(${interpolate(fz, [0, 8], [1, 0.05], clamp)}) brightness(${interpolate(fz, [0, 10], [1, 0.7], clamp)})` : undefined;
  const palabras = [
    { t: "SOBERANÍA", f: w(0, "soberanía"), x: 520, y: 1260, tam: 150, giro: -7, cara: P.azul },
    { t: "BANDERAS", f: w(0, "banderas"), x: 600, y: 1470, tam: 160, giro: 6, cara: P.rojo },
    { t: "CESIONES", f: w(0, "cede"), x: 420, y: 1060, tam: 140, giro: 9, cara: P.frioOscuro },
    { t: "CESIONES", f: w(0, "menos"), x: 760, y: 880, tam: 110, giro: -12, cara: P.acero },
    { t: "CULPA", f: w(1, "culpas"), x: 540, y: 700, tam: 250, giro: -4, cara: P.rojo },
    { t: "CULPA", f: w(1, "platós"), x: 260, y: 520, tam: 150, giro: 12, cara: P.granate },
    { t: "CULPA", f: w(1, "Congreso"), x: 820, y: 400, tam: 170, giro: -10, cara: P.rojo },
    { t: "REPROCHES", f: w(1, "Congreso") + 12, x: 470, y: 1650, tam: 120, giro: 4, cara: P.frioOscuro },
  ];
  return (
    <>
      <Lienzo fondo="#141B33" filtro={filtro}>
        <g transform={capa(zoomT, 1)}>
          <Plato frame={f} />
          {TERTULIANOS.map((t, i) => (
            <Politico key={i} x={t.x} y={1470} escala={0.42} espejo={i % 2 === 1} boca={Math.abs(Math.sin(f / 3 + i * 1.3))} brazo={0.5 + 0.5 * Math.sin(f / 7 + i)} traje={t.traje} corbata={t.corbata} pelo={t.pelo} mirada={i % 2 ? -1 : 1} />
          ))}
          <path d="M -100 1500 Q 540 1300 1180 1500 L 1180 1580 Q 540 1380 -100 1580 Z" fill="#2B3B66" stroke={P.carbon} strokeWidth={4} />
          {TERTULIANOS.map((t, i) => (
            <g key={i}>
              <line x1={t.x} y1={1440} x2={t.x + (i % 2 ? -40 : 40)} y2={1380} stroke={P.carbon} strokeWidth={6} />
              <ellipse cx={t.x + (i % 2 ? -44 : 44)} cy={1372} rx={12} ry={16} fill={P.carbon} />
            </g>
          ))}
          <g transform="translate(0 1580)">
            <rect x={0} y={0} width={1080} height={70} fill={P.rojo} />
            <text x={30} y={50} fontFamily={F_COND} fontWeight={800} fontSize={44} fill={P.blanco} letterSpacing={2}>
              DEBATE · GIBRALTAR
            </text>
            <rect x={0} y={70} width={1080} height={50} fill={P.blanco} />
            <text x={1080 - ((f * 6) % 2200)} y={106} fontFamily={F_COND} fontWeight={700} fontSize={34} fill={P.carbon}>
              SOBERANÍA · CESIONES · BANDERAS · CULPAS · REPROCHES · SOBERANÍA · CESIONES · BANDERAS · CULPAS
            </text>
          </g>
          {palabras.map((p, i) => (
            <PalabraBloque key={i} texto={p.t} x={p.x} y={p.y} tam={p.tam} desde={p.f} giro={p.giro} cara={p.cara} congelado={congelado ? fPero : null} caida={1100} />
          ))}
        </g>
      </Lienzo>
      {/* el trabajador, que nadie mira (no pierde el color al congelarse) */}
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <g transform={capa(zoomT, 1)}>
            <Trabajador x={xT} y={yT} alto={150} andando={!congelado} paso={f / 3} />
            {congelado ? <circle cx={xT} cy={yT - 70} r={interpolate(fz, [0, 20], [400, 120], clamp)} fill="none" stroke={P.amarillo} strokeWidth={6} opacity={interpolate(fz, [0, 20], [0, 0.9], clamp)} /> : null}
          </g>
          {congelado ? <Rotulo lineas={["¿Y SI EL PROBLEMA", "*FUERA OTRO?"]} y={420} tam={92} desde={w(2, "pregunta") - 12} /> : null}
        </svg>
      </AbsoluteFill>
    </>
  );
};

const F_COND = "Barlow Condensed";
