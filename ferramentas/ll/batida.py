#!/usr/bin/env python3
"""Motor de batidas (30/12): formatos novos do Liar Lineup em tela cheia (mistério encadeado, algo mudou, quem não pertence).
batida.py plano <pasta> (voz, tempos, mix.m4a, plano.json) | quadros <pasta> a b saida.mp4 | folha <pasta> saida.jpg [t1,t2..] | video <pasta> saida.mp4. Lê <pasta>/batidas.json:
{"trilha":188,"selo":"CASE 1 OF 7","batidas":[{"img":"1","de":[cx,cy,z],"ate":[cx,cy,z],"fala":"","leg":"","dur":s,"resp":s,"titulo":["BRANCO","AMARELO"],"timer":s,
 "circ":[[x,y,r,atraso]],"carimbo":["TXT",x,y,atraso],"letras":[[x,y]..],"certa":1,"erradas":[[i,frac]],"conta":["SUSPECTS LEFT","12"],"selo":"","pisca":1,"troca":["1b",s],"sfx":[[id,db,t]]}]}; x,y em 0..1 da imagem"""
import json,sys,os,subprocess,math
import numpy as np, soundfile as sf
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ll import F,ANTON,POP,YEL,RED,GREEN,ease,eout,txt_c,carimbo,wav_load,W,H,FPS
import som
SR=48000; CMD,d=sys.argv[1],sys.argv[2]; B=json.load(open(f"{d}/batidas.json")); bs=B["batidas"]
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
def tempos():
    global bs,D,V,X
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
    vr=float(np.sqrt(np.mean(v[np.abs(v)>.02]**2))); m=np.zeros((N,2),np.float32); bl=[]
    for q in bs:   # trilha por bloco, com cruzamento de 1,2 s
        k=q.get("trilha",bl[-1][0] if bl else B["trilha"])
        if bl and bl[-1][0]==k: bl[-1][2]=q["t1"]
        else: bl.append([k,q["t0"],q["t1"]])
    for k,a,f in bl:
        x_=som._apara(som.carrega(f"mus_{k}")); x_=x_[:max(1,len(x_)-3*SR)]; x_=x_/np.sqrt((x_**2).mean()); i0=max(0,a-.6); n=int((f+.6-i0)*SR); cf=2*SR; o_=x_.copy()
        while len(o_)<n: r=np.linspace(0,1,cf)[:,None]; o_=np.concatenate([o_[:-cf],o_[-cf:]*np.sqrt(1-r)+x_[:cf]*np.sqrt(r),x_[cf:]])
        o_=o_[:n].copy(); g_=int(1.2*SR); o_[:g_]*=np.linspace(0,1,g_)[:,None]; o_[-g_:]*=np.linspace(1,0,g_)[:,None]; som.put(m,i0,o_*vr*10**(-12/20))
    env=np.maximum.reduceat(np.abs(v),np.arange(0,N,480)); g=1-np.clip(env/.05,0,1)*.6; o=np.empty_like(g); acc=1.
    for i,q in enumerate(g): acc=q if q<acc else acc+(q-acc)*.04; o[i]=acc
    y=np.tanh((v[:,None]+m*np.interp(np.arange(N),np.arange(len(o))*480,o)[:,None]+x)*1.05)/1.05; sf.write(f"{d}/mix_raw.wav",y,SR)
    er=subprocess.run(["ffmpeg","-nostats","-i",f"{d}/mix_raw.wav","-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr; I=[float(l.split()[1]) for l in er[er.rfind("Summary"):].splitlines() if l.strip().startswith("I:")][0]
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"{d}/mix_raw.wav","-af",f"volume={-14-I:.2f}dB,lowpass=f=16000,alimiter=limit=0.7:level=false","-ar","48000","-c:a","aac","-b:a","256k",f"{d}/mix.m4a"],check=True)
IM={}
def img(k):
    if k not in IM:
        if len(IM)>5: IM.pop(next(iter(IM)))
        im=Image.open(f"{d}/cenas/{k}.jpg").convert("RGB"); w,h=im.size; nh=int(w*9/16)
        if nh<=h: im=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
        else: nw=int(h*16/9); im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
        IM[k]=im.resize((2880,1620),Image.LANCZOS)
    return IM[k]
