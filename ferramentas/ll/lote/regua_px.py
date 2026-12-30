"""regua_px.py <pasta> <mapa caso:img,...> <saida>: copia para NN por caso e faz folhas 3x3 com grade de 100 px (coordenadas 1376x768)"""
import sys,os,shutil
from PIL import Image,ImageDraw,ImageFont
d,m,o=sys.argv[1:4]; M=dict((int(a),int(b)) for a,b in (x.split(':') for x in m.split(','))); os.makedirs(o,exist_ok=True)
f=ImageFont.truetype(os.path.dirname(os.path.abspath(__file__))+'/../fontes/Poppins-Bold.ttf',22); T=[]
for c in sorted(M):
    im=Image.open(f'{d}/{M[c]:02d}.jpg'); 
    if im.size!=(1376,768): im=im.resize((1376,768),Image.LANCZOS)
    im.save(f'{o}/{c:02d}.jpg',quality=95); g=im.copy(); dr=ImageDraw.Draw(g,'RGBA')
    for x in range(100,1376,100): dr.line([(x,0),(x,768)],fill=(255,255,255,110),width=1); dr.text((x+2,0),str(x),font=f,fill=(255,255,0),stroke_width=3,stroke_fill=(0,0,0))
    for y in range(100,768,100): dr.line([(0,y),(1376,y)],fill=(255,255,255,110),width=1); dr.text((0,y),str(y),font=f,fill=(255,255,0),stroke_width=3,stroke_fill=(0,0,0))
    dr.rectangle([0,0,90,60],fill=(0,0,0)); dr.text((8,8),f'#{c}',font=ImageFont.truetype(f.path,40),fill=(0,255,0)); T.append(g.resize((656,366)))
for k in range(0,len(T),9):
    W=Image.new('RGB',(1968,366*((len(T[k:k+9])+2)//3)))
    for i,t in enumerate(T[k:k+9]): W.paste(t,((i%3)*656,(i//3)*366))
    W.save(f'{o}/r{k//9}.jpg',quality=88)
