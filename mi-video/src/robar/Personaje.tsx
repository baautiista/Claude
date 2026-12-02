/**
 * El linense: protagonista recurrente (caricatura editorial, siempre el mismo diseño).
 * Unos cincuenta años, pelo rizado con canas, bigote, nariz generosa, polo azul InfoLinense,
 * pantalón crema y zapatillas terracota. Lleva la gran bolsa vacía.
 * Coordenadas locales: pies en (0, 0); mide ~600 unidades.
 */
import { useCurrentFrame } from "remotion";
import { P } from "./estilo";

export type Expresion = "duda" | "triste" | "sonrisa" | "sorpresa" | "serio" | "ilusion";

export type Pose = {
  /** Ángulos en grados (0 = brazo colgando). Positivo = hacia fuera/arriba. */
  readonly hombroI?: number;
  readonly codoI?: number;
  readonly hombroD?: number;
  readonly codoD?: number;
  readonly cabeza?: number;
  /** Fase del paso en radianes (undefined = de pie). */
  readonly paso?: number;
  /** Mirada: -1 izquierda, 1 derecha. */
  readonly mirada?: number;
};

const rad = (g: number) => (g * Math.PI) / 180;
/** Punto final de un segmento de longitud L girado `a` grados desde la vertical hacia abajo. */
const fin = (x: number, y: number, a: number, L: number) => [x - L * Math.sin(rad(a)), y + L * Math.cos(rad(a))] as const;

