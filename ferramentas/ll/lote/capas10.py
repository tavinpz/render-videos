import json,subprocess,sys
B='/home/claude/render-videos/'
C={
"ll024-grandma":[(1,.02,.08,.96,"WHICH GRANDMA IS","DANGEROUS?","Which Grandma Is Dangerous?"),(19,.0,.1,1.0,"WHO WILL BE","LUNCH?","30 People in Danger. Only One Doesn't Know It"),(27,.02,.05,.96,"WHERE IS THE","KILLER?","You're Not Alone in This House. Which Door?")],
"ll025-wife":[(1,.0,.06,.98,"WHICH ONE IS HIS","WIFE?","His Wife Came Back. Which One Is Real?"),(6,.03,.2,.95,"WHO IS HER","TWIN?","Separated at Birth. Can You Find Her Twin?"),(3,.0,.1,1.0,"WHO IS THE REAL","PRINCE?","Three of Them Are Lying About Who They Are")],
"ll026-mermaid":[(1,.02,.04,.96,"ONLY ONE IS","REAL","Only One Mermaid Is Real"),(21,.03,.2,.95,"WHO IS THE","VAMPIRE?","One Guest at This Party Is a Real Vampire"),(6,.03,.2,.95,"WHICH ONE IS A","DRAGON?","One of These Eggs Is About to Hatch a Dragon")],
"ll027-safe":[(1,.0,.06,1.0,"WHICH ONE IS","SAFE?","Which One Is Safe?"),(5,.0,.1,1.0,"WHICH ONE CAN YOU","DRINK?","30 Choices to Get Home Alive"),(6,.0,.1,1.0,"WHICH CAVE IS","EMPTY?","Three of These Caves Have Someone Inside")]}
S=sys.argv[1:] or list(C)
for i in S:
    J=json.load(open(f'{B}ferramentas/ll/lote/ajuste_{i}.json')); o=[]
    for n,x,y,w,a,b,t in C[i]: o.append({"cena":n,"box":[x,y,w],"faixa":[a,b],"letras":[[p[0]/1376,p[1]/768] for p in J[str(n)]["p"]],"titulo":t})
    json.dump({"capas":o},open(f'{B}public/ll/{i}/capas.json','w'),indent=1); subprocess.run([sys.executable,B+'ferramentas/ll/capas2.py',f'{B}public/ll/{i}'],check=True)
from PIL import Image
W=Image.new('RGB',(3*640,len(S)*360))
for r,i in enumerate(S):
    for c in range(3): W.paste(Image.open(f'{B}public/ll/{i}/capa{c+1}.jpg').resize((640,360)),(c*640,r*360))
W.save('/home/claude/ll/grade2.jpg',quality=88)
