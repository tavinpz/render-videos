import json, subprocess, numpy as np, soundfile as sf, re
SR=48000; Y="/home/claude/pw/yt/"
T=json.load(open("tempos.json")); tot=T["total"]; fr={f["k"]:f for f in T["frases"]}
def load(p, a=None, b=None):
    cmd=["ffmpeg","-v","error"]+(["-ss",str(a)] if a is not None else [])+(["-t",str(b-a)] if b is not None else [])+["-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"]
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).copy()
def fade(x,i=0.01,o=0.05):
    n=len(x); fi=int(i*SR); fo=int(o*SR); x[:fi]*=np.linspace(0,1,fi); x[n-fo:]*=np.linspace(1,0,fo); return x
def norm(x,peak=1.0): return x/(np.abs(x).max()+1e-9)*peak
def wt(k,rx):
    for w in T["palavras"]:
        if w["k"]==k and re.search(rx,w["w"]): return w["t0"]
    return fr[k]["t0"]
N=int(tot*SR); fx=np.zeros(N,np.float32)
def put(sig,t,g):
    i=max(0,int(t*SR)); j=min(N,i+len(sig))
    if i<N: fx[i:j]+=sig[:j-i]*g
voz=load("voz.wav"); voz=norm(voz,0.9); v=np.zeros(N,np.float32); v[:min(N,len(voz))]=voz[:N]
knock=fade(norm(load(Y+"knock.mp3",2.68,3.32)))
door=fade(norm(load(Y+"door.mp3",3.40,4.25)),0.02,0.2)
b1=fade(norm(load(Y+"bark.mp3",33.30,33.78))); b2=fade(norm(load(Y+"bark.mp3",45.62,46.08)))
wh=fade(norm(load(Y+"whimper.mp3",9.20,10.15)),0.02,0.25)
R="/home/claude/pw/ken/Audio (295 files)/RPG sounds (50 sounds)/"; S="/home/claude/pw/sfx/sounds/"
put(knock,0.0,0.75); put(knock,wt("open",r"knocked")-0.3,0.65); put(knock,tot-0.66,0.7)
put(door,wt("open",r"opened")-0.05,0.45)
put(b1,wt("warn",r"warned")+0.02,0.55); put(b2,wt("warn",r"Twice")+0.02,0.6)
put(b1,wt("nothing",r"bark"),0.5); put(b2,wt("nothing",r"^nothing,?$"),0.5)
put(wh,fr["fine"]["t0"]+0.05,0.45)
for i,dt in enumerate([0,0.28,0.56]): put(norm(load(R+f"footstep0{i}.ogg")),wt("steps",r"Footsteps")+dt,0.22)
pop=norm(load(S+"foley/pop-1.mp3"))
for t in [fr["houses"]["t0"],wt("steps",r"Footsteps"),fr["hz"]["t0"]]: put(pop,t,0.15)
# música: trecho cheio da faixa, 10 dB abaixo da voz quando há fala, ~5 dB abaixo nas pausas
m=load(Y+"music.mp3",17.0,17.0+tot+0.5)[:N]; m=np.pad(m,(0,max(0,N-len(m))))
rms=lambda x: np.sqrt((x**2).mean()+1e-12)
e=np.convolve(np.abs(v),np.ones(int(0.12*SR))/int(0.12*SR),"same"); act=e>0.03
rv=rms(v[act]); m=m/rms(m)*rv
g=np.where(act,10**(-10/20),10**(-3.5/20)).astype(np.float32); g=np.convolve(g,np.ones(int(0.15*SR))/int(0.15*SR),"same")
m*=g; m[:int(0.05*SR)]*=np.linspace(0,1,int(0.05*SR)); m[-int(0.3*SR):]*=np.linspace(1,0.6,int(0.3*SR))
mix=v+m+fx
sf.write("mix2.wav",(mix/np.abs(mix).max()*0.9).astype(np.float32),SR)
print("ok")
