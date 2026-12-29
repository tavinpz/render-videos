"""Monta o episodio 'nao vou te bater': vozes, efeitos e MUSICA feitos em codigo, texto fixo, legendas, brilho suave e fecho na tela preta.
uso: python3 real/monta6b.py <pasta_dos_quadros> <saida.mp4>      (SO_SOM=1 gera so o audio em <saida>.wav)
"""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
from scipy import signal
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT)
from tempos6b import TL, TLF, T0, TC, TS, END, FPS, K
FR, OUT = sys.argv[1], sys.argv[2]; TMP = os.path.dirname(os.path.abspath(OUT)) + '/_tmp'; os.makedirs(TMP, exist_ok=True)
SR = 48000; TAIL = 5.3; DUR = END + TAIL; N = int(DUR * SR); rng = np.random.default_rng(11)
FALAS = {f['id']: f for f in json.load(open(ROOT + '/ep6b/falas.json'))}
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
    x, sr = sf.read(f'{ROOT}/ep6b/audio/{k}.wav'); x = signal.resample_poly(x, SR, sr); x = signal.resample(x, int(len(x) / FALAS[k]['tom'])); return x / np.abs(x).max() * 0.8


mae, filho, fx, mus, fim = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N); dur = {}
for k, t in {**TL, **TLF}.items():
    x = voz(k); dur[k] = len(x) / SR; put(mae if FALAS[k]['quem'] == 'mae' else filho, x, t)
ks = list(TL)
for a, b in zip(ks, ks[1:]): print(f'{a}->{b} folga {TL[b] - TL[a] - dur[a]:+.2f}s')
filho = signal.sosfilt(signal.butter(1, 5200, fs=SR, output='sos'), filho) * 0.95
put(fx, whoosh(0.2, 400, 1600, 0.5), 3.88 * K, 0.3); put(fx, whoosh(0.18, 300, 1100, 0.5), 5.12 * K, 0.22)                       # chinelo sobe atras do ombro e some
for tp, g_ in ((3.3, 0.3), (6.0, 0.22), (9.65, 0.3), (12.65, 0.32), (13.62, 0.3), (14.08, 0.32)): put(fx, thud(72, 0.11, 0.12), tp * K, g_); put(fx, thud(68, 0.1, 0.1), tp * K + 0.19, g_ * 0.8)   # passos do filho
put(fx, whoosh(0.3, 400, 2000, 0.6), 14.45 * K, 0.5)                                                                                 # ela arma o chinelo
put(fx, whoosh(0.36, 500, 3000, 0.72), TS - 0.34, 0.95); put(fx, slap(), TS - 0.01, 1.1)

# ---------- musica ----------
def midi(name): return 12 * (int(name[-1]) + 1) + NOTE[name[:-1]]
def bellf(f, dur=1.0, g=1.0):
    t = np.arange(int(dur * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 4.5), (2.76, 0.4, 8), (5.4, 0.2, 12))); y[:48] *= np.linspace(0, 1, 48); return y * g * 0.6


