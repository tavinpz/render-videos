#!/usr/bin/env python3
"""Motor de batidas (30/12): formatos novos do Liar Lineup em tela cheia (mistério encadeado, algo mudou, quem não pertence).
batida.py <pasta> <saida.mp4> [--quadro t1,t2,...]. Lê <pasta>/batidas.json:
{"trilha":188,"selo":"CASE 1 OF 7","batidas":[{"img":"1","de":[cx,cy,z],"ate":[cx,cy,z],"fala":"","leg":"","dur":s,"resp":s,"titulo":["BRANCO","AMARELO"],"timer":s,
 "circ":[[x,y,r,atraso]],"carimbo":["TXT",x,y,atraso],"letras":[[x,y]..],"certa":1,"erradas":[[i,frac]],"conta":["SUSPECTS LEFT","12"],"selo":"","pisca":1,"troca":["1b",s],"sfx":[[id,db,t]]}]}; x,y em 0..1 da imagem"""
import json,sys,os,subprocess,math
import numpy as np, soundfile as sf
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ll import F,ANTON,POP,YEL,RED,GREEN,ease,eout,txt_c,carimbo,wav_load,W,H,FPS
import som
SR=48000; d=sys.argv[1]; B=json.load(open(f"{d}/batidas.json")); bs=B["batidas"]
# voz: usa a leitura da letra A do voz.py
def vozes():
    from kokoro_onnx import Kokoro
    from kokoro_onnx.tokenizer import Tokenizer
    import re
    os.makedirs(f"{d}/voz",exist_ok=True); K=None
    for i,b in enumerate(bs):
        for c in ("fala","fala2"):
            t=b.get(c); p=f"{d}/voz/{i:02d}{c}.wav"; m=p+".txt"
            if not t or (os.path.exists(m) and open(m).read()==t and os.path.exists(p)): continue
            K=K or Kokoro("/home/claude/kok/kokoro-v1.0.onnx","/home/claude/kok/voices-v1.0.bin"); TK=Tokenizer()
            ph=TK.phonemize(re.sub(r"(?<![\w'])A(?= (?:has|is|was)\b|[.,])","Kay",t),"en-us"); ph=re.sub(r"(?<!\S)k[ˈˌ]?eɪ(?=[\s.,]|$)","ˈeɪ",ph)
            a,sr=K.create(ph,voice=B.get("voz","am_michael"),speed=B.get("vel",0.95),lang="en-us",is_phonemes=True); ix=np.where(np.abs(a)>.01)[0]; sf.write(p,a[max(0,ix[0]-400):ix[-1]+1200],sr); open(m,"w").write(t)
vozes()
t=0; V=[]; X=[]
for i,b in enumerate(bs):
    b["t0"]=t; dv=0
    if b.get("fala"): p=f"{d}/voz/{i:02d}fala.wav"; dv=sf.info(p).duration; V.append((t+.15,p)); dv+=.15
    b["tq"]=t+dv+(.25 if dv else 0); tm=b.get("timer",0)
    if tm:
        for k in range(tm): X.append((b["tq"]+k,1061,-13 if tm-k<=3 else -18,None))
    if b.get("fala2"): p=f"{d}/voz/{i:02d}fala2.wav"; V.append((b["tq"]+tm*.55,p))
    t=max(b["tq"]+tm if tm else t+dv+b.get("resp",.3), t+b.get("dur",0)); b["t1"]=t
    for c in b.get("circ",[]): X.append((b["t0"]+c[3],2364,-14,.4))
    if b.get("carimbo"): X.append((b["t0"]+b["carimbo"][3]+.1,1143,-8,.9))
    for e in b.get("sfx",[]): X.append((b["t0"]+e[2],e[0],e[1],e[3] if len(e)>3 else None))
    for e in b.get("erradas",[]): X.append((b["t0"]+.15+e[1]*dv,2364,-20,.25))
