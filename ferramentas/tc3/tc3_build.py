#!/usr/bin/env python3
"""tc3_build.py — Two Childhoods v3 ("every type of X"): roteiro em beats -> voz Kokoro (af_heart) -> tempos.json + mix.

Uso: python3 tc3_build.py ep_strict  [--ate 45]   (--ate N = só os primeiros N segundos, para o teste curto)
O módulo do episódio (ep_*.py) define BEATS (lista de dicts) e META (id, pasta, titulo, tipos do lineup).
Saída em /home/claude/tc/build/<id>/: tempos.json, voz.wav, mix.m4a, words.json, roteiro.txt, legenda.en.srt
"""
import importlib, json, math, os, re, sys, hashlib, subprocess
import numpy as np, soundfile as sf

SR = 24000
VOZ, VEL = 'af_heart', 0.82
KOK = None
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import som_real

def kokoro():
    global KOK
    if KOK is None:
        from kokoro_onnx import Kokoro
        KOK = Kokoro('/home/claude/kok/kokoro-v1.0.onnx', '/home/claude/kok/voices-v1.0.bin')
    return KOK

def falar(txt, cache='/home/claude/tc/cache'):
    os.makedirs(cache, exist_ok=True)
    h = hashlib.md5(f'{VOZ}|{VEL}|{txt}'.encode()).hexdigest()[:16]; p = f'{cache}/{h}.wav'
    if not os.path.exists(p):
        a, sr = kokoro().create(txt, voice=VOZ, speed=VEL, lang='en-us')
        sf.write(p, a, sr)
    a, _ = sf.read(p, dtype='float32')
    return a

