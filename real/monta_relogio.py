"""Som sintetizado + acabamento do mecanismo de relogio. uso: python3 monta_relogio.py <pasta fr> <saida.mp4>"""
import sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
fr, saida = sys.argv[1], sys.argv[2]; SR = 48000; DUR = 13.0; N = int(SR * DUR); rng = np.random.default_rng(7); M = np.zeros((N, 2)); REV = np.zeros((N, 2))
def bp(x, lo, hi): return sosfilt(butter(3, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def poe(x, t, g=1, pan=0., rev=.25):
    i = int(t * SR); j = 0
    if i < 0: j = -i; i = 0
    x = x[j:j + N - i]; e = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * g; M[i:i + len(x)] += e; REV[i:i + len(x)] += e * rev
def metal(f, d, n=9, br=1.):
    t = np.arange(int(SR * d * 5)) / SR; x = np.zeros_like(t)
    for k in range(n): fk = f * (1 + k * 1.37 + .11 * k * k) * rng.uniform(.985, 1.015); x += (np.sin(2 * np.pi * fk * t + rng.uniform(0, 6)) * np.exp(-t / (d / (1 + .5 * k))) / (1 + k) ** (.7 / br)) if fk < 19000 else 0
    a = np.minimum(1, t / .0006); r = bp(rng.normal(size=len(t)), 2500, 9000) * np.exp(-t / .004); x = x * a + .8 * r; return x / np.abs(x).max()
def sopro(d, lo, hi):
    n = int(SR * d); e = np.sin(np.pi * np.linspace(0, 1, n) ** 1.8) ** 2; x = bp(rng.normal(size=n), lo, hi) * e; return x / np.abs(x).max()
# pecas chegando: (tempo, tom, peso, lado)
for t, f, g, p in ((2.1, 260, .60, -.5), (2.7, 520, .34, .4), (3.3, 460, .38, 0), (3.8, 880, .26, .35), (4.35, 600, .34, .25), (4.7, 1050, .22, .1), (5.4, 700, .36, 0), (5.75, 340, .40, .45), (5.95, 300, .44, -.5), (6.2, 320, .44, .4), (6.6, 280, .46, -.3)):
    poe(metal(f, .16 if f < 400 else .11), t, g, p, .5); poe(sopro(.75, 300, 2400), t - .68, g * .20, p, .3)
    tt = np.arange(int(SR * .25)) / SR; poe(np.sin(2 * np.pi * (75 + 50 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 18), t, g * .8, p * .3, .1)
# parafusos: catraca fina
for t, p in ((6.55, -.6), (6.75, -.3), (6.95, .1), (7.15, .6), (7.3, .5), (7.5, -.4)):
    for k in range(9): poe(metal(2600 + 120 * k, .012, 5), t - .42 + .42 * (1 - (1 - k / 9) ** 1.6), .055 + .006 * k, p, .15)
    poe(metal(1500, .05, 6), t, .20, p, .4)
# tique-taque quando ganha vida
V = 7.55; tq = [metal(3100, .018, 7), metal(2350, .022, 7)]
for k in range(int((DUR - V) * 6)):
    t = V + k / 6; perto = 1.0 if 7.75 < t < 10.2 else .55; poe(tq[k % 2], t, .30 * perto * min(1, .4 + k / 5), .12 if k % 2 else -.12, .22); poe(tq[k % 2] * .5, t + .021, .16 * perto, 0, .1)
# musica: base grave que abre para o acorde maior no instante em que ele funciona
t = np.arange(N) / SR
def corda(f, a, g):
    x = sum(np.sin(2 * np.pi * f * h * (1 + d) * t + h * d * 900) / h ** 1.5 for h in (1, 2, 3, 4, 5) for d in (-.0016, 0, .0017)); return x * a * g
def env(a, b, c, d): return np.interp(t, [a, b, c, d], [0, 1, 1, 0])
A = env(0, 2.5, 6.9, 7.9); B = env(7.3, 7.75, 11.6, 13.0); pad = np.zeros(N)
for f, g in ((36.71, 1), (73.42, .9), (110, .5), (174.61, .22), (220, .16)): pad += corda(f, A, g)
for f, g in ((36.71, 1.1), (73.42, 1), (110, .6), (184.99, .34), (220, .3), (293.66, .24), (369.99, .15)): pad += corda(f, B, g)
pad = sosfilt(butter(2, 1500, 'lowpass', fs=SR, output='sos'), pad); pad /= np.abs(pad).max(); M += np.stack([pad, np.roll(pad, 500)], 1) * .30; REV += np.stack([np.roll(pad, 900), pad], 1) * .05
# notas de sino discretas na segunda metade
for tt, f in ((7.6, 587.33), (8.6, 739.99), (9.6, 880), (10.2, 1174.66), (11.2, 880), (11.9, 587.33)):
    x = np.arange(int(SR * 2.4)) / SR; y = (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 5)) * np.exp(-x * 2.2) * np.minimum(1, x / .004); poe(y, tt, .085, .3 if f > 800 else -.3, .8)
r = sopro(1.5, 500, 7000) * np.linspace(0, 1, int(SR * 1.5)) ** 2; poe(r, 6.08, .20, 0, .5)
x = np.arange(int(SR * 1.6)) / SR; poe(np.sin(2 * np.pi * (42 + 60 * np.exp(-x * 22)) * x) * np.exp(-x * 3.2), V, .75, 0, .2)
ir = rng.normal(size=(int(SR * 2.2), 2)) * np.exp(-np.arange(int(SR * 2.2)) / SR * 3.2)[:, None]; ir = sosfilt(butter(2, [250, 7000], 'bandpass', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(REV[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mixd = M + wet * .9; mixd *= np.interp(t, [0, .4, 12.1, 13], [0, 1, 1, 0])[:, None]; mixd = np.tanh(mixd * 1.1 / np.abs(mixd).max() * 1.5)
os.makedirs(os.path.dirname(saida) or '.', exist_ok=True); wav = saida + '.wav'; sf.write(wav, mixd * .8, SR)
vf = "scale=1920:1080:flags=lanczos,format=gbrp,split[a][b];[b]curves=all='0/0 0.72/0 1/1',scale=480:270,gblur=sigma=12,scale=1920:1080[g];[a][g]blend=all_mode=screen:all_opacity=0.32,unsharp=5:5:0.35,vignette=PI/5.2,noise=alls=3:allf=t,fade=t=in:d=0.5,fade=t=out:st=12.3:d=0.7,format=yuv420p[v]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{fr}/%05d.jpg', '-i', wav, '-filter_complex', '[0:v]' + vf, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '256k', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-movflags', '+faststart', '-t', '13', saida], check=True); os.remove(wav)
