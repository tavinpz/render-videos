"""abre3.py <pacote.bin> <pasta> [colunas]: abre pacote [[título,bytes],...] em <pasta>/<slug>.jpg e faz folhas com régua em décimos (0..1)"""
import sys,json,io,os
from PIL import Image,ImageDraw
b=open(sys.argv[1],'rb').read();k=b.index(b'\n');H=json.loads(b[:k]);p=k+1;d=sys.argv[2];os.makedirs(d+'/g',exist_ok=True);L=[];V={}
for t,n in H:
    s=t.lower().replace(' ','_');V[s]=V.get(s,0)+1; s+='' if V[s]==1 else f'_{V[s]}'; im=Image.open(io.BytesIO(b[p:p+n])).convert('RGB');p+=n;im.save(f'{d}/{s}.jpg',quality=95);L.append((s,im))
w,h=im.size;c=3;N=9
for f in range(0,len(L),N):
    S=Image.new('RGB',(c*660,-(-len(L[f:f+N])//c)*371))
    for i,(s,im) in enumerate(L[f:f+N]):
        nh=w*9//16;q=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh)).resize((660,371));D=ImageDraw.Draw(q)
        for g in range(1,10): D.line([g*66,0,g*66,371],fill=(255,255,255)); D.line([0,g*37.1,660,g*37.1],fill=(255,255,255)); D.text((g*66+2,0),str(g),fill=(255,255,0),font_size=14); D.text((1,g*37.1),str(g),fill=(255,255,0),font_size=14)
        D.text((6,14),s,fill=(255,0,200),font_size=20); S.paste(q,(i%c*660,i//c*371))
    S.save(f'{d}/g/f{f//N}.jpg',quality=88)
print(len(L),[s for s,_ in L])
