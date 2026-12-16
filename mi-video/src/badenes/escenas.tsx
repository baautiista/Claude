/**
 * Las doce escenas de «Los badenes de La Línea». Cada escena recibe su duración `d` y `w(frase, palabra)`.
 */
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Penon } from "../robar/Decorado";
import { MARCA } from "../marca/marca";
import { Aviso, C, Caja, Coche, Documento, Excavadora, F, Figura, golpe, iso, lerp, p, poli, Renglones, salto, Seccion, Senal30, suave, Tic, Velocimetro, clamp } from "./piezas";

export type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

/* ---------- Comunes ---------- */

const Lienzo: React.FC<{ readonly children: React.ReactNode; readonly fondo?: string }> = ({ children, fondo = C.marino }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: fondo }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="rejilla" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="2" />
          </pattern>
          <radialGradient id="foco" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor={C.azul} stopOpacity="0.55" />
            <stop offset="1" stopColor={C.azul} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#foco)" />
        <rect width={1080} height={1920} fill="url(#rejilla)" transform={`translate(0 ${(f * 0.4) % 60})`} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/** Titular grande en Poppins; `*texto*` en lima. Entra palabra a palabra. */
const Titular: React.FC<{ readonly texto: string; readonly desde: number; readonly y: number; readonly tam?: number; readonly hasta?: number; readonly color?: string; readonly acento?: string }> = ({ texto, desde, y, tam = 78, hasta = Infinity, color = C.blanco, acento = C.lima }) => {
  const f = useCurrentFrame();
  const sal = hasta === Infinity ? 0 : p(f, hasta - 8, hasta);
  let resaltar = false;
  const palabras = texto.split(" ").map((t) => {
    const ini = t.startsWith("*");
    const fin = t.endsWith("*");
    if (ini) resaltar = true;
    const r = { t: t.replace(/\*/g, ""), r: resaltar };
    if (fin) resaltar = false;
    return r;
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 80, paddingRight: 80, opacity: 1 - sal }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: tam, lineHeight: 1.08, textAlign: "center", letterSpacing: -1.5, color }}>
        {palabras.map((q, i) => {
          const e = p(f, desde + i * 2.5, desde + i * 2.5 + 10, salto);
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: Math.min(1, e * 1.5), transform: `translateY(${(1 - e) * 40}px)`, color: q.r ? acento : color }}>
              {q.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Cuerpo: React.FC<{ readonly texto: string; readonly desde: number; readonly y: number; readonly tam?: number; readonly hasta?: number }> = ({ texto, desde, y, tam = 40, hasta = Infinity }) => {
  const f = useCurrentFrame();
  const e = p(f, desde, desde + 12) * (hasta === Infinity ? 1 : 1 - p(f, hasta - 8, hasta));
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, paddingLeft: 90, paddingRight: 90, opacity: e }}>
      <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: tam, lineHeight: 1.3, color: "#DCE5FF", textAlign: "center", transform: `translateY(${(1 - e) * 20}px)` }}>{texto}</div>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 1. INTRODUCCIÓN: la avenida en isométrico y el error de medida
 * ======================================================= */

