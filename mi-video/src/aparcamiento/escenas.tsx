/**
 * Escenas de «El nuevo aparcamiento de La Línea». Cada escena recibe su duración (d) y
 * w(frase, palabra, desfase) → fotograma relativo anclado a la locución.
 */
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { MARCA } from "../marca/marca";
import { C, CalleFondo, type Cam, Cinetico, Coche, encuadre, enRuta, Etiqueta, F, Fuente, lerp, Lugar, Mapa, mezclaCam, num, p, Parquimetro, Reportera, salto, suave, useDatos } from "./piezas";

export type Props = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number; readonly t0: number };

const MAPA_COMPLETO: Cam = { x: 640, y: 450, z: 1.0 };
const RUTA_VERDE: [number, number][] = [
  [132, 238],
  [215, 297],
  [300, 358],
  [392, 424],
  [446, 463],
];

/** Fondo editorial común. */
const Fondo: React.FC<{ readonly color?: string }> = ({ color = C.marino }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${color === C.marino ? "#0B2B80" : color} 0%, ${color} 55%, ${C.marinoProf} 100%)` }} />
);

/** Tarjeta corta de la reportera para las transiciones con pregunta. */
export const Entrada: React.FC<{ readonly t: number; readonly pregunta: string; readonly f: number; readonly fin: number; readonly acento?: string }> = ({ t, pregunta, f, fin, acento = C.amarillo }) => {
  const e = p(f, 0, 10, salto);
  const s = p(f, fin - 8, fin);
  return (
    <AbsoluteFill style={{ opacity: 1 - s }}>
      <AbsoluteFill style={{ transform: `scale(${1.15 - 0.05 * e})` }}>
        <CalleFondo desenfoque={14} />
        <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.35)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 330, top: 620, width: 760, height: 1140, transform: `translateX(${(1 - e) * 500}px)` }}>
        <Reportera t={t} gesto={Math.sin(f / 6) * 0.5 + 0.5} mira={-1} expr={0.6} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 260 }}>
        <Cinetico texto={pregunta} f={f} en={2} size={96} acento={acento} paso={2} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 1. Gancho ───────────── */

export const Gancho: React.FC<Props> = ({ d, w, t0 }) => {
  const f = useCurrentFrame();
  const datos = useDatos();
  const t = t0 + f / 30;
  const q1 = w(1, undefined, -0.1);
  const q2 = w(2, undefined, -0.1);
  const q3 = w(3, undefined, -0.1);
  const zoomPq = p(f, q1, q1 + 10, Easing.out(Easing.cubic)) * (1 - p(f, q2 - 2, q2 + 8));
  const vibra = f >= q2 && f < q2 + 8 ? Math.sin(f * 3) * 8 : 0;
  const oscuro = p(f, q3 - 4, q3 + 6);
  const linea = p(f, d - 14, d, Easing.inOut(Easing.cubic));
  const bloque = (desde: number, hasta: number) => p(f, desde, desde + 6) * (1 - p(f, hasta - 4, hasta));
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <AbsoluteFill style={{ transform: `scale(${1 + f / 900 + zoomPq * 0.5}) translateX(${vibra}px)`, transformOrigin: "200px 980px" }}>
        <CalleFondo />
        <div style={{ position: "absolute", left: -20, top: 540, width: 330, height: 1210 }}>
          <Parquimetro pantalla={f >= q1 ? "x4" : "0,90 €"} brillo={zoomPq} />
        </div>
        <div style={{ position: "absolute", left: 290, top: 560, width: 820, height: 1230 }}>
          <Reportera t={t} gesto={f < q1 ? 0.2 + Math.sin(f / 7) * 0.3 : Math.sin(f / 5) * 0.6} mira={f >= q1 && f < q2 ? -1 : 0} expr={f >= q2 ? 1 : 0.4} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,30,92,0.92) 0%, rgba(6,30,92,0.55) 33%, rgba(6,30,92,0) 50%)" }} />
      <AbsoluteFill style={{ backgroundColor: C.marino, opacity: oscuro * 0.88 }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, opacity: bloque(0, q1) }}>
        <Etiqueta texto="Lo que se escucha estos días" e={p(f, 0, 8, salto)} />
        <div style={{ marginTop: 20 }}>
          <Cinetico texto={datos.titular} f={f} en={3} size={84} acento={C.amarillo} paso={2} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 260, opacity: bloque(q1, q2) }}>
        <Cinetico texto={datos.preguntas[1]} f={f} en={q1} size={96} paso={2} />
        <div style={{ marginTop: 10, fontFamily: F.titular, fontWeight: 900, fontSize: 200, color: C.amarillo, lineHeight: 1, transform: `scale(${p(f, q1 + 6, q1 + 16, salto)})`, transformOrigin: "left center" }}>×4</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 260, opacity: bloque(q2, q3) }}>
        <Cinetico texto={datos.preguntas[2]} f={f} en={q2} size={120} acento={C.amarillo} paso={3} />
      </div>
      {f >= q3 - 2 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <Cinetico texto="Vamos *por *partes." f={f} en={q3} size={120} acento={C.amarillo} align="center" paso={3} />
        </AbsoluteFill>
      ) : null}
      {linea > 0 ? <div style={{ position: "absolute", left: 0, top: 1300, height: 14, width: 1080 * linea, background: C.azul, boxShadow: `0 0 30px ${C.azul}` }} /> : null}
    </AbsoluteFill>
  );
};

/* ───────────── 2. Regular no es cobrar ───────────── */

const Donut: React.FC<{ readonly e: number; readonly verde: number; readonly total: number }> = ({ e, verde, total }) => {
  const r = 210;
  const L = 2 * Math.PI * r;
  const fv = verde / total;
  return (
    <svg width={560} height={560} viewBox="-280 -280 560 560">
      <circle r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={84} />
      <circle r={r} fill="none" stroke={C.verde} strokeWidth={84} strokeDasharray={`${L * fv * e} ${L}`} transform="rotate(-90)" />
      <circle r={r} fill="none" stroke={C.azulCiudad} strokeWidth={84} strokeDasharray={`${L * (1 - fv) * e} ${L}`} strokeDashoffset={-L * fv * e} transform="rotate(-90)" />
    </svg>
  );
};

export const Plazas: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const { plazas } = useDatos();
  const verdes = plazas.verdesBarrios + plazas.verdesPlaya + plazas.verdesZbe;
  const azules = plazas.azulCiudad + plazas.azulFrontera;
  const abre = p(f, 0, 14, Easing.out(Easing.cubic));
  const seis = w(0, "seis", -0.2);
  const cuenta = Math.round(lerp(plazas.antes, plazas.total, p(f, seis, seis + 30, Easing.out(Easing.cubic))));
  const neq = w(1, undefined, -0.1);
  const don = w(2, undefined, -0.1);
  const tres = w(3, undefined, -0.1);
  const mapaOp = 1 - p(f, don - 6, don + 8) * 0.82;
  const cam = mezclaCam({ x: 650, y: 470, z: 1.35 }, MAPA_COMPLETO, p(f, 0, seis + 20));
  const pintar = (k: number) => p(f, 8 + k * 10, 50 + k * 10);
  const tachado = p(f, neq + 14, neq + 24);
  const tique = p(f, w(1, "cobrarte", -0.1), w(1, "cobrarte", 0.6));
  const salTique = p(f, don - 6, don + 2);
  const eDon = p(f, don, don + 26, Easing.out(Easing.cubic));
  const cuentaV = Math.round(verdes * p(f, don + 4, don + 30));
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino, clipPath: `inset(${(1 - abre) * 50}% 0 ${(1 - abre) * 50}% 0)` }}>
      <Fondo />
      <AbsoluteFill style={{ opacity: mapaOp, filter: `blur(${p(f, don - 6, don + 8) * 6}px)` }}>
        <Mapa
          cam={cam}
          cy={800}
          capas={[
            { id: "verde", pinta: pintar(0), desde: [640, 420] },
            { id: "azul", pinta: pintar(1), desde: [650, 500] },
            { id: "frontera", pinta: pintar(2), desde: [900, 680] },
            { id: "zbe", pinta: pintar(2), desde: [680, 450] },
            { id: "sector", pinta: pintar(3), desde: [672, 655] },
            { id: "verano", pinta: pintar(3), desde: [1020, 690] },
          ]}
        >
          <Lugar x={880} y={850} k={encuadre(cam).k} texto="GIBRALTAR" e={p(f, 40, 55)} arriba={false} color={C.amarillo} />
        </Mapa>
      </AbsoluteFill>
      {/* Contador de plazas */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, opacity: 1 - p(f, neq - 4, neq + 4) }}>
        <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.blanco, fontVariantNumeric: "tabular-nums" }}>{num(cuenta)}</div>
        <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 38, color: C.amarillo, textTransform: "uppercase", letterSpacing: 1 }}>{f < seis ? "plazas reguladas hoy (aprox.)" : "plazas reguladas en superficie"}</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1200, opacity: p(f, seis + 20, seis + 32) * (1 - p(f, neq - 4, neq + 4)), fontFamily: F.texto, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>
        Sin contar las {num(plazas.disuasorio)} del aparcamiento disuasorio · Fuente: Anexo IV, Zona ORA
      </div>
      {/* Regulado ≠ de pago */}
      {f >= neq - 2 && f < don + 4 ? (
        <AbsoluteFill style={{ opacity: 1 - p(f, don - 6, don + 2) }}>
          <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.7)", opacity: p(f, neq - 2, neq + 6) }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, fontFamily: F.titular, fontWeight: 900, fontSize: 92, color: C.blanco, transform: `scale(${p(f, neq, neq + 10, salto)})` }}>
            <span>REGULADO</span>
            <span style={{ position: "relative", display: "inline-block", width: 110, textAlign: "center", fontSize: 130, lineHeight: 1 }}>
              <span style={{ color: C.amarillo, opacity: 1 - tachado }}>=</span>
              <span style={{ position: "absolute", left: 0, right: 0, color: C.rojo, opacity: tachado, transform: `scale(${0.6 + 0.4 * tachado})` }}>≠</span>
            </span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: F.titular, fontWeight: 900, fontSize: 92, color: C.blanco, transform: `scale(${p(f, neq + 4, neq + 14, salto)})` }}>DE PAGO</div>
          {/* Tique de zona azul */}
          <div style={{ position: "absolute", left: 250, width: 580, top: 600, height: 640 * tique, overflow: "hidden", opacity: 1 - salTique }}>
            <div style={{ background: "#FBFBF7", borderRadius: "10px 10px 0 0", padding: "26px 34px", fontFamily: F.rotulo, color: C.tinta, boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>
              <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: C.azul }}>ZONA AZUL CIUDAD</div>
              {[
                ["20 minutos", "0,30 €"],
                ["30 minutos", "0,45 €"],
                ["1 hora", "0,90 €"],
                ["2 horas", "1,80 €"],
              ].map(([a, b]) => (
                <div key={a} style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 40, borderBottom: "2px dashed #C7CCD8", padding: "10px 0" }}>
                  <span>{a}</span>
                  <span>{b}</span>
                </div>
              ))}
              <div style={{ marginTop: 14, fontWeight: 600, fontSize: 25, lineHeight: 1.35 }}>
                Lunes a viernes 9:00–14:00 y 16:00–20:00
                <br />
                Sábados 9:00–14:00 · Domingos, gratis
              </div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {/* Gráfico circular */}
      {f >= don - 2 ? (
        <AbsoluteFill style={{ opacity: p(f, don - 2, don + 6) }}>
          <div style={{ position: "absolute", left: 260, top: 250, width: 560, height: 560 }}>
            <Donut e={eDon} verde={verdes} total={plazas.total} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 96, color: C.verde, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{num(cuentaV)}</div>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.blanco }}>PLAZAS VERDES</div>
              <div style={{ fontFamily: F.titular, fontWeight: 800, fontSize: 40, color: C.verde }}>{num((verdes / plazas.total) * 100, 2)} %</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 860, display: "flex", gap: 30, opacity: p(f, don + 18, don + 30) }}>
            {[
              { t: "VERDES", c: C.verde, n: verdes, pc: (verdes / plazas.total) * 100, l: [`${num(plazas.verdesBarrios)} barrios`, `${num(plazas.verdesPlaya)} playas`, `${num(plazas.verdesZbe)} exclusivas ZBE`] },
              { t: "AZULES", c: C.azulCiudad, n: azules, pc: (azules / plazas.total) * 100, l: [`${num(plazas.azulCiudad)} ciudad`, `${num(plazas.azulFrontera)} frontera`] },
            ].map((b) => (
              <div key={b.t} style={{ flex: 1, borderTop: `8px solid ${b.c}`, paddingTop: 14 }}>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 44, color: C.blanco }}>
                  {num(b.n)} <span style={{ color: b.c, fontSize: 30 }}>{b.t}</span>
                </div>
                <div style={{ fontFamily: F.rotulo, fontWeight: 700, fontSize: 28, color: b.c }}>{num(b.pc, 2)} %</div>
                {b.l.map((x) => (
                  <div key={x} style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.88)", marginTop: 4 }}>
                    {x}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {f >= tres - 2 ? (
            <div style={{ position: "absolute", left: 80, right: 80, top: 1140, display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ display: "flex", gap: 8 }}>
                {[0, 1, 2, 3].map((i) => (
                  <svg key={i} width={58} height={96} viewBox="-15 -25 30 50" style={{ transform: `scale(${p(f, tres + i * 4, tres + i * 4 + 8, salto)})` }}>
                    <Coche x={0} y={0} ang={-90} s={1.05} color={i < 3 ? C.verde : C.azulCiudad} />
                  </svg>
                ))}
              </div>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 50, lineHeight: 1.02, color: C.blanco, opacity: p(f, tres + 6, tres + 14) }}>
                3 DE CADA 4
                <br />
                <span style={{ color: C.verde }}>SON VERDES</span>
              </div>
            </div>
          ) : null}
          <Fuente texto="Las modalidades verdes tienen diferentes condiciones de acceso." op={p(f, tres + 10, tres + 20)} top={1260} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── 3. Gratis con el coche domiciliado ───────────── */

export const Gratis: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const datos = useDatos();
  const fuera = w(1, undefined, -0.1);
  const viaje = p(f, 4, w(0, "gratuitamente", -0.1), Easing.inOut(Easing.cubic));
  const pos = enRuta(RUTA_VERDE, viaje);
  const camA: Cam = { x: 300, y: 370, z: 2.6 };
  const cam = mezclaCam(camA, MAPA_COMPLETO, p(f, fuera - 6, fuera + 24, Easing.inOut(Easing.cubic)));
  const k = encuadre(cam, 760).k;
  const panel = p(f, w(0, "gratuitamente", -0.2), w(0, "gratuitamente", 0.3), salto) * (1 - p(f, fuera - 8, fuera));
  const items: [string, number][] = [
    ["GRATIS", w(0, "gratuitamente", 0)],
    ["SIN TIQUE", w(0, "gratuitamente", 0.5)],
    ["SIN LÍMITE DE TIEMPO", w(0, "límite", -0.05)],
    ["VIVAS DONDE VIVAS", w(0, "independientemente", 0)],
  ];
  const cuentaFuera = Math.round(datos.vehiculosFuera * p(f, w(1, "tres", -0.3), w(1, "tres", 0.9), Easing.out(Easing.cubic)));
  const prioridad = p(f, d - 40, d - 28, salto);
  const entradas: [number, number][] = [
    [250, -20],
    [560, -20],
    [880, -20],
    [1180, -20],
    [1000, 900],
  ];
  return (
    <AbsoluteFill>
      <Fondo />
      <Mapa
        cam={cam}
        cy={760}
        capas={[
          { id: "verde", op: 1 },
          { id: "azul", op: 0.25 },
          { id: "frontera", op: 0.25 },
          { id: "zbe", op: 0.3 },
          { id: "sector", op: 0.3 },
        ]}
      >
        {f < fuera + 10 ? <Coche x={pos.x} y={pos.y - 6} ang={pos.ang} s={0.75} luces /> : null}
        {f >= fuera
          ? Array.from({ length: 40 }, (_, i) => {
              const [ex, ey] = entradas[i % entradas.length];
              const tx = 560 + random(`tx${i}`) * 420;
              const ty = 280 + random(`ty${i}`) * 330;
              const u = ((f - fuera) / 50 + random(`u${i}`)) % 1;
              const x = lerp(ex, tx, u);
              const y = lerp(ey, ty, u);
              const ang = (Math.atan2(ty - ey, tx - ex) * 180) / Math.PI;
              return <Coche key={i} x={x} y={y} ang={ang} s={0.32} color="#E8EDF7" />;
            })
          : null}
        <Lugar x={1000} y={835} k={k} texto="GIBRALTAR" e={p(f, fuera, fuera + 12)} arriba={false} color={C.amarillo} />
      </Mapa>
      <div style={{ position: "absolute", left: 80, top: 230, opacity: 1 - p(f, fuera - 6, fuera) }}>
        <Etiqueta texto="Zona verde general" fondo={C.verde} e={p(f, 0, 10, salto)} />
      </div>
      {/* Parquímetro digital */}
      {panel > 0 ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 330, transform: `scale(${panel})`, transformOrigin: "50% 0%" }}>
          <div style={{ background: "rgba(3,18,61,0.92)", border: `3px solid ${C.verde}`, borderRadius: 26, padding: "26px 34px", display: "flex", alignItems: "center", gap: 34 }}>
            <div style={{ background: "#0D2A2A", borderRadius: 14, padding: "14px 22px", fontFamily: F.titular, fontWeight: 900, fontSize: 84, color: C.verde, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {num(lerp(0.9, 0, p(f, w(0, "gratuitamente", -0.2), w(0, "gratuitamente", 0.4))), 2)} €
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {items.map(([txt, en]) => (
                <div key={txt} style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 34, color: C.blanco, opacity: p(f, en, en + 6), transform: `translateX(${(1 - p(f, en, en + 8)) * 30}px)` }}>
                  <span style={{ color: C.verde }}>✓</span> {txt}
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 14, fontFamily: F.texto, fontWeight: 600, fontSize: 27, lineHeight: 1.35, color: "rgba(255,255,255,0.9)", background: "rgba(3,18,61,0.75)", borderRadius: 14, padding: "12px 18px" }}>
            Vehículos domiciliados en La Línea que pagan aquí el impuesto de circulación (IVTM). Renting y leasing, mediante acreditación.
          </div>
        </div>
      ) : null}
      {/* Vehículos de fuera */}
      {f >= fuera - 2 ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 230, opacity: p(f, fuera, fuera + 8) }}>
          <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 36, color: C.amarillo }}>HASTA</div>
          <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 140, lineHeight: 0.95, color: C.blanco, fontVariantNumeric: "tabular-nums" }}>{num(cuentaFuera)}</div>
          <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 44, color: C.blanco }}>VEHÍCULOS DE FUERA AL DÍA</div>
          <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)", marginTop: 6 }}>Estimación del Ayuntamiento de La Línea</div>
        </div>
      ) : null}
      {prioridad > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${prioridad})`, background: C.verde, color: C.marino, fontFamily: F.titular, fontWeight: 900, fontSize: 52, padding: "14px 34px", borderRadius: 16, textAlign: "center", lineHeight: 1.02 }}>
            PRIORIDAD PARA
            <br />
            LOS RESIDENTES
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── 4. Zonas sectorizadas ───────────── */

