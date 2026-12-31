"""m29.py: Something Changed in This Room (10 cômodos + porão)"""
import json,os,shutil
D='/home/claude/render-videos/public/ll/ll029-room'; os.makedirs(D+'/cenas',exist_ok=True)
for k,s in {'living':'t29/cenas/a','living_changed':'t29/cenas/b','kitchen':'t29/cenas/e','kitchen_changed':'t29/cenas/f'}.items(): shutil.copy(f'/home/claude/ll/t/{s}.jpg',f'{D}/cenas/{k}.jpg')
for f in os.listdir('/home/claude/ll/c29'):
    if f.endswith('.jpg') and f!='dif.jpg': shutil.copy(f'/home/claude/ll/c29/{f}',f'{D}/cenas/{f}')
B=[]; N=["","One","Two","Three","Four","Five"]
def b(img,fala=None,de=(.5,.5,1),ate=None,**k):
    x=dict(img=img,de=list(de),ate=list(ate or (de[0],de[1],de[2]*1.05)))
    if fala: x['fala']=fala
    x.update(k); B.append(x)
def sala(n,img,nome,entra,luz,volta,dica,M,sai,ver=8,ach=18,mus=None,z=2.0):
    """M = [(x,y,r,fala)] na ordem da explicação"""
    s=f"ROOM {n} OF 11"; q=len(M); t={'trilha':mus} if mus else {}
    b(img,f"Room {['','one','two','three','four','five','six','seven','eight','nine','ten'][n]}.",cartao=[f"ROOM {n}",nome],dur=1.9,selo="",sfx=[[2908,-15,.1,1.6]],**t)
    b(img,entra,titulo=["REMEMBER THIS","ROOM"],timer=ver+2,selo=s)
    b(img,luz,de=(.5,.5,1.04),ate=(.5,.5,1.04),escuro=.93,selo=s,sfx=[[2908,-14,0,1.6]],resp=.3)
    b(img+'_changed',volta,titulo=[f"{q} THINGS","CHANGED"],timer=ach+4,fala2=dica,pisca=1,selo=s,conta=["FOUND",f"0 / {q}"])
    pa=(.5,.5,1.05)
    for i,(x,y,r,f) in enumerate(M,1):
        b(img,f"{N[i]}. {f}",de=pa,ate=(x,y,z),cam=.8,troca=[img+'_changed',1.5],circ=[[x,y,r,1.9]],selo=s,conta=["FOUND",f"{i} / {q}"],resp=.6,dur=4.0); pa=(x,y,z)
    if sai: b(img+'_changed',sai,de=pa,ate=(.5,.5,1.0),cam=1.1,selo=s,conta=["FOUND",f"{q} / {q}"],resp=.5)
def cartas(nome,L):
    '''quatro cartas recortadas das próprias cenas, para a pergunta de memória'''
    from PIL import Image,ImageDraw,ImageFilter
    W,H=1376,774; im=Image.open(f'{D}/cenas/{L[0][0]}.jpg').convert('RGB').resize((W,H)).filter(ImageFilter.GaussianBlur(16)); im=Image.blend(im,Image.new('RGB',(W,H),(20,20,34)),.6); d=ImageDraw.Draw(im)
    for i,(g,x,y,r) in enumerate(L):
        a=Image.open(f'{D}/cenas/{g}.jpg').convert('RGB'); w,h=a.size; R=r*w; o=(h-w*9/16)/2; cx=min(max(x*w,R),w-R); cy=min(max(y*w*9/16+o,R),h-R); c=a.crop((int(cx-R),int(cy-R),int(cx+R),int(cy+R))).resize((280,280),Image.LANCZOS); X=62+i*324; Y=270
        d.rounded_rectangle([X-10,Y-10,X+290,Y+290],22,fill=(255,255,255),outline=(0,0,0),width=5); im.paste(c,(X,Y))
    im.save(f'{D}/cenas/{nome}.jpg',quality=95)
PC=[[(202+i*324)/1376,.27] for i in range(4)]
def memoria(nome,L,i,fala,dica,resp,car):
    cartas(nome,L); s="MEMORY CHECK"; b(nome,fala,titulo=["WHICH ONE DID HE NOT","TAKE?"],letras=PC,timer=12,fala2=dica,selo=s,sfx=[[2908,-15,.1,1.6]])
    x=PC[i][0]; b(nome,resp,de=(.5,.5,1.05),ate=(x,.53,1.7),cam=.9,letras=PC,certa=i,circ=[[x,.53,.115,.9]],carimbo=[car,x+(.2 if x<.6 else -.2),.74,1.7],selo=s,resp=.9)
