"""Mixagem do Liar Lineup com som REAL (Mixkit, licença livre para YouTube). Os arquivos NÃO vão para o repositório (público):
ficam em $LL_SONS (padrão /home/claude/sons) como sfx_<id>.wav|mp3 e mus_<id>.mp3. Só a mixagem pronta (mix.m4a) sobe.
Faixas limpas no Content ID (testado em 17/12): 2 Comical, 615 Tapis, 188 Echoes. NÃO usar 595 Secret Garden (reivindicada por "You Called Me", Pepi/RouteNote). Sem teste: 9, 613, 644."""
import os, glob, subprocess, numpy as np, soundfile as sf
SR = 48000; DIR = os.environ.get("LL_SONS", "/home/claude/sons"); _c = {}
def _apara(m, quedas=14):
    """tira começo e fim mudos da faixa (blocos de 1 s mais de 14 dB abaixo da média), senão o loop fica em silêncio"""
    n = len(m) // SR; e = 20 * np.log10(np.sqrt((m[:n * SR].reshape(n, -1) ** 2).mean(1)) + 1e-9); ok = np.where(e > 20 * np.log10(np.sqrt((m ** 2).mean()) + 1e-9) - quedas)[0]
    return m[ok[0] * SR: (ok[-1] + 1) * SR]
def carrega(nome):
    if nome not in _c:
        p = glob.glob(f"{DIR}/{nome}.*")[0]
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        _c[nome] = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    return _c[nome]
def sfx(i, db, dur=None, fade=0.12):
    a = carrega(f"sfx_{i}").copy(); a /= np.abs(a).max() + 1e-9
    ini = int(np.argmax(np.abs(a).max(1) > 0.02)); a = a[ini:]
    if dur: a = a[: int(dur * SR)]
    n = min(len(a), int(fade * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]
    return a * 10 ** (db / 20)
def put(buf, t, a, pelo_pico=False):
    i = int(t * SR) - (int(np.argmax(np.abs(a).max(1))) if pelo_pico else 0)
    if i < 0: a = a[-i:]; i = 0
    j = min(len(buf), i + len(a))
    if j > i: buf[i:j] += a[: j - i]
NOTAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
def _croma(x, n=8192):
    f = np.fft.rfftfreq(n, 1 / SR); ok = (f > 60) & (f < 2500); pc = np.round(12 * np.log2(f[ok] / 261.63)).astype(int) % 12; acc = np.zeros(12); w = np.hanning(n)
    for i in range(0, max(1, len(x) - n), n):
        seg = x[i:i + n]
        if len(seg) == n: acc += np.bincount(pc, np.abs(np.fft.rfft(seg * w))[ok], 12)
    return acc
def _tom(m):
    """tônica estimada da faixa (0 = dó), por croma contra os perfis maior e menor"""
    acc = _croma(m.mean(1)[: SR * 90]); maj = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); mn = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    return max((np.corrcoef(np.roll(p, t), acc)[0, 1], t) for p in (maj, mn) for t in range(12))[1]
