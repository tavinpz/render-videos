#!/usr/bin/env python3
"""formula_viral.py — a "matemática da viralização" do Ecoom em código (doc 103). Cópia de trabalho.

  python3 formula_viral.py nota --canal two-childhoods --titulo "..." --capa "..." --roteiro r.txt --words w.json --video v.mp4 --hospedeiro URL --saida qa/
  python3 formula_viral.py studio --canal two-childhoods --impressoes 3900 --ctr 1.8 --assistido 20
  python3 formula_viral.py metas --canal two-childhoods
"""
import argparse, json, os, re, sys

PERFIS = {
    "crosswind":      dict(tipo="longo", idioma="en", dur=(480, 900), wps=(2.4, 3.2), ev=3.0, parado=35, parada=4.0,
                           promessa_s=10, titulo_max=50, capa_max=3, ctr=3.0, assistido=30, ret30=60,
                           termos_proibidos_inicio=["welcome", "in this video", "before we", "subscribe", "let's dive"],
                           nota="retém 49%; perde no clique (CTR 1,06–1,21%). Capa escura, 1 avião grande, ≤3 palavras."),
    "strong-not-big": dict(tipo="longo", idioma="en", dur=(420, 720), wps=(2.5, 3.3), ev=3.0, parado=40, parada=4.0,
                           promessa_s=15, titulo_max=50, capa_max=3, ctr=3.0, assistido=30, ret30=60,
                           termos_proibidos_inicio=["welcome", "i know you might", "in this video", "comment", "subscribe"],
                           nota="50% saem até 0:25–0:34. Estudo antes de 0:15; nada de pedir comentário antes do fim."),
    "liar-lineup":    dict(tipo="longo", idioma="en", dur=(480, 900), wps=(2.4, 3.2), ev=3.0, parado=40, parada=4.0,
                           promessa_s=4, titulo_max=50, capa_max=3, ctr=3.0, assistido=30, ret30=60,
                           termos_proibidos_inicio=["rules", "here's how", "welcome", "subscribe", "before we start"],
                           nota="30% saem em 0–8 s (regras). Caso 1 começa até 4 s; capa nunca mostra a pista."),
    "two-childhoods": dict(tipo="longo", idioma="en", dur=(480, 840), wps=(2.3, 3.0), ev=3.0, parado=40, parada=4.0,
                           promessa_s=8, titulo_max=50, capa_max=3, ctr=3.0, assistido=30, ret30=60,
                           termos_proibidos_inicio=["meet ", "in this video", "welcome", "study", "researchers"],
                           nota="saem no slide de estudo (1:30–1:45) e no falso recomeço ('Meet Sam'). Estudo sempre com bonecos."),
    "ben-ueberlebt":  dict(tipo="longo", idioma="de", dur=(420, 720), wps=(2.3, 3.1), ev=3.0, parado=40, parada=4.0,
                           promessa_s=6, titulo_max=55, capa_max=3, ctr=3.0, assistido=30, ret30=60,
                           termos_proibidos_inicio=["willkommen", "teil", "abonnier", "heute zeige", "bunker besteht aus"],
                           nota="94%→29% até 0:33 (apresentação do bunker). Começar no meio da crise; sem 'Teil'."),
}
PESOS = dict(hospedeiro=15, titulo=10, capa=10, gancho=20, ritmo=20, som=10, final=10, duracao=5)
GATILHOS_FINAL = {"en": ["subscribe", "comment", "like this video", "hit the bell"],
                  "de": ["abonnier", "kommentier", "glocke"], "pt": ["se inscreve", "inscreva", "comenta", "deixa o like", "ativa o sininho"]}
PALAVRAS_VAZIAS = set("the a an of to and in on for is are was were be your you why how what this that with de da do o a os as e em um uma que por para no na der die das und ist ein eine zu im mit".split())

def palavras(s): return re.findall(r"[\wÀ-ÿ']+", (s or "").lower())
def carregar_words(path):
    w = json.load(open(path)); return w.get("words", []) if isinstance(w, dict) else w
def tempo_promessa(titulo, words):
    chaves = [p for p in palavras(titulo) if p not in PALAVRAS_VAZIAS and len(p) > 2]
    for x in words:
        p = re.sub(r"[^\wÀ-ÿ']", "", str(x.get("word", "")).lower())
        if p and any(p.startswith(c[:5]) for c in chaves):
            return float(x["start"]), p
    return None, None