const Chip: React.FC<{ readonly texto: string; readonly e: number; readonly color?: string; readonly icono?: React.ReactNode }> = ({ texto, e, color = C.amarillo, icono }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, e * 1.5), transform: `translateX(${(1 - e) * -40}px)`, background: "rgba(3,18,61,0.9)", borderLeft: `8px solid ${color}`, borderRadius: 14, padding: "12px 20px", fontFamily: F.titular, fontWeight: 800, fontSize: 34, color: C.blanco }}>
    {icono}
    {texto}
  </div>
);

const Icono: React.FC<{ readonly tipo: "edificios" | "flecha" | "bolsa" }> = ({ tipo }) => (
  <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={C.amarillo} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    {tipo === "edificios" ? <path d="M3 21V9l6-3v15M9 21V4l8 3v14M3 21h18M12 9h2M12 13h2M12 17h2" /> : null}
    {tipo === "flecha" ? <path d="M12 3v18M5 14l7 7 7-7" /> : null}
    {tipo === "bolsa" ? <path d="M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 0 1 6 0v2" /> : null}
  </svg>
);

export const Sectores: React.FC<Props> = ({ d, w, t0 }) => {
  const f = useCurrentFrame();
  const t = t0 + f / 30;
  const mapa = w(1, undefined, -0.15);
  const antes = w(2, undefined, -0.1);
  const ahora = w(3, undefined, -0.1);
  const zbe = w(3, "demás", 0.6);
  const camS: Cam = { x: 672, y: 655, z: 4.4 };
  const camZ: Cam = { x: 690, y: 452, z: 3.2 };
  const cam = mezclaCam(mezclaCam(MAPA_COMPLETO, camS, p(f, mapa, mapa + 30, Easing.inOut(Easing.cubic))), camZ, p(f, zbe, zbe + 24, Easing.inOut(Easing.cubic)));
  const k = encuadre(cam, 760).k;
  const sector = p(f, mapa + 14, mapa + 60);
  const fichas: [string, number, "edificios" | "flecha" | "bolsa"][] = [
    ["Muchos vecinos", w(1, "concentración", -0.1), "edificios"],
    ["Cerca de Gibraltar", w(1, "Gibraltar", -0.1), "flecha"],
    ["Cerca del centro comercial", w(1, "comercial", -0.3), "bolsa"],
  ];
  const panelS = p(f, ahora, ahora + 10) * (1 - p(f, zbe - 6, zbe));
  return (
    <AbsoluteFill>
      <Fondo />
      {f >= mapa - 6 ? (
        <Mapa
          cam={cam}
          cy={800}
          capas={[
            { id: "verde", op: 0.35 },
            { id: "azul", op: 0.25 },
            { id: "sector", pinta: sector, desde: [672, 655] },
            { id: "zbe", op: p(f, zbe, zbe + 14), color: C.zbe },
          ]}
        >
          <Lugar x={672} y={724} arriba={false} k={k} texto="JULIÁN BESTEIRO · BELLAVISTA · SAN FELIPE" e={p(f, w(1, "Julián", -0.1), w(1, "Julián", 0.4)) * (1 - p(f, zbe - 6, zbe))} color={C.amarillo} />
          <Lugar x={690} y={405} k={k} texto="ZONA VERDE EXCLUSIVA (ZBE)" e={p(f, zbe + 14, zbe + 26)} color={C.zbe} />
        </Mapa>
      ) : null}
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, display: "flex", flexDirection: "column", gap: 12, opacity: 1 - p(f, antes - 6, antes) }}>
        <Etiqueta texto="Zona verde sectorizada" e={p(f, mapa, mapa + 10, salto)} />
        {fichas.map(([txt, en, ic]) => (
          <Chip key={txt} texto={txt} e={p(f, en, en + 10)} icono={<Icono tipo={ic} />} />
        ))}
      </div>
      {/* Antes / ahora */}
      {f >= antes - 2 && f < zbe ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 240, opacity: p(f, antes, antes + 8) * (1 - p(f, zbe - 8, zbe)) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ flex: 1, background: C.azulCiudad, borderRadius: 16, padding: "14px 18px", color: C.blanco }}>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 26, letterSpacing: 2, opacity: 0.85 }}>ANTES · PARTE DE LAS CALLES</div>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 40 }}>Zona azul</div>
            </div>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 60, color: C.amarillo }}>→</div>
            <div style={{ flex: 1, background: C.amarillo, borderRadius: 16, padding: "14px 18px", color: C.marino, transform: `scale(${p(f, antes + 8, antes + 18, salto)})` }}>
              <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 26, letterSpacing: 2 }}>AHORA</div>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 40, lineHeight: 1.02 }}>Verde sectorizada</div>
            </div>
          </div>
          {panelS > 0 ? (
            <div style={{ marginTop: 18, display: "flex", gap: 18, opacity: panelS }}>
              <div style={{ flex: 1, background: "rgba(3,18,61,0.9)", border: `3px solid ${C.verde}`, borderRadius: 16, padding: "14px 18px" }}>
                <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 24, color: C.verde, letterSpacing: 1 }}>RESIDENTES DEL SECTOR</div>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 76, color: C.blanco, lineHeight: 1 }}>0 €</div>
              </div>
              <div style={{ flex: 1, background: "rgba(3,18,61,0.9)", border: `3px solid ${C.blanco}`, borderRadius: 16, padding: "14px 18px", opacity: p(f, w(3, "demás", -0.1), w(3, "demás", 0.3)) }}>
                <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 24, color: C.blanco, letterSpacing: 1 }}>RESTO DE USUARIOS</div>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 34, color: C.blanco, lineHeight: 1.1 }}>Tarifa en horario regulado</div>
              </div>
            </div>
          ) : null}
          <div style={{ marginTop: 14, fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: C.blanco, opacity: panelS }}>Horario regulado: 6:00–22:00, todos los días</div>
        </div>
      ) : null}
      {/* ZBE exclusiva */}
      {f >= zbe ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 240, opacity: p(f, zbe + 10, zbe + 20) }}>
          <div style={{ background: "rgba(3,18,61,0.92)", border: `3px solid ${C.zbe}`, borderRadius: 18, padding: "18px 24px" }}>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 26, color: C.zbe, letterSpacing: 2 }}>OTRA MODALIDAD · NO CONFUNDIR</div>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 52, color: C.blanco, lineHeight: 1.04 }}>130 plazas verdes exclusivas</div>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.9)", marginTop: 6 }}>Solo residentes autorizados · 24 horas</div>
          </div>
        </div>
      ) : null}
      {f < mapa + 4 ? (
        <Sec desde={0} hasta={mapa + 4}>
          <Entrada t={t} pregunta="¿Y por qué existen zonas *sectorizadas?" f={f} fin={mapa + 4} />
        </Sec>
      ) : null}
    </AbsoluteFill>
  );
};

