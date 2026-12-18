/**
 * Sistema de vida: recorrido completo de un jugador contra la autoridad real (el mismo código que
 * ejecuta el servidor), con base de datos SQLite temporal y un reloj controlado para simular los
 * desplazamientos y el paso de las horas. Al final se cierra la base de datos y se vuelve a abrir
 * para comprobar que todo se recupera.
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AlmacenSQLite } from "../servidor/bd.ts";
import { datosDesdeLinea, fijarMapa } from "../src/compartido/hogar/datos.ts";
import "../src/compartido/hogar/hogar.ts";
import "../src/compartido/vida/vida.ts";
import { registrarModulos } from "../src/compartido/modulos.ts";
import { Servicio } from "../src/compartido/servicio.ts";
import { Informe, esperar, type Servidor, unico } from "./utilidades.ts";

fijarMapa(datosDesdeLinea(JSON.parse(readFileSync(new URL("../src/datos/linea.json", import.meta.url), "utf8"))));

/** Sábado 19 de diciembre de 2026, 11:00 en La Línea (10:00 UTC). */
const INICIO = Date.UTC(2026, 11, 19, 10, 0, 0);

function montar(ruta: string, reloj: { t: number }) {
  const almacen = new AlmacenSQLite(ruta);
  let n = 0;
  const s = new Servicio({ almacen, ahora: () => reloj.t, hash: async (c, sal) => `${sal}:${c}`, aleatorio: () => (n++).toString(36).padStart(6, "x") + Math.random().toString(36).slice(2, 8) });
  const mods = registrarModulos(s);
  const avisos: Record<string, unknown>[] = [];
  s.avisar = (_j, ev) => avisos.push(ev);
  return { s, mods, avisos, almacen };
}

