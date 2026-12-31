"""m31.py: 36 Riddles, Easy to Impossible (20 filas, 8 multidões, 8 cômodos; 9 por nível)"""
import json,os,shutil
from PIL import Image,ImageDraw,ImageFilter
from p31 import L,O,S
D='/home/claude/render-videos/public/ll/ll031-impossible'; os.makedirs(D+'/cenas',exist_ok=True)
for p in ('c31a','c31b'):
    for f in os.listdir('/home/claude/ll/'+p):
        if f.endswith('.jpg'): shutil.copy(f'/home/claude/ll/{p}/{f}',f'{D}/cenas/{f}')
# retratos: saíram dois sorrisos; o do canto de cima volta a ser sério (copia a boca do vizinho, 188 px à esquerda)
f=Image.open(f'{D}/cenas/crowd_of_faces.jpg').convert('RGB'); W,H=f.size; x=.105+6*.1327; bx=[int((x-.012)*W),int((.2-.045)*H),int((x+.03)*W),int((.2-.004)*H)]
c=f.crop((bx[0]-188,bx[1],bx[2]-188,bx[3])); m=Image.new('L',c.size,0); ImageDraw.Draw(m).ellipse([3,3,c.size[0]-3,c.size[1]-3],fill=255); f.paste(c,bx[:2],m.filter(ImageFilter.GaussianBlur(2))); f.save(f'{D}/cenas/crowd_of_faces.jpg',quality=96)
# xadrez: a cena veio com mesas repetidas em cima; fica só a fileira de baixo, sobre fundo desfocado
f=Image.open(f'/home/claude/ll/c31b/four_chess.jpg').convert('RGB').resize((1376,768)); t=f.crop((0,388,1376,768)); g=f.crop((0,0,1376,150)).resize((1376,768)).filter(ImageFilter.GaussianBlur(14)); g=Image.blend(g,Image.new('RGB',g.size,(20,40,20)),.25); ImageDraw.Draw(g).rectangle([0,184,1376,576],fill=(255,255,255)); g.paste(t,(0,190)); g.save(f'{D}/cenas/four_chess.jpg',quality=96)
from limpa_padeiro import limpa
limpa(Image.open('/home/claude/ll/c31b/four_twin_bakers.jpg').convert('RGB')).save(f'{D}/cenas/four_twin_bakers.jpg',quality=96)
def cy(y): return round((y*768-388+190)/768,3)
# letras (4), alvo da resposta (x,y,raio,zoom), título no pé
G={
"FOUR ICE CREAMS":([(.12,.17),(.36,.14),(.63,.13),(.89,.34)],(.64,.33,.09,2.2),1),
"FOUR PARACHUTES":([(.2,.77),(.42,.77),(.66,.77),(.91,.77)],(.43,.41,.13,2),0),
"FOUR UMBRELLAS":([(.12,.31),(.41,.31),(.63,.4),(.9,.23)],(.87,.45,.13,1.9),0),
"FOUR SNOW TRACKS":([(.1,.27),(.47,.24),(.5,.38),(.76,.27)],(.185,.3,.08,2.3),0),
"FOUR NEW HAIRCUTS":([(.17,.2),(.37,.3),(.64,.23),(.78,.4)],(.64,.45,.1,2.1),1),
"FOUR ROOMMATES":([(.06,.2),(.28,.2),(.76,.2),(.94,.42)],(.4,.8,.08,2.2),0),
"FOUR DIVERS TREASURE":([(.07,.17),(.31,.17),(.53,.17),(.74,.17)],(.81,.58,.15,1.8),1),
"FOUR NIGHT GUARDS":([(.15,.2),(.41,.2),(.67,.14),(.88,.23)],(.155,.45,.08,2.5),1),
"FOUR FISHERMEN BET":([(.14,.19),(.36,.22),(.61,.2),(.86,.19)],(.69,.5,.13,1.9),0),
"FOUR MOVING MEN":([(.19,.93),(.41,.93),(.63,.93),(.87,.93)],(.41,.75,.12,2),0),
"FOUR TWIN BAKERS":([(.12,.27),(.36,.27),(.58,.27),(.8,.27)],(.91,.62,.15,1.8),0),
"FOUR COWORKERS":([(.13,.21),(.41,.18),(.65,.21),(.88,.2)],(.4,.45,.13,1.9),0),
"FOUR HOTEL KEYS":([(.18,.17),(.41,.19),(.63,.19),(.83,.22)],(.155,.84,.12,1.9),0),
"FOUR MARATHON":([(.09,.25),(.36,.2),(.74,.17),(.87,.62)],(.63,.42,.1,2.1),1),
"FOUR GARDENERS":([(.06,.3),(.28,.3),(.55,.38),(.76,.25)],(.86,.36,.11,2),1),
"FOUR CHESS":([(.13,.84),(.38,.84),(.62,.84),(.86,.84)],(.44,cy(.62),.1,2),0),
"FOUR CLOCK SHOP":([(.14,.9),(.38,.9),(.62,.9),(.86,.9)],(.62,.63,.14,1.9),0),
"FOUR GLASS DOORS":([(.13,.45),(.37,.45),(.62,.45),(.85,.45)],(.13,.64,.13,2),0),
"FOUR SILHOUETTES":([(.18,.3),(.39,.3),(.61,.3),(.83,.3)],(.785,.54,.08,2.3),0),
"FOUR LIARS LAST":([(.15,.2),(.41,.2),(.65,.28),(.87,.28)],(.42,.82,.14,1.9),0)}
P={"CROWD OF PIGS":(.77,.55,.08,2.2),"CROWD OF TREES":(.29,.72,.08,2.2),"CROWD OF DONUTS":(.72,.77,.08,2.3),"CROWD OF SEALS":(.29,.5,.1,2),"CROWD OF PIANO KEYS":(.775,.14,.07,2.3),"CROWD OF SPECTATORS":(.17,.38,.08,2.2),"CROWD OF BUTTERFLIES":(.24,.67,.07,2.4),"CROWD OF FACES":(.905,.78,.07,2.4)}
X={ # textos acertados depois de ver as cenas
"FOUR ROOMMATES":{8:"A has a ball, but his shoes are dry. C has no idea what's going on. And D would have licked the floor."},
"FOUR COWORKERS":{7:"B. That's a sunburn. In this weather. And he brought half of the beach with him."},
"FOUR CLOCK SHOP":{6:"I won't tell you what time it is. Look at the sky. Which of the four clocks is right?"},
"FOUR GLASS DOORS":{4:"DRIVING?",3:"WHICH BUS IS",7:"A. The door is closed, and nothing is broken. The other three aren't going anywhere.",9:"Look for what's broken."},
"FOUR HOTEL KEYS":{},
}
XO={"CROWD OF PIGS":{3:"A farm full of pigs. One of them is full of money."},"CROWD OF PIANO KEYS":{3:"All of these are hats. But one of them was on the stove this morning."},"CROWD OF SPECTATORS":{4:"Second row, on the left. He's looking the other way. So what's behind you?"},"CROWD OF BUTTERFLIES":{4:"He has five dots. Everybody else has two. If you found that one, I'm a little bit scared of you.",5:"FIVE DOTS"},"CROWD OF FACES":{3:"Twenty-one portraits of the same man. In one of them, he knows something."}}
TO={"CROWD OF PIGS":["ONE ISN'T","A PIG"],"CROWD OF TREES":["ONE ISN'T","A TREE"],"CROWD OF DONUTS":["ONE ISN'T","A DONUT"],"CROWD OF SEALS":["ONE ISN'T","A SEAL"],"CROWD OF PIANO KEYS":["ONE ISN'T","A HAT"],"CROWD OF SPECTATORS":["ONE ISN'T","WATCHING"],"CROWD OF BUTTERFLIES":["ONE IS","DIFFERENT"],"CROWD OF FACES":["ONE IS","SMILING"]}
RO={
"TOY ROOM":("A room full of toys. Remember everything.","Lights off. No peeking.",[(.6,.87,.07,"The yellow ball is gone."),(.41,.75,.13,"The tower fell over. Nobody did it, of course."),(.34,.22,.08,"And the kite turned around.")],"Start on the floor."),
"BEACH PICNIC":("A perfect day at the beach. Take a good look.","A cloud. A very big cloud.",[(.83,.7,.13,"The castle. Somebody sat on it."),(.335,.83,.06,"Somebody had a piece of the watermelon."),(.765,.4,.05,"And the boat is gone.")],"Look all the way out to the sea."),
"SCHOOL CLASSROOM":("Back to school. Look around, there's a test at the end.","That was the bell.",[(.93,.31,.06,"The skeleton is wearing a hat now. It suits him."),(.315,.7,.06,"The apple is gone. The teacher is going to ask questions."),(.385,.48,.07,"The plant is dead. That was fast."),(.43,.66,.09,"And one of the desks is missing.")],"Count the desks."),
"CAMP SITE":("A nice, quiet place in the woods. Look at every little thing.","What was that noise?",[(.46,.76,.06,"The blue chair is gone."),(.692,.41,.05,"The lantern is off."),(.86,.15,.07,"The owl left. The owl knew."),(.39,.88,.1,"Because those are bear prints. And they go right up to your tent.")],"Look at the ground. Then leave."),
"DOCTOR ROOM":("The doctor will be here in a minute. Look around.","The doctor is saving electricity.",[(.235,.44,.07,"The stethoscope is gone."),(.18,.23,.1,"Both lamps on the wall are off."),(.44,.8,.07,"The stool rolled over to the other side."),(.915,.5,.08,"And two of the bottles in the cabinet turned red. Don't drink the red ones.")],"One of them is behind glass."),
"PIRATE CABIN":("The captain's cabin. Remember it like a treasure map.","A big wave.",[(.108,.75,.12,"The chest is open. And it's empty."),(.357,.55,.05,"The candle went out."),(.885,.29,.05,"The parrot has an eye patch. He's one of them now."),(.62,.3,.09,"And that ship was very far away a moment ago. It isn't anymore.")],"Look out of the window."),
"MUSEUM HALL":("A museum, after closing time. This one is really hard.","Something is moving in there.",[(.15,.62,.09,"The knight has a sword. He didn't have a sword."),(.25,.57,.1,"The coffin is open. I wouldn't look inside."),(.377,.42,.06,"One of the paintings is upside down."),(.43,.51,.05,"There's a hole in the vase."),(.785,.44,.05,"And the dinosaur lost a few teeth. I'd like to know what he was eating.")],"Two of them are in the back. One is in a mouth."),
"SUPERMARKET AISLE":("The supermarket. Hundreds of things. You have a few seconds.","Attention, dear customers.",[(.5,.13,.08,"The lamp is off."),(.527,.71,.07,"The bananas are gone."),(.325,.6,.05,"Somebody took the orange from the very top."),(.886,.53,.05,"There's a mouse on the shelf."),(.03,.9,.07,"And down here, one of the boxes is upside down. If you got that one, you don't need me anymore.")],"One of them has a tail."),
}
CP={'FOUR UMBRELLAS':['WET',.55,.27,1.7],'FOUR GARDENERS':['ACHOO',.6,.17,1.7]}
B=[]; TM={'E':8,'M':9,'H':10,'I':11}; NV={'E':"EASY",'M':"MEDIUM",'H':"HARD",'I':"IMPOSSIBLE"}; MU={'E':2,'M':615,'H':188,'I':615}; NU=["","One","Two","Three","Four","Five"]; n=0
def b(img,fala=None,de=(.5,.5,1),ate=None,**k):
    x=dict(img=img,de=list(de),ate=list(ate or (de[0],de[1],de[2]*1.05)))
    if fala: x['fala']=fala
    x.update(k); B.append(x)