def nota_pacote(a):
    P = PERFIS[a.canal]; lin, pts = [], {}
    pts["hospedeiro"] = PESOS["hospedeiro"] if a.hospedeiro else 0
    lin.append(("hospedeiro", a.hospedeiro or "—", "OK" if a.hospedeiro else "FALHA: sem hospedeiro"))
    t = a.titulo or ""; n = len(t); temas = len(re.findall(r"\b(vs|versus|and|e)\b", t.lower()))
    ok_t = n <= P["titulo_max"] and temas == 0
    pts["titulo"] = PESOS["titulo"] if ok_t else (PESOS["titulo"] // 2 if n <= P["titulo_max"] + 10 else 0)
    lin.append(("titulo", f"{n} car.", "OK" if ok_t else f"FALHA: ≤{P['titulo_max']} car. e 1 assunto só (tem {temas} 'vs/and')"))
    nc = len(palavras(a.capa)); spoiler = bool(a.capa and any(k in a.capa.lower() for k in ["because", "answer", "porque", "→", "->", "weil"]))
    ok_c = 0 < nc <= P["capa_max"] and not spoiler
    pts["capa"] = PESOS["capa"] if ok_c else 0
    lin.append(("capa", f"{nc} palavras", "OK" if ok_c else f"FALHA: 1–{P['capa_max']} palavras, sem entregar a resposta"))
    rot = open(a.roteiro, encoding="utf-8").read() if a.roteiro and os.path.exists(a.roteiro) else ""
    words = carregar_words(a.words) if a.words else []
    g = PESOS["gancho"]; motivos = []
    inicio = " ".join(str(x.get("word", "")) for x in words if x.get("start", 99) < 15).lower() if words else rot[:400].lower()
    proib = [p for p in P["termos_proibidos_inicio"] if p in inicio]
    if proib: g -= 8; motivos.append(f"proibido nos 15 s: {', '.join(proib)}")
    if words:
        tp, pal = tempo_promessa(a.titulo, words)
        if tp is None or tp > P["promessa_s"]:
            g -= 8; motivos.append(f"promessa do título na fala em {tp} s (meta ≤ {P['promessa_s']} s)")
        else:
            motivos_ok = f"promessa '{pal}' em {tp:.1f} s"
        if words[0]["start"] > 0.5:
            g -= 4; motivos.append(f"voz começa em {words[0]['start']:.2f} s")
    elif not rot:
        g = 0; motivos.append("sem roteiro nem words.json")
    pts["gancho"] = max(0, g)
    lin.append(("gancho", "", "OK" if not motivos else "FALHA: " + "; ".join(motivos)))
    gat = GATILHOS_FINAL[P["idioma"]]; f = PESOS["final"]; mf = []
    if words:
        dur_fala = words[-1]["end"]
        txt = [(str(x.get("word", "")).lower().strip(".,!?\"'"), x["start"]) for x in words]
        for i, (w0, st) in enumerate(txt):
            for gg in gat:
                parts = gg.split()
                if [x[0] for x in txt[i:i + len(parts)]] == parts and st < 0.85 * dur_fala:
                    mf.append(f"CTA '{gg}' antes dos 85% (em {st:.0f} s)")
        if mf: f -= 6
    pts["final"] = max(0, f); lin.append(("final", "", "OK" if not mf else "FALHA: " + "; ".join(mf[:2])))
    M = {}
    if a.video:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import metro_viral as mv
        M = mv.medir(a.video, a.saida or "qa", P["tipo"], a.words)
        r = PESOS["ritmo"]; mr = []
        if M.get("eventos_10s", 0) < P["ev"]: r -= 8; mr.append(f"eventos {M['eventos_10s']}/10 s (meta ≥ {P['ev']})")
        if M.get("parado_pct", 0) > P["parado"]: r -= 6; mr.append(f"parado {M['parado_pct']}% (meta ≤ {P['parado']}%)")
        if M.get("maior_parada_s", 0) > P["parada"]: r -= 6; mr.append(f"maior parada {M['maior_parada_s']} s (meta ≤ {P['parada']} s)")
        pts["ritmo"] = max(0, r); lin.append(("ritmo", f"{M.get('eventos_10s')} ev/10s · {M.get('parado_pct')}% parado · {M.get('maior_parada_s')} s", "OK" if not mr else "FALHA: " + "; ".join(mr)))
        s = PESOS["som"]; ms = []
        if M.get("lufs") is not None and not (-15.5 <= M["lufs"] <= -12.5): s -= 5; ms.append(f"{M['lufs']} LUFS (meta −14)")
        if M.get("buracos_som", 0) > 0: s -= 5; ms.append(f"{M['buracos_som']} buracos de som")
        pts["som"] = max(0, s); lin.append(("som", f"{M.get('lufs')} LUFS", "OK" if not ms else "FALHA: " + "; ".join(ms)))
        d = M.get("duracao_s", 0); lo, hi = P["dur"]
        pts["duracao"] = PESOS["duracao"] if lo <= d <= hi else 0
        lin.append(("duracao", f"{d:.0f} s", "OK" if lo <= d <= hi else f"FALHA: alvo {lo}–{hi} s"))
        if M.get("palavras_s"):
            lin.append(("palavras_s", M["palavras_s"], "OK" if P["wps"][0] <= M["palavras_s"] <= P["wps"][1] else f"AVISO: alvo {P['wps'][0]}–{P['wps'][1]}"))
    else:
        for k in ("ritmo", "som", "duracao"): pts[k] = 0
        lin.append(("edição", "—", "sem vídeo"))
    return sum(pts.values()), pts, lin, M

def diagnostico_studio(a):
    P = PERFIS[a.canal]; out = []
    if a.impressoes is not None and a.ctr is not None:
        out.append(f"Views vindas das impressões ≈ {a.impressoes * a.ctr / 100:.0f}")
    if a.impressoes is not None and a.impressoes < 100 and (a.horas or 24) >= 24:
        out.append("1º elo QUEBRADO: distribuição (<100 impressões em 24 h). Sem hospedeiro.")
    elif a.ctr is not None and a.ctr < P["ctr"]:
        out.append(f"2º elo QUEBRADO: clique. CTR {a.ctr}% < {P['ctr']}%.")
    elif a.assistido is not None and a.assistido < P["assistido"]:
        out.append(f"3º elo QUEBRADO: retenção. {a.assistido}% < {P['assistido']}%.")
    elif a.ret30 is not None and a.ret30 < P["ret30"]:
        out.append(f"3º elo QUEBRADO: começo. {a.ret30}% aos 30 s < {P['ret30']}%.")
    else:
        out.append("Todos os elos na meta.")
    if a.assistido is not None and a.assistido < P["assistido"] and a.ctr is not None and a.ctr < P["ctr"]:
        out.append(f"Também abaixo: retenção {a.assistido}% < {P['assistido']}%.")
    return out

def main():
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="modo", required=True)
    n = sp.add_parser("nota")
    for k in ("canal", "titulo", "capa", "roteiro", "words", "video", "hospedeiro", "saida"): n.add_argument(f"--{k}")
    s = sp.add_parser("studio"); s.add_argument("--canal", required=True)
    for k in ("impressoes", "ctr", "assistido", "ret30", "sugeridos", "horas"): s.add_argument(f"--{k}", type=float)
    m = sp.add_parser("metas"); m.add_argument("--canal", required=True)
    a = ap.parse_args()
    if a.modo == "metas": print(json.dumps(PERFIS[a.canal], ensure_ascii=False, indent=1)); return
    if a.modo == "studio": print("\n".join(diagnostico_studio(a))); return
    total, pts, lin, M = nota_pacote(a)
    L = [f"# Nota viral — {a.canal}: **{total}/100** ({'PODE SUBIR' if total >= 80 else 'NÃO SOBE'})", "",
         "| Parte | Valor | Resultado |", "|---|---|---|"] + [f"| {k} | {v} | {r} |" for k, v, r in lin]
    L += ["", "Pontos: " + " · ".join(f"{k} {v}/{PESOS[k]}" for k, v in pts.items())]
    txt = "\n".join(L); print(txt)
    if a.saida:
        os.makedirs(a.saida, exist_ok=True); open(os.path.join(a.saida, "nota_viral.md"), "w").write(txt + "\n")

if __name__ == "__main__":
    main()
