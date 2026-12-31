#!/usr/bin/env python3
"""Motor do Liar Lineup (formato "15 riddles"): roteiro.json + cenas/NN.png + voz/*.wav -> vídeo.

Uso:
  python3 ll.py plano <dir>                  -> <dir>/plano.json (linha do tempo) + <dir>/mix.wav (voz+trilha+efeitos)
  python3 ll.py quadros <dir> <ini> <fim> <saida.mp4>   (quadros [ini, fim) sem áudio; para render em partes)
  python3 ll.py final <dir> <saida.mp4> [seg_max]       (tudo, com áudio; seg_max = teste curto)
Correções da curva do 15 Mystery Riddles (09/12): caso 1 começa entre 0:05 e 0:08 (sem "keep score" de 15 s),
nada parado durante a contagem (push-in contínuo, pulso por segundo, holofote varrendo A→D, últimos 3 s em vermelho),
sem pedido de inscrição no meio, final curto com a contagem e tela final de 20 s.
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 30
GF = "/usr/share/fonts/truetype/google-fonts"
ANTON = f"{GF}/ofl/anton/Anton-Regular.ttf"
POP = f"{GF}/Poppins-Bold.ttf"
if not os.path.exists(ANTON):  # GitHub Actions
    ANTON = os.path.join(os.path.dirname(__file__), "fontes", "Anton-Regular.ttf")
    POP = os.path.join(os.path.dirname(__file__), "fontes", "Poppins-Bold.ttf")
_fc = {}
def F(path, s):
    k = (path, s)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, s)
    return _fc[k]

NIVEL_COR = {"EASY": (46, 160, 67), "HARD": (235, 120, 20), "GENIUS": (140, 70, 200), "MASTER": (25, 90, 200), "FINAL": (200, 25, 35)}
RED, GREEN, YEL = (196, 22, 28), (34, 150, 60), (255, 214, 40)
BAN_H = 100                                   # faixa do topo
PX0, PY0, PX1, PY1 = 96, 118, 1890, 1068       # painel da cena (16:9 aprox.)
PW, PH = PX1 - PX0, PY1 - PY0
SR = 48000

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def eout(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3

# ---------------------------------------------------------------- plano (linha do tempo + áudio)
def wav_load(p):
    import soundfile as sf
    a, sr = sf.read(p, dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        n = int(len(a) * SR / sr); a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
    return a

def plano(d):
    R = json.load(open(f"{d}/roteiro.json")); FL = json.load(open(f"{d}/falas.json"))
    tl, voz = [], []   # tl: segmentos visuais; voz: (t, chave)
    t = 0.0
    def fala(k, t0): voz.append((round(t0, 3), k)); return FL[k]["dur"]
    # INTRO: ~5 s, termina e o caso 1 já está na tela
    i0 = t; dI = 0
    for i, x in enumerate(R["intro"]):
        dI += fala(f"intro{i}", i0 + dI) + 0.12
    tl.append({"tipo": "intro", "t0": i0, "t1": i0 + dI})
    t = i0 + dI
    nv_ant = None; total = len(R["casos"])
    for c in R["casos"]:
        n = c["n"]
        if c["nivel"] != nv_ant and nv_ant is not None:
            k = f"nv_{c['nivel']}"; dn = fala(k, t + 0.15) + 0.45
            tl.append({"tipo": "nivel", "nivel": c["nivel"], "caso": n, "t0": t, "t1": t + dn}); t += dn
        nv_ant = c["nivel"]
        tq = fala(f"q{n:02d}", t + 0.25) + 0.45
        al = []
        for i, a in enumerate(c.get("alibis", [])):
            k = f"a{n:02d}_{i}"; ta = t + tq; da = fala(k, ta) + 0.22; al.append([round(ta, 3), round(ta + da, 3), i]); tq += da
        if al: tq += 0.2
        tim = c.get("timer", R.get("timer", 10))
        seg = {"tipo": "caso", "n": n, "t0": t, "tq": t + tq, "tt": t + tq + tim, "al": al}
        if c.get("dica"): fala(f"d{n:02d}", seg["tq"] + tim * 0.55)
        tr = fala(f"r{n:02d}", seg["tt"] + 0.55) + 0.55
        if f"x{n:02d}" in FL:   # 2ª parte da resposta: a câmera volta e risca os errados enquanto a voz explica (30/12)
            tr += 0.3; seg["tx"] = round(seg["tt"] + tr, 3); seg["dx"] = fala(f"x{n:02d}", seg["tx"]); tr += seg["dx"]
        tr += 0.7 + R.get("resp_extra", 0)
        if "tx" in seg: seg["rx"] = [round(seg["tx"] + f * seg["dx"], 3) for f in c.get("riscos", {}).values()]
        if c.get("callback"): tr += 1.2
        seg["t1"] = seg["tt"] + tr; tl.append(seg); t = seg["t1"]
    # FIM
    f0 = t; d0 = fala("fim0", t + 0.2) + 0.5; d1 = fala("fim1", f0 + d0)
    fim_t1 = max(f0 + d0 + d1 + 1.0, f0 + 21.0)
    tl.append({"tipo": "fim", "t0": f0, "tr": f0 + d0, "t1": fim_t1})
    dur = fim_t1
    json.dump({"dur": dur, "tl": tl, "voz": voz, "total": total}, open(f"{d}/plano.json", "w"), indent=1)
    import som; som.mixar(d, R, tl, voz, dur, wav_load)   # som real (Mixkit); o mix() sintetizado abaixo não é mais usado
    print(f"duração {dur:.1f} s ({int(dur//60)}:{int(dur%60):02d}); caso 1 começa em {[s for s in tl if s['tipo']=='caso'][0]['t0']:.2f} s")

def tom(f, dur, vol=0.3, ataque=0.005, decai=8.0, harm=(1, .5, .25)):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(h * np.sin(2 * np.pi * f * (k + 1) * tt) for k, h in enumerate(harm))
    env = np.minimum(1, tt / ataque) * np.exp(-tt * decai)
    return (s * env * vol).astype(np.float32)

def ruido(dur, vol, decai=10, lp=0.2, seed=1):
    rng = np.random.default_rng(seed); n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    y = np.zeros_like(x); a = lp
    for i in range(1, n): y[i] = y[i - 1] + a * (x[i] - y[i - 1])
    return y * np.exp(-np.arange(n) / SR * decai) * vol

def mix(d, R, tl, voz, dur):
    N = int((dur + 0.5) * SR); V = np.zeros(N, np.float32); M = np.zeros(N, np.float32); X = np.zeros(N, np.float32)
    def put(buf, t, a):
        i = int(t * SR); j = min(N, i + len(a))
        if j > i: buf[i:j] += a[: j - i]
    for t, k in voz: put(V, t, wav_load(f"{d}/voz/{k}.wav") * 0.95)
    # trilha: cama de acordes em loop (Am F C G), 92 bpm, plinks em colcheia; mais tensa na contagem
    bpm = 92; beat = 60 / bpm
    prog = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (261.6, 329.6, 392.0), (196.0, 246.9, 293.7)]
    t = 0.0; b = 0
    while t < dur:
        ch = prog[(b // 4) % 4]
        if b % 4 == 0:
            for f in ch: put(M, t, tom(f / 2, beat * 4.3, 0.05, ataque=0.15, decai=0.12, harm=(1, .3)))
            put(M, t, tom(ch[0] / 2, beat * 4.3, 0.035, ataque=0.2, decai=0.05, harm=(1, .5, .3, .2)))
            put(M, t, tom(ch[0] / 4, beat * 2, 0.10, ataque=0.01, decai=2.5, harm=(1, .6, .2)))
        put(M, t, tom(ch[b % 3] * 2, beat, 0.035, decai=9))
        if b % 2 == 1: put(M, t + beat / 2, tom(ch[(b + 1) % 3] * 2, beat, 0.025, decai=11))
        put(M, t, ruido(0.05, 0.05 if b % 2 else 0.03, decai=60, lp=0.9, seed=b % 7))
        t += beat; b += 1
    # efeitos
    for s in tl:
        if s["tipo"] == "caso":
            put(X, s["t0"], ruido(0.35, 0.25, decai=9, lp=0.08, seed=3))           # whoosh de entrada
            for k in range(int(round(s["tt"] - s["tq"]))):                          # tique por segundo
                ult = (s["tt"] - s["tq"]) - k <= 3.01
                put(X, s["tq"] + k, tom(1800 if ult else 1200, 0.08, 0.20 if ult else 0.13, decai=60, harm=(1,)))
            put(X, s["tt"], tom(523.3, 0.9, 0.22, decai=4) + tom(659.3, 0.9, 0.16, decai=4))   # ding
            put(X, s["tt"] + 0.62, ruido(0.25, 0.6, decai=18, lp=0.05, seed=9))                # carimbo
            put(X, s["tt"] + 0.62, tom(70, 0.3, 0.5, decai=12, harm=(1, .3)))
        elif s["tipo"] == "nivel":
            put(X, s["t0"], ruido(0.5, 0.25, decai=6, lp=0.06, seed=5))
            put(X, s["t0"] + 0.05, tom(98, 0.8, 0.35, decai=4, harm=(1, .5, .3)))
        elif s["tipo"] in ("intro", "fim"):
            put(X, s["t0"], ruido(0.4, 0.2, decai=8, lp=0.07, seed=4))
    # sidechain: música abaixa ~10 dB sob a voz, sem buraco (piso de 0,35)
    env = np.abs(V); k = int(0.03 * SR)
    env = np.convolve(env, np.ones(k) / k, "same")
    vr = float(np.sqrt(np.mean(V[np.abs(V) > 0.02] ** 2))) if np.any(np.abs(V) > 0.02) else 0.1
    mr = float(np.sqrt(np.mean(M ** 2))) + 1e-9
    M *= (vr * 10 ** (-3.5 / 20)) / mr
    g = 1 - np.clip(env / 0.05, 0, 1) * 0.55
    # release lento (180 ms)
    a = np.exp(-1 / (0.18 * SR)); gg = np.empty_like(g); acc = 1.0
    for i in range(0, N, 64):
        acc = min(g[i], acc * a ** 64 + (1 - a ** 64) * g[i]); gg[i:i + 64] = acc
    out = V + M * gg * 1.0 + X * 0.8
    out = np.tanh(out * 1.1) / 1.1
    import soundfile as sf
    sf.write(f"{d}/mix_raw.wav", out, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{d}/mix_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", f"{d}/mix_ln.wav"], check=True)
    e = subprocess.run(["ffmpeg", "-nostats", "-i", f"{d}/mix_ln.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = [float(l.split()[1]) for l in e[e.rfind("Summary"):].splitlines() if l.strip().startswith("I:")][0]
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{d}/mix_ln.wav", "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.89", "-ar", "48000", f"{d}/mix.wav"], check=True)

# ---------------------------------------------------------------- imagem
_cache = {}
def cena(d, n):
    k = (d, n)
    if k not in _cache:
        p = f"{d}/cenas/{n:02d}.png"
        if not os.path.exists(p): p = f"{d}/cenas/{n:02d}.jpg"
        im = Image.open(p).convert("RGB")
        # o Gemini às vezes desenha uma faixa clara vazia no topo ("área livre acima das cabeças"): corta (até 17% da altura)
        g = np.asarray(im.convert("L")).astype(float); hh, ww = g.shape; cc = g[:, int(ww * .25):int(ww * .75)]; last = -1
        for y in range(int(hh * .25)):
            if cc[y].std() < 14 and cc[y].mean() > 195: last = y
        novo = json.load(open(f"{d}/roteiro.json")).get("corte_meio")   # cenas novas: sem corte do topo claro; sobra vertical dividida
        if last > 40 and not novo: im = im.crop((0, min(last + 3, int(hh * .17)), ww, hh))
        # recorta para a proporção do painel e guarda em 1,25x para o zoom ter definição
        r = PW / PH; w, h = im.size
        if w / h > r: nw = int(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else: nh = int(w / r); y0 = (h - nh) // 2 if novo else 0; im = im.crop((0, y0, w, y0 + nh))
        big = im.resize((int(PW * 1.6), int(PH * 1.6)), Image.LANCZOS)
        bg = im.resize((W // 8, H // 8)).filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BILINEAR)
        bg = Image.blend(bg, Image.new("RGB", (W, H), (20, 12, 10)), 0.45)
        _cache[k] = (big, bg)
    return _cache[k]

def vista(big, cx, cy, z):
    """recorte do painel: centro (cx, cy) em [0..1] da cena, zoom z (1 = cena inteira)."""
    bw, bh = big.size; w, h = bw / z, bh / z
    x0 = min(max(cx * bw - w / 2, 0), bw - w); y0 = min(max(cy * bh - h / 2, 0), bh - h)
    return big.resize((PW, PH), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h)), (x0 / bw, y0 / bh, w / bw, h / bh)

def txt_c(dr, xy, s, font, fill, stroke=0, sf=(0, 0, 0), anchor="mm"):
    dr.text(xy, s, font=font, fill=fill, stroke_width=stroke, stroke_fill=sf, anchor=anchor)

def faixa(im, cor, nivel, n, total, partes, tim=None):
    dr = ImageDraw.Draw(im)
    top = tuple(min(255, int(v * 1.15)) for v in cor); bot = tuple(int(v * 0.8) for v in cor)
    for y in range(BAN_H):
        k = y / BAN_H; dr.line([(0, y), (W, y)], fill=tuple(int(top[i] * (1 - k) + bot[i] * k) for i in range(3)))
    dr.rectangle([0, BAN_H - 4, W, BAN_H], fill=(0, 0, 0))
    nc = NIVEL_COR[nivel]
    dr.rounded_rectangle([22, 14, 150, 46], 14, fill=nc, outline=(255, 255, 255), width=3)
    txt_c(dr, (86, 30), nivel, F(POP, 19), (255, 255, 255))
    txt_c(dr, (24, 70), f"CASE {n}/{total}", F(POP, 22), (255, 255, 255), anchor="lm")
    # título: partes = [(texto, cor)]
    fnt = F(ANTON, 66); ws = [dr.textlength(p + " ", font=fnt) for p, _ in partes]; x = W / 2 - (sum(ws) - dr.textlength(" ", font=fnt)) / 2
    for (p, c), w in zip(partes, ws):
        dr.text((x, BAN_H / 2 + 2), p, font=fnt, fill=c, stroke_width=4, stroke_fill=(0, 0, 0), anchor="lm"); x += w
    return dr

def timer(im, resto, total, t_local):
    """relógio calmo: anel amarelo que esvazia em movimento contínuo e linha fina sob a faixa; nada pulsa"""
    dr = ImageDraw.Draw(im); cx, cy, r = W - 64, BAN_H // 2, 38
    frac = max(0.0, min(1.0, resto / total)); k = max(0.0, min(1.0, 3 - resto))   # 0 a 1 ao entrar nos 3 s finais
    fundo = tuple(int(a + (b - a) * k) for a, b in zip((20, 20, 20), (200, 20, 20)))
    dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fundo, outline=(255, 255, 255), width=4)
    if frac > 0: dr.arc([cx - r + 6, cy - r + 6, cx + r - 6, cy + r - 6], -90, -90 + 360 * frac, fill=YEL, width=7)
    txt_c(dr, (cx, cy + 2), str(max(1, math.ceil(resto))), F(ANTON, 44), (255, 255, 255))
    if frac > 0: dr.rectangle([0, BAN_H - 5, W * frac, BAN_H + 1], fill=YEL)

def pontos(im, n, total, estado):
    dr = ImageDraw.Draw(im); x = 46; y0 = PY0 + 30; dy = (PY1 - PY0 - 60) / (total - 1); sc = 1.0 if total <= 20 else 0.6
    for i in range(1, total + 1):
        y = y0 + (i - 1) * dy
        a, b, c2 = 9 * sc, 13 * sc, 8 * sc
        if i < n: dr.ellipse([x - a, y - a, x + a, y + a], fill=YEL, outline=(0, 0, 0), width=2)
        elif i == n: dr.ellipse([x - b, y - b, x + b, y + b], fill=(255, 255, 255), outline=RED, width=4)
        else: dr.ellipse([x - c2, y - c2, x + c2, y + c2], outline=(230, 230, 230), width=2)

def letras(im, pos, box, foco=None, sweep=None):
    """pos: lista de (x_rel, y_rel) dos suspeitos na cena; box: recorte visível (x0,y0,w,h)"""
    dr = ImageDraw.Draw(im)
    for i, (px, py) in enumerate(pos):
        X = PX0 + (px - box[0]) / box[2] * PW; Y = PY0 + (py - box[1]) / box[3] * PH
        if not (PX0 - 40 < X < PX1 + 40): continue
        s = 1.0 + (0.12 * sweep[i] if sweep else 0)
        r = 30 * s
        fill = YEL if (sweep and sweep[i] > 0.5) else (255, 255, 255)
        dr.ellipse([X - r, Y - r, X + r, Y + r], fill=fill, outline=(0, 0, 0), width=4)
        txt_c(dr, (X, Y + 2), "ABCD"[i], F(ANTON, int(38 * s)), (0, 0, 0))

def legenda(im, s, prog, topo=False):
    if prog <= 0: return
    dr = ImageDraw.Draw(im); fnt = F(POP, 34)
    # quebra em até 2 linhas
    pal = s.split(); linhas = [""]
    for p in pal:
        if dr.textlength(linhas[-1] + " " + p, font=fnt) > 1250: linhas.append(p)
        else: linhas[-1] = (linhas[-1] + " " + p).strip()
    hbox = 30 + 48 * len(linhas); y1 = PY1 - 26 + (1 - eout(prog)) * 220; y0 = y1 - hbox
    if topo: y0 = PY0 + 26 - (1 - eout(prog)) * 220; y1 = y0 + hbox   # pista no alto quando a prova fica no pé da cena
    wmax = max(dr.textlength(l, font=fnt) for l in linhas) + 70
    dr.rounded_rectangle([W / 2 + PX0 / 2 - wmax / 2, y0, W / 2 + PX0 / 2 + wmax / 2, y1], 18, fill=(255, 255, 255), outline=(0, 0, 0), width=4)
    for i, l in enumerate(linhas): txt_c(dr, (W / 2 + PX0 / 2, y0 + 39 + 48 * i), l, fnt, (20, 20, 20))

def carimbo(im, X, Y, palavra, prog):
    if prog <= 0: return
    s = 1.0 + 0.9 * (1 - eout(min(1, prog * 2.2))); a = int(255 * min(1, prog * 3))
    fnt = F(ANTON, int(96 * s)); tmp = Image.new("RGBA", (int(700 * s), int(260 * s)), (0, 0, 0, 0)); dr = ImageDraw.Draw(tmp)
    tw = dr.textlength(palavra, font=fnt); bw, bh = tw + 60 * s, 135 * s
    ox, oy = (tmp.width - bw) / 2, (tmp.height - bh) / 2
    dr.rounded_rectangle([ox, oy, ox + bw, oy + bh], int(12 * s), fill=(255, 255, 255, int(a * 0.85)), outline=(210, 20, 30, a), width=int(11 * s))
    dr.text((tmp.width / 2, tmp.height / 2 + 3 * s), palavra, font=fnt, fill=(210, 20, 30, a), anchor="mm")
    tmp = tmp.rotate(-12, resample=Image.BICUBIC, expand=True)
    im.paste(tmp, (int(X - tmp.width / 2), int(Y - tmp.height / 2)), tmp)

def circulo(im, X, Y, r, prog):
    if prog <= 0: return
    dr = ImageDraw.Draw(im); ang = 360 * eout(prog)
    for w, c in ((14, (0, 0, 0)), (9, (230, 25, 30))):
        dr.arc([X - r, Y - r, X + r, Y + r], -200, -200 + ang, fill=c, width=w)

def cartao_nivel(im, nivel, prog, fala_txt):
    dr = ImageDraw.Draw(im); nc = NIVEL_COR[nivel]; s = 1 + 0.4 * (1 - eout(min(1, prog * 3)))
    fnt = F(ANTON, int(190 * s)); tw = dr.textlength(nivel, font=fnt)
    dr.rounded_rectangle([W / 2 - tw / 2 - 60, H / 2 - 150 * s, W / 2 + tw / 2 + 60, H / 2 + 120 * s], 40, fill=nc, outline=(255, 255, 255), width=10)
    txt_c(dr, (W / 2, H / 2 - 10), nivel, fnt, (255, 255, 255), stroke=6)
    txt_c(dr, (W / 2, H / 2 + 200), fala_txt, F(ANTON, 64), YEL, stroke=5)

class Motor:
    def __init__(self, d):
        self.d = d; self.R = json.load(open(f"{d}/roteiro.json")); self.P = json.load(open(f"{d}/plano.json"))
        self.casos = {c["n"]: c for c in self.R["casos"]}
        self.total = self.P["total"]

    def pos(self, c):
        return c.get("pos", [[0.16, 0.13], [0.39, 0.13], [0.61, 0.13], [0.84, 0.13]])

    def quadro(self, t):
        for s in self.P["tl"]:
            if s["t0"] <= t < s["t1"]: return getattr(self, "q_" + s["tipo"])(s, t)
        return self.q_fim(self.P["tl"][-1], t)

    def base(self, n, cx, cy, z):
        big, bg = cena(self.d, n); im = bg.copy()
        v, box = vista(big, cx, cy, z)
        sh = Image.new("RGBA", (PW + 30, PH + 30), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([15, 15, PW + 15, PH + 15], fill=(0, 0, 0, 150))
        im.paste(sh.filter(ImageFilter.GaussianBlur(10)), (PX0 - 8, PY0 - 4), sh.filter(ImageFilter.GaussianBlur(10)))
        im.paste(v, (PX0, PY0)); ImageDraw.Draw(im).rectangle([PX0 - 3, PY0 - 3, PX1 + 3, PY1 + 3], outline=(255, 255, 255), width=4)
        return im, box

    def q_caso(self, s, t):
        c = self.casos[s["n"]]; n = c["n"]; lt = t - s["t0"]
        tim = s["tt"] - s["tq"]
        pos = self.pos(c); ri = "ABCD".index(c["resp"]); r2 = c.get("resp2")
        if t < s["tt"]:
            # pergunta + contagem: push-in contínuo 1.00 -> 1.12 com leve deriva; pulso a cada segundo da contagem
            k = (t - s["t0"]) / (s["tt"] - s["t0"])
            z = 1.0 + c.get("push", 0.05) * k   # aproximação lenta e reta (28/12: Tavin reprovou o pulso e a deriva)
            cx = 0.5; cy = 0.5
            im, box = self.base(n, cx, cy, z)
            sweep = None
            if t >= s["tq"]:
                u = (t - s["tq"]) / tim * 2.0  # varre A→D duas vezes durante a contagem
                ph = (u % 1.0) * 4
                sweep = [max(0, 1 - abs(ph - i - 0.5) * 1.6) for i in range(4)]
            bal = None
            for a0, a1, ai in s.get("al", []):
                if a0 <= t < a1: sweep = [1.0 if j == ai else 0 for j in range(4)]; bal = (ai, c["alibis"][ai], (t - a0) / 0.18)
            letras(im, pos, box, sweep=sweep)
            if bal: self.balao(im, pos, box, *bal)
            if t >= s["tq"] and (s["tt"] - t) <= 3:
                # vinheta vermelha pulsando nos últimos 3 s
                a = int(80 * min(1, (3 - (s["tt"] - t)) / 1.5))   # borda vermelha entra suave, sem piscar
                ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
                for i in range(6): od.rectangle([PX0 + i * 6, PY0 + i * 6, PX1 - i * 6, PY1 - i * 6], outline=(255, 0, 0, max(0, a - i * 10)), width=6)
                im.paste(ov, (0, 0), ov)
            faixa(im, RED, c["nivel"], n, self.total, [(c["q"], (255, 255, 255)), (c["kw"], YEL)])
            if t >= s["tq"]: timer(im, s["tt"] - t, tim, t - s["tq"])
            else: timer(im, tim, tim, 0.5)
            # entrada: faixa e cena chegam com flash curto
            if lt < 0.18:
                ov = Image.new("RGB", (W, H), (255, 255, 255)); im = Image.blend(im, ov, 0.2 * (1 - lt / 0.18))
        else:
            # resposta: zoom no culpado, círculo, carimbo, legenda
            a = t - s["tt"]; zx, zy = c.get("zoom", [pos[ri][0], 0.55])
            zf = c.get("zoomf", 1.9)
            if r2: zx, zy = c.get("zoom", [0.5, 0.5]); zf = c.get("zoomf", 1.12)
            zf = min(zf, 1.7); z0 = 1.0 + c.get("push", 0.05)
            k = ease(a / 0.9); z = z0 + (zf - z0) * k
            cx = 0.5 + (zx - 0.5) * k; cy = 0.5 + (zy - 0.5) * k
            z *= 1 + 0.03 * min(1, a / 9)   # quase parado depois de chegar
            kx = ease((t - s["tx"] + 0.35) / 0.9) if "tx" in s else 0   # volta para a cena inteira na explicação
            if kx > 0: z += (z0 - z) * kx; cx += (0.5 - cx) * kx; cy += (0.5 - cy) * kx
            im, box = self.base(n, cx, cy, z)
            fx, fy = c.get("foco", [zx, zy]); X = PX0 + (fx - box[0]) / box[2] * PW; Y = PY0 + (fy - box[1]) / box[3] * PH
            rk = 1 - 0.22 * kx
            circulo(im, X, Y, c.get("raio", 190) * rk, (a - 0.45) / 0.45)
            if r2:
                gx, gy = c.get("foco2", [pos["ABCD".index(r2)][0], 0.5]); X2 = PX0 + (gx - box[0]) / box[2] * PW; Y2 = PY0 + (gy - box[1]) / box[3] * PH
                circulo(im, X2, Y2, c.get("raio", 150) * rk, (a - 0.6) / 0.45)
                if kx < 0.05: carimbo(im, (X + X2) / 2, (Y + Y2) / 2 + (170 if (Y + Y2) / 2 < PY1 - 400 else -230), c.get("carimbo", "BOTH"), (a - 0.62) / 0.5)
            else:   # carimbo nunca embaixo da legenda nem fora da tela
                cdy = c.get("cdy", 150 if Y + 150 < PY1 - 230 else -c.get("raio", 190) - 60)
                if kx < 0.05: carimbo(im, min(X + c.get("cdx", 150), PX1 - 260), Y + cdy, c.get("carimbo", "FAKE"), (a - 0.62) / 0.5)
            if kx < 1: legenda(im, c["pista"], min((a - 1.0) / 0.4, 1 - kx), c.get("leg_topo", False))
            if kx > 0.5: self.riscos(im, pos, box, c, (t - s["tx"]) / s["dx"], s["dx"])
            faixa(im, GREEN, c["nivel"], n, self.total, [("ANSWER:", (255, 255, 255)), (c["resp"] + (" & " + r2 if r2 else ""), YEL)])
            if c.get("callback") and "tx" not in s: self.callback(im, c, a - (s["t1"] - s["tt"]) + 6.5)
            elif c.get("callback") and kx < 0.15: self.callback(im, c, a - 2.2)
            if a < 0.12: im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.2 * (1 - a / 0.12))
        pontos(im, n if t < s["tt"] else n + 1, self.total, None)
        return im

    def riscos(self, im, pos, box, c, p, dx):
        """marca A-D na cena: a certa fica verde e cada errada ganha um X vermelho na ordem em que a voz fala dela"""
        dr = ImageDraw.Draw(im); T = c.get("riscos", {})
        for i, (px, py) in enumerate(pos):
            L = "ABCD"[i]; X = PX0 + (px - box[0]) / box[2] * PW; Y = PY0 + (py - box[1]) / box[3] * PH; r = 30
            ok = L in (c["resp"], c.get("resp2")); k = 1 if ok else eout((p - T.get(L, 0)) * dx / 0.25) if p >= T.get(L, 0) else 0
            dr.ellipse([X - r, Y - r, X + r, Y + r], fill=(60, 190, 80) if ok else (255, 255, 255), outline=(0, 0, 0), width=4)
            txt_c(dr, (X, Y + 2), L, F(ANTON, 38), (255, 255, 255) if ok else (0, 0, 0), stroke=3 if ok else 0)
            if not ok and k > 0:
                q = 46 * (1.5 - 0.5 * k)
                for w, cor in ((20, (0, 0, 0)), (12, (230, 25, 30))):
                    dr.line([X - q, Y - q, X + q, Y + q], fill=cor, width=w); dr.line([X - q, Y + q, X + q, Y - q], fill=cor, width=w)

    def balao(self, im, pos, box, i, txt, prog):
        px, py = pos[i]; X = PX0 + (px - box[0]) / box[2] * PW; Y = PY0 + (py - box[1]) / box[3] * PH + 52
        dr = ImageDraw.Draw(im); fnt = F(POP, 30); s = 0.6 + 0.4 * eout(prog)
        tw = min(520, dr.textlength(txt, font=fnt)) + 44
        # quebra em linhas que caibam em 480 px
        ln = [""]
        for wd in txt.split():
            if dr.textlength((ln[-1] + " " + wd).strip(), font=fnt) > 480: ln.append(wd)
            else: ln[-1] = (ln[-1] + " " + wd).strip()
        tw = max(dr.textlength(l, font=fnt) for l in ln) + 44; th = 22 + 40 * len(ln)
        x0 = min(max(X - tw / 2, PX0 + 10), PX1 - tw - 10); y0 = Y + 6
        dr.polygon([(X - 14, y0 + 2), (X + 14, y0 + 2), (X, y0 - 18)], fill=(255, 255, 255), outline=(0, 0, 0))
        dr.rounded_rectangle([x0, y0, x0 + tw, y0 + th], 18, fill=(255, 255, 255), outline=(0, 0, 0), width=4)
        dr.line([(X - 12, y0 + 2), (X + 12, y0 + 2)], fill=(255, 255, 255), width=5)
        for k, l in enumerate(ln): txt_c(dr, (x0 + tw / 2, y0 + 30 + 40 * k), l, fnt, (20, 20, 20))

    def callback(self, im, c, a):
        if a <= 0: return
        cb = self.casos[c["callback"]]
        for j, (cc, rot) in enumerate(((cb, f"CASE {cb['n']}"), (c, f"CASE {c['n']}"))):
            big, _ = cena(self.d, cc["n"]); px, py = cc.get("rosto", [self.pos(cc)["ABCD".index(cc["resp"])][0], 0.3])
            bw, bh = big.size; w = bw * 0.16; h = w
            cr = big.crop((int(px * bw - w / 2), int(py * bh - h / 2), int(px * bw + w / 2), int(py * bh + h / 2))).resize((330, 330))
            k = eout(min(1, a / 0.4 - j * 0.6)) if a / 0.4 - j * 0.6 > 0 else 0
            if k <= 0: continue
            X = W / 2 - 230 + j * 460 - 165; Y = 300 + (1 - k) * 80
            card = Image.new("RGB", (350, 400), (255, 255, 255)); card.paste(cr, (10, 10))
            dr = ImageDraw.Draw(card); txt_c(dr, (175, 372), rot, F(ANTON, 40), (0, 0, 0))
            im.paste(card, (int(X), int(Y)))
        if a / 0.4 > 1.4:
            dr = ImageDraw.Draw(im); txt_c(dr, (W / 2, 500), "=", F(ANTON, 150), RED, stroke=6)

    def q_intro(self, s, t):
        R = self.R; lt = t - s["t0"]
        mont = R.get("intro_cenas", [6, 11, 2, 8, 13, 4])
        k = int(lt / 0.75) % len(mont); u = (lt % 0.75) / 0.75
        big, bg = cena(self.d, mont[k])
        v, _ = vista(big, 0.5, 0.5, 1.05 + 0.10 * u)
        im = v.resize((W, H)); im = Image.blend(im, Image.new("RGB", (W, H), (0, 0, 0)), 0.35)
        dr = ImageDraw.Draw(im)
        txts = [x["tela"] for x in R["intro"]]
        # qual linha está sendo falada
        FL = json.load(open(f"{self.d}/falas.json")); acc = 0; idx = 0
        for i in range(len(txts)):
            if lt >= acc: idx = i
            acc += FL[f"intro{i}"]["dur"] + 0.12
        tx = txts[idx]; pul = 1 + 0.06 * math.exp(-(lt % 0.75) * 6)
        txt_c(dr, (W / 2, H / 2 - 40), tx, F(ANTON, int(170 * pul)), (255, 255, 255), stroke=9)
        if idx >= 1: txt_c(dr, (W / 2, H / 2 + 120), R.get("intro_sub", "ONE OF THEM ALREADY LIED"), F(ANTON, 70), YEL, stroke=6)
        if lt < 0.1: im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.6)
        return im

    def q_nivel(self, s, t):
        lt = t - s["t0"]; big, bg = cena(self.d, s["caso"])
        im = bg.copy()
        ns = [c["n"] for c in self.R["casos"] if c["nivel"] == s["nivel"]]
        sub = "THE LAST CASE" if s["nivel"] == "FINAL" else (f"CASES {ns[0]} - {ns[-1]}" if len(ns) > 1 else f"CASE {ns[0]}")
        cartao_nivel(im, s["nivel"], lt / (s["t1"] - s["t0"]), sub)
        if self.R.get("ranks"):
            # placar: escada de patentes, com a faixa já alcançável marcada
            dr = ImageDraw.Draw(im); niv = ["EASY", "HARD", "GENIUS", "MASTER", "FINAL"]; k = niv.index(s["nivel"]) if s["nivel"] in niv else 0
            for i, (fx, nome) in enumerate(self.R["ranks"]):
                y = 330 + i * 92; on = i < k
                dr.rounded_rectangle([1420, y - 36, 1880, y + 36], 16, fill=(30, 30, 30) if not on else (40, 120, 60), outline=YEL if i == k else (255, 255, 255), width=4 if i == k else 2)
                txt_c(dr, (1440, y + 2), fx, F(ANTON, 40), (255, 255, 255), anchor="lm"); txt_c(dr, (1865, y + 2), nome, F(ANTON, 40), YEL if on else (255, 255, 255), anchor="rm")
            txt_c(dr, (1650, 260), "SCORE", F(ANTON, 54), (255, 255, 255), stroke=4)
        if lt < 0.1: im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.6)
        return im

    def q_fim(self, s, t):
        lt = t - s["t0"]; R = self.R
        big, bg = cena(self.d, R.get("fim_cena", self.total))
        v, _ = vista(big, 0.5 + 0.08 * math.sin(lt * 0.35), 0.5, 1.15 + 0.05 * math.sin(lt * 0.5))
        im = v.resize((W, H)).filter(ImageFilter.GaussianBlur(6)); im = Image.blend(im, Image.new("RGB", (W, H), (15, 10, 10)), 0.55)
        dr = ImageDraw.Draw(im)
        txt_c(dr, (W / 2, 190), R["fim"][0].get("tela", "HOW MANY DID YOU GET?"), F(ANTON, 110), (255, 255, 255), stroke=7)
        cores = [(220, 220, 220), (90, 180, 255), (190, 120, 255), (255, 140, 60), YEL]
        rk = R.get("ranks") or [["0 - 5", "ROOKIE"], ["6 - 10", "DETECTIVE"], ["11 - 14", "INSPECTOR"], [f"{self.total}/{self.total}", "LEGEND"]]
        ranks = [(a, b, cores[i] if i < len(rk) - 1 else YEL) for i, (a, b) in enumerate(rk)]
        for i, (a, b, c) in enumerate(ranks):
            k = eout((lt - 1.0 - i * 1.6) / 0.35)
            if k <= 0: continue
            y = 330 + i * (435 / max(1, len(ranks) - 1)); x = W / 2 + (1 - k) * 300
            hi = int((lt * 1.2) % len(ranks)) == i and lt > 7
            fs = int(86 * (1.12 if hi else 1.0))
            txt_c(dr, (x - 60, y), a, F(ANTON, fs), c, stroke=5, anchor="rm"); txt_c(dr, (x + 0, y), b, F(ANTON, fs), c, stroke=5, anchor="lm")
        # y > 830 fica livre para a tela final do YouTube (vídeo + inscrição)
        return im

def render_quadros(d, i0, i1, out):
    m = Motor(d)
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(i0, i1):
        p.stdin.write(m.quadro(f / FPS).tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    cmd, d = sys.argv[1], sys.argv[2]
    if os.path.exists(f"{d}/batidas.json"): sys.exit(subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "batida.py")] + sys.argv[1:]).returncode)   # formatos novos em tela cheia
    if cmd == "plano": plano(d)
    elif cmd == "quadros": render_quadros(d, int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
    elif cmd == "final":
        P = json.load(open(f"{d}/plano.json")); dur = P["dur"]
        if len(sys.argv) > 4: dur = min(dur, float(sys.argv[4]))
        nq = int(dur * FPS); render_quadros(d, 0, nq, f"{d}/_v.mp4")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{d}/_v.mp4", "-i", f"{d}/mix.wav", "-t", str(dur), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sys.argv[3]], check=True)
        print("ok", sys.argv[3])