const Sec: React.FC<{ readonly desde: number; readonly hasta: number; readonly children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/* ───────────── 5. Aparcamiento del estadio ───────────── */

const LOTES = [
  "M 300 300 L 1000 228 L 1015 300 L 620 345 L 330 395 Z",
  "M 105 340 L 300 318 L 430 1146 L 230 1146 Z",
  "M 1120 1010 L 1880 840 L 1962 930 L 1962 1146 L 1220 1146 Z",
];

export const Estadio: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const datos = useDatos();
  const foto = w(1, undefined, -0.2);
  const lista = w(2, undefined, -0.1);
  const pct = w(3, undefined, -0.1);
  const vuelo = p(f, 0, foto - 8, Easing.inOut(Easing.cubic));
  const camA: Cam = { x: 690, y: 452, z: 3.2 };
  const camB: Cam = { x: 900, y: 690, z: 1.9 };
  const camC: Cam = { x: 975, y: 630, z: 5.0 };
  const cam = vuelo < 0.5 ? mezclaCam(camA, camB, vuelo * 2) : mezclaCam(camB, camC, (vuelo - 0.5) * 2);
  const k = encuadre(cam, 820).k;
  const eFoto = p(f, foto - 8, foto + 6);
  const precio = lerp(datos.estadio.verano, datos.estadio.veinticuatro, p(f, lista, lista + 50, Easing.inOut(Easing.cubic)));
  const tarifas: [string, string, number][] = [
    ["30 minutos", datos.estadio.media, w(2, "Media", -0.1)],
    ["6 horas", `${num(datos.estadio.seis)} €`, w(2, "seis", -0.1)],
    ["12 horas", `${num(datos.estadio.doce)} €`, w(2, "seis", 0.5)],
    ["24 horas", `${num(datos.estadio.veinticuatro, 2)} €`, w(2, "veinticuatro", -0.1)],
  ];
  const ahorro = Math.round((1 - datos.estadio.veinticuatro / datos.estadio.verano) * 100);
  return (
    <AbsoluteFill>
      <Fondo />
      {eFoto < 1 ? (
        <Mapa
          cam={cam}
          cy={820}
          capas={[
            { id: "verde", op: 0.3 },
            { id: "azul", op: 0.3 },
            { id: "frontera", op: 1 },
            { id: "verano", op: 1 },
            { id: "disuasorio", pinta: p(f, foto - 36, foto - 14), desde: [975, 630] },
          ]}
        >
          <Lugar x={975} y={590} k={k} texto="CIUDAD DEPORTIVA" e={p(f, foto - 30, foto - 18)} color={C.disuasorio} />
          <Lugar x={1000} y={835} k={k} texto="GIBRALTAR" e={p(f, 8, 20) * (1 - p(f, foto - 30, foto - 20))} arriba={false} color={C.amarillo} />
        </Mapa>
      ) : null}
      {/* Fichas durante el vuelo */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, display: "flex", flexDirection: "column", gap: 12, opacity: 1 - p(f, foto - 12, foto - 4) }}>
        <Chip texto={`Azul frontera · ${num(datos.plazas.azulFrontera)} plazas`} e={p(f, 2, 12)} color={C.frontera} />
        <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: C.blanco, opacity: p(f, 8, 16), paddingLeft: 26 }}>Trabajadores en Gibraltar: 3 €/día · 40 €/mes</div>
        <Chip texto="Verde de playas · 10 jun – 10 sep" e={p(f, 26, 36)} color={C.playa} />
        <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: C.blanco, opacity: p(f, 30, 38), paddingLeft: 26 }}>{num(datos.plazas.verdesPlaya)} plazas · prioridad residentes en verano</div>
      </div>
      {/* Foto aérea */}
      {eFoto > 0 ? (
        <AbsoluteFill style={{ opacity: eFoto }}>
          <div style={{ position: "absolute", left: 0, top: 470, width: 1080, height: 840, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -360 - f * 0.6, top: -30, width: 1962 * 0.78, height: 1146 * 0.78 }}>
              <Img src={staticFile(datos.fotoEstadio)} style={{ width: "100%", height: "100%" }} />
              <svg viewBox="0 0 1962 1146" width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
                {LOTES.map((dd, i) => {
                  const e = p(f, foto + 6 + i * 6, foto + 24 + i * 6);
                  return <path key={i} d={dd} fill={C.disuasorio} fillOpacity={0.35 * e} stroke={C.disuasorio} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e} />;
                })}
              </svg>
            </div>
            <div style={{ position: "absolute", left: 30, bottom: 24, background: C.disuasorio, color: C.blanco, fontFamily: F.titular, fontWeight: 900, fontSize: 46, padding: "8px 22px", borderRadius: 12, transform: `scale(${p(f, foto + 20, foto + 30, salto)})`, transformOrigin: "left bottom" }}>
              {num(datos.plazas.disuasorio)} PLAZAS
            </div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
            <Etiqueta texto="Aparcamiento disuasorio · Ciudad Deportiva" fondo={C.disuasorio} color={C.blanco} e={p(f, foto, foto + 10, salto)} />
          </div>
          {/* Etiqueta de precio */}
          <div style={{ position: "absolute", right: 60, top: 320, width: 380, background: C.amarillo, borderRadius: 22, padding: "16px 22px", color: C.marino, transform: `rotate(${-4 + Math.sin(f / 12) * 1.5}deg) scale(${p(f, foto + 4, foto + 14, salto)})`, boxShadow: "0 16px 40px rgba(0,0,0,0.35)" }}>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 24, letterSpacing: 2 }}>{f < lista ? "ANTES · POR DÍA" : "24 HORAS"}</div>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 92, lineHeight: 1, fontVariantNumeric: "tabular-nums", color: f >= lista ? C.marino : C.rojo }}>{num(f < lista ? datos.estadio.verano : precio, 2)} €</div>
            <div style={{ fontFamily: F.texto, fontWeight: 700, fontSize: 24, opacity: f < lista ? 1 : 0 }}>Invierno {num(datos.estadio.invierno)} € · Verano {num(datos.estadio.verano)} €</div>
          </div>
          {/* Nuevas tarifas */}
          {f >= lista - 2 ? (
            <div style={{ position: "absolute", left: 60, right: 60, top: 1080, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, opacity: 1 - p(f, pct - 4, pct + 4) * 0.0 }}>
              {tarifas.map(([a, b, en]) => (
                <div key={a} style={{ background: "rgba(3,18,61,0.92)", borderRadius: 14, padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: p(f, en, en + 6), transform: `translateY(${(1 - p(f, en, en + 8)) * 20}px)` }}>
                  <span style={{ fontFamily: F.rotulo, fontWeight: 700, fontSize: 30, color: C.blanco }}>{a}</span>
                  <span style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 40, color: C.amarillo }}>{b}</span>
                </div>
              ))}
            </div>
          ) : null}
          {f >= pct - 2 ? (
            <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.82)", opacity: p(f, pct, pct + 8), justifyContent: "center", alignItems: "center" }}>
              <div style={{ textAlign: "center", transform: `scale(${p(f, pct, pct + 12, salto)})` }}>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 54, color: C.blanco }}>HASTA UN</div>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 250, color: C.verde, lineHeight: 0.95 }}>{ahorro} %</div>
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 70, color: C.blanco }}>MÁS BARATO</div>
                <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.8)", marginTop: 14 }}>Respecto a la anterior tarifa diaria de verano ({num(datos.estadio.verano)} €)</div>
              </div>
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── 6. La grúa ───────────── */