D=t+.4
def audio():
    N=int(D*SR); v=np.zeros(N,np.float32); x=np.zeros((N,2),np.float32)
    for a,p in V: w=wav_load(p)*.95; i=int(a*SR); j=min(N,i+len(w)); v[i:j]+=w[:j-i]
    for a,k,db,du in X: som.put(x,a,som.sfx(k,db,du) if du else som.sfx(k,db))
    vr=float(np.sqrt(np.mean(v[np.abs(v)>.02]**2))); m=som._apara(som.carrega(f"mus_{B['trilha']}")); m=m/np.sqrt((m**2).mean()); m=np.tile(m,(N//len(m)+1,1))[:N]*vr*10**(-12/20); m[-SR:]*=np.linspace(1,0,SR)[:,None]
    env=np.maximum.reduceat(np.abs(v),np.arange(0,N,480)); g=1-np.clip(env/.05,0,1)*.6; o=np.empty_like(g); acc=1.
    for i,q in enumerate(g): acc=q if q<acc else acc+(q-acc)*.04; o[i]=acc
    y=np.tanh((v[:,None]+m*np.interp(np.arange(N),np.arange(len(o))*480,o)[:,None]+x)*1.05)/1.05; sf.write(f"{d}/mix.wav",y,SR)
IM={}
def img(k):
    if k not in IM:
        im=Image.open(f"{d}/cenas/{k}.jpg").convert("RGB"); w,h=im.size; nh=int(w*9/16)
        if nh<=h: im=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
        else: nw=int(h*16/9); im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
        IM[k]=im.resize((2880,1620),Image.LANCZOS)
    return IM[k]
def pill(im,x,y,s,fnt,fill,cor=(255,255,255),anc="l"):
    dr=ImageDraw.Draw(im); tw=dr.textlength(s,font=fnt); h=fnt.size*1.5; x0=x if anc=="l" else x-tw-44
    dr.rounded_rectangle([x0,y,x0+tw+44,y+h],int(h/2),fill=fill,outline=(0,0,0),width=4); dr.text((x0+22,y+h/2+1),s,font=fnt,fill=cor,anchor="lm"); return x0+tw+44
def quadro(t):
    b=next((b for b in bs if b["t0"]<=t<b["t1"]),bs[-1]); lt=t-b["t0"]; p=min(1,lt/(b["t1"]-b["t0"])); de=b.get("de",[.5,.5,1]); at=b.get("ate",[de[0],de[1],de[2]*1.05])
    k=ease(lt/b["cam"]) if b.get("cam") else p; cx,cy=[de[i]+(at[i]-de[i])*k for i in (0,1)]; z=de[2]*(at[2]/de[2])**k
    if b.get("cam"): z*=1+.012*p
    w,h=1/z,1/z; x0=min(max(cx-w/2,0),1-w); y0=min(max(cy-h/2,0),1-h); key=b["img"]
    if b.get("troca") and lt>=b["troca"][1]: key=b["troca"][0]
    im=img(key).resize((W,H),Image.BICUBIC,box=(x0*2880,y0*1620,(x0+w)*2880,(y0+h)*1620)); P=lambda x,y:((x-x0)/w*W,(y-y0)/h*H)
    if b.get("troca"): a=1-min(1,abs(lt-b["troca"][1])/.28); im=Image.blend(im,Image.new("RGB",(W,H)),a) if a>0 else im
    if b.get("escuro"): im=Image.blend(im,Image.new("RGB",(W,H),(8,8,20)),b["escuro"])
    dr=ImageDraw.Draw(im); T=b.get("timer",0); rest=T-(t-b["tq"]) if T and t>=b["tq"] else None
    L=b.get("letras")
    if L:
        dv=b["tq"]-b["t0"]
        for i,(x,y) in enumerate(L):
            X_,Y=P(x,y); ok=b.get("certa")==i; r=36; sw=rest is not None and int((T-rest)*2)%len(L)==i
            dr.ellipse([X_-r,Y-r,X_+r,Y+r],fill=(60,190,80) if ok else YEL if sw else (255,255,255),outline=(0,0,0),width=5); txt_c(dr,(X_,Y+2),"ABCDEF"[i],F(ANTON,44),(255,255,255) if ok else (0,0,0),stroke=3 if ok else 0)
            e=next((e for e in b.get("erradas",[]) if e[0]==i),None)
            if e and lt>.15+e[1]*dv:
                q=52*(1.5-.5*eout((lt-.15-e[1]*dv)/.25))
                for ww,c in ((22,(0,0,0)),(13,(230,25,30))): dr.line([X_-q,Y-q,X_+q,Y+q],fill=c,width=ww); dr.line([X_-q,Y+q,X_+q,Y-q],fill=c,width=ww)
    for c in b.get("circ",[]):
        u=(lt-c[3])/.45
        if u>0:
            X_,Y=P(c[0],c[1]); r=c[2]*W*z
            for ww,cc in ((18,(0,0,0)),(11,(230,25,30))): dr.arc([X_-r,Y-r,X_+r,Y+r],-200,-200+360*eout(u),fill=cc,width=ww)
    if b.get("carimbo"): s,x,y,at_=b["carimbo"]; carimbo(im,*P(x,y),s,(lt-at_)/.5); dr=ImageDraw.Draw(im)
    if b.get("titulo"):   # título solto no alto, sem a faixa vermelha dos outros vídeos
        f=F(ANTON,84); a,c=b["titulo"]; la=dr.textlength(a+" ",font=f); lb=dr.textlength(c,font=f); u=eout(lt/.35); x=W/2-(la+lb)/2; y=b.get("ty",92)-(1-u)*140*(1 if b.get("ty",92)<540 else -1)
        dr.rounded_rectangle([x-40,y-62,x+la+lb+40,y+62],26,fill=(18,18,26),outline=YEL,width=5); dr.text((x,y+2),a,font=f,fill=(255,255,255),anchor="lm"); dr.text((x+la,y+2),c,font=f,fill=YEL,anchor="lm")
    selo=b.get("selo",B.get("selo"))
    if selo: pill(im,36,H-96,selo,F(POP,32),(18,18,26))
    if b.get("conta"):
        a,c=b["conta"]; f=F(ANTON,46); pill(im,W-36,H-108,f"{a}  {c}",f,RED if b.get("conta_v") else (18,18,26),YEL,"r")
    dr=ImageDraw.Draw(im)
    if b.get("leg"):
        f=F(POP,42); s=b["leg"]; tw=dr.textlength(s,font=f); u=eout((lt-b.get("legt",.1))/.3)
        if u>0: y=H-150+(1-u)*220; dr.rounded_rectangle([W/2-tw/2-34,y-42,W/2+tw/2+34,y+42],20,fill=(255,255,255),outline=(0,0,0),width=5); txt_c(dr,(W/2,y),s,f,(20,20,20))
    if rest is not None and rest>0:
        c,yy,r=W-96,96,62; f=rest/T; kk=max(0,min(1,3-rest)); fd=tuple(int(a+(e-a)*kk) for a,e in zip((20,20,20),(200,20,20)))
        dr.ellipse([c-r,yy-r,c+r,yy+r],fill=fd,outline=(255,255,255),width=5); dr.arc([c-r+8,yy-r+8,c+r-8,yy+r-8],-90,-90+360*f,fill=YEL,width=10); txt_c(dr,(c,yy+3),str(max(1,math.ceil(rest))),F(ANTON,68),(255,255,255))
    if b.get("pisca") and lt<.35: im=Image.blend(im,Image.new("RGB",(W,H)),1-lt/.35)
    return im
if "--quadro" in sys.argv:
    ts=[b["t0"]+(b["t1"]-b["t0"])*.8 for b in bs] if sys.argv[-1]=="--quadro" else [float(x) for x in sys.argv[-1].split(",")]
    c=3; S=Image.new("RGB",(c*640,-(-len(ts)//c)*360))
    for i,x in enumerate(ts): S.paste(quadro(x).resize((640,360)),(i%c*640,i//c*360))
    S.save(sys.argv[2],quality=88); print("duração",round(D,1),[round(b["t0"],1) for b in bs]); sys.exit()
audio(); p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","30","-i","-","-i",f"{d}/mix.wav","-af","loudnorm=I=-15:TP=-1.5:LRA=8","-ar","48000","-c:v","libx264","-preset","veryfast","-crf","21","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",sys.argv[2]],stdin=subprocess.PIPE)
for f in range(int(D*FPS)): p.stdin.write(quadro(f/FPS).tobytes())
p.stdin.close(); p.wait(); print("ok",round(D,1))
