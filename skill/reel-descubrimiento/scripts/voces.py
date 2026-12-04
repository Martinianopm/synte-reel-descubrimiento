"""Genera la voz de un reel con ElevenLabs v4 por kie.ai y la deja lista para Remotion.

Uso (desde cualquier carpeta):
  python voces.py <carpeta-de-la-pieza>            # genera lo que falta y arma vo.wav
  python voces.py <carpeta> --rehacer 6,8          # borra esas líneas y las regenera
  python voces.py <carpeta> --solo-armar           # no llama a kie, solo rearma vo.wav

Modo DIÁLOGO: la carpeta tiene `lineas.tsv` (una línea por renglón: `P<TAB>texto`, `D<TAB>texto` o `V<TAB>texto` = segundo Dueño).
  → lineas/NN.mp3 (una por línea) → lineas/proc/NN.wav (sin silencios, atempo) → vo.wav + lines.json
Modo MONÓLOGO: la carpeta tiene `vo.txt` (texto entero; puede empezar con [confident]).
  → vo-chris.mp3 → vo.wav

La API key sale de `kie_ai_api_key` en el .env de la raíz de Synte. Nunca se imprime.
"""
import json, os, subprocess, sys, time, urllib.request

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), *[".."] * 4))  # .claude/skills/<skill>/scripts → Synte
API = "https://api.kie.ai/api/v1/jobs"
MODEL = "elevenlabs/text-to-speech-v4"
VOCES = {"P": "iP95p4xoKVk53GoZ742B",  # Chris: el Panel / el narrador
         "D": "nPczCjzI2devNBz1zQrb",  # Brian: el Dueño (en G59, el Dueño de 3)
         "V": "cjVigY5qzO86Huf0OWal"}  # Eric: el segundo Dueño (en G59, el Dueño de 20)
TAG = {"P": "[confident] ", "D": "[curious] ", "V": "[confident] "}


def key():
    for l in open(os.path.join(RAIZ, ".env"), encoding="utf8"):
        if l.startswith("kie_ai_api_key"):
            return l.split("=", 1)[1].strip().strip('"')
    sys.exit("No encontré kie_ai_api_key en Synte/.env")


def req(url, body=None):
    h = {"Authorization": "Bearer " + key(), "Content-Type": "application/json"}
    r = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=h)
    return json.load(urllib.request.urlopen(r))


def tts(jobs):
    """jobs = {destino.mp3: (voz, texto)}. Lanza todo junto y espera."""
    pend = {}
    for out, (voz, txt) in jobs.items():
        res = req(API + "/createTask", {"model": MODEL, "input": {"text": txt, "voice": voz, "language_code": "es",
                                                                  "stability": 0.45, "similarity_boost": 0.75}})
        if res.get("code") != 200:
            sys.exit(f"kie rechazó {os.path.basename(out)}: {res.get('msg')}")
        pend[out] = res["data"]["taskId"]
        time.sleep(0.6)
    t0 = time.time()
    while pend and time.time() - t0 < 600:
        time.sleep(3)
        for out, tid in list(pend.items()):
            d = req(API + "/recordInfo?taskId=" + tid)["data"]
            if d["state"] == "success":
                urllib.request.urlretrieve(json.loads(d["resultJson"])["resultUrls"][0], out)
                print("ok", os.path.basename(out)); del pend[out]
            elif d["state"] == "fail":
                print("FALLÓ", os.path.basename(out), d.get("failMsg")); del pend[out]
    if pend:
        sys.exit(f"Se venció la espera: {list(pend)}")


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


def ff(*a):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)


def dialogo(D, rehacer, solo_armar):
    lines = [l.rstrip("\n").split("\t") for l in open(os.path.join(D, "lineas.tsv"), encoding="utf8") if l.strip()]
    os.makedirs(os.path.join(D, "lineas", "proc"), exist_ok=True)
    for i in rehacer:
        p = os.path.join(D, "lineas", f"{i:02d}.mp3")
        if os.path.exists(p): os.remove(p)
    if not solo_armar:
        jobs = {os.path.join(D, "lineas", f"{i:02d}.mp3"): (VOCES[sp], TAG[sp] + tx)
                for i, (sp, tx) in enumerate(lines) if not os.path.exists(os.path.join(D, "lineas", f"{i:02d}.mp3"))}
        if jobs: tts(jobs)
    # recorta silencios de punta, acelera 6% y concatena con pausas cortas (más corta si cambia quien habla)
    durs = []
    for i in range(len(lines)):
        src, dst = os.path.join(D, "lineas", f"{i:02d}.mp3"), os.path.join(D, "lineas", "proc", f"{i:02d}.wav")
        ff("-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
           "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,atempo=1.06",
           "-ar", "44100", "-ac", "1", dst)
        durs.append(dur(dst))
    sil = lambda s: f"anullsrc=r=44100:cl=mono,atrim=0:{s:.3f}"
    flt, order, ins, meta, t = [f"{sil(0.35)}[s0]"], ["[s0]"], [], [], 0.35
    for i, (sp, tx) in enumerate(lines):
        meta.append({"i": i, "sp": sp, "text": tx, "start": round(t, 3), "end": round(t + durs[i], 3)})
        ins += ["-i", os.path.join(D, "lineas", "proc", f"{i:02d}.wav")]
        order.append(f"[{i}:a]"); t += durs[i]
        if i < len(lines) - 1:
            gap = 0.28 if lines[i + 1][0] != sp else 0.38
            flt.append(f"{sil(gap)}[g{i}]"); order.append(f"[g{i}]"); t += gap
    flt.append(f"{sil(0.9)}[fin]"); order.append("[fin]"); t += 0.9
    fc = ";".join(flt) + ";" + "".join(order) + f"concat=n={len(order)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=7[o]"
    ff(*ins, "-filter_complex", fc, "-map", "[o]", "-ar", "44100", os.path.join(D, "vo.wav"))
    json.dump(meta, open(os.path.join(D, "lines.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(f"vo.wav {t:.1f} s ({t // 60:.0f}:{t % 60:04.1f})")
    if t > 140: print("OJO: pasa de 2:20, el máximo que pidió Martiniano. Recortá el guion.")


def monologo(D, solo_armar):
    mp3 = os.path.join(D, "vo-chris.mp3")
    if not solo_armar:
        tts({mp3: (VOCES["P"], open(os.path.join(D, "vo.txt"), encoding="utf8").read().strip())})
    ff("-i", mp3, "-af", "atempo=1.07,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "44100", os.path.join(D, "vo.wav"))
    print(f"vo.wav {dur(os.path.join(D, 'vo.wav')):.1f} s")


if __name__ == "__main__":
    D = os.path.abspath(sys.argv[1])
    rehacer = [int(x) for x in sys.argv[sys.argv.index("--rehacer") + 1].split(",")] if "--rehacer" in sys.argv else []
    solo = "--solo-armar" in sys.argv
    if os.path.exists(os.path.join(D, "lineas.tsv")):
        dialogo(D, rehacer, solo)
    elif os.path.exists(os.path.join(D, "vo.txt")):
        monologo(D, solo)
    else:
        sys.exit("La carpeta no tiene lineas.tsv (diálogo) ni vo.txt (monólogo).")
