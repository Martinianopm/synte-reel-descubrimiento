"""Tira de revisión: N cuadros de una composición con la guía de zona segura de IG encima.

Uso: python tira.py <ComposicionId> <salida.png> [segundos separados por coma | N cuadros parejos] [--duracion 139]

Ej.: python tira.py EmbudoSolar C:/.../scratchpad/tira.png 1,9,20,45,70,95,120
     python tira.py EmbudoSolar C:/.../scratchpad/tira.png 8 --duracion 139

Corre `npx remotion still` desde HERRAMIENTAS/REMOTION y arma una fila con ffmpeg. Lo que quede tapado por la
guía (arriba el perfil, abajo la leyenda y los botones) está fuera de la zona segura.
"""
import os, subprocess, sys, tempfile

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), *[".."] * 4))
REM = os.path.join(RAIZ, "HERRAMIENTAS", "REMOTION")
GUIA = os.path.join(RAIZ, "CREATIVOS", "_referencias", "instagram-reels-safe-zone-2025.webp")
FPS = 30

comp, out = sys.argv[1], os.path.abspath(sys.argv[2])
arg = sys.argv[3] if len(sys.argv) > 3 else "8"
if "," in arg or "." in arg:
    secs = [float(x) for x in arg.split(",")]
else:
    n = int(arg)
    if "--duracion" not in sys.argv:
        sys.exit("Con N cuadros parejos pasá --duracion <segundos>.")
    d = float(sys.argv[sys.argv.index("--duracion") + 1])
    secs = [d * (i + 0.5) / n for i in range(n)]

tmp = tempfile.mkdtemp()
pngs = []
for i, s in enumerate(secs):
    p = os.path.join(tmp, f"s{i}.png")
    subprocess.run(f'npx remotion still src/index.ts {comp} "{p}" --frame={int(s * FPS)} --log=error',
                   cwd=REM, shell=True, check=True)
    o = os.path.join(tmp, f"o{i}.png")
    flt = "[1:v]scale=1080:1920,format=rgba,colorchannelmixer=aa=0.40[g];[0:v][g]overlay,scale=360:640" if os.path.exists(GUIA) else "scale=360:640"
    args = ["-i", p] + (["-i", GUIA] if os.path.exists(GUIA) else [])
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", flt, o], check=True)
    pngs.append(o)
ins = sum((["-i", p] for p in pngs), [])
if len(pngs) > 1:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-filter_complex", f"hstack={len(pngs)}", out], check=True)
else:
    os.replace(pngs[0], out)
print(out, "·", ", ".join(f"{s:.1f}s" for s in secs))
