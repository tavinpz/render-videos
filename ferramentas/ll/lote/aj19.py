"""aj19.py: letras, zoom e círculo do ll019-millionaire em px da captura 1456x819; copia bruto/19_NN.jpg para cenas/ (1344x756)."""
import json, os, cv2
I='ll019-millionaire'; D=f'/home/claude/render-videos/public/ll/{I}'; B='/home/claude/ll/bruto'
A={
1:([335,587,850,1110],[250,195,160,185],(1165,330),1.35,235,None,{'cdx':-150,'cdy':190}),
2:([335,605,885,1140],[135,160,125,165],(335,490),1.35,200),
3:([310,600,870,1170],[75,105,125,100],(875,748),1.6,160,None,{'leg_topo':True,'cdy':-230}),
4:([295,585,875,1165],[160,150,135,168],(585,470),1.3,240),
5:([250,570,885,1200],[120,118,118,122],(993,290),2.0,70),
6:([258,573,880,1205],[112,95,112,118],(1185,545),1.9,140),
7:([250,565,892,1228],[180,150,170,168],(228,410),1.8,130),
8:([293,585,880,1170],[140,120,95,135],(555,385),1.12,115,(1185,380)),
9:([293,625,850,1185],[105,135,120,98],(1190,430),1.3,250),
14:([240,570,900,1230],[212,232,205,218],(570,620),1.5,200),
25:([405,625,845,1045],[195,185,178,192],(625,330),1.5,190),
}
def aj(t):
    w,h=1456,819; k=1.062; o=.029; xs,ys,fo,zf,ra=t[:5]
    r={"pos":[[x/w,round(max(.055,(y/h-.06-o)*k),3)] for x,y in zip(xs,ys)],"foco":[fo[0]/w,round((fo[1]/h-o)*k,3)],"zoomf":zf,"raio":ra}
    if len(t)>5 and t[5]: f2=t[5]; r["foco2"]=[f2[0]/w,round((f2[1]/h-o)*k,3)]; r["zoom"]=[(fo[0]+f2[0])/2/w,.5]
    else: r["zoom"]=list(r["foco"])
    if len(t)>6: r.update(t[6])
    return r
if __name__=="__main__":
    R=json.load(open(D+'/roteiro.json')); os.makedirs(D+'/cenas',exist_ok=True)
    for c in R['casos']:
        n=c['n']; c['img']=n; c.setdefault('pos',[[.15,.09],[.38,.09],[.62,.09],[.85,.09]])
        if n in A: c.update(aj(A[n]))
        p=f'{B}/19_{n:02d}.jpg'
        if os.path.exists(p):
            im=cv2.imread(p); cv2.imwrite(f'{D}/cenas/{n:02d}.jpg',cv2.resize(im,(1344,756),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,93])
    json.dump(R,open(D+'/roteiro.json','w'),ensure_ascii=False,indent=1); print('cenas',len(os.listdir(D+'/cenas')),'ajustes',len(A))
