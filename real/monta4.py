"""Monta o 'chinelo reserva' realista: som (vozes + efeitos em codigo), texto fixo, legendas e tela preta no tapa.
uso: python3 real/monta4.py <pasta_dos_quadros> <saida.mp4>
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
from scipy import signal
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
from tempos4 import TL, T0, TC, TS, END, FPS
FR, OUT = sys.argv[1], sys.argv[2]; TMP = os.path.dirname(os.path.abspath(OUT)) + '/_tmp'; os.makedirs(TMP, exist_ok=True)
SR = 48000; TAIL = 0.3; DUR = END + TAIL; N = int(DUR * SR); rng = np.random.default_rng(11)
FALAS = {f['id']: f for f in json.load(open(ROOT + '/falas.json'))}


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def whoosh(dur, f0=500, f1=2600, peak=0.6):
    n = int(dur * SR); t = np.linspace(0, 1, n); nz = rng.standard_normal(n); out = np.zeros(n); k = 512
    for s in range(0, n, k):
        u = (s + k / 2) / n; fc = f0 + (f1 - f0) * np.exp(-((u - peak) ** 2) / 0.05)
        seg = nz[max(0, s - 256): s + k + 256]; y = signal.sosfilt(signal.butter(2, [fc * 0.6, fc * 1.6], btype='band', fs=SR, output='sos'), seg)[min(s, 256): min(s, 256) + k]; out[s: s + len(y)] += y[: n - s]
    return out * np.exp(-((t - peak) ** 2) / 0.035) * 0.5


def thud(f=90, dur=0.18, click=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) * np.exp(-t * 28) + bp(rng.standard_normal(n), 800, 3000) * np.exp(-t * 90) * click


def slap():
    n = int(0.28 * SR); t = np.arange(n) / SR
    y = bp(rng.standard_normal(n), 900, 6500) * np.exp(-t * 55) * 1.4 + bp(rng.standard_normal(n), 2500, 9000) * np.exp(-t * 160) * 1.2 + np.sin(2 * np.pi * 150 * t) * np.exp(-t * 35) * 0.9
    return np.tanh(y * 1.6)


def put(buf, x, t, g=1.0):
    a = int(t * SR); b = min(N, a + len(x))
    if b > a: buf[a:b] += x[: b - a] * g


def voz(k):
    x, sr = sf.read(f'{ROOT}/audio/{k}.wav'); x = signal.resample_poly(x, SR, sr); x = signal.resample(x, int(len(x) / FALAS[k]['tom'])); return x / np.abs(x).max() * 0.8


mae, filho, fx = np.zeros(N), np.zeros(N), np.zeros(N); dur = {}
for k, t in TL.items():
    x = voz(k); dur[k] = len(x) / SR; put(mae if FALAS[k]['quem'] == 'mae' else filho, x, t)
ks = list(TL)
for a, b in zip(ks, ks[1:]): print(f'{a}->{b} folga {TL[b] - TL[a] - dur[a]:+.2f}s')
filho = signal.sosfilt(signal.butter(1, 5200, fs=SR, output='sos'), filho) * 0.95
put(fx, whoosh(0.2, 300, 1200, 0.5), T0 + 0.25, 0.3)
for k in range(5): put(fx, whoosh(0.14, 500, 1800, 0.5), T0 + 0.56 + k * 0.18, 0.22)
put(fx, whoosh(0.34, 500, 3200, 0.72), TC - 0.3, 1.0); put(fx, thud(125, 0.15, 0.75), TC - 0.01, 1.0); put(fx, slap(), TC - 0.01, 0.38)   # golpe travado pela mao do filho
for tp in (5.62, 5.97, 6.32): put(fx, thud(140, 0.09, 0.15), tp, 0.26)                                                                  # tapinhas na barriga
for tp in (5.45, 6.62, 7.88, 9.88, 10.8, 12.28, 14.85): put(fx, whoosh(0.2, 300, 1100, 0.5), tp, 0.13)                                  # roupa/puxoes
put(fx, whoosh(0.24, 300, 1200, 0.5), 16.6, 0.2); put(fx, whoosh(0.2, 400, 1500, 0.5), 17.38, 0.25)                                      # tira o chinelo reserva
put(fx, whoosh(0.4, 500, 3200, 0.72), TS - 0.38, 1.0); put(fx, slap(), TS - 0.01, 1.25)
n_ir = int(0.32 * SR); tir = np.arange(n_ir) / SR; ir = rng.standard_normal(n_ir) * np.exp(-tir * 17); ir = bp(ir, 300, 6000); ir[: int(0.006 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
room = lambda s, wet: s + signal.fftconvolve(s, ir)[:N] * wet
tt = np.arange(N) / SR; mix = room(mae, 0.3) + room(filho, 0.1) + room(fx, 0.22) + bp(rng.standard_normal(N), 80, 900, 1) * 0.004 + np.sin(2 * np.pi * 120 * tt) * 0.0025
mix = np.tanh(mix * 1.5) / 1.5; mix = mix / np.abs(mix).max() * 0.92; fade = int(0.02 * SR); mix[:fade] *= np.linspace(0, 1, fade); mix[-fade:] *= np.linspace(1, 0, fade)
sf.write(f'{TMP}/mix.wav', np.stack([mix, mix], 1), SR)

W, H = 1080, 1920; FONT = ROOT + '/fontes/Poppins-Bold.ttf'; CX = 510   # centro da area segura (x 110-910)


def card(lines, size, fill, cy, stroke=7, name='x'):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); f = ImageFont.truetype(FONT, size); lh = int(size * 1.22); y0 = cy - lh * len(lines) // 2
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for i, l in enumerate(lines):
        w = ds.textlength(l, font=f); assert w <= 800, (l, w)
        ds.text((CX - w / 2, y0 + i * lh + 5), l, font=f, fill=(0, 0, 0, 150), stroke_width=stroke + 2, stroke_fill=(0, 0, 0, 150))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7))); d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        w = d.textlength(l, font=f); d.text((CX - w / 2, y0 + i * lh), l, font=f, fill=fill, stroke_width=stroke, stroke_fill=(12, 12, 12, 255))
    p = f'{TMP}/ov_{name}.png'; im.save(p); return p


WH, YE = (255, 255, 255, 255), (255, 214, 64, 255); SY = int(os.environ.get('SUBY', '560'))
hook = card(['A primeira vez que você', 'segura o chinelo', 'da sua mãe'], 58, WH, 392, 6, 'hook')
e = lambda k: TL[k] + dur[k] + 0.08
SUBS = [(TL['m1'], e('m1'), ['Vem cá, moleque!'], WH), (TL['f1'], e('f1'), ['Opa! Segurei.'], YE), (TL['m2'], e('m2'), ['Você segurou', 'o meu chinelo?'], WH),
        (TL['m3'], TL['m3'] + 1.0, ['Nove meses', 'na barriga!'], WH), (TL['m3'] + 1.0, e('m3'), ['Trinta horas', 'de parto!'], WH), (TL['m4'], e('m4'), ['Pra hoje você segurar', 'a minha mão?!'], WH),
        (TL['m4b'], e('m4b'), ['Eu lavei a tua cueca', 'até os vinte e cinco!'], WH), (TL['m4c'], e('m4c'), ['Eu vou contar tudo', 'pro teu pai!'], WH),
        (TL['f2'], e('f2'), ['Mãe, eu tenho', 'trinta e dois anos.'], YE), (TL['m5'], e('m5'), ['E eu tenho um', 'chinelo reserva.'], WH)]
ins = ['-framerate', str(FPS), '-i', f'{FR}/%05d.jpg', '-i', f'{TMP}/mix.wav', '-i', hook]
fc = [f'[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,vignette=PI/5.5,noise=alls=3:allf=t,tpad=stop_mode=add:stop_duration={TAIL}:color=black[b0]', f"[b0][2:v]overlay=0:0:enable='lt(t,{TC - 0.06:.2f})'[b1]"]; last = 'b1'
for i, (a, b, lines, colr) in enumerate(SUBS):
    p = card(lines, 54, colr, SY + (55 if a < TC else 0), 7, f's{i}'); ins += ['-i', p]; fc.append(f"[{last}][{3 + i}:v]overlay=0:0:enable='between(t,{a:.2f},{min(b, END):.2f})'[c{i}]"); last = f'c{i}'
fc.append('[1:a]loudnorm=I=-13.0:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.5:attack=2:release=40:level=false[a]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '9000k', '-maxrate', '12M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                '-r', str(FPS), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', f'{DUR:.3f}', '-movflags', '+faststart', OUT], check=True)
print('ok', OUT, round(DUR, 2), 's')