MEL = ['E5', 'G5', 'C6', 'B5', 'G5', 'E5', 'F5', 'A5', 'C6', 'B5', None, 'G5', 'E5', 'G5', 'C6', 'D6', 'B5', 'G5', 'A5', 'F5', 'D5', 'C5', None, None]
BAS = ['C3', 'G2', 'F2', 'G2', 'C3', 'G2', 'F2', 'C3']
def caixinha(t0, t1, bt=0.4, g=1.0, oit=0, menor=False):
    """Caixinha de musica em valsa (melodia propria). menor=True: a mesma melodia uma oitava abaixo e em menor, para ficar sinistra."""
    i = 0; t = t0
    while t < t1 - 0.05:
        nm = MEL[i % len(MEL)]
        if nm:
            m = midi(nm) + 12 * oit - (1 if menor and nm[:-1] in ('E', 'A', 'B') else 0); put(mus, bellf(MIDI(m), 1.0), t, 0.42 * g)
        if i % 3 == 0:
            b = midi(BAS[(i // 3) % len(BAS)]) - (1 if menor and BAS[(i // 3) % len(BAS)][:-1] in ('E', 'A', 'B') else 0); f_ = MIDI(b); tt = np.arange(int(0.5 * SR)) / SR
            put(mus, (np.sin(2 * np.pi * f_ * tt) * np.exp(-tt * 7) + 0.3 * np.sin(2 * np.pi * 2 * f_ * tt) * np.exp(-tt * 12)), t, 0.3 * g)
        i += 1; t += bt


def para_disco(t_stop):
    a, b = int((t_stop - 0.36) * SR), int(t_stop * SR); src = mus[a:b].copy(); spd = np.linspace(1, 0.12, int(0.5 * SR)); pos = np.cumsum(spd); pos = pos[pos < len(src) - 1]
    stop = np.interp(pos, np.arange(len(src)), src) * np.linspace(1, 0, len(pos)) ** 0.7; mus[b:] = 0; put(mus, stop, t_stop, 0.9)


def corta(t_):
    a = int(t_ * SR); r = int(0.012 * SR); mus[a - r:a] *= np.linspace(1, 0, r); mus[a:] = 0


# 1) ela chama com voz doce: caixinha de musica
caixinha(0.15 * K, 3.9 * K, bt=0.4 * K)
# 2) o chinelo aparece atras do ombro: a caixinha engasga, pizzicato sobe e fica o tique-taque
corta(3.95 * K)
for i, nm in enumerate(['C4', 'D4', 'E4', 'F#4', 'G#4', 'A#4']): put(mus, pizz(nm, 0.12), 3.92 * K + i * 0.045, 0.55 + 0.07 * i)
put(mus, block(860), 4.42 * K, 0.4); put(mus, block(1150), 4.8 * K, 0.4)
# 3) "Isso e carinho, porra" / juramento: a caixinha volta
caixinha(5.2 * K, 9.75 * K, bt=0.4 * K)
# 4) "A vo ta viva, mae.": a musica desliga como toca-discos; coracao na pausa
para_disco(9.82 * K)
for tp in (10.5, 11.0, 11.5): put(mus, zabumba(), tp * K, 0.5)
# 5) "Foda-se. Chega mais... mais um pouquinho": a mesma caixinha, grave e em menor, com tremolo crescendo; corta quando ela explode
caixinha(11.8 * K, 14.4 * K, bt=0.42 * K, g=1.1, oit=-1, menor=True)
k = 13.3 * K
while k < 14.4 * K:
    u = (k - 13.3 * K) / (1.1 * K); put(mus, pizz('C3', 0.09), k, 0.14 + 0.5 * u); put(mus, pizz('G3', 0.09), k + 0.035, 0.1 + 0.4 * u); k += 0.07
corta(14.42 * K)
put(mus, rufo(TS - 14.45 * K), 14.45 * K, 0.8); put(mus, zabumba(), TS - 0.01, 1.0); put(mus, hp(rng.standard_normal(int(0.7 * SR)), 5000) * np.exp(-np.arange(int(0.7 * SR)) / SR * 6), TS - 0.01, 0.16)
# 6) depois do "Duvido, cacete.": trombone triste
for nm, t_, d_, fall in (('A#3', 4.05, 0.28, 0), ('A3', 4.35, 0.28, 0), ('G#3', 4.65, 0.6, 3.2)): put(fim, trombone(hz(nm), d_, fall), END + t_, 1.0)

# ---------- mixagem: musica abaixa quando alguem fala ----------
vz = np.abs(mae) + np.abs(filho); k_env = int(0.09 * SR); env = np.convolve(vz, np.ones(k_env) / k_env, mode='same'); env = np.maximum(env, np.roll(env, int(0.05 * SR))); duck = 1 - 0.55 * np.clip(env / 0.06, 0, 1)
n_ir = int(0.32 * SR); tir = np.arange(n_ir) / SR; ir = rng.standard_normal(n_ir) * np.exp(-tir * 17); ir = bp(ir, 300, 6000); ir[: int(0.006 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
room = lambda s, wet: s + signal.fftconvolve(s, ir)[:N] * wet
MG = float(os.environ.get('MUSICA', '0.6')); mus_m = room(lp(mus, 9000), 0.18) * duck * MG; tt = np.arange(N) / SR
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
i0, i1 = int(0.6 * K * SR), int(9.6 * K * SR); fala = env[i0:i1] > 0.03; print('conversa: voz %.1f dB, musica sob a voz %.1f dB, musica nas brechas %.1f dB' % (rms(mae[i0:i1][fala]), rms(mus_m[i0:i1][fala]), rms(mus_m[i0:i1][~fala]) if (~fala).any() else -99))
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
hook = card(['Quando sua mãe fala', '"vem cá que eu não', 'vou te bater"'], 58, WH, 392, 6, 'hook')
TT = {**TL, **TLF}; e = lambda k: TT[k] + dur[k] + 0.06
SUBS = [(TT['m1'], TT['m1'] + 0.85, ['Vem cá, meu amor.'], WH), (TT['m1'] + 0.85, e('m1'), ['Mamãe não vai', 'te bater não.'], WH), (TT['f1'], e('f1'), ['E esse braço aí', 'pra trás, caralho?'], YE), (TT['m2'], e('m2'), ['Isso? Isso é', 'carinho, porra.'], WH),
        (TT['f2'], e('f2'), ['A senhora jura?'], YE), (TT['m3'], e('m3'), ['Juro pela alma', 'da tua avó!'], WH), (TT['f3'], e('f3'), ['A vó tá viva, mãe.'], YE), (TT['m4'], e('m4'), ['Foda-se.', 'Chega mais.'], WH),
        (TT['m5'], TT['m6'] - 0.02, ['Mais um pouquinho...'], WH), (TT['m6'], e('m6'), ['TOMA UM TAPÃO', 'NESSA BOGA, CARALHO!'], WH), (TT['m7'], e('m7'), ['Isso dói mais em mim', 'do que em você, porra.'], WH), (TT['f4'], e('f4'), ['Duvido, cacete.'], YE)]
FIM = [(END + 4.25, DUR, card(['FIM'], 150, WH, 900, 8, 'fim1')), (END + 4.7, DUR, card(['(de novo)'], 66, YE, 1050, 6, 'fim2'))]
ins = ['-framerate', str(FPS), '-i', f'{FR}/%05d.jpg', '-i', f'{TMP}/mix.wav', '-i', hook]
fc = ['[0:v]scale=1080:1920:flags=lanczos,format=gbrp,split[m0][g0]', '[g0]format=rgb24,lutrgb=r=clip((val-165)*2.8\\,0\\,255):g=clip((val-165)*2.8\\,0\\,255):b=clip((val-165)*2.8\\,0\\,255),gblur=sigma=26,format=gbrp[g1]', '[m0][g1]blend=all_mode=screen:all_opacity=0.6,format=yuv420p,colorbalance=rs=-0.03:bs=0.06:rh=0.05:bh=-0.05,eq=saturation=1.12:contrast=1.07,unsharp=5:5:0.4,vignette=PI/4.6,'
      f"tpad=stop_mode=clone:stop_duration={TAIL},eq=brightness=-0.3:saturation=0.4:enable='gte(t,{END:.2f})'[b0]", f"[b0][2:v]overlay=0:0:enable='lt(t,{TC - 0.06:.2f})'[b1]"]; last = 'b1'; k_in = 3
for i, (a, b, lines, colr) in enumerate(SUBS):
    p = card(lines, 54, colr, SY + (55 if a < TC else 0), 7, f's{i}'); ins += ['-i', p]; fc.append(f"[{last}][{k_in}:v]overlay=0:0:enable='between(t,{a:.2f},{min(b, DUR):.2f})'[c{i}]"); last = f'c{i}'; k_in += 1
for i, (a, b, p) in enumerate(FIM):
    ins += ['-i', p]; fc.append(f"[{last}][{k_in}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[f{i}]"); last = f'f{i}'; k_in += 1
fc.append(f'[1:a]{AF}[a]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '9000k', '-maxrate', '12M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                '-r', str(FPS), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', f'{DUR:.3f}', '-movflags', '+faststart', OUT], check=True)
print('ok', OUT, round(DUR, 2), 's')
