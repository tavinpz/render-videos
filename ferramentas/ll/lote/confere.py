"""confere.py <id> [casos...]: para cada caso, quadro da contagem e da resposta, em folhas"""
import sys; sys.path.insert(0,'/home/claude/render-videos/ferramentas/ll')
import ll; from PIL import Image
i=sys.argv[1]; d=f'/home/claude/render-videos/public/ll/{i}'; m=ll.Motor(d)
quer=[int(x) for x in sys.argv[2:]] or list(range(1,m.total+1)); fr=[]
for s in m.P['tl']:
    if s['tipo']=='caso' and s['n'] in quer:
        import os
        if not os.path.exists(f"{d}/cenas/{s['n']:02d}.jpg"): continue
        fr+= [m.quadro(s['tq']+1.5), m.quadro(min(s['t1']-.3,s['tt']+3.2))]; ll._cache.clear()
for k in range(0,len(fr),12):
    W=Image.new('RGB',(4*480,3*270+0) if len(fr[k:k+12])>8 else (1920,540))
    W=Image.new('RGB',(1920,1440))
    for j,f in enumerate(fr[k:k+12]): W.paste(f.resize((958,539)).resize((766,431)) if 0 else f.resize((480,270)).resize((958,539)) if 0 else f.resize((640,360)),((j%3)*640,(j//3)*360))
    W.save(f'/home/claude/ll/conf_{k//12}.jpg',quality=85)
print(len(fr), 'quadros')