export const Intro: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fErr = w(0, "error");
  const fPero = w(1, "Pero");
  const O = { x: 560, y: 820 };
  const P = (x: number, y: number, z = 0) => iso(x, y, z, O);
  const zoom = interpolate(f, [0, fErr, fPero, d], [1.25, 1.05, 0.95, 0.9], { ...clamp, easing: suave });
  const xCoche = interpolate(f, [0, fErr - 10, fErr + 30, d], [-500, -40, -40, 700], clamp);
  const mide = p(f, fErr - 30, fErr);
  const aviso = p(f, fErr, fErr + 10, salto);
  const banda = (y0: number, y1: number, x0: number, x1: number, col: string) => <path d={poli([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])} fill={col} />;
  return (
    <Lienzo>
      <g transform={`translate(540 960) scale(${zoom}) translate(-540 -960)`}>
        {banda(-420, -260, -700, 700, "#3B4E8C")}
        {banda(-260, -220, -700, 700, "#9AB2EE")}
        {/* bordillo azul y blanco, como en La Línea */}
        {Array.from({ length: 28 }).map((_, i) => (
          <path key={i} d={poli([P(-700 + i * 50, -222), P(-650 + i * 50, -222), P(-650 + i * 50, -212), P(-700 + i * 50, -212)])} fill={i % 2 ? C.blanco : C.azul} />
        ))}
        {banda(-212, 212, -700, 700, C.asfalto)}
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={poli([P(-680 + i * 150, -6), P(-600 + i * 150, -6), P(-600 + i * 150, 6), P(-680 + i * 150, 6)])} fill={C.blanco} opacity={0.7} />
        ))}
        {banda(212, 252, -700, 700, "#9AB2EE")}
        {banda(252, 420, -700, 700, "#3B4E8C")}
        {/* el badén */}
        <path d={poli([P(60, -212), P(160, -212), P(160, 212), P(60, 212)])} fill="#4A5C8F" />
        <path d={poli([P(85, -212, 22), P(135, -212, 22), P(135, 212, 22), P(85, 212, 22)])} fill="#6E81B8" />
        <path d={poli([P(60, 212), P(85, 212, 22), P(135, 212, 22), P(160, 212)])} fill="#33416B" />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={poli([P(92, -200 + i * 72, 22), P(128, -200 + i * 72, 22), P(128, -164 + i * 72, 22), P(92, -164 + i * 72, 22)])} fill={C.blanco} />
        ))}
        {/* maquinaria y conos */}
        <Caja x={300} y={-390} w={120} h={80} d={90} color={C.amarillo} o={O} />
        <Caja x={330} y={-420} w={60} h={60} d={50} z={80} color="#FFD76A" o={O} />
        {[-180, -100, -20].map((y, i) => {
          const [cx, cy] = P(240, y);
          return <path key={i} d={`M ${cx} ${cy - 40} L ${cx + 14} ${cy} L ${cx - 14} ${cy} Z`} fill="#FF7A1A" stroke={C.blanco} strokeWidth={3} />;
        })}
        {/* coche que se acerca */}
        <Caja x={xCoche} y={60} w={180} h={55} d={100} color={C.blanco} o={O} />
        <Caja x={xCoche + 40} y={68} w={90} h={40} d={84} z={55} color="#D6E0FF" o={O} />
        {/* líneas de medición sobre el badén */}
        {mide > 0 ? (
          <g opacity={mide}>
            <path d={`M ${P(40, 240)[0]} ${P(40, 240)[1] - 80} L ${P(110, 240, 22)[0]} ${P(110, 240, 22)[1] - 80} L ${P(180, 240)[0]} ${P(180, 240)[1] - 80}`} stroke={C.lima} strokeWidth={5} fill="none" strokeDasharray={`${mide * 400} 400`} />
            {[40, 110, 180].map((x) => (
              <line key={x} x1={P(x, 240)[0]} y1={P(x, 240)[1] - 60} x2={P(x, 240)[0]} y2={P(x, 240)[1] - 100} stroke={C.lima} strokeWidth={4} />
            ))}
            <path d={`M ${P(110, 240, 22)[0]} ${P(110, 240, 22)[1] - 80} L ${P(110, 240, 22)[0] + 4} ${P(110, 240, 22)[1] - 120}`} stroke={C.rosa} strokeWidth={5} strokeDasharray="8 6" opacity={aviso} />
          </g>
        ) : null}
        <Aviso x={P(110, 240, 22)[0] + 70} y={P(110, 240, 22)[1] - 190} r={56} p={aviso} />
        {aviso > 0 ? (
          <g opacity={aviso}>
            <rect x={P(110, 240)[0] + 140} y={P(110, 240)[1] - 260} width={300} height={70} rx={10} fill={C.rosa} />
            <text x={P(110, 240)[0] + 290} y={P(110, 240)[1] - 214} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={32} fill={C.blanco}>
              ERROR DE CÁLCULO
            </text>
          </g>
        ) : null}
      </g>
      <Seccion texto="OBRAS PÚBLICAS" desde={2} />
      <g>
        <rect x={80} y={1270} width={420} height={56} fill={C.blanco} opacity={p(f, 10, 20)} />
        <text x={100} y={1308} fontFamily={F.rotulo} fontWeight={800} fontSize={30} fill={C.marino} letterSpacing={2} opacity={p(f, 14, 22)}>
          AVENIDA CARTAGENA
        </text>
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="¿Quién *paga* cuando una obra pública está *mal ejecutada?*" desde={fPero - 6} y={310} tam={74} />
      </foreignObject>
    </Lienzo>
  );
};

/* =========================================================
 * 2. EL CONTRATO
 * ======================================================= */

export const Contrato: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fCifra = w(0, "empresa");
  const doc = p(f, 0, 18, golpe);
  const adj = p(f, fCifra - 6, fCifra + 10, salto);
  const fProy = w(0, "proyecto");
  const conjunto = p(f, fCifra + 30, fCifra + 50);
  const foto = p(f, w(1, "obligaciones.") - 30, w(1, "obligaciones.") - 10);
  return (
    <Lienzo>
      <Seccion texto="EL CONTRATO" />
      <g transform={`translate(${lerp(1300, 540, doc)} 830) rotate(${lerp(12, -2, doc)})`}>
        <Documento x={0} y={0} w={640} h={620} titulo="CONTRATO DE OBRA">
          <text x={-280} y={-180} fontFamily={F.texto} fontWeight={700} fontSize={30} fill={C.marino}>
            Proyecto de calmado del tráfico
          </text>
          <text x={-280} y={-135} fontFamily={F.texto} fontWeight={600} fontSize={26} fill={C.grisOscuro}>
            Expediente 12/26
          </text>
          <Renglones x={-280} y={-90} w={560} n={3} />
          <rect x={-290} y={10} width={580} height={130} rx={12} fill="#EEF3FF" />
          <text x={-270} y={48} fontFamily={F.texto} fontWeight={700} fontSize={22} fill={C.grisOscuro} letterSpacing={2}>
            ADJUDICATARIA
          </text>
          <text x={-270} y={112} fontFamily={F.display} fontWeight={800} fontSize={60} fill={C.azul} opacity={adj} transform={`translate(${(1 - adj) * -30} 0)`}>
            Empresa privada
          </text>
          <Renglones x={-280} y={180} w={560} n={3} />
        </Documento>
      </g>
      {/* el conjunto del proyecto: varias actuaciones, una de ellas en la avenida Cartagena */}
      <g opacity={conjunto} transform={`translate(0 ${(1 - conjunto) * 40})`}>
        <path d="M 120 1220 L 960 1220" stroke={C.lima} strokeWidth={6} />
        <path d="M 120 1220 L 120 1250 M 960 1220 L 960 1250" stroke={C.lima} strokeWidth={6} />
        <text x={540} y={1200} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={30} fill={C.lima} letterSpacing={2}>
          UN PROYECTO, VARIAS ACTUACIONES
        </text>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 180 + i * 180;
          const cart = i === 2;
          return (
            <g key={i} transform={`translate(${x} 1330)`} opacity={p(f, fCifra + 34 + i * 4, fCifra + 44 + i * 4)}>
              <rect x={-70} y={-40} width={140} height={60} rx={10} fill={cart ? C.blanco : "#3B4E8C"} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={-56 + k * 30} y={-28} width={16} height={36} fill={cart ? C.marino : C.blanco} opacity={0.8} />
              ))}
              <text x={0} y={60} textAnchor="middle" fontFamily={F.texto} fontWeight={700} fontSize={20} fill={cart ? C.lima : "#B9C7EE"}>
                {cart ? "Av. Cartagena" : "Otro tramo"}
              </text>
            </g>
          );
        })}
      </g>
      <g opacity={1 - foto}>
        <Excavadora x={880} y={1650} escala={0.7} brazo={0.5 + 0.5 * Math.sin(f / 10)} />
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="Proyecto de *calmado del tráfico*" desde={fProy - 4} y={300} tam={64} />
        {foto > 0 ? (
          <div style={{ position: "absolute", left: 90, top: 1180, width: 900, height: 600, borderRadius: 20, overflow: "hidden", opacity: foto, transform: `scale(${0.9 + 0.1 * foto})`, boxShadow: "0 20px 50px rgba(0,0,0,0.45)", border: "8px solid #fff" }}>
            <Img src={staticFile("badenes/fotos/obra.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + (f - w(1, "obligaciones.")) / 600})` }} />
          </div>
        ) : null}
      </foreignObject>
      {d < 0 ? null : null}
    </Lienzo>
  );
};

