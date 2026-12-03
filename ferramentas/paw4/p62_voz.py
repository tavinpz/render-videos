import json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/pw/kok/kokoro-v1.0.onnx", "/home/claude/pw/kok/voices-v1.0.bin")
F = [("hook","I know exactly how long you were gone."),("t30","Thirty minutes? Small wag."),("t2","Two hours? Full body wiggle."),("study","Swedish scientists timed it in 2011."),("end","So. How long this time?")]
GAP = {"hook":0.12,"t30":0.10,"t2":0.12,"study":0.12,"end":0.0}
sr=24000; t=0.30; out=[np.zeros(int(0.30*sr))]; frases=[]; palavras=[]
for key,txt in F:
    a,sr = k.create(txt, voice="am_puck", speed=1.12, lang="en-us")
    on=np.abs(a)>0.015; i=max(0,np.argmax(on)-int(0.01*sr)); j=len(a)-np.argmax(on[::-1])+int(0.02*sr); a=a[i:j]
    d=len(a)/sr; frases.append(dict(k=key,t0=round(t,3),t1=round(t+d,3),txt=txt))
    ws=txt.split(); L=sum(len(re.sub(r"[^\w']","",w))+1 for w in ws); u=t
    for w in ws:
        dw=d*(len(re.sub(r"[^\w']","",w))+1)/L; palavras.append(dict(w=w,t0=round(u,3),t1=round(u+dw,3),k=key)); u+=dw
    out.append(a); g=GAP[key]; out.append(np.zeros(int(g*sr))); t+=d+g
v=np.concatenate(out); tail=0.35; v=np.concatenate([v,np.zeros(int(tail*sr))]); total=round(len(v)/sr,3)
sf.write("voz.wav",v,sr); json.dump(dict(total=total,frases=frases,palavras=palavras,ep=62),open("tempos.json","w"),indent=0)
print("total",total,"palavras",len(palavras),"w/s",round(len(palavras)/(frases[-1]['t1']-frases[0]['t0']),2))
for f in frases: print(f["k"],f["t0"],f["t1"])
