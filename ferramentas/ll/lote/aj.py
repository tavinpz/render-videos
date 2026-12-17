"""aj.py: grava ajustes em px da captura 1456x819. uso: from aj import A; A(id,{n:(xs,ytopos,foco,zoom,raio[,foco2[,extra]])})"""
import json,os
def A(i,D):
    p=f'/home/claude/ll/ajuste_{i}.json'; J=json.load(open(p)) if os.path.exists(p) else {}
    w,h=1456,819
    for n,t in D.items():
        xs,ys,fo,zf,ra=t[:5]; f2=t[5] if len(t)>5 else None
        J[str(n)]=[[x/w for x in xs],[y/h for y in ys],[fo[0]/w,fo[1]/h],zf,ra,[f2[0]/w,f2[1]/h] if f2 else None,t[6] if len(t)>6 else {}]
    json.dump(J,open(p,'w'))