/* =========================================================
 * 3. CLÁUSULA 37
 * ======================================================= */

const RESALTES = ["responde", "defectos", "garantía."];

/** Subrayado de marcador que se dibuja de izquierda a derecha. */
const Marca: React.FC<{ readonly children: React.ReactNode; readonly p: number }> = ({ children, p: e }) => (
  <span style={{ fontWeight: 800, backgroundImage: `linear-gradient(${C.lima}, ${C.lima})`, backgroundRepeat: "no-repeat", backgroundSize: `${e * 100}% 70%`, backgroundPosition: "0 80%", padding: "0 2px" }}>{children}</span>
);

export const Clausula37: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const zoom = p(f, 6, 30, golpe);
  const marcas = RESALTES.map((r) => p(f, w(0, r) - 2, w(0, r) + 12));
  const sello = p(f, w(0, "garantía.") + 8, w(0, "garantía.") + 20, salto);
  return (
    <Lienzo>
      <Seccion texto="LA RESPONSABILIDAD" />
      <g transform={`translate(540 860) scale(${lerp(0.8, 1.15, zoom)}) translate(-540 -860)`}>
        <Documento x={540} y={860} w={720} h={640} titulo="PLIEGO · CLÁUSULA 37">
          <text x={-310} y={-200} fontFamily={F.texto} fontWeight={800} fontSize={26} fill={C.grisOscuro} letterSpacing={3}>
            EN RESUMEN
          </text>
          <foreignObject x={-320} y={-180} width={640} height={370}>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 34, lineHeight: 1.55, color: C.marino }}>
              La empresa adjudicataria <Marca p={marcas[0]}>responde</Marca> de los <Marca p={marcas[1]}>defectos constructivos</Marca> durante la ejecución de la obra y hasta que finalice el <Marca p={marcas[2]}>periodo de garantía</Marca>.
            </div>
          </foreignObject>
          <Renglones x={-310} y={200} w={620} n={3} />
        </Documento>
      </g>
      <Tic x={860} y={1170} r={80} p={sello} />
      {/* operario y carretera en obras */}
      <g transform="translate(0 0)">
        <rect x={-20} y={1560} width={1120} height={360} fill={C.asfalto} />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={i * 150 - ((f * 2) % 150)} y={1620} width={80} height={12} fill={C.blanco} opacity={0.6} />
        ))}
        <rect x={420} y={1560} width={300} height={36} fill="#4A5C8F" />
        <Figura x={300} y={1600} alto={230} color="#FF7A1A" casco paso={f / 4} />
        <line x1={330} y1={1460} x2={420} y2={1590} stroke={C.gris} strokeWidth={10} />
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="*Cláusula 37*" desde={0} y={290} tam={80} />
        <Cuerpo texto="La empresa responde por los defectos constructivos." desde={8} y={400} />
      </foreignObject>
    </Lienzo>
  );
};

/* =========================================================
 * 4. ¿QUIÉN ASUME EL COSTE?
 * ======================================================= */

