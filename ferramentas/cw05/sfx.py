# Trilha e efeitos do Crosswind #05 (SR-71 e os Buick V8). Base: cw04/sfx.py. Uso: python3 ferramentas/cw05/sfx.py public/cw05
import numpy as np, wave, json, os, sys
from scipy.signal import lfilter
P=sys.argv[1]
T=json.load(open(os.path.join(P,'tempos.json')))
sr=48000; dur=T['total']; n=int(sr*dur); t=np.arange(n)/sr
rng=np.random.default_rng(5)
lp=lambda x,a: lfilter([a],[1,a-1],x)
out=np.zeros(n)
B={b['cena']:b for b in T['blocos']}
def ts(c,i,p=None):
    f=B[c]['falas'][i]; x=f['t']
    if p:
        k=f['txt'].lower().find(p.lower())
        if k>=0: x+=f['d']*k/(len(f['txt'])+1)
    return x
ini=lambda c: B[c]['ini']; fim=lambda c: B[c]['fim']
def soma(i0,x):
    if i0<0 or i0>=n: return
    k=min(len(x),n-i0); out[i0:i0+k]+=x[:k]
# pad grave por bloco
prog=[(55.0,82.41,110.0),(49.0,73.42,98.0),(58.27,87.31,116.54),(51.91,77.78,103.83)]
for k,b in enumerate(T['blocos']):
    a,z=b['ini'],b['fim']; i0,i1=int(a*sr),min(n,int(z*sr)+int(sr*0.6))
    tt=np.arange(i1-i0)/sr; env=np.minimum(1,tt/1.5)*np.minimum(1,(i1-i0-np.arange(i1-i0))/sr/1.0)
    seg=np.zeros(i1-i0)
    for j,f0 in enumerate(prog[k%4]):
        seg+=(0.045-0.011*j)*np.sin(2*np.pi*f0*tt+0.6*np.sin(2*np.pi*0.2*tt+j))+0.009*np.sin(2*np.pi*f0*2.003*tt)
    out[i0:i1]+=seg*env
# V8 de escapamento aberto: rpm(t) -> pulsos de explosão (4 por volta), irregular (comando bravo)
def v8(a,z,rpm0,rpm1,g=.2,sub=0.0,ramp=None):
    i0=int(a*sr); m=int((z-a)*sr)
    if m<=0: return
    tt=np.arange(m)/sr; d=z-a
    k=np.clip(tt/(ramp if ramp else d),0,1); k=k*k*(3-2*k)
    rpm=rpm0+(rpm1-rpm0)*k+40*np.sin(2*np.pi*1.3*tt)
    f=rpm/60*4; ph=np.cumsum(f)/sr
    x=np.zeros(m)
    for h,amp in [(1,1),(0.5,.55),(2,.45),(3,.22),(1.5,.25)]: x+=amp*np.sin(2*np.pi*h*ph+rng.uniform(0,6))
    puls=(0.75+0.25*np.sin(2*np.pi*ph/4+1.3))  # cilindros desiguais
    ruido=lp(rng.standard_normal(m),0.25)*(0.4+0.6*np.clip((rpm-900)/4000,0,1))
    x=np.tanh((x*puls+ruido*1.2)*1.6)
    x=lp(x,0.35)
    env=np.minimum(1,tt/0.5)*np.minimum(1,(d-tt)/0.6)
    soma(i0,x*g*env)
# turbina: assobio subindo
def turbina(a,z,f0,f1,g=.06):
    i0=int(a*sr); m=int((z-a)*sr); tt=np.arange(m)/sr; k=np.clip(tt/(z-a),0,1)
    f=f0+(f1-f0)*k; ph=np.cumsum(f)/sr
    x=np.sin(2*np.pi*ph)*0.6+np.sin(2*np.pi*ph*1.51)*0.3+lp(rng.standard_normal(m),0.05)*2
    soma(i0,x*g*np.minimum(1,tt/0.8)*np.minimum(1,(z-a-tt)/0.8))
w=lp(rng.standard_normal(n),0.03); w/=np.abs(w).max()
def vento(a,z,g):
    msk=(t>=a)&(t<z+0.5); out[msk]+=w[msk]*g*np.minimum(1,(t[msk]-a)/1.0)*np.minimum(1,(z+0.5-t[msk])/1.0)
def whoosh(t0,d=.8,g=.32):
    m=int(d*sr); x=lp(rng.standard_normal(m),0.12); e=np.sin(np.pi*np.linspace(0,1,m))**3; soma(int(t0*sr),x*e/np.abs(x).max()*g)
def hit(t0,g=.6,f=55,ru=.3):
    m=int(.9*sr); tt=np.arange(m)/sr; soma(int(t0*sr),(np.sin(2*np.pi*f*tt*(1-0.35*tt))*np.exp(-tt*5)+ru*lp(rng.standard_normal(m),0.4)*np.exp(-tt*22))*g)
def bip(t0,g=.12):
    m=int(.06*sr); tt=np.arange(m)/sr; soma(int(t0*sr),np.sign(np.sin(2*np.pi*1200*tt))*np.exp(-tt*60)*g)
    x=lp(rng.standard_normal(int(.12*sr)),0.5); soma(int((t0+0.05)*sr),x*0.05*np.exp(-np.arange(len(x))/sr*30))