const Grua: React.FC<{ readonly x: number }> = ({ x }) => (
  <svg viewBox="0 0 900 360" width={900} height={360} style={{ position: "absolute", left: x, top: 640 }}>
    <rect x={0} y={330} width={900} height={8} fill="rgba(255,255,255,0.25)" />
    {/* coche remolcado */}
    <g transform="rotate(-8 120 280)">
      <rect x={20} y={210} width={240} height={80} rx={26} fill={C.azul} />
      <path d="M70 210 L110 160 L200 160 L235 210 Z" fill="#2A6BFF" />
      <path d="M90 206 L118 172 L190 172 L214 206 Z" fill="#BFD3FF" />
      <circle cx={70} cy={295} r={30} fill="#1A1E29" />
      <circle cx={215} cy={295} r={30} fill="#1A1E29" />
    </g>
    <path d="M250 250 L380 210" stroke="#DDE3EF" strokeWidth={8} />
    {/* grúa */}
    <rect x={360} y={170} width={330} height={110} rx={10} fill={C.amarillo} />
    <path d="M370 170 L440 90 L500 90 L520 170 Z" fill={C.amarillo} />
    <rect x={690} y={110} width={190} height={170} rx={18} fill="#F2F2F2" />
    <rect x={720} y={130} width={130} height={70} rx={10} fill="#9EC0FF" />
    <rect x={690} y={95} width={190} height={20} rx={8} fill={C.naranja} />
    <text x={540} y={240} textAnchor="middle" fontFamily={F.titular} fontWeight={900} fontSize={42} fill={C.marino}>
      GRÚA
    </text>
    <circle cx={430} cy={300} r={36} fill="#1A1E29" />
    <circle cx={620} cy={300} r={36} fill="#1A1E29" />
    <circle cx={810} cy={300} r={36} fill="#1A1E29" />
  </svg>
);