export const Coste: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fRiesgo = w(0, "riesgo");
  const fAyto = w(1, "Ayuntamiento");
  const fImput = w(1, "imputables");
  const fNoPaga = w(1, "pagará");
  const noPaga = p(f, fNoPaga - 4, fNoPaga + 8, salto);
  const fAdj = w(2, "adjudicataria");
  const viaje = p(f, fImput - 4, fImput + 30, suave);
  const escudo = p(f, fAyto - 4, fAyto + 12, salto);
  const div = p(f, 0, 16, golpe);
  return (
    <Lienzo>
      <Seccion texto="EL COSTE" />
      {/* pantalla dividida */}
      <rect x={0} y={560} width={540 * div} height={1000} fill="#0E2A7A" />
      <rect x={1080 - 540 * div} y={560} width={540 * div} height={1000} fill="#2A3A68" />
      <line x1={540} y1={560} x2={540} y2={1560} stroke={C.blanco} strokeWidth={4} opacity={div} />
      <text x={270} y={630} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={34} fill={C.blanco} letterSpacing={2}>
        AYUNTAMIENTO
      </text>
      <text x={810} y={630} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={34} fill={C.blanco} letterSpacing={2}>
        EMPRESA
      </text>
      {/* Ayuntamiento y arcas */}
      <g transform="translate(270 1000)">
        <path d="M -170 -120 L 0 -210 L 170 -120 Z" fill={C.blanco} />
        <rect x={-160} y={-120} width={320} height={22} fill={C.blanco} />
        {[-120, -60, 0, 60, 120].map((x) => (
          <rect key={x} x={x - 14} y={-96} width={28} height={180} fill={C.blanco} />
        ))}
        <rect x={-180} y={84} width={360} height={30} fill={C.blanco} />
        <g transform="translate(0 280)">
          <rect x={-120} y={-70} width={240} height={140} rx={18} fill={C.lima} />
          <text x={0} y={18} textAnchor="middle" fontFamily={F.display} fontWeight={800} fontSize={58} fill={C.marino}>
            €
          </text>
          <text x={0} y={120} textAnchor="middle" fontFamily={F.texto} fontWeight={700} fontSize={28} fill={C.blanco}>
            Dinero público
          </text>
        </g>
        <g transform={`translate(0 270) scale(${escudo})`} opacity={escudo}>
          <path d="M 0 -170 L 150 -120 L 150 0 C 150 90 80 150 0 180 C -80 150 -150 90 -150 0 L -150 -120 Z" fill="none" stroke={C.lima} strokeWidth={14} />
        </g>
      </g>
      {/* empresa y maquinaria */}
      <g transform="translate(810 1000)">
        <rect x={-150} y={-160} width={300} height={240} fill="#6E81B8" />
        <rect x={-150} y={-190} width={300} height={34} fill={C.amarillo} />
        <text x={0} y={-165} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={22} fill={C.marino} letterSpacing={2}>
          CONTRATISTA
        </text>
        {[0, 1].map((k) => [-100, 0, 100].map((x) => <rect key={`${k}${x}`} x={x - 30} y={-130 + k * 90} width={60} height={50} fill={C.marino} opacity={0.7} />))}
        <Excavadora x={0} y={330} escala={0.6} brazo={0.5 + 0.5 * Math.sin(f / 9)} />
      </g>
      {/* la factura del defecto viaja hacia la constructora */}
      <g transform={`translate(${lerp(270, 810, viaje)} ${lerp(1150, 900, viaje) - Math.sin(viaje * Math.PI) * 160}) rotate(${lerp(-8, 6, viaje)})`} opacity={p(f, fRiesgo, fRiesgo + 10)}>
        <rect x={-130} y={-90} width={260} height={180} rx={10} fill={C.blanco} stroke={C.rosa} strokeWidth={6} />
        <text x={0} y={-44} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={30} fill={C.rosa}>
          FACTURA
        </text>
        <text x={0} y={-4} textAnchor="middle" fontFamily={F.texto} fontWeight={700} fontSize={22} fill={C.marino}>
          Corregir un defecto
        </text>
        <text x={0} y={26} textAnchor="middle" fontFamily={F.texto} fontWeight={700} fontSize={22} fill={C.marino}>
          imputable a la empresa
        </text>
        <rect x={-100} y={48} width={200} height={14} rx={7} fill="#D7DEEE" />
      </g>
      <Tic x={810} y={760} r={50} p={p(f, fAdj, fAdj + 12, salto)} />
      {/* sello: el Ayuntamiento no paga los errores de la empresa */}
      <g transform={`translate(270 735) rotate(-6) scale(${lerp(1.6, 0.92, noPaga)})`} opacity={noPaga}>
        <rect x={-235} y={-58} width={470} height={116} rx={10} fill={C.marino} stroke={C.lima} strokeWidth={8} />
        <text x={0} y={-8} textAnchor="middle" fontFamily={F.display} fontWeight={800} fontSize={38} fill={C.lima}>
          NO PAGA
        </text>
        <text x={0} y={32} textAnchor="middle" fontFamily={F.texto} fontWeight={700} fontSize={22} fill={C.blanco}>
          los errores de la empresa
        </text>
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="Si el error es de la empresa, *la empresa paga.*" desde={4} y={280} tam={56} />
        <Cuerpo texto="Cláusulas 37 y 39" desde={fRiesgo} y={480} tam={34} />
      </foreignObject>
      {d < 0 ? null : null}
    </Lienzo>
  );
};

/* =========================================================
 * 5. DIRECCIÓN FACULTATIVA
 * ======================================================= */

