import json,subprocess,sys
B='/home/claude/render-videos/'
C={
"ll020-survive":[(1,.055,.115,.9,"WHO WILL","SURVIVE?","Who Will Survive? 25 Riddles, 10 Seconds Each"),(4,.0,.15,.98,"WHO WILL","ESCAPE?","Who Will Escape the Bear? 25 Survival Riddles, 10 Seconds Each"),(16,.03,.07,.96,"WHO IS","READY?","25 Survival Riddles. The Last One Is the Hardest")],
"ll021-mother":[(1,.01,.2,.97,"WHO IS HIS REAL","MOTHER?","Who Is His Real Mother? 25 Family Riddles, 10 Seconds Each"),(15,.08,.1,.85,"WHO WAS SWITCHED","AT BIRTH?","Who Was Switched at Birth? 25 Family Riddles, 10 Seconds Each"),(3,.02,.0,.96,"WHO IS THE FAKE","NANNY?","Who Is the Fake Nanny? 25 Family Riddles, 10 Seconds Each")],
"ll022-seventy":[(1,.01,.1,.98,"WHO IS ACTUALLY","70 YEARS OLD?","Who Is Actually 70 Years Old? 25 Riddles, 10 Seconds Each"),(16,.03,.05,.95,"WHO IS THE","GHOST?","Who Is the Ghost? 25 Riddles, 10 Seconds Each"),(8,.08,.0,.9,"WHO IS ACTUALLY","A KID?","25 People With a Secret. The Last One Fools Everybody")],
"ll023-married":[(1,.02,.0,.96,"WHO IS SECRETLY","MARRIED?","Who Is Secretly Married? 25 Riddles, 10 Seconds Each"),(19,.02,.08,.96,"WHO HAS TWO","GIRLFRIENDS?","Who Has Two Girlfriends? 25 Love Riddles, 10 Seconds Each"),(8,.0,.1,1.0,"WHO KISSED THE","BRIDE?","Who Kissed the Bride? 25 Love Riddles, 10 Seconds Each")]}
for i,L in C.items():
    J=json.load(open(f'{B}ferramentas/ll/lote/ajuste_{i}.json')); o=[]
    for n,x,y,w,a,b,t in L: o.append({"cena":n,"box":[x,y,w],"faixa":[a,b],"letras":[[p[0]/1376,p[1]/768] for p in J[str(n)]["p"]],"titulo":t})
    json.dump({"capas":o},open(f'{B}public/ll/{i}/capas.json','w'),indent=1); subprocess.run([sys.executable,B+'ferramentas/ll/capas2.py',f'{B}public/ll/{i}'],check=True)
from PIL import Image
W=Image.new('RGB',(3*640,4*360))
for r,i in enumerate(C):
    for c in range(3): W.paste(Image.open(f'{B}public/ll/{i}/capa{c+1}.jpg').resize((640,360)),(c*640,r*360))
W.save('/home/claude/ll/grade.jpg',quality=88)
