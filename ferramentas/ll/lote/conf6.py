"""conf6.py <id> [casos]: para cada caso, 3 quadros (contagem, resposta, explicação com os X)"""
import sys; sys.path.insert(0,'/home/claude/render-videos/ferramentas/ll')
import ll; from PIL import Image
i=sys.argv[1]; m=ll.Motor(f'/home/claude/render-videos/public/ll/{i}'); q=[int(x) for x in sys.argv[2:]] or list(range(1,len(m.R['casos'])+1)); F=[]
for s in m.P['tl']:
    if s['tipo']=='caso' and s['n'] in q: F+=[m.quadro(s['tq']+2),m.quadro(min(s['tx']-.5,s['tt']+3)),m.quadro(s['t1']-.9)]; ll._cache.clear()
F=[f.resize((640,360)) for f in F]
for k in range(0,len(F),15):
    L=F[k:k+15]; W=Image.new('RGB',(1920,360*((len(L)+2)//3)))
    for j,f in enumerate(L): W.paste(f,((j%3)*640,(j//3)*360))
    W.save(f'/home/claude/ll/conf_{i[:5]}_{k//15}.jpg',quality=80)
