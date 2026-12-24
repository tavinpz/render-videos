# Som: voz + trilha CC0 (com abaixamento sob a voz) + efeitos gravados CC0 no tempo das palavras. python3 mix.py <ep>
import json,sys,subprocess,numpy as np,os
from scipy.signal import butter,sosfilt
SR=48000; ID=sys.argv[1]; A="/home/claude/ext/alv/sfx/"; S="/home/claude/ext/sfx/sounds/"; K=S+"soundkit/sfx/"; B=S+"soundkit/music-beds/"; D=S+"lavender-cc0-sounds/MissLavs Sounds/"; R=S+"redeclipse-ambience/"
T=json.load(open(f"ep/{ID}/tempos.json")); tot=T["total"]; N=int(tot*SR); C={}
def load(p,a=0,d=None):
    k=(p,a,d)
    if k not in C: C[k]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(a)]+(["-t",str(d)] if d else [])+["-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    assert len(C[k]),p
    return C[k]
def w(k):
    if isinstance(k,(int,float)): return k
    k,_,i=k.partition("#"); ws=[x for x in T["palavras"] if x["k"]==k]; return ws[min(len(ws)-1,int(i or 0))]["t0"]
fx=np.zeros((N,2),np.float32)
def put(p,at,db=-14,off=0,a=0,d=None,pan=0,fi=.004,fo=.05):
    x=load(p,a,d).copy(); x/=np.abs(x).max()+1e-9; n=len(x); f=min(n,int(fi*SR)); o=min(n,int(fo*SR)); x[:f]*=np.linspace(0,1,f)[:,None]; x[n-o:]*=np.linspace(1,0,o)[:,None]
    x*=10**(db/20); x[:,0]*=min(1,1-pan); x[:,1]*=min(1,1+pan); i=max(0,int((w(at)+off)*SR)); j=min(N,i+n)
    if i<N: fx[i:j]+=x[:j-i]
def bed(p,at,fim,db=-26,a=0):
    t0=w(at) if at!=0 else 0; t1=w(fim) if fim!=-1 else tot; x=load(p); L=x
    while len(L)<(t1-t0)*SR+a*SR: L=np.concatenate([L,x])
    L=L[int(a*SR):int(a*SR)+int((t1-t0)*SR)].copy(); L/=np.abs(L).max()+1e-9; o=min(len(L)//2,int(.25*SR)); L[:o]*=np.linspace(0,1,o)[:,None]; L[-o:]*=np.linspace(1,0,o)[:,None]; i=int(t0*SR); fx[i:i+len(L)]+=(L*10**(db/20))[:N-i]
W=[K+"air-whoosh.wav",K+"quick-air-whoosh.wav",K+"fast-cloth-whoosh.wav",A+"whoosh/"+sorted(f for f in os.listdir(A+"whoosh") if f.startswith("swish"))[0],A+"whoosh/"+sorted(f for f in os.listdir(A+"whoosh") if f.startswith("swish"))[3],K+"light-rope-whoosh.wav"]
def cuts(*ks,db=-23):
    for i,k in enumerate(ks): put(W[i%len(W)],k,db,off=-.27)
def steps(p,at,n,dt,db=-22,off=0):
    for i in range(n): put(p.replace("$",str(i%4)),at,db-(i%2)*2,off=off+i*dt)
bark=lambda at,off=0,db=-11,a=5.95,d=.42: put(D+"angerdog3.ogg",at,db,off=off,a=a,d=d,fi=.01,fo=.08)
grr=lambda at,off=0,db=-15,d=1.2: put(D+"angerdog1.ogg",at,db,off=off,a=5.2,d=d,fi=.08,fo=.2)
pop=lambda at,db=-14,off=0: put(K+"clean-mouth-pop.wav",at,db,off=off)
shut=lambda at,db=-14,off=0: put(K+"camera-shutter-snap.wav",at,db,off=off)
cheer=lambda at,d,db=-15,off=0: put(K+"stadium-crowd-applause.wav",at,db,off=off,d=d,fi=.12,fo=.4)
clap=lambda at,d=2.5,db=-17,off=0: put(K+"crowd-clapping.wav",at,db,off=off,d=d,fi=.08,fo=.4)
boom=lambda at,db=-12,off=0: put(K+"distant-bass-boom.wav",at,db,off=off)
WIND=R+"eerie_wind.ogg"; CT=A+"footsteps/concrete-00$.wav"; SN=A+"footsteps/snow-00$.wav"; GR=A+"footsteps/grass-00$.wav"; WD=A+"footsteps/wood-00$.wav"
if ID=="pw063":
    M=("flowerbed-fields.mp3",0); put(A+"impact/glass-light-001.wav",.12,-14); put(A+"foley/creak-2.wav",.15,-17); put(A+"impact/metal-light-002.wav",.72,-13); steps(WD,1.4,5,.24,-19)
    cuts("hook2","yard","week","parcel","police","star","medal","win","win#9","plates","end"); steps(CT,"hook2",8,.17,-17); put(K+"magical-appearance-poof.wav","glass#1",-13,off=-.05); steps(CT,"yard",6,.3,-15); put(A+"paper/paper-01.wav","ransom",-13); bed(A+"ambience/rain.wav","arrest","nocup",-20); put(A+"mechanical/lock-open-01.wav","arrest#3",-12); put(A+"foley/creak-1.wav","nocup",-17)
    steps(CT,"week",10,.32,-22); bark("name#4",-.02,-10); steps(GR,"bush",13,.16,-16); grr("bush#4",0,-20); put(A+"paper/paper-02.wav","parcel#3",-14); put(K+"paper-rip.wav" if os.path.exists(K+"paper-rip.wav") else A+"paper/paper-04.wav","tear#1",-10); put(K+"magic-shimmer-burst.wav","gold",-11); boom("gold",-14); steps(WD,"police",5,.17,-16); put(A+"impact/wood-hit-01.wav","police#5",-11); boom("police#11",-13); put(K+"cartoon-ui-cancel.wav","police#11",-20)
    [shut("star",-16,.2+i*.31) for i in range(6)]; clap("star",1.6,-20); put(A+"impact/metal-light-001.wav","medal#3",-12); put(A+"impact/wood-hit-02.wav","medal#5",-11); [put(A+f"impact/tin-medium-00{i%5}.wav","medal#6",-15,off=.42+i*.075) for i in range(9)]; cheer("win",3.0,-13); clap("win#9",1.6,-15); put(A+"door/open-2.wav","win#9",-13); [put(A+"foley/"+f,"plates",-17,off=o) for f,o in [("dishes-01.wav",.1),("dishes-03.wav",.7)]]; [put(A+f"water/slime-0{i+1}.wav","plates",-18,off=.25+i*.28) for i in range(4)]; steps(GR,"end#6",9,.16,-17); bark("end#10",.35,-12)
if ID=="pw064":
    M=("emotional-piano.mp3",0); bed(WIND,0,"drive",-23); steps(SN,.2,8,.45,-14); cuts("drive","gas","search","leave","west","rivers","rivers#2","fed","winter","six","isnt","bed","end"); bed(R+"fire_loop.ogg","drive","gas",-29); put(A+"mechanical/gear-ratchet.wav","drive",-20); bark("gas",.05,-10); bark("gas#5",.0,-9,a=6.0); grr("gas#3",0,-14,1.5); bark("gas#8",.1,-13); steps(GR,"gas#6",9,.1,-16)
    [put(K+"fail-party-horn-wah-wah.wav","search",-99) for _ in range(1)]; put(A+"foley/creak-2.wav","leave",-19); steps(GR,"west",6,.26,-17); [put(A+f"water/splash-0{i+1}.wav","rivers",-14,off=i*.24) for i in range(4)]; steps(GR,"rivers#2",9,.11,-17); bed(R+"fire_loop.ogg","fed","winter",-19); steps(GR,"fed#3",5,.24,-17); bed(WIND,"winter","six",-21,3); steps(SN,"winter",6,.38,-14); steps(CT,"six",7,.27,-18); put(A+"impact/bell-heavy-001.wav","six",-24); pop("isnt",-14,.3); steps(CT,"isnt",4,.4,-20)
    put(A+"door/open-1.wav","bed",-14); steps(WD,"bed",8,.12,-13); put(A+"foley/cloth-1.wav","bed",-10,off=1.5); put(A+"foley/creak-3.wav","bed",-15,off=1.55); bark("bed",1.75,-13); put(A+"foley/cloth-2.wav","side",-17,off=.3); bark("end#10",.35,-13)
if ID=="pw065":
    M=("orchestral-ending.mp3",0); cheer(.02,2.5,-15); bed(WIND,"hook2","nome",-21); steps(SN,"hook2",20,.17,-15); bark("hook2#2",0,-15); cuts("hook2","nome#2","nome#7","planes","planes#5","worst","balto","fame","fame#2","togo76","some","some#5","end"); bed(WIND,"nome","nome#2",-30); put(A+"body/cough-01.wav","nome#4",-15); put(A+"body/cough-02.wav","nome#5",-18,off=.25); put(A+"paper/paper-02.wav","nome#7",-16); put(A+"impact/wood-hit-01.wav","nome#11",-13,off=.1)
    bed(WIND,"planes","planes#5",-21,8); steps(SN,"planes#5",7,.15,-14); bark("planes#5",.1,-13); boom("old",-14); pop("old#2",-14); bed(WIND,"sea","crack",-20,14); boom("sea#8",-12); steps(SN,"way",8,.16,-15); [put(A+f"break/rock-breaking-0{i%3+1}.wav","crack",-8,off=.5+i*.3) for i in range(4)]; [put(A+f"impact/glass-heavy-00{i}.wav","crack",-14,off=.55+i*.33) for i in range(3)]; boom("crack#2",-9); put(A+"water/splash-04.wav","crack",-12,off=1.2)
    cheer("balto",2.4,-14); steps(SN,"balto",12,.17,-18); [shut("fame",-15,.28+i*.13) for i in range(3)]; put(A+"paper/book-flip-1.wav","fame#1",-10,off=-.1); put(A+"impact/wood-hit-02.wav","fame#1",-12,off=.18); clap("togo76#3",1.7,-19); cheer("some",1.6,-19); steps(SN,"some",8,.16,-17); bed(WIND,"some#5","end",-21,20); steps(SN,"some#5",9,.17,-16); bark("end#4",.02,-12); bark("end#6",.02,-10,a=6.3)
if ID=="pw066":
    M=("summer-memories.mp3",0); [put(A+f"foley/cloth-{i%4+1}.wav",.05,-13,off=i*.11) for i in range(6)]; [pop(.1,-18,i*.06) for i in range(6)]; cuts("hook#8","swiss","burrs","burrs#8","most","scope","hooks#6","idea","laugh","cotton","cotton#3","years","words","today","moon","end"); boom("hook#8",-13); steps(GR,"swiss",8,.3,-19); put(A+"creature/ooh.wav","burrs#4",-16); [put(A+f"foley/cloth-{i%4+1}.wav","burrs#8",-15,off=i*.27) for i in range(7)]; put(K+"quick-air-whoosh.wav","most#6",-12); put(A+"foley/glass-01.wav","scope#3",-14); put(A+"mechanical/metal-click.wav","scope#5",-15); put(K+"glassy-reverse-sweep.wav","hooks",-20); boom("hooks#3",-15); put(A+"misc/spring-02.wav","hooks#10",-15); put(K+"glass-ding.wav","idea#3",-11)
    put(S+"sound-cc0/wahaha.wav","laugh",-12); put(S+"sound-cc0/wahaha.wav","laugh",-16,off=.35,pan=.5); put(S+"lavender-cc0-sounds/Micro Pack - MadameBerry - Stream Noises/Madameberry - Laugh.wav","laugh",-99); put(K+"paper-rip.wav" if os.path.exists(K+"paper-rip.wav") else A+"paper/paper-04.wav","cotton",-11,off=.38); put(A+"mechanical/gear-clockwork.wav","cotton#3",-13); [put(A+f"impact/metal-hit-0{i+1}.wav","cotton#3",-13,off=.2+i*.34) for i in range(4)]; put(A+"mechanical/clock-tick-tock.wav","years",-13,d=1.5); steps(A+"paper/paper-01.wav","years",3,.4,-20); [put(A+"impact/wood-light-00%d.wav"%i,k,-13) for i,k in enumerate(["words#6","words#7"])]; put(A+"foley/cloth-belt.wav","velcro",-7,off=-.35); boom("velcro",-9); [pop(k,-12) for k in ["today#4","today#6","today#9"]]; [put(A+"explosion/low-frequency-explosion-000.wav","moon",-9,off=.6+i*.7) for i in range(2)]; bed(R+"fire_loop.ogg","moon#2","moon#7",-13); bark("end#6",.45,-11)
if ID=="pw067":
    M=("prairie-nights.mp3",0); put(A+"foley/cloth-2.wav",.05,-13); boom(.25,-15); cuts("hook#8","hook#10","hook#12","stray","stray#8","name","ship","ship#6","officer","stays","gas","spy","bite","sarge","battles","end"); put(A+"paper/book-flip-1.wav","hook#8",-12); put(A+"foley/wood-01.wav","hook#10",-10,off=.4); put(A+"water/water-01.wav" if os.path.exists(A+"water/water-01.wav") else A+"ambience/water-01.wav","hook#13",-19,d=1.1); steps(CT,"stray",12,.31,-19); [pop(k,-14) for k in ["stray#8","stray#10","stray#12"]]; bark("name#4",.15,-11); bed(A+"ambience/water-03.wav","ship","ship#6",-17); put(K+"horn-fail-wah-wah-low.wav","ship",-99); put(A+"foley/creak-2.wav","ship#6",-14); put(A+"foley/creak-1.wav","ship#10",-16); put(A+"creature/ooh.wav","officer#4",-14); boom("officer#8",-12)
    put(A+"foley/cloth-3.wav","salute#2",-14); put(K+"finger-snap.wav","salute#6",-12); boom("salute#6",-10); clap("stays",1.0,-17); bed(R+"war_distant.ogg","gas","sleep",-15,8); put(A+"body/nose.wav","gas#6",-10); put(A+"body/nose.wav","gas#8",-12); bed(R+"war_distant.ogg","sleep","spy",-22,20); put(A+"body/snore.wav","sleep",-13,off=.3); put(A+"body/snore.wav","sleep",-15,off=1.1,pan=.4); [bark("runs",.42+i*.52,-11 if i%2 else -13,a=[5.95,6.25][i%2]) for i in range(7)]; steps(WD,"runs",22,.17,-16); steps(GR,"spy",5,.3,-19); grr("spy#6",0,-11,1.6); put(A+"writing","spy",-99) if False else None
    put(A+"impact/punch-medium-001.wav","bite",-7,off=.28); grr("bite",.2,-11,.9); put(A+"creature/hurt-02.wav","bite",-11,off=.4); put(A+"creature/scream-01.wav","bite",-17,off=.7); clap("sarge#4",1.4,-15); boom("sarge#4",-12); [put(A+f"impact/metal-light-00{i%5}.wav","battles#4",-14,off=i*.11) for i in range(7)]; boom("battles",-13); steps(CT,"end",4,.3,-19); steps(CT,"end#6",7,.3,-12); steps(GR,"end#6",7,.3,-15); bark("end#12",.45,-11)
v,_=(lambda x:(x,0))(load(f"ep/{ID}/voz.wav")); v=v.copy(); hp=butter(2,80,"hp",fs=SR,output="sos"); v=sosfilt(hp,v,axis=0).astype(np.float32); v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
rms=lambda x:np.sqrt((x**2).mean()+1e-12); env=np.convolve(np.abs(v[:,0]),np.ones(int(.12*SR))/(.12*SR),"same"); act=env>.02; rv=rms(v[act]); v*=.14/rv
m=load(B+M[0]).copy(); 
while len(m)<N: m=np.concatenate([m,m])
m=m[int(M[1]*SR):int(M[1]*SR)+N].copy(); bl=int(1.5*SR); lv=np.array([rms(m[max(0,i-bl):i+bl]) for i in range(0,N,SR//4)]); lv=np.interp(np.arange(N),np.arange(0,N,SR//4),lv); m*=(.14/np.maximum(lv,lv.max()*.12)**.75*(lv.max()**-.25))[:,None]; m*=(.14/rms(m))
g=np.where(act,10**(-13/20),10**(-6/20)); g=np.convolve(g,np.ones(int(.3*SR))/(.3*SR),"same"); g[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR)); g[-int(.5*SR):]*=np.linspace(1,.25,int(.5*SR)); m*=g[:,None]
fx*=np.convolve(np.where(act,10**(-3/20),1.0),np.ones(int(.08*SR))/(.08*SR),"same")[:,None]; mix=v+m+fx; os.makedirs("/home/claude/w/out",exist_ok=True); t=f"/home/claude/w/out/{ID}.f32"; mix.astype(np.float32).tofile(t); o=f"/home/claude/w/out/{ID}.m4a"
af="acompressor=threshold=-16dB:ratio=2.2:attack=8:release=120,alimiter=limit=0.84:level=false"
def lufs(extra=""):
    r=subprocess.run(["ffmpeg","-hide_banner","-f","f32le","-ar",str(SR),"-ac","2","-i",t,"-af",af+extra+",ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; s=r[r.rindex("Integrated"):]; return float(s.split("I:")[1].split()[0]),float(s.split("Peak:")[-1].split()[0])
g0=-14-lufs()[0]; ex=f",volume={g0}dB,alimiter=limit=0.84:level=false"; g1=-14-lufs(ex)[0]; ex+=f",volume={g1}dB,alimiter=limit=0.86:level=false"
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",t,"-af",af+ex,"-c:a","aac","-b:a","192k",o],check=True); print(ID,"LUFS/pico",lufs(ex),"efeitos vs voz dB",round(20*np.log10(rms(fx)/rms(v)),1),"trilha",round(20*np.log10(rms(m)/rms(v)),1))
