# Voz (Kokoro, local e grátis) frase a frase, com tempo de cada palavra. python3 voz.py <ep>
import json, sys, re, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ID=sys.argv[1]; R=json.load(open("roteiros.json"))[ID]; K=os.environ.get("KOK","/home/claude/kok")
k=Kokoro(f"{K}/kokoro-v1.0.onnx",f"{K}/voices-v1.0.bin"); sr=24000; t=0.10; out=[np.zeros(int(t*sr),np.float32)]; pres=[]; fr=[]; pal=[]
def syl(w):
    w=re.sub(r"[^a-z0-9]","",w.lower()); n=len(re.findall(r"[aeiouy]+",w)) or 1
    if w.endswith("e") and n>1 and not w.endswith("le"): n-=1
    if w.isdigit(): n=len(w)*1.6
    return n
for key,txt,say,sp,gap in R["frases"]:
    a,_=k.create(say or txt,voice=R.get("voz","am_puck"),speed=sp,lang="en-us",trim=False); a=a.astype(np.float32)
    env=np.convolve(np.abs(a),np.ones(240)/240,"same"); on=np.where(env>0.006)[0]; i0=max(0,on[0]-120); pre=a[max(0,i0-1600):i0]; a=a[i0:min(len(a),on[-1]+700)]  # pre: a 1ª consoante, que fica antes do limiar
    d=len(a)/sr; ws=txt.split(); L=[syl(w)+0.35+(0.9 if re.search(r"[.,!?:]$",w) and i<len(ws)-1 else 0) for i,w in enumerate(ws)]; S=sum(L); u=t
    for w,l in zip(ws,L): pal.append(dict(w=w,t0=round(u,3),t1=round(u+d*l/S,3),k=key)); u+=d*l/S
    fr.append(dict(k=key,t0=round(t,3),t1=round(t+d,3),txt=txt)); pres.append((sum(map(len,out)),pre)); out+= [a,np.zeros(int(gap*sr),np.float32)]; t+=len(a)/sr+int(gap*sr)/sr
v=np.concatenate(out)
for i,q in pres:
    q=q[-min(len(q),i):]; v[i-len(q):i]+=q*np.minimum(1,np.arange(len(q))/240)
d=f"ep/{ID}"; os.makedirs(d,exist_ok=True); sf.write(f"{d}/voz.wav",v,sr); json.dump(dict(total=round(len(v)/sr,3),frases=fr,palavras=pal),open(f"{d}/tempos.json","w"),indent=0)
print(ID,"total",round(len(v)/sr,2),"palavras",len(pal),"p/s",round(len(pal)/(len(v)/sr),2)); [print(" ",f["k"],f["t0"],f["t1"],f["txt"]) for f in fr]