def pill(im,x,y,s,fnt,fill,cor=(255,255,255),anc="l"):
    dr=ImageDraw.Draw(im); tw=dr.textlength(s,font=fnt); h=fnt.size*1.5; x0=x if anc=="l" else x-tw-44
    dr.rounded_rectangle([x0,y,x0+tw+44,y+h],int(h/2),fill=fill,outline=(0,0,0),width=4); dr.text((x0+22,y+h/2+1),s,font=fnt,fill=cor,anchor="lm"); return x0+tw+44
def quadro12(im,b,lt):
    """painel dos 12 suspeitos: rostos recortados da cena; fora = X; novos = X entrando agora"""
    G=B["rostos"]; base=img(G["img"]); im=Image.blend(im.filter(ImageFilter.GaussianBlur(10)),Image.new("RGB",(W,H),(14,14,24)),.72); dr=ImageDraw.Draw(im)
    fora,novos=b["placa"]; txt_c(dr,(W/2,92),b.get("placa_t","WHO IS LEFT?"),F(ANTON,96),(255,255,255),stroke=6)
    for i,(nome,x,y) in enumerate(G["lista"]):
        c,l=i%6,i//6; X0,Y0=150+c*275,190+l*420; r=G.get("r",.042)*2880; f=base.crop((int(x*2880-r),int(y*1620-r),int(x*2880+r),int(y*1620+r))).resize((245,245),Image.LANCZOS)
        k=0 if i in novos and lt<.9+novos.index(i)*.45 else 1 if i in fora or i in novos else 0
        if k: f=Image.blend(f.convert("L").convert("RGB"),Image.new("RGB",f.size,(20,20,30)),.45)
        im.paste(f,(X0,Y0)); dr.rectangle([X0-4,Y0-4,X0+249,Y0+249],outline=(120,120,130) if k else YEL,width=7); txt_c(dr,(X0+122,Y0+290),nome,F(ANTON,40),(140,140,150) if k else (255,255,255),stroke=3)
        if k:
            for ww,cc in ((26,(0,0,0)),(15,(230,25,30))): dr.line([X0+25,Y0+25,X0+220,Y0+220],fill=cc,width=ww); dr.line([X0+25,Y0+220,X0+220,Y0+25],fill=cc,width=ww)
    return im
def cartao(im,b,lt):
    a,c=b["cartao"]; im=Image.blend(im.filter(ImageFilter.GaussianBlur(8)),Image.new("RGB",(W,H),(10,10,18)),.6); dr=ImageDraw.Draw(im); s=1+.35*(1-eout(lt/.35)); txt_c(dr,(W/2,H/2-60),a,F(ANTON,int((170 if len(a)<16 else 120)*s)),(255,255,255),stroke=9); txt_c(dr,(W/2,H/2+90),c,F(ANTON,78),YEL,stroke=6); return im
def fim(im,b,lt):
    im=Image.blend(im.filter(ImageFilter.GaussianBlur(6)),Image.new("RGB",(W,H),(15,10,10)),.55); dr=ImageDraw.Draw(im); txt_c(dr,(W/2,170),b["fim"],F(ANTON,110),(255,255,255),stroke=7); C=[(220,220,220),(90,180,255),(190,120,255),YEL]
    for i,(p,n) in enumerate(b["ranks"]):
        k=eout((lt-1-i*1.4)/.35)
        if k>0: hi=lt>7 and int(lt*1.2)%4==i; fs=int(80*(1.12 if hi else 1)); y=320+i*135; x=W/2+(1-k)*300; txt_c(dr,(x-60,y),p,F(ANTON,fs),C[i],stroke=5,anchor="rm"); txt_c(dr,(x,y),n,F(ANTON,fs),C[i],stroke=5,anchor="lm")
    return im