export const GruaEscena: React.FC<Props> = ({ d, w, t0 }) => {
  const f = useCurrentFrame();
  const { grua } = useDatos();
  const t = t0 + f / 30;
  const precio = w(1, undefined, -0.1);
  const r2010 = w(2, undefined, -0.25);
  const r2015 = w(3, undefined, -0.1);
  const ipc = w(4, undefined, -0.1);
  const xGrua = lerp(-950, 100, p(f, precio, precio + 26, Easing.out(Easing.cubic)));
  const rebob = f >= r2010 - 8 && f < r2010 + 6;
  const anyo = Math.round(lerp(2015, 2026, p(f, ipc + 2, ipc + 46, Easing.inOut(Easing.sin))));
  const valor = lerp(grua.antes2015, grua.ipc, p(f, ipc + 2, ipc + 46, Easing.inOut(Easing.sin)));
  const barras = p(f, ipc + 50, ipc + 70);
  const bajo = ((grua.ipc - grua.actual) / grua.ipc) * 100;
  const escena = f < r2010 ? 0 : f < r2015 ? 1 : f < ipc ? 2 : 3;
  return (
    <AbsoluteFill>
      <Fondo />
      {escena === 0 ? (
        <AbsoluteFill>
          <Grua x={xGrua} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
            <Etiqueta texto="Nueva tarifa de grúa" e={p(f, precio, precio + 10, salto)} />
            <div style={{ marginTop: 16, fontFamily: F.titular, fontWeight: 900, fontSize: 150, color: C.blanco, lineHeight: 1, opacity: p(f, w(1, "ciento", -0.1), w(1, "ciento", 0.2)) }}>{num(grua.actual, 2)} €</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 36, color: C.amarillo }}>RETIRADA DE TURISMO</div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 1060, opacity: p(f, w(1, "cepo,", -0.1), w(1, "cepo,", 0.3)) }}>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 100, color: C.blanco, lineHeight: 1 }}>{num(grua.cepo)} €</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.amarillo }}>INMOVILIZACIÓN CON CEPO</div>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.8)", marginTop: 8 }}>
              Tarifa revisada de 2024: {num(grua.revisada2024, 2)} € · cepo anterior: {num(grua.cepoAntes, 2)} €
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {escena === 1 ? (
        <AbsoluteFill style={{ backgroundColor: "#F3EEE2" }}>
          <div style={{ position: "absolute", left: 80, right: 80, top: 240 }}>
            <Etiqueta texto="Hemeroteca · agosto de 2010" fondo={C.marino} color={C.blanco} e={p(f, r2010, r2010 + 8, salto)} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 420, borderTop: `6px solid ${C.tinta}`, borderBottom: `2px solid ${C.tinta}`, padding: "30px 0" }}>
            <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 68, lineHeight: 1.12, color: C.tinta, clipPath: `inset(0 0 ${100 - 100 * p(f, r2010 + 6, r2010 + 40)}% 0)` }}>
              «La Línea tiene el servicio de grúa más caro del Campo de Gibraltar»
            </div>
            <div style={{ marginTop: 20, fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: "#5A5F6E" }}>Titular de Europa Sur · 8 de agosto de 2010 (cita de archivo)</div>
          </div>
          <div style={{ position: "absolute", left: 80, top: 1000, height: 10, width: 700 * p(f, r2010 + 30, r2010 + 50), background: C.rojo }} />
        </AbsoluteFill>
      ) : null}
      {escena === 2 ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
            <Etiqueta texto="Marzo de 2015 · antes de la rebaja" fondo={C.rojo} color={C.blanco} e={p(f, r2015, r2015 + 8, salto)} />
            <div style={{ marginTop: 16, fontFamily: F.titular, fontWeight: 900, fontSize: 150, color: C.blanco, lineHeight: 1 }}>{num(grua.antes2015, 2)} €</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.amarillo }}>RETIRADA DE TURISMO</div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 740 }}>
            {[
              ["2015 · antes de la rebaja", grua.antes2015, C.rojo],
              ["2015 · después de la rebaja", grua.tras2015, "#C9D3EA"],
              ["2024 · tarifa revisada", grua.revisada2024, "#C9D3EA"],
              ["2026 · nueva tarifa", grua.actual, C.naranja],
            ].map(([a, v, c], i) => {
              const e = p(f, r2015 + 20 + i * 8, r2015 + 34 + i * 8);
              return (
                <div key={a as string} style={{ marginBottom: 18, opacity: e }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.rotulo, fontWeight: 700, fontSize: 30, color: C.blanco }}>
                    <span>{a as string}</span>
                    <span style={{ fontFamily: F.titular, fontWeight: 900 }}>{num(v as number, 2)} €</span>
                  </div>
                  <div style={{ height: 16, marginTop: 6, width: `${((v as number) / grua.ipc) * 100 * e}%`, background: c as string, borderRadius: 8 }} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : null}
      {escena === 3 ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
            <Etiqueta texto="Actualizado con el IPC" fondo={C.rojo} color={C.blanco} e={p(f, ipc, ipc + 8, salto)} />
            <div style={{ marginTop: 10, fontFamily: F.titular, fontWeight: 900, fontSize: 60, color: "rgba(255,255,255,0.65)", fontVariantNumeric: "tabular-nums" }}>{anyo}</div>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 150, color: C.rojo, lineHeight: 1, fontVariantNumeric: "tabular-nums", textShadow: "0 0 30px rgba(227,6,19,0.4)" }}>{num(valor, 2)} €</div>
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, color: C.blanco }}>EQUIVALENCIA ACTUAL SEGÚN EL IPC</div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 790, opacity: barras }}>
            {[
              ["125,15 € de 2015, hoy", grua.ipc, C.rojo],
              ["Tarifa de 2026", grua.actual, C.naranja],
            ].map(([a, v, c]) => (
              <div key={a as string} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.rotulo, fontWeight: 800, fontSize: 32, color: C.blanco }}>
                  <span>{a as string}</span>
                  <span style={{ fontFamily: F.titular, fontWeight: 900, color: c as string }}>{num(v as number, 2)} €</span>
                </div>
                <div style={{ height: 34, marginTop: 6, width: `${((v as number) / grua.ipc) * 100 * barras}%`, background: c as string, borderRadius: 10 }} />
              </div>
            ))}
            <div style={{ marginTop: 10, fontFamily: F.titular, fontWeight: 900, fontSize: 40, color: C.blanco, lineHeight: 1.1 }}>
              <span style={{ color: C.naranja }}>{num(bajo, 1)} % por debajo</span> del precio de principios de 2015 actualizado
            </div>
          </div>
          <Fuente texto="Equivalencia económica, no es una tarifa cobrada. IPC nacional marzo 2015 – noviembre 2026. BOP de Cádiz, 19/12/2024 y 03/10/2025." op={barras} top={1250} />
        </AbsoluteFill>
      ) : null}
      {rebob ? (
        <AbsoluteFill style={{ backgroundColor: "rgba(6,30,92,0.6)", justifyContent: "center", alignItems: "center" }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i * 170 + f * 90) % 1920), height: 6, background: "rgba(255,255,255,0.35)" }} />
          ))}
          <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 120, color: C.blanco }}>◀◀ 2010</div>
        </AbsoluteFill>
      ) : null}
      {f < precio + 2 ? <Entrada t={t} pregunta="¿Y la *grúa?" f={f + 6} fin={precio + 8} /> : null}
    </AbsoluteFill>
  );
};

