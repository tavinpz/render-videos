#!/usr/bin/env python3
"""Short vertical do Liar Lineup a partir das cenas de um longo: 2 enigmas resolvidos + 1 em aberto (a resposta está no longo).
Uso: python3 curto.py <dir do longo> <curto.json> <saida.mp4>      (som: $LL_SONS, voz Kokoro local)
curto.json: {"id","casos":[a,b,c],"perguntas":["...","...","..."],"respostas":["...","..."],"fim":"...","trilha":615}
Fases por enigma: pergunta (tela cheia, câmera passa pelos 4 rostos) -> contagem 5 s (cena + close alternando) -> resposta (zoom, círculo, carimbo).
Texto sempre na área segura (x 110-910, y 290-1250). O último quadro emenda no primeiro."""
import sys, json, math, os, subprocess, numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ll, som
from ll import F, ANTON, POP, YEL, RED, GREEN, eout, ease
W, H, FPS, SR = 1080, 1920, 30, 48000
d, cfgp, saida = sys.argv[1:4]
R = json.load(open(f"{d}/roteiro.json")); C = {c["n"]: c for c in R["casos"]}; cfg = json.load(open(cfgp))
for _k, _v in cfg.get("ajuste", {}).items(): C[int(_k)].update(_v)
TIM = cfg.get("timer", 5); tmpd = os.path.splitext(saida)[0] + "_tmp"; os.makedirs(tmpd, exist_ok=True)
# ---------- voz
vt = f"{tmpd}/voz.json"; velho = json.load(open(vt)) if os.path.exists(vt) else {}
fal = {f"q{i}": t for i, t in enumerate(cfg["perguntas"])} | {f"r{i}": t for i, t in enumerate(cfg["respostas"])} | {"fim": cfg["fim"]}
K = None; V = {}
for k, t in fal.items():
    p = f"{tmpd}/{k}.wav"
    if velho.get(k) != t or not os.path.exists(p):
        if K is None:
            from kokoro_onnx import Kokoro
            K = Kokoro("/home/claude/kok/kokoro-v1.0.onnx", "/home/claude/kok/voices-v1.0.bin")
        a, sr = K.create(t, voice="am_michael", speed=1.06, lang="en-us"); ix = np.where(np.abs(a) > 0.012)[0]; a = a[max(0, ix[0] - 200): ix[-1] + 900]; sf.write(p, a, sr)
    V[k] = ll.wav_load(p)
json.dump(fal, open(vt, "w"))
dv = {k: len(a) / SR for k, a in V.items()}
# ---------- linha do tempo
tl = []; voz = []; t = 0.0
for i, n in enumerate(cfg["casos"]):
    q = max(1.3, dv[f"q{i}"] + 0.12); voz.append((t + (0.03 if i == 0 else 0.10), f"q{i}")); q += 0 if i == 0 else 0.08
    tl.append(("q", n, i, t, t + q)); t += q; tl.append(("t", n, i, t, t + TIM)); t += TIM
    if i < len(cfg["casos"]) - 1:
        r = dv[f"r{i}"] + 0.45; voz.append((t + 0.22, f"r{i}")); tl.append(("r", n, i, t, t + r)); t += r
    else:
        r = dv["fim"] + 0.55; voz.append((t + 0.12, "fim")); tl.append(("f", n, i, t, t + r)); t += r
DUR = round(t * FPS) / FPS; NF = int(round(DUR * FPS)); print("duração", round(DUR, 2), {k: round(x, 2) for k, x in dv.items()})
# ---------- som
N = NF * SR // FPS; VB = np.zeros(N, np.float32); X = np.zeros((N, 2), np.float32); M = np.zeros((N, 2), np.float32)
for tt, k in voz: i = int(tt * SR); a = V[k][: N - i]; VB[i:i + len(a)] += a
vr = float(np.sqrt(np.mean(VB[np.abs(VB) > 0.02] ** 2)))
m = som.carrega(f"mus_{cfg.get('trilha', 615)}"); m = m[int(np.argmax(np.abs(m).max(1) > 0.03)) + int(cfg.get("trilha_ini", 0) * SR):][:N]; m = m / np.sqrt(np.mean(m ** 2))
_e = np.sqrt(np.convolve((m ** 2).mean(1), np.ones(14400) / 14400, "same") + 1e-6); m = m * np.clip(1 / _e, .6, 6)[:, None].astype(np.float32); M[:len(m)] = m * vr * 10 ** (cfg.get("mus_db", -5.5) / 20)
tq, tf = som.sfx(1061, -11), som.sfx(1061, -5); ding = som.sfx(2870, -8, 1.5); car = som.sfx(1143, -8, .9, .5); wh = [som.sfx(1490, -11, 1.2), som.sfx(1492, -11, 1.1)]; pop = som.sfx(2364, -8)
for f, n, i, a, b in tl:
    if f == "q" and i: som.put(X, a + .05, wh[i % 2], True)
    if f == "t":
        for k in range(TIM): som.put(X, a + k, tf if TIM - k <= 3 else tq)
    if f == "r": som.put(X, a, ding); som.put(X, a + .55, car, True)
    if f == "f": som.put(X, a, wh[1], True); som.put(X, a + .5, pop)
