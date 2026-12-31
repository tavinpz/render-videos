"""capas_b.py <id>: capas dos formatos em tela cheia. Lê public/ll/<id>/capas_b.json: [{"img":k,"box":[x0,y0,larg],"faixa":[a,b],"circ":[[x,y,r]],"letras":[[x,y]],"lado":[img_antes,img_depois] (dividida),"titulo":t}] ; coordenadas 0..1 da imagem 16:9"""
import json,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
D=f'/home/claude/render-videos/public/ll/{sys.argv[1]}'; AQ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fontes','Anton-Regular.ttf'); W,H,BH=1280,720,132
def abre(k):
    im=Image.open(f'{D}/cenas/{k}.jpg').convert('RGB'); w,h=im.size; nh=w*9//16
    if nh<=h: return im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
    nw=h*16//9; return im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
def rec(k,box,LW,LH):
    im=abre(k); w,h=im.size; x0,y0,l=box; bw=l*w; bh=bw*LH/LW; X0=x0*w; Y0=min(y0*h,h-bh); f=lambda x,y:((x*w-X0)/bw*LW,(y*h-Y0)/bh*LH)
    s=im.crop((int(X0),int(Y0),int(X0+bw),int(Y0+bh))).resize((LW,LH),Image.LANCZOS); return ImageEnhance.Contrast(ImageEnhance.Color(s).enhance(1.15)).enhance(1.05),f,LW/bw*w
L=json.load(open(D+'/capas_b.json')); G=Image.new('RGB',(len(L)*640,360))
for n,c in enumerate(L,1):
    o=Image.new('RGB',(W,H)); d=ImageDraw.Draw(o)
    if c.get('lado'):
        for i,k in enumerate(c['lado']):
            s,f,e=rec(k,c['box'],W//2,H-BH); o.paste(s,(i*W//2,BH))
        d.rectangle([W//2-6,BH,W//2+6,H],fill=(255,255,255)); pos=lambda x,y:(f(x,y)[0]+W//2,f(x,y)[1]+BH)
    else: s,f,e=rec(c['img'],c['box'],W,H-BH); o.paste(s,(0,BH)); pos=lambda x,y:(f(x,y)[0],f(x,y)[1]+BH)
    for x,y,r in c.get('circ',[]):
        X,Y=pos(x,y); R=r*e
        for w_,q in ((22,(0,0,0)),(14,(235,25,30))): d.ellipse([X-R,Y-R,X+R,Y+R],outline=q,width=w_)
    for y in range(BH): k=y/BH; d.line([(0,y),(W,y)],fill=(int(228-45*k),int(26-8*k),int(30-10*k)))
    d.rectangle([0,BH-6,W,BH],fill=(0,0,0)); a,b=c['faixa']; z=112
    while d.textlength((a+' '+b).strip(),font=ImageFont.truetype(AQ,z))>W-50: z-=2
    F=ImageFont.truetype(AQ,z); x=(W-d.textlength((a+' '+b).strip(),font=F))/2
    d.text((x,BH/2-4),a,font=F,fill=(255,255,255),stroke_width=6,stroke_fill=(0,0,0),anchor='lm'); d.text((x+d.textlength(a+' ',font=F),BH/2-4),b,font=F,fill=(255,222,30),stroke_width=6,stroke_fill=(0,0,0),anchor='lm')
    fl=ImageFont.truetype(AQ,50)
    for i,(px,py) in enumerate(c.get('letras',[])):
        X,Y=pos(px,py); Y=max(BH+42,Y); d.ellipse([X-36,Y-36,X+36,Y+36],fill=(255,222,30),outline=(0,0,0),width=5); d.text((X,Y+2),'ABCD'[i],font=fl,fill=(0,0,0),anchor='mm')
    o.save(f'{D}/capa{n}.jpg',quality=93); G.paste(o.resize((640,360)),((n-1)*640,0))
json.dump({"capas":[{"faixa":c['faixa'],"titulo":c['titulo']} for c in L]},open(D+'/capas.json','w'),indent=1); G.save(f'/home/claude/ll/grade_{sys.argv[1][:5]}.jpg',quality=88)
