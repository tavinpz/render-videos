"""abre2.py <pacote.bin> <mod> <LISTA> <pasta>: abre o pacote [[título,bytes],...] do Flow, põe NN.jpg por caso (versões extras NN_2.jpg) e faz as folhas com régua"""
import sys,json,os,subprocess,io
from PIL import Image
b=open(sys.argv[1],'rb').read(); k=b.index(b'\n'); H=json.loads(b[:k]); p=k+1; L=getattr(__import__(sys.argv[2]),sys.argv[3]); d=sys.argv[4]; os.makedirs(d+'/br',exist_ok=True)
T={c[4].split('.')[0]:i for i,c in enumerate(L,1)}; V={}
for t,n in H:
    i=T[t]; V[i]=V.get(i,0)+1; im=Image.open(io.BytesIO(b[p:p+n])).convert('RGB'); p+=n; im.save(f"{d}/br/{i:02d}{'' if V[i]==1 else '_%d'%V[i]}.jpg",quality=95)
print('casos',len(V),'faltam',[i for i in range(1,len(L)+1) if i not in V],'extras',{i:v for i,v in V.items() if v>1})
subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/regua_px.py',d+'/br',','.join(f'{i}:{i}' for i in sorted(V)),d+'/g'],check=True)
