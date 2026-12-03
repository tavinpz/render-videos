import json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/pw/kok/kokoro-v1.0.onnx", "/home/claude/pw/kok/voices-v1.0.bin")
F = [("hook","Who. Is. That."),("smell","You smell like another dog."),("pet","You touched it. With my hand."),("count","I counted. Eleven pats."),("mine","I get nine."),("push","So I push in. Right here."),("study","In 2014, scientists made owners pet a fake dog."),("most","Seventy-eight percent of dogs pushed in."),("snap","One in four snapped at it."),("fake","It was a toy. Didn't matter."),("end","So I'll ask again. Who is that?")]
GAP = {"hook":0.15,"smell":0.10,"pet":0.10,"count":0.08,"mine":0.14,"push":0.12,"study":0.06,"most":0.10,"snap":0.12,"fake":0.12,"end":0.0}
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
sf.write("voz.wav",v,sr); json.dump(dict(total=total,frases=frases,palavras=palavras,ep=61),open("tempos.json","w"),indent=0)
print("total",total,"palavras",len(palavras),"w/s",round(len(palavras)/(frases[-1]['t1']-frases[0]['t0']),2))
for f in frases: print(f["k"],f["t0"],f["t1"])