/* ───────────── 7. Hemeroteca del canon ───────────── */

export const Canon: React.FC<Props> = ({ d, w, t0 }) => {
  const f = useCurrentFrame();
  const { canon } = useDatos();
  const t = t0 + f / 30;
  const archivo = w(1, undefined, -0.15);
  const diez = w(2, undefined, -0.1);
  const cita = w(3, undefined, -0.1);
  const barrasEn = w(3, "ochenta", -0.2);
  const split = w(4, undefined, -0.15);
  const cuenta80 = canon.antes2015 * p(f, barrasEn, barrasEn + 20);
  const cuenta235 = canon.en2015 * p(f, w(3, "doscientos", -0.2), w(3, "doscientos", 0.8));
  const sube = ((canon.en2015 - canon.antes2015) / canon.antes2015) * 100;
  const subeNuevo = ((canon.nuevo - canon.en2015) / canon.en2015) * 100;
  const multas = p(f, barrasEn + 50, barrasEn + 80);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#F3EEE2" }} />
      {f >= archivo && f < split ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
            <div style={{ display: "inline-block", background: C.tinta, color: "#F3EEE2", fontFamily: "Courier New, monospace", fontWeight: 700, fontSize: 34, padding: "10px 20px", transform: `rotate(-2deg) scale(${p(f, archivo, archivo + 10, salto)})` }}>HEMEROTECA · MARZO DE 2015</div>
            <div style={{ marginTop: 26, fontFamily: "Courier New, monospace", fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: C.tinta }}>
              {"Adjudicada la gestión de la zona azul a una empresa privada.".slice(0, Math.floor(p(f, archivo + 6, archivo + 60) * 61))}
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `rotate(-6deg) scale(${p(f, diez, diez + 8, salto)})`, opacity: p(f, diez, diez + 4) * (1 - p(f, cita - 4, cita + 4)) }}>
            <span style={{ display: "inline-block", border: `10px solid ${C.rojo}`, color: C.rojo, fontFamily: F.titular, fontWeight: 900, fontSize: 170, padding: "0 40px", borderRadius: 20 }}>10 AÑOS</span>
          </div>
          {f >= cita - 2 ? (
            <AbsoluteFill style={{ opacity: p(f, cita - 2, cita + 6) }}>
              <div style={{ position: "absolute", left: 80, right: 80, top: 450, fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 44, lineHeight: 1.3, color: C.tinta }}>
                «Conseguir mayores ingresos intentando que{" "}
                <span style={{ backgroundImage: `linear-gradient(${C.amarillo}, ${C.amarillo})`, backgroundSize: `${p(f, cita + 14, cita + 40) * 100}% 40%`, backgroundRepeat: "no-repeat", backgroundPosition: "0 85%" }}>no se perjudique a los vecinos</span> ha sido nuestra intención»
                <div style={{ fontFamily: F.texto, fontStyle: "normal", fontWeight: 700, fontSize: 24, color: "#5A5F6E", marginTop: 10 }}>Comunicado municipal, marzo de 2015 (cita de archivo)</div>
              </div>
              <div style={{ position: "absolute", left: 80, right: 80, top: 800 }}>
                {[
                  ["Antes de 2015", cuenta80, canon.antes2015, "#8B8F9C"],
                  ["Desde 2015", cuenta235, canon.en2015, C.rojo],
                ].map(([a, v, vmax, c]) => (
                  <div key={a as string} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, color: C.tinta }}>
                      <span>{a as string}</span>
                      <span style={{ fontFamily: F.titular, fontWeight: 900, color: c as string }}>{num(Math.round(v as number))} €/año</span>
                    </div>
                    <div style={{ height: 40, marginTop: 6, width: `${((v as number) / canon.nuevo) * 100}%`, maxWidth: `${((vmax as number) / canon.nuevo) * 100}%`, background: c as string, borderRadius: 8 }} />
                  </div>
                ))}
                <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 64, color: C.rojo, opacity: p(f, w(3, "doscientos", 0.8), w(3, "doscientos", 1.2)) }}>+{num(sube, 2)} %</div>
              </div>
              <div style={{ position: "absolute", left: 80, right: 80, top: 1130, display: "flex", alignItems: "center", gap: 24, opacity: multas }}>
                <svg width={150} height={150} viewBox="-60 -60 120 120">
                  <circle r={48} fill="none" stroke="#D9D3C4" strokeWidth={16} />
                  <circle r={48} fill="none" stroke={C.rojo} strokeWidth={16} strokeDasharray={`${2 * Math.PI * 48 * (lerp(canon.multasAntes, canon.multasDespues, multas) / 100)} 400`} transform="rotate(-90)" />
                  <text textAnchor="middle" y={10} fontFamily={F.titular} fontWeight={900} fontSize={28} fill={C.tinta}>
                    {Math.round(lerp(canon.multasAntes, canon.multasDespues, multas))}%
                  </text>
                </svg>
                <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, color: C.tinta, lineHeight: 1.2 }}>
                  Participación municipal en las multas de la zona azul: {canon.multasAntes} % → {canon.multasDespues} %
                </div>
              </div>
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}
      {/* Pantalla dividida */}
      {f >= split - 2 ? (
        <AbsoluteFill style={{ opacity: p(f, split - 2, split + 6) }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, background: C.rojo, transform: `translateY(${(1 - p(f, split, split + 10)) * -1920}px)` }}>
            <div style={{ position: "absolute", left: 50, right: 30, top: 300, color: C.blanco }}>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 110 }}>2015</div>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 40, lineHeight: 1.05 }}>SE CELEBRABA EL AUMENTO DEL CANON</div>
              <div style={{ marginTop: 40, fontFamily: F.titular, fontWeight: 900, fontSize: 58 }}>{num(canon.en2015)} €</div>
              <div style={{ fontFamily: F.rotulo, fontWeight: 700, fontSize: 28 }}>al año</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, background: C.naranja, transform: `translateY(${(1 - p(f, split + 6, split + 16)) * 1920}px)` }}>
            <div style={{ position: "absolute", left: 40, right: 40, top: 300, color: C.blanco }}>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 110 }}>2026</div>
              <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 40, lineHeight: 1.05 }}>HOY SE CUESTIONA SU INCREMENTO</div>
              <div style={{ marginTop: 40, fontFamily: F.titular, fontWeight: 900, fontSize: 58 }}>{num(canon.nuevo)} €</div>
              <div style={{ fontFamily: F.rotulo, fontWeight: 700, fontSize: 28 }}>al año</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: p(f, split + 20, split + 30) }}>
            <div style={{ background: C.marino, color: C.blanco, fontFamily: F.titular, fontWeight: 900, fontSize: 80, padding: "10px 40px", borderRadius: 20, transform: `scale(${p(f, split + 20, split + 32, salto)})` }}>+{num(subeNuevo, 2)} %</div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 1080, textAlign: "center", fontFamily: F.texto, fontWeight: 700, fontSize: 28, color: C.blanco, opacity: p(f, split + 28, split + 38) }}>La nueva concesión incorpora también el aparcamiento disuasorio.</div>
        </AbsoluteFill>
      ) : null}
      {f < archivo + 4 ? (
        <AbsoluteFill>
          <Entrada t={t} pregunta="Y vamos con los famosos *5 *millones" f={f} fin={archivo + 4} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── 8. ¿Quién paga los cinco millones? ───────────── */

const Edificio: React.FC<{ readonly tipo: "empresa" | "ayto"; readonly e: number }> = ({ tipo, e }) => (
  <svg viewBox="0 0 300 380" width={300} height={380} style={{ transform: `translateY(${(1 - e) * 80}px)`, opacity: e }}>
    {tipo === "empresa" ? (
      <>
        <path d="M40 360 L40 80 L190 40 L190 360 Z" fill="#3B4A73" />
        <path d="M190 40 L260 70 L260 360 L190 360 Z" fill="#26335A" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={60 + (i % 3) * 40} y={100 + Math.floor(i / 3) * 60} width={24} height={36} fill="#9EC0FF" opacity={0.8} />
        ))}
      </>
    ) : (
      <>
        <path d="M20 360 L20 160 L280 160 L280 360 Z" fill="#F2EEE6" />
        <path d="M10 160 L150 70 L290 160 Z" fill="#E6DFD2" />
        {[50, 110, 170, 230].map((x) => (
          <rect key={x} x={x} y={190} width={22} height={150} fill="#CFC6B6" />
        ))}
        <rect x={146} y={20} width={4} height={60} fill="#7A7A7A" />
        <rect x={150} y={20} width={44} height={28} fill={C.verde} />
        <rect x={150} y={29} width={44} height={10} fill="#fff" />
      </>
    )}
  </svg>
);

