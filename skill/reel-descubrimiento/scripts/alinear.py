"""Tiempos por palabra de vo.wav con Whisper (modelo small, local) → words.json [{w, s, e}].

Uso: python alinear.py <carpeta> ["contexto con términos raros"] [--fix "400=cuatrocientas,objesiones=objeciones"]

Imprime cada línea (si hay lines.json) con sus palabras y tiempos, para revisar que Whisper no haya escrito mal
las palabras que después usa K(línea, "palabra"). Lo mal escrito se corrige con --fix y se vuelve a correr.
"""
import json, os, sys, warnings

warnings.filterwarnings("ignore")
import whisper  # noqa: E402

D = os.path.abspath(sys.argv[1])
ctx = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else ""
fix = {}
if "--fix" in sys.argv:
    fix = dict(p.split("=", 1) for p in sys.argv[sys.argv.index("--fix") + 1].split(","))

base = "Empresa solar: anuncios, Meta, WhatsApp, agente de IA, auditoría solar, distribuidora, factura de luz, CRM, objeciones."
m = whisper.load_model("small")
r = m.transcribe(os.path.join(D, "vo.wav"), language="es", word_timestamps=True, initial_prompt=(ctx + " " + base).strip())
w = [{"w": fix.get(x["word"].strip(), x["word"].strip()), "s": round(x["start"], 2), "e": round(x["end"], 2)}
     for s in r["segments"] for x in s["words"]]
json.dump(w, open(os.path.join(D, "words.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)

lp = os.path.join(D, "lines.json")
if os.path.exists(lp):
    for l in json.load(open(lp, encoding="utf8")):
        print(l["i"], l["sp"], " ".join(f"{x['w']}@{x['s']}" for x in w if l["start"] - 0.2 <= x["s"] <= l["end"] + 0.1))
else:
    print(" ".join(f"{x['w']}@{x['s']}" for x in w))
print(f"\n{len(w)} palabras → words.json")