def quadro(t):
    b=next((b for b in bs if b["t0"]<=t<b["t1"]),bs[-1]); lt=t-b["t0"]; p=min(1,lt/(b["t1"]-b["t0"])); de=b.get("de",[.5,.5,1]); at=b.get("ate",[de[0],de[1],de[2]*1.05])
    k=ease(lt/b["cam"]) if b.get("cam") else p; cx,cy=[de[i]+(at[i]-de[i])*k for i in (0,1)]; z=de[2]*(at[2]/de[2])**k
    if b.get("cam"): z*=1+.012*p
    w,h=1/z,1/z; x0=min(max(cx-w/2,0),1-w); y0=min(max(cy-h/2,0),1-h); key=b["img"]
    if b.get("troca") and lt>=b["troca"][1]: key=b["troca"][0]
    im=img(key).resize((W,H),Image.BICUBIC,box=(x0*2880,y0*1620,(x0+w)*2880,(y0+h)*1620)); P=lambda x,y:((x-x0)/w*W,(y-y0)/h*H)
    if b.get("troca"): a=1-min(1,abs(lt-b["troca"][1])/.28); im=Image.blend(im,Image.new("RGB",(W,H)),a) if a>0 else im
    if b.get("escuro"): im=Image.blend(im,Image.new("RGB",(W,H),(8,8,20)),b["escuro"])
    for q_,f_ in (("placa",quadro12),("cartao",cartao),("fim",fim)):
        if b.get(q_): im=f_(im,b,lt); return Image.blend(im,Image.new("RGB",(W,H)),1-lt/.25) if lt<.25 else im
    dr=ImageDraw.Draw(im); T=b.get("timer",0); rest=T-(t-b["tq"]) if T and t>=b["tq"] else None
    L=b.get("letras")
    if L:
        dv=b["tq"]-b["t0"]
        for i,(x,y) in enumerate(L):
            X_,Y=P(x,y); ok=b.get("certa")==i; r=36; sw=(b.get('quem')==i) or (rest is not None and int((T-rest)*2)%len(L)==i)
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
if CMD=="plano":
    vozes(); tempos(); audio(); json.dump({"dur":round(D-.4,3),"bs":bs},open(f"{d}/plano.json","w"),indent=1); print(f"duração {int(D//60)}:{int(D%60):02d} ({D:.1f} s), {len(bs)} batidas, {len(set(b['img'] for b in bs))} cenas")
else:
    P_=json.load(open(f"{d}/plano.json")); bs=P_["bs"]; D=P_["dur"]
def grava(a,f,saida):
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",saida],stdin=subprocess.PIPE)
    for k in range(a,f): p.stdin.write(quadro(k/FPS).tobytes())
    p.stdin.close(); p.wait()
if CMD=="quadros": grava(int(sys.argv[3]),int(sys.argv[4]),sys.argv[5])
if CMD=="folha":   # um quadro por batida (a 80%); argumento extra = faixa de batidas a:b ou tempos
    x=sys.argv[4] if len(sys.argv)>4 else ""; sel=bs[slice(*[int(v) for v in x.split(":")])] if ":" in x else bs
    ts=[float(v) for v in x.split(",")] if x and ":" not in x else [b["t0"]+(b["t1"]-b["t0"])*.82 for b in sel]; c=5; S=Image.new("RGB",(c*400,-(-len(ts)//c)*225))
    for i,q in enumerate(ts):
        f=quadro(q).resize((400,225)); ImageDraw.Draw(f).text((4,2),str(bs.index(sel[i]) if ":" in x or not x else q),fill=(255,0,255),font_size=20); S.paste(f,(i%c*400,i//c*225))
    S.save(sys.argv[3],quality=86); print(len(ts),"quadros")
