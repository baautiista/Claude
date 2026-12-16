/**
 * Las Tres Gracias de La Línea (Plaza de la Iglesia) en 3D, versión estilizada: tres mujeres con traje
 * tradicional andaluz (falda de volantes, mantón con flecos, moño con flor), en bronce dorado, con gorro de Papá Noel.
 * No es un modelo exacto del monumento: es una recreación ilustrativa.
 */
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const v = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

const FALDA = v([
  [0.0, 0.0],
  [0.56, 0.0],
  [0.6, 0.05],
  [0.5, 0.11],
  [0.5, 0.17],
  [0.53, 0.23],
  [0.42, 0.29],
  [0.41, 0.36],
  [0.44, 0.42],
  [0.32, 0.48],
  [0.27, 0.6],
  [0.21, 0.76],
  [0.17, 0.92],
  [0.155, 1.0],
  [0.0, 1.0],
]);
const TORSO = v([
  [0.0, 0.98],
  [0.16, 0.98],
  [0.15, 1.08],
  [0.19, 1.22],
  [0.2, 1.3],
  [0.18, 1.42],
  [0.06, 1.5],
  [0.0, 1.5],
]);
const MANTON = v([
  [0.05, 1.5],
  [0.2, 1.48],
  [0.27, 1.42],
  [0.33, 1.3],
  [0.36, 1.17],
]);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Entorno de reflejos para que el metal brille. */
const Entorno: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.9;
  }, [gl, scene]);
  return null;
};

type Clave = { readonly t: number; readonly pos: [number, number, number]; readonly mira: [number, number, number] };

/** Cámara animada por fotogramas clave. */
const Camara: React.FC<{ readonly claves: readonly Clave[] }> = ({ claves }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const t = frame / fps;
  const ts = claves.map((c) => c.t);
  const ease = { ...clamp, easing: (x: number) => x * x * (3 - 2 * x) };
  const comp = (sel: (c: Clave) => number) => interpolate(t, ts, claves.map(sel), ease);
  camera.position.set(comp((c) => c.pos[0]), comp((c) => c.pos[1]), comp((c) => c.pos[2]));
  camera.lookAt(comp((c) => c.mira[0]), comp((c) => c.mira[1]), comp((c) => c.mira[2]));
  return null;
};

const Gorro: React.FC = () => (
  <group position={[0, 1.74, 0.0]} rotation={[-0.18, 0, 0.28]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.105, 0.036, 16, 40]} />
      <meshStandardMaterial color="#F7F3EA" roughness={1} />
    </mesh>
    <mesh position={[0, 0.15, 0]}>
      <coneGeometry args={[0.1, 0.3, 32]} />
      <meshStandardMaterial color="#B3122E" roughness={0.75} />
    </mesh>
    <mesh position={[0.02, 0.31, 0]}>
      <sphereGeometry args={[0.042, 20, 20]} />
      <meshStandardMaterial color="#F7F3EA" roughness={1} />
    </mesh>
  </group>
);

/** Una de las tres mujeres, mirando hacia +z. `pose` cambia la posición de los brazos. */
const Mujer: React.FC<{ readonly oro: THREE.Material; readonly pose: number }> = ({ oro, pose }) => {
  const flecos = useMemo(() => Array.from({ length: 64 }).map((_, i) => (i / 64) * Math.PI * 2), []);
  return (
    <group>
      <mesh material={oro} castShadow>
        <latheGeometry args={[FALDA, 64]} />
      </mesh>
      <mesh material={oro}>
        <latheGeometry args={[TORSO, 48]} />
      </mesh>
      <mesh material={oro}>
        <latheGeometry args={[MANTON, 48]} />
      </mesh>
      {flecos.map((a) => (
        <mesh key={a} material={oro} position={[Math.sin(a) * 0.355, 1.1, Math.cos(a) * 0.355]}>
          <cylinderGeometry args={[0.0045, 0.002, 0.12, 4]} />
        </mesh>
      ))}
      {/* cuello y cabeza */}
      <mesh material={oro} position={[0, 1.54, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.1, 16]} />
      </mesh>
      <mesh material={oro} position={[0, 1.66, 0.01]}>
        <sphereGeometry args={[0.095, 32, 32]} />
      </mesh>
      {/* moño, peineta y flor */}
      <mesh material={oro} position={[0, 1.69, -0.1]}>
        <sphereGeometry args={[0.065, 20, 20]} />
      </mesh>
      <mesh position={[0.085, 1.69, -0.04]}>
        <sphereGeometry args={[0.032, 16, 16]} />
        <meshStandardMaterial color="#B3122E" roughness={0.6} />
      </mesh>
      {/* brazos: una mano en la cintura y la otra recogiendo la falda */}
      <group position={[0.2, 1.4, 0]} rotation={[0, 0, 0.62]}>
        <mesh material={oro} position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.034, 0.28, 8, 16]} />
        </mesh>
        <group position={[0, -0.34, 0]} rotation={[0, 0, -2.05]}>
          <mesh material={oro} position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.03, 0.22, 8, 16]} />
          </mesh>
        </group>
      </group>
      <group position={[-0.2, 1.4, 0]} rotation={[-0.12, 0, -0.32]}>
        <mesh material={oro} position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.034, 0.3, 8, 16]} />
        </mesh>
        <group position={[0, -0.36, 0]} rotation={[-0.25 - pose * 0.2, 0, 0.12]}>
          <mesh material={oro} position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.03, 0.24, 8, 16]} />
          </mesh>
        </group>
      </group>
      <Gorro />
    </group>
  );
};

