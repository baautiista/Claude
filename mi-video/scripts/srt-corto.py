"""SRT con bloques de 3 a 7 palabras y como máximo dos líneas, a partir de src/<video>/locucion-tiempos.json.
Uso: python3 scripts/srt-corto.py <video> <salida.srt>"""
import json, re, sys

video, salida = sys.argv[1], sys.argv[2]
datos = json.load(open(f"src/{video}/locucion-tiempos.json"))["frases"]
cfg = open(f"src/{video}/config.ts", encoding="utf-8").read()
bloque = cfg[cfg.index("export const ESCENAS"):]
frases = {}
for m in re.finditer(r'"?id"?: "(\w+)".*?"?frases"?: \[(.*?)\]', bloque, re.S):
    frases[m.group(1)] = re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2))

def hms(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

bloques = []
for escena, lista in datos.items():
    for k, f in enumerate(lista):
        pal = frases[escena][k].split()
        tw = f["palabras"] if len(f["palabras"]) == len(pal) else None
        n = len(pal); i = 0
        while i < n:
            tam = min(7, n - i)
            if 0 < n - i - tam < 3: tam = max(3, (n - i) // 2)
            j = i + tam
            grupo = pal[i:j]; mitad = (len(grupo) + 1) // 2
            texto = " ".join(grupo) if len(" ".join(grupo)) <= 26 else " ".join(grupo[:mitad]) + "\n" + " ".join(grupo[mitad:])
            ini = tw[i]["inicio"] if tw else f["inicio"] + (f["fin"] - f["inicio"]) * i / n
            fin = tw[j - 1]["fin"] if tw else f["inicio"] + (f["fin"] - f["inicio"]) * j / n
            bloques.append((ini, fin, texto)); i = j
with open(salida, "w", encoding="utf-8") as out:
    for n, (a, b, t) in enumerate(bloques, 1):
        out.write(f"{n}\n{hms(a)} --> {hms(b)}\n{t}\n\n")
print(len(bloques), "bloques")
