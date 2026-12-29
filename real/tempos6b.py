"""Linha do tempo do 'nao vou te bater' v2 (boca suja, fala acelerada).
A animacao foi escrita no tempo antigo (sufixo o) e roda K vezes mais rapida; os valores sem sufixo sao o tempo real do video."""
FPS = 24
K = 0.82
TLo = dict(m1=0.5, f1=3.35, m2=5.15, f2=6.8, m3=8.1, f3=9.85, m4=11.75, m5=13.45, m6=14.45)
T0o, TCo, TSo = 0.5, 4.0, 15.4
ENDo = TSo + 0.02
TL = {k: v * K for k, v in TLo.items()}; T0, TC, TS, END = T0o * K, TCo * K, TSo * K, ENDo * K
TLF = dict(m7=END + 0.75, f4=END + 3.0)   # falas em cima do quadro congelado, depois do tapa
