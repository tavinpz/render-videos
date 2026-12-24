"""build4.py <id>: roteiro.json dos vídeos de 40 casos (ll017, ll018) a partir de r4.py + ajuste_<id>.json"""
import sys, json, os
sys.path[:0]=['/home/claude/render-videos/ferramentas/ll/lote']
import r4, r5
def ajuste(a):
    if not a: return {}
    k=1.062; o=.029; xs,yt,fo,zf,ra=a[:5]
    r={"pos":[[x,round(max(.055,(y-.06-o)*k),3)] for x,y in zip(xs,yt)],"foco":[fo[0],round((fo[1]-o)*k,3)],"zoomf":zf,"raio":ra}
    if len(a)>5 and a[5]: r["foco2"]=[a[5][0],round((a[5][1]-o)*k,3)]; r["zoom"]=[(fo[0]+a[5][0])/2,.5]
    else: r["zoom"]=[fo[0],round((fo[1]-o)*k,3)]
    if len(a)>6: r.update(a[6])
    return r
M={
"ll017-killer":(r4.LL017,"Who Is the Killer? 40 Detective Riddles, 10 Seconds Each",[("Forty detective riddles. Ten seconds each.","40 RIDDLES"),("And one of these suspects gets away with it. Until the very end.","10 SECONDS EACH")],"ONE OF THEM COMES BACK",
 {"HARD":"Hard cases now. The suspects are getting smarter.","GENIUS":"Genius level. Most people drop below half from here.","MASTER":"Master level. These are the ones that fool real detectives.","FINAL":"Final case. Remember the orange moustache?"},
 "So, how many did you solve?","HOW MANY DID YOU SOLVE?","Write your score in the comments, and the case that fooled you."),
"ll018-father":(r5.LL018,"Who Is Her Real Father? 25 Family Riddles, 10 Seconds Each",[("Twenty-five family riddles. Ten seconds each.","25 RIDDLES"),("And one of these people isn't family at all.","10 SECONDS EACH")],"ONE OF THEM IS NOT FAMILY",
 {"HARD":"Hard cases now. This is where families start arguing.","GENIUS":"Genius level. Most people drop below half from here.","MASTER":"Master level. Even grandma gets these wrong.","FINAL":"Final case. Remember the ponytail?"},
 "So, who won in your house?","WHO WON IN YOUR HOUSE?","Write everyone's score in the comments, and the case that started a fight."),
}
nivel=lambda n:"EASY" if n<=12 else "HARD" if n<=24 else "GENIUS" if n<=34 else "MASTER" if n<=39 else "FINAL"
nivel25=lambda n:"EASY" if n<=8 else "HARD" if n<=17 else "GENIUS" if n<=24 else "FINAL"
R25=[["0 - 9","ROOKIE"],["10 - 17","DETECTIVE"],["18 - 24","INSPECTOR"],["25/25","LEGEND"]]
T25="Zero to nine, rookie. Ten to seventeen, detective. Eighteen to twenty-four, inspector. And twenty-five out of twenty-five, you're a legend. "
def build(i):
    L,tit,intro,sub,niv,f0,f0t,f1=M[i]; d=f"/home/claude/render-videos/public/ll/{i}"; os.makedirs(d+"/cenas",exist_ok=True)
    aj=f"/home/claude/ll/ajuste_{i}.json"; AJ=json.load(open(aj)) if os.path.exists(aj) else {}; casos=[]
    for n,c in enumerate(L,1):
        r=c[0]; q={"n":n,"nivel":(nivel25 if len(L)==25 else nivel)(n),"q":c[1],"kw":c[2],"resp":r[0],"fala_q":c[3],"cena":c[4],"pista":c[5],"fala_r":c[6],"carimbo":c[7],"pos":[[.15,.09],[.38,.09],[.62,.09],[.85,.09]],"img":n}
        if len(r)>1: q["resp2"]=r[1]
        if len(c)>8: q["dica"]=c[8]
        if n==len(L): q["callback"]=3
        q.update(ajuste(AJ.get(str(n)))); casos.append(q)
    R={"id":i,"titulo":tit,"intro":[{"txt":a,"tela":b} for a,b in intro],"intro_sub":sub,"resp_extra":0.45,"corte_meio":True,"casos":casos,"intro_cenas":[1,9,19,6,22,12],
       "trilha":{"EASY":2,"HARD":615,"GENIUS":188,"MASTER":615,"FINAL":188},
       "ranks":[["0 - 15","ROOKIE"],["16 - 25","DETECTIVE"],["26 - 35","INSPECTOR"],["36 - 39","CHIEF"],["40/40","LEGEND"]],
       "fim":[{"txt":f0,"tela":f0t},{"txt":"Zero to fifteen, rookie. Sixteen to twenty-five, detective. Twenty-six to thirty-five, inspector. Thirty-six to thirty-nine, chief. And forty out of forty, you're a legend. "+f1+" The next lineup is waiting right here."}],"niveis":niv}
    if len(L)==25:
        R['ranks']=R25; R['fim'][1]['txt']=T25+f1+' The next lineup is waiting right here.'; R['niveis'].pop('MASTER',None)
    json.dump(R,open(d+"/roteiro.json","w"),indent=1,ensure_ascii=False); print(i,len(casos),"com ajuste:",len(AJ))
for i in sys.argv[1:]: build(i)