/** Caja de regalo con cinta y lazo; `abre` (0–1) levanta y gira la tapa. */
export const Regalo: React.FC<{ readonly pos: [number, number, number]; readonly lado: number; readonly color: string; readonly cinta: string; readonly abre?: number; readonly giro?: number }> = ({ pos, lado, color, cinta, abre = 0, giro = 0 }) => {
  const h = lado * 0.8;
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[lado, h, lado]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[lado * 0.16, h + 0.004, lado + 0.004]} />
        <meshStandardMaterial color={cinta} roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[lado + 0.004, h + 0.004, lado * 0.16]} />
        <meshStandardMaterial color={cinta} roughness={0.25} metalness={0.8} />
      </mesh>
      {/* luz que sale al abrir */}
      {abre > 0 ? <pointLight position={[0, h + 0.15, 0]} intensity={abre * 3} distance={1.4} color="#FFD27A" /> : null}
      <group position={[0, h + abre * lado * 0.35, -lado / 2]} rotation={[-abre * 1.1, 0, 0]}>
        <group position={[0, 0, lado / 2]}>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[lado * 1.06, 0.07, lado * 1.06]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.036, 0]}>
            <boxGeometry args={[lado * 0.16, 0.075, lado * 1.07]} />
            <meshStandardMaterial color={cinta} roughness={0.25} metalness={0.8} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * lado * 0.13, 0.1, 0]} rotation={[0, 0, s * 0.6]}>
              <torusGeometry args={[lado * 0.13, lado * 0.04, 10, 24]} />
              <meshStandardMaterial color={cinta} roughness={0.25} metalness={0.8} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

export const ESCENARIO_CLAVES: readonly Clave[] = [
  { t: 0, pos: [0, 1.35, 7.2], mira: [0, 0.95, 0] },
  { t: 4.8, pos: [0.5, 1.25, 6.2], mira: [0, 0.9, 0] },
  { t: 6.0, pos: [0, 1.05, 4.3], mira: [0, 0.1, 1.1] },
  { t: 11.5, pos: [0, 1.0, 4.0], mira: [0, 0.12, 1.1] },
  { t: 12.8, pos: [-0.6, 1.5, 6.9], mira: [0, 0.95, 0] },
  { t: 18.6, pos: [0.6, 1.4, 6.3], mira: [0, 0.95, 0] },
  { t: 20.5, pos: [0, 2.3, 7.6], mira: [0, 2.3, 0] },
  { t: 25, pos: [0, 2.35, 8.0], mira: [0, 2.35, 0] },
];

/** Escena completa: monumento, pedestal, regalos, luces y cámara. */
export const Escenario: React.FC<{ readonly abre: readonly [number, number, number] }> = ({ abre }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const oro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D9B45E", metalness: 0.92, roughness: 0.3 }), []);
  const giro = t * 0.42;
  return (
    <>
      <Entorno />
      <Camara claves={ESCENARIO_CLAVES} />
      <ambientLight intensity={0.35} color="#9DB4FF" />
      <directionalLight position={[-3, 5, 4]} intensity={2.2} color="#FFE3B0" />
      <directionalLight position={[3, 3, -4]} intensity={1.6} color="#5C7DFF" />
      <pointLight position={[0, 0.3, 1.8]} intensity={2.2} distance={4} color="#FFC65C" />
      {/* suelo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#0A1A4A" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* pedestal */}
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[1.05, 1.08, 0.12, 64]} />
        <meshStandardMaterial color="#D8D0BE" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.86, 0.88, 0.3, 64]} />
        <meshStandardMaterial color="#E9E2D2" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <torusGeometry args={[0.86, 0.015, 8, 80]} />
        <meshStandardMaterial color="#D9B45E" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* las tres mujeres, espalda con espalda, girando despacio */}
      <group rotation={[0, giro, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <group key={i} position={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} rotation={[0, a, 0]}>
              <Mujer oro={oro} pose={i % 2} />
            </group>
          );
        })}
      </group>
      {/* regalos que se abren */}
      <Regalo pos={[-0.52, -0.42, 1.25]} lado={0.3} color="#0B2A7A" cinta="#E3C06A" abre={abre[0]} giro={0.25} />
      <Regalo pos={[0, -0.42, 1.35]} lado={0.34} color="#E3C06A" cinta="#0B2A7A" abre={abre[1]} />
      <Regalo pos={[0.52, -0.42, 1.25]} lado={0.3} color="#F4F0E6" cinta="#C9A24B" abre={abre[2]} giro={-0.25} />
      {/* más regalos alrededor del pedestal */}
      <Regalo pos={[-1.2, -0.42, 0.4]} lado={0.36} color="#B3122E" cinta="#E3C06A" giro={0.6} />
      <Regalo pos={[1.25, -0.42, 0.35]} lado={0.28} color="#0B2A7A" cinta="#F4F0E6" giro={-0.4} />
      <Regalo pos={[1.05, -0.42, 0.9]} lado={0.22} color="#E3C06A" cinta="#B3122E" giro={0.3} />
      <Regalo pos={[-1.0, -0.42, 0.95]} lado={0.2} color="#F4F0E6" cinta="#0B2A7A" giro={-0.2} />
    </>
  );
};