def tick(t0,g=.1,f=2600):
    m=int(.03*sr); tt=np.arange(m)/sr; soma(int(t0*sr),np.sin(2*np.pi*f*tt)*np.exp(-tt*220)*g)
def boom(t0,g=.9):  # o flash verde: estouro grave + sopro
    m=int(2.2*sr); tt=np.arange(m)/sr
    x=np.sin(2*np.pi*38*tt*(1-0.2*tt))*np.exp(-tt*2.2)+lp(rng.standard_normal(m),0.15)*np.exp(-tt*1.6)*1.4
    soma(int(t0*sr),x*g*np.minimum(1,tt*80))
def clank(t0,g=.6):
    m=int(.7*sr); tt=np.arange(m)/sr
    x=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d) for f,d in [(410,9),(987,14),(1530,18),(2210,25)])*0.5+rng.standard_normal(m)*np.exp(-tt*40)
    soma(int(t0*sr),x*g)
def gota(t0,g=.05):
    m=int(.08*sr); tt=np.arange(m)/sr; f=900+600*np.exp(-tt*40); soma(int(t0*sr),np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*50)*g)
# --- motores ---
g1=ts('gancho',1,'cart'); g2=ts('gancho',2)
v8(g1,g2,800,900,.10); v8(g2-0.3,fim('gancho')+0.3,900,4800,.30,ramp=1.8)
v8(ini('hotrod')+ts('hotrod',4)-ini('hotrod'),fim('hotrod'),900,1500,.07)
v8(ts('caminho',1),ts('caminho',3),1300,1400,.06)
p1=ts('partida',1); p3=ts('partida',3)
v8(ini('partida'),p1+0.8,800,900,.09); v8(p1+0.6,p3+1.5,1000,3200,.20,ramp=p3-p1); v8(p3+1.2,fim('partida')+0.3,3200,4850,.32,ramp=1.4)
turbina(ts('partida',3),fim('partida')+0.4,150,1200,.07)
v8(ini('teb'),fim('teb'),4600,4800,.16); turbina(ini('teb'),fim('teb'),1200,2600,.06)
s1=ts('solta',1,'Buicks out'); s2=ts('solta',2); s3=ts('solta',3); s4=ts('solta',4,'connecting')
v8(ini('solta'),s1+0.3,4800,4850,.26); v8(s1+0.25,s2,4800,900,.12,ramp=1.2)
v8(s3,s4+0.2,1200,6300,.34,ramp=3.0)
turbina(ini('solta'),fim('solta'),2600,3100,.07)
clank(s4,.7); clank(s4+0.18,.45); hit(s4,.9,45,.8)
v8(ts('depois',3),fim('depois')+0.3,4500,4800,.26)
v8(ini('final'),ts('final',2),1100,1200,.08)
turbina(ts('normal',1),fim('normal'),200,2400,.05); turbina(ts('j58',4),fim('j58'),300,2600,.05)
boom(ts('teb',2,'And you get'),1.0); hit(ts('teb',2,'And you get'),.9,40,.6)
vento(ini('fogo'),ts('fogo',2),.13)
for k in range(24): gota(ini('vazamento')+0.4+k*0.62+rng.uniform(0,.3),.06)
# ar comprimido (sopro contínuo) nas cenas de carrinho de ar
def sopro(a,z,g=.08):
    msk=(t>=a)&(t<z); x=rng.standard_normal(msk.sum()); x=x-lp(x,0.3); out[msk]+=x*g*np.minimum(1,(t[msk]-a)/0.8)*np.minimum(1,(z-t[msk])/0.8)
sopro(ts('ar',0)+1.0,fim('ar'),.05); sopro(ts('depois',2),ts('depois',3),.06)
# transições, impactos e rádio
for b in T['blocos'][1:]: whoosh(b['ini']-0.45)
for b in T['blocos']:
    for i,f in enumerate(b['falas'][1:]): hit(f['t'],.18,[95,85,105,80][i%4],.1)
hit(ini('titulo')+0.1,.6,70,.25)
for c,i,p in [('partida',0,'Engage'),('solta',1,'Buicks out')]: bip(ts(c,i,p)-0.08,.16)
for c,i,p,g_ in [('gancho',3,None,.8),('gancho',4,'reason',.7),('normal',5,'decision',.6),('j58',5,None,.7),('peso',0,"He didn't",.7),('ar',1,"couldn't",.7),('ar',2,'four',.5),
  ('hotrod',2,None,.6),('hotrod',3,'More than six',.6),('caminho',3,'locks',.6),('caminho',5,None,.5),('fogo',0,'catch',.8),('fogo',3,'nightmare',.6),('teb',5,None,.6),('solta',2,'Supposed',.7),('depois',1,'Chevy',.5),('vazamento',2,None,.7),('final',2,None,.7)]:
    hit(ts(c,i,p),g_,52,.5)
for k in range(32): tick(ts('j58',4)+k*0.05,.05)
for k in range(16): tick(ts('teb',4,'ticked')+k*0.18,.08,1900)
out=np.tanh(out*1.1)*0.7
wv=wave.open(os.path.join(P,'sfx.wav'),'wb');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((out*32767).astype(np.int16).tobytes());wv.close()
print('ok',round(dur,1))
