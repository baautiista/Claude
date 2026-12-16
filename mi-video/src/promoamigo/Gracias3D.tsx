/**
 * Las Tres Gracias de La Línea con gorros de Papá Noel: modelo 3D facilitado por InfoLinense
 * (public/promoamigo/gracias.stl, simplificado a 220.000 triángulos), en bronce dorado, con regalos y cámara animada.
 */
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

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

/** Modelo 3D de las Tres Gracias facilitado por InfoLinense (STL simplificado), en Z arriba y 50 unidades de alto. */
const ALTO_MODELO = 2.05;
/** Carga el STL fuera del lienzo 3D (así cada fotograma espera al modelo). */
export const useModeloGracias = (): THREE.BufferGeometry | null => {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  const [h] = useState(() => delayRender("Cargando el modelo de las Tres Gracias", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    fetch(staticFile("promoamigo/gracias.stl"))
      .then((r) => r.arrayBuffer())
      .then((b) => {
        const g = new STLLoader().parse(b);
        g.computeBoundingBox();
        const bb = g.boundingBox!;
        g.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -bb.min.z);
        g.computeVertexNormals();
        setGeo(g);
        continueRender(h);
      });
  }, [h]);
  return geo;
};

const Modelo: React.FC<{ readonly oro: THREE.Material; readonly geo: THREE.BufferGeometry }> = ({ oro, geo }) => {
  const k = ALTO_MODELO / 50;
  return <mesh geometry={geo} material={oro} rotation={[-Math.PI / 2, 0, 0]} scale={[k, k, k]} />;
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
  { t: 0, pos: [0, 1.2, 7.0], mira: [0, 0.82, 0] },
  { t: 4.8, pos: [0.5, 1.1, 6.1], mira: [0, 0.8, 0] },
  { t: 6.0, pos: [0, 1.05, 4.3], mira: [0, 0.1, 1.1] },
  { t: 11.5, pos: [0, 1.0, 4.0], mira: [0, 0.12, 1.1] },
  { t: 12.8, pos: [-0.6, 1.4, 7.8], mira: [0, 1.12, 0] },
  { t: 18.6, pos: [0.6, 1.3, 7.2], mira: [0, 1.1, 0] },
  { t: 20.5, pos: [0, 2.3, 7.6], mira: [0, 2.3, 0] },
  { t: 25, pos: [0, 2.35, 8.0], mira: [0, 2.35, 0] },
];

/** Escena completa: monumento, pedestal, regalos, luces y cámara. */
export const Escenario: React.FC<{ readonly abre: readonly [number, number, number]; readonly geo: THREE.BufferGeometry | null }> = ({ abre, geo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const oro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D9B45E", metalness: 0.92, roughness: 0.3, side: THREE.DoubleSide }), []);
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
      <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.86, 0.015, 8, 80]} />
        <meshStandardMaterial color="#D9B45E" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* las tres mujeres, espalda con espalda, girando despacio */}
      <group rotation={[0, giro, 0]}>
        {geo ? <Modelo oro={oro} geo={geo} /> : null}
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
