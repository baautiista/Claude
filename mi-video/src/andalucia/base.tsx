import { interpolate } from "remotion";
import { clamp, curva } from "./estilo";

/** Cada escena recibe su duración (`d`) y `w(frase, palabra)` = fotograma (relativo a la escena) en que se dice. */
export type PropsEscena = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

export type Toma = { readonly x: number; readonly y: number; readonly z: number };

/** Interpola una cámara entre fotogramas clave (curva editorial). */
export const camara = (frame: number, claves: readonly number[], tomas: readonly Toma[], easing: (t: number) => number = curva): Toma => {
  const op = { ...clamp, easing };
  return {
    x: interpolate(frame, claves as number[], tomas.map((t) => t.x), op),
    y: interpolate(frame, claves as number[], tomas.map((t) => t.y), op),
    z: interpolate(frame, claves as number[], tomas.map((t) => t.z), op),
  };
};

/** Transformación de una capa con parallax: f=1 sigue a la cámara, f<1 queda más al fondo. */
export const capa = (c: Toma, f = 1, py = 960) => {
  const z = 1 + (c.z - 1) * f;
  const x = 540 + (c.x - 540) * f;
  const y = py + (c.y - py) * f;
  return `translate(540 ${py}) scale(${z}) translate(${-x} ${-y})`;
};

/** Claves de cámara monótonas (evita errores si dos palabras caen muy juntas). */
export const mono = (...fs: number[]) => {
  const out: number[] = [];
  for (const f of fs) out.push(out.length ? Math.max(f, out[out.length - 1] + 1) : f);
  return out;
};