env = np.maximum.reduceat(np.abs(VB), np.arange(0, N, 480)); g = 1 - np.clip(env / .05, 0, 1) * .55; acc = 1.; o = np.empty_like(g)
for i, x in enumerate(g): acc = min(x, acc + .045); o[i] = acc
gm = np.interp(np.arange(N), np.arange(len(o)) * 480, o)[:, None].astype(np.float32)
mix = VB[:, None] * .95 + M * gm + X * .8; mix = np.tanh(mix * 1.1) / 1.1; sf.write(f"{tmpd}/raw.wav", mix, SR)
def lufs(p):
    e = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [float(l.split()[1]) for l in e[e.rfind("Summary"):].splitlines() if l.strip().startswith("I:")][0]
cmp = "acompressor=threshold=-20dB:ratio=3:attack=8:release=160,lowpass=f=16000"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmpd}/raw.wav", "-af", cmp, f"{tmpd}/c.wav"], check=True)
g1 = -13.6 - lufs(f"{tmpd}/c.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmpd}/c.wav", "-af", f"volume={g1:.2f}dB,alimiter=limit=0.74:level=disabled", f"{tmpd}/mix.wav"], check=True)
# ---------- imagem
cen = {}
def cena(n):
    if n not in cen:
        im = cv2.imread(f"{d}/cenas/{n:02d}.jpg"); h, w = im.shape[:2]; nh = w / (ll.PW / ll.PH)
        cen[n] = (cv2.resize(im, (w * 2, h * 2), interpolation=cv2.INTER_LANCZOS4), w, h, (h - nh) / 2, nh)
    return cen[n]
