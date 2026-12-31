"""build6.py <id>: roteiro.json dos vídeos com explicação em 2 partes (ll020 em diante) a partir de r6/r7/r8/r9 + ajuste_<id>.json (px da imagem 1376x768)"""
import sys, json, os, re, importlib
B='/home/claude/render-videos/ferramentas/ll/lote'; sys.path.insert(0,B)
def ajuste(a):
    """a = {"p":[[x,y]*4] centro da letra, "f":[x,y] alvo do círculo, "z":zoom, "r":raio, "f2":[x,y], ...} em px 1376x768"""
    if not a: return {}
    w,h=1376,768; k=1.0605; o=.0285; fx=lambda x:round(x/w,4); fy=lambda y:round((y/h-o)*k,4)   # painel corta ~2,85% em cima e embaixo
    r={"pos":[[fx(x),max(.045,fy(y))] for x,y in a["p"]],"foco":[fx(a["f"][0]),fy(a["f"][1])],"zoomf":a.get("z",1.4),"raio":a.get("r",190)}
    r["zoom"]=list(r["foco"])
    if "f2" in a: r["foco2"]=[fx(a["f2"][0]),fy(a["f2"][1])]; r["zoom"]=[(r["foco"][0]+r["foco2"][0])/2,.5]
    if "rosto" in a: r["rosto"]=[fx(a["rosto"][0]),fy(a["rosto"][1])]
    if r["foco"][1]>.7: r["leg_topo"]=True; r["cdy"]=-230   # prova no pé da cena: legenda no alto
    r.update(a.get("x",{})); return r
def riscos(x,certas):
    """fração da fala em que cada errada é citada"""
    T={}
    for L in "ABCD":
        if L in certas: continue
        m=re.search(rf"\b{L}\b(?!\.\w)",x) if L!="A" else re.search(r"\bA(?='s|, | (is|was|has|just|picked|took|keeps|lit|will|found|brought|forgot|packed|put|came|holds|only|and|got|did|looks|wears|still|never|even|knows|gave|can|would|wants|had|looked|ordered|sees|saw|went|bought|said|sent|chose|really|thinks|lost|does|makes|loves|spent|already|\w+ed\b))|Now look at A|stop A|\bA\b(?=[.!?]$|[.] )",x)
        T[L]=round(max(.02,m.start()/len(x)-.01),3) if m else None
    falt=[L for L in T if T[L] is None]
    if 'A' in falt: T['A']=.02; falt.remove('A')
    for i,L in enumerate(falt): T[L]=round(.15+.3*i,3)
    return T,falt
def nivel(n,N=25):
    a,b=(8,17) if N==25 else (round(N/3),round(N*2/3)); return "FINAL" if n==N else "EASY" if n<=a else "HARD" if n<=b else "GENIUS"
PAL="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty thirty-one thirty-two thirty-three thirty-four thirty-five thirty-six".split()
def ranks(N):
    if N==25: return R25,T25
    a,b=round(N*.38),round(N*.7); c=lambda x:PAL[x].capitalize()
    return [[f"0 - {a}","ROOKIE"],[f"{a+1} - {b}","DETECTIVE"],[f"{b+1} - {N-1}","INSPECTOR"],[f"{N}/{N}","LEGEND"]],f"Zero to {PAL[a]}, rookie. {c(a+1)} to {PAL[b]}, detective. {c(b+1)} to {PAL[N-1]}, inspector. And {PAL[N]} out of {PAL[N]}, you're a legend. "
R25=[["0 - 9","ROOKIE"],["10 - 17","DETECTIVE"],["18 - 24","INSPECTOR"],["25/25","LEGEND"]]
T25="Zero to nine, rookie. Ten to seventeen, detective. Eighteen to twenty-four, inspector. And twenty-five out of twenty-five, you're a legend. "
def build(i):
    mod=importlib.import_module({"ll020":"r6","ll021":"r7","ll022":"r8","ll023":"r9","ll024":"r10","ll025":"r11","ll026":"r12","ll027":"r13"}[i[:5]]); L=getattr(mod,i[:5].upper()); m=mod.META
    d=f"/home/claude/render-videos/public/ll/{i}"; os.makedirs(d+"/cenas",exist_ok=True); aj=f"{B}/ajuste_{i}.json"; AJ=json.load(open(aj)) if os.path.exists(aj) else {}; casos=[]
    for n,c in enumerate(L,1):
        q={"n":n,"nivel":nivel(n,len(L)),"q":c[1],"kw":c[2],"resp":c[0],"fala_q":c[3],"cena":c[4],"pista":c[5],"fala_r":c[6],"fala_x":c[7],"carimbo":c[8],"pos":[[.15,.09],[.38,.09],[.62,.09],[.85,.09]],"img":n}
        if len(c)>9 and c[9]: q["dica"]=c[9]
        if len(c)>10: q["resp2"]=c[10]
        T,f=riscos(c[7],(q["resp"],q.get("resp2"))); q["riscos"]=T
        if f: print(i,n,"sem menção direta:",f,"|",c[7])
        if n==len(L): q["callback"]=m["cb"]
        q.update(ajuste(AJ.get(str(n)))); casos.append(q)
    R={"id":i,"titulo":m["tit"],"intro":[{"txt":a,"tela":b} for a,b in m["intro"]],"intro_sub":m["sub"],"resp_extra":0.3,"corte_meio":True,"casos":casos,"intro_cenas":m["ic"],
       "trilha":{"EASY":2,"HARD":615,"GENIUS":188,"FINAL":188},"ranks":ranks(len(L))[0],"fim":[{"txt":m["f0"],"tela":m["f0t"]},{"txt":ranks(len(L))[1]+m["f1"]}],"niveis":m["niv"]}
    json.dump(R,open(d+"/roteiro.json","w"),indent=1,ensure_ascii=False); print(i,len(casos),"casos, com ajuste:",len(AJ))
if __name__=="__main__":
    for i in sys.argv[1:]: build(i)