nome=lambda t:t.lower().replace(' ','_')
def car(x,y,z,t):
    m=.5/z; cx=min(max(x,m),1-m); c=min(max(y,m),1-m); l=1 if x<=cx+.001 else -1
    return [t,round(cx+l*.25/z,3),round(c+(.33 if y<=c+.02 else -.33)/z,3),1.7]
def fila(a):
    a=list(a)
    for k,v in X.get(a[1],{}).items(): a[k]=v
    lv,t,r,q,kw,_,per,res,out,dica,sel=a; i='ABCD'.index(r); let,(x,y,R,z),pe=G[t]; g=nome(t); k={'ty':985} if pe else {}; let=[list(p) for p in let]
    b(g,per,titulo=[q,kw],letras=let,timer=TM[lv],fala2=dica,selo=s,**k)
    b(g,res,de=(.5,.5,1.05),ate=(x,y,z),cam=.85,letras=let,certa=i,circ=[[x,y,R,.9]],carimbo=CP.get(t) or car(x,y,z,sel),selo=s,resp=.4)
    b(g,out,de=(x,y,z),ate=(.5,.5,1),cam=1.0,letras=let,certa=i,erradas=[[j,.12+.28*o] for o,j in enumerate([j for j in range(4) if j!=i])],selo=s,resp=.5)