def aparar(a, lim=0.012, maxpausa=0.24):
    """corta silêncio das pontas e encurta pausas internas maiores que maxpausa"""
    on = np.abs(a) > lim
    if not on.any(): return a
    i = max(0, int(np.argmax(on)) - int(0.015 * SR)); j = len(a) - int(np.argmax(on[::-1])) + int(0.03 * SR)
    a = a[i:j]
    win = int(0.02 * SR); n = len(a) // win
    if n < 3: return a
    rms = np.sqrt((a[:n * win].reshape(n, win) ** 2).mean(1)); sil = rms < 0.006
    out, k = [], 0
    while k < n:
        if sil[k]:
            m = k
            while m < n and sil[m]: m += 1
            dur = (m - k) * win
            keep = min(dur, int(maxpausa * SR))
            seg = a[k * win:m * win]
            out.append(np.concatenate([seg[:keep // 2], seg[len(seg) - (keep - keep // 2):]]) if keep < dur else seg)
            k = m
        else:
            out.append(a[k * win:(k + 1) * win]); k += 1
    out.append(a[n * win:])
    return np.concatenate(out)

def palavras_beat(txt, t0, d):
    ws = txt.split(); L = sum(len(re.sub(r"[^\w']", '', w)) + 1.6 for w in ws); u = t0; out = []
    for w in ws:
        dw = d * (len(re.sub(r"[^\w']", '', w)) + 1.6) / L; out.append(dict(word=w, start=round(u, 3), end=round(u + dw, 3))); u += dw
    return out

def shots_para(t, d, v, prev_s, k_beat):
    """corte seco a cada <= 3,1 s; alterna aberto / close em quem fala / close no outro / médio"""
    n = max(1, math.ceil(d / 3.1))
    atores = list(range(len(v.get('a', []))))
    if v.get('lin'): ordem = ['w']
    elif v.get('cam'): ordem = v['cam']
    else:
        fala = v['b']['i'] if v.get('b') else None
        outros = [i for i in atores if i != fala]
        ordem = ([fala] if fala is not None else []) + outros[:1] + ['w'] + outros[1:2] + ['v']
        if v.get('s') != prev_s: ordem = ['w'] + [x for x in ordem if x != 'w']
        if not atores: ordem = ['w', 'v']
        if k_beat % 2 and len(ordem) > 1 and v.get('s') == prev_s: ordem = ordem[1:] + ordem[:1]
    return [dict(t=round(t + i * d / n, 3), alvo=ordem[i % len(ordem)]) for i in range(n)]

# ---------------- áudio: trilha e efeitos sintetizados ----------------
def nota(f, dur, amp=0.2, dec=2.5):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * dec) * np.minimum(1, t / 0.01)
    w = sum(np.sin(2 * np.pi * f * k * t) / (k ** 1.6) for k in (1, 2, 3, 4))
    return (amp * env * w).astype(np.float32)

def trilha(total):
    """piano suave + pad, 76 bpm, progressão I–vi–IV–V em Dó / variações; volume fixo (ducking depois)"""
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [48, 55, 60, 64], [45, 52, 57, 64], [41, 48, 53, 60], [43, 50, 55, 62]]
    mel = [72, 71, 69, 67, 69, 72, 74, 72, 69, 67, 65, 67, 64, 65, 67, 71]
    beat = 60 / 76; out = np.zeros(int((total + 4) * SR), np.float32); t = 0.0; c = 0
    while t < total + 2:
        ac = prog[c % len(prog)]
        for k, m in enumerate(ac):
            s = int((t + k * 0.012) * SR); x = nota(hz(m), 4 * beat + 1, 0.05 if k else 0.07, 1.1)
            out[s:s + len(x)] += x[:len(out) - s]
        for q in range(4):
            if (c * 4 + q) % 2 == 0:
                m = mel[(c * 2 + q // 2) % len(mel)]; s = int((t + q * beat) * SR); x = nota(hz(m), 1.6, 0.035, 2.2)
                out[s:s + len(x)] += x[:len(out) - s]
        tt = np.arange(int(4 * beat * SR)) / SR; s = int(t * SR)
        pad = sum(np.sin(2 * np.pi * hz(m + 12) * tt + k) for k, m in enumerate(ac[1:])) * 0.07 * np.minimum(1, tt / 0.8) * np.minimum(1, (4 * beat - tt) / 0.8)
        out[s:s + len(pad)] += pad[:len(out) - s].astype(np.float32)
        t += 4 * beat; c += 1
    return out[:int(total * SR)]

def sfx(tipo):
    t = np.arange(int(0.5 * SR)) / SR
    if tipo == 'pop': x = np.sin(2 * np.pi * (520 + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 28) * 0.22
    elif tipo == 'whoosh':
        r = np.random.default_rng(3).standard_normal(len(t)); env = np.sin(np.pi * np.minimum(1, t / 0.45)) ** 2
        k = np.ones(40) / 40; x = np.convolve(r, k, 'same') * env * 0.32
    elif tipo == 'ding': x = (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t * 6) * 0.13
    elif tipo == 'thud': x = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * 0.5
    elif tipo == 'tick': x = np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 90) * 0.12
    else: x = np.zeros(len(t))
    return x.astype(np.float32)

def mixar(voz, eventos, total, saida_dir, id_, climas=None):
    n = int(total * SR); v = np.zeros(n, np.float32); v[:len(voz)] = voz[:n]
    m = som_real.trilha(total, climas or [(0.0, 'casa')])
    win = int(0.05 * SR); nb = n // win
    rms = np.sqrt((v[:nb * win].reshape(nb, win) ** 2).mean(1) + 1e-9)
    ativo = rms > 0.035
    voz_rms = float(np.sqrt(np.mean(v[:nb * win].reshape(nb, win)[ativo] ** 2))) if ativo.any() else 0.1
    mm = m[:n]; mrms = float(np.sqrt(np.mean(mm ** 2)) + 1e-9)
    mm = mm * (voz_rms * 10 ** (0 / 20) / mrms)          # trilha a -6,5 dB da voz nos vãos
    fala = ativo.astype(np.float32)
    fala = np.clip(fala, 0, 1)
    gan = np.repeat(1.0 - 0.74 * fala, win); gan = np.pad(gan, (0, n - len(gan)), 'edge'); gan = np.convolve(gan, np.ones(480) / 480, 'same')   # -8,4 dB sob a voz (≈ -15 dB da voz)
    # preenchimento adaptativo: nos vãos sem voz, a trilha sobe até ~6 dB abaixo do nível de fala (sem buraco de som)
    vdb = 20 * np.log10(rms + 1e-9); alvo = 10 ** ((np.percentile(vdb, 80) - 6) / 20)
    mw = np.sqrt((mm[:nb * win].reshape(nb, win) ** 2).mean(1) + 1e-9)
    extra = np.where(ativo, 1.0, np.clip(alvo / (mw * (1 - 0.74 * fala[:nb]) + 1e-9), 1.0, 5.0))
    extra = np.convolve(extra, np.ones(3) / 3, 'same')
    ex = np.repeat(extra, win); ex = np.pad(ex, (0, n - len(ex)), 'edge'); ex = np.convolve(ex, np.ones(480) / 480, 'same')
    musica = mm * gan * ex
    fx = np.zeros(n, np.float32)
    for t, tipo in eventos:
        x, pico = som_real.efeito(tipo); s = int(t * SR) - min(pico, int(0.12 * SR)); x = x[max(0, -s):]; s = max(0, s); e = min(n, s + len(x))
        if s < n: fx[s:e] += x[:e - s]
    mix = v * 1.0 + musica + fx
    mix = np.tanh(mix * 1.1) / 1.1
    os.makedirs(saida_dir, exist_ok=True)
    sf.write(f'{saida_dir}/mix_raw.wav', mix, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{saida_dir}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', f'{saida_dir}/mix.m4a'], check=True)

def srt(beats, path):
    def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
    L = []; k = 1
    for b in beats:
        ws = b['txt'].split(); partes = []; cur = []
        for w in ws:
            cur.append(w)
            if len(' '.join(cur)) > 42 or re.search(r'[.?!]$', w): partes.append(' '.join(cur)); cur = []
        if cur: partes.append(' '.join(cur))
        tot = sum(len(p) for p in partes); u = b['t']
        for p in partes:
            d = b['d'] * len(p) / tot; L += [str(k), f'{ts(u)} --> {ts(u + d)}', p, '']; k += 1; u += d
    open(path, 'w').write('\n'.join(L))

def construir(ep_mod, ate=None):
    E = importlib.import_module(ep_mod); META, BEATS = E.META, E.BEATS
    out = f"/home/claude/tc/build/{META['id']}"; os.makedirs(out, exist_ok=True)
    t = 0.35; beats, secoes, words, eventos = [], [], [], []
    audio = [np.zeros(int(0.35 * SR), np.float32)]
    prev = {}; prev_s = None; sec = None; climas = []
    for k, B in enumerate(BEATS):
        if 'sec' in B:  # marcador de seção
            if sec: sec['t1'] = round(t, 3); secoes.append(sec)
            sec = dict(t0=round(t, 3), t1=None, n=B['sec'], nome=B['nome'], look=B.get('look', ''))
            eventos.append((t, 'whoosh'))
            continue
        txt = B['txt']; a = aparar(falar(txt)); d = len(a) / SR
        v = {kk: vv for kk, vv in B.items() if kk not in ('txt', 'gap', 'som', 'clima')}
        if 's' not in v and 'lin' not in v and prev:  # herda cenário e elenco do beat anterior
            for kk in ('s', 'a', 'n', 'tela', 'lousa', 'aberta', 'natal', 'carteiras'):
                if kk in prev and kk not in v: v[kk] = prev[kk]
        if 'lin' in v and 'desde' not in v['lin']:
            v['lin']['desde'] = prev['lin']['desde'] if prev.get('lin') and v['lin'].get('cont') else round(t, 3)
        sh = shots_para(t, d, v, prev_s, k)
        beats.append(dict(t=round(t, 3), d=round(d, 3), txt=txt, v=v, shots=sh))
        words += palavras_beat(txt, t, d)
        if v.get('b'): eventos.append((t + 0.07, 'pop'))
        for p in v.get('pop', []):
            nm = p.split(':')[0]; dt = float(p.split('@')[1]) if '@' in p else 0.13
            eventos.append((t + dt, som_real.DE_POP.get(nm, 'pop')))
        for so in B.get('som', []): eventos.append((t + (float(so.split('@')[1]) if '@' in so else 0.0), so.split('@')[0]))
        if B.get('clima'): climas.append((0.0 if not climas else round(t, 3), B['clima']))
        audio.append(a); gap = B.get('gap', 0.15)
        audio.append(np.zeros(int(gap * SR), np.float32)); t += d + gap
        prev = v; prev_s = v.get('s', 'lin' if v.get('lin') else None)
        if ate and t > ate: break
    if sec: sec['t1'] = round(t, 3); secoes.append(sec)
    total = round(t + 0.5, 3)
    if not ate and getattr(E, 'FIM', None):
        total = round(t + E.FIM['dur'], 3)
    voz = np.concatenate(audio)
    sf.write(f'{out}/voz.wav', voz, SR)
    mixar(voz, [e for e in eventos if e[1]], total, out, META['id'], climas)
    tempos = dict(total=total, beats=beats, secoes=secoes)
    if not ate and getattr(E, 'FIM', None): tempos['fim'] = dict(t=round(t, 3), titulo=E.FIM.get('titulo', ''), looks=E.FIM.get('looks'))
    json.dump(tempos, open(f'{out}/tempos.json', 'w'), ensure_ascii=False)
    json.dump(words, open(f'{out}/words.json', 'w'))
    open(f'{out}/roteiro.txt', 'w').write('\n'.join(b['txt'] for b in beats))
    srt(beats, f'{out}/legenda.en.srt')
    nw = len(words)
    print(f"{META['id']}: {len(beats)} beats, {nw} palavras, total {total:.1f} s ({total/60:.1f} min), {nw/ max(1,(t-0.35)):.2f} palavras/s")
    for s in secoes: print(f"  {s['t0']:7.1f}  T{s['n']} {s['nome']}")
    return out

if __name__ == '__main__':
    sys.path.insert(0, '/home/claude/tc')
    ate = float(sys.argv[sys.argv.index('--ate') + 1]) if '--ate' in sys.argv else None
    construir(sys.argv[1], ate)
