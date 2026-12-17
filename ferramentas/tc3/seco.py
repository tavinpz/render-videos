"""seco.py — tempos.json sem voz (duração estimada), para conferir o visual de todas as cenas antes de narrar. Uso: python3 seco.py ep_x <pasta_saida>"""
import sys, os, json, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tc3_build as T
E = importlib.import_module(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
t = 0.35; beats = []; secs = []; sec = None; prev = {}; ps = None
for k, B in enumerate(E.BEATS):
    if 'sec' in B:
        if sec: sec['t1'] = t; secs.append(sec)
        sec = dict(t0=t, t1=None, n=B['sec'], nome=B['nome'], look=B.get('look', '')); continue
    d = len(B['txt'].split()) * 0.33; v = {a: b for a, b in B.items() if a not in ('txt', 'gap', 'som', 'clima')}
    if 's' not in v and 'lin' not in v and prev:
        for kk in ('s', 'a', 'n', 'tela', 'lousa', 'aberta', 'natal', 'carteiras'):
            if kk in prev and kk not in v: v[kk] = prev[kk]
    if 'lin' in v and 'desde' not in v['lin']: v['lin']['desde'] = prev['lin']['desde'] if prev.get('lin') and v['lin'].get('cont') else t
    beats.append(dict(t=t, d=d, txt=B['txt'], v=v, shots=T.shots_para(t, d, v, ps, k))); t += d + .15; prev = v; ps = v.get('s', 'lin' if v.get('lin') else None)
if sec: sec['t1'] = t; secs.append(sec)
json.dump(dict(total=t + E.FIM['dur'], beats=beats, secoes=secs, fim=dict(t=t, titulo='', looks=E.FIM['looks'])), open(f'{out}/tempos.json', 'w'))