def multi(a):
    a=list(a)
    for k,v in XO.get(a[1],{}).items(): a[k]=v
    lv,t,_,per,res,sel,dica=a; x,y,R,z=P[t]; g=nome(t)
    b(g,per,titulo=TO[t],timer=TM[lv]+1,fala2=dica,selo=s)
    b(g,res,de=(.5,.5,1.05),ate=(x,y,z),cam=.85,circ=[[x,y,R,.9]],carimbo=car(x,y,z,sel),selo=s,resp=.6)
def sala(a):
    lv,t=a[0],a[1]; ent,luz,M,dica=RO[t]; g=nome(t); q=len(M)
    b(g,ent,titulo=["REMEMBER THIS","PICTURE"],timer=8+q//4,selo=s)
    b(g,luz,de=(.5,.5,1.04),ate=(.5,.5,1.04),escuro=.93,selo=s,sfx=[[2908,-15,0,1.6]],resp=.3)
    b(g+'_changed',f"{NU[q]} things changed. Find them.",titulo=[f"{q} THINGS","CHANGED"],timer=TM[lv]+4+(q-3)*2,fala2=dica,pisca=1,selo=s,conta=["FOUND",f"0 / {q}"])
    pa=(.5,.5,1.05)
    for i,(x,y,r,f) in enumerate(M,1): b(g,f,de=pa,ate=(x,y,2),cam=.8,troca=[g+'_changed',1.4],circ=[[x,y,r,1.8]],selo=s,conta=["FOUND",f"{i} / {q}"],resp=.5,dur=3.6); pa=(x,y,2)
b('four_silhouettes',"Thirty-six riddles. The first one is easy. The last one is almost impossible.",ate=(.55,.52,1.25),sfx=[[1490,-17,0,1.2]])
b('pirate_cabin',"Lineups, crowds, and rooms that change when you're not looking. One point each. Let's see how far you get.",de=(.4,.55,1.35),ate=(.65,.45,1.35),titulo=["36 RIDDLES.","4 LEVELS"])
ENT={'E':"Level one. Easy. Just to warm up.",'M':"Level two. Medium. Now you have to look twice.",'H':"Level three. Hard. Half of you will get stuck in here.",'I':"Level four. Impossible. Well, almost."}
for z4,lv in enumerate('EMHI'):
    l=[a for a in L if a[0]==lv]; o=[a for a in O if a[0]==lv]; r=[a for a in S if a[0]==lv]
    seq=[(fila,l[0]),(multi,o[0]),(fila,l[1]),(sala,r[0]),(fila,l[2]),(multi,o[1]),(fila,l[3]),(sala,r[1]),(fila,l[4])]; assert len(l)==5
    b(nome(l[0][1]),ENT[lv],cartao=[f"LEVEL {z4+1}",NV[lv]],selo="",sfx=[[2908,-15,.1,1.6]],trilha=MU[lv],resp=.3)
    for fn,a in seq: n+=1; s=f"{n} OF 36"; fn(a)
b('four_liars_last',"So, how many points did you get? Write your number in the comments, and the riddle where you got stuck. If you like games like this, subscribe. The next one is waiting right here.",fim="HOW FAR DID YOU GET?",ranks=[["0-9","SLEEPY"],["10-20","AWAKE"],["21-35","DETECTIVE"],["36/36","LEGEND"]],dur=21.5,selo="",trilha=2)
json.dump({"trilha":2,"batidas":B},open(D+'/batidas.json','w'),indent=1); json.dump({"casos":[]},open(D+'/roteiro.json','w')); print(len(B),'batidas',n)
