import json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/pw/kok/kokoro-v1.0.onnx", "/home/claude/pw/kok/voices-v1.0.bin")
F = [("hook","Don't do it. Don't."),("late","Too late. You yawned."),("have","Now I have to."),("tired","I wasn't even tired."),("guard","I was guarding the snacks."),("study","In 2008, scientists in London yawned at twenty-nine dogs."),("back","Twenty-one yawned back."),("fake","Fake mouth moves? Didn't work."),("real","It has to be a real yawn, from someone like you."),("stop","So stop looking at me like that."),("end","Because if you yawn again.")]
GAP = {"hook":0.15,"late":0.08,"have":0.12,"tired":0.06,"guard":0.12,"study":0.06,"back":0.12,"fake":0.12,"real":0.12,"stop":0.08,"end":0.0}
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
sf.write("voz.wav",v,sr); json.dump(dict(total=total,frases=frases,palavras=palavras,ep=60),open("tempos.json","w"),indent=0)
print("total",total,"palavras",len(palavras),"w/s",round(len(palavras)/(frases[-1]['t1']-frases[0]['t0']),2))
for f in frases: print(f["k"],f["t0"],f["t1"])
