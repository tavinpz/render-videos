"""som_real.py — trilha e efeitos GRAVADOS para o Two Childhoods (17/12/2026). Nada de onda sintetizada.
Piano: amostras do Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0: creditar na descrição), pacote npm @audio-samples/piano-velocity8.
Efeitos: CC0 — github coreyepstein/soft-sounds e ismetcabbar9-oss/kenney-audio-assets.
Caminhos em SONS (padrão /home/claude/sons); os arquivos não entram no repositório, só o mix final."""
import os, subprocess, functools
import numpy as np
SR = 24000
SONS = os.environ.get('SONS', '/home/claude/sons')
PIANO = f'{SONS}/np/node_modules/@audio-samples/piano-velocity8/audio'
FOL = f'{SONS}/soft-sounds/sounds/'; KEN = f'{SONS}/kenney-audio-assets/Audio (295 files)/RPG sounds (50 sounds)/'
NOMES = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}

@functools.lru_cache(None)
def ler(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()

@functools.lru_cache(None)
def amostras():
    d = {}
    for f in os.listdir(PIANO):
        if f.endswith('v8.ogg'):
            n = f[:-6]; d[12 * (int(n[-1]) + 1) + NOMES[n[:-1]]] = ler(f'{PIANO}/{f}')
    return d

@functools.lru_cache(None)
def tecla(midi, dur_ms):
    """nota real mais próxima, reafinada em no máximo 1,5 semitom, com soltura suave"""
    A = amostras(); b = min(A, key=lambda k: abs(k - midi)); x = A[b]; r = 2 ** ((midi - b) / 12)
    n = min(int(dur_ms / 1000 * SR), int(len(x) / r) - 2)
    y = np.interp(np.arange(n) * r, np.arange(len(x)), x).astype(np.float32)
    f = min(n, int(0.45 * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5
    return y

# três climas: casa (quente), memoria (menor, lenta), esperanca (aberta). acorde = [baixo, vozes...]
CLIMAS = {
    'casa': dict(bpm=78, prog=[[36, 55, 60, 64], [33, 52, 60, 64], [41, 53, 57, 60], [43, 53, 59, 62], [36, 55, 60, 67], [40, 55, 59, 64], [41, 53, 60, 65], [43, 55, 59, 62]],
                 mel=[[72, None, 71, 67], [69, None, None, 67], [65, 67, 69, None], [67, None, None, None], [72, None, 74, 76], [71, None, 67, None], [69, 67, 65, None], [67, None, 62, None]]),
    'memoria': dict(bpm=70, prog=[[33, 52, 57, 60], [41, 53, 57, 60], [36, 52, 55, 60], [40, 52, 56, 59], [33, 52, 57, 64], [38, 53, 57, 62], [41, 53, 57, 60], [40, 52, 56, 62]],
                    mel=[[None, 76, None, 72], [None, None, 69, None], [None, 67, None, 64], [68, None, None, None], [None, 76, 74, 72], [None, 69, None, None], [72, None, 69, None], [71, None, None, None]]),
    'esperanca': dict(bpm=84, prog=[[41, 57, 60, 65], [43, 55, 59, 62], [40, 55, 59, 64], [33, 57, 60, 64], [41, 57, 60, 67], [43, 59, 62, 67], [36, 55, 60, 64], [36, 55, 60, 67]],
                      mel=[[69, None, 72, 76], [74, None, 71, None], [67, None, 71, 74], [72, None, None, None], [69, 72, 76, 79], [74, None, 71, 74], [72, None, None, None], [None, None, 67, 72]]),
}
def bloco(clima, dur, sem):
    C = CLIMAS[clima]; beat = 60 / C['bpm']; out = np.zeros(int((dur + 6) * SR), np.float32); rng = np.random.default_rng(sem); t = 0.0; c = 0
    def poe(m, t, d, g):
        x = tecla(m, int(d * 1000)); s = int(t * SR)
        if s < len(out): e = min(len(out), s + len(x)); out[s:e] += x[:e - s] * g
    while t < dur:
        ac = C['prog'][c % 8]; volta = (c // 8) % 3; h = lambda: rng.uniform(0, 0.014)
        poe(ac[0], t + h(), 4 * beat + .8, .85)
        arp = [1, 2, 3, 2] if volta != 1 else [1, 3, 2, 3]
        for q in range(8 if clima != 'memoria' else 4):
            passo = beat / 2 if clima != 'memoria' else beat
            if volta == 2 and q % 2: continue
            poe(ac[arp[q % 4]], t + q * passo + h(), beat * 2.2, rng.uniform(.34, .46))
        if volta != 1 or clima == 'esperanca':
            for q, m in enumerate(C['mel'][c % 8]):
                if m: poe(m, t + q * beat + h(), beat * 2.6, rng.uniform(.5, .64))
        t += 4 * beat; c += 1
    return out

def trilha(total, climas):
    """climas = [(t0, nome)...]; troca de clima com cruzamento de 1,2 s; sala leve por convolução curta"""
    out = np.zeros(int((total + 8) * SR), np.float32); X = int(1.2 * SR)
    for i, (t0, nome) in enumerate(climas):
        t1 = climas[i + 1][0] if i + 1 < len(climas) else total
        b = bloco(nome, t1 - t0 + 1.2, i + 5)[:int((t1 - t0 + 1.2) * SR)].copy()
        if i: b[:X] *= np.linspace(0, 1, X)
        b[-X:] *= np.linspace(1, 0, X); s = int(t0 * SR); e = min(len(out), s + len(b)); out[s:e] += b[:e - s]
    for at, g in ((.031, .22), (.047, .18), (.071, .14), (.113, .10), (.167, .07)):  # reflexões de sala
        d = int(at * SR); out[d:] += out[:-d] * g
    return out[:int(total * SR)]

# evento -> [arquivos que se revezam], pico em dB
EFEITOS = {
    'pop': ([FOL + f'foley/pop-{i}.mp3' for i in (1, 2, 3, 4)], -13), 'whoosh': ([FOL + f'foley/whoosh-{i}.mp3' for i in (2, 4)], -10),
    'carimbo': ([KEN + 'bookPlace1.ogg', KEN + 'bookPlace2.ogg', KEN + 'bookPlace3.ogg'], -8), 'ding': ([FOL + f'ui/success-{i}.mp3' for i in (1, 2)], -14),
    'brilho': ([FOL + f'ui/sparkle-{i}.mp3' for i in (1, 2, 3)], -15), 'papel': ([FOL + f'foley/paper-{i}.mp3' for i in (1, 2, 3)], -12),
    'fone': ([FOL + f'ui/message-{i}.mp3' for i in (1, 2, 3)], -13), 'tique': ([FOL + f'foley/switch-{i}.mp3' for i in (1, 2, 3)], -15),
    'prato': ([KEN + 'metalPot1.ogg', KEN + 'metalPot2.ogg'], -14), 'porta': ([KEN + 'doorOpen_1.ogg', KEN + 'doorOpen_2.ogg'], -12),
    'bate': ([KEN + 'doorClose_4.ogg', KEN + 'doorClose_2.ogg'], -7), 'gota': ([FOL + f'foley/drop-{i}.mp3' for i in (1, 2, 3)], -15),
    'passos': ([KEN + 'footstep05.ogg'], -14), 'moedas': ([KEN + 'handleCoins.ogg', KEN + 'handleCoins2.ogg'], -12), 'chave': ([FOL + 'foley/keys-1.mp3', FOL + 'foley/keys-3.mp3'], -13),
    'livro': ([KEN + 'bookOpen.ogg', KEN + 'bookFlip1.ogg'], -13),
}
DE_POP = {'stamp': 'carimbo', 'num': 'ding', 'idade': 'tique', 'fonte': 'livro', 'phone': 'fone', 'pin': 'fone', 'nota': 'papel', 'clip': 'papel', 'diary': 'papel', 'trofeu': 'brilho',
          'coracao': 'brilho', 'relogio': 'tique', 'prato': 'prato', 'suor': 'gota', 'grito': 'bate', 'presente': 'brilho', 'moeda': 'moedas', 'cadeado': 'chave', 'interroga': 'pop', 'raiva': 'pop', 'pote': 'pop'}
_gira = {}
def efeito(tipo):
    arqs, pico = EFEITOS[tipo]; k = _gira.get(tipo, 0); _gira[tipo] = k + 1
    x = ler(arqs[k % len(arqs)])[:int(1.6 * SR)].copy(); p = int(np.argmax(np.abs(x))); x *= 10 ** (pico / 20) / (np.abs(x).max() + 1e-9)
    f = min(len(x), int(.06 * SR)); x[-f:] *= np.linspace(1, 0, f)
    return x, p