def ponto(n, p): _, w, h, y0, nh = cena(n); return p[0] * w, y0 + p[1] * nh
def janela(n, cx, cy, larg, ow, oh, sobe=0.0, desce=0.0):
    """recorte centrado (px da fonte) com largura 'larg' -> ow x oh; devolve imagem e função fonte->tela"""
    big, w, h, *_ = cena(n); alt = larg * oh / ow
    if alt > h: alt = h; larg = h * ow / oh
    x0 = min(max(cx - larg / 2, 0), w - larg); y0 = min(max(cy - alt / 2, -sobe * h), h - alt + desce * h); s = ow / larg
    A = np.float32([[s / 2, 0, -x0 * s], [0, s / 2, -y0 * s]])
    fr = cv2.warpAffine(big, A, (ow, oh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # o que passa da cena (teto/chão) vira espelho desfocado e some em degradê
    for lado, n_ in ((0, int(-y0 * s)), (1, int(oh - (h - y0) * s))):
        if n_ > 2:
            n_ = min(n_, oh); z_ = fr[:n_] if lado == 0 else fr[oh - n_:]; b_ = cv2.resize(cv2.GaussianBlur(cv2.resize(z_, (54, max(2, n_ // 20)), interpolation=cv2.INTER_AREA), (0, 0), 6), (ow, n_), interpolation=cv2.INTER_CUBIC)
            m_ = np.clip(np.arange(n_) / min(90, n_), 0, 1).astype(np.float32); m_ = (m_[::-1] if lado == 0 else m_)[:, None, None]; z_[:] = (z_ * (1 - m_) + b_ * m_).astype(np.uint8)
    return fr, (lambda x, y: ((x - x0) * s, (y - y0) * s)), s
_sp = {}
def sprite(k, fn):
    if k not in _sp:
        im = fn(); a = np.asarray(im).astype(np.uint8); _sp[k] = (a[..., 2::-1].copy(), a[..., 3].copy())
    return _sp[k]
def cola(fr, sp, x, y, esc=1.0, alfa=1.0):
    rgb, a = sp
    if abs(esc - 1) > .004: rgb = cv2.resize(rgb, None, fx=esc, fy=esc, interpolation=cv2.INTER_LINEAR); a = cv2.resize(a, (rgb.shape[1], rgb.shape[0]))
    h, w = a.shape; x = int(round(x - w / 2)); y = int(round(y - h / 2)); x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    r = fr[y0:y1, x0:x1]; al = (a[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32) * (alfa / 255))[..., None]
    r[:] = (r * (1 - al) + rgb[y0 - y:y1 - y, x0 - x:x1 - x] * al).astype(np.uint8)
def txt(s, fnt, cor, st=7, pad=20):
    D = ImageDraw.Draw(Image.new("L", (1, 1))); b = D.textbbox((0, 0), s, font=fnt, stroke_width=st); im = Image.new("RGBA", (b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((pad - b[0], pad - b[1]), s, font=fnt, fill=cor + (255,), stroke_width=st, stroke_fill=(0, 0, 0, 255)); return im
def cabe(s, path, tam, larg, st=0):
    D = ImageDraw.Draw(Image.new("L", (1, 1)))
    while D.textlength(s, font=F(path, tam)) + 2 * st > larg: tam -= 2
    return F(path, tam)
def faixa(l1, l2, cor):   # bloco do título, 800 px de largura útil, y 290-520
    im = Image.new("RGBA", (860, 250), (0, 0, 0, 0)); D = ImageDraw.Draw(im); D.rounded_rectangle([14, 14, 846, 236], 26, fill=cor + (255,), outline=(255, 255, 255, 255), width=7)
    f1 = cabe(l1, ANTON, 78, 760, 4); f2 = cabe(l2, ANTON, 112, 770, 5)
    D.text((430, 68), l1, font=f1, fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0, 255), anchor="mm"); D.text((430, 165), l2, font=f2, fill=YEL + (255,), stroke_width=6, stroke_fill=(0, 0, 0, 255), anchor="mm"); return im
def bola(l, on):
    im = Image.new("RGBA", (110, 110), (0, 0, 0, 0)); D = ImageDraw.Draw(im); D.ellipse([8, 8, 102, 102], fill=(YEL if on else (255, 255, 255)) + (255,), outline=(0, 0, 0, 255), width=7); D.text((55, 57), l, font=F(ANTON, 60), fill=(0, 0, 0, 255), anchor="mm"); return im
def carimbo(s):
    f = cabe(s, ANTON, 100, 620); D = ImageDraw.Draw(Image.new("L", (1, 1))); tw = int(D.textlength(s, font=f)); im = Image.new("RGBA", (tw + 90, 170), (0, 0, 0, 0)); D = ImageDraw.Draw(im)
    D.rounded_rectangle([8, 8, tw + 82, 162], 18, fill=(255, 255, 255, 235), outline=(210, 20, 30, 255), width=13); D.text((im.width / 2, 88), s, font=f, fill=(210, 20, 30, 255), anchor="mm"); return im.rotate(6, resample=Image.BICUBIC, expand=True)
def legenda(s):
    f = F(POP, 46); D = ImageDraw.Draw(Image.new("L", (1, 1))); ln = [""]
    for p in s.split():
        if D.textlength(ln[-1] + " " + p, font=f) > 700: ln.append(p)
        else: ln[-1] = (ln[-1] + " " + p).strip()
    hh = 44 + 60 * len(ln); im = Image.new("RGBA", (800, hh), (0, 0, 0, 0)); D = ImageDraw.Draw(im); D.rounded_rectangle([4, 4, 796, hh - 4], 24, fill=(255, 255, 255, 255), outline=(0, 0, 0, 255), width=6)
    for i, l in enumerate(ln): D.text((400, 22 + 30 + 60 * i), l, font=f, fill=(20, 20, 20, 255), anchor="mm")
    return im
def relogio(num, frac, ult):
    im = Image.new("RGBA", (200, 200), (0, 0, 0, 0)); D = ImageDraw.Draw(im); D.ellipse([10, 10, 190, 190], fill=((205, 20, 20) if ult else (20, 20, 20)) + (255,), outline=(255, 255, 255, 255), width=8)
    D.arc([24, 24, 176, 176], -90, -90 + 360 * frac, fill=YEL + (255,), width=14); D.text((100, 103), str(num), font=F(ANTON, 100), fill=(255, 255, 255, 255), anchor="mm"); return im
def rosto(n, k): c = C[n]; x, y = ponto(n, c["pos"][k]); return x, y + c.get("rosto_dy", .145) * cena(n)[4]
def curva(a, b, u): return a + (b - a) * ease(u)
def quadro(t):
    for f, n, i, a, b in tl:
        if a <= t < b: break
    else: f, n, i, a, b = tl[-1]
    c = C[n]; _, w, h, y0, nh = cena(n); lt = t - a; u = lt / (b - a); cab = faixa(c["q"], c["kw"], RED) if ("cab", n) not in _sp else None
    sc = sprite(("cab", n), lambda: cab)
    if f in "qf":   # tela cheia passando pelos rostos
        if f == "q": ks = u * 3.0
        else: ks = 3.0 - u * 3.0
        k0 = min(2, int(ks)); fr_ = ease(ks - k0); p, q = rosto(n, k0), rosto(n, k0 + 1); x = p[0] + (q[0] - p[0]) * fr_; y = p[1] + (q[1] - p[1]) * fr_
        larg = cfg.get("larg_q", .175) * w * (1 + .10 * math.sin(math.pi * u)); fr, pos, s = janela(n, x, y + (960 - (850 if f == "q" else 1450)) * larg / W, larg, W, H, .22)
        fr = fr.copy()
    if f == "q":
        esc = 1 + .05 * math.exp(-lt * 7) if i == 0 else .6 + .4 * eout(lt / .2); cola(fr, sc, 540, 420, esc)
        for k in range(4):
            X_, Y_ = pos(*rosto(n, k))
            if -300 < X_ < W: cola(fr, sprite(("b", k, 0), lambda: bola("ABCD"[k], 0)), X_ + 270, Y_ - 170, 1.6)
        if i and lt < .14: cv2.addWeighted(fr, 1 - .6 * (1 - lt / .14), np.full_like(fr, 255), .6 * (1 - lt / .14), 0, fr)
    elif f == "t":
        cad = TIM / 8; v = int(lt / cad); k = [0, 1, 2, 3, 0, 1, 2, 3][min(7, v)]; lu = (lt - v * cad) / cad
        fr = np.zeros((H, W, 3), np.uint8); big = cena(n)[0]
        fx, fy = rosto(n, k); z = .26 * w * (1.06 - .12 * lu); cl, pc, _ = janela(n, fx, fy + z * .10, z, W, H - 1180); fr[1180:] = cl
        al = W * .5625; y1 = 572; pul = 1 + .05 * math.exp(-(lt % 1.0) * 5); es, po, _ = janela(n, w * (.5 + .015 * math.sin(lt * 1.7)), h / 2, w * .985 / pul, W, 608); fr[y1:y1 + 608] = es
        bl = cv2.GaussianBlur(cv2.resize(es[:120], (W // 8, 72)), (0, 0), 5); fr[:y1] = (cv2.resize(bl, (W, y1)) * .45).astype(np.uint8)
        # holofote no suspeito que está no close
        xk = po(*ponto(n, c["pos"][k]))[0]; mw = int(W * .115); sh = (es * .62).astype(np.uint8); x0_, x1_ = int(max(0, xk - mw)), int(min(W, xk + mw)); sh[:, x0_:x1_] = es[:, x0_:x1_]; fr[y1:y1 + 608] = sh
        cv2.rectangle(fr, (x0_, y1 + 4), (x1_, y1 + 603), (40, 214, 255), 7)
        cv2.rectangle(fr, (0, y1 - 5), (W, y1), (255, 255, 255), -1); cv2.rectangle(fr, (0, 1176), (W, 1184), (255, 255, 255), -1)
        for j in range(4):
            X_, Y_ = po(*ponto(n, c["pos"][j])); cola(fr, sprite(("b", j, int(j == k)), lambda: bola("ABCD"[j], j == k)), X_, y1 + max(Y_, 44), (.92 if j == k else .72))
        cola(fr, sprite(("b", k, 1), lambda: bola("ABCD"[k], 1)), 170, 1262, 1.25 + .35 * (1 - eout(lu * 3)))
        cola(fr, sc, 540, 420)
        rest = TIM - lt; num = max(1, math.ceil(rest)); fq = round(rest / TIM * 60); cola(fr, sprite(("r", num, fq), lambda: relogio(num, fq / 60, num <= 3)), 880, 1180, 1 + .18 * math.exp(-(lt % 1) * 7))
        if num <= 3:
            al_ = .5 + .5 * math.sin(lt * 4 * math.pi); ov = fr.copy(); cv2.rectangle(ov, (0, 0), (W - 1, H - 1), (0, 0, 255), 34); cv2.addWeighted(ov, .7 * al_, fr, 1 - .7 * al_, 0, fr)
    elif f == "r":
        ri = "ABCD".index(c["resp"]); zx, zy = ponto(n, c.get("zoom", [c["pos"][ri][0], .5])); fx, fy = ponto(n, c.get("foco", c.get("zoom", [c["pos"][ri][0], .5]))); rx, ry = rosto(n, ri)
        # abre no rosto do culpado e desce até a pista
        rad = c.get("raio", 170) / 1.9 / ll.PW * w; kz = eout((lt - .35) / .5) if lt > .35 else 0; alvo = max(rad * cfg.get("folga", 5.6), .15 * w); L0 = .24 * w
        larg = (L0 + (alvo - L0) * kz) * (1 - .10 * u); cx = rx + (fx - rx) * kz; cy = ry + (fy - ry) * kz; cx += larg * .02 * math.sin(lt * 2); 
        fr, pos, s = janela(n, cx, cy + (960 - 775) * larg / W, larg, W, H, .22, .40); fr = fr.copy(); Xf, Yf = pos(fx, fy); rr = rad * s * (1 + .04 * math.sin(lt * 6)); pr = min(1, max(0, (lt - .40) / .3))
        if pr > 0:
            for ew, co in ((26, (0, 0, 0)), (16, (30, 25, 230))): cv2.ellipse(fr, (int(Xf), int(Yf)), (int(rr), int(rr)), 0, -200, -200 + 360 * eout(pr), co, ew, cv2.LINE_AA)
        cola(fr, sprite(("ans", n), lambda: faixa("ANSWER", c["resp"] + (" & " + c["resp2"] if c.get("resp2") else ""), GREEN)), 540, 420, .7 + .3 * eout(lt / .16))
        ps = (lt - .5) / .25
        if ps > 0: cola(fr, sprite(("car", n), lambda: carimbo(c["carimbo"])), 600, 1030, 1 + .9 * (1 - eout(min(1, ps))), min(1, ps * 2))
        if lt > .8: cola(fr, sprite(("leg", n), lambda: legenda(c["pista"])), 510, 1178 + 60 * (1 - eout((lt - .8) / .2)), 1, min(1, (lt - .8) / .12))
        if lt < .12: cv2.addWeighted(fr, .5 + .5 * lt / .12, np.full_like(fr, 255), .5 * (1 - lt / .12), 0, fr)
    else:
        esc = 1 + .05 * math.exp(-(lt % .7) * 6); cola(fr, sc, 540, 420)
        for k in range(4):
            if lt > k * .13: cola(fr, sprite(("b", k, 1), lambda: bola("ABCD"[k], 1)), 225 + 190 * k, 760, 1.35 * (.5 + .5 * eout((lt - k * .13) / .15)) * (esc if int(lt / .7) % 4 == k else 1))
        if lt > .5: cola(fr, sprite("com", lambda: txt("COMMENT YOUR ANSWER", cabe("COMMENT YOUR ANSWER", ANTON, 92, 770, 7), (255, 255, 255), 8)), 510, 930, .7 + .3 * eout((lt - .5) / .2))
        if lt > cfg.get("t_full", 1.9): cola(fr, sprite("full", lambda: legenda(cfg["tela_fim"])), 510, 1130, .7 + .3 * eout((lt - cfg.get("t_full", 1.9)) / .2))
        rz = DUR - t   # emenda no 1º quadro
        if rz < .12: cv2.addWeighted(Q0, 1 - rz / .12, fr, rz / .12, 0, fr)
    return fr
Q0 = None
if __name__ == "__main__":
    Q0 = quadro(0.0).copy()
    if len(sys.argv) > 4:   # só fotos: lista de tempos
        for x in sys.argv[4].split(","): cv2.imwrite(f"{tmpd}/f_{float(x):05.2f}.jpg", quadro(float(x)))
        sys.exit()
    P = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{tmpd}/mix.wav", "-c:v", "libx264", "-preset", "faster", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", f"{DUR}", "-movflags", "+faststart", saida], stdin=subprocess.PIPE)
    for k in range(NF): P.stdin.write(quadro(k / FPS + 1e-6).tobytes())
    P.stdin.close(); P.wait()
    ws = []
    for tt, k in voz:
        p = fal[k].split(); z = dv[k] / len(p); ws += [{"word": x, "start": tt + j * z, "end": tt + (j + 1) * z} for j, x in enumerate(p)]
    json.dump(ws, open(f"{tmpd}/words.json", "w")); print("ok", saida)