export const Control: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const fInsp = w(0, "inspecciona");
  const fComp = w(0, "comprueba");
  const libro = p(f, fComp - 6, fComp + 16, salto);
  const nivel = interpolate(f, [fInsp, fInsp + 40], [-12, 6], clamp);
  return (
    <Lienzo>
      <Seccion texto="EL CONTROL" />
      {/* badén en perfil con la medición de la pendiente */}
      <g transform="translate(0 1080)">
        <rect x={-20} y={120} width={1120} height={300} fill={C.asfalto} />
        <path d="M 260 120 L 400 40 L 680 40 L 820 120 Z" fill="#4A5C8F" stroke={C.blanco} strokeWidth={4} />
        <path d="M 260 120 L 400 40" stroke={C.lima} strokeWidth={8} strokeDasharray={`${p(f, fInsp - 10, fInsp + 10) * 170} 170`} />
        <g opacity={p(f, fInsp, fInsp + 10)}>
          <rect x={160} y={-70} width={220} height={70} rx={10} fill={C.lima} />
          <text x={270} y={-24} textAnchor="middle" fontFamily={F.display} fontWeight={800} fontSize={36} fill={C.marino}>
            PENDIENTE
          </text>
        </g>
        {/* nivel / inclinómetro */}
        <g transform={`translate(540 20) rotate(${nivel * 0.2})`}>
          <rect x={-150} y={-24} width={300} height={48} rx={10} fill={C.amarillo} stroke={C.tinta} strokeWidth={4} />
          <rect x={-40} y={-14} width={80} height={28} rx={14} fill="#B8F0C0" />
          <circle cx={nivel * 2} cy={0} r={11} fill={C.blanco} stroke={C.tinta} strokeWidth={2} />
        </g>
      </g>
      <Figura x={180} y={1300} alto={330} color="#FF7A1A" casco />
      {/* plano en sus manos */}
      <g transform="translate(250 1010) rotate(-6)">
        <rect x={-30} y={-80} width={220} height={150} fill="#DCE8FF" stroke={C.blanco} strokeWidth={4} />
        <path d="M -10 30 L 50 -40 L 120 -40 L 170 30" stroke={C.azul} strokeWidth={5} fill="none" />
        <line x1={-10} y1={50} x2={170} y2={50} stroke={C.azul} strokeWidth={3} strokeDasharray="8 6" />
      </g>
      {/* Libro de Órdenes */}
      <g transform={`translate(800 760) scale(${libro})`} opacity={libro}>
        <rect x={-200} y={-140} width={400} height={280} rx={12} fill={C.blanco} />
        <line x1={0} y1={-140} x2={0} y2={140} stroke="#C9D3EA" strokeWidth={4} />
        <text x={-180} y={-96} fontFamily={F.rotulo} fontWeight={800} fontSize={24} fill={C.azul}>
          LIBRO DE
        </text>
        <text x={-180} y={-66} fontFamily={F.rotulo} fontWeight={800} fontSize={24} fill={C.azul}>
          ÓRDENES
        </text>
        <Renglones x={-180} y={-30} w={160} n={5} paso={30} />
        <Renglones x={20} y={-110} w={160} n={7} paso={30} />
        <path d={`M 20 ${110} l ${p(f, fComp + 10, fComp + 30) * 150} -8`} stroke={C.azul} strokeWidth={5} />
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="Dirección *facultativa*" desde={2} y={290} tam={80} />
        <Cuerpo texto="Inspección · Vigilancia · Supervisión" desde={fInsp - 6} y={400} tam={42} />
      </foreignObject>
    </Lienzo>
  );
};

/* =========================================================
 * 6. LA RECEPCIÓN DE LAS OBRAS
 * ======================================================= */

const FASES = ["Construcción", "Inspección", "Corrección", "Recepción"];

export const Recepcion: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fCump = w(0, "comprobarla.");
  const fDef = w(1, "deficiencias");
  const fCorr = w(1, "corregirse.");
  const fCtrl = w(2, "corregir.");
  const fases = [6, fCump, fDef, fCtrl - 10];
  const paso = interpolate(f, [6, fCump, fDef, fCorr, fCtrl - 10], [0, 1, 1.6, 2.2, 3], clamp);
  const x = 150 + paso * 260;
  const aviso = p(f, fDef, fDef + 10, salto) * (1 - p(f, fCorr, fCorr + 10));
  const tic = p(f, fCtrl - 10, fCtrl + 4, salto);
  return (
    <Lienzo>
      <Seccion texto="LA RECEPCIÓN" />
      <line x1={150} y1={1000} x2={930} y2={1000} stroke="#3B4E8C" strokeWidth={14} strokeLinecap="round" />
      <line x1={150} y1={1000} x2={x} y2={1000} stroke={C.lima} strokeWidth={14} strokeLinecap="round" />
      {FASES.map((t, i) => {
        const on = f >= fases[i];
        return (
          <g key={t} transform={`translate(${150 + i * 260} 1000)`}>
            <circle r={34} fill={on ? C.lima : C.marino} stroke={on ? C.lima : "#3B4E8C"} strokeWidth={8} />
            <text y={12} textAnchor="middle" fontFamily={F.display} fontWeight={800} fontSize={32} fill={on ? C.marino : "#8FA3D9"}>
              {i + 1}
            </text>
            <text y={i % 2 ? -70 : 90} textAnchor="middle" fontFamily={F.rotulo} fontWeight={800} fontSize={30} fill={on ? C.blanco : "#8FA3D9"}>
              {t}
            </text>
          </g>
        );
      })}
      {/* el elemento (un badén) recorre las fases */}
      <g transform={`translate(${x} 1250)`}>
        <path d="M -120 60 L -60 0 L 60 0 L 120 60 Z" fill={aviso > 0.2 ? C.rosa : "#6E81B8"} stroke={C.blanco} strokeWidth={4} transform={`skewX(${aviso * 12})`} />
        {Array.from({ length: 3 }).map((_, i) => (
          <rect key={i} x={-45 + i * 34} y={6} width={20} height={14} fill={C.blanco} />
        ))}
        <Aviso x={0} y={-90} r={46} p={aviso} />
        <Tic x={0} y={-90} r={50} p={tic} />
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <Titular texto="Antes de *aceptar* una obra, se comprueba" desde={2} y={290} tam={64} />
        {f >= w(2, "supervisión,") - 6 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: p(f, w(2, "supervisión,") - 6, w(2, "supervisión,") + 6) }}>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 40, color: C.marino, background: C.lima, padding: "12px 26px", letterSpacing: 1, transform: `scale(${0.85 + 0.15 * p(f, w(2, "supervisión,") - 6, w(2, "supervisión,") + 8, salto)})` }}>
              GRACIAS A LA SUPERVISIÓN, SE CORRIGE
            </div>
          </div>
        ) : null}
      </foreignObject>
      {d < 0 ? null : null}
    </Lienzo>
  );
};

/* =========================================================
 * 7. PERO…
 * ======================================================= */

export const Pero: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fPreg = w(1);
  const pero = p(f, 0, 10, salto) * (1 - p(f, w(0, "pregunta:") - 6, w(0, "pregunta:") + 4));
  const calle = p(f, w(0, "pregunta:") - 6, w(0, "pregunta:") + 14);
  return (
    <AbsoluteFill style={{ backgroundColor: "#020A22" }}>
      <AbsoluteFill style={{ opacity: calle }}>
        <CalleLinense f={f} velocidad={9} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: pero }}>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 260, color: C.blanco, letterSpacing: -6, transform: `scale(${0.8 + 0.2 * pero})` }}>PERO…</div>
      </AbsoluteFill>
      <Titular texto="¿Por qué se instalan *tantos badenes* en La Línea?" desde={fPreg - 4} y={300} tam={72} />
      {d < 0 ? null : null}
    </AbsoluteFill>
  );
};

