import { AbsoluteFill } from "remotion";
import { Defs, P } from "./estilo";

/** Cada escena recibe su duración (`d`) y `w(frase, palabra)` = fotograma (relativo a la escena) en que se dice. */
export type PropsEscena = { readonly d: number; readonly w: (frase: number, palabra?: string, mas?: number) => number };

export const Lienzo: React.FC<{ readonly children: React.ReactNode; readonly fondo?: string; readonly semilla?: number }> = ({ children, fondo = P.crema, semilla }) => (
  <AbsoluteFill style={{ backgroundColor: fondo }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Defs semilla={semilla} />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Cámara: centra el punto (cx, cy) del mundo en (540, py) con zoom z. */
export const camara = (cx: number, cy: number, z: number, py = 900) => `translate(540 ${py}) scale(${z}) translate(${-cx} ${-cy})`;
