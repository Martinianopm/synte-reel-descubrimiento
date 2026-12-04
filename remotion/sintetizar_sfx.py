"""Sintetiza los efectos de sonido del kit dopa.tsx (sin archivos de terceros).

Uso: python sintetizar_sfx.py <carpeta de salida>
     (en Synte: HERRAMIENTAS/REMOTION/public/descubrimiento-solar/sfx)

Necesita numpy. Escribe WAV mono de 44,1 kHz normalizados a -1,4 dB.

Dos grupos:
  - NUEVOS: ring, coin, stamp, boing, swoosh-up, swoosh-fast, typing, pop-3, sparkle. Son los mismos que usa el
    SYN-G63 (ya vienen en public/descubrimiento-solar/sfx/).
  - REEMPLAZOS: click-1..3, pop-1, pop-2, ding, tick, sub-impact, whoosh-1..3 y whoosh-block. El kit también los usa,
    pero los originales de Synte no se publican porque no se sabe de dónde salieron. Si ya los tenés, no los pises:
    corré el script en otra carpeta y copiá solo los que te falten.
"""
import os
import sys

import numpy as np
import wave

SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(out, exist_ok=True)


def save(name, x):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.85, -1, 1)
    d = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(out, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(d.tobytes())


def t(s):
    return np.arange(int(SR * s)) / SR


rng = np.random.default_rng(7)


def env(n, a=0.005, dec=0.2):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / a) * np.exp(-tt / dec)


# ---------------------------------------------------------------- NUEVOS (los del G63)

def ring():  # teléfono: dos ráfagas de 440+480 Hz con trémolo de 20 Hz
    seg = []
    for _ in range(2):
        tt = t(0.4)
        s = (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 20 * tt)))
        s *= np.minimum(1, tt / 0.01) * np.minimum(1, (0.4 - tt) / 0.02)
        seg += [s, np.zeros(int(SR * 0.18))]
    return np.concatenate(seg)


def coin():  # moneda: dos pings brillantes
    a = t(0.6)
    x = np.zeros_like(a)
    for f0, st in [(1975, 0), (2637, 0.09)]:
        i = int(st * SR)
        tt = a[: len(a) - i]
        x[i:] += (np.sin(2 * np.pi * f0 * tt) + 0.5 * np.sin(2 * np.pi * f0 * 2.01 * tt)) * np.exp(-tt / 0.18)
    return x


def stamp():  # sello: golpe grave + ruido de papel
    tt = t(0.35)
    thud = np.sin(2 * np.pi * (90 * np.exp(-tt * 8) + 45) * tt) * np.exp(-tt / 0.09)
    n = rng.standard_normal(len(tt)) * np.exp(-tt / 0.03)
    n = np.convolve(n, np.ones(6) / 6, "same")
    return thud * 1.2 + n * 0.5


def boing():  # resorte: seno que baja con vibrato
    tt = t(0.45)
    f = 220 + 180 * np.exp(-tt * 9) + 25 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.004, 0.16)


def swoosh(up=True, dur=0.45, lo=400, hi=4000):  # ruido con un pasabajos que barre
    tt = t(dur)
    n = rng.standard_normal(len(tt))
    fc = np.linspace(lo, hi, len(tt)) if up else np.linspace(hi, lo, len(tt))
    a = np.exp(-2 * np.pi * fc / SR)
    lp = np.zeros_like(n)
    y = 0.0
    for i in range(len(n)):
        y = a[i] * y + (1 - a[i]) * n[i]
        lp[i] = y
    return lp * np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 2


def typing():  # teclado: 7 clics cortos
    x = np.zeros(int(SR * 0.5))
    for k in range(7):
        i = int((0.06 * k + rng.uniform(0, 0.015)) * SR)
        m = int(0.012 * SR)
        c = rng.standard_normal(m) * np.exp(-np.arange(m) / SR / 0.003)
        x[i : i + m] += c * rng.uniform(0.6, 1)
    return x


def pop(f_hi=900, f_lo=300, dur=0.12, dec=0.04):  # burbuja que revienta
    tt = t(dur)
    f = f_hi * np.exp(-tt * 25) + f_lo
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, dec)


def sparkle():  # campanitas que suben
    a = t(0.7)
    x = np.zeros_like(a)
    for k, f0 in enumerate([1568, 2093, 2637, 3136]):
        i = int(k * 0.06 * SR)
        tt = a[: len(a) - i]
        x[i:] += np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.22) * 0.7
    return x


# ---------------------------------------------------------------- REEMPLAZOS

def click(f0):  # clic seco: transitorio de ruido + seno corto
    tt = t(0.05)
    n = rng.standard_normal(len(tt)) * np.exp(-tt / 0.002)
    s = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.008)
    return n * 0.6 + s


def ding():  # campana: fundamental + parciales inarmónicos
    tt = t(1.0)
    x = np.zeros_like(tt)
    for mult, amp, dec in [(1, 1, 0.45), (2.76, 0.45, 0.25), (5.4, 0.25, 0.12)]:
        x += amp * np.sin(2 * np.pi * 1318 * mult * tt) * np.exp(-tt / dec)
    return x * np.minimum(1, tt / 0.002)


def tick():  # tic de reloj: seno agudo de 15 ms
    tt = t(0.03)
    return np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt / 0.004)


def sub_impact():  # golpe grave: seno que cae de 120 a 40 Hz + polvo de ruido
    tt = t(0.7)
    f = 40 + 80 * np.exp(-tt * 14)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.28)
    n = np.convolve(rng.standard_normal(len(tt)), np.ones(40) / 40, "same") * np.exp(-tt / 0.05)
    return body + n * 0.8


def whoosh_block():  # barrido largo con un fondo grave
    w = swoosh(True, 0.8, 200, 3000)
    tt = t(0.8)
    rumble = np.sin(2 * np.pi * 55 * tt) * np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 2
    return w + rumble * 0.25


if __name__ == "__main__":
    # El orden importa: el generador aleatorio tiene semilla fija y los NUEVOS salen idénticos a los del G63.
    save("ring.wav", ring())
    save("coin.wav", coin())
    save("stamp.wav", stamp())
    save("boing.wav", boing())
    save("swoosh-up.wav", swoosh(True))
    save("swoosh-fast.wav", swoosh(False, 0.22))
    save("typing.wav", typing())
    save("pop-3.wav", pop())
    save("sparkle.wav", sparkle())

    save("click-1.wav", click(1800))
    save("click-2.wav", click(1200))
    save("click-3.wav", click(2600))
    save("pop-1.wav", pop(700, 250, 0.1, 0.035))
    save("pop-2.wav", pop(1200, 400, 0.1, 0.03))
    save("ding.wav", ding())
    save("tick.wav", tick())
    save("sub-impact.wav", sub_impact())
    save("whoosh-1.wav", swoosh(True, 0.35, 300, 3500))
    save("whoosh-2.wav", swoosh(False, 0.5, 300, 4500))
    save("whoosh-3.wav", swoosh(True, 0.3, 600, 5000))
    save("whoosh-block.wav", whoosh_block())
    print("listo:", out)