def _nota(x): return int(np.argmax(_croma(np.pad(x, (0, 8192)))))
def mixar(d, R, tl, voz, dur, wav_load):
    N = int((dur + 0.5) * SR); V = np.zeros(N, np.float32); X = np.zeros((N, 2), np.float32); M = np.zeros((N, 2), np.float32)
    for t, k in voz:
        a = wav_load(f"{d}/voz/{k}.wav"); i = int(t * SR); j = min(N, i + len(a)); V[i:j] += a[: j - i] * 0.95
    vr = float(np.sqrt(np.mean(V[np.abs(V) > 0.02] ** 2)))
    # trilha por nível, com cruzamento de 1,2 s; cada faixa nivelada pela própria RMS
    mus = R.get("trilha", {"EASY": 2, "HARD": 615, "GENIUS": 188, "FINAL": 615}); bl = []
    for s in tl:
        nv = s.get("nivel") or ({c["n"]: c["nivel"] for c in R["casos"]}.get(s.get("n")) if s["tipo"] == "caso" else ("EASY" if s["tipo"] == "intro" else "FIM"))
        if nv == "FIM": nv = "EASY"
        if bl and bl[-1][0] == nv: bl[-1][2] = s["t1"]
        else: bl.append([nv, s["t0"], s["t1"]])
    for nv, a, b in bl:
        m = carrega(f"mus_{mus[nv]}"); m = _apara(m); m = m / (np.sqrt(np.mean(m ** 2)) + 1e-9)
        x = 1.2; ini = max(0, a - x / 2); n = int((b - ini + x / 2) * SR); cf = int(2.0 * SR)
        faixa = m[: max(1, len(m) - int(3 * SR))].copy()   # tira a cauda; emenda com cruzamento de 2 s
        out = faixa.copy()
        while len(out) < n:
            r = np.linspace(0, 1, cf)[:, None]; mid = out[-cf:] * np.sqrt(1 - r) + faixa[:cf] * np.sqrt(r); out = np.concatenate([out[:-cf], mid, faixa[cf:]])
        out = out[:n]; f = int(x * SR); out[:f] *= np.linspace(0, 1, f)[:, None]; out[-f:] *= np.linspace(1, 0, f)[:, None]
        put(M, ini, out.astype(np.float32))
    M *= vr * 10 ** (-12 / 20)   # 28/12: Tavin pediu a música mais baixa (era -9 dB)
    tique, tiqf, ding = sfx(1061, -18), sfx(1061, -13), sfx(2870, -10, 1.7)
    carimbo = sfx(1143, -8, 0.9, 0.5) if glob.glob(f"{DIR}/sfx_1143.*") else sfx(2364, -14, 0.5, 0.2)   # sem o 1143 (403 no Mixkit em 28/12): estalo curto
    risco = sfx(2364, -21, 0.25, 0.1)
    sobe, baque = sfx(790, -15), sfx(2908, -15, 1.3, 0.9)   # tensão que cresce até a resposta + baque grave por baixo do sino
    w = [sfx(1490, -17, 1.2)] * 3   # uma entrada só, baixa (antes 3 sons alternados)
    riser, hit, pop = sfx(790, -17), sfx(2908, -14, 2.2, 1.0), sfx(2364, -12)
    # sino da resposta afinado na tônica (ou na quinta) da trilha que está tocando
    nvc = {c["n"]: c["nivel"] for c in R["casos"]}; pd = _nota(ding.mean(1)); dings = {}
    for nv in set(nvc.values()):
        ton = _tom(_apara(carrega(f"mus_{mus[nv]}"))); st = min(((a - pd + 6) % 12 - 6 for a in (ton, ton + 7)), key=abs)
        n2 = int(len(ding) / 2 ** (st / 12)); dings[nv] = np.stack([np.interp(np.linspace(0, len(ding) - 1, n2), np.arange(len(ding)), ding[:, ch]) for ch in (0, 1)], 1).astype(np.float32)
        print(f"sino {nv}: tônica {NOTAS[ton]}, sino {NOTAS[pd]}, ajuste {st:+d} semitons")
    for q, s in enumerate(tl):
        if s["tipo"] == "caso":
            put(X, s["t0"] + 0.05, w[q % 3], True)
            nseg = int(round(s["tt"] - s["tq"]))
            for k in range(nseg): put(X, s["tq"] + k, tiqf if nseg - k <= 3 else tique)
            put(X, s["tt"], dings[nvc[s["n"]]]); put(X, s["tt"] + 0.68, carimbo, True)
            for f in s.get("rx", []): put(X, f, risco, True)   # traço curto em cada errado riscado
        elif s["tipo"] == "nivel": put(X, s["t0"] + 0.12, hit, True)
        elif s["tipo"] == "intro": put(X, 0.05, w[1])
        elif s["tipo"] == "fim":
            put(X, s["t0"] + 0.05, w[1], True)
            for i in range(4): put(X, s["t0"] + 1.0 + i * 1.6, pop)
        if s["tipo"] == "nivel" and s["nivel"] in ("GENIUS", "FINAL"): put(X, s["t0"], riser, True)
    k = int(0.04 * SR); env = np.convolve(np.abs(V), np.ones(k, np.float32) / k, "same") if N < 1 else np.maximum.reduceat(np.abs(V), np.arange(0, N, 480))
    g = 1 - np.clip(env / 0.05, 0, 1) * 0.60; out = np.empty_like(g); acc = 1.0   # -8 dB sob a voz; volta em ~250 ms
    for i, v in enumerate(g): acc = v if v < acc else acc + (v - acc) * 0.04; out[i] = acc
    gg = np.interp(np.arange(N), np.arange(len(out)) * 480, out).astype(np.float32)
    Y = V[:, None] + M * gg[:, None] + X; Y = np.tanh(Y * 1.05) / 1.05
    sf.write(f"{d}/mix_raw.wav", Y, SR)
    e = subprocess.run(["ffmpeg", "-nostats", "-i", f"{d}/mix_raw.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = [float(l.split()[1]) for l in e[e.rfind("Summary"):].splitlines() if l.strip().startswith("I:")][0]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/mix_raw.wav", "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.84:level=false", "-ar", "48000", f"{d}/mix.wav"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/mix.wav", "-af", "lowpass=f=16000,alimiter=limit=0.7:level=false", "-c:a", "aac", "-b:a", "256k", f"{d}/mix.m4a"], check=True)
