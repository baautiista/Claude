/**
 * Sistema de vida de La Línea City: módulo de autoridad (servidor y modo local).
 *
 * Trabajos por encargos con pasos reales en el mapa (ir, hablar, decidir), profesiones con
 * rangos y reputación, vecinos con rutinas y confianza, historias con decisiones, proyectos de
 * barrio, eventos, objetivos semanales, tienda, vehículos, negocios, grupos e intercambios.
 *
 * Todo lo que mueve dinero, experiencia o propiedad se valida aquí: el cliente solo pide la
 * operación. Las posiciones se comprueban con la última posición del jugador en la ciudad y con
 * un tiempo mínimo de desplazamiento entre pasos.
 */
import { definirModulo, type Extra } from "../modulos.ts";
import { ErrorJuego, type Contexto, type Jugador, type Servicio } from "../servicio.ts";
import { azar, hashTexto } from "../hogar/datos.ts";
import { unidades } from "../hogar/hogar.ts";
import {
  ARTICULOS, articulo, BARRIOS_VIDA, BASE_BARRIOS, CLIENTES, dondeEsta, etapaAmistad, lugar, lugares, MEJORAS_NEGOCIO, OBJETOS_ENCARGO, PERSONAL, PLANES,
  profesion, PROFESIONES, proyecto, PROYECTOS, RANGOS, RECADOS, REP_RANGO, TEMAS, tipoNegocio, TIPOS_NEGOCIO, vecino, VECINOS, vehiculoDef, VEHICULOS, XP_RANGO,
  type BarrioVida, type LugarVida, type PlantillaEncargo, type Tema,
} from "./catalogos.ts";
import { calendario, efectoHoy, eventosDe, noticiasDelDia } from "./eventos.ts";
import { HISTORIAS, historia, type Consecuencia } from "./historias.ts";
import { anotarMovimiento, local, locales, nuevoNegocio, simular, type DocLocal, type Local } from "./negocios.ts";
import { DESBLOQUEOS, LOGROS, maxMejoraNegocio, maxNegocios, nivelDeXP, progresoXP, TITULOS_NIVEL, type Estadistica } from "./progresion.ts";
import { climaDe, fechaDe, NOMBRE_CIELO, NOMBRE_VIENTO, nombreDia, nombreMes, rngDia } from "./tiempo.ts";

const fallo = (codigo: string, mensaje: string): never => {
  throw new ErrorJuego(codigo, mensaje);
};
const ent = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : NaN);
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "");

/* ── Documentos ─────────────────────────────────────────────────────── */

interface PasoActivo {
  tipo: "ir" | "hablar" | "decidir";
  texto: string;
  x?: number;
  y?: number;
  sitio?: string;
  npc?: string;
  opciones?: { texto: string; rep: number; extra?: number; confianza?: number; resultado: string }[];
  hecho?: boolean;
  eleccion?: number;
}

interface EncargoActivo {
  id: string;
  oferta: string;
  profesion: string | null;
  titulo: string;
  texto: string;
  pasos: PasoActivo[];
  paso: number;
  pago: number;
  xp: number;
  rep: number;
  extra: number;
  aceptado: number;
  tUlt: number;
  posUlt: [number, number] | null;
  resultados: string[];
}

interface Contrato {
  xp: number;
  rep: number;
  rango: number;
  desde: number;
  hechos: number;
  historial: { t: number; titulo: string; pago: number; rep: number }[];
}

interface Relacion {
  conf: number;
  conocido: boolean;
  temas: Partial<Record<Tema, string>>;
  charla?: string;
  regalo?: string;
  plan?: string;
  /** Plan aceptado pendiente de acudir. */
  cita?: { plan: string; fecha: string } | null;
  planes: number;
  romance: 0 | 1 | 2;
  romanceBloqueo?: string;
  temasGustados: number;
}

interface EstadoHistoria {
  etapa: number;
  paso: number;
  decisiones: Record<string, string>;
  inicio: number;
  fin?: number;
  /** Encargos completados al empezar la etapa (para los pasos de «encargos»). */
  base: number;
  pagado?: Record<string, boolean>;
}

interface Vehiculo {
  id: string;
  tipo: string;
  x: number;
  y: number;
  enUso: boolean;
  garaje: boolean;
  comprado: number;
  pagadoHasta: number;
}

export interface VidaDoc {
  v: 1;
  creado: number;
  profesion: string | null;
  contratos: Record<string, Contrato>;
  encargos: EncargoActivo[];
  tomadas: Record<string, string>;
  hoy: { fecha: string; encargos: number; recados: number; ganado: number };
  relaciones: Record<string, Relacion>;
  historias: Record<string, EstadoHistoria>;
  cambiosVecinos: Record<string, { lugar?: LugarVida; profesion?: string; nota?: string }>;
  marcas: Record<string, string>;
  stats: Partial<Record<Estadistica, number>>;
  logros: Record<string, number>;
  titulo: string | null;
  eventos: Record<string, number>;
  semana: { lunes: string; base: Partial<Record<Estadistica, number>>; reclamados: Record<string, boolean> };
  objetos: Record<string, number>;
  vehiculos: Vehiculo[];
  visitados: Record<string, boolean>;
  jornadas: Record<string, string>;
  grupo: string | null;
  aportadoHoy: { fecha: string; n: number };
  trayectoria: { t: number; texto: string }[];
}

interface MundoDoc {
  proyectos: Record<string, { puntos: number; aportes: Record<string, number>; completado?: string; inicio: number }>;
  barrios: Record<string, { puntos: number; jornadas: number; participantes: Record<string, number> }>;
  marcas: Record<string, { por: string; fecha: string }>;
  noticias: { fecha: string; seccion: string; titular: string; texto: string; ficticia: true }[];
}

interface Grupo {
  nombre: string;
  lider: string;
  miembros: string[];
  invitados: string[];
  creado: number;
  aportado: number;
}

interface Intercambio {
  de: string;
  a: string;
  ofrece: { dinero: number; articulo?: string; n?: number };
  pide: { dinero: number; articulo?: string; n?: number };
  estado: "pendiente" | "aceptado" | "rechazado" | "cancelado";
  t: number;
}

const MAX_ENCARGOS_DIA = 10;
const MAX_RECADOS_DIA = 4;
const MAX_ACTIVOS = 2;
const RADIO = 40;
/** Velocidad máxima creíble entre pasos (m/s): coche por ciudad. */
const VEL_MAX = 16;

const OBJETIVOS_SEMANA: { id: string; texto: string; stat: Estadistica; meta: number; xp: number; dinero: number }[] = [
  { id: "trabajos", texto: "Completa 5 trabajos", stat: "encargos", meta: 5, xp: 30, dinero: 20 },
  { id: "charlas", texto: "Charla con vecinos 6 veces", stat: "charlas", meta: 6, xp: 25, dinero: 10 },
  { id: "aportar", texto: "Aporta 60 puntos a proyectos vecinales", stat: "aportado", meta: 60, xp: 30, dinero: 10 },
  { id: "eventos", texto: "Participa en 2 eventos", stat: "eventos", meta: 2, xp: 25, dinero: 10 },
  { id: "regalos", texto: "Haz 2 regalos", stat: "regalos", meta: 2, xp: 20, dinero: 5 },
  { id: "jornadas", texto: "Haz una jornada vecinal", stat: "jornadasVecinales", meta: 1, xp: 25, dinero: 10 },
  { id: "ventas", texto: "Vende 30 artículos en tu negocio", stat: "ventasNegocio", meta: 30, xp: 35, dinero: 0 },
  { id: "lugares", texto: "Visita 3 lugares nuevos", stat: "lugaresVisitados", meta: 3, xp: 20, dinero: 5 },
];

/** Respuestas de los vecinos por tema (con contexto del día). */
const RESPUESTAS: Record<Tema, string[]> = {
  barrio: ["En {barrio} todo el mundo sabe todo de todo el mundo. Para lo bueno y para lo otro.", "El barrio ha cambiado mucho, pero la gente sigue saludando por la calle."],
  trabajo: ["El trabajo da para vivir, que no es poco.", "Hoy ha sido de esos días que no paras ni para beber agua."],
  familia: ["La familia es lo primero. Lo segundo también.", "Mi madre decía que la mesa grande se llena sola."],
  futbol: ["Si la Balona gana el domingo, esta semana invito yo.", "El fútbol aquí no es un deporte: es tema de conversación de lunes a viernes."],
  mar: ["Con {viento} hoy el mar está {mar}.", "Al que madruga, el levante le despeina."],
  historia: ["Antes por aquí pasaban más bicis que coches. Y más gente con prisa hacia la Verja.", "Mi abuelo contaba que esta calle era de tierra."],
  comida: ["Unas tortillitas de camarones bien finas arreglan cualquier día.", "En casa hoy toca berza. Si te pasas, hay para ti."],
  planes: ["Me gustaría montar algo mío algún día. Un sitio pequeño, con alma.", "Planes tengo muchos; tiempo, poco."],
  musica: ["Ponme una copla y se me olvida todo.", "Camarón salió de por aquí cerca, en la Isla. Pero aquí se le quiere igual."],
};

