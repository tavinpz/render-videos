"""importa.py <zip>: extrai VV_NN.jpg para bruto/ e copia para cenas/<posição>.jpg; gera folha de conferência"""
import sys, zipfile, os, glob, shutil
sys.path.insert(0,'/home/claude/ll')
from PIL import Image, ImageDraw, ImageFont
ORD=list(range(1,17))+[24]+list(range(17,23))+[25,23]
PAS={"12":"ll012-sisters","13":"ll013-husband","14":"ll014-sneaked","15":"ll015-alive","16":"ll016-rich"}
B='/home/claude/ll/bruto'; os.makedirs(B,exist_ok=True); novos=[]
import json,re
for z in sys.argv[1:]:
    raw=open(z,'rb').read(); i=raw.index(b"\n"); off=i+1
    for nm,n in json.loads(raw[:i]):
        if re.fullmatch(r"1[2-6]_\d\d",nm) and raw[off:off+2]==b"\xff\xd8": open(f"{B}/{nm}.jpg","wb").write(raw[off:off+n]); novos.append(nm)
        off+=n
for p in glob.glob(B+'/*.jpg'):
    v,o=os.path.basename(p)[:-4].split('_'); pos=ORD.index(int(o))+1
    d=f'/home/claude/render-videos/public/ll/{PAS[v]}/cenas'; os.makedirs(d,exist_ok=True); shutil.copy(p,f'{d}/{pos:02d}.jpg')
novos=sorted(set(novos)); f=ImageFont.truetype('/home/claude/render-videos/ferramentas/ll/fontes/Anton-Regular.ttf',34)
for k in range(0,len(novos),6):
    L=novos[k:k+6]; W=Image.new('RGB',(2*960,3*560)); d=ImageDraw.Draw(W)
    for i,n in enumerate(L):
        im=Image.open(f'{B}/{n}.jpg').convert('RGB').resize((950,534)); x,y=(i%2)*960,(i//2)*560; W.paste(im,(x,y))
        for g in range(1,10): d.line([(x+g*95,y),(x+g*95,y+10)],fill=(255,0,0),width=3)
        d.text((x+6,y+4),n,font=f,fill=(255,255,0),stroke_width=3,stroke_fill=(0,0,0))
    W.save(f'/home/claude/ll/folha_{k//6}.jpg',quality=85); print(f'folha_{k//6}',L)
