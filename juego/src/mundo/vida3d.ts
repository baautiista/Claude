import * as THREE from "three";
import { cargarModelo } from "./ciudad/modelosBlender";
import { crearPersonaje, REFERENCIA_HOMBRE, REFERENCIA_MUJER, type Personaje } from "./personajes3d";

/**
 * Capa 3D del sistema de vida. Todo lo que dibuja viene de modelos de Blender (public/modelos/vida)
 * o del personaje de Blender; aquí solo se colocan, se tiñen y se actualizan:
 *  - vecinos nuevos en el sitio de su rutina (los siete de siempre ya están en el mundo);
 *  - mejoras de los proyectos vecinales terminados (jardineras, bancos, escenario);
 *  - decoración de los eventos del día (guirnaldas);
 *  - toldo con rótulo en los negocios de los jugadores;
 *  - vehículos aparcados y el que lleva el jugador.
 * Las mejoras son ficticias del juego y llevan su rótulo para distinguirlas de la ciudad real.
 */

export interface PuenteVida {
  escena: THREE.Scene;
  /** Punto del mapa → mundo, apoyado en el suelo. */
  aMundo(x: number, y: number): THREE.Vector3;
  etiqueta(clase: string, texto: string, pos: THREE.Vector3): { el: HTMLElement; pos: THREE.Vector3 };
  quitarEtiqueta(e: { el: HTMLElement }): void;
  tocable(o: THREE.Object3D, t: { tipo: "vecino"; id: string } | { tipo: "negocio"; id: string } | { tipo: "vehiculo"; id: string }): void;
  quitarTocable(o: THREE.Object3D): void;
  animable(p: Personaje, poner: boolean): void;
  jugador: THREE.Object3D;
}

export interface EstadoVida3D {
  vecinos: { id: string; nombre: string; x: number; y: number; piel: string; pelo: string; ropa: string; edad: number }[];
  mejoras: { id: string; rotulo: string; modelo: string; x: number; y: number }[];
  eventos: { id: string; nombre: string; x: number; y: number; decoracion?: string }[];
  negocios: { id: string; nombre: string; color: string; x: number; y: number; abierto: boolean }[];
  vehiculos: { id: string; tipo: string; modelo?: string; x: number; y: number; enUso: boolean; garaje: boolean }[];
}

/** Vecinos que ya tienen su figura en el mundo (datos/personajes.ts). */
const YA_EN_EL_MUNDO = new Set(["carmen", "lola", "juani", "antonio", "rafa", "marta", "andres"]);
const MUJERES = new Set(["pepa", "manoli", "lucia", "nuria", "elena"]);

interface Colocado {
  obj: THREE.Object3D;
  etiqueta?: { el: HTMLElement; pos: THREE.Vector3 };
  clave: string;
}

export class Vida3D {
  private puestos = new Map<string, Colocado>();
  private vecinos = new Map<string, { p: Personaje; e: { el: HTMLElement; pos: THREE.Vector3 }; x: number; y: number }>();
  private montado: { tipo: string; obj: THREE.Object3D } | null = null;
  /** Multiplicador de velocidad del vehículo en uso (1 = a pie). */
  velocidad = 1;

  constructor(private m: PuenteVida) {}

