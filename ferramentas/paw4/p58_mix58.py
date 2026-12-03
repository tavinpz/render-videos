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
sw=fade(norm(load(Y+"door.mp3",4.36,4.52)),0.003,0.05)   # clique curto (trinco)
put(sw,0.0,0.6); put(sw,wt("dark",r"out")-0.02,0.6)
put(b2,wt("know",r"exactly")-0.6,0.0)
chew=fade(norm(load(Y+"whimper.mp3",14.8,15.3)),0.01,0.1)
put(wh,fr["leave"]["t0"]+0.5,0.25)
for i,dt in enumerate([0,0.3,0.6,0.9]): put(norm(load(R+f"footstep0{i%4}.ogg")),fr["cantsee"]["t0"]+dt,0.18)
pop=norm(load(S+"foley/pop-1.mp3"))
for t in [fr["watched"]["t0"],fr["study"]["t0"],wt("more",r"food")]: put(pop,t,0.15)
# música: trecho cheio da faixa, 10 dB abaixo da voz quando há fala, ~5 dB abaixo nas pausas
m=load(Y+"music.mp3",40.0,40.0+tot+0.5)[:N]; m=np.pad(m,(0,max(0,N-len(m))))
rms=lambda x: np.sqrt((x**2).mean()+1e-12)
e=np.convolve(np.abs(v),np.ones(int(0.12*SR))/int(0.12*SR),"same"); act=e>0.03
rv=rms(v[act]); m=m/rms(m)*rv
g=np.where(act,10**(-10/20),10**(-3.5/20)).astype(np.float32); g=np.convolve(g,np.ones(int(0.15*SR))/int(0.15*SR),"same")
m*=g; m[:int(0.05*SR)]*=np.linspace(0,1,int(0.05*SR)); m[-int(0.3*SR):]*=np.linspace(1,0.6,int(0.3*SR))
mix=v+m+fx
sf.write("mix58.wav",(mix/np.abs(mix).max()*0.9).astype(np.float32),SR)
print("ok")