const TINTA = { stroke: P.tinta, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const Brazo: React.FC<{ readonly x: number; readonly y: number; readonly a: number; readonly b: number; readonly lado: 1 | -1 }> = ({ x, y, a, b, lado }) => {
  const [cx, cy] = fin(x, y, a, 112);
  const [hx, hy] = fin(cx, cy, a + b, 104);
  return (
    <g>
      {/* antebrazo con pliegue del codo */}
      <g transform={`translate(${cx} ${cy}) rotate(${a + b})`}>
        <path d="M -16 -4 C -17 30 -15 70 -12 98 L 12 98 C 15 70 17 30 16 -4 Z" fill={P.piel} {...TINTA} />
        <path d="M 5 2 C 12 30 13 70 11 96 L 4 96 C 6 60 6 30 5 2 Z" fill="url(#trama)" opacity={0.28} />
      </g>
      {/* mano con dedos */}
      <g transform={`translate(${hx} ${hy}) rotate(${a + b})`}>
        <path d="M -15 -4 C -19 10 -16 26 -8 32 C -2 36 8 36 13 30 C 19 20 18 6 15 -4 Z" fill={P.piel} {...TINTA} />
        <path d="M -6 30 L -6 20 M 1 33 L 1 21 M 8 31 L 8 20" stroke={P.pielSombra} strokeWidth={2} />
        <path d={`M ${lado * 12} 0 C ${lado * 24} 4 ${lado * 25} 14 ${lado * 15} 18`} fill={P.piel} {...TINTA} strokeWidth={3} />
      </g>
      {/* brazo con manga del polo */}
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M -18 30 C -19 60 -17 90 -15 114 L 15 114 C 17 90 19 60 18 30 Z" fill={P.piel} {...TINTA} />
        <path d="M -27 -10 C -28 -28 28 -28 27 -10 L 24 60 C 10 66 -10 66 -24 60 Z" fill={P.azul} {...TINTA} />
        <path d="M -24 56 C -10 62 10 62 24 56" stroke={P.blanco} strokeWidth={4} fill="none" />
        <path d="M 6 -16 C 20 -16 26 -8 26 -8 L 22 58 L 8 60 Z" fill="url(#tramaAzul)" opacity={0.55} />
        <path d="M -10 10 C -6 24 -8 36 -12 44" stroke={P.profundo} strokeWidth={2.5} fill="none" opacity={0.6} />
      </g>
    </g>
  );
};

/** Bolsa de tela enorme (la del «botín» que nunca llega). Origen en la boca. */
export const Bolsa: React.FC<{ readonly abierta?: number; readonly escala?: number; readonly giro?: number }> = ({ abierta = 0, escala = 1, giro = 0 }) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 14) * 2;
  const ab = abierta;
  const boca = 40 + ab * 95;
  return (
    <g transform={`rotate(${giro + vaiven}) scale(${escala})`}>
      <ellipse cx={10} cy={336} rx={150} ry={16} fill={P.tinta} opacity={0.18} />
      {/* cuerpo del saco con pliegues */}
      <path
        d={`M ${-boca / 2} 30 C ${-boca / 2 - 60} 80 -150 150 -140 250 C -132 320 -60 340 0 338 C 70 340 140 318 146 248 C 154 150 ${boca / 2 + 60} 80 ${boca / 2} 30 Z`}
        fill={P.crema}
        stroke={P.tinta}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M -120 160 C -100 200 -96 260 -110 310" stroke={P.cremaOscuro} strokeWidth={6} fill="none" />
      <path d="M -40 90 C -50 150 -30 230 -46 320" stroke={P.cremaOscuro} strokeWidth={5} fill="none" />
      <path d="M 50 100 C 64 170 46 250 60 326" stroke={P.cremaOscuro} strokeWidth={5} fill="none" />
      {/* rayas de tela de mercado */}
      <path d="M -138 200 C -60 214 60 214 142 200 L 144 226 C 60 240 -60 240 -140 226 Z" fill={P.terracota} opacity={0.9} />
      <path d="M -132 272 C -60 284 60 284 136 272 L 132 290 C 60 302 -60 302 -128 290 Z" fill={P.azul} opacity={0.85} />
      <path d="M 70 70 C 130 120 150 180 146 248 C 140 318 80 336 30 338 C 90 300 110 200 70 70 Z" fill="url(#trama)" opacity={0.35} />
      {/* parche cosido */}
      <g transform="translate(-70 120) rotate(-8)">
        <rect x={-26} y={-20} width={52} height={40} fill={P.amarillo} stroke={P.tinta} strokeWidth={3} />
        <path d="M -22 -16 L -16 -16 M -8 -16 L -2 -16 M 6 -16 L 12 -16 M -22 16 L -16 16 M -8 16 L -2 16 M 6 16 L 12 16" stroke={P.tinta} strokeWidth={2} />
      </g>
      {ab < 0.05 ? (
        <g>
          <path d="M -26 30 C -10 10 10 10 26 30" fill="none" stroke={P.tinta} strokeWidth={5} />
          <path d="M -30 24 C -10 34 10 34 30 24" fill="none" stroke={P.terracota} strokeWidth={6} />
          <path d="M 18 30 C 30 50 26 70 34 84" fill="none" stroke={P.terracota} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <ellipse cx={0} cy={30} rx={boca / 2} ry={10 + ab * 22} fill={P.crema} stroke={P.tinta} strokeWidth={5} />
          <ellipse cx={0} cy={34} rx={boca / 2 - 10} ry={4 + ab * 16} fill="#1E1A14" />
          <ellipse cx={0} cy={34} rx={boca / 2 - 10} ry={4 + ab * 16} fill="url(#tramaFina)" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

const Boca: React.FC<{ readonly e: Expresion }> = ({ e }) => {
  switch (e) {
    case "sonrisa":
      return (
        <g>
          <path d="M -26 -6 C -14 18 14 18 26 -6 Z" fill="#7B2E22" {...TINTA} />
          <path d="M -20 -4 L 20 -4 L 16 3 L -16 3 Z" fill={P.blanco} />
        </g>
      );
    case "ilusion":
      return <path d="M -20 -2 C -10 10 10 10 20 -2" fill="none" {...TINTA} strokeWidth={4.5} />;
    case "triste":
      return <path d="M -18 6 C -8 -4 8 -4 18 6" fill="none" {...TINTA} strokeWidth={4.5} />;
    case "sorpresa":
      return <ellipse cx={0} cy={2} rx={9} ry={12} fill="#5A2219" {...TINTA} />;
    case "duda":
      return <path d="M -18 2 C -10 -4 -4 6 4 0 C 10 -4 14 2 18 -2" fill="none" {...TINTA} strokeWidth={4.5} />;
    default:
      return <path d="M -16 1 L 16 1" fill="none" {...TINTA} strokeWidth={4.5} />;
  }
};

const Cabeza: React.FC<{ readonly e: Expresion; readonly giro: number; readonly mirada: number }> = ({ e, giro, mirada }) => {
  const frame = useCurrentFrame();
  const parpadeo = frame % 97 < 4 ? 0.15 : 1;
  const ceja = { duda: [-14, 8], triste: [16, -16], sonrisa: [-6, 6], sorpresa: [-12, 12], serio: [8, -8], ilusion: [-8, 8] }[e];
  const alzaCejas = e === "sorpresa" ? -10 : e === "triste" ? 2 : 0;
  const mx = mirada * 4;
  return (
    <g transform={`rotate(${giro} 0 -505)`}>
      <path d="M -18 -520 L 18 -520 L 20 -470 L -20 -470 Z" fill={P.pielSombra} {...TINTA} />
      <ellipse cx={-62} cy={-566} rx={13} ry={20} fill={P.piel} {...TINTA} />
      <ellipse cx={62} cy={-566} rx={13} ry={20} fill={P.piel} {...TINTA} />
      <path d="M -58 -600 C -62 -650 -30 -672 0 -672 C 34 -672 62 -650 60 -598 C 58 -548 46 -512 0 -506 C -46 -512 -56 -548 -58 -600 Z" fill={P.piel} {...TINTA} />
      <path d="M 20 -660 C 52 -640 60 -600 52 -560 C 46 -530 30 -514 8 -508 C 40 -540 44 -610 20 -660 Z" fill="url(#trama)" opacity={0.3} />
      {/* mejillas y arrugas de expresión */}
      <ellipse cx={-36} cy={-560} rx={12} ry={7} fill={P.terracota} opacity={0.35} />
      <ellipse cx={36} cy={-560} rx={12} ry={7} fill={P.terracota} opacity={0.35} />
      <path d="M -46 -596 C -50 -590 -50 -584 -46 -580 M 46 -596 C 50 -590 50 -584 46 -580" stroke={P.pielSombra} strokeWidth={2} fill="none" />
      <g fill={P.tinta}>
        {[
          [-50, -640, 18],
          [-30, -664, 20],
          [-4, -674, 21],
          [24, -668, 20],
          [48, -648, 18],
          [-60, -614, 13],
          [60, -616, 13],
          [-16, -660, 16],
          [12, -662, 16],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <circle cx={-60} cy={-604} r={9} fill={P.cremaOscuro} />
      <circle cx={60} cy={-606} r={9} fill={P.cremaOscuro} />
      <rect x={-44} y={-616 + alzaCejas} width={30} height={9} rx={4} fill={P.tinta} transform={`rotate(${ceja[0]} -29 ${-612 + alzaCejas})`} />
      <rect x={14} y={-616 + alzaCejas} width={30} height={9} rx={4} fill={P.tinta} transform={`rotate(${ceja[1]} 29 ${-612 + alzaCejas})`} />
      <g transform={`translate(0 -592) scale(1 ${parpadeo}) translate(0 592)`}>
        <ellipse cx={-27 + mx} cy={-592} rx={6} ry={e === "sorpresa" ? 9 : 7} fill={P.tinta} />
        <ellipse cx={27 + mx} cy={-592} rx={6} ry={e === "sorpresa" ? 9 : 7} fill={P.tinta} />
        <circle cx={-25 + mx} cy={-595} r={1.8} fill={P.blanco} />
        <circle cx={29 + mx} cy={-595} r={1.8} fill={P.blanco} />
      </g>
      <path d="M -4 -594 C -10 -572 -26 -556 -18 -544 C -10 -534 14 -536 18 -548 C 22 -560 6 -574 4 -594" fill={P.piel} {...TINTA} />
      <path d="M 4 -580 C 14 -566 20 -556 16 -548 C 10 -544 6 -546 2 -548 Z" fill="url(#trama)" opacity={0.35} />
      <path d="M -36 -530 C -26 -546 -8 -544 0 -538 C 8 -544 26 -546 36 -530 C 22 -528 10 -532 0 -528 C -10 -532 -22 -528 -36 -530 Z" fill={P.tinta} />
      <g transform="translate(0 -516)">
        <Boca e={e} />
      </g>
    </g>
  );
};

/** El protagonista. */
export const Linense: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly escala?: number;
  readonly expresion?: Expresion;
  readonly pose?: Pose;
  readonly bolsa?: "mano" | "abierta" | "ninguna";
  readonly apertura?: number;
  readonly espejo?: boolean;
  readonly sombra?: boolean;
}> = ({ x, y, escala = 1, expresion = "duda", pose = {}, bolsa = "mano", apertura = 0, espejo = false, sombra = true }) => {
  const frame = useCurrentFrame();
  const andando = pose.paso !== undefined;
  const fase = pose.paso ?? 0;
  const pierna = andando ? Math.sin(fase) * 20 : 0;
  const bote = andando ? Math.abs(Math.cos(fase)) * -8 : Math.sin(frame / 22) * 2;
  let hombroI = pose.hombroI ?? (andando ? -Math.sin(fase) * 18 : 6);
  let codoI = pose.codoI ?? -8;
  let hombroD = pose.hombroD ?? (andando ? Math.sin(fase) * 18 : -10);
  let codoD = pose.codoD ?? 6;
  if (bolsa === "abierta") {
    hombroI = pose.hombroI ?? 10;
    codoI = pose.codoI ?? -45;
    hombroD = pose.hombroD ?? 10;
    codoD = pose.codoD ?? -45;
  }
  const [cxD, cyD] = fin(76, -446, -hombroD, 112);
  const [hxD, hyD] = fin(cxD, cyD, -hombroD - codoD, 104);
  return (
    <g transform={`translate(${x} ${y}) scale(${(espejo ? -1 : 1) * escala} ${escala})`}>
      {sombra ? <ellipse cx={0} cy={4} rx={110} ry={14} fill={P.tinta} opacity={0.22} /> : null}
      <g transform={`translate(0 ${bote})`} filter="url(#tintaFina)">
        {[
          { hx: -28, a: pierna },
          { hx: 28, a: -pierna },
        ].map((l, i) => (
          <g key={i} transform={`translate(${l.hx} -246) rotate(${l.a})`}>
            <path d="M -28 0 C -27 80 -24 160 -20 226 L 22 226 C 24 160 27 80 28 0 Z" fill={P.crema} {...TINTA} />
            <path d="M 8 4 L 28 0 C 27 80 24 160 22 224 L 10 224 Z" fill="url(#trama)" opacity={0.22} />
            <path d="M -14 110 C -6 118 4 118 12 112 M -12 190 C -4 196 6 196 14 190" stroke={P.cremaOscuro} strokeWidth={3} fill="none" />
            <path d={`M -24 222 C -30 238 ${i ? 46 : -46} 246 ${i ? 52 : -52} 236 C ${i ? 54 : -54} 226 24 220 20 218 Z`} fill={P.terracota} {...TINTA} />
            <path d={`M -26 240 L ${i ? 50 : -50} 240`} stroke={P.blanco} strokeWidth={5} />
          </g>
        ))}
        <Brazo x={-76} y={-446} a={hombroI} b={codoI} lado={-1} />
        {/* torso: polo azul con pliegues */}
        <path d="M -74 -462 Q 0 -482 74 -462 L 84 -330 Q 92 -268 64 -238 L -64 -238 Q -90 -268 -82 -330 Z" fill={P.azul} {...TINTA} />
        <path d="M 30 -470 Q 60 -466 74 -462 L 84 -330 Q 92 -268 64 -238 L 40 -238 Q 70 -300 30 -470 Z" fill="url(#tramaAzul)" opacity={0.5} />
        <path d="M -50 -300 C -30 -290 -10 -292 10 -300 M -60 -270 C -30 -262 20 -262 50 -272 M 30 -420 C 40 -390 42 -360 38 -330" stroke={P.profundo} strokeWidth={3} fill="none" opacity={0.55} />
        <path d="M -30 -472 L 0 -440 L 30 -472 L 18 -478 L 0 -456 L -18 -478 Z" fill={P.blanco} {...TINTA} strokeWidth={3} />
        <circle cx={0} cy={-426} r={3.5} fill={P.blanco} />
        <circle cx={0} cy={-406} r={3.5} fill={P.blanco} />
        <path d="M -66 -250 L 66 -250 L 64 -236 L -64 -236 Z" fill={P.tinta} />
        <rect x={-10} y={-252} width={20} height={18} fill={P.amarillo} stroke={P.tinta} strokeWidth={3} />
        <Cabeza e={expresion} giro={pose.cabeza ?? 0} mirada={pose.mirada ?? 0} />
        {bolsa === "mano" ? (
          <g transform={`translate(${hxD} ${hyD + 14})`}>
            <Bolsa abierta={apertura} escala={0.75} />
          </g>
        ) : null}
        {bolsa === "abierta" ? (
          <g transform="translate(0 -262)">
            <Bolsa abierta={apertura} escala={0.85} />
          </g>
        ) : null}
        <Brazo x={76} y={-446} a={-hombroD} b={-codoD} lado={1} />
      </g>
    </g>
  );
};

/** Figura secundaria (vecinos, trabajadores, visitantes). */
export const Vecino: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly escala?: number;
  readonly ropa?: string;
  readonly pantalon?: string;
  readonly pelo?: string;
  readonly piel?: string;
  readonly fase?: number;
  readonly andando?: boolean;
  readonly mochila?: string;
  readonly falda?: boolean;
  readonly espejo?: boolean;
  readonly alto?: number;
  readonly brazoArriba?: boolean;
  readonly sonrie?: boolean;
  readonly canas?: boolean;
  readonly maleta?: boolean;
  /** De espaldas (sin cara). */
  readonly espalda?: boolean;
}> = ({ x, y, escala = 1, ropa = P.terracota, pantalon = P.profundo, pelo = P.tinta, piel = P.piel, fase = 0, andando = false, mochila, falda = false, espejo = false, alto = 1, brazoArriba = false, sonrie = false, canas = false, maleta = false, espalda = false }) => {
  const pa = andando ? Math.sin(fase) * 22 : 0;
  const bote = andando ? -Math.abs(Math.cos(fase)) * 5 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${(espejo ? -1 : 1) * escala} ${escala * alto})`}>
      <ellipse cx={0} cy={3} rx={46} ry={7} fill={P.tinta} opacity={0.2} />
      <g transform={`translate(0 ${bote})`}>
        {maleta ? (
          <g>
            <rect x={44} y={-80} width={56} height={78} rx={6} fill={P.tinta} stroke={P.tinta} strokeWidth={3} />
            <rect x={50} y={-74} width={44} height={66} rx={4} fill="#2C3440" />
            <path d="M 72 -80 L 72 -110 L 40 -110" stroke={P.tinta} strokeWidth={4} fill="none" />
            <circle cx={54} cy={2} r={5} fill={P.tinta} />
            <circle cx={90} cy={2} r={5} fill={P.tinta} />
          </g>
        ) : null}
        {falda ? (
          <>
            {[-12, 12].map((dx, i) => (
              <path key={i} d={`M ${dx - 6} -95 L ${dx + 6} -95 L ${dx + 5 + (i ? -pa : pa) * 0.5} -6 L ${dx - 5 + (i ? -pa : pa) * 0.5} -6 Z`} fill={piel} stroke={P.tinta} strokeWidth={3} />
            ))}
            <path d="M -30 -170 L 30 -170 L 42 -80 L -42 -80 Z" fill={pantalon} stroke={P.tinta} strokeWidth={3.5} />
          </>
        ) : (
          [-13, 13].map((dx, i) => (
            <g key={i} transform={`translate(${dx} -100) rotate(${i ? -pa : pa})`}>
              <path d="M -13 0 L 13 0 L 11 96 L -11 96 Z" fill={pantalon} stroke={P.tinta} strokeWidth={3.5} />
              <path d={`M -12 92 L 14 92 L ${i ? 26 : -26} 100 L -12 100 Z`} fill={P.tinta} />
            </g>
          ))
        )}
        {mochila ? <rect x={-48} y={-190} width={30} height={64} rx={8} fill={mochila} stroke={P.tinta} strokeWidth={3.5} /> : null}
        <path d="M -34 -196 Q 0 -206 34 -196 L 38 -100 L -38 -100 Z" fill={ropa} stroke={P.tinta} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 14 -200 Q 30 -198 34 -196 L 38 -100 L 22 -100 Z" fill="url(#trama)" opacity={0.25} />
        <path d={brazoArriba ? "M 30 -190 L 64 -250 L 56 -258 L 22 -196 Z" : `M 30 -192 L ${40 - pa * 0.6} -112 L ${30 - pa * 0.6} -110 L 22 -188 Z`} fill={ropa} stroke={P.tinta} strokeWidth={3} />
        <path d={`M -30 -192 L ${-40 + pa * 0.6} -112 L ${-30 + pa * 0.6} -110 L -22 -188 Z`} fill={ropa} stroke={P.tinta} strokeWidth={3} />
        <rect x={-8} y={-214} width={16} height={18} fill={piel} />
        <ellipse cx={0} cy={-236} rx={23} ry={27} fill={piel} stroke={P.tinta} strokeWidth={3.5} />
        <path d="M -24 -238 C -26 -268 26 -270 24 -240 C 16 -252 -12 -256 -24 -238 Z" fill={canas ? P.cremaOscuro : pelo} stroke={P.tinta} strokeWidth={3} />
        {espalda ? <ellipse cx={0} cy={-240} rx={24} ry={25} fill={canas ? P.cremaOscuro : pelo} /> : null}
        {espalda ? null : <circle cx={-8} cy={-236} r={2.6} fill={P.tinta} />}
        {espalda ? null : <circle cx={8} cy={-236} r={2.6} fill={P.tinta} />}
        {espalda ? null : <path d={sonrie ? "M -9 -222 C -4 -214 4 -214 9 -222" : "M -6 -220 L 6 -220"} fill="none" stroke={P.tinta} strokeWidth={2.6} strokeLinecap="round" />}
      </g>
    </g>
  );
};
