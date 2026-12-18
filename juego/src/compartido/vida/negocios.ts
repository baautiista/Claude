/**
 * Locales comerciales y simulación de negocios.
 *
 * Los locales salen de los bajos de bloques reales del mapa (los mismos edificios que dibuja el
 * juego). La simulación es perezosa: al consultar un negocio se calculan las horas de apertura
 * transcurridas desde la última vez (como mucho 72 h), con clientes que dependen del barrio, el
 * precio, las mejoras, el personal y la existencia de género. Ingresos y gastos van a la caja del
 * negocio; el dueño retira lo que haya. Sin género no hay ventas; con caja negativa, el negocio
 * cierra hasta que se pague.
 */
import { edificiosConservados } from "../ciudad.ts";
import { azar, hashTexto, mapa } from "../hogar/datos.ts";
import { BARRIOS_VIDA, barrioEn, MEJORAS_NEGOCIO, PERSONAL, tipoNegocio, type BarrioVida } from "./catalogos.ts";

export interface Local {
  id: string;
  edificio: number;
  x: number;
  y: number;
  barrio: BarrioVida;
  nombre: string;
  superficie: number;
  precio: number;
  /** Alquiler por día. */
  alquiler: number;
}

/** Factor de clientela por barrio (más paso en el Centro). */
const AFLUENCIA: Record<BarrioVida, number> = { centro: 1.35, sanBernardo: 0.95, atunara: 0.9, zabal: 0.8, poniente: 1.05, levante: 0.9 };
const PRECIO_M2: Record<BarrioVida, number> = { centro: 52, sanBernardo: 34, atunara: 30, zabal: 26, poniente: 46, levante: 40 };

let cacheLocales: Local[] | null = null;

export function locales(): Local[] {
  if (cacheLocales) return cacheLocales;
  const m = mapa();
  const existen = edificiosConservados(m.edificios, (x, y) => barrioEn(x, y));
  const out: Local[] = [];
  m.edificios.forEach((e, idx) => {
    // Bajos comerciales de casas y bloques que existen en la ciudad (los mismos de la inmobiliaria).
    if ((e.tipo !== 0 && e.tipo !== 1) || !existen.has(idx)) return;
    const huella = e.w * e.d;
    if (huella < 70) return;
    const h = hashTexto(`local${idx}`);
    const barrio = barrioEn(e.x, e.y);
    const sup = Math.round(Math.max(40, Math.min(220, huella * 0.6)));
    const precio = Math.round((sup * PRECIO_M2[barrio] * (0.8 + (h % 40) / 100)) / 50) * 50;
    out.push({ id: `l${idx}`, edificio: idx, x: e.x, y: e.y, barrio, nombre: `Bajo comercial de ${sup} m² en ${BARRIOS_VIDA[barrio]}`, superficie: sup, precio, alquiler: Math.max(6, Math.round(precio / 260)) });
  });
  cacheLocales = out;
  return out;
}
export const local = (id: string) => locales().find((l) => l.id === id);

export interface Movimiento {
  t: number;
  tipo: "venta" | "compra" | "gasto" | "retiro" | "ingreso" | "cliente";
  importe: number;
  detalle: string;
}

export interface Negocio {
  tipo: string;
  nombre: string;
  abierto: boolean;
  stock: Record<string, number>;
  precios: Record<string, number>;
  personal: string[];
  mejora: number;
  caja: number;
  ultimaSim: number;
  ventas: number;
  /** Ventas de hoy (para límites y estadísticas). */
  hoy: { fecha: string; ventas: number; ingresos: number; clientes: number };
  historial: Movimiento[];
  socios: string[];
  /** Aspecto: color del toldo y rótulo. */
  color: string;
  creado: number;
}

export interface DocLocal {
  titular: string;
  modo: "propiedad" | "alquiler";
  desde: number;
  /** Alquiler pagado hasta (ms). */
  pagadoHasta?: number;
  negocio: Negocio | null;
}

const HORA = 3600_000;

