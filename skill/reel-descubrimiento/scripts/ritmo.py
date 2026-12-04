"""Medidor de ritmo: dice si un reel es dopamínico o tiene tramos quietos.

Uso: python ritmo.py <video.mp4> [--ref otro.mp4] [--umbral 1.2]

Lee el video a 10 cuadros por segundo en gris y chico, sin la franja de subtítulos (los subtítulos cambian siempre y
esconderían una imagen quieta), y mide cuánto cambia la imagen de un cuadro al siguiente. Informa:
  - % del tiempo con movimiento,
  - cambios fuertes por cada 10 s (entradas, saltos, cortes),
  - tramos quietos de más de --umbral segundos (por defecto 1,2 s) con su segundo de inicio.
Calibrado el 2026-12-04 con tres videos medidos:
  G63 v1 (rechazada, «poco dinámica»)   42 % con movimiento · 4,2 cambios cada 10 s · 10 tramos quietos
  G63 v2 (aprobada, «muchísimo mejor»)  92 % · 5,4 · 1 tramo quieto (1,6 s)
  referencia de snapgram (a5315)        88 % · 8,3 · ninguno
Vara: ≥ 85 % con movimiento, ≥ 5 cambios fuertes cada 10 s (ideal 8, como la referencia) y ningún tramo quieto de
más de 1,5 s. Los tramos de 1,2 a 1,5 s se listan como aviso: conviene darles una microanimación.
"""
import subprocess, sys
import numpy as np

W, H, FPS = 108, 192, 10
CAP_TOP, CAP_BOT = int(H * 1530 / 1920), int(H * 1700 / 1920)  # franja de subtítulos (PillCaptions en y=1568)
MOV = 0.6  # diferencia media (0-255) a partir de la cual un cuadro «se mueve»
HIT = 6.0  # diferencia media de un cambio fuerte (entrada, salto, corte)


def frames(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    a[:, CAP_TOP:CAP_BOT, :] = 0
    return a


def medir(path, umbral):
    a = frames(path)
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    dur = len(a) / FPS
    mov = d > MOV
    hits = int(((d[1:] > HIT) & (d[:-1] <= HIT)).sum())
    quietos, i = [], 0
    while i < len(mov):
        if not mov[i]:
            j = i
            while j < len(mov) and not mov[j]:
                j += 1
            if (j - i) / FPS > umbral:
                quietos.append((i / FPS, (j - i) / FPS))
            i = j
        else:
            i += 1
    return {"dur": dur, "mov": 100 * mov.mean(), "hits10": hits / dur * 10, "quietos": quietos}


def informe(nombre, r, umbral):
    ok = r["mov"] >= 85 and r["hits10"] >= 5 and not any(l > 1.5 for _, l in r["quietos"])
    print(f"\n{nombre}  ({r['dur']:.1f} s)  {'OK, dopamínico' if ok else 'FALTA RITMO'}")
    print(f"  movimiento: {r['mov']:.0f} % del tiempo (vara ≥ 85 %)")
    print(f"  cambios fuertes: {r['hits10']:.1f} cada 10 s (vara ≥ 5, ideal 8)")
    if r["quietos"]:
        print(f"  tramos quietos de más de {umbral} s: {len(r['quietos'])}")
        for s, l in r["quietos"]:
            print(f"    {int(s // 60)}:{s % 60:04.1f}  quieto {l:.1f} s{'  ← corregir' if l > 1.5 else '  (aviso)'}")
    else:
        print(f"  sin tramos quietos de más de {umbral} s")


if __name__ == "__main__":
    args = sys.argv[1:]
    umbral = float(args[args.index("--umbral") + 1]) if "--umbral" in args else 1.2
    informe(args[0], medir(args[0], umbral), umbral)
    if "--ref" in args:
        ref = args[args.index("--ref") + 1]
        informe(ref + " (referencia)", medir(ref, umbral), umbral)
