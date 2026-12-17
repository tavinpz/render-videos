"""Versão curta da metro_viral.py (mesmas fórmulas e metas de Short)."""
import sys,json,subprocess,numpy as np
from PIL import Image
v,w=sys.argv[1:3]; fps=30; W,H=90,160
F=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",v,"-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3).astype(np.int16)
n=len(F); dur=n/fps; d=np.abs(np.diff(F,axis=0)).mean(axis=(1,2,3)); k=7
med=np.array([np.median(d[max(0,i-3*k):i+3*k+1]) for i in range(len(d))]); ev=[];last=-10**9
for i in range(1,len(d)-1):
    if d[i]>=d[i-1] and d[i]>=d[i+1] and d[i]>max(2.2*med[i],med[i]+2.5,3.0) and i-last>=6: ev.append(i);last=i
held=d<.35; lg=cu=0
for h in held: cu=cu+1 if h else 0; lg=max(lg,cu)
e=subprocess.run(["ffmpeg","-nostats","-i",v,"-map","0:a:0","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; tail=e[e.rfind("Summary:"):]; g=lambda t:[float(l.split()[1]) for l in tail.splitlines() if l.strip().startswith(t)][0]
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",v,"-map","0:a:0","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout,np.int16).astype(np.float32)/32768; m=len(a)//800
db=20*np.log10(np.sqrt((a[:m*800].reshape(m,800)**2).mean(1)+1e-12)+1e-9); fala=np.percentile(db,80); ab=np.where(db>fala-15)[0]; low=db<fala-8; holes=[];i=6
while i<m-6:
    if low[i]:
        j=i
        while j<m-6 and low[j]: j+=1
        if j-i>=5: holes.append((round(i*.05,2),round((j-i)*.05,2),round(float(fala-db[i:j].mean()),1)))
        i=j
    else: i+=1
ws=json.load(open(w)); falado=sum(x["end"]-x["start"] for x in ws)
r=dict(dur=round(dur,1),eventos_10s=round(len(ev)/dur*10,1),parado_pct=round(held.mean()*100,1),maior_parada=round(lg/fps,2),voz_inicio=round(ab[0]*.05,2),lufs=g("I:"),lra=g("LRA:"),pico=g("Peak:"),buracos=holes,pal_s_falando=round(len(ws)/falado,2),loop=round(float(np.abs(F[-1]-F[0]).mean()),1))
print(r)
