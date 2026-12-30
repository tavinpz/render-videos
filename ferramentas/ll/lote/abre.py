"""abre.py <pacote.bin> <pasta>: abre o pacote de imagens do Flow e faz folhas de contato numeradas (folha_N.jpg, 6 por folha)"""
import sys, json, os, io
from PIL import Image, ImageDraw, ImageFont
b=open(sys.argv[1],'rb').read(); k=b.index(b'\n'); idx=json.loads(b[:k]); p=k+1; d=sys.argv[2]; os.makedirs(d,exist_ok=True); L=[]
for i,n in enumerate(idx):
    Image.open(io.BytesIO(b[p:p+n])).convert('RGB').save(f'{d}/{i:02d}.jpg',quality=95); p+=n; L.append(f'{d}/{i:02d}.jpg')
f=ImageFont.truetype(os.path.dirname(os.path.abspath(__file__))+'/../fontes/Anton-Regular.ttf',34)
cols=5; tw=390; th=218; W=Image.new('RGB',(cols*tw,((len(L)+cols-1)//cols)*th))
for i,q in enumerate(L):
    im=Image.open(q); s=im.size; im=im.resize((tw-4,th-4)); dr=ImageDraw.Draw(im); dr.rectangle([0,0,52,42],fill=(0,0,0)); dr.text((6,0),str(i),font=f,fill=(255,255,0)); W.paste(im,((i%cols)*tw,(i//cols)*th))
W.save(f'{d}/folha.jpg',quality=85); print(len(L),s)
