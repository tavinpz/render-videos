# Atalhos dos roteiros do Two Childhoods v3 (17/12/2026). Uso: from base import *
def P(look='parent', x=640, br='baixo', hu='neutro', **k): return dict(r='P', look=look, x=x, br=br, hu=hu, **k)   # pai/mãe
def S(look, x=1180, br='baixo', hu='neutro', **k): return dict(r='S', look=look, x=x, br=br, hu=hu, **k)           # criança/adolescente
def K(x=1150, br='baixo', hu='neutro', **k): return dict(r='K', x=x, br=br, hu=hu, **k)                             # o protagonista criança (coral)
def A(x=760, br='baixo', hu='neutro', **k): return dict(r='A', x=x, br=br, hu=hu, **k)                              # o protagonista adulto (coral)
def N(look, x=1200, br='baixo', hu='neutro', **k): return dict(r='Z', look=look, x=x, br=br, hu=hu, **k)            # outro adulto com visual
def O(x=640, br='baixo', hu='neutro', look='old', **k): return dict(r='O', look=look, x=x, br=br, hu=hu, **k)       # pai/mãe idoso
def Y(x=1200, hu='feliz', **k): return dict(r='Y', x=x, hu=hu, **k)                                                 # criança pequena
def bal(i, *l, pensa=False): return dict(i=i, l=list(l), pensa=pensa)
def fileira(tipos, titulo):
    T = [dict(nome=n, look=l) for n, l in tipos]
    return lambda on=None, tit=False, cont=True: dict(tipos=T, on=on, titulo=titulo if tit else None, cont=cont)
