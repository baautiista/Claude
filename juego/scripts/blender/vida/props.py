"""
Modelos del sistema de vida, hechos en Blender: mejoras vecinales, decoración de fiestas, el toldo de
los negocios de los jugadores y los vehículos que se pueden comprar.

  /opt/blender-venv/bin/python scripts/blender/vida/props.py [nombre …]

Crea, para cada modelo, city-reconstruction/blender/blend/vida/<nombre>.blend (editable) y
public/modelos/vida/<nombre>.glb (meshopt). Coordenadas del juego: x este, y sur, z arriba, en metros;
los vehículos miran hacia +y (en three.js, +z), como el personaje con rotación 0.

Materiales con nombre fijo para que el juego pueda teñirlos: «Toldo» (color del negocio) y
«Carroceria» (color del vehículo).
"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "singulares"))
import base as B  # noqa: E402


def escena(nombre):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    col = bpy.data.collections.new(nombre.upper())
    bpy.context.scene.collection.children.link(col)
    return col, B.vacio(nombre, col, {"vida": nombre})


def terminar(nombre, piezas, col, raiz):
    obs = [p.objeto(col, raiz) for p in piezas if p.f]
    tri = sum(p.triangulos() for p in piezas)
    blend, glb = B.exportar(nombre, f"modelos/vida/{nombre}.glb", carpeta="vida")
    print(f"{nombre}: {tri} triángulos · {os.path.getsize(glb) // 1024} KB · {len(obs)} objetos")


def copa(P, c, r, z, mat, n=8):
    """Mata de hojas: tres esferas achatadas."""
    for dx, dy, k in ((0, 0, 1.0), (r * 0.45, r * 0.2, 0.75), (-r * 0.35, -r * 0.3, 0.7)):
        P.esfera((c[0] + dx, c[1] + dy, z + r * 0.5 * k), r * k, mat, n=n, achatar=0.75)


def jardinera():
    col, raiz = escena("jardinera")
    M = B.Materiales({})
    M.nuevo("Hormigon", "#D8D2C6", rugosidad=0.9)
    M.nuevo("Tierra", "#5A3E2B", rugosidad=1)
    M.nuevo("Hojas", "#3F8E3A", rugosidad=0.85)
    M.nuevo("Flores", "#FF4D7A", rugosidad=0.7)
    M.nuevo("Madera", "#8A5A35", rugosidad=0.8)
    P = B.Pieza("Jardinera_cuerpo", (0, 0), M)
    V = B.Pieza("Jardinera_plantas", (0, 0), M)
    # Macetero de 3 × 1,2 m con banco de madera adosado.
    P.caja((0, 0), 0, 3.0, 1.2, 0, 0.6, "Hormigon", base=False)
    P.caja((0, 0), 0, 2.8, 1.0, 0.5, 0.55, "Tierra")
    for i in range(5):
        P.caja((-1.2 + i * 0.6, 0.85), 0, 0.5, 0.08, 0.42, 0.46, "Madera")
    P.caja((0, 0.85), 0, 3.0, 0.4, 0.38, 0.42, "Madera")
    for x in (-1.3, 1.3):
        P.caja((x, 0.85), 0, 0.08, 0.36, 0, 0.38, "Hormigon")
    # Arbolito central y matas con flores.
    V.cilindro((0, 0), 0.07, 0.55, 1.8, "Madera", n=6, r1=0.05)
    copa(V, (0, 0), 0.6, 1.6, "Hojas", n=8)
    for x in (-1.05, 1.05):
        copa(V, (x, 0), 0.32, 0.55, "Hojas", n=6)
        for k in range(4):
            a = k * math.pi / 2 + 0.4
            V.esfera((x + math.cos(a) * 0.22, math.sin(a) * 0.2, 0.95), 0.07, "Flores", n=5)
    terminar("jardinera", [P, V], col, raiz)


def banco():
    col, raiz = escena("banco")
    M = B.Materiales({})
    M.nuevo("Fundicion", "#2A2E33", rugosidad=0.5, metal=0.6)
    M.nuevo("Madera", "#9A6338", rugosidad=0.75)
    P = B.Pieza("Banco", (0, 0), M)
    for x in (-0.8, 0.8):
        P.caja((x, 0.0), 0, 0.08, 0.5, 0, 0.45, "Fundicion")
        P.tubo((x, 0.22, 0.45), (x, 0.28, 0.85), 0.03, "Fundicion", n=5)
    for i in range(3):
        P.caja((0, -0.18 + i * 0.16), 0, 1.9, 0.12, 0.43, 0.47, "Madera")
    for i in range(2):
        P.caja((0, 0.27), 0, 1.9, 0.04, 0.58 + i * 0.16, 0.7 + i * 0.16, "Madera")
    terminar("banco", [P], col, raiz)


def guirnalda():
    """Dos mástiles con una guirnalda de banderines entre ellos (12 m)."""
    col, raiz = escena("guirnalda")
    M = B.Materiales({})
    M.nuevo("Mastil", "#F2F2F2", rugosidad=0.6, metal=0.3)
    colores = ["#1F5EFF", "#C4E910", "#FF1254", "#FFFFFF", "#FFB400"]
    for i, c in enumerate(colores):
        M.nuevo(f"Banderin{i}", c, rugosidad=0.8)
    M.nuevo("Cuerda", "#444444", rugosidad=0.9)
    M.nuevo("Bombilla", "#FFF1C2", rugosidad=0.3, emisivo=("#FFD27A", 0.6))
    P = B.Pieza("Guirnalda_mastiles", (0, 0), M)
    F = B.Pieza("Guirnalda_banderines", (0, 0), M)
    L = 6.0
    for x in (-L, L):
        P.cilindro((x, 0), 0.07, 0, 5.2, "Mastil", n=8)
        P.cilindro((x, 0), 0.2, 0, 0.1, "Mastil", n=8)
    n = 22
    for k in range(n):
        t0, t1 = k / n, (k + 1) / n
        z = lambda t: 5.0 - 0.9 * math.sin(math.pi * t)  # noqa: E731
        x0, x1 = -L + 2 * L * t0, -L + 2 * L * t1
        P.tubo((x0, 0, z(t0)), (x1, 0, z(t1)), 0.012, "Cuerda", n=4)
        xm, zm = (x0 + x1) / 2, (z(t0) + z(t1)) / 2
        F.poli([(x0 + 0.05, 0, zm), (x1 - 0.05, 0, zm), (xm, 0, zm - 0.42)], f"Banderin{k % len(colores)}", (0, -1, 0))
        F.poli([(x0 + 0.05, 0, zm), (x1 - 0.05, 0, zm), (xm, 0, zm - 0.42)], f"Banderin{k % len(colores)}", (0, 1, 0))
        if k % 2 == 0:
            P.esfera((x0, 0, z(t0) - 0.08), 0.06, "Bombilla", n=5)
    terminar("guirnalda", [P, F], col, raiz)


def escenario():
    col, raiz = escena("escenario")
    M = B.Materiales({})
    M.nuevo("Tarima", "#6B4A2E", rugosidad=0.8)
    M.nuevo("Estructura", "#2C2F35", rugosidad=0.5, metal=0.5)
    M.nuevo("Lona", "#1F5EFF", rugosidad=0.7)
    M.nuevo("Faldon", "#101418", rugosidad=0.9)
    P = B.Pieza("Escenario", (0, 0), M)
    P.caja((0, 0), 0, 6.0, 4.0, 0, 0.9, "Faldon")
    P.caja((0, 0), 0, 6.1, 4.1, 0.9, 1.0, "Tarima")
    for x in (-2.9, 2.9):
        for y in (-1.9, 1.9):
            P.cilindro((x, y), 0.07, 1.0, 4.6, "Estructura", n=6)
    P.caja((0, -1.9), 0, 6.0, 0.12, 4.5, 4.7, "Estructura")
    P.caja((0, 1.9), 0, 6.0, 0.12, 4.5, 4.7, "Estructura")
    P.poli([(-3.1, -2.1, 4.7), (3.1, -2.1, 4.7), (3.1, 0, 5.4), (-3.1, 0, 5.4)], "Lona", (0, -1, 1))
    P.poli([(-3.1, 2.1, 4.7), (3.1, 2.1, 4.7), (3.1, 0, 5.4), (-3.1, 0, 5.4)], "Lona", (0, 1, 1))
    P.poli([(-3.0, -1.95, 1.0), (3.0, -1.95, 1.0), (3.0, -1.95, 4.5), (-3.0, -1.95, 4.5)], "Lona", (0, 1, 0))
    for i in range(3):
        P.caja((0, 2.35 + i * 0.3), 0, 1.6, 0.3, 0, 0.3 * (3 - i), "Tarima")
    terminar("escenario", [P], col, raiz)


def toldo():
    """Toldo con faldón y rótulo para la fachada de un negocio (5 m). El juego tiñe «Toldo»."""
    col, raiz = escena("toldo")
    M = B.Materiales({})
    M.nuevo("Toldo", "#FFFFFF", rugosidad=0.75)
    M.nuevo("Rotulo", "#FFFFFF", rugosidad=0.5)
    M.nuevo("Hierro", "#2B2E33", rugosidad=0.5, metal=0.6)
    P = B.Pieza("Toldo", (0, 0), M)
    R = B.Pieza("Rotulo", (0, 0), M)
    a, fondo = 2.5, 1.5
    # Lona inclinada desde la pared (y = 0) hacia la calle (y = fondo), y su faldón ondulado.
    P.poli([(-a, 0, 3.4), (a, 0, 3.4), (a, fondo, 2.7), (-a, fondo, 2.7)], "Toldo", (0, 1, 1))
    P.poli([(-a, 0, 3.4), (a, 0, 3.4), (a, fondo, 2.7), (-a, fondo, 2.7)], "Toldo", (0, -1, -1))
    for k in range(10):
        x0 = -a + k * (2 * a / 10)
        x1 = x0 + 2 * a / 10
        P.poli([(x0, fondo, 2.7), (x1, fondo, 2.7), ((x0 + x1) / 2, fondo, 2.35)], "Toldo", (0, 1, 0))
    for x in (-a, a):
        P.tubo((x, 0, 3.4), (x, fondo, 2.7), 0.025, "Hierro", n=4)
    # Rótulo sobre el toldo (UV 0–1 para que el juego escriba el nombre).
    R.caja((0, 0.06), 0, 3.6, 0.1, 3.55, 4.15, "Rotulo")
    terminar("toldo", [P, R], col, raiz)


def rueda(P, c, r, ancho, mat_neum, mat_llanta, eje="x"):
    for s in (-1, 1):
        pass
    n = 14
    x0, x1 = c[0] - ancho / 2, c[0] + ancho / 2
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        q = lambda x, a, rr: (x, c[1] + math.cos(a) * rr, c[2] + math.sin(a) * rr)  # noqa: E731
        am = (a0 + a1) / 2
        P.poli([q(x0, a0, r), q(x1, a0, r), q(x1, a1, r), q(x0, a1, r)], mat_neum, (0, math.cos(am), math.sin(am)))
        for x, sg in ((x0, -1), (x1, 1)):
            P.poli([q(x, a0, r), q(x, a1, r), q(x, a1, r * 0.55), q(x, a0, r * 0.55)], mat_neum, (sg, 0, 0))
            P.poli([(x, c[1], c[2]), q(x, a0, r * 0.55), q(x, a1, r * 0.55)], mat_llanta, (sg, 0, 0))


def bici():
    col, raiz = escena("bici")
    M = B.Materiales({})
    M.nuevo("Carroceria", "#1F5EFF", rugosidad=0.4, metal=0.4)
    M.nuevo("Neumatico", "#1A1A1A", rugosidad=0.9)
    M.nuevo("Llanta", "#C8CCD2", rugosidad=0.3, metal=0.8)
    M.nuevo("Sillin", "#222222", rugosidad=0.7)
    P = B.Pieza("Bici", (0, 0), M)
    r = 0.34
    tr, de = (0, -0.52, r), (0, 0.52, r)
    rueda(P, tr, r, 0.05, "Neumatico", "Llanta")
    rueda(P, de, r, 0.05, "Neumatico", "Llanta")
    pedal, sillin, manillar = (0, -0.05, 0.32), (0, -0.25, 0.92), (0, 0.38, 0.98)
    for a, b in ((tr, pedal), (pedal, sillin), (tr, (0, -0.22, 0.86)), ((0, -0.22, 0.86), (0, 0.33, 0.86)), (pedal, (0, 0.33, 0.86)), ((0, 0.33, 0.86), de), ((0, 0.33, 0.86), manillar)):
        P.tubo(a, b, 0.022, "Carroceria", n=5)
    P.tubo((-0.25, 0.38, 0.98), (0.25, 0.38, 0.98), 0.018, "Sillin", n=5)
    P.caja((0, -0.27), math.pi / 2, 0.26, 0.11, 0.92, 0.97, "Sillin")
    terminar("bici", [P], col, raiz)


def moto():
    col, raiz = escena("moto")
    M = B.Materiales({})
    M.nuevo("Carroceria", "#FF1254", rugosidad=0.35, metal=0.3)
    M.nuevo("Neumatico", "#1A1A1A", rugosidad=0.9)
    M.nuevo("Llanta", "#B9BEC6", rugosidad=0.3, metal=0.8)
    M.nuevo("Asiento", "#1E1E1E", rugosidad=0.7)
    M.nuevo("Cristal", "#AFC7DA", rugosidad=0.1)
    M.nuevo("Faro", "#FFF6D8", rugosidad=0.2, emisivo=("#FFF1C0", 0.5))
    P = B.Pieza("Moto", (0, 0), M)
    r = 0.3
    rueda(P, (0, -0.62, r), r, 0.11, "Neumatico", "Llanta")
    rueda(P, (0, 0.66, r), r, 0.1, "Neumatico", "Llanta")
    # Plataforma y carenado de scooter.
    P.caja((0, 0.0), math.pi / 2, 0.8, 0.34, 0.28, 0.36, "Carroceria")
    P.prisma([(-0.2, -0.75), (0.2, -0.75), (0.2, -0.15), (-0.2, -0.15)], 0.36, 0.72, "Carroceria")
    P.caja((0, -0.45), math.pi / 2, 0.62, 0.3, 0.72, 0.8, "Asiento")
    P.prisma([(-0.2, 0.25), (0.2, 0.25), (0.2, 0.5), (-0.2, 0.5)], 0.28, 0.95, "Carroceria")
    P.tubo((0, 0.42, 0.95), (0, 0.6, 0.4), 0.04, "Llanta", n=6)
    P.tubo((-0.32, 0.45, 1.05), (0.32, 0.45, 1.05), 0.022, "Asiento", n=5)
    P.poli([(-0.18, 0.5, 1.0), (0.18, 0.5, 1.0), (0.14, 0.42, 1.3), (-0.14, 0.42, 1.3)], "Cristal", (0, 1, 0.3))
    P.caja((0, 0.52), 0, 0.18, 0.06, 0.82, 0.92, "Faro")
    terminar("moto", [P], col, raiz)


def coche():
    col, raiz = escena("coche")
    M = B.Materiales({})
    M.nuevo("Carroceria", "#E9E6DF", rugosidad=0.3, metal=0.4)
    M.nuevo("Neumatico", "#1A1A1A", rugosidad=0.9)
    M.nuevo("Llanta", "#B9BEC6", rugosidad=0.3, metal=0.8)
    M.nuevo("Cristal", "#2E3B48", rugosidad=0.08, metal=0.2)
    M.nuevo("Faro", "#FFF6D8", rugosidad=0.2, emisivo=("#FFF1C0", 0.5))
    M.nuevo("Piloto", "#C21F2E", rugosidad=0.3)
    M.nuevo("Plastico", "#2A2C30", rugosidad=0.8)
    P = B.Pieza("Coche", (0, 0), M)
    L, A = 3.9, 1.72
    r = 0.31
    for x in (-0.76, 0.76):
        for y in (-1.25, 1.3):
            rueda(P, (x, y, r), r, 0.2, "Neumatico", "Llanta")
    # Carrocería baja, capó, techo y lunas.
    P.caja((0, 0), math.pi / 2, L, A, 0.25, 0.85, "Carroceria")
    P.caja((0, 0), math.pi / 2, L + 0.04, A + 0.02, 0.22, 0.34, "Plastico")
    cab = [(-0.8, -1.25), (0.8, -1.25), (0.8, 0.55), (-0.8, 0.55)]
    top = [(-0.7, -1.0), (0.7, -1.0), (0.7, 0.25), (-0.7, 0.25)]
    z0, z1 = 0.85, 1.45
    for i in range(4):
        a, b = cab[i], cab[(i + 1) % 4]
        c2, d2 = top[i], top[(i + 1) % 4]
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        P.poli([(a[0], a[1], z0), (b[0], b[1], z0), (d2[0], d2[1], z1), (c2[0], c2[1], z1)], "Cristal", (mid[0], mid[1], 0.5))
    P.tapa(top, z1, "Carroceria")
    for x in (-0.62, 0.62):
        P.caja((x, L / 2 - 0.02), 0, 0.32, 0.04, 0.62, 0.74, "Faro")
        P.caja((x, -L / 2 + 0.02), 0, 0.3, 0.04, 0.62, 0.74, "Piloto")
    terminar("coche", [P], col, raiz)


MODELOS = {"jardinera": jardinera, "banco": banco, "guirnalda": guirnalda, "escenario": escenario, "toldo": toldo, "bici": bici, "moto": moto, "coche": coche}

if __name__ == "__main__":
    nombres = [a for a in sys.argv[1:] if a in MODELOS] or list(MODELOS)
    for n in nombres:
        MODELOS[n]()
