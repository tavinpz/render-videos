# Gera as falas com Kokoro (am_michael, 0,95) a partir do roteiro.json. Saída: <dir>/voz/<chave>.wav + falas.json
import json, sys, os, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
d = sys.argv[1]; R = json.load(open(f"{d}/roteiro.json"))
K = Kokoro("/home/claude/kok/kokoro-v1.0.onnx", "/home/claude/kok/voices-v1.0.bin")
VOZ, VEL = R.get("voz", "am_michael"), R.get("vel", 0.95)
os.makedirs(f"{d}/voz", exist_ok=True)
falas = {}
# a letra A virava artigo ("uh is fighting"): troca por "Kay", fonemiza e tira o k (30/12)
import re
from kokoro_onnx.tokenizer import Tokenizer
TK = Tokenizer(); ART = "bear black bow gold hat life long neck power quiet ship silver strong tie tornado very wedding whole red snake sleeping small second few lot little good real warm dark new".split(); CH = {}
def letra(t): return re.sub(r"\bA\b(?! (?:%s)\b)" % "|".join(ART), "Kay", t)
def fala_wav(t):
    t2 = letra(t)
    if t2 == t: return K.create(t, voice=VOZ, speed=VEL, lang="en-us")
    ph = re.sub(r"(?<!\S)k[ˈˌ]?eɪ(z?)(?=[\s.,;:!?]|$)", r"ˈeɪ\1", TK.phonemize(t2, "en-us")); assert not re.search(r"(?<!\S)k[ˈˌ]?eɪz?(?!\S)", ph), ph
    return K.create(ph, voice=VOZ, speed=VEL, lang="en-us", is_phonemes=True)
ANT = json.load(open(f"{d}/voz/_txt.json")) if os.path.exists(f"{d}/voz/_txt.json") else {}
def gera(k, t):
    p = f"{d}/voz/{k}.wav"
    if not os.path.exists(p) or ANT.get(k) != letra(t):
        a, sr = fala_wav(t)
        # corta silêncio das pontas
        idx = np.where(np.abs(a) > 0.01)[0]
        if len(idx): a = a[max(0, idx[0]-400): idx[-1]+1200]
        sf.write(p, a, sr)
    info = sf.info(p); falas[k] = {"txt": t, "dur": round(info.duration, 3)}
for i, x in enumerate(R["intro"]): gera(f"intro{i}", x["txt"])
for c in R["casos"]:
    gera(f"q{c['n']:02d}", c["fala_q"]); gera(f"r{c['n']:02d}", c["fala_r"])
    if c.get("fala_x"): gera(f"x{c['n']:02d}", c["fala_x"])
    if c.get("dica"): gera(f"d{c['n']:02d}", c["dica"])
    for i, a in enumerate(c.get("alibis", [])): gera(f"a{c['n']:02d}_{i}", f"{'ABCD'[i]}. {a}")
for k, t in R.get("niveis", {}).items(): gera(f"nv_{k}", t)
for i, x in enumerate(R["fim"]): gera(f"fim{i}", x["txt"])
json.dump({k: letra(v["txt"]) for k, v in falas.items()}, open(f"{d}/voz/_txt.json", "w"), indent=1)
json.dump(falas, open(f"{d}/falas.json", "w"), indent=1, ensure_ascii=False)
print(len(falas), "falas", round(sum(v["dur"] for v in falas.values()), 1), "s")
