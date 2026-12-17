"""monta public/ll/<id>/roteiro.json a partir das tabelas r1/r2"""
import sys, json, os
sys.path.insert(0,'/home/claude/ll')
import prompts
META={
"ll012-sisters":("r1","LL012","Which Two Are Sisters? 25 Family Riddles, 10 Seconds Each",
  [("Twenty-five family riddles. Ten seconds each.","25 RIDDLES"),("And one of these people is not family at all.","10 SECONDS EACH")],"ONE OF THEM IS NOT FAMILY",
  {"HARD":"Hard cases now. This is where families start arguing.","GENIUS":"Genius level. Only one percent get all of these.","FINAL":"Final case. Remember who wasn't family?"},
  3,"So, who won in your house?","WHO WON IN YOUR HOUSE?","Tell me everyone's score in the comments, and which case started a fight."),
"ll013-husband":("r1","LL013","Who Is Her Real Husband? 25 Riddles, 10 Seconds Each",
  [("Twenty-five love riddles. Ten seconds each.","25 RIDDLES"),("And one of these men is going to fool you twice.","10 SECONDS EACH")],"ONE OF THEM FOOLS YOU TWICE",
  {"HARD":"Hard cases now. Love makes people do strange things.","GENIUS":"Genius level. Only one percent get all of these.","FINAL":"Final case. Remember the man with the duck?"},
  3,"So, how many did you get?","HOW MANY DID YOU GET?","Write your score in the comments, and the case where you picked the wrong husband."),
}
try:
    import meta2; META.update(meta2.META)
except ImportError: pass
def ajuste(a):
    """[xs, ytopo(s), foco, zoomf, raio, foco2?] -> campos do motor (y em fração da imagem 16:9; o painel corta 5,8% embaixo)"""
    if not a: return {}
    k=1.062; o=.029; xs,yt,fo,zf,ra=a[:5]; yt=yt if isinstance(yt,list) else [yt]*len(xs)
    r={"pos":[[x,round(max(.055,(y-.06-o)*k),3)] for x,y in zip(xs,yt)],"foco":[fo[0],round((fo[1]-o)*k,3)],"zoomf":zf,"raio":ra}
    if len(a)>5 and a[5]: r["foco2"]=[a[5][0],round((a[5][1]-o)*k,3)]; r["zoom"]=[(fo[0]+a[5][0])/2,.5]
    else: r["zoom"]=[fo[0],round((fo[1]-o)*k,3)]
    if len(a)>6: r.update(a[6])
    return r
def nivel(n): return "EASY" if n<=8 else "HARD" if n<=17 else "GENIUS" if n<=24 else "FINAL"
ORD=list(range(1,17))+[24]+list(range(17,23))+[25,23]   # posição no vídeo -> nº da cena gerada
def tabela(mod,k):
    import r3; T=getattr(__import__(mod),k)+r3.N[k]; return [T[o-1] for o in ORD]
def build(i):
    mod,k,tit,intro,sub,niv,cb,f0,f0t,f1=META[i]; L=tabela(mod,k); casos=[]
    old={}
    p=f"/home/claude/render-videos/public/ll/{i}/roteiro.json"; os.makedirs(os.path.dirname(p),exist_ok=True)
    aj=f"/home/claude/ll/ajuste_{i}.json"; AJ=json.load(open(aj)) if os.path.exists(aj) else {}
    for n,c in enumerate(L,1):
        r=c[0]; d={"n":n,"nivel":nivel(n),"q":c[1],"kw":c[2],"resp":r[0],"fala_q":c[3],"cena":c[4],"pista":c[5],"fala_r":c[6],"carimbo":c[7],
           "pos":[[.15,.09],[.38,.09],[.62,.09],[.85,.09]]}
        if len(r)>1: d["resp2"]=r[1]
        if len(c)>8: d["dica"]=c[8]
        d["img"]=ORD[n-1]
        if n==25: d["callback"]=cb
        d.update(ajuste(AJ.get(str(d["img"])))); casos.append(d)
    R={"id":i,"titulo":tit,"intro":[{"txt":a,"tela":b} for a,b in intro],"intro_sub":sub,"resp_extra":0.0 if i=="ll012-sisters" else 0.45,"corte_meio":True,"estilo":prompts.ST,"casos":casos,"intro_cenas":[1,9,19,6,22,12],
       "ranks":[["0 - 9","ROOKIE"],["10 - 17","DETECTIVE"],["18 - 24","INSPECTOR"],["25/25","LEGEND"]],
       "fim":[{"txt":f0,"tela":f0t},{"txt":"Zero to nine, rookie. Ten to seventeen, detective. Eighteen to twenty-four, inspector. And twenty-five out of twenty-five, you're a legend. "+f1+" The next lineup is waiting right here."}],"niveis":niv}
    json.dump(R,open(p,"w"),indent=1,ensure_ascii=False); print(i,len(casos))
for i in (sys.argv[1:] or META): build(i)
