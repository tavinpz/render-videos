# Trilha e efeitos do Crosswind #08 (MH370). Base: cw05/sfx.py. Uso: python3 ferramentas/qf32/sfx.py public/qf32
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
        seg+=(0.09-0.02*j)*np.sin(2*np.pi*f0*tt+0.6*np.sin(2*np.pi*0.2*tt+j))+0.009*np.sin(2*np.pi*f0*2.003*tt)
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
# --- cama: ruído de cabine grave contínuo (baixo) ---
cab=lp(rng.standard_normal(n),0.02); cab/=np.abs(cab).max(); out+=cab*0.10
# --- jato: drone de turbofan ---
def jato(a,z,g=.07,f=110):
    i0=int(a*sr); m=int((z-a)*sr)
    if m<=0: return
    tt=np.arange(m)/sr; x=lp(rng.standard_normal(m),0.08)*1.5+0.3*np.sin(2*np.pi*f*tt)+0.15*np.sin(2*np.pi*f*2.01*tt)
    soma(i0,x*g*np.minimum(1,tt/1.0)*np.minimum(1,(z-a-tt)/1.0))
def estalos(a,z,g=.05):  # fogo crepitando
    for k in range(int((z-a)*14)):
        t0=a+rng.uniform(0,z-a); m=int(.02*sr); soma(int(t0*sr),rng.standard_normal(m)*np.exp(-np.arange(m)/sr*300)*g*rng.uniform(.3,1))
    vento(a,z,g*1.2)
def chime(t0,g=.10):  # aviso genérico de cabine (não é o som real de nenhum fabricante)
    for k,f in enumerate([880,660]):
        m=int(.22*sr); tt=np.arange(m)/sr; soma(int((t0+k*0.24)*sr),np.sin(2*np.pi*f*tt)*np.exp(-tt*9)*g)
def ronco(a,z,g=.12):  # pneus na pista
    msk=(t>=a)&(t<z); x=lp(rng.standard_normal(msk.sum()),0.04); x/=np.abs(x).max()+1e-9
    out[msk]+=x*g*np.minimum(1,(t[msk]-a)/0.3)*np.clip((z-t[msk])/(z-a),0,1)
def sonar_ping(t0,g=.10,f=1450):
    m=int(1.6*sr); tt=np.arange(m)/sr; x=np.sin(2*np.pi*f*tt)*np.exp(-tt*3.2)+0.3*np.sin(2*np.pi*f*2*tt)*np.exp(-tt*6)
    soma(int(t0*sr),x*g)
def mar(a,z,g=.06):
    msk=(t>=a)&(t<z); x=lp(rng.standard_normal(msk.sum()),0.01); x/=np.abs(x).max()+1e-9
    out[msk]+=x*g*(0.7+0.3*np.sin(2*np.pi*0.12*t[msk]))
mar(ini('gancho'),ts('gancho',1),.10)
for k in range(6): sonar_ping(ini('gancho')+0.8+k*2.1,.07)
for k in range(7): bip(ts('gancho',2,'seven')+k*0.35,.08)
jato(ini('apagou'),fim('apagou'),.04,90)
for k in range(5): chime(ini('satelite')+3+k*7,.05)
for k in range(12): tick(ts('bto',1)+k*0.25,.06,3000)
for k in range(7): bip(ts('bto',4)+k*0.8,.10)
turbina(ini('setimo')+ts('setimo',3)-ini('setimo'),ts('setimo',4),900,200,.05)
mar(ini('agua'),fim('sonar'),.08)
for t0 in np.arange(ini('pinger')+0.5,fim('pinger')-4,1.0): sonar_ping(t0,.05,37500/40)
for t0 in np.arange(ini('sonar')+0.5,fim('frequencia'),2.4): sonar_ping(t0,.05)
mar(ini('fundo'),fim('robos'),.06)
for t0 in np.arange(ini('robos')+1,fim('robos'),3.0): sonar_ping(t0,.04,1800)
mar(ini('final'),fim('final'),.05)
for b in T['blocos'][1:]: whoosh(b['ini']-0.45)
for b in T['blocos']:
    for i,f in enumerate(b['falas'][1:]): hit(f['t'],.16,[95,85,105,80][i%4],.1)
for c,i,p,g_ in [('gancho',3,None,.7),('apagou',1,'silent',.7),('apagou',3,'beyond',.6),('satelite',4,'seven',.6),('norte_sul',1,None,.6),('bfo',5,'South',.8),('setimo',4,'silence',.8),('faixa',5,'band',.6),('destrocos',1,'flaperon',.7),('agua',0,None,.6),('pinger',3,None,.7),('frequencia',3,None,.6),('fundo',4,None,.6),('escala',4,'None',.7),('escala',5,None,.6),('porque',3,'right past',.8),('se_achar',3,'readable',.7)]:
    hit(ts(c,i,p),g_,52,.5)
out=np.tanh(out*1.1)*0.7
wv=wave.open(os.path.join(P,'sfx.wav'),'wb');wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((out*32767).astype(np.int16).tobytes());wv.close()
print('ok',round(dur,1))