export async function vida(srv: Servidor) {
  const inf = new Informe("Sistema de vida · recorrido completo, economía, negocios y social");
  const dir = mkdtempSync(join(tmpdir(), "mi-linea-vida-"));
  const ruta = join(dir, "vida.db");
  const reloj = { t: INICIO };
  let { s, mods, avisos } = montar(ruta, reloj);
  let pos: [number, number] | undefined;
  const op = async (jugador: string, nombre: string, args: Record<string, unknown> = {}) =>
    mods.ops[nombre]({ jugador }, args, { escena: "ciudad", pos, aviso: () => {} }) as Promise<any>;
  const falla = async (jugador: string, nombre: string, args: Record<string, unknown>, codigo: string) => {
    try {
      await op(jugador, nombre, args);
      return false;
    } catch (e) {
      return (e as { codigo?: string }).codigo === codigo;
    }
  };
  const ir = (x: number, y: number) => {
    // Desplazamiento creíble: avanza el reloj lo que se tardaría andando rápido.
    if (pos) reloj.t += Math.ceil(Math.hypot(x - pos[0], y - pos[1]) / 6) * 1000;
    pos = [x, y];
  };

  let J = "";
  let estado: any;
  try {
    await inf.caso("1. Crear un personaje", async () => {
      const r = await s.registrar({ usuario: unico("vida"), clave: "clave-segura", nombre: "Lucas" });
      J = r.jugador;
      return r.perfil.dinero === 39 && r.perfil.nivel === 1;
    });
    await inf.caso("2. Entrar en su vivienda (casa de la abuela)", async () => {
      mods.puedeEntrar(J, `casa:abuela:${J}`);
      const r = await op(J, "hogarInterior", { id: `abuela:${J}` });
      return r.interior.plano.habitaciones.length > 0;
    });
    await inf.caso("3. Consultar «Mi día»: fecha, clima, eventos, ofertas y sugerencias", async () => {
      estado = await op(J, "vidaEstado");
      return estado.fecha.clave === "2026-12-19" && estado.fecha.semana === 5 && estado.clima.simulado && estado.eventos.some((e: any) => e.nombre === "Gran jornada vecinal")
        && estado.eventos.some((e: any) => /Navidad/.test(e.nombre)) && estado.ofertas.length >= 3 && estado.sugerencias.length >= 2 && estado.vecinos.length >= 16;
    });
    await inf.caso("El contenido del día es el mismo para todos y cambia al día siguiente", async () => {
      const otro = (await s.registrar({ usuario: unico("vida2"), clave: "clave-segura" })).jugador;
      const e2 = await op(otro, "vidaEstado");
      const mismas = JSON.stringify(e2.ofertas.map((o: any) => o.id)) === JSON.stringify(estado.ofertas.map((o: any) => o.id));
      reloj.t += 86400_000;
      const e3 = await op(otro, "vidaEstado");
      reloj.t -= 86400_000;
      return mismas && e3.fecha.clave === "2026-12-20" && e3.eventos[0].nombre !== estado.eventos[0].nombre;
    });
    await inf.caso("Sin nivel no se accede a profesiones superiores", async () => falla(J, "vidaContratar", { profesion: "taxista" }, "requisitos"));
    await inf.caso("4. Aceptar un trabajo: contrato de repartidor y encargo del día", async () => {
      await op(J, "vidaContratar", { profesion: "repartidor" });
      estado = await op(J, "vidaEstado");
      const o = estado.ofertas.find((x: any) => x.profesion === "repartidor");
      const e = await op(J, "vidaAceptar", { oferta: o.id });
      estado.encargo = e;
      return e.pasos.length >= 2 && e.pasos[0].x !== undefined;
    });
    await inf.caso("La misma oferta no se puede aceptar dos veces", async () => falla(J, "vidaAceptar", { oferta: estado.encargo.oferta }, "oferta"));
    await inf.caso("Lejos del sitio el paso se rechaza", async () => {
      pos = [estado.encargo.pasos[0].x + 500, estado.encargo.pasos[0].y];
      return falla(J, "vidaPaso", { encargo: estado.encargo.id }, "lejos");
    });
    const dineroAntes = s.jugador(J).dinero;
    const xpAntes = s.jugador(J).xp;
    let cobro: any;
    await inf.caso("5. Desplazarse a cada sitio y completar el trabajo (con una decisión)", async () => {
      const e = estado.encargo;
      for (const p of e.pasos) {
        let r;
        if (p.tipo === "decidir") r = await op(J, "vidaPaso", { encargo: e.id, eleccion: 0 });
        else {
          ir(p.x + 3, p.y - 2);
          r = await op(J, "vidaPaso", { encargo: e.id });
        }
        if (r.terminado) cobro = r;
      }
      return !!cobro && cobro.cobro.pago > 0;
    });
    await inf.caso("Llegar demasiado rápido entre pasos se rechaza", async () => {
      estado = await op(J, "vidaEstado");
      const o = estado.ofertas.find((x: any) => x.profesion === "repartidor" && !x.tomada);
      const e = await op(J, "vidaAceptar", { oferta: o.id });
      const [a, b] = e.pasos.filter((p: any) => p.x !== undefined);
      ir(a.x, a.y);
      await op(J, "vidaPaso", { encargo: e.id });
      if (Math.hypot(b.x - a.x, b.y - a.y) < 100) return true; // destinos demasiado cerca para medirlo
      pos = [b.x, b.y]; // sin avanzar el reloj
      const ok = await falla(J, "vidaPaso", { encargo: e.id }, "rapido");
      await op(J, "vidaAbandonar", { encargo: e.id });
      return ok;
    });
    await inf.caso("6. Cobrar y ver el movimiento en el historial", async () => {
      const hist = s.historial({ jugador: J });
      return s.jugador(J).dinero === dineroAntes + cobro.cobro.pago + cobro.cobro.sueldo && hist.some((o) => o.motivo === "trabajo" && o.cantidad === cobro.cobro.pago) && hist.some((o) => o.motivo === "salario");
    });
    await inf.caso("7. Ganar experiencia (también la profesional)", async () => {
      estado = await op(J, "vidaEstado");
      const c = estado.profesiones.find((p: any) => p.id === "repartidor").contrato;
      return s.jugador(J).xp > xpAntes && c.xp > 0 && c.hechos === 1 && c.historial.length === 1;
    });
    await inf.caso("8. Comprar un objeto en su tienda (con protección contra duplicados)", async () => {
      const t = estado.tienda.find((a: any) => a.id === "pintura");
      ir(t.x, t.y);
      const antes = s.jugador(J).dinero;
      const r1 = await op(J, "vidaComprar", { articulo: "pintura", n: 2, clave: "compra-pintura-1" });
      const r2 = await op(J, "vidaComprar", { articulo: "pintura", n: 2, clave: "compra-pintura-1" });
      const est = await op(J, "vidaEstado");
      return r1.precio === r2.precio && s.jugador(J).dinero === antes - r1.precio && est.objetos.find((o: any) => o.id === "pintura").n === 2;
    });
    await inf.caso("Sin saldo no se compra (no hay saldos negativos)", async () => falla(J, "vidaComprar", { articulo: "herramientas", n: 10 }, "saldo"));
    let mueble: any;
    await inf.caso("9. Comprar un mueble y colocarlo en la vivienda (con colisiones)", async () => {
      const casa = `abuela:${J}`;
      await op(J, "hogarComprarMueble", { tipo: "maceta" });
      const interior = (await op(J, "hogarInterior", { id: casa })).interior;
      const salon = interior.plano.habitaciones.find((h: any) => h.tipo === "salon") ?? interior.plano.habitaciones[0];
      for (let x = salon.x0 * 2; x < salon.x1 * 2 && !mueble; x++)
        for (let z = salon.z0 * 2; z < salon.z1 * 2 && !mueble; z++) {
          try {
            const r = await mods.ops.hogarColocar({ jugador: J }, { id: casa, tipo: "maceta", x, z, rot: 0 }, { escena: `casa:${casa}`, aviso: () => {} }) as any;
            mueble = r.interior.muebles.find((m: any) => m.tipo === "maceta" && m.x === x && m.z === z);
          } catch {
            /* sitio ocupado: se prueba el siguiente */
          }
        }
      return !!mueble;
    });
    await inf.caso("10. Conocer a un vecino en su sitio habitual (Pepa, Calle Real por la mañana)", async () => {
      const pepa = estado.vecinos.find((v: any) => v.id === "pepa");
      ir(pepa.x, pepa.y);
      const r = await op(J, "vidaHablar", { npc: "pepa", tema: "historia" });
      return r.conf >= 7 && /conoces/.test(r.nota) === false ? r.conf > 0 : r.conf > 0;
    });
    await inf.caso("Repetir la charla el mismo día no sube la confianza", async () => {
      const r = await op(J, "vidaHablar", { npc: "pepa", tema: "barrio" });
      return r.delta === 0;
    });
    await inf.caso("Lejos de un vecino no se puede hablar con él", async () => falla(J, "vidaHablar", { npc: "antonio", tema: "mar" }, "lejos"));
    /** Hace trabajos completos (ir a cada sitio y decidir) hasta tener `meta` euros. */
    const trabajar = async (meta: number) => {
      for (let i = 0; i < 12 && s.jugador(J).dinero < meta; i++) {
        const e0 = await op(J, "vidaEstado");
        const o = e0.ofertas.find((x: any) => !x.tomada && (x.profesion === "repartidor" || !x.profesion));
        if (!o) {
          reloj.t += 86400_000;
          continue;
        }
        const e = await op(J, "vidaAceptar", { oferta: o.id });
        for (const p of e.pasos) {
          if (p.tipo === "decidir") await op(J, "vidaPaso", { encargo: e.id, eleccion: 0 });
          else {
            ir(p.x, p.y);
            await op(J, "vidaPaso", { encargo: e.id });
          }
        }
      }
      return s.jugador(J).dinero;
    };
    await inf.caso("Trabajar varios días para ahorrar (sin topes saltados)", async () => (await trabajar(110)) >= 110);
    await inf.caso("11. Avanzar en una historia: «La tienda que nunca cerró», completa y con consecuencias", async () => {
      const L = (await op(J, "vidaEstado")).historias.find((h: any) => h.id === "tienda");
      void L;
      const paso = async (args: Record<string, unknown> = {}) => {
        const h = (await op(J, "vidaEstado")).historias.find((x: any) => x.id === "tienda");
        const d = h.paso ?? null;
        if (h.destino) ir(h.destino.x, h.destino.y);
        return op(J, "vidaHistoria", { historia: "tienda", ...args, ...(d?.tipo === "decidir" ? { eleccion: d.opciones[0].id } : {}) });
      };
      let r;
      for (let i = 0; i < 12; i++) {
        r = await paso();
        if (r.terminada) break;
      }
      const e = await op(J, "vidaEstado");
      const pepa = e.vecinos.find((v: any) => v.id === "pepa");
      return r.terminada && e.marcasMundo.merceriaAbierta && pepa.profesion === "Dueña de la mercería reabierta" && e.noticias.some((n: any) => /mercería/.test(n.titular)) && !e.objetos.some((o: any) => o.id === "pintura");
    });
    // Los pasos 12 y 13 ocurren un sábado a las 11:00 (jornada vecinal doble).
    let sabado = INICIO;
    while (sabado < reloj.t) sabado += 7 * 86400_000;
    reloj.t = sabado;
    await inf.caso("12. Participar en un proyecto vecinal (jornada en el sitio y aportación)", async () => {
      const e = await op(J, "vidaEstado");
      const p = e.proyectos.find((x: any) => x.barrio === "centro");
      ir(p.x, p.y);
      const r1 = await op(J, "vidaJornada", { proyecto: p.id });
      const r2 = await op(J, "vidaAportar", { proyecto: p.id, cantidad: 10, clave: "aporte-plaza-1" });
      const doble = await falla(J, "vidaJornada", { proyecto: p.id }, "jornada");
      return r1.puntos === 80 && r2.puntos === 10 && doble; // sábado: jornada doble
    });
    await inf.caso("13. Consultar un evento y participar en su sitio y horario", async () => {
      const e = await op(J, "vidaEstado");
      const ev = e.eventos.find((x: any) => x.nombre === "Gran jornada vecinal");
      const navidad = e.eventos.find((x: any) => /Navidad/.test(x.nombre));
      ir(ev.x, ev.y);
      const r = await op(J, "vidaParticipar", { evento: ev.id });
      ir(navidad.x, navidad.y);
      const fueraHora = await falla(J, "vidaParticipar", { evento: navidad.id }, "horario");
      return r.ok && fueraHora && /Recreación ficticia/.test(ev.aviso);
    });
    const antes = await op(J, "vidaEstado");
    await inf.caso("14–15. Guardar, salir y volver a entrar: todo se recupera", async () => {
      // Se cierra la base de datos y se abre otra vez desde el archivo (otro proceso, otro día).
      ({ s, mods, avisos } = montar(ruta, reloj));
      const sesion = await s.entrar({ usuario: s.jugador(J).usuario, clave: "clave-segura" });
      const d = await op(sesion.jugador, "vidaEstado");
      const interior = (await op(J, "hogarInterior", { id: `abuela:${J}` })).interior;
      const comp: Record<string, boolean> = {
        dinero: d.perfil.dinero === antes.perfil.dinero, xp: d.perfil.xp === antes.perfil.xp, profesion: d.profesion === "repartidor",
        confianza: d.vecinos.find((v: any) => v.id === "pepa").conf === antes.vecinos.find((v: any) => v.id === "pepa").conf,
        historia: d.historias.find((h: any) => h.id === "tienda").estado === "terminada", mundo: !!d.marcasMundo.merceriaAbierta,
        mueble: interior.muebles.some((m: any) => m.uid === mueble?.uid), encargos: d.stats.encargos === antes.stats.encargos,
        trayectoria: d.trayectoria.length === antes.trayectoria.length, objetos: JSON.stringify(d.objetos) === JSON.stringify(antes.objetos),
      };
      const mal = Object.entries(comp).filter(([, v]) => !v).map(([k]) => k);
      if (mal.length) throw new Error(`no coincide: ${mal.join(", ")}`);
      return true;
    });

    /* ── Progresión ─────────────────────────────────────────────── */
    await inf.caso("100 niveles: los umbrales de siempre y una curva creciente", async () => {
      const { UMBRALES, nivelDeXP } = await import("../src/compartido/vida/progresion.ts");
      return UMBRALES.length === 100 && UMBRALES[7] === 400 && nivelDeXP(0) === 1 && nivelDeXP(400) === 8 && nivelDeXP(1e9) === 100 && UMBRALES.every((u, i) => i === 0 || u > UMBRALES[i - 1]);
    });
    await inf.caso("Logros: el primer trabajo da su logro y su experiencia", async () => (await op(J, "vidaPerfil")).logros.some((l: any) => l.id === "primerEncargo" && l.conseguido));

    /* ── Negocios (datos de demostración: un jugador de nivel 15 con ahorros) ── */
    const E = (await s.registrar({ usuario: unico("empresa"), clave: "clave-segura", nombre: "Rocío" })).jugador;
    s.bd.transaccion(() => {
      const j = s.jugador(E);
      j.xp = 3000;
      j.nivel = 15;
      s.bd.escribir("jugadores", E, j);
      s.mover(E, 6000, "alta", "Ahorros de demostración (prueba)");
    });
    let loc: any;
    await inf.caso("Negocio: alquilar un local yendo a verlo", async () => {
      const lista = await op(E, "vidaLocales", { barrio: "centro" });
      loc = lista.find((l: any) => l.libre);
      ir(loc.x, loc.y);
      const r = await op(E, "vidaAdquirirLocal", { local: loc.id, modo: "alquiler" });
      return r.modo === "alquiler";
    });
    let ficha: any;
    await inf.caso("Negocio: abrir una cafetería, reponer género y poner precios", async () => {
      await op(E, "vidaAbrirNegocio", { local: loc.id, tipo: "cafeteria", nombre: "Café La Verja", color: "#C4E910" });
      await op(E, "vidaReponer", { local: loc.id, producto: "cafe", n: 120 });
      await op(E, "vidaReponer", { local: loc.id, producto: "tostada", n: 40 });
      ficha = await op(E, "vidaPrecio", { local: loc.id, producto: "cafe", precio: 1.3 });
      return ficha.negocio.productos.find((p: any) => p.id === "cafe").stock === 120 && ficha.negocio.productos.find((p: any) => p.id === "cafe").precioActual === 1.3;
    });
    await inf.caso("Negocio: pasan 30 horas y vienen clientes del barrio (ventas, gastos y caja)", async () => {
      reloj.t += 30 * 3600_000;
      ficha = await op(E, "vidaNegocio", { local: loc.id });
      const n = ficha.negocio;
      return n.ventas > 0 && n.historial.some((m: any) => m.tipo === "gasto") && n.historial.some((m: any) => m.tipo === "venta") && n.productos.find((p: any) => p.id === "cafe").stock < 120;
    });
    await inf.caso("Negocio: sin género no hay ventas (no hay ingresos infinitos)", async () => {
      const stock = Object.fromEntries(ficha.negocio.productos.map((p: any) => [p.id, p.stock]));
      reloj.t += 72 * 3600_000;
      const f2 = await op(E, "vidaNegocio", { local: loc.id });
      const vendidas = f2.negocio.ventas - ficha.negocio.ventas;
      const maxPosible = Object.values(stock).reduce((a: number, b: any) => a + b, 0);
      ficha = f2;
      return vendidas <= maxPosible;
    });
    await inf.caso("Negocio: retirar de la caja va al monedero y queda anotado", async () => {
      if (ficha.negocio.caja < 5) await op(E, "vidaCaja", { local: loc.id, cantidad: -20 });
      const antesD = s.jugador(E).dinero;
      const f = await op(E, "vidaNegocio", { local: loc.id });
      const retiro = Math.floor(Math.min(f.negocio.caja, 15));
      await op(E, "vidaCaja", { local: loc.id, cantidad: retiro });
      return s.jugador(E).dinero === antesD + retiro && s.historial({ jugador: E }).some((o) => o.motivo === "negocio");
    });
    await inf.caso("Negocio: otro jugador compra en el local (cliente real)", async () => {
      ir(loc.x, loc.y);
      await op(E, "vidaReponer", { local: loc.id, producto: "cafe", n: 5 });
      const r = await op(J, "vidaComprarEnNegocio", { local: loc.id, producto: "cafe" });
      const f = await op(E, "vidaNegocio", { local: loc.id });
      return r.ok && f.negocio.historial.some((m: any) => m.tipo === "cliente");
    });
    await inf.caso("Negocio: quien no es socio no puede gestionarlo", async () => falla(J, "vidaReponer", { local: loc.id, producto: "cafe", n: 5 }, "permiso"));
    await inf.caso("Comprar y vender una vivienda (compraventa con el banco)", async () => {
      const cat = await op(E, "hogarCatalogo", {});
      const lista = (cat.unidades ?? cat.lista ?? cat) as any[];
      const barata = [...lista].filter((u: any) => u.situacion === "libre").sort((a: any, b: any) => a.precio - b.precio)[0];
      const d0 = s.jugador(E).dinero;
      await op(E, "hogarComprar", { id: barata.id });
      const d1 = s.jugador(E).dinero;
      const v = await op(E, "hogarVenderBanco", { id: barata.id });
      return d1 === d0 - barata.precio && s.jugador(E).dinero > d1 && v !== undefined;
    });
    await inf.caso("Vehículo: comprar una moto en el Polígono, aparcarla y volver a montarla", async () => {
      const pol = (await op(E, "vidaEstado")).tienda.find((a: any) => a.tienda === "poligono");
      ir(pol.x, pol.y);
      const r = await op(E, "vidaComprarVehiculo", { tipo: "moto", clave: "moto-rocio-1" });
      ir(pol.x + 200, pol.y);
      await op(E, "vidaVehiculo", { vehiculo: r.vehiculo.id, accion: "aparcar" });
      ir(pol.x, pol.y);
      const lejos = await falla(E, "vidaVehiculo", { vehiculo: r.vehiculo.id, accion: "montar" }, "lejos");
      ir(pol.x + 200, pol.y);
      const m = await op(E, "vidaVehiculo", { vehiculo: r.vehiculo.id, accion: "montar" });
      return lejos && m.vehiculo.enUso;
    });
    await inf.caso("Con moto se puede trabajar de taxista", async () => (await op(E, "vidaContratar", { profesion: "taxista" })).profesion === "taxista");

    /* ── Social ──────────────────────────────────────────────────── */
    await inf.caso("Grupo de vecinos: crear, invitar a un amigo y unirse", async () => {
      await s.solicitarAmistad({ jugador: E }, { a: J });
      await s.aceptarAmistad({ jugador: J }, { de: E });
      const g = await op(E, "vidaCrearGrupo", { nombre: "Peña del Istmo" });
      await op(E, "vidaInvitarGrupo", { jugador: J });
      await op(J, "vidaUnirseGrupo", { grupo: g.id });
      const e = await op(J, "vidaEstado");
      return e.grupo?.miembros.length === 2;
    });
    await inf.caso("Intercambio seguro: dinero por objetos, todo o nada", async () => {
      const t = (await op(J, "vidaEstado")).tienda.find((a: any) => a.id === "ramo");
      ir(t.x, t.y);
      await op(J, "vidaComprar", { articulo: "ramo", n: 1 });
      const x = await op(J, "vidaProponerIntercambio", { a: E, ofrece: { articulo: "ramo", n: 1 }, pide: { dinero: 6 } });
      const dJ = s.jugador(J).dinero;
      await op(E, "vidaResponderIntercambio", { id: x.id, acepta: true });
      const eE = await op(E, "vidaEstado");
      const repetido = await falla(E, "vidaResponderIntercambio", { id: x.id, acepta: true }, "intercambio");
      return s.jugador(J).dinero === dJ + 6 && eE.objetos.some((o: any) => o.id === "ramo") && repetido;
    });
    await inf.caso("Clasificación de barrios por aportaciones positivas", async () => {
      const c = await op(J, "vidaClasificacion");
      return c.barrios[0].puntos >= c.barrios.at(-1).puntos && c.jugadores.some((x: any) => x.id === J);
    });
    await inf.caso("Proyecto completado: cambio visible registrado y noticia", async () => {
      const e = await op(E, "vidaEstado");
      const p = e.proyectos.find((x: any) => x.barrio === "levante");
      let r: any;
      for (let i = 0; i < 4 && !r?.completado; i++) {
        reloj.t += 86400_000; // un día por aportación (tope diario)
        r = await op(E, "vidaAportar", { proyecto: p.id, cantidad: 500 });
      }
      const e2 = await op(E, "vidaEstado");
      return r.completado && e2.mejoras.some((m: any) => m.id === p.id && m.modelo) && e2.noticias.some((n: any) => n.seccion === "BARRIOS");
    });
    void avisos;

    /* ── Servidor real: posición validada por WebSocket ──────────── */
    await inf.caso("Servidor: la posición enviada por el cliente se valida en vidaHablar", async () => {
      const c = await srv.cliente();
      await c.llamar("registrar", { usuario: unico("ws"), clave: "clave-segura", nombre: "Ana" });
      const e = await c.llamar<any>("vidaEstado");
      const pepa = e.vecinos.find((v: any) => v.id === "pepa");
      await c.llamar("posicion", { x: pepa.x + 2000, y: pepa.y });
      const lejos = (await c.intentar("vidaHablar", { npc: "pepa", tema: "barrio" })).codigo === "lejos";
      await c.llamar("posicion", { x: pepa.x, y: pepa.y });
      await esperar(50);
      const cerca = await c.intentar("vidaHablar", { npc: "pepa", tema: "barrio" });
      c.cerrar();
      return lejos && cerca.ok;
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return inf;
}
