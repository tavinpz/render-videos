"""tira a fuligem do rosto do padeiro C (a cena veio com o rosto escurecido); usado pelo m31.py"""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
def limpa(f):
    w,h=f.size; x0,y0=int(.48*w),int(.3*h); x1,y1=int(.68*w),int(.72*h); k=4; c=f.crop((x0,y0,x1,y1)); W,H=c.size; sx=1100/W
    C=c.resize((W*k,H*k),Image.LANCZOS); q=k/sx; e=lambda P:[(a*q,b*q) for a,b in P]
    m=Image.new('L',C.size,0); d=ImageDraw.Draw(m)
    d.polygon(e([(300,555),(400,500),(470,535),(560,520),(605,510),(620,600),(630,740),(590,800),(585,900),(545,960),(480,985),(400,960),(345,900),(325,800),(290,750),(275,720),(290,640)]),fill=255)
    d.polygon(e([(165,700),(200,672),(235,690),(262,722),(275,750),(230,765),(215,800),(180,770)]),fill=255); d.polygon(e([(633,660),(655,648),(672,680),(660,730),(632,725)]),fill=255)
    for b in ([336,625,430,715],[512,618,594,704]): d.ellipse([v*q for v in b],fill=0)
    for P in ([(322,608),(330,580),(415,538),(430,560),(400,585)],[(512,560),(530,535),(600,580),(598,602),(560,592)],[(408,895),(425,850),(480,818),(515,822),(540,880),(530,905),(420,905)]): d.polygon(e(P),fill=0)
    a=np.asarray(C).astype(float); L=a.mean(2); s=np.clip((L-42)/26,0,1)*(np.asarray(m.filter(ImageFilter.GaussianBlur(k*.5)))/255)
    sk=np.array([247,178,138.]); t=np.clip((L-60)/140,0,1)[...,None]; novo=sk*(.93+.09*t); o=a*(1-s[...,None])+np.clip(novo,0,255)*s[...,None]
    f=f.copy(); f.paste(Image.fromarray(o.astype('uint8')).resize((W,H),Image.LANCZOS),(x0,y0)); return f