export const Millones: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const datos = useDatos();
  const { canon } = datos;
  const total = w(1, undefined, -0.1);
  const anual = w(0, "medio", -0.2);
  const anos = Math.floor(p(f, total, total + 60) * canon.anos + 0.0001);
  const contador = canon.nuevo * Math.max(1, anos);
  const final = p(f, total + 66, total + 80, salto);
  return (
    <AbsoluteFill>
      <Fondo />
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, opacity: 1 - final }}>
        <Cinetico texto="¿Quién paga los *5 *millones?" f={f} en={0} size={84} acento={C.amarillo} paso={2} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 560, opacity: 1 - final }}>
        <Edificio tipo="empresa" e={p(f, 6, 20)} />
        <div style={{ textAlign: "center", fontFamily: F.titular, fontWeight: 900, fontSize: 40, color: C.blanco }}>{datos.concesionaria.toUpperCase()}</div>
        <div style={{ textAlign: "center", fontFamily: F.rotulo, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>Empresa concesionaria</div>
      </div>
      <div style={{ position: "absolute", right: 40, top: 560, opacity: 1 - final }}>
        <Edificio tipo="ayto" e={p(f, 12, 26)} />
        <div style={{ textAlign: "center", fontFamily: F.titular, fontWeight: 900, fontSize: 40, color: C.blanco }}>AYUNTAMIENTO</div>
        <div style={{ textAlign: "center", fontFamily: F.rotulo, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>de La Línea</div>
      </div>
      {/* Transferencia empresa → ayuntamiento */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - final }}>
        <defs>
          <marker id="flecha" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={C.amarillo} />
          </marker>
        </defs>
        <path d="M 330 740 Q 540 620 750 740" fill="none" stroke={C.amarillo} strokeWidth={10} strokeDasharray="22 16" strokeDashoffset={-f * 3} markerEnd="url(#flecha)" opacity={p(f, anual - 10, anual)} />
        {f >= anual
          ? Array.from({ length: 6 }, (_, i) => {
              const u = ((f - anual) / 34 + i / 6) % 1;
              const x = lerp(330, 750, u);
              const y = 740 - Math.sin(u * Math.PI) * 120;
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <circle r={22} fill={C.amarillo} />
                  <text textAnchor="middle" y={9} fontFamily={F.titular} fontWeight={900} fontSize={26} fill={C.marino}>
                    €
                  </text>
                </g>
              );
            })
          : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", opacity: p(f, anual, anual + 8) * (1 - p(f, total - 6, total)) }}>
        <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 110, color: C.amarillo, lineHeight: 1 }}>{num(canon.nuevo)} €</div>
        <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 44, color: C.blanco }}>CADA AÑO</div>
        <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.8)", marginTop: 8 }}>Canon por la explotación del conjunto de los servicios</div>
      </div>
      {/* Diez anualidades */}
      {f >= total - 4 ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1010, opacity: p(f, total - 4, total + 4) * (1 - final) }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
            {Array.from({ length: canon.anos }, (_, i) => (
              <div key={i} style={{ height: 70, borderRadius: 10, background: i < anos ? C.amarillo : "rgba(255,255,255,0.12)", color: C.marino, fontFamily: F.titular, fontWeight: 900, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${i < anos ? 1 : 0.92})` }}>
                {i < anos ? `AÑO ${i + 1}` : ""}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, textAlign: "center", fontFamily: F.titular, fontWeight: 900, fontSize: 90, color: C.blanco, fontVariantNumeric: "tabular-nums" }}>{num(contador)} €</div>
        </div>
      ) : null}
      {final > 0 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ textAlign: "center", transform: `scale(${final})` }}>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 150, color: C.amarillo, lineHeight: 1 }}>{num(canon.nuevo * canon.anos)} €</div>
            <div style={{ fontFamily: F.titular, fontWeight: 900, fontSize: 70, color: C.blanco, lineHeight: 1.05, marginTop: 10 }}>
              DE INGRESOS
              <br />
              PARA LA LÍNEA
            </div>
            <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.8)", marginTop: 26, lineHeight: 1.35, padding: "0 90px" }}>
              Canon contractual de explotación, pagado por la empresa concesionaria durante 10 años.
              <br />
              Contrato administrativo 111/25, cláusula segunda.
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────── 9. Cierre ───────────── */

const Panorama: React.FC<{ readonly f: number }> = ({ f }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="pn-cielo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0A1F66" />
        <stop offset="55%" stopColor="#2D5BD8" />
        <stop offset="100%" stopColor="#F2B36B" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#pn-cielo)" />
    <path d={`M 180 1300 C 300 980 420 820 560 760 C 640 730 700 760 760 900 C 820 1040 900 1180 1000 1300 Z`} fill="#22346E" transform={`translate(0 ${-f * 0.15})`} />
    <path d="M 560 760 C 600 800 620 900 600 1000 L 520 1100 L 460 1000 Z" fill="#2E4384" opacity={0.6} />
    <rect x={0} y={1290} width={1080} height={80} fill="#1F5EFF" opacity={0.6} />
    {Array.from({ length: 22 }, (_, i) => {
      const h = 80 + random(`pn${i}`) * 200;
      const x = i * 52 - 10;
      return (
        <g key={i}>
          <rect x={x} y={1560 - h} width={48} height={h + 400} fill="#0B1C55" />
          {Array.from({ length: Math.floor(h / 40) }, (_, j) => (
            <rect key={j} x={x + 10} y={1580 - h + j * 40} width={10} height={14} fill={C.amarillo} opacity={random(`v${i}-${j}`) > 0.45 ? 0.85 : 0.15} />
          ))}
        </g>
      );
    })}
  </svg>
);

export const Cierre: React.FC<Props> = ({ d, w }) => {
  const f = useCurrentFrame();
  const datos = useDatos();
  const voz = w(0, undefined, 0);
  const finVoz = w(0, "ciudad?", 0.5);
  const aparca = p(f, 0, 40, Easing.out(Easing.cubic));
  const sube = p(f, 34, 90, Easing.inOut(Easing.cubic));
  const pan = p(f, 80, 104);
  const pos = enRuta([[392, 424], [446, 463], [462, 474]], aparca);
  const cam = mezclaCam({ x: 450, y: 465, z: 5.5 }, MAPA_COMPLETO, sube);
  const logo = p(f, finVoz, finVoz + 20, salto);
  const curva = p(f, finVoz + 6, finVoz + 40);
  return (
    <AbsoluteFill style={{ backgroundColor: C.marino }}>
      <Fondo />
      {pan < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - pan }}>
          <Mapa cam={cam} cy={820} capas={[{ id: "verde" }, { id: "azul", op: 0.5 }, { id: "frontera", op: 0.5 }, { id: "sector", op: 0.6 }, { id: "zbe", op: 0.6 }]}>
            <Coche x={pos.x} y={pos.y - 6} ang={pos.ang} s={0.3} luces />
          </Mapa>
        </AbsoluteFill>
      ) : null}
      {pan > 0 ? (
        <AbsoluteFill style={{ opacity: pan * (1 - logo * 0.6) }}>
          <Panorama f={f} />
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", left: 80, right: 80, top: 240, opacity: p(f, voz + 6, voz + 16) * (1 - logo) }}>
        <Cinetico texto={datos.pregunta.replace("prioridad", "*prioridad")} f={f} en={voz + 6} size={86} acento={C.amarillo} paso={3} />
      </div>
      {logo > 0 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <svg width={900} height={300} viewBox="0 0 900 300" style={{ position: "absolute", top: 640 }}>
            <path d="M 40 260 C 260 250 360 60 470 40 C 560 30 600 120 660 200 C 720 260 800 262 860 262" fill="none" stroke={C.azul} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curva} />
          </svg>
          <div style={{ transform: `scale(${logo})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, marginTop: 220 }}>
            <Img src={MARCA.logo} style={{ width: 660 }} />
            <div style={{ fontFamily: F.rotulo, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.blanco, opacity: p(f, finVoz + 12, finVoz + 24) }}>LA INFORMACIÓN DE TU CIUDAD</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export { suave, interpolate };
