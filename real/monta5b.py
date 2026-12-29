"""Monta o 'chinelo reserva' v2: vozes, efeitos e MUSICA feitos em codigo, texto fixo, legendas, brilho suave e fecho na tela preta.
uso: python3 real/monta5b.py <pasta_dos_quadros> <saida.mp4>      (SO_SOM=1 gera so o audio em <saida>.wav)
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
from scipy import signal
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
from tempos5 import TL, T0, TC, TS, END, FPS
FR, OUT = sys.argv[1], sys.argv[2]; TMP = os.path.dirname(os.path.abspath(OUT)) + '/_tmp'; os.makedirs(TMP, exist_ok=True)
SR = 48000; TAIL = 2.15; DUR = END + TAIL; N = int(DUR * SR); rng = np.random.default_rng(11)
FALAS = {f['id']: f for f in json.load(open(ROOT + '/falas.json'))}
sh = lambda t: t if t < 16.2 else t + (TS - 18.75)


def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, btype='high', fs=SR, output='sos'), x)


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
    y = bp(rng.standard_normal(n), 800, 5200) * np.exp(-t * 50) * 1.4 + bp(rng.standard_normal(n), 2200, 7000) * np.exp(-t * 150) * 0.8 + np.sin(2 * np.pi * 150 * t) * np.exp(-t * 35) * 0.9
    return np.tanh(y * 1.4)


def put(buf, x, t, g=1.0):
    a = int(t * SR); b = min(len(buf), a + len(x))
    if a < 0 or b <= a: return
    buf[a:b] += x[: b - a] * g


# ---------- instrumentos ----------
MIDI = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(name): return MIDI(12 * (int(name[-1]) + 1) + NOTE[name[:-1]])


def pluck(f, dur, bright=0.6, damp=0.995):
    """Corda beliscada (Karplus-Strong em blocos), afinada por reamostragem."""
    P = max(8, int(round(SR / f))); n = int(dur * SR * (SR / P) / f) + P; blk = rng.uniform(-1, 1, P); blk = signal.lfilter([bright], [1, bright - 1], blk); blk -= blk.mean(); out = np.empty(n)
    for k in range(0, n, P):
        m = min(P, n - k); out[k:k + m] = blk[:m]; blk = damp * 0.5 * (blk + np.roll(blk, -1))
    idx = np.arange(int(dur * SR)) * (f * P / SR); idx = idx[idx < n - 1]; y = np.interp(idx, np.arange(n), out)
    a = int(0.002 * SR); y[:a] *= np.linspace(0, 1, a); r = int(0.03 * SR); y[-r:] *= np.linspace(1, 0, r); return y


def pizz(name, dur=0.32, g=1.0): return bp(pluck(hz(name), dur, 0.45, 0.988), 90, 3800) * g
def bass(name, dur=0.4, g=1.0): return lp(pluck(hz(name), dur, 0.3, 0.994), 700) * g * 1.5
def strum(names, dur=0.2, g=1.0):
    y = np.zeros(int((dur + 0.06) * SR))
    for i, nm in enumerate(names): put(y, bp(pluck(hz(nm), dur, 0.85, 0.99), 250, 6500), i * 0.011, 1.0)
    return y * g / len(names) * 1.7


def marimba(name, dur=0.3, g=1.0):
    f = hz(name); t = np.arange(int(dur * SR)) / SR; y = np.sin(2 * np.pi * f * t) * np.exp(-t * 11) + 0.32 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 32) + 0.1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 60)
    y[:48] *= np.linspace(0, 1, 48); return y * g


def bell(name, dur=1.2, g=1.0):
    f = hz(name); t = np.arange(int(dur * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 3.5), (2.76, 0.45, 6), (5.4, 0.25, 9), (8.9, 0.12, 14)))
    y[:48] *= np.linspace(0, 1, 48); return y * g * 0.6


def shaker(g=1.0, dur=0.05):
    n = int(dur * SR); t = np.arange(n) / SR; return hp(rng.standard_normal(n), 6000) * np.exp(-t * 70) * g * 0.5


def triangle(open_=False, g=1.0):
    dur = 0.5 if open_ else 0.07; t = np.arange(int(dur * SR)) / SR; d = 7 if open_ else 60
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in ((4180, 1), (5620, 0.6), (7900, 0.4))) * np.exp(-t * d) * g * 0.22


def block(f=1150, g=1.0):
    t = np.arange(int(0.07 * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 55) * g * 0.6


def zabumba(g=1.0):
    t = np.arange(int(0.22 * SR)) / SR; return np.sin(2 * np.pi * (48 + 38 * np.exp(-t * 30)) * t) * np.exp(-t * 16) * g


def rufo(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n); k = 0.0
    while k < dur - 0.03:
        put(y, bp(rng.standard_normal(int(0.035 * SR)), 900, 6000) * np.exp(-np.arange(int(0.035 * SR)) / SR * 110), k, 0.35 + 0.65 * (k / dur) ** 1.5); k += 0.045 - 0.012 * (k / dur)
    return y * g * 0.5


def trombone(f, dur, fall=0.0, g=1.0):
    """Trombone com surdina fazendo 'wah': serra aditiva, filtro que abre e fecha, vibrato e queda de afinacao no fim."""
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    cents = -45 * np.exp(-t * 28) + 14 * np.sin(2 * np.pi * 5.6 * t) * np.clip((u - 0.3) * 2, 0, 1) - fall * 100 * np.clip((u - 0.45) / 0.55, 0, 1) ** 1.6
    ph = 2 * np.pi * np.cumsum(f * 2 ** (cents / 1200)) / SR; saw = sum(np.sin(k * ph) / k for k in range(1, 15))
    wah = np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 0.6; y = lp(saw, 520) * (1 - wah) + bp(saw, 300, 1900) * wah * 1.3
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.08); return y * env * g * 0.5


# ---------- vozes e efeitos ----------
def voz(k):
    x, sr = sf.read(f'{ROOT}/audio/{k}.wav'); x = signal.resample_poly(x, SR, sr); x = signal.resample(x, int(len(x) / FALAS[k]['tom'])); return x / np.abs(x).max() * 0.8


mae, filho, fx, mus, fim = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N); dur = {}
for k, t in TL.items():
    x = voz(k); dur[k] = len(x) / SR; put(mae if FALAS[k]['quem'] == 'mae' else filho, x, t)
ks = list(TL)
for a, b in zip(ks, ks[1:]): print(f'{a}->{b} folga {TL[b] - TL[a] - dur[a]:+.2f}s')
filho = signal.sosfilt(signal.butter(1, 5200, fs=SR, output='sos'), filho) * 0.95
put(fx, whoosh(0.2, 300, 1200, 0.5), T0 + 0.25, 0.26)
for k in range(5): put(fx, whoosh(0.14, 500, 1800, 0.5), T0 + 0.56 + k * 0.18, 0.18)
put(fx, whoosh(0.34, 500, 3000, 0.72), TC - 0.3, 0.85); put(fx, thud(125, 0.15, 0.6), TC - 0.01, 0.95); put(fx, slap(), TC - 0.01, 0.3)
for tp in (5.45, 6.62, 7.88, 9.88, 10.8, 12.28, 14.85): put(fx, whoosh(0.2, 300, 1100, 0.5), tp, 0.1)
put(fx, whoosh(0.24, 300, 1200, 0.5), sh(16.6), 0.18); put(fx, whoosh(0.22, 400, 1500, 0.5), sh(17.38), 0.24)
put(fx, whoosh(0.4, 500, 3000, 0.72), TS - 0.38, 0.9); put(fx, slap(), TS - 0.01, 1.05)

# ---------- musica ----------
# 1) abertura na ponta do pe: baixo beliscado subindo ate a pegada
for i, nm in enumerate(['A2', 'A2', 'C3', 'C3', 'D3', 'D3', 'D#3', 'E3']):
    put(mus, bass(nm, 0.24), 0.12 + i * 0.25, 0.5 + 0.05 * i); put(mus, block(1150 if i % 2 else 900), 0.12 + i * 0.25 + 0.125, 0.28)
for i, nm in enumerate(['E4', 'F4', 'F#4', 'G4', 'G#4']): put(mus, pizz(nm, 0.12), 2.12 + i * 0.062, 0.6 + 0.08 * i)
put(mus, strum(['E3', 'G#3', 'D4', 'G4'], 0.5), TC - 0.01, 1.3); put(mus, zabumba(), TC - 0.01, 0.9)
# 2) "Opa! Segurei." / "Voce segurou o meu chinelo?": pergunta em pizzicato e tique-taque
put(mus, pizz('E4', 0.3), 3.05, 0.7); put(mus, pizz('A4', 0.4), 3.3, 0.8)
for i in range(7): put(mus, block(1150 if i % 2 else 860), 3.8 + i * 0.24, 0.3); put(mus, bass('A2' if i % 4 == 0 else 'E2', 0.22), 3.8 + i * 0.24, 0.34 if i % 2 == 0 else 0)
# 3) sermao: baiao leve (La menor), zabumba 3-3-2, cavaquinho no contratempo, triangulo e marimba
G0, G1 = 5.5, 13.95; BEAT = (G1 - G0) / 17; S16 = BEAT / 4
CH = [('A2', 'E3', ['A3', 'C4', 'E4']), ('D3', 'A2', ['A3', 'D4', 'F4']), ('E2', 'B2', ['G#3', 'D4', 'E4']), ('A2', 'E3', ['A3', 'C4', 'E4'])]
RIFF = [['A4', 'C5', 'E5', 'C5'], ['D5', 'F5', 'A5', 'F5'], ['E5', 'G#5', 'B5', 'G#5'], ['A5', 'E5', 'C5', 'A4'],
        ['E5', 'C5', 'A4', 'C5'], ['F5', 'D5', 'A4', 'D5'], ['G#4', 'B4', 'D5', 'E5'], ['A4', None, 'A5', None]]
for cell in range(9):                                  # cada celula = 2 tempos = 8 semicolcheias
    t0 = G0 + cell * 2 * BEAT; b1, b2, chord = CH[cell % 4]
    if t0 >= G1 - 0.05: break
    for s16, nm in ((0, b1), (3, b1), (6, b2)):
        if t0 + s16 * S16 < G1 - 0.05: put(mus, bass(nm, 0.3), t0 + s16 * S16, 0.62); put(mus, zabumba(), t0 + s16 * S16, 0.42 if s16 == 0 else 0.26)
    for s16 in (2, 4, 7):
        if t0 + s16 * S16 < G1 - 0.05: put(mus, strum(chord, 0.13), t0 + s16 * S16, 0.42)
    for s16 in range(8):
        tt_ = t0 + s16 * S16
        if tt_ < G1 - 0.05: put(mus, triangle(s16 % 4 == 2), tt_, 0.5 if s16 % 4 == 2 else 0.3); put(mus, shaker(), tt_, 0.22 if s16 % 2 else 0.12)
    for i, nm in enumerate(RIFF[cell % 8]):
        if nm and t0 + i * 2 * S16 < G1 - 0.05: put(mus, marimba(nm, 0.3), t0 + i * 2 * S16, 0.34)
# 4) "Mae, eu tenho trinta e dois anos.": a musica desliga como toca-discos parando
a, b = int((G1 - 0.36) * SR), int(G1 * SR); src = mus[a:b].copy(); n_st = int(0.5 * SR); spd = np.linspace(1, 0.12, n_st); pos = np.cumsum(spd); pos = pos[pos < len(src) - 1]
stop = np.interp(pos, np.arange(len(src)), src) * np.linspace(1, 0, len(pos)) ** 0.7; mus[b:] = 0; put(mus, stop, G1, 0.9)
for tp in (15.2, 15.75, 16.3): put(mus, zabumba(), tp, 0.5)   # coracao do filho na pausa
# 5) "E eu tenho um chinelo reserva.": tremolo crescendo, brilho na revelacao, rufo e o tapa
tr0, tr1 = sh(16.3), sh(17.55); k = tr0
while k < tr1:
    u = (k - tr0) / (tr1 - tr0); put(mus, pizz('A3', 0.09), k, 0.16 + 0.5 * u); put(mus, pizz('E4', 0.09), k + 0.035, 0.12 + 0.42 * u); k += 0.07
for i, nm in enumerate(['A5', 'C#6', 'E6', 'A6']): put(mus, bell(nm, 1.1), sh(17.55) + i * 0.075, 0.5)
put(mus, triangle(True), sh(17.55), 0.9); put(mus, strum(['A3', 'C#4', 'E4', 'A4'], 0.6), sh(17.55), 0.9)
put(mus, rufo(TS - sh(18.3)), sh(18.3), 0.8); put(mus, zabumba(), TS - 0.01, 1.0); put(mus, hp(rng.standard_normal(int(0.7 * SR)), 5000) * np.exp(-np.arange(int(0.7 * SR)) / SR * 6), TS - 0.01, 0.16)
# 6) tela preta: trombone triste
for nm, t_, d_, fall in (('A#3', 0.32, 0.3, 0), ('A3', 0.66, 0.3, 0), ('G#3', 1.0, 0.3, 0), ('G3', 1.34, 0.72, 3.2)): put(fim, trombone(hz(nm), d_, fall), END + t_, 1.0)

# ---------- mixagem: musica abaixa quando alguem fala ----------
vz = np.abs(mae) + np.abs(filho); k_env = int(0.09 * SR); env = np.convolve(vz, np.ones(k_env) / k_env, mode='same'); env = np.maximum(env, np.roll(env, int(0.05 * SR))); duck = 1 - 0.55 * np.clip(env / 0.06, 0, 1)
n_ir = int(0.32 * SR); tir = np.arange(n_ir) / SR; ir = rng.standard_normal(n_ir) * np.exp(-tir * 17); ir = bp(ir, 300, 6000); ir[: int(0.006 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
room = lambda s, wet: s + signal.fftconvolve(s, ir)[:N] * wet
MG = float(os.environ.get('MUSICA', '0.42')); mus_m = room(lp(mus, 9000), 0.18) * duck * MG; tt = np.arange(N) / SR
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
i0, i1 = int(5.6 * SR), int(13.8 * SR); fala = env[i0:i1] > 0.03; print('sermao: voz %.1f dB, musica sob a voz %.1f dB, musica nas brechas %.1f dB' % (rms(mae[i0:i1][fala]), rms(mus_m[i0:i1][fala]), rms(mus_m[i0:i1][~fala]) if (~fala).any() else -99))
mix = room(mae, 0.3) + room(filho, 0.1) + room(fx, 0.22) + mus_m + room(fim, 0.25) * 0.5 + bp(rng.standard_normal(N), 80, 900, 1) * 0.003
mix = lp(mix, 15000); mix = np.tanh(mix * 1.4) / 1.4; mix = mix / np.abs(mix).max() * 0.92; fade = int(0.02 * SR); mix[:fade] *= np.linspace(0, 1, fade); mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
sf.write(f'{TMP}/mix.wav', np.stack([mix, mix], 1), SR)
AF = 'loudnorm=I=-13.0:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.5:attack=2:release=40:level=false'
if os.environ.get('SO_SOM'):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{TMP}/mix.wav', '-af', AF, OUT + '.wav'], check=True); sf.write(OUT + '.musica.wav', mus_m, SR); print('so som', OUT + '.wav'); sys.exit()

# ---------- imagem ----------
W, H = 1080, 1920; FONT = ROOT + '/fontes/Poppins-Bold.ttf'; CX = 510   # centro da area segura (x 110-910)


def card(lines, size, fill, cy, stroke=7, name='x'):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); f = ImageFont.truetype(FONT, size); lh = int(size * 1.22); y0 = cy - lh * len(lines) // 2
    shd = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(shd)
    for i, l in enumerate(lines):
        w = ds.textlength(l, font=f); assert w <= 800, (l, w)
        ds.text((CX - w / 2, y0 + i * lh + 5), l, font=f, fill=(0, 0, 0, 150), stroke_width=stroke + 2, stroke_fill=(0, 0, 0, 150))
    im.alpha_composite(shd.filter(ImageFilter.GaussianBlur(7))); d = ImageDraw.Draw(im)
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
FIM = [(END + 0.3, DUR, card(['FIM'], 150, WH, 860, 8, 'fim1')), (END + 1.3, DUR, card(['(do filho)'], 66, YE, 1010, 6, 'fim2'))]
ins = ['-framerate', str(FPS), '-i', f'{FR}/%05d.jpg', '-i', f'{TMP}/mix.wav', '-i', hook]
fc = ['[0:v]scale=1080:1920:flags=lanczos,format=gbrp,split[m0][g0]', '[g0]format=rgb24,lutrgb=r=clip((val-165)*2.8\\,0\\,255):g=clip((val-165)*2.8\\,0\\,255):b=clip((val-165)*2.8\\,0\\,255),gblur=sigma=26,format=gbrp[g1]', '[m0][g1]blend=all_mode=screen:all_opacity=0.6,format=yuv420p,colorbalance=rs=-0.03:bs=0.06:rh=0.05:bh=-0.05,eq=saturation=1.12:contrast=1.07,unsharp=5:5:0.4,vignette=PI/4.6,'
      f'tpad=stop_mode=add:stop_duration={TAIL}:color=black[b0]', f"[b0][2:v]overlay=0:0:enable='lt(t,{TC - 0.06:.2f})'[b1]"]; last = 'b1'; k_in = 3
for i, (a, b, lines, colr) in enumerate(SUBS):
    p = card(lines, 54, colr, SY + (55 if a < TC else 0), 7, f's{i}'); ins += ['-i', p]; fc.append(f"[{last}][{k_in}:v]overlay=0:0:enable='between(t,{a:.2f},{min(b, END):.2f})'[c{i}]"); last = f'c{i}'; k_in += 1
for i, (a, b, p) in enumerate(FIM):
    ins += ['-i', p]; fc.append(f"[{last}][{k_in}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[f{i}]"); last = f'f{i}'; k_in += 1
fc.append(f'[1:a]{AF}[a]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '9000k', '-maxrate', '12M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                '-r', str(FPS), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', f'{DUR:.3f}', '-movflags', '+faststart', OUT], check=True)
print('ok', OUT, round(DUR, 2), 's')