/* ---------- Calle de La Línea (bordillos azules y blancos, palmeras, Peñón) ---------- */

const Palmera: React.FC<{ readonly x: number; readonly y: number; readonly alto?: number }> = ({ x, y, alto = 380 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M -10 0 C -14 ${-alto * 0.5} 6 ${-alto * 0.8} 0 ${-alto}`} stroke="#6B5A49" strokeWidth={20} fill="none" />
    {[-150, -110, -60, -20, 30, 80, 130].map((a, i) => (
      <path key={i} d={`M 0 ${-alto} q ${Math.cos((a * Math.PI) / 180) * 90} ${-40 + Math.abs(a) * 0.3} ${Math.cos((a * Math.PI) / 180) * 170} ${40 + Math.abs(a) * 0.4}`} stroke="#3E8A5E" strokeWidth={16} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

export const CalleLinense: React.FC<{ readonly f: number; readonly velocidad?: number; readonly freno?: number; readonly paso?: boolean; readonly peatones?: number }> = ({ f, velocidad = 6, freno = 0, paso = false, peatones = 0 }) => {
  const xCoche = paso ? interpolate(freno, [0, 1], [-200 + f * velocidad, 300], clamp) : ((f * velocidad) % 1700) - 300;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="cieloLinea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C4FB8" />
          <stop offset="1" stopColor="#9DB6F2" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cieloLinea)" />
      <g opacity={0.75}>
        <Penon x={160} y={620} ancho={760} tono="dia" />
      </g>
      {/* bloques de viviendas como los de la zona de Poniente */}
      {[
        { x: -40, w: 260, h: 560, c: "#E9DFC6" },
        { x: 230, w: 200, h: 420, c: "#F2EBDD" },
        { x: 690, w: 240, h: 600, c: "#E6D6B6" },
        { x: 940, w: 200, h: 460, c: "#F2EBDD" },
      ].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={1300 - b.h} width={b.w} height={b.h} fill={b.c} />
          {Array.from({ length: Math.floor(b.h / 70) }).map((_, k) =>
            Array.from({ length: Math.floor(b.w / 60) }).map((__, j) => <rect key={`${k}${j}`} x={b.x + 18 + j * 60} y={1300 - b.h + 24 + k * 70} width={30} height={36} fill="#7E8FB8" />),
          )}
        </g>
      ))}
      <Palmera x={470} y={1330} alto={420} />
      <Palmera x={620} y={1320} alto={360} />
      {/* acera, bordillo azul y blanco y calzada */}
      <rect x={-20} y={1300} width={1120} height={60} fill="#CFC6B4" />
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={-20 + i * 50} y={1356} width={50} height={16} fill={i % 2 ? C.blanco : C.azul} />
      ))}
      <rect x={-20} y={1372} width={1120} height={300} fill="#4A4C55" />
      {paso
        ? Array.from({ length: 6 }).map((_, i) => <rect key={i} x={600 + i * 0} y={1390 + i * 46} width={260} height={26} fill={C.blanco} opacity={0.9} />)
        : Array.from({ length: 8 }).map((_, i) => <rect key={i} x={((i * 180 - f * velocidad * 0.5) % 1440 + 1440) % 1440 - 180} y={1514} width={100} height={12} fill={C.blanco} opacity={0.7} />)}
      {paso ? <path d="M 560 1372 L 600 1386 L 860 1386 L 900 1372 Z" fill="#6E81B8" opacity={0.8} /> : null}
      <Coche x={xCoche} y={1600} escala={0.95} color={C.blanco} giro={f * velocidad * 2} frena={freno} />
      {peatones > 0
        ? [
            { x: 690, a: 230, c: C.amarillo },
            { x: 760, a: 150, c: C.rosa },
            { x: 830, a: 240, c: C.lima },
          ].map((q, i) => <Figura key={i} x={q.x} y={1440 + i * 70 + (1 - peatones) * 0} alto={q.a} color={q.c} andando paso={f / 4 + i} />)
        : null}
      <rect x={-20} y={1672} width={1120} height={260} fill="#CFC6B4" />
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={-20 + i * 50} y={1672} width={50} height={16} fill={i % 2 ? C.azul : C.blanco} />
      ))}
    </svg>
  );
};

/* =========================================================
 * 8. LA VELOCIDAD
 * ======================================================= */

export const Velocidad: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fPerm = w(0, "límite.");
  const fQuejas = w(1, "quejas");
  const fRed = w(1, "reductores");
  const v = interpolate(f, [0, fPerm - 10, fPerm + 10], [20, 30, 62], { ...clamp, easing: suave }) + Math.sin(f / 3) * (f > fPerm ? 1.5 : 0);
  const peat = p(f, w(1, "accidentes,") - 6, w(1, "accidentes,") + 10);
  const red = p(f, fRed - 4, fRed + 14, salto);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <CalleLinense f={f} velocidad={f > fPerm ? 22 : 10} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Senal30 x={150} y={1120} escala={1.1} />
        <g transform="translate(540 820) scale(0.85)">
          <Velocimetro x={0} y={0} valor={v} />
        </g>
        {/* peatones vulnerables junto a la calle */}
        <g opacity={peat}>
          <Figura x={760} y={1350} alto={250} color={C.amarillo} andando paso={f / 5} />
          <Figura x={850} y={1350} alto={150} color={C.lima} andando paso={f / 5 + 1} />
          <Figura x={960} y={1350} alto={240} color={C.gris} baston andando paso={f / 7} />
        </g>
        {/* quejas vecinales */}
        {[0, 1, 2].map((i) => {
          const e = p(f, fQuejas - 4 + i * 5, fQuejas + 8 + i * 5, salto);
          return (
            <g key={i} transform={`translate(${720 + i * 110} ${1110 - i * 40}) scale(${e})`} opacity={e}>
              <path d="M -50 -40 L 50 -40 Q 64 -40 64 -26 L 64 20 Q 64 34 50 34 L -10 34 L -34 58 L -30 34 L -50 34 Q -64 34 -64 20 L -64 -26 Q -64 -40 -50 -40 Z" fill={C.blanco} />
              <text x={0} y={14} textAnchor="middle" fontFamily={F.display} fontWeight={900} fontSize={44} fill={C.rosa}>
                !
              </text>
            </g>
          );
        })}
        {/* reductores de velocidad */}
        <g opacity={red} transform={`translate(0 ${(1 - red) * 40})`}>
          {[200, 540, 880].map((x) => (
            <path key={x} d={`M ${x - 120} 1660 L ${x - 70} 1630 L ${x + 70} 1630 L ${x + 120} 1660 Z`} fill={C.amarillo} stroke={C.tinta} strokeWidth={4} />
          ))}
        </g>
      </svg>
      <Titular texto="En determinadas calles de La Línea se circula *demasiado rápido.*" desde={4} y={260} tam={60} />
      {d < 0 ? null : null}
    </AbsoluteFill>
  );
};

/* =========================================================
 * 9. EL ACCIDENTE (foto real)
 * ======================================================= */

export const Accidente: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fParque = w(0, "parque");
  const fSin = w(1);
  const fCausas = w(2, "causas");
  // la foto (1200 × 900) a pantalla completa, con zoom lento hacia el coche y los juegos
  const z = interpolate(f, [0, fParque, d], [1.08, 1.0, 1.1], { ...clamp, easing: suave });
  const cx = interpolate(f, [0, fParque, d], [560, 880, 880], { ...clamp, easing: suave });
  const cy = interpolate(f, [0, fParque, d], [450, 450, 460], clamp);
  const S = 1920 / 900;
  const marca = p(f, fParque - 4, fParque + 16);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 1200 * S, height: 1920, left: 540 - cx * S * z, top: 960 - cy * S * z, transform: `scale(${z})`, transformOrigin: "0 0" }}>
          <Img src={staticFile("badenes/fotos/accidente.jpg")} style={{ width: 1200 * S, height: 1920 }} />
          {/* señalización de la proximidad del coche a los juegos */}
          <svg width={1200 * S} height={1920} viewBox="0 0 1200 900" style={{ position: "absolute", inset: 0 }}>
            <rect x={805} y={335} width={330} height={170} rx={10} fill="none" stroke={C.lima} strokeWidth={5} strokeDasharray={`${marca * 1000} 1000`} />
            <path d="M 260 230 L 560 230 L 560 600 L 260 600 Z" fill="none" stroke={C.blanco} strokeWidth={4} strokeDasharray="12 10" opacity={marca} />
            <path d={`M 800 420 L ${800 - marca * 220} 420`} stroke={C.lima} strokeWidth={5} markerEnd="" />
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.85) 0%, rgba(6,30,92,0) 30%, rgba(6,30,92,0) 62%, rgba(6,30,92,0.8) 100%)" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Seccion texto="SEGURIDAD VIAL" />
      </svg>
      <AbsoluteFill style={{ paddingTop: 300, paddingLeft: 80, paddingRight: 80 }}>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 46, color: C.lima, opacity: p(f, 2, 14) }}>5 de diciembre de 2026</div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 62, lineHeight: 1.1, color: C.blanco, marginTop: 10, opacity: p(f, 8, 20) }}>Paseo marítimo de Poniente</div>
        <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 42, lineHeight: 1.25, color: "#DCE5FF", marginTop: 16, opacity: p(f, fParque - 6, fParque + 8) }}>Un coche termina contra un parque infantil.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-start", paddingBottom: 560, paddingLeft: 80, gap: 14 }}>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 38, background: C.lima, color: C.marino, padding: "8px 20px", opacity: p(f, fSin, fSin + 10) }}>SIN HERIDOS</div>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 38, background: C.blanco, color: C.marino, padding: "8px 20px", opacity: p(f, fCausas - 4, fCausas + 8) }}>CAUSAS SIN CONFIRMAR</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: marca * (1 - p(f, fSin - 4, fSin + 4)) }}>
        <div style={{ position: "absolute", left: 80, top: 1060, fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.marino, background: C.lima, padding: "6px 16px" }}>Juegos infantiles, a unos pasos</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 10. ¿PARA QUÉ SIRVEN LOS BADENES?
 * ======================================================= */

const PARA = [
  { t: "Reducir la velocidad", palabra: "reducir" },
  { t: "Prevenir atropellos", palabra: "atropellos," },
  { t: "Proteger a los peatones", palabra: "proteger" },
  { t: "Reducir la gravedad de los accidentes", palabra: "vulnerables." },
];

export const Sirven: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fs = PARA.map((x) => w(1, x.palabra));
  const actual = fs.reduce((acc, x, i) => (f >= x - 6 ? i : acc), -1);
  const vel = interpolate(f, [fs[0] - 6, fs[0] + 24], [55, 25], clamp);
  return (
    <Lienzo>
      <Seccion texto="PARA QUÉ SIRVEN" />
      <g transform="translate(0 0)">
        {actual <= 0 ? (
          <g transform="translate(540 1060) scale(0.8)" opacity={actual === 0 ? 1 : 0.4}>
            <Velocimetro x={0} y={0} valor={actual === 0 ? vel : 55} />
          </g>
        ) : null}
        {actual === 1 ? (
          <g>
            <rect x={-20} y={1020} width={1120} height={300} fill="#4A4C55" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={620} y={1036 + i * 46} width={240} height={26} fill={C.blanco} />
            ))}
            <Coche x={interpolate(f, [fs[1] - 6, fs[1] + 24], [0, 420], { ...clamp, easing: suave })} y={1260} escala={0.9} frena={p(f, fs[1] + 4, fs[1] + 16)} giro={f * 6} />
            <Figura x={760} y={1080 + p(f, fs[1] + 10, fs[1] + 40) * 180} alto={200} color={C.lima} andando paso={f / 4} />
          </g>
        ) : null}
        {actual === 2 ? (
          <g>
            <rect x={-20} y={1020} width={1120} height={300} fill="#4A4C55" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={400} y={1036 + i * 46} width={260} height={26} fill={C.blanco} />
            ))}
            <Figura x={interpolate(f, [fs[2] - 6, fs[3] - 6], [380, 700], clamp)} y={1260} alto={250} color={C.gris} baston andando paso={f / 7} />
            <Coche x={160} y={1300} escala={0.8} frena={1} />
          </g>
        ) : null}
        {actual === 3 ? (
          <g>
            <rect x={-20} y={1150} width={1120} height={140} fill="#CFC6B4" />
            {Array.from({ length: 24 }).map((_, i) => (
              <rect key={i} x={-20 + i * 50} y={1290} width={50} height={16} fill={i % 2 ? C.blanco : C.azul} />
            ))}
            {[
              { x: 0, a: 260, c: C.amarillo },
              { x: 90, a: 160, c: C.lima },
              { x: 170, a: 250, c: C.rosa },
            ].map((q, i) => (
              <Figura key={i} x={interpolate(f, [fs[3] - 6, d], [200, 700], clamp) + q.x} y={1270} alto={q.a} color={q.c} andando paso={f / 4 + i} />
            ))}
          </g>
        ) : null}
      </g>
      <foreignObject x={0} y={0} width={1080} height={1920}>
        <div style={{ position: "absolute", left: 80, top: 300, right: 80, display: "flex", flexDirection: "column", gap: 18 }}>
          {PARA.map((x, i) => {
            const e = p(f, fs[i] - 6, fs[i] + 6, salto);
            return (
              <div key={x.t} style={{ display: "flex", alignItems: "center", gap: 18, opacity: e, transform: `translateX(${(1 - e) * 60}px)` }}>
                <div style={{ width: 54, height: 54, borderRadius: 27, background: i === actual ? C.lima : C.azul, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: 30, color: i === actual ? C.marino : C.blanco }}>{i + 1}</div>
                <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 50, lineHeight: 1.05, color: i === actual ? C.blanco : "#9FB2E6" }}>{x.t}</div>
              </div>
            );
          })}
        </div>
      </foreignObject>
    </Lienzo>
  );
};

/* =========================================================
 * 11. LA REFLEXIÓN FINAL
 * ======================================================= */

export const Reflexion: React.FC<Props> = ({ w }) => {
  const f = useCurrentFrame();
  const frases = [
    { t: "Obras bien ejecutadas.", en: w(0, "planificadas,") },
    { t: "Conductores responsables.", en: w(1, "respetar") },
    { t: "Calles más seguras.", en: w(2, "seguridad") },
  ];
  const freno = p(f, w(1, "respetar") - 10, w(1, "límites") + 10);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <CalleLinense f={f} velocidad={7} paso freno={freno} peatones={p(f, w(1, "límites"), w(1, "límites") + 12)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.92) 0%, rgba(6,30,92,0.55) 34%, rgba(6,30,92,0) 50%)" }} />
      <AbsoluteFill style={{ paddingTop: 270, paddingLeft: 80, paddingRight: 80, gap: 10 }}>
        {frases.map((q, i) => {
          const e = p(f, q.en - 6, q.en + 8, salto);
          return (
            <div key={q.t} style={{ fontFamily: F.display, fontWeight: 800, fontSize: 70, lineHeight: 1.08, color: i === 2 ? C.lima : C.blanco, opacity: e, transform: `translateY(${(1 - e) * 40}px)` }}>
              {q.t}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =========================================================
 * 12. CIERRE
 * ======================================================= */

export const Cierre: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const fVida = w(0, "vida.");
  const azul = p(f, w(0, "volante") - 4, w(0, "volante") + 30, suave);
  const logo = p(f, fVida + 6, fVida + 22, salto);
  return (
    <AbsoluteFill style={{ backgroundColor: C.azul }}>
      <AbsoluteFill style={{ opacity: 1 - azul, transform: `scale(${1 + azul * 0.15})` }}>
        <CalleLinense f={f + 60} velocidad={7} paso freno={1} peatones={1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.azul, clipPath: `circle(${azul * 120}% at 75% 78%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 90px", paddingBottom: 260 }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 104, lineHeight: 1.04, color: C.blanco, textAlign: "center", letterSpacing: -2, opacity: azul, transform: `translateY(${(1 - azul) * 40}px)` }}>
          Perder unos segundos puede <span style={{ color: C.lima }}>salvar una vida.</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 470, opacity: logo }}>
        <Img src={MARCA.logo} style={{ width: 440, transform: `scale(${0.9 + 0.1 * logo})` }} />
        <div style={{ fontFamily: F.rotulo, fontWeight: 700, fontSize: 40, color: C.blanco, marginTop: 24, letterSpacing: 1 }}>Informar también es explicar.</div>
      </AbsoluteFill>
      {d < 0 ? null : null}
    </AbsoluteFill>
  );
};