  private async modelo(nombre: string, tinte?: Record<string, string>) {
    const base = await cargarModelo(`modelos/vida/${nombre}.glb`);
    const o = base.clone(true);
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((mt) => {
        const nombreMat = (mt as THREE.MeshStandardMaterial).name;
        if (!tinte?.[nombreMat]) return mt;
        const n = (mt as THREE.MeshStandardMaterial).clone();
        n.color.set(tinte[nombreMat]);
        return n;
      });
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0];
    });
    return o;
  }

  /** Coloca (o mantiene) un modelo con clave; si cambia la firma, lo rehace. */
  private async poner(clave: string, firma: string, crear: () => Promise<{ obj: THREE.Object3D; etiqueta?: { el: HTMLElement; pos: THREE.Vector3 } }>) {
    const prev = this.puestos.get(clave);
    if (prev?.clave === firma) return;
    if (prev) this.quitar(clave);
    this.puestos.set(clave, { obj: new THREE.Group(), clave: firma });
    try {
      const r = await crear();
      if (this.puestos.get(clave)?.clave !== firma) return; // otra actualización lo sustituyó
      this.m.escena.add(r.obj);
      this.puestos.set(clave, { ...r, clave: firma });
    } catch (e) {
      console.warn("[vida3d]", clave, e);
      this.puestos.delete(clave);
    }
  }

  private quitar(clave: string) {
    const p = this.puestos.get(clave);
    if (!p) return;
    this.m.escena.remove(p.obj);
    this.m.quitarTocable(p.obj);
    if (p.etiqueta) this.m.quitarEtiqueta(p.etiqueta);
    this.puestos.delete(clave);
  }

  actualizar(e: EstadoVida3D) {
    const vivos = new Set<string>();
    // Mejoras de barrio: un modelo por proyecto terminado, con rótulo de mejora del juego.
    e.mejoras.forEach((mj, i) => {
      const k = `mejora:${mj.id}`;
      vivos.add(k);
      void this.poner(k, `${mj.modelo}`, async () => {
        const g = new THREE.Group();
        const n = mj.modelo === "jardinera" ? 3 : mj.modelo === "banco" ? 3 : 1;
        for (let j = 0; j < n; j++) {
          const o = await this.modelo(mj.modelo);
          o.position.set((j - (n - 1) / 2) * (mj.modelo === "banco" ? 2.6 : 3.8), 0, 0);
          g.add(o);
        }
        const p = this.m.aMundo(mj.x + 6 + i * 0.5, mj.y + 6);
        g.position.copy(p);
        return { obj: g, etiqueta: this.m.etiqueta("lugar mejora", `★ ${mj.rotulo}`, p.clone().setY(p.y + 4)) };
      });
    });
    // Decoración de los eventos de hoy.
    for (const ev of e.eventos) {
      if (!ev.decoracion) continue;
      const k = `evento:${ev.decoracion}:${Math.round(ev.x)}:${Math.round(ev.y)}`;
      vivos.add(k);
      void this.poner(k, ev.decoracion, async () => {
        const g = new THREE.Group();
        for (let j = 0; j < 3; j++) {
          const o = await this.modelo(ev.decoracion!);
          o.position.set(0, 0, (j - 1) * 9);
          g.add(o);
        }
        g.position.copy(this.m.aMundo(ev.x, ev.y));
        return { obj: g };
      });
    }
    // Negocios de los jugadores: toldo del color elegido y rótulo con el nombre.
    for (const n of e.negocios) {
      const k = `negocio:${n.id}`;
      vivos.add(k);
      void this.poner(k, `${n.nombre}|${n.color}|${n.abierto}`, async () => {
        const o = await this.modelo("toldo", { Toldo: n.color });
        const p = this.m.aMundo(n.x, n.y);
        o.position.copy(p);
        this.m.tocable(o, { tipo: "negocio", id: n.id });
        return { obj: o, etiqueta: this.m.etiqueta("lugar negocio", `${n.nombre}${n.abierto ? "" : " · cerrado"}`, p.clone().setY(p.y + 6)) };
      });
    }
    // Vehículos aparcados (el que se usa va con el jugador).
    for (const v of e.vehiculos) {
      const k = `vehiculo:${v.id}`;
      if (v.enUso || v.garaje) continue;
      vivos.add(k);
      void this.poner(k, `${Math.round(v.x)}:${Math.round(v.y)}`, async () => {
        const o = await this.modelo(v.modelo ?? v.tipo);
        o.position.copy(this.m.aMundo(v.x + 1.5, v.y + 1));
        o.rotation.y = Math.PI / 2;
        this.m.tocable(o, { tipo: "vehiculo", id: v.id });
        return { obj: o };
      });
    }
    for (const k of [...this.puestos.keys()]) if (!vivos.has(k)) this.quitar(k);
    this.vecinosNuevos(e.vecinos);
    const enUso = e.vehiculos.find((v) => v.enUso);
    void this.montar(enUso ? enUso.modelo ?? enUso.tipo : null);
  }

  private vecinosNuevos(lista: EstadoVida3D["vecinos"]) {
    for (const v of lista) {
      if (YA_EN_EL_MUNDO.has(v.id)) continue;
      let r = this.vecinos.get(v.id);
      if (!r) {
        const mujer = MUJERES.has(v.id);
        const p = crearPersonaje({ ...(mujer ? REFERENCIA_MUJER : REFERENCIA_HOMBRE), piel: v.piel, pelo: v.pelo, ropa: v.ropa, peinado: mujer ? "largo" : "corto", edad: v.edad > 60 ? 1 : 0, barba: null, diadema: undefined });
        this.m.escena.add(p);
        this.m.tocable(p, { tipo: "vecino", id: v.id });
        this.m.animable(p, true);
        const e = this.m.etiqueta("npc", v.nombre, new THREE.Vector3());
        r = { p, e, x: NaN, y: NaN };
        this.vecinos.set(v.id, r);
      }
      if (r.x !== v.x || r.y !== v.y) {
        // Cada vecino en su sitio, un poco separado de los demás que comparten lugar.
        const h = [...v.id].reduce((s, c) => s + c.charCodeAt(0), 0);
        const pos = this.m.aMundo(v.x + 4 + (h % 7) - 3, v.y + 3 + ((h >> 3) % 7) - 3);
        r.p.position.copy(pos);
        r.p.rotation.y = (h % 628) / 100;
        r.e.pos.copy(pos).setY(pos.y + 3.1);
        r.x = v.x;
        r.y = v.y;
      }
    }
  }

  private async montar(modelo: string | null) {
    if ((this.montado?.tipo ?? null) === modelo) return;
    if (this.montado) this.m.jugador.remove(this.montado.obj);
    this.montado = null;
    this.velocidad = 1;
    if (!modelo) return;
    const o = await this.modelo(modelo);
    if (this.montado) return;
    // El vehículo va bajo el personaje, mirando hacia donde mira él (+z).
    o.position.set(0, 0, modelo === "coche" ? 0.4 : 0);
    o.scale.setScalar(1 / Math.max(1e-6, this.m.jugador.scale.x));
    this.m.jugador.add(o);
    this.montado = { tipo: modelo, obj: o };
    this.velocidad = modelo === "bici" ? 1.8 : modelo === "moto" ? 2.6 : 3.2;
  }
}