definirModulo((s: Servicio) => {
  const bd = s.bd;
  const ahora = () => s.reloj();
  const hoy = () => fechaDe(ahora());

  /* ── Documentos ─────────────────────────────────────────────────── */

  const nuevaVida = (): VidaDoc => ({
    v: 1, creado: ahora(), profesion: null, contratos: {}, encargos: [], tomadas: {}, hoy: { fecha: "", encargos: 0, recados: 0, ganado: 0 },
    relaciones: {}, historias: {}, cambiosVecinos: {}, marcas: {}, stats: {}, logros: {}, titulo: null, eventos: {},
    semana: { lunes: "", base: {}, reclamados: {} }, objetos: {}, vehiculos: [], visitados: {}, jornadas: {}, grupo: null, aportadoHoy: { fecha: "", n: 0 }, trayectoria: [],
  });
  const vida = (j: string) => {
    const d = bd.leer<VidaDoc>("vidas", j) ?? nuevaVida();
    const f = hoy();
    if (d.hoy.fecha !== f.clave) {
      d.hoy = { fecha: f.clave, encargos: 0, recados: 0, ganado: 0 };
      // Las ofertas tomadas solo importan el día en que se publicaron.
      for (const [k, fecha] of Object.entries(d.tomadas)) if (fecha !== f.clave) delete d.tomadas[k];
    }
    if (d.semana.lunes !== f.lunes) d.semana = { lunes: f.lunes, base: { ...d.stats }, reclamados: {} };
    return d;
  };
  const guardar = (j: string, d: VidaDoc) => bd.escribir("vidas", j, d);
  const mundo = (): MundoDoc => bd.leer<MundoDoc>("mundo", "ciudad") ?? { proyectos: {}, barrios: {}, marcas: {}, noticias: [] };
  const guardarMundo = (m: MundoDoc) => bd.escribir("mundo", "ciudad", m);

  const sumar = (d: VidaDoc, k: Estadistica, n: number) => {
    d.stats[k] = (d.stats[k] ?? 0) + n;
  };
  const anotar = (d: VidaDoc, t: string) => {
    d.trayectoria.unshift({ t: ahora(), texto: t });
    if (d.trayectoria.length > 80) d.trayectoria.length = 80;
  };

  const darXP = (j: string, n: number) => {
    if (n <= 0) return;
    const jug = s.jugador(j);
    const antes = jug.nivel;
    jug.xp += n;
    jug.nivel = nivelDeXP(jug.xp);
    bd.escribir("jugadores", j, jug);
    s.avisar(j, { t: "xp", xp: jug.xp, ganada: n, nivel: jug.nivel, sube: jug.nivel > antes });
  };
  const nivelDe = (j: string) => s.jugador(j).nivel;

  /** Ingreso o gasto validado: pasa por el libro de operaciones. */
  const cobrar = (j: string, d: VidaDoc, n: number, motivo: string, detalle: string) => {
    if (n === 0) return s.jugador(j).dinero;
    const saldo = s.mover(j, n, motivo, detalle);
    if (n > 0) sumar(d, "ganado", n);
    else sumar(d, "gastado", -n);
    return saldo;
  };

  const revisarLogros = (j: string, d: VidaDoc) => {
    const nuevos: string[] = [];
    for (const l of LOGROS) {
      if (d.logros[l.id]) continue;
      if ((d.stats[l.stat] ?? 0) >= l.meta) {
        d.logros[l.id] = ahora();
        nuevos.push(l.nombre);
        darXP(j, l.xp);
        anotar(d, `Logro: ${l.nombre}`);
        s.avisar(j, { t: "logro", nombre: l.nombre, texto: l.texto, xp: l.xp });
      }
    }
    return nuevos;
  };

  /* ── Posición ───────────────────────────────────────────────────── */

  const posDe = (extra: Extra) => (extra.escena === "ciudad" && extra.pos ? extra.pos : null);
  const dist = (a: readonly [number, number], b: readonly [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function exigirCerca(extra: Extra, x: number, y: number, que: string, radio = RADIO) {
    const p = posDe(extra);
    if (!p) fallo("posicion", "Tienes que estar en la ciudad para hacer esto.");
    const d = dist(p!, [x, y]);
    if (d > radio) fallo("lejos", `Tienes que ir hasta ${que} (estás a ${Math.round(d)} m).`);
    return p!;
  }
  const visitar = (d: VidaDoc, l: string) => {
    if (!d.visitados[l]) {
      d.visitados[l] = true;
      sumar(d, "lugaresVisitados", 1);
    }
  };

  /* ── Vecinos ────────────────────────────────────────────────────── */

  const rel = (d: VidaDoc, npc: string): Relacion =>
    (d.relaciones[npc] ??= { conf: 0, conocido: false, temas: {}, planes: 0, romance: 0, temasGustados: 0, cita: null });
  const subirConf = (d: VidaDoc, npc: string, n: number) => {
    const r = rel(d, npc);
    r.conf = Math.max(0, Math.min(100, r.conf + n));
    if (n > 0) r.conocido = true;
  };
  function dondeVecino(d: VidaDoc, npc: string) {
    const v = vecino(npc) ?? fallo("vecino", "Vecino desconocido.");
    const f = hoy();
    const cambios = Object.fromEntries(Object.entries(d.cambiosVecinos).filter(([, c]) => c.lugar).map(([k, c]) => [k, c.lugar!]));
    const l = lugar(dondeEsta(v!, f.hora, f.semana, cambios));
    return { v: v!, l };
  }

  /* ── Encargos ───────────────────────────────────────────────────── */

  const direcciones = () => unidades().filter((u) => !u.id.startsWith("abuela:"));
  function lugarCercano(x: number, y: number) {
    let mejor = "", dm = Infinity;
    for (const l of Object.values(lugares())) {
      const dd = (l.x - x) ** 2 + (l.y - y) ** 2;
      if (dd < dm) (dm = dd), (mejor = l.nombre);
    }
    return mejor;
  }

  /** Oferta determinista: la misma para todos los jugadores ese día. */
  function oferta(id: string) {
    const [fecha, prof, k] = id.split("|");
    if (!fecha || !prof || k === undefined) return null;
    const r = rngDia(fecha, `${prof}|${k}`);
    const lista: PlantillaEncargo[] = prof === "recado" ? RECADOS : profesion(prof)?.plantillas ?? [];
    if (!lista.length) return null;
    const f = fechaDe(Date.UTC(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8, 10)), 11));
    const validas = lista.filter((p) => !p.dias || p.dias.includes(f.semana));
    const pl = (validas.length ? validas : lista)[Math.floor(r() * (validas.length || lista.length))];
    const dirs = direcciones();
    const u = dirs[Math.floor(r() * dirs.length)];
    const direccion = `${u.nombre} (cerca de ${lugarCercano(u.x, u.y)})`;
    const objeto = OBJETOS_ENCARGO[Math.floor(r() * OBJETOS_ENCARGO.length)];
    const cliente = CLIENTES[Math.floor(r() * CLIENTES.length)];
    const rellena = (t: string) => t.replace("{direccion}", direccion).replace("{objeto}", objeto).replace("{cliente}", cliente);
    let ant: [number, number] = [u.x, u.y];
    const pasos: PasoActivo[] = pl.pasos.map((p) => {
      if (p.tipo === "decidir") return { tipo: "decidir", texto: p.texto, opciones: p.opciones.map((o) => ({ ...o })) };
      const destino = p.tipo === "ir" ? p.destino : p.en;
      const pos: [number, number] = destino === "direccion" ? [u.x, u.y] : destino === "anterior" ? ant : [lugar(destino as LugarVida).x, lugar(destino as LugarVida).y];
      ant = pos;
      const sitio = destino === "direccion" ? direccion : destino === "anterior" ? "el mismo sitio" : lugar(destino as LugarVida).nombre;
      return p.tipo === "ir" ? { tipo: "ir", texto: rellena(p.texto), x: pos[0], y: pos[1], sitio } : { tipo: "hablar", texto: rellena(p.texto), npc: p.con, x: pos[0], y: pos[1], sitio };
    });
    // Pago: rango de la plantilla y un plus por recorrido largo.
    let recorrido = 0;
    const puntos = pasos.filter((p) => p.x !== undefined) as Required<Pick<PasoActivo, "x" | "y">>[];
    for (let i = 1; i < puntos.length; i++) recorrido += Math.hypot(puntos[i].x - puntos[i - 1].x, puntos[i].y - puntos[i - 1].y);
    const pago = Math.round(pl.pago[0] + r() * (pl.pago[1] - pl.pago[0]) + Math.min(10, recorrido / 250));
    return { id, profesion: prof === "recado" ? null : prof, plantilla: pl.id, titulo: pl.titulo, texto: rellena(pl.texto), pasos, pago, xp: pl.xp, nivel: pl.nivel ?? 1, recorrido: Math.round(recorrido) };
  }

  function ofertasHoy(prof: string | null, rango: number) {
    const f = hoy();
    const n = prof ? 4 + (efectoHoy(f, "ofertas") ? 2 : 0) : 3;
    const out = [];
    for (let k = 0; k < n; k++) {
      const o = oferta(`${f.clave}|${prof ?? "recado"}|${k}`);
      if (o && o.nivel <= rango) out.push(o);
    }
    return out;
  }

  const rangoDe = (c: Contrato | undefined) => (c ? c.rango : 0);

  function requisitos(j: string, d: VidaDoc, id: string) {
    const p = profesion(id) ?? fallo("profesion", "Profesión desconocida.");
    const falta: string[] = [];
    if (nivelDe(j) < p!.nivel) falta.push(`Nivel ${p!.nivel}`);
    if (p!.requiere?.profesion) {
      const c = d.contratos[p!.requiere.profesion];
      if (rangoDe(c) < (p!.requiere.nivelProf ?? 1)) falta.push(`${profesion(p!.requiere.profesion)!.nombre}: rango ${RANGOS[(p!.requiere.nivelProf ?? 1) - 1]}`);
    }
    if (p!.requiere?.vehiculo && !d.vehiculos.some((v) => v.tipo === "moto" || v.tipo === "coche")) falta.push("Moto o coche propio");
    if (p!.requiere?.negocio && !negociosDe(j).some((x) => x.doc.negocio?.abierto)) falta.push("Un negocio abierto");
    return falta;
  }

  function ascender(j: string, d: VidaDoc, prof: string) {
    const c = d.contratos[prof];
    while (c.rango < RANGOS.length && c.xp >= XP_RANGO[c.rango] && c.rep >= REP_RANGO[c.rango]) {
      c.rango++;
      sumar(d, "ascensos", 1);
      anotar(d, `Ascenso: ${RANGOS[c.rango - 1]} de ${profesion(prof)!.nombre.toLowerCase()}`);
      s.avisar(j, { t: "aviso", texto: `¡Ascenso! Ahora eres ${RANGOS[c.rango - 1]} (${profesion(prof)!.nombre}).` });
    }
  }

  function completarEncargo(j: string, d: VidaDoc, e: EncargoActivo) {
    const c = e.profesion ? d.contratos[e.profesion] : undefined;
    const multRango = c ? 1 + 0.2 * (c.rango - 1) : 1;
    const bonoRep = c ? 1 + c.rep / 1000 : 1;
    const pago = Math.max(1, Math.round(e.pago * multRango * bonoRep * (1 + e.extra / 100)));
    const sueldo = e.profesion ? profesion(e.profesion)!.sueldo : 0;
    cobrar(j, d, pago, "trabajo", `${e.titulo}${e.profesion ? ` (${profesion(e.profesion)!.nombre})` : ""}`);
    if (sueldo) cobrar(j, d, sueldo, "salario", `Jornada de ${profesion(e.profesion!)!.nombre.toLowerCase()}`);
    darXP(j, e.xp);
    if (c) {
      c.xp += e.xp + Math.max(0, e.rep);
      c.rep = Math.max(0, Math.min(100, c.rep + 2 + e.rep));
      c.hechos++;
      c.historial.unshift({ t: ahora(), titulo: e.titulo, pago: pago + sueldo, rep: e.rep });
      if (c.historial.length > 30) c.historial.length = 30;
      ascender(j, d, e.profesion!);
    }
    d.hoy.ganado += pago + sueldo;
    if (e.profesion) d.hoy.encargos++;
    else d.hoy.recados++;
    sumar(d, "encargos", 1);
    anotar(d, `Trabajo: ${e.titulo} (+${pago + sueldo} €)`);
    d.encargos = d.encargos.filter((x) => x.id !== e.id);
    return { pago, sueldo, xp: e.xp };
  }

  /* ── Historias ──────────────────────────────────────────────────── */

  function aplicar(j: string, d: VidaDoc, c: Consecuencia | undefined, origen: string) {
    if (!c) return;
    if (c.marca) d.marcas[c.marca] = hoy().clave;
    if (c.confianza) for (const [n, v] of Object.entries(c.confianza)) subirConf(d, n, v);
    if (c.vecino) d.cambiosVecinos[c.vecino.id] = { ...d.cambiosVecinos[c.vecino.id], ...c.vecino };
    if (c.dinero) cobrar(j, d, c.dinero, "historia", origen);
    if (c.xp) darXP(j, c.xp);
    if (c.mundo || c.noticia) {
      const m = mundo();
      if (c.mundo && !m.marcas[c.mundo]) m.marcas[c.mundo] = { por: s.jugador(j).nombre, fecha: hoy().clave };
      if (c.noticia) noticia(m, c.noticia.seccion, c.noticia.titular, c.noticia.texto);
      guardarMundo(m);
    }
  }
  const noticia = (m: MundoDoc, seccion: string, titular: string, txt: string) => {
    if (m.noticias.some((n) => n.titular === titular && n.fecha === hoy().clave)) return;
    m.noticias.unshift({ fecha: hoy().clave, seccion, titular, texto: txt, ficticia: true });
    if (m.noticias.length > 40) m.noticias.length = 40;
  };

  function estadoHistorias(d: VidaDoc, nivel: number) {
    return HISTORIAS.map((h) => {
      const e = d.historias[h.id];
      const etapa = e && !e.fin ? h.etapas[e.etapa] : null;
      const paso = etapa ? etapa.pasos[e!.paso] : null;
      let destino: { x: number; y: number; sitio: string } | null = null;
      if (paso && (paso.tipo === "ir" || paso.tipo === "hablar")) {
        const l = lugar(paso.lugar);
        destino = { x: l.x, y: l.y, sitio: l.nombre };
      } else if (!e && nivel >= h.nivel) {
        const p0 = h.etapas[0].pasos[0];
        if (p0.tipo === "hablar" || p0.tipo === "ir") {
          const l = lugar(p0.lugar);
          destino = { x: l.x, y: l.y, sitio: l.nombre };
        }
      }
      return {
        id: h.id, titulo: h.titulo, resumen: h.resumen, protagonista: vecino(h.protagonista)?.nombre ?? h.protagonista, nivel: h.nivel,
        disponible: nivel >= h.nivel, estado: !e ? "nueva" : e.fin ? "terminada" : "en curso",
        etapa: e ? Math.min(e.etapa + 1, h.etapas.length) : 0, etapas: h.etapas.length,
        etapaTitulo: etapa?.titulo ?? null, etapaTexto: etapa?.texto ?? null,
        paso: paso ? { ...paso, i: e!.paso, de: etapa!.pasos.length } : null,
        hechas: e ? h.etapas.slice(0, e.fin ? h.etapas.length : e.etapa).map((x) => x.titulo) : [],
        decisiones: e?.decisiones ?? {}, destino,
        recompensa: h.recompensa,
      };
    });
  }

  /* ── Barrios y proyectos ────────────────────────────────────────── */

  function proyectosActivos(m: MundoDoc) {
    const out: typeof PROYECTOS = [];
    for (const b of Object.keys(BARRIOS_VIDA) as BarrioVida[]) {
      const del = PROYECTOS.filter((p) => p.barrio === b).sort((a, c) => a.orden - c.orden);
      const activo = del.find((p) => !m.proyectos[p.id]?.completado);
      if (activo) out.push(activo);
    }
    return out;
  }

  function indicadores(m: MundoDoc) {
    const negociosPorBarrio: Record<string, number> = {};
    for (const l of bd.listar<DocLocal>("locales", (x) => !!x.negocio?.abierto)) {
      const loc = local(l.id);
      if (loc) negociosPorBarrio[loc.barrio] = (negociosPorBarrio[loc.barrio] ?? 0) + 1;
    }
    return (Object.keys(BARRIOS_VIDA) as BarrioVida[]).map((b) => {
      const base = BASE_BARRIOS[b];
      const hechos = PROYECTOS.filter((p) => p.barrio === b && m.proyectos[p.id]?.completado);
      const extra = (ind: string) => hechos.filter((p) => p.mejora.indicador === ind).length * 12;
      const mb = m.barrios[b] ?? { puntos: 0, jornadas: 0, participantes: {} };
      const comercial = Math.min(100, base.comercial + extra("comercial") + (negociosPorBarrio[b] ?? 0) * 4);
      const vecinal = Math.min(100, base.vecinal + extra("vecinal") + Math.min(20, Math.floor(mb.jornadas / 3)));
      const verde = Math.min(100, base.verde + extra("verde") + (m.marcas.jardinVelada && b === "poniente" ? 8 : 0));
      const servicios = Math.min(100, base.servicios + extra("servicios"));
      const participacion = Object.keys(mb.participantes).length;
      return {
        id: b, nombre: BARRIOS_VIDA[b], comercial, vecinal, verde, servicios,
        reputacion: Math.round((comercial + vecinal + verde + servicios) / 4 + Math.min(10, mb.puntos / 300)),
        participacion, puntos: mb.puntos, jornadas: mb.jornadas, mejoras: hechos.map((p) => p.mejora.rotulo), negocios: negociosPorBarrio[b] ?? 0,
      };
    });
  }

  function aportarPuntos(j: string, d: VidaDoc, pid: string, puntos: number, jornada: boolean) {
    const p = proyecto(pid) ?? fallo("proyecto", "Proyecto desconocido.");
    const m = mundo();
    if (!proyectosActivos(m).some((x) => x.id === pid)) fallo("proyecto", "Ese proyecto no está abierto ahora.");
    const f = hoy();
    const mult = efectoHoy(f, "retoBarrios") ? 1.5 : 1;
    const pts = Math.round(puntos * mult);
    const pr = (m.proyectos[pid] ??= { puntos: 0, aportes: {}, inicio: ahora() });
    pr.puntos += pts;
    pr.aportes[j] = (pr.aportes[j] ?? 0) + pts;
    const mb = (m.barrios[p!.barrio] ??= { puntos: 0, jornadas: 0, participantes: {} });
    mb.puntos += pts;
    mb.participantes[j] = (mb.participantes[j] ?? 0) + pts;
    if (jornada) mb.jornadas++;
    sumar(d, "aportado", pts);
    if (d.grupo) {
      const g = bd.leer<Grupo>("grupos", d.grupo);
      if (g) bd.escribir("grupos", d.grupo, { ...g, aportado: g.aportado + pts });
    }
    let completado = false;
    if (pr.puntos >= p!.meta && !pr.completado) {
      pr.completado = f.clave;
      completado = true;
      noticia(m, "BARRIOS", `Los vecinos de ${BARRIOS_VIDA[p!.barrio]} completan «${p!.nombre}»`, `${p!.mejora.rotulo}. Mejora ficticia del juego, hecha con las aportaciones de ${Object.keys(pr.aportes).length} jugadores.`);
      for (const quien of Object.keys(pr.aportes)) s.avisar(quien, { t: "aviso", texto: `¡Proyecto terminado! ${p!.nombre}.` });
    }
    guardarMundo(m);
    return { puntos: pts, total: pr.puntos, meta: p!.meta, completado };
  }

  /* ── Negocios ───────────────────────────────────────────────────── */

  const offsetMadrid = (t: number) => (((fechaDe(t).hora - new Date(t).getUTCHours()) + 24) % 24) * 3600_000;
  const claveDia = (t: number) => fechaDe(t).clave;
  const negociosDe = (j: string) =>
    bd.listar<DocLocal>("locales", (x) => x.titular === j || !!x.negocio?.socios.includes(j)).map((doc) => ({ id: doc.id, doc, loc: local(doc.id)! })).filter((x) => x.loc);

  function atraccion(l: Local) {
    const ind = indicadores(mundo()).find((b) => b.id === l.barrio)!;
    const f = hoy();
    return (0.7 + ind.comercial / 200) * (efectoHoy(f, "descuentos") || efectoHoy(f, "mercadillo") ? 1.1 : 1) * (eventosDe(f).some((e) => e.decoracion) ? 1.08 : 1);
  }

  /** Alquiler diario del local; si no se puede pagar, se pierde el local. */
  function cobrarAlquilerLocal(id: string, doc: DocLocal, l: Local) {
    if (doc.modo !== "alquiler") return doc;
    let pagado = doc.pagadoHasta ?? ahora();
    const DIA = 86400_000;
    try {
      bd.transaccion(() => {
        let dias = 0;
        while (pagado < ahora() && dias < 14) {
          s.mover(doc.titular, -l.alquiler, "alquiler", `Alquiler diario: ${l.nombre}`);
          pagado += DIA;
          dias++;
        }
        doc.pagadoHasta = pagado;
        bd.escribir("locales", id, { ...doc, id: undefined });
      });
    } catch {
      bd.borrar("locales", id);
      s.avisar(doc.titular, { t: "aviso", texto: `Has perdido el alquiler de ${l.nombre} por falta de pago.` });
      return null;
    }
    return doc;
  }

  function negocioAl(j: string, id: string, permiso: "ver" | "gestionar" | "dueno") {
    const loc = local(id) ?? fallo("local", "Local inexistente.");
    let doc = bd.leer<DocLocal>("locales", id);
    if (!doc) fallo("local", "Ese local no tiene dueño.");
    doc = cobrarAlquilerLocal(id, doc!, loc!);
    if (!doc) fallo("local", "El local ya no es tuyo.");
    const esDueno = doc!.titular === j;
    const esSocio = !!doc!.negocio?.socios.includes(j);
    if (permiso === "dueno" && !esDueno) fallo("permiso", "Solo el titular puede hacer esto.");
    if (permiso === "gestionar" && !esDueno && !esSocio) fallo("permiso", "No gestionas este negocio.");
    if (doc!.negocio) {
      const antes = doc!.negocio.ventas;
      simular(doc!.negocio, loc!, ahora(), atraccion(loc!), offsetMadrid, claveDia);
      const vendidas = doc!.negocio.ventas - antes;
      if (vendidas > 0) {
        const dv = vida(doc!.titular);
        sumar(dv, "ventasNegocio", vendidas);
        revisarLogros(doc!.titular, dv);
        guardar(doc!.titular, dv);
      }
      bd.escribir("locales", id, { ...doc, id: undefined });
    }
    return { loc: loc!, doc: doc!, esDueno };
  }

  const fichaNegocio = (loc: Local, doc: DocLocal, j: string) => {
    const n = doc.negocio;
    const tn = n ? tipoNegocio(n.tipo) : null;
    return {
      local: loc, titular: s.bd.leer<Jugador>("jugadores", doc.titular)?.nombre ?? "?", tuyo: doc.titular === j, modo: doc.modo,
      negocio: n && tn ? {
        ...n, tipoNombre: tn.nombre, horario: tn.horario, mantenimiento: tn.mantenimiento,
        productos: tn.productos.map((p) => ({ ...p, stock: n.stock[p.id] ?? 0, precioActual: n.precios[p.id] ?? p.precio })),
        mejoraNombre: MEJORAS_NEGOCIO[n.mejora - 1].nombre, siguienteMejora: MEJORAS_NEGOCIO[n.mejora] ?? null,
        personalNombres: n.personal.map((p) => PERSONAL.find((x) => x.id === p)?.nombre ?? p),
        socios: n.socios.map((x) => ({ id: x, nombre: bd.leer<Jugador>("jugadores", x)?.nombre ?? "?" })),
      } : null,
    };
  };

  /* ── Vehículos ──────────────────────────────────────────────────── */

  function cobrarVehiculos(j: string, d: VidaDoc) {
    const SEMANA = 7 * 86400_000;
    for (const v of d.vehiculos) {
      const def = vehiculoDef(v.tipo);
      if (!def?.mantenimiento) continue;
      while (v.pagadoHasta < ahora()) {
        try {
          bd.transaccion(() => cobrar(j, d, -def.mantenimiento * 7, "vehiculo", `Seguro y mantenimiento semanal: ${def.nombre}`));
          v.pagadoHasta += SEMANA;
        } catch {
          break; // sin saldo: el vehículo queda parado hasta pagar
        }
      }
    }
  }

  /* ── Idempotencia ───────────────────────────────────────────────── */

  function unaVez<R>(j: string, clave: unknown, fn: () => R): R {
    const k = typeof clave === "string" && /^[A-Za-z0-9_-]{6,64}$/.test(clave) ? `${j}|${clave}` : null;
    if (k) {
      const prev = bd.leer<{ r: R; t: number }>("idempotencia", k);
      if (prev) return prev.r;
    }
    const r = fn();
    if (k) bd.escribir("idempotencia", k, { r, t: ahora() });
    return r;
  }

  /* ── Estado completo (Mi vida / Mi día) ─────────────────────────── */

  function estado(j: string) {
    const d = vida(j);
    cobrarVehiculos(j, d);
    const jug = s.jugador(j);
    const f = hoy();
    const clima = climaDe(f.clave);
    const m = mundo();
    const prog = progresoXP(jug.xp);
    const eventos = eventosDe(f).map((e) => ({ ...e, hecho: !!d.eventos[e.id], ahora: f.hora >= e.horas[0] && f.hora < e.horas[1] }));
    const vecinos = VECINOS.map((v) => {
      const r = d.relaciones[v.id];
      const { l } = dondeVecino(d, v.id);
      const cambio = d.cambiosVecinos[v.id];
      return {
        id: v.id, nombre: v.nombre, edad: v.edad, rol: cambio?.nota ?? v.rol, profesion: cambio?.profesion ?? v.profesion, personalidad: v.personalidad,
        barrio: BARRIOS_VIDA[v.barrio], lugar: l.id, lugarNombre: l.nombre, x: l.x, y: l.y,
        conf: r?.conf ?? 0, conocido: !!r?.conocido, etapa: etapaAmistad(r?.conf ?? 0), romance: r?.romance ?? 0, romanceable: !!v.romance,
        charlaHoy: r?.charla === f.clave, regaloHoy: r?.regalo === f.clave, cita: r?.cita ?? null,
        gusta: r?.conocido && (r.conf >= 20) ? v.gusta.map((t) => TEMAS[t]) : [], relaciones: v.relaciones,
        piel: v.piel, pelo: v.pelo, ropa: v.ropa,
      };
    });
    const rango = (p: string) => rangoDe(d.contratos[p]);
    const ofertas = [
      ...(d.profesion ? ofertasHoy(d.profesion, rango(d.profesion)) : []),
      ...ofertasHoy(null, 1),
    ].map((o) => ({ ...o, tomada: !!d.tomadas[o.id] }));
    const proyectos = proyectosActivos(m).map((p) => {
      const pr = m.proyectos[p.id];
      const l = lugar(p.lugar);
      return { ...p, barrioNombre: BARRIOS_VIDA[p.barrio], lugarNombre: l.nombre, x: l.x, y: l.y, puntos: pr?.puntos ?? 0, tuyo: pr?.aportes[j] ?? 0, aportantes: Object.keys(pr?.aportes ?? {}).length, jornadaHoy: d.jornadas[p.id] === f.clave };
    });
    const mejoras = PROYECTOS.filter((p) => m.proyectos[p.id]?.completado).map((p) => {
      const l = lugar(p.lugar);
      return { id: p.id, rotulo: p.mejora.rotulo, modelo: p.mejora.modelo, x: l.x, y: l.y, fecha: m.proyectos[p.id].completado };
    });
    const semanal = OBJETIVOS_SEMANA.filter((_, i) => (hashTexto(f.lunes + i) % 8) < 4 || i < 2).slice(0, 4).map((o) => ({
      ...o, progreso: Math.min(o.meta, (d.stats[o.stat] ?? 0) - (d.semana.base[o.stat] ?? 0)), reclamado: !!d.semana.reclamados[o.id],
    }));
    const negocios = negociosDe(j).map(({ loc, doc }) => ({ id: loc.id, nombre: doc.negocio?.nombre ?? loc.nombre, tipo: doc.negocio ? tipoNegocio(doc.negocio.tipo)?.nombre : null, abierto: !!doc.negocio?.abierto, caja: doc.negocio?.caja ?? 0, x: loc.x, y: loc.y, tuyo: doc.titular === j, modo: doc.modo }));
    const viviendas = bd.listar<{ titular: string; modo: string }>("inmuebles", (x) => x.titular === j).map((x) => {
      const u = unidades().find((q) => q.id === x.id);
      return { id: x.id, nombre: u?.nombre ?? "Vivienda", modo: x.modo, x: u?.x ?? 0, y: u?.y ?? 0 };
    });
    const noticiasHoy = noticiasDelDia(f, { viento: NOMBRE_VIENTO[clima.viento], max: clima.max, barrios: Object.values(BARRIOS_VIDA), vecinos: VECINOS.map((v) => v.nombre), lugares: Object.values(lugares()).map((l) => l.nombre) });
    const historias = estadoHistorias(d, jug.nivel);
    const sugerencias: string[] = [];
    const ev = eventos.find((e) => !e.hecho);
    if (ev) sugerencias.push(`${ev.nombre}: ${ev.objetivo} (${ev.horas[0]}:00–${ev.horas[1]}:00)`);
    const enCurso = historias.find((h) => h.estado === "en curso") ?? historias.find((h) => h.estado === "nueva" && h.disponible);
    if (enCurso?.paso) sugerencias.push(`Historia «${enCurso.titulo}»: ${enCurso.paso.texto}`);
    else if (enCurso) sugerencias.push(`Nueva historia disponible: «${enCurso.titulo}»`);
    const vecinoHoy = vecinos.filter((v) => !v.charlaHoy)[hashTexto(f.clave) % vecinos.filter((v) => !v.charlaHoy).length || 0];
    if (vecinoHoy) sugerencias.push(`${vecinoHoy.nombre} está ahora en ${vecinoHoy.lugarNombre}. Pasa a saludar.`);
    if (!d.profesion) sugerencias.push("Aún no tienes trabajo: elige una profesión en Trabajos.");
    guardar(j, d);
    return {
      perfil: { id: j, nombre: jug.nombre, nivel: jug.nivel, xp: jug.xp, progreso: prog, dinero: jug.dinero, titulo: d.titulo ?? TITULOS_NIVEL.filter(([n]) => jug.nivel >= n).slice(-1)[0][1] },
      fecha: { ...f, nombreDia: nombreDia(f.semana), nombreMes: nombreMes(f.mes) },
      clima: { ...clima, cieloNombre: NOMBRE_CIELO[clima.cielo], vientoNombre: NOMBRE_VIENTO[clima.viento] },
      eventos, calendario: calendario(f, 7, (k) => fechaDe(Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)), 11))),
      profesion: d.profesion,
      profesiones: PROFESIONES.map((p) => {
        const c = d.contratos[p.id];
        return {
          id: p.id, nombre: p.nombre, descripcion: p.descripcion, nivel: p.nivel, base: lugar(p.base).nombre, sueldo: p.sueldo,
          faltan: requisitos(j, d, p.id), activa: d.profesion === p.id,
          contrato: c ? { ...c, rangoNombre: RANGOS[c.rango - 1], siguiente: RANGOS[c.rango] ? { nombre: RANGOS[c.rango], xp: XP_RANGO[c.rango], rep: REP_RANGO[c.rango] } : null } : null,
        };
      }),
      ofertas, encargos: d.encargos, hoy: { ...d.hoy, maxEncargos: MAX_ENCARGOS_DIA, maxRecados: MAX_RECADOS_DIA },
      vecinos, historias, proyectos, mejoras, barrios: indicadores(m), marcasMundo: m.marcas,
      noticias: [...m.noticias.slice(0, 8), ...noticiasHoy], semanal, sugerencias,
      negocios, viviendas, vehiculos: d.vehiculos.map((v) => ({ ...v, nombre: vehiculoDef(v.tipo)?.nombre, velocidad: vehiculoDef(v.tipo)?.velocidad, modelo: vehiculoDef(v.tipo)?.modelo, parado: v.pagadoHasta < ahora() })),
      objetos: Object.entries(d.objetos).map(([id, n]) => ({ id, n, nombre: articulo(id)?.nombre ?? id, tipo: articulo(id)?.tipo })),
      grupo: d.grupo ? { id: d.grupo, ...bd.leer<Grupo>("grupos", d.grupo) } : null,
      intercambios: bd.listar<Intercambio>("intercambios", (x) => (x.a === j || x.de === j) && x.estado === "pendiente").map((x) => ({ ...x, deNombre: bd.leer<Jugador>("jugadores", x.de)?.nombre, aNombre: bd.leer<Jugador>("jugadores", x.a)?.nombre, mio: x.de === j })),
      logros: LOGROS.map((l) => ({ ...l, conseguido: d.logros[l.id] ?? null, progreso: Math.min(l.meta, d.stats[l.stat] ?? 0) })),
      stats: d.stats, trayectoria: d.trayectoria.slice(0, 20),
      desbloqueos: DESBLOQUEOS.map((x) => ({ ...x, abierto: jug.nivel >= x.nivel })),
      tienda: ARTICULOS.map((a) => ({ ...a, lugarNombre: lugar(a.tienda).nombre, x: lugar(a.tienda).x, y: lugar(a.tienda).y, precioHoy: Math.round(a.precio * (efectoHoy(f, "descuentos") ? 0.85 : 1)), bloqueado: (a.nivel ?? 1) > jug.nivel })),
      vehiculosVenta: VEHICULOS.map((v) => ({ ...v, bloqueado: v.nivel > jug.nivel })),
      tiposNegocio: TIPOS_NEGOCIO.map((t) => ({ id: t.id, nombre: t.nombre, horario: t.horario })),
      limites: { negocios: maxNegocios(jug.nivel), mejora: maxMejoraNegocio(jug.nivel) },
      planes: PLANES.map((p) => ({ ...p, lugarNombre: lugar(p.lugar).nombre })),
      temas: TEMAS,
    };
  }

  /* ── Operaciones ────────────────────────────────────────────────── */

  const yo = (ctx: Contexto) => s.yo(ctx);

  const ops = {
    vidaEstado(ctx: Contexto) {
      return estado(yo(ctx));
    },

    /* Trabajo */
    vidaContratar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const id = texto(a.profesion, 20);
      return bd.transaccion(() => {
        const d = vida(j);
        const falta = requisitos(j, d, id);
        if (falta.length) fallo("requisitos", `Te falta: ${falta.join(", ")}.`);
        d.profesion = id;
        if (!d.contratos[id]) d.contratos[id] = { xp: 0, rep: 30, rango: 1, desde: ahora(), hechos: 0, historial: [] };
        anotar(d, `Contrato de ${profesion(id)!.nombre.toLowerCase()}`);
        guardar(j, d);
        return { profesion: id, contrato: d.contratos[id] };
      });
    },
    vidaDimitir(ctx: Contexto) {
      const j = yo(ctx);
      const d = vida(j);
      if (!d.profesion) fallo("profesion", "No tienes trabajo.");
      anotar(d, `Dejas el trabajo de ${profesion(d.profesion!)!.nombre.toLowerCase()}`);
      d.encargos = d.encargos.filter((e) => e.profesion !== d.profesion);
      d.profesion = null;
      guardar(j, d);
      return { ok: true };
    },
    vidaAceptar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const id = texto(a.oferta, 60);
      return bd.transaccion(() => {
        const d = vida(j);
        const o = oferta(id) ?? fallo("oferta", "Oferta no válida.");
        if (!id.startsWith(hoy().clave + "|")) fallo("oferta", "Esa oferta ya no está publicada.");
        if (d.tomadas[id]) fallo("oferta", "Ya has hecho o aceptado esa oferta hoy.");
        if (d.encargos.length >= MAX_ACTIVOS) fallo("activos", `Puedes llevar como mucho ${MAX_ACTIVOS} trabajos a la vez.`);
        if (o!.profesion) {
          if (d.profesion !== o!.profesion) fallo("profesion", `Necesitas trabajar de ${profesion(o!.profesion)!.nombre.toLowerCase()}.`);
          if (rangoDe(d.contratos[o!.profesion]) < o!.nivel) fallo("rango", "Tu rango aún no alcanza para este encargo.");
          if (d.hoy.encargos >= MAX_ENCARGOS_DIA) fallo("tope", "Por hoy has trabajado bastante: mañana hay más.");
        } else if (d.hoy.recados >= MAX_RECADOS_DIA) fallo("tope", "Por hoy no quedan más recados.");
        d.tomadas[id] = hoy().clave;
        const e: EncargoActivo = {
          id: s.nuevoId("e"), oferta: id, profesion: o!.profesion, titulo: o!.titulo, texto: o!.texto, pasos: o!.pasos, paso: 0,
          pago: o!.pago, xp: o!.xp, rep: 0, extra: 0, aceptado: ahora(), tUlt: ahora(), posUlt: null, resultados: [],
        };
        d.encargos.push(e);
        guardar(j, d);
        return e;
      });
    },
    vidaPaso(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const d = vida(j);
        const e = d.encargos.find((x) => x.id === a.encargo) ?? fallo("encargo", "Trabajo no encontrado.");
        const p = e!.pasos[e!.paso];
        let resultado = "";
        if (p.tipo === "decidir") {
          const i = ent(a.eleccion);
          const op = p.opciones?.[i] ?? fallo("eleccion", "Elige una opción.");
          p.eleccion = i;
          e!.rep += op!.rep;
          e!.extra += op!.extra ?? 0;
          if (op!.confianza) {
            const npc = e!.pasos.find((q) => q.npc)?.npc;
            if (npc) subirConf(d, npc, op!.confianza);
          }
          resultado = op!.resultado;
        } else {
          const pos = exigirCerca(extra, p.x!, p.y!, p.sitio ?? "el destino");
          // Tiempo mínimo de desplazamiento desde el paso anterior.
          if (e!.posUlt) {
            const minimo = dist(e!.posUlt, [p.x!, p.y!]) / VEL_MAX - 3;
            if ((ahora() - e!.tUlt) / 1000 < minimo) fallo("rapido", "Has llegado demasiado rápido: vuelve a intentarlo en unos segundos.");
          }
          e!.posUlt = [p.x!, p.y!];
          visitar(d, p.sitio ?? "");
          void pos;
          if (p.tipo === "hablar" && p.npc) {
            subirConf(d, p.npc, 1);
            const v = vecino(p.npc);
            resultado = v ? `${v.nombre}: «${v.frases[Math.floor(azar(hashTexto(e!.id + e!.paso))() * v.frases.length)]}»` : "";
          } else resultado = "Hecho.";
        }
        p.hecho = true;
        e!.tUlt = ahora();
        e!.resultados.push(resultado);
        e!.paso++;
        let cobro = null;
        if (e!.paso >= e!.pasos.length) cobro = completarEncargo(j, d, e!);
        const logros = revisarLogros(j, d);
        guardar(j, d);
        return { encargo: e, resultado, terminado: !!cobro, cobro, logros, dinero: s.jugador(j).dinero, xp: s.jugador(j).xp, nivel: s.jugador(j).nivel };
      });
    },
    vidaAbandonar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const d = vida(j);
      const e = d.encargos.find((x) => x.id === a.encargo) ?? fallo("encargo", "Trabajo no encontrado.");
      if (e!.profesion && d.contratos[e!.profesion]) d.contratos[e!.profesion].rep = Math.max(0, d.contratos[e!.profesion].rep - 3);
      d.encargos = d.encargos.filter((x) => x.id !== e!.id);
      guardar(j, d);
      return { ok: true };
    },

    /* Vecinos */
    vidaHablar(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      const tema = texto(a.tema, 12) as Tema;
      if (!TEMAS[tema]) fallo("tema", "Tema no válido.");
      return bd.transaccion(() => {
        const d = vida(j);
        const { v, l } = dondeVecino(d, npc);
        exigirCerca(extra, l.x, l.y, `${l.nombre}, donde está ${v.nombre}`, 50);
        const r = rel(d, npc);
        const f = hoy();
        const primera = !r.conocido;
        let delta = 0;
        let nota = "";
        if (primera) {
          delta = 3;
          nota = `Ahora conoces a ${v.nombre}.`;
        }
        if (r.charla === f.clave) nota = "Ya habéis charlado hoy: la confianza se gana con el tiempo.";
        else {
          const ultima = r.temas[tema];
          const reciente = ultima && Math.abs(Date.parse(f.clave) - Date.parse(ultima)) < 3 * 86400_000;
          if (reciente) nota = "De eso ya hablasteis hace poco.";
          else if (v.gusta.includes(tema)) {
            delta += 4;
            r.temasGustados++;
            nota = "Le encanta hablar de esto.";
          } else if (v.disgusta.includes(tema)) {
            delta -= 2;
            nota = "No parece un tema que le guste.";
          } else delta += 1;
          if (efectoHoy(f, "historias") && delta > 0) delta += 1;
          r.charla = f.clave;
          r.temas[tema] = f.clave;
          sumar(d, "charlas", 1);
          darXP(j, 2);
        }
        subirConf(d, npc, delta);
        r.conocido = true;
        const clima = climaDe(f.clave);
        const plantilla = RESPUESTAS[tema][Math.floor(rngDia(f.clave, npc + tema)() * RESPUESTAS[tema].length)];
        const dice = plantilla.replace("{barrio}", BARRIOS_VIDA[v.barrio]).replace("{viento}", NOMBRE_VIENTO[clima.viento].toLowerCase()).replace("{mar}", clima.viento.startsWith("levante") ? "picado" : "como un plato");
        const ev = eventosDe(f)[0];
        const extraFrase = primera ? v.frases[0] : rngDia(f.clave, npc)() < 0.35 ? `Por cierto, hoy hay «${ev.nombre}» en ${ev.lugarNombre}.` : "";
        revisarLogros(j, d);
        guardar(j, d);
        return { dice: [dice, extraFrase].filter(Boolean).join(" "), nota, delta, conf: r.conf, etapa: etapaAmistad(r.conf) };
      });
    },
    vidaRegalar(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      const art = articulo(texto(a.articulo, 24)) ?? fallo("articulo", "Regalo no válido.");
      return bd.transaccion(() => {
        const d = vida(j);
        const { v, l } = dondeVecino(d, npc);
        exigirCerca(extra, l.x, l.y, `${l.nombre}, donde está ${v.nombre}`, 50);
        if ((d.objetos[art!.id] ?? 0) < 1) fallo("objeto", "No tienes ese regalo: cómpralo antes en la tienda.");
        const r = rel(d, npc);
        if (r.regalo === hoy().clave) fallo("regalo", `Ya le has hecho un regalo hoy a ${v.nombre}.`);
        d.objetos[art!.id]--;
        if (!d.objetos[art!.id]) delete d.objetos[art!.id];
        const gusta = art!.categoria && v.regalos.includes(art!.categoria);
        const delta = gusta ? 7 : 2;
        subirConf(d, npc, delta);
        r.regalo = hoy().clave;
        sumar(d, "regalos", 1);
        darXP(j, 3);
        revisarLogros(j, d);
        guardar(j, d);
        return { delta, conf: r.conf, dice: gusta ? `¡Pero bueno! ¿Cómo sabías que me encanta esto?` : "Muchas gracias, qué detalle.", etapa: etapaAmistad(r.conf) };
      });
    },
    vidaProponerPlan(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      const plan = PLANES.find((p) => p.id === a.plan) ?? fallo("plan", "Plan no válido.");
      return bd.transaccion(() => {
        const d = vida(j);
        const { v, l } = dondeVecino(d, npc);
        exigirCerca(extra, l.x, l.y, `${l.nombre}, donde está ${v.nombre}`, 50);
        const r = rel(d, npc);
        if (r.conf < plan!.confianza) {
          guardar(j, d);
          return { acepta: false, dice: `${v.nombre} sonríe: «Todavía nos conocemos poco para eso. Otro día».` };
        }
        if (r.plan === hoy().clave) fallo("plan", `Ya has hecho un plan hoy con ${v.nombre}.`);
        r.cita = { plan: plan!.id, fecha: hoy().clave };
        guardar(j, d);
        return { acepta: true, dice: `«¡Venga! Nos vemos en ${lugar(plan!.lugar).nombre}».`, lugar: lugar(plan!.lugar) };
      });
    },
    vidaAcudirPlan(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      return bd.transaccion(() => {
        const d = vida(j);
        const r = rel(d, npc);
        if (!r.cita || r.cita.fecha !== hoy().clave) fallo("plan", "No tienes ningún plan para hoy con este vecino.");
        const plan = PLANES.find((p) => p.id === r.cita!.plan)!;
        const l = lugar(plan.lugar);
        exigirCerca(extra, l.x, l.y, l.nombre, 50);
        if (plan.coste) cobrar(j, d, -plan.coste, "ocio", `${plan.nombre} con ${vecino(npc)!.nombre}`);
        const delta = plan.efecto + (efectoHoy(hoy(), "social") ? 2 : 0) + (r.romance ? 2 : 0);
        subirConf(d, npc, delta);
        r.plan = hoy().clave;
        r.planes++;
        r.cita = null;
        visitar(d, l.nombre);
        darXP(j, 6);
        anotar(d, `${plan.nombre} con ${vecino(npc)!.nombre}`);
        revisarLogros(j, d);
        guardar(j, d);
        return { delta, conf: r.conf, etapa: etapaAmistad(r.conf), dice: "Ha sido una tarde estupenda." };
      });
    },
    vidaDeclararse(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      return bd.transaccion(() => {
        const d = vida(j);
        const { v, l } = dondeVecino(d, npc);
        if (!v.romance) fallo("romance", `Con ${v.nombre} tienes una amistad, sin más.`);
        exigirCerca(extra, l.x, l.y, `${l.nombre}, donde está ${v.nombre}`, 50);
        const r = rel(d, npc);
        if (r.romance === 2) fallo("romance", "Ya sois pareja.");
        if (r.romanceBloqueo && Date.parse(hoy().clave) < Date.parse(r.romanceBloqueo)) fallo("romance", "Dale tiempo: hace poco que hablasteis de esto.");
        if (r.conf < 60 || r.planes < 2) {
          r.romanceBloqueo = new Date(Date.parse(hoy().clave) + 7 * 86400_000).toISOString().slice(0, 10);
          guardar(j, d);
          return { acepta: false, dice: `${v.nombre}: «Me caes muy bien… pero prefiero que sigamos siendo amigos por ahora».` };
        }
        const compatible = r.temasGustados >= 2;
        if (!compatible) {
          r.romanceBloqueo = new Date(Date.parse(hoy().clave) + 7 * 86400_000).toISOString().slice(0, 10);
          guardar(j, d);
          return { acepta: false, dice: `${v.nombre}: «Creo que aún no nos conocemos tanto. Háblame más de ti».` };
        }
        r.romance = 2;
        subirConf(d, npc, 5);
        darXP(j, 20);
        anotar(d, `Empiezas una relación con ${v.nombre}`);
        guardar(j, d);
        return { acepta: true, dice: `${v.nombre}: «Pensaba que no me lo ibas a decir nunca».` };
      });
    },
    vidaRomper(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const npc = texto(a.npc, 20);
      const d = vida(j);
      const r = rel(d, npc);
      if (r.romance !== 2) fallo("romance", "No tenéis una relación.");
      r.romance = 0;
      r.conf = Math.max(0, r.conf - 15);
      anotar(d, `Terminas la relación con ${vecino(npc)?.nombre}`);
      guardar(j, d);
      return { ok: true };
    },

    /* Historias */
    vidaHistoria(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const h = historia(texto(a.historia, 20)) ?? fallo("historia", "Historia desconocida.");
      return bd.transaccion(() => {
        const d = vida(j);
        if (nivelDe(j) < h!.nivel) fallo("nivel", `Esta historia se abre en el nivel ${h!.nivel}.`);
        let e = d.historias[h!.id];
        if (!e) e = d.historias[h!.id] = { etapa: 0, paso: 0, decisiones: {}, inicio: ahora(), base: d.stats.encargos ?? 0 };
        if (e.fin) fallo("historia", "Ya terminaste esta historia.");
        const etapa = h!.etapas[e.etapa];
        const p = etapa.pasos[e.paso];
        let resultado = "";
        switch (p.tipo) {
          case "ir": {
            const l = lugar(p.lugar);
            exigirCerca(extra, l.x, l.y, l.nombre);
            visitar(d, l.nombre);
            resultado = `Llegas a ${l.nombre}.`;
            break;
          }
          case "hablar": {
            const l = lugar(p.lugar);
            exigirCerca(extra, l.x, l.y, `${l.nombre} (${vecino(p.npc)?.nombre})`);
            subirConf(d, p.npc, 3);
            resultado = `${vecino(p.npc)?.nombre}: «${p.dice}»`;
            break;
          }
          case "pagar":
            cobrar(j, d, -p.cantidad, "historia", `${h!.titulo}: ${p.texto}`);
            resultado = `Aportas ${p.cantidad} €.`;
            break;
          case "objeto":
            if ((d.objetos[p.articulo] ?? 0) < p.n) fallo("objeto", `Te falta: ${p.n} × ${articulo(p.articulo)?.nombre}.`);
            d.objetos[p.articulo] -= p.n;
            if (!d.objetos[p.articulo]) delete d.objetos[p.articulo];
            resultado = `Entregas ${p.n} × ${articulo(p.articulo)?.nombre}.`;
            break;
          case "confianza":
            if ((d.relaciones[p.npc]?.conf ?? 0) < p.min) fallo("confianza", `Necesitas más confianza con ${vecino(p.npc)?.nombre} (${p.min}).`);
            resultado = "Te has ganado su confianza.";
            break;
          case "encargos":
            if ((d.stats.encargos ?? 0) - e.base < p.n) fallo("encargos", `Completa ${p.n - ((d.stats.encargos ?? 0) - e.base)} trabajo(s) más.`);
            resultado = "Trabajo cumplido.";
            break;
          case "decidir": {
            const op = p.opciones.find((o) => o.id === a.eleccion) ?? fallo("eleccion", "Elige una opción.");
            e.decisiones[`${e.etapa}`] = op!.id;
            aplicar(j, d, op!.consecuencia, h!.titulo);
            resultado = op!.resultado;
            break;
          }
        }
        e.paso++;
        let etapaHecha = false;
        let terminada = false;
        if (e.paso >= etapa.pasos.length) {
          etapaHecha = true;
          aplicar(j, d, etapa.al, h!.titulo);
          darXP(j, 15);
          anotar(d, `${h!.titulo}: ${etapa.titulo}`);
          e.etapa++;
          e.paso = 0;
          e.base = d.stats.encargos ?? 0;
          if (e.etapa >= h!.etapas.length) {
            terminada = true;
            e.fin = ahora();
            cobrar(j, d, h!.recompensa.dinero, "historia", `Historia terminada: ${h!.titulo}`);
            darXP(j, h!.recompensa.xp);
            sumar(d, "historias", 1);
            anotar(d, `Historia terminada: ${h!.titulo}`);
          }
        }
        revisarLogros(j, d);
        guardar(j, d);
        return { resultado, etapaHecha, terminada, historia: estadoHistorias(d, nivelDe(j)).find((x) => x.id === h!.id), dinero: s.jugador(j).dinero, xp: s.jugador(j).xp };
      });
    },

    /* Barrios */
    vidaAportar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const cantidad = ent(a.cantidad);
      if (!(cantidad >= 5 && cantidad <= 500)) fallo("cantidad", "Aporta entre 5 y 500 €.");
      return unaVez(j, a.clave, () => bd.transaccion(() => {
        const d = vida(j);
        if (d.aportadoHoy.fecha !== hoy().clave) d.aportadoHoy = { fecha: hoy().clave, n: 0 };
        if (d.aportadoHoy.n + cantidad > 1000) fallo("tope", "Como mucho 1.000 € al día en proyectos.");
        cobrar(j, d, -cantidad, "proyecto", `Aportación: ${proyecto(String(a.proyecto))?.nombre ?? "proyecto"}`);
        d.aportadoHoy.n += cantidad;
        const r = aportarPuntos(j, d, String(a.proyecto), cantidad, false);
        darXP(j, Math.max(1, Math.floor(cantidad / 25)));
        anotar(d, `Aportas ${cantidad} € a «${proyecto(String(a.proyecto))!.nombre}»`);
        revisarLogros(j, d);
        guardar(j, d);
        return { ...r, dinero: s.jugador(j).dinero };
      }));
    },
    vidaJornada(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const pid = texto(a.proyecto, 30);
      const p = proyecto(pid) ?? fallo("proyecto", "Proyecto desconocido.");
      return bd.transaccion(() => {
        const d = vida(j);
        const l = lugar(p!.lugar);
        exigirCerca(extra, l.x, l.y, l.nombre);
        if (d.jornadas[pid] === hoy().clave) fallo("jornada", "Ya has hecho una jornada en este proyecto hoy.");
        d.jornadas[pid] = hoy().clave;
        const pts = 40 * (efectoHoy(hoy(), "jornadaDoble") ? 2 : 1);
        const r = aportarPuntos(j, d, pid, pts, true);
        sumar(d, "jornadasVecinales", 1);
        visitar(d, l.nombre);
        darXP(j, 10);
        anotar(d, `Jornada vecinal: ${p!.nombre}`);
        revisarLogros(j, d);
        guardar(j, d);
        return r;
      });
    },
    vidaClasificacion() {
      const m = mundo();
      const barrios = indicadores(m).sort((x, y) => y.puntos - x.puntos);
      const jugadores = new Map<string, number>();
      for (const pr of Object.values(m.proyectos)) for (const [k, v] of Object.entries(pr.aportes)) jugadores.set(k, (jugadores.get(k) ?? 0) + v);
      return {
        barrios,
        jugadores: [...jugadores].sort((x, y) => y[1] - x[1]).slice(0, 15).map(([id, puntos]) => ({ id, nombre: bd.leer<Jugador>("jugadores", id)?.nombre ?? "?", puntos })),
        grupos: bd.listar<Grupo>("grupos").sort((x, y) => y.aportado - x.aportado).slice(0, 10).map((g) => ({ id: g.id, nombre: g.nombre, aportado: g.aportado, miembros: g.miembros.length })),
      };
    },

    /* Eventos y semana */
    vidaParticipar(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const f = hoy();
      const ev = eventosDe(f).find((e) => e.id === a.evento) ?? fallo("evento", "Ese evento no es de hoy.");
      return bd.transaccion(() => {
        const d = vida(j);
        if (d.eventos[ev!.id]) fallo("evento", "Ya participaste en este evento.");
        if (f.hora < ev!.horas[0] || f.hora >= ev!.horas[1]) fallo("horario", `Este evento es de ${ev!.horas[0]}:00 a ${ev!.horas[1]}:00 (hora de La Línea).`);
        exigirCerca(extra, ev!.x, ev!.y, ev!.lugarNombre, 60);
        d.eventos[ev!.id] = ahora();
        sumar(d, "eventos", 1);
        visitar(d, ev!.lugarNombre);
        if (ev!.recompensa.dinero) cobrar(j, d, ev!.recompensa.dinero, "evento", ev!.nombre);
        darXP(j, ev!.recompensa.xp);
        anotar(d, `Evento: ${ev!.nombre}`);
        revisarLogros(j, d);
        guardar(j, d);
        return { ok: true, recompensa: ev!.recompensa };
      });
    },
    vidaReclamar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const d = vida(j);
        const o = OBJETIVOS_SEMANA.find((x) => x.id === a.objetivo) ?? fallo("objetivo", "Objetivo desconocido.");
        if (d.semana.reclamados[o!.id]) fallo("objetivo", "Ya lo has reclamado esta semana.");
        if ((d.stats[o!.stat] ?? 0) - (d.semana.base[o!.stat] ?? 0) < o!.meta) fallo("objetivo", "Aún no lo has completado.");
        d.semana.reclamados[o!.id] = true;
        if (o!.dinero) cobrar(j, d, o!.dinero, "semanal", `Objetivo semanal: ${o!.texto}`);
        darXP(j, o!.xp);
        guardar(j, d);
        return { ok: true, xp: o!.xp, dinero: o!.dinero };
      });
    },

    /* Tienda */
    vidaComprar(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const art = articulo(texto(a.articulo, 24)) ?? fallo("articulo", "Artículo no válido.");
      const n = Math.max(1, Math.min(10, ent(a.n) || 1));
      return unaVez(j, a.clave, () => bd.transaccion(() => {
        const d = vida(j);
        if ((art!.nivel ?? 1) > nivelDe(j)) fallo("nivel", `Disponible en el nivel ${art!.nivel}.`);
        const l = lugar(art!.tienda);
        exigirCerca(extra, l.x, l.y, `la tienda de ${l.nombre}`);
        const precio = Math.round(art!.precio * (efectoHoy(hoy(), "descuentos") ? 0.85 : 1)) * n;
        cobrar(j, d, -precio, "compra", `${n} × ${art!.nombre}`);
        d.objetos[art!.id] = (d.objetos[art!.id] ?? 0) + n;
        visitar(d, l.nombre);
        guardar(j, d);
        return { articulo: art!.id, n, precio, dinero: s.jugador(j).dinero };
      }));
    },
    vidaVender(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const art = articulo(texto(a.articulo, 24)) ?? fallo("articulo", "Artículo no válido.");
      return bd.transaccion(() => {
        const d = vida(j);
        if ((d.objetos[art!.id] ?? 0) < 1) fallo("objeto", "No lo tienes.");
        const l = lugar(art!.tienda);
        exigirCerca(extra, l.x, l.y, `la tienda de ${l.nombre}`);
        d.objetos[art!.id]--;
        if (!d.objetos[art!.id]) delete d.objetos[art!.id];
        const precio = Math.max(1, Math.floor(art!.precio * 0.4));
        cobrar(j, d, precio, "venta", `Vendes ${art!.nombre} de segunda mano`);
        guardar(j, d);
        return { precio, dinero: s.jugador(j).dinero };
      });
    },

    /* Vehículos */
    vidaComprarVehiculo(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const def = vehiculoDef(texto(a.tipo, 10)) ?? fallo("vehiculo", "Vehículo no válido.");
      return unaVez(j, a.clave, () => bd.transaccion(() => {
        const d = vida(j);
        if (def!.nivel > nivelDe(j)) fallo("nivel", `Disponible en el nivel ${def!.nivel}.`);
        if (d.vehiculos.length >= 3) fallo("garaje", "Ya tienes tres vehículos.");
        const l = lugar("poligono");
        const pos = exigirCerca(extra, l.x, l.y, "el concesionario del Polígono del Zabal", 60);
        cobrar(j, d, -def!.precio, "vehiculo", `Compra: ${def!.nombre}`);
        const v: Vehiculo = { id: s.nuevoId("v"), tipo: def!.id, x: pos[0], y: pos[1], enUso: false, garaje: false, comprado: ahora(), pagadoHasta: ahora() + 7 * 86400_000 };
        d.vehiculos.push(v);
        anotar(d, `Compras: ${def!.nombre}`);
        guardar(j, d);
        return { vehiculo: v, dinero: s.jugador(j).dinero };
      }));
    },
    vidaVehiculo(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const d = vida(j);
        const v = d.vehiculos.find((x) => x.id === a.vehiculo) ?? fallo("vehiculo", "No es tuyo.");
        const accion = String(a.accion);
        const pos = posDe(extra);
        if (accion === "montar") {
          if (v!.pagadoHasta < ahora()) fallo("seguro", "Paga el seguro semanal antes de usarlo (se cobra solo si hay saldo).");
          if (!pos) fallo("posicion", "Tienes que estar en la ciudad.");
          if (!v!.garaje && dist(pos!, [v!.x, v!.y]) > 25) fallo("lejos", `Tu vehículo está aparcado a ${Math.round(dist(pos!, [v!.x, v!.y]))} m.`);
          for (const o of d.vehiculos) o.enUso = false;
          v!.enUso = true;
          v!.garaje = false;
        } else if (accion === "aparcar") {
          if (!pos) fallo("posicion", "Tienes que estar en la ciudad.");
          v!.enUso = false;
          v!.x = pos![0];
          v!.y = pos![1];
        } else if (accion === "garaje") {
          // Guardar en el garaje de una vivienda propia: hay que estar junto a ella.
          const casas = bd.listar<{ titular: string }>("inmuebles", (x) => x.titular === j).map((x) => unidades().find((u) => u.id === x.id)).filter(Boolean);
          if (!pos || !casas.some((u) => dist(pos, [u!.x, u!.y]) < 40)) fallo("garaje", "Tienes que estar junto a una vivienda tuya.");
          v!.enUso = false;
          v!.garaje = true;
        } else fallo("accion", "Acción no válida.");
        guardar(j, d);
        return { vehiculo: v };
      });
    },

    /* Negocios */
    vidaLocales(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const barrio = texto(a.barrio, 20);
      const ocupados = new Map(bd.listar<DocLocal>("locales").map((x) => [x.id, x]));
      return locales().filter((l) => !barrio || l.barrio === barrio).slice(0, 80).map((l) => {
        const o = ocupados.get(l.id);
        return { ...l, barrioNombre: BARRIOS_VIDA[l.barrio], libre: !o, tuyo: o?.titular === j, negocio: o?.negocio ? { nombre: o.negocio.nombre, tipo: tipoNegocio(o.negocio.tipo)?.nombre, abierto: o.negocio.abierto } : null };
      });
    },
    vidaAdquirirLocal(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      const l = local(texto(a.local, 20)) ?? fallo("local", "Local inexistente.");
      const modo = a.modo === "propiedad" ? "propiedad" : "alquiler";
      return unaVez(j, a.clave, () => bd.transaccion(() => {
        const d = vida(j);
        const nivel = nivelDe(j);
        if (nivel < (modo === "propiedad" ? 14 : 8)) fallo("nivel", modo === "propiedad" ? "Comprar locales se abre en el nivel 14." : "Alquilar locales se abre en el nivel 8.");
        if (negociosDe(j).filter((x) => x.doc.titular === j).length >= maxNegocios(nivel)) fallo("tope", "Has llegado al máximo de locales para tu nivel.");
        if (bd.leer("locales", l!.id)) fallo("ocupado", "Ese local ya tiene dueño.");
        exigirCerca(extra, l!.x, l!.y, l!.nombre, 50);
        if (modo === "propiedad") cobrar(j, d, -l!.precio, "local", `Compra: ${l!.nombre}`);
        else cobrar(j, d, -l!.alquiler * 7, "local", `Fianza y primera semana: ${l!.nombre}`);
        const doc: DocLocal = { titular: j, modo, desde: ahora(), pagadoHasta: modo === "alquiler" ? ahora() + 7 * 86400_000 : undefined, negocio: null };
        bd.escribir("locales", l!.id, doc);
        anotar(d, `${modo === "propiedad" ? "Compras" : "Alquilas"} ${l!.nombre}`);
        guardar(j, d);
        return { local: l, modo, dinero: s.jugador(j).dinero };
      }));
    },
    vidaDejarLocal(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const id = texto(a.local, 20);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, id, "dueno");
        const d = vida(j);
        let devuelto = 0;
        if (doc.negocio && doc.negocio.caja > 0) {
          devuelto += Math.floor(doc.negocio.caja);
          cobrar(j, d, devuelto, "negocio", `Caja al cerrar ${doc.negocio.nombre}`);
        } else if (doc.negocio && doc.negocio.caja < 0) cobrar(j, d, Math.ceil(doc.negocio.caja), "negocio", `Deudas al cerrar ${doc.negocio.nombre}`);
        if (doc.modo === "propiedad") {
          const venta = Math.round(loc.precio * 0.85);
          cobrar(j, d, venta, "local", `Venta: ${loc.nombre}`);
          devuelto += venta;
        }
        bd.borrar("locales", id);
        anotar(d, `Dejas ${loc.nombre}`);
        guardar(j, d);
        return { devuelto, dinero: s.jugador(j).dinero };
      });
    },
    vidaAbrirNegocio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const id = texto(a.local, 20);
      const tipo = tipoNegocio(texto(a.tipo, 20)) ?? fallo("tipo", "Tipo de negocio no válido.");
      const nombre = texto(a.nombre, 32) || tipo!.nombre;
      const color = typeof a.color === "string" && /^#[0-9a-fA-F]{6}$/.test(a.color) ? a.color : "#1F5EFF";
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, id, "dueno");
        if (doc.negocio) fallo("negocio", "Este local ya tiene un negocio.");
        const d = vida(j);
        cobrar(j, d, -150, "negocio", `Licencia y apertura: ${nombre}`);
        doc.negocio = nuevoNegocio(tipo!.id, nombre, color, ahora());
        anotarMovimiento(doc.negocio, { t: ahora(), tipo: "gasto", importe: 0, detalle: "Apertura (licencia pagada por el titular)" });
        bd.escribir("locales", id, { ...doc, id: undefined });
        anotar(d, `Abres «${nombre}» (${tipo!.nombre})`);
        const m = mundo();
        noticia(m, "COMERCIO", `Abre «${nombre}» en ${BARRIOS_VIDA[loc.barrio]}`, `Un nuevo ${tipo!.nombre.toLowerCase()} de un jugador abre sus puertas. (Negocio del juego.)`);
        guardarMundo(m);
        guardar(j, d);
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaNegocio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "ver");
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaReponer(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const n = ent(a.n);
      if (!(n >= 1 && n <= 200)) fallo("cantidad", "Repón entre 1 y 200 unidades.");
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "gestionar");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        const p = tipoNegocio(neg!.tipo)!.productos.find((x) => x.id === a.producto) ?? fallo("producto", "Producto no válido.");
        const coste = Math.ceil(p!.coste * n);
        const d = vida(j);
        cobrar(j, d, -coste, "mercancia", `${n} × ${p!.nombre} para ${neg!.nombre}`);
        neg!.stock[p!.id] = (neg!.stock[p!.id] ?? 0) + n;
        anotarMovimiento(neg!, { t: ahora(), tipo: "compra", importe: -coste, detalle: `${n} × ${p!.nombre}` });
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        guardar(j, d);
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaPrecio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "gestionar");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        const p = tipoNegocio(neg!.tipo)!.productos.find((x) => x.id === a.producto) ?? fallo("producto", "Producto no válido.");
        const precio = Math.round(Number(a.precio) * 10) / 10;
        if (!(precio >= p!.coste * 0.5 && precio <= p!.precio * 3)) fallo("precio", `Pon un precio entre ${(p!.coste * 0.5).toFixed(1)} y ${(p!.precio * 3).toFixed(1)} €.`);
        neg!.precios[p!.id] = precio;
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaPersonal(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "dueno");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        const p = PERSONAL.find((x) => x.id === a.personal) ?? fallo("personal", "Puesto no válido.");
        if (a.contratar) {
          if (neg!.personal.length >= 3) fallo("personal", "Como mucho tres personas en plantilla.");
          neg!.personal.push(p!.id);
        } else {
          const i = neg!.personal.indexOf(p!.id);
          if (i < 0) fallo("personal", "No hay nadie en ese puesto.");
          neg!.personal.splice(i, 1);
        }
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaMejorar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "dueno");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        const sig = MEJORAS_NEGOCIO[neg!.mejora] ?? fallo("mejora", "Ya está al máximo.");
        if (sig!.nivel > maxMejoraNegocio(nivelDe(j))) fallo("nivel", "Sube de nivel para esta mejora.");
        const d = vida(j);
        cobrar(j, d, -sig!.coste, "negocio", `${sig!.nombre}: ${neg!.nombre}`);
        neg!.mejora = sig!.nivel;
        anotarMovimiento(neg!, { t: ahora(), tipo: "gasto", importe: 0, detalle: `Mejora: ${sig!.nombre} (pagada por el titular)` });
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        guardar(j, d);
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaCaja(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const cantidad = ent(a.cantidad);
      if (!cantidad || Math.abs(cantidad) > 20000) fallo("cantidad", "Cantidad no válida.");
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "dueno");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        const d = vida(j);
        if (cantidad > 0) {
          if (neg!.caja < cantidad) fallo("caja", `En caja solo hay ${neg!.caja.toFixed(2)} €.`);
          neg!.caja -= cantidad;
          cobrar(j, d, cantidad, "negocio", `Retiras de la caja de ${neg!.nombre}`);
          anotarMovimiento(neg!, { t: ahora(), tipo: "retiro", importe: -cantidad, detalle: "Retirada del titular" });
        } else {
          cobrar(j, d, cantidad, "negocio", `Ingresas en la caja de ${neg!.nombre}`);
          neg!.caja -= cantidad;
          anotarMovimiento(neg!, { t: ahora(), tipo: "ingreso", importe: -cantidad, detalle: "Ingreso del titular" });
          if (neg!.caja >= 0) neg!.abierto = true;
        }
        neg!.caja = Math.round(neg!.caja * 100) / 100;
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        guardar(j, d);
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaAbrirCerrar(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "gestionar");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        if (!neg!.abierto && neg!.caja < -200) fallo("caja", "Salda las deudas de la caja antes de abrir.");
        neg!.abierto = !!a.abierto;
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        return fichaNegocio(loc, doc, j);
      });
    },
    vidaSocio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const otro = texto(a.jugador, 40);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "dueno");
        const neg = doc.negocio ?? fallo("negocio", "No hay negocio abierto.");
        if (a.quitar) neg!.socios = neg!.socios.filter((x) => x !== otro);
        else {
          if (!s.sonAmigos(j, otro)) fallo("amigo", "Solo puedes asociarte con amigos.");
          if (!neg!.socios.includes(otro)) neg!.socios.push(otro);
          s.avisar(otro, { t: "aviso", texto: `${s.jugador(j).nombre} te ha hecho socio de «${neg!.nombre}».` });
        }
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        return fichaNegocio(loc, doc, j);
      });
    },
    /** Un jugador compra en el negocio de otro (cliente real). */
    vidaComprarEnNegocio(ctx: Contexto, a: Record<string, unknown>, extra: Extra) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const { loc, doc } = negocioAl(j, texto(a.local, 20), "ver");
        const neg = doc.negocio ?? fallo("negocio", "Aquí no hay negocio.");
        if (!neg!.abierto) fallo("cerrado", "Está cerrado.");
        if (doc.titular === j) fallo("propio", "Es tu negocio.");
        exigirCerca(extra, loc.x, loc.y, neg!.nombre, 40);
        const p = tipoNegocio(neg!.tipo)!.productos.find((x) => x.id === a.producto) ?? fallo("producto", "Producto no válido.");
        if ((neg!.stock[p!.id] ?? 0) < 1) fallo("stock", "Se ha agotado.");
        const precio = Math.ceil(neg!.precios[p!.id] ?? p!.precio);
        const d = vida(j);
        cobrar(j, d, -precio, "compra", `${p!.nombre} en ${neg!.nombre}`);
        neg!.stock[p!.id]--;
        neg!.caja += precio;
        neg!.ventas++;
        anotarMovimiento(neg!, { t: ahora(), tipo: "cliente", importe: precio, detalle: `${s.jugador(j).nombre} compra ${p!.nombre}` });
        bd.escribir("locales", loc.id, { ...doc, id: undefined });
        const dv = vida(doc.titular);
        sumar(dv, "ventasNegocio", 1);
        guardar(doc.titular, dv);
        s.avisar(doc.titular, { t: "aviso", texto: `${s.jugador(j).nombre} ha comprado ${p!.nombre} en «${neg!.nombre}».` });
        guardar(j, d);
        return { ok: true, precio, dinero: s.jugador(j).dinero };
      });
    },

    /* Social */
    vidaCrearGrupo(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const nombre = texto(a.nombre, 30);
      if (nombre.length < 3) fallo("nombre", "Pon un nombre de al menos 3 letras.");
      return bd.transaccion(() => {
        const d = vida(j);
        if (nivelDe(j) < 5) fallo("nivel", "Crear grupos se abre en el nivel 5.");
        if (d.grupo) fallo("grupo", "Ya estás en un grupo.");
        const id = s.nuevoId("g");
        bd.escribir<Grupo>("grupos", id, { nombre, lider: j, miembros: [j], invitados: [], creado: ahora(), aportado: 0 });
        d.grupo = id;
        guardar(j, d);
        return { id, nombre };
      });
    },
    vidaInvitarGrupo(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const otro = texto(a.jugador, 40);
      const d = vida(j);
      const g = d.grupo ? bd.leer<Grupo>("grupos", d.grupo) : null;
      if (!g) fallo("grupo", "No estás en un grupo.");
      if (!s.sonAmigos(j, otro)) fallo("amigo", "Solo puedes invitar a amigos.");
      if (!g!.invitados.includes(otro)) g!.invitados.push(otro);
      bd.escribir("grupos", d.grupo!, g);
      s.avisar(otro, { t: "aviso", texto: `${s.jugador(j).nombre} te invita al grupo «${g!.nombre}». Ábrelo en Social.` });
      return { ok: true };
    },
    vidaUnirseGrupo(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const gid = texto(a.grupo, 40);
      return bd.transaccion(() => {
        const d = vida(j);
        const g = bd.leer<Grupo>("grupos", gid) ?? fallo("grupo", "Grupo inexistente.");
        if (!g!.invitados.includes(j)) fallo("grupo", "No tienes invitación.");
        if (d.grupo) fallo("grupo", "Sal antes de tu grupo actual.");
        if (g!.miembros.length >= 12) fallo("grupo", "El grupo está completo.");
        g!.invitados = g!.invitados.filter((x) => x !== j);
        g!.miembros.push(j);
        bd.escribir("grupos", gid, g);
        d.grupo = gid;
        guardar(j, d);
        return { ok: true };
      });
    },
    vidaSalirGrupo(ctx: Contexto) {
      const j = yo(ctx);
      return bd.transaccion(() => {
        const d = vida(j);
        if (!d.grupo) fallo("grupo", "No estás en un grupo.");
        const g = bd.leer<Grupo>("grupos", d.grupo!);
        if (g) {
          g.miembros = g.miembros.filter((x) => x !== j);
          if (!g.miembros.length) bd.borrar("grupos", d.grupo!);
          else bd.escribir("grupos", d.grupo!, { ...g, lider: g.lider === j ? g.miembros[0] : g.lider });
        }
        d.grupo = null;
        guardar(j, d);
        return { ok: true };
      });
    },
    vidaInvitacionesGrupo(ctx: Contexto) {
      const j = yo(ctx);
      return bd.listar<Grupo>("grupos", (g) => g.invitados.includes(j)).map((g) => ({ id: g.id, nombre: g.nombre, miembros: g.miembros.length }));
    },
    vidaProponerIntercambio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const otro = texto(a.a, 40);
      const lado = (x: unknown) => {
        const o = (x ?? {}) as Record<string, unknown>;
        const dinero = Math.max(0, Math.min(5000, ent(o.dinero) || 0));
        const art = o.articulo ? articulo(texto(o.articulo, 24)) : null;
        const n = art ? Math.max(1, Math.min(20, ent(o.n) || 1)) : 0;
        return { dinero, ...(art ? { articulo: art.id, n } : {}) };
      };
      if (otro === j) fallo("intercambio", "No puedes intercambiar contigo.");
      s.jugador(otro);
      if (s.bloqueado(j, otro)) fallo("bloqueo", "No es posible.");
      const ofrece = lado(a.ofrece), pide = lado(a.pide);
      if (!ofrece.dinero && !ofrece.articulo && !pide.dinero && !pide.articulo) fallo("intercambio", "El intercambio está vacío.");
      const d = vida(j);
      if (ofrece.articulo && (d.objetos[ofrece.articulo] ?? 0) < (ofrece.n ?? 1)) fallo("objeto", "No tienes lo que ofreces.");
      const id = s.nuevoId("x");
      bd.escribir<Intercambio>("intercambios", id, { de: j, a: otro, ofrece, pide, estado: "pendiente", t: ahora() });
      s.avisar(otro, { t: "aviso", texto: `${s.jugador(j).nombre} te propone un intercambio. Míralo en Social.` });
      return { id };
    },
    /** Intercambio seguro: se comprueba todo y se ejecuta de una vez, o no se hace. */
    vidaResponderIntercambio(ctx: Contexto, a: Record<string, unknown>) {
      const j = yo(ctx);
      const id = texto(a.id, 40);
      return bd.transaccion(() => {
        const x = bd.leer<Intercambio>("intercambios", id) ?? fallo("intercambio", "No existe.");
        if (x!.estado !== "pendiente") fallo("intercambio", "Ya no está pendiente.");
        if (x!.de === j && !a.acepta) {
          bd.escribir("intercambios", id, { ...x, estado: "cancelado" });
          return { estado: "cancelado" };
        }
        if (x!.a !== j) fallo("intercambio", "No es para ti.");
        if (!a.acepta) {
          bd.escribir("intercambios", id, { ...x, estado: "rechazado" });
          return { estado: "rechazado" };
        }
        const dA = vida(x!.de), dB = vida(j);
        const mover = (de: string, dd: VidaDoc, a2: string, da: VidaDoc, lado: Intercambio["ofrece"]) => {
          if (lado.articulo) {
            if ((dd.objetos[lado.articulo] ?? 0) < (lado.n ?? 1)) fallo("objeto", "A alguien ya no le quedan los objetos del trato.");
            dd.objetos[lado.articulo] -= lado.n ?? 1;
            if (!dd.objetos[lado.articulo]) delete dd.objetos[lado.articulo];
            da.objetos[lado.articulo] = (da.objetos[lado.articulo] ?? 0) + (lado.n ?? 1);
          }
          if (lado.dinero) {
            s.mover(de, -lado.dinero, "intercambio", `Intercambio con ${s.jugador(a2).nombre}`);
            s.mover(a2, lado.dinero, "intercambio", `Intercambio con ${s.jugador(de).nombre}`);
          }
        };
        mover(x!.de, dA, j, dB, x!.ofrece);
        mover(j, dB, x!.de, dA, x!.pide);
        guardar(x!.de, dA);
        guardar(j, dB);
        bd.escribir("intercambios", id, { ...x, estado: "aceptado" });
        s.avisar(x!.de, { t: "aviso", texto: `${s.jugador(j).nombre} ha aceptado tu intercambio.` });
        return { estado: "aceptado", dinero: s.jugador(j).dinero };
      });
    },

    /* Perfil */
    vidaPerfil(ctx: Contexto, a: Record<string, unknown>) {
      const yoId = yo(ctx);
      const j = typeof a.jugador === "string" && a.jugador ? a.jugador : yoId;
      const jug = s.jugador(j);
      const d = vida(j);
      // Muebles colocados en sus viviendas (estadística para logros).
      let muebles = 0;
      for (const t of [...bd.listar<{ titular: string }>("inmuebles", (x) => x.titular === j).map((x) => x.id), `abuela:${j}`]) {
        muebles += (bd.leer<{ muebles: unknown[] }>("interiores", t)?.muebles.length ?? 0) > 0 ? bd.leer<{ muebles: unknown[] }>("interiores", t)!.muebles.length : 0;
      }
      const amigos = bd.listar<{ a: string; b: string; estado: string }>("amistades", (x) => (x.a === j || x.b === j) && x.estado === "aceptada").length;
      if (j === yoId) {
        d.stats.muebles = Math.max(d.stats.muebles ?? 0, muebles);
        d.stats.amigosJugadores = amigos;
        if (typeof a.titulo === "string") {
          const disponibles = [...LOGROS.filter((l) => d.logros[l.id] && l.titulo).map((l) => l.titulo!), ...TITULOS_NIVEL.filter(([n]) => jug.nivel >= n).map(([, t]) => t)];
          if (a.titulo && !disponibles.includes(a.titulo)) fallo("titulo", "Ese título no es tuyo.");
          d.titulo = a.titulo || null;
        }
        revisarLogros(j, d);
        guardar(j, d);
      }
      const titulos = [...TITULOS_NIVEL.filter(([n]) => jug.nivel >= n).map(([, t]) => t), ...LOGROS.filter((l) => d.logros[l.id] && l.titulo).map((l) => l.titulo!)];
      const estilos: Record<string, number> = {};
      for (const l of LOGROS) if (d.logros[l.id]) estilos[l.estilo] = (estilos[l.estilo] ?? 0) + 1;
      return {
        id: j, nombre: jug.nombre, nivel: jug.nivel, xp: jug.xp, progreso: progresoXP(jug.xp), titulo: d.titulo ?? titulos[0], titulos,
        stats: d.stats, logros: LOGROS.map((l) => ({ id: l.id, nombre: l.nombre, texto: l.texto, estilo: l.estilo, conseguido: d.logros[l.id] ?? null })),
        estilos, trayectoria: j === yoId ? d.trayectoria : d.trayectoria.slice(0, 5), profesiones: Object.entries(d.contratos).map(([p, c]) => ({ id: p, nombre: profesion(p)?.nombre, rango: RANGOS[c.rango - 1], hechos: c.hechos, rep: c.rep })),
        historias: Object.entries(d.historias).filter(([, h]) => h.fin).map(([id]) => historia(id)?.titulo),
        desde: d.creado,
      };
    },
  };

  return { ops };
});
