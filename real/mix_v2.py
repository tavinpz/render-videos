"""Mixagem do teste do chinelo: vozes na linha do tempo, efeitos em codigo, eco de cozinha, envelope para a boca."""
import json
import numpy as np, soundfile as sf
from scipy import signal

SR, FPS, END = 48000, 30, 18.0
D = "/home/claude/chinelo"
rng = np.random.default_rng(11)
TL = {"m1": 0.0, "f1": 1.35, "m2": 2.55, "m3": 4.55, "m4": 6.95, "m4b": 9.0, "m4c": 11.45, "f2": 13.65, "m5": 15.85}
FALAS = {f["id"]: f for f in json.load(open(f"{D}/falas.json"))}
N = int(END * SR)


def load(i):
    x, sr = sf.read(f"{D}/audio/{i}.wav", dtype="float32")
    x = signal.resample_poly(x, SR, sr)
    tom = FALAS[i].get('tom', 1.0)
    if tom != 1.0: x = signal.resample(x, int(len(x) / tom))  # mais agudo e mais rapido: bronca
    return x / (np.max(np.abs(x)) + 1e-6) * 0.8


def put(buf, x, t, g=1.0):
    a = int(t * SR); b = min(N, a + len(x))
    if b > a: buf[a:b] += x[: b - a] * g


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos"); return signal.sosfilt(sos, x)


def whoosh(dur, f0=500, f1=2600, peak=0.6):
    n = int(dur * SR); t = np.linspace(0, 1, n); nz = rng.standard_normal(n)
    out = np.zeros(n); k = 512
    for s in range(0, n, k):  # filtro que sobe e desce
        u = (s + k / 2) / n; fc = f0 + (f1 - f0) * np.exp(-((u - peak) ** 2) / 0.05)
        seg = nz[max(0, s - 256): s + k + 256]; sos = signal.butter(2, [fc * 0.6, fc * 1.6], btype="band", fs=SR, output="sos")
        y = signal.sosfilt(sos, seg)[min(s, 256): min(s, 256) + k]; out[s: s + len(y)] += y[: n - s]
    env = np.exp(-((t - peak) ** 2) / 0.035); return out * env * 0.5


def thud(f=90, dur=0.18, click=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) * np.exp(-t * 28)
    y += bp(rng.standard_normal(n), 800, 3000) * np.exp(-t * 90) * click; return y


def slap():
    n = int(0.28 * SR); t = np.arange(n) / SR
    y = bp(rng.standard_normal(n), 900, 6500) * np.exp(-t * 55) * 1.4
    y += bp(rng.standard_normal(n), 2500, 9000) * np.exp(-t * 160) * 1.2
    y += np.sin(2 * np.pi * 150 * t) * np.exp(-t * 35) * 0.9
    return np.tanh(y * 1.6)


voz_mae, voz_filho, fx = np.zeros(N), np.zeros(N), np.zeros(N)
dur = {}
for k, t in TL.items():
    x = load(k); dur[k] = len(x) / SR
    put(voz_mae if FALAS[k]["quem"] == "mae" else voz_filho, x, t)
# checa sobreposicao
ks = list(TL);
for a, b in zip(ks, ks[1:]):
    gap = TL[b] - (TL[a] + dur[a]); print(f"{a}->{b} folga {gap:+.2f}s")

# envelope da boca (por quadro)
def env(x):
    e = np.sqrt(signal.sosfilt(signal.butter(2, 14, fs=SR, output="sos"), x ** 2).clip(0)); e = e / (np.percentile(e, 99.5) + 1e-6)
    return [round(float(v), 3) for v in np.clip(e[:: SR // FPS], 0, 1)]
json.dump({"mae": env(voz_mae), "filho": env(voz_filho)}, open(f"{D}/web/env.json", "w"))

# voz do filho: perto do microfone (mais grave e seca); mae: no ambiente
filho = signal.sosfilt(signal.butter(1, 5200, fs=SR, output="sos"), voz_filho) * 0.95
mae = voz_mae.copy()
# distancia da mae: perto ate 4,4 s, depois um passo atras
tt = np.arange(N) / SR
g = np.interp(tt, [0, 4.35, 4.8, 17.4, 17.95], [1.0, 1.0, 0.8, 0.8, 1.0]); mae *= g

# efeitos
put(fx, whoosh(0.34, 500, 2800, 0.62), 0.74, 0.85)
put(fx, thud(110, 0.16, 0.55), 1.13, 0.9)
put(fx, whoosh(0.3, 400, 1800, 0.4), 4.38, 0.5)
for tp in (4.93, 5.17, 5.41): put(fx, thud(140, 0.09, 0.15), tp, 0.28)
put(fx, whoosh(0.22, 300, 1200, 0.5), 16.25, 0.22)   # tira o chinelo do bolso
put(fx, whoosh(0.4, 500, 3200, 0.7), 17.5, 1.0)
put(fx, slap(), 17.9, 1.25)
# passos no recuo
for tp in (4.5, 4.72): put(fx, thud(75, 0.12, 0.2), tp, 0.3)

# eco curto de cozinha azulejada
n_ir = int(0.32 * SR); tir = np.arange(n_ir) / SR
ir = rng.standard_normal(n_ir) * np.exp(-tir * 17); ir = bp(ir, 300, 6000); ir[: int(0.006 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
def room(x, wet): return x + signal.fftconvolve(x, ir)[:N] * wet
mix = room(mae, 0.34) + room(filho, 0.1) + room(fx, 0.22)
# som ambiente: geladeira + chiado
amb = bp(rng.standard_normal(N), 80, 900, 1) * 0.004 + np.sin(2 * np.pi * 120 * tt) * 0.0025 + np.sin(2 * np.pi * 60 * tt) * 0.002
mix += amb
# compressor simples de celular + limitador
mix = np.tanh(mix * 1.5) / 1.5
mix /= np.max(np.abs(mix)) + 1e-6; mix *= 0.92
fade = int(0.02 * SR); mix[:fade] *= np.linspace(0, 1, fade); mix[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
sf.write(f"{D}/out/mix.wav", np.stack([mix, mix], 1), SR)
json.dump({"tl": TL, "dur": dur}, open(f"{D}/out/timeline.json", "w"), indent=1)
print("ok", round(len(mix) / SR, 2), "s")
