/**
 * Calendario del mundo de La Línea City.
 *
 * La fecha del juego es la fecha real en Madrid (todos los jugadores viven el mismo día y el
 * mismo día de la semana); la hora del día de cada partida la sigue llevando el reloj del
 * juego. El clima y el contenido de cada día se generan de forma determinista a partir de la
 * fecha, así el servidor y el modo sin conexión obtienen lo mismo sin guardar nada.
 */
import { azar, hashTexto } from "../hogar/datos.ts";

export interface Fecha {
  /** AAAA-MM-DD */
  clave: string;
  anio: number;
  mes: number;
  dia: number;
  /** 0 = lunes … 6 = domingo */
  semana: number;
  /** Lunes de la semana (AAAA-MM-DD): identifica los objetivos semanales. */
  lunes: string;
  /** Hora real en Madrid (0–23), para horarios de eventos y rutinas. */
  hora: number;
}

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const nombreDia = (s: number) => DIAS[s];
export const nombreMes = (m: number) => MESES[m - 1];

const dos = (n: number) => String(n).padStart(2, "0");
export const claveDe = (a: number, m: number, d: number) => `${a}-${dos(m)}-${dos(d)}`;

/** Partes de la fecha en Madrid (sin depender de la zona horaria del equipo). */
export function fechaDe(t: number): Fecha {
  let p: Record<string, string>;
  try {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" });
    p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  } catch {
    const d = new Date(t + 3600_000);
    p = { year: String(d.getUTCFullYear()), month: dos(d.getUTCMonth() + 1), day: dos(d.getUTCDate()), hour: dos(d.getUTCHours()), weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()] };
  }
  const anio = Number(p.year), mes = Number(p.month), dia = Number(p.day);
  const semana = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday);
  const l = new Date(Date.UTC(anio, mes - 1, dia - semana));
  return { clave: claveDe(anio, mes, dia), anio, mes, dia, semana, lunes: claveDe(l.getUTCFullYear(), l.getUTCMonth() + 1, l.getUTCDate()), hora: Number(p.hour) % 24 };
}

/** Días entre dos claves AAAA-MM-DD. */
export function diasEntre(a: string, b: string) {
  const f = (k: string) => Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)));
  return Math.round((f(b) - f(a)) / 86400_000);
}

/** Suma días a una clave. */
export function sumarDias(k: string, n: number) {
  const d = new Date(Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)) + n));
  return claveDe(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

/** Domingo de Pascua (algoritmo de Meeus/Butcher). */
export function pascua(anio: number) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return claveDe(anio, mes, dia);
}

export const semillaDia = (clave: string, extra = "") => hashTexto(`${clave}|${extra}`);
export const rngDia = (clave: string, extra = "") => azar(semillaDia(clave, extra));

/* ── Clima simulado ─────────────────────────────────────────────────── */

export type Cielo = "despejado" | "nubes" | "nublado" | "lluvia" | "tormenta";
export type Viento = "poniente" | "levante" | "levanteFuerte" | "calma";
export interface Clima {
  cielo: Cielo;
  viento: Viento;
  max: number;
  min: number;
  /** El clima es una simulación del juego, no una previsión real. */
  simulado: true;
}

/** Temperaturas medias aproximadas del Campo de Gibraltar por mes (máx, mín). */
const TEMP: [number, number][] = [[17, 10], [17, 11], [19, 12], [20, 13], [23, 16], [26, 19], [28, 21], [29, 22], [27, 20], [24, 17], [20, 13], [18, 11]];
/** Probabilidad de lluvia por mes. */
const LLUVIA = [0.3, 0.28, 0.22, 0.2, 0.12, 0.04, 0.01, 0.02, 0.08, 0.2, 0.3, 0.33];

export function climaDe(clave: string): Clima {
  const r = rngDia(clave, "clima");
  const mes = Number(clave.slice(5, 7));
  const [mx, mn] = TEMP[mes - 1];
  const x = r();
  const pl = LLUVIA[mes - 1];
  const cielo: Cielo = x < pl * 0.25 ? "tormenta" : x < pl ? "lluvia" : x < pl + 0.18 ? "nublado" : x < pl + 0.4 ? "nubes" : "despejado";
  const v = r();
  const viento: Viento = v < 0.42 ? "poniente" : v < 0.72 ? "levante" : v < 0.86 ? "levanteFuerte" : "calma";
  const d = Math.round((r() - 0.5) * 4);
  return { cielo, viento, max: mx + d - (cielo === "lluvia" || cielo === "tormenta" ? 2 : 0), min: mn + Math.round(d / 2), simulado: true };
}

export const NOMBRE_CIELO: Record<Cielo, string> = { despejado: "Despejado", nubes: "Algunas nubes", nublado: "Nublado", lluvia: "Lluvia", tormenta: "Tormenta" };
export const NOMBRE_VIENTO: Record<Viento, string> = { poniente: "Poniente", levante: "Levante", levanteFuerte: "Levante fuerte", calma: "Calma" };

/** Temporada: sirve para eventos y precios (temporada de playas, Navidad…). */
export function temporada(f: Fecha) {
  if (f.mes >= 6 && f.mes <= 9) return "verano";
  if (f.mes === 12 || f.mes <= 2) return "invierno";
  return f.mes <= 5 ? "primavera" : "otono";
}