export function nuevoNegocio(tipo: string, nombre: string, color: string, t: number): Negocio {
  const tn = tipoNegocio(tipo)!;
  return {
    tipo, nombre, abierto: true, stock: Object.fromEntries(tn.productos.map((p) => [p.id, 0])), precios: Object.fromEntries(tn.productos.map((p) => [p.id, p.precio])),
    personal: [], mejora: 1, caja: 0, ultimaSim: t, ventas: 0, hoy: { fecha: "", ventas: 0, ingresos: 0, clientes: 0 }, historial: [], socios: [], color, creado: t,
  };
}

const anotar = (n: Negocio, m: Movimiento) => {
  n.historial.unshift(m);
  if (n.historial.length > 60) n.historial.length = 60;
};

/** Hora local aproximada de Madrid (UTC+1; suficiente para el horario de apertura). */
const horaDe = (t: number, offset: (t: number) => number) => new Date(t + offset(t)).getUTCHours();

/**
 * Avanza la simulación hasta `ahora`. `atraccion` es el factor del barrio (actividad comercial y
 * eventos). Devuelve un resumen de lo ocurrido.
 */
export function simular(n: Negocio, l: Local, ahora: number, atraccion: number, offset: (t: number) => number, clave: (t: number) => string) {
  const tn = tipoNegocio(n.tipo);
  if (!tn) return { horas: 0, ventas: 0, ingresos: 0 };
  const desde = Math.max(n.ultimaSim, ahora - 72 * HORA);
  let t = Math.floor(desde / HORA) * HORA + HORA;
  let ventas = 0, ingresos = 0, horas = 0;
  const mejora = MEJORAS_NEGOCIO[n.mejora - 1] ?? MEJORAS_NEGOCIO[0];
  const capacidad = mejora.capacidad + n.personal.reduce((s, p) => s + (PERSONAL.find((x) => x.id === p)?.capacidad ?? 0), 0) * 2;
  const diasCobrados = new Set<string>();
  for (; t <= ahora; t += HORA) {
    const dia = clave(t);
    if (n.hoy.fecha !== dia) n.hoy = { fecha: dia, ventas: 0, ingresos: 0, clientes: 0 };
    // Gastos fijos una vez al día: mantenimiento, personal y alquiler del local (si es alquilado lo cobra el módulo aparte).
    if (!diasCobrados.has(dia) && horaDe(t, offset) === tn.horario[0] && n.abierto) {
      diasCobrados.add(dia);
      const gasto = tn.mantenimiento + n.personal.reduce((s, p) => s + (PERSONAL.find((x) => x.id === p)?.sueldo ?? 0), 0);
      n.caja -= gasto;
      anotar(n, { t, tipo: "gasto", importe: -gasto, detalle: "Mantenimiento y personal del día" });
    }
    if (!n.abierto || n.caja < -200) {
      n.abierto = n.abierto && n.caja >= -200;
      continue;
    }
    const h = horaDe(t, offset);
    if (h < tn.horario[0] || h >= tn.horario[1]) continue;
    horas++;
    const r = azar(hashTexto(`${l.id}|${t}`));
    for (const p of tn.productos) {
      const precio = n.precios[p.id] ?? p.precio;
      // Elasticidad: precio el doble del recomendado → casi nadie; la mitad → más clientes.
      const fPrecio = Math.max(0, Math.min(1.6, 1.6 - 0.9 * (precio / p.precio)));
      const esperados = (tn.clientes / tn.productos.length) * AFLUENCIA[l.barrio] * mejora.atractivo * atraccion * fPrecio;
      let clientes = Math.floor(esperados + r());
      clientes = Math.min(clientes, capacidad, n.stock[p.id] ?? 0);
      if (clientes <= 0) continue;
      n.stock[p.id] -= clientes;
      const total = Math.round(clientes * precio * 100) / 100;
      n.caja += total;
      ventas += clientes;
      ingresos += total;
      n.hoy.ventas += clientes;
      n.hoy.ingresos += total;
      n.hoy.clientes += clientes;
    }
  }
  if (ventas) anotar(n, { t: ahora, tipo: "venta", importe: Math.round(ingresos * 100) / 100, detalle: `${ventas} ventas a clientes del barrio en ${horas} h abiertas` });
  n.ventas += ventas;
  n.caja = Math.round(n.caja * 100) / 100;
  n.ultimaSim = ahora;
  return { horas, ventas, ingresos: Math.round(ingresos * 100) / 100 };
}

export { anotar as anotarMovimiento };
