import json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/pw/kok/kokoro-v1.0.onnx", "/home/claude/pw/kok/voices-v1.0.bin")
F = [("lights","Lights off. Rules off."),("leave","You said leave it."),("left","I left it."),("watched","I watched you watch me."),
     ("dark","Then the light went out."),("cantsee","You can't see me."),("this","So you can't see this."),("study","In 2013, scientists in Germany tested it."),
     ("more","Dogs took forbidden food way more in the dark."),("bad","Not because we're bad."),("know","Because we know exactly what you can see."),
     ("yours","So, was that sausage yours?"),("end","Lights off.")]
GAP = {"lights":0.12,"leave":0.08,"left":0.1,"watched":0.1,"dark":0.1,"cantsee":0.08,"this":0.12,"study":0.06,"more":0.12,"bad":0.06,"know":0.12,"yours":0.14,"end":0.0}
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
sf.write("voz.wav",v,sr); json.dump(dict(total=total,frases=frases,palavras=palavras,ep=58),open("tempos.json","w"),indent=0)
print("total",total,"palavras",len(palavras),"w/s",round(len(palavras)/(frases[-1]['t1']-frases[0]['t0']),2))
for f in frases: print(f["k"],f["t0"],f["t1"])