b('living',"You live alone. It's late, and you've just come home. And something in your house keeps changing.",ate=(.5,.5,1.12),sfx=[[1490,-17,0,1.2]])
b('living_changed',"Eleven rooms. In every room, you get a few seconds to remember everything. Then the light goes out. And then you tell me what's different.",de=(.3,.55,1.5),ate=(.7,.5,1.5),titulo=["11 ROOMS.","SOMEBODY IS HERE"])
sala(1,'living',"THE LIVING ROOM","This is your living room. Look at it very carefully.","You went to make some tea. Two minutes.","You're back. Four things have changed. Find them.","One of them is looking back at you.",
[(.37,.585,.085,"There were three pillows. Now there's one."),(.51,.29,.09,"The ship is crooked. Somebody walked along that wall in the dark."),(.645,.42,.1,"The door is open. You closed it. You always close it."),(.11,.79,.075,"Look at the curtain. The curtain is wearing boots.")],
"Don't run. Don't scream. Walk to the kitchen, slowly, and take your phone.",8,18)
sala(2,'kitchen',"THE KITCHEN","Everything looks normal in here. Remember it.","And there goes the light again.","That was quick. Four things. What did he do in here?","One of them is outside.",
[(.714,.655,.05,"Somebody took a bite of your apple. At least he's not on a diet."),(.637,.43,.055,"There's a cat in the window. That's not your cat."),(.86,.42,.11,"The back door is wide open."),(.227,.42,.05,"And there were five knives in that block. Count them again.")],
"He has a knife. And your pillows. That's a very strange burglar.",8,18)
sala(3,'hallway',"THE HALLWAY","You go to the front door. Three coats, one phone, two umbrellas. Keep that in your head.","Dark again. You hear footsteps.","The light's back. Four things.","Count the coats.",
[(.15,.42,.09,"A yellow raincoat. You don't have a yellow raincoat."),(.4,.62,.07,"The phone is off the hook. Somebody just made a call from your house."),(.5,.6,.05,"One umbrella is gone."),(.27,.95,.08,"And the rug is folded. Somebody nearly fell.")],
"His coat is hanging here. So he isn't planning to leave.",8,18)
sala(4,'bathroom',"THE BATHROOM","You lock yourself in the bathroom. Good idea. Take a good look.","No. Not in here, too.","Five things this time. And you never opened the door.","Look at the small things. And at the mirror.",
[(.635,.43,.05,"There's a second toothbrush. He's moving in."),(.7,.25,.11,"There's a face on the mirror. It's smiling. That doesn't help."),(.11,.76,.07,"Your rubber duck is gone. Who steals a duck?"),(.2,.35,.1,"The curtain moved."),(.82,.88,.08,"And the towel is on the floor.")],
"A knife, two pillows, and a duck. Think about that for a second.",9,20,615)
sala(5,'bedroom',"THE BEDROOM","Upstairs, to the bedroom. This is where people hide things. Look twice.","He knows where the switch is.","Five changes. And I wouldn't look under the bed.","Start with the wardrobe.",
[(.225,.45,.1,"The wardrobe is open. Just a little. Just enough."),(.8,.58,.075,"The teddy bear is gone. That's personal."),(.64,.53,.07,"The lamp is off."),(.775,.31,.07,"One picture is missing. It was the one with the boat."),(.7,.9,.06,"And you only have one slipper now.")],
"So he's walking around your house, with a teddy bear, and one slipper.",9,20)
memoria('memo1',[('living',.31,.59,.08),('bedroom',.6,.6,.045),('bathroom',.1,.76,.055),('bedroom',.8,.58,.07)],1,"Quick memory check. Three of these things are gone. One of them is still in its place. Which one?","It makes a noise in the morning.","B. The alarm clock is still next to your bed. He doesn't need it. He's awake.","STILL THERE")
sala(6,'study',"THE STUDY","The study. A lot of books, a lot of details. This one is harder.","Three. Two. One.","Five things have changed. Take your time.","Look at the desk. Then look at the floor.",
[(.485,.44,.055,"The candle is gone. It was right here."),(.48,.53,.05,"And now there are scissors on the desk. And tape."),(.225,.08,.05,"One book is missing, on the top shelf."),(.22,.34,.045,"The hourglass is upside down. Somebody is counting the time."),(.71,.87,.08,"And there are little pieces of colored paper on the floor.")],
"Scissors, tape, and colored paper. Do you know what he's doing? I have an idea.",10,24)
sala(7,'dining_room',"THE DINING ROOM","The dining room. Count everything you can count.","He's getting faster.","Five things. One of them is only a few minutes old.","How many chairs did you count?",
[(.5,.75,.1,"One chair is gone. The one in the middle."),(.5,.46,.06,"Your red flowers are yellow now. They're fresh."),(.28,.31,.06,"The clock is wrong. Or you were in the dark for a very long time."),(.92,.58,.07,"The radio is gone."),(.03,.57,.07,"And half of your plates are missing. How many people is he expecting?")],
"A chair, plates, and music. That's not a burglar. That's a guest list.",10,24,188)
sala(8,'laundry_room',"THE LAUNDRY ROOM","Next to the laundry room. Socks, boxes, bottles. Remember all of it.","Click.","Five changes. One of them is flying.","Look behind the shelf.",
[(.1,.5,.1,"The ladder is gone."),(.76,.3,.06,"One sock is missing. The green one. This one could be the washing machine, to be fair."),(.29,.2,.08,"Somebody opened a box."),(.4,.94,.09,"There are shoe prints, all over the floor."),(.375,.42,.05,"And there's a red balloon behind the shelf. Now, that's interesting.")],
"A balloon. I think I know what day it is. Do you?",10,24)
sala(9,'garage',"THE GARAGE","The garage. This is the hardest room so far. Every tool counts.","Somebody's giggling. In the dark.","Five things. Good luck with this one.","One is on the wall, one is on the car.",
[(.14,.7,.09,"The bicycle is gone. That's the big one."),(.48,.34,.045,"The hammer is missing."),(.3,.33,.05,"One can of paint is open. Yellow."),(.64,.55,.045,"There's a red ribbon on your car."),(.87,.67,.08,"And one tire is gone. There were more of them, I promise.")],
"Ribbons, balloons, yellow paint. He isn't hiding anymore. He's decorating.",11,26,615)
sala(10,'night_garden',"THE GARDEN","Out into the garden. Fresh air. One last look, and then we end this.","Even the moon went out.","Five things. The last one is very small.","Ask the frog.",
[(.15,.49,.08,"There's a light in the shed."),(.48,.55,.08,"The gate is open. A lot of people came through there."),(.61,.6,.06,"Your garden gnome is gone."),(.86,.72,.06,"There's a present on the bench."),(.29,.84,.045,"And the frog is wearing a party hat.")],
"Pillows, a knife, a duck, a teddy bear, a chair, a radio. There's one room left. And everything is down there.",11,26)
memoria('memo2',[('dining_room',.92,.58,.065),('night_garden',.61,.61,.05),('study',.575,.47,.07),('garage',.14,.68,.08)],2,"Last memory check. Which one of these is still where it belongs?","Think about the study.","C. The typewriter is still on the desk. The radio, the gnome, and the bicycle are gone.","STILL THERE")
s="ROOM 11 OF 11"
b('dark_basement',"Room eleven.",cartao=["ROOM 11","THE BASEMENT"],dur=1.9,selo="",sfx=[[2908,-13,.1,1.8]],trilha=188)
b('dark_basement',"You go down the stairs. It's dark. Somebody is breathing. No. A lot of people are breathing.",ate=(.5,.45,1.25),selo=s,resp=.8)
b('dark_basement',"Find the light switch.",de=(.5,.45,1.25),ate=(.57,.42,2.4),cam=2.0,selo=s,resp=.9,sfx=[[790,-15,0]])
b('surprise_party',"Surprise! It's your birthday. And you forgot it. Again.",ate=(.5,.5,1.1),pisca=1,selo="",resp=.6,trilha=2,sfx=[[2870,-9,0,1.7]])
b('surprise_party',"And everything he took is in this picture. The pillows, the knife, the duck, the teddy bear, the radio, the gnome, and the bicycle. Find all seven.",titulo=["FIND ALL","7 THINGS"],timer=26,fala2="One of them is swimming.",selo=s,conta=["FOUND","0 / 7"],ty=92)
pa=(.5,.5,1.05)
for i,(x,y,r,f) in enumerate([(.275,.52,.07,"The pillows are on the bench. Somebody's grandma has a bad back."),(.205,.57,.045,"The teddy bear got a seat, too."),(.13,.28,.07,"The radio, on the shelf."),(.3,.8,.07,"The knife. For the cake, of course."),(.565,.6,.05,"The duck is in the punch. Don't drink the punch."),(.55,.83,.06,"The gnome is next to the cake. He was invited."),(.1,.65,.09,"And your bicycle, with a red bow. He stole your bike, and he's giving it back as a present.")],1):
    b('surprise_party',f,de=pa,ate=(x,y,2.0),cam=.8,circ=[[x,y,r,.9]],selo=s,conta=["FOUND",f"{i} / 7"],resp=.35); pa=(x,y,2.0)
b('surprise_party',"And the man with the boots? That's your neighbor. He's been hiding behind that curtain for three hours. Say thank you.",de=pa,ate=(.84,.72,1.7),cam=1.1,circ=[[.865,.87,.07,1.6]],carimbo=["THE BOOTS",.7,.7,2.4],selo=s,conta=["FOUND","7 / 7"],resp=.9)
b('surprise_party',"So, how many changes did you find? Write your number in the comments, and the room that got you. If you like games like this, subscribe. The next one is waiting right here.",fim="HOW MANY DID YOU FIND?",ranks=[["0-15","SLEEPY"],["16-34","AWAKE"],["35-53","DETECTIVE"],["54/54","LEGEND"]],dur=21.5,selo="")
tot=sum(int(q['conta'][1].split(' / ')[1]) for q in B if q.get('conta') and q['conta'][1].startswith('0 /'))
tot+=2; B[-1]['ranks'][3][0]=f"{tot}/{tot}"; B[-1]['ranks'][2][0]=f"35-{tot-1}"
json.dump({"trilha":615,"batidas":B},open(D+'/batidas.json','w'),indent=1); json.dump({"casos":[]},open(D+'/roteiro.json','w')); print(len(B),'batidas; total de achados',tot)
