import sys,json;sys.path.insert(0,'/home/claude/ll')
import prompts
P={}
for mod,k in (("r1","LL012"),("r1","LL013"),("r2","LL014"),("r2","LL015"),("r2","LL016")):
    try: L=getattr(__import__(mod),k)
    except ImportError: continue
    for n,c in enumerate(L,1): P[f"{k[-2:]}_{n:02d}"]=prompts.ST+c[4]
    import r3
    for n,c in enumerate(r3.N[k],24): P[f"{k[-2:]}_{n:02d}"]=prompts.ST+c[4]
try: P.update(json.load(open('/home/claude/ll/refaz.json')))
except FileNotFoundError: pass
json.dump(P,open('/home/claude/ll/pacote.json','w'),ensure_ascii=False)
print(len(P))
