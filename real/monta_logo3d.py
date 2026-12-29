"""Som sintetizado + acabamento do logo 3D. uso: python3 monta_logo3d.py <pasta fr> <saida.mp4>"""
import sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
fr, saida = sys.argv[1], sys.argv[2]; SR = 48000; DUR = 7.0; N = int(SR * DUR); rng = np.random.default_rng(7); M = np.zeros((N, 2)); REV = np.zeros((N, 2))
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
def pedra(d): return sopro(d, 90, 900)
for t, g, p in ((.15, .5, 0), (.55, .5, -.4), (.85, .6, .3), (1.2, .3, 0), (1.35, .3, .2)):
    poe(pedra(1.0), t - .05, g * .5, p, .4); poe(metal(210 + 60 * t, .13, 7), t + .62, g * .38, p, .5)
    x = np.arange(int(SR * .3)) / SR; poe(np.sin(2 * np.pi * (58 + 50 * np.exp(-x * 35)) * x) * np.exp(-x * 14), t + .6, g * .9, 0, .1)
for i in range(9): poe(metal(1250 + 130 * i, .09, 5), 1.75 + .05 * abs(i - 4), .055, (i - 4) / 5, .7)
for i in range(8): poe(metal(420 + 22 * i, .045, 6), 2.05 + .075 * i + .28, .20, (i - 3.5) / 5, .35)
for i in range(11): poe(metal(1900 + 40 * i, .02, 4), 2.95 + .03 * i + .25, .05, (i - 5) / 7, .3)
t = np.arange(N) / SR
def corda(f, a, g): return sum(np.sin(2 * np.pi * f * h * (1 + d) * t + h * d * 900) / h ** 1.5 for h in (1, 2, 3, 4, 5) for d in (-.0016, 0, .0017)) * a * g
A = np.interp(t, [0, 1.6, 6.2, 7], [0, 1, 1, 0]); B = np.interp(t, [1.5, 2.3, 6.2, 7], [0, 1, 1, 0]); pad = np.zeros(N)
for f, g in ((49, 1), (98, .8), (146.83, .5)): pad += corda(f, A, g)
for f, g in ((246.94, .3), (293.66, .25), (440, .12)): pad += corda(f, B, g)
pad = sosfilt(butter(2, 1700, 'lowpass', fs=SR, output='sos'), pad); pad /= np.abs(pad).max(); M += np.stack([pad, np.roll(pad, 500)], 1) * .26
poe(sopro(1.6, 1500, 11000), 3.75, .16, 0, .6)
for tt, f in ((2.7, 587.33), (3.45, 783.99), (4.5, 1174.66), (4.62, 1567.98)):
    x = np.arange(int(SR * 2.4)) / SR; poe((np.sin(2 * np.pi * f * x) + .35 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 5)) * np.exp(-x * 2.4) * np.minimum(1, x / .004), tt, .10, .2 if f > 800 else -.2, .8)
ir = rng.normal(size=(int(SR * 2.2), 2)) * np.exp(-np.arange(int(SR * 2.2)) / SR * 3.2)[:, None]; ir = sosfilt(butter(2, [250, 7000], 'bandpass', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(REV[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mixd = M + wet * .9; mixd *= np.interp(t, [0, .1, 6.3, 7], [0, 1, 1, 0])[:, None]; mixd = np.tanh(mixd * 1.1 / np.abs(mixd).max() * 1.5)
os.makedirs(os.path.dirname(saida) or '.', exist_ok=True); wav = saida + '.wav'; sf.write(wav, mixd * .8, SR)
vf = "scale=1920:1080:flags=lanczos,format=gbrp,split[a][b];[b]curves=all='0/0 0.72/0 1/1',scale=480:270,gblur=sigma=12,scale=1920:1080[g];[a][g]blend=all_mode=screen:all_opacity=0.32,unsharp=5:5:0.35,vignette=PI/5.2,noise=alls=3:allf=t,fade=t=in:d=0.25,fade=t=out:st=6.6:d=0.4,format=yuv420p[v]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{fr}/%05d.jpg', '-i', wav, '-filter_complex', '[0:v]' + vf, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '256k', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-movflags', '+faststart', '-t', '7', saida], check=True); os.remove(wav)
