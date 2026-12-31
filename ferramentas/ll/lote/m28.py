"""m28.py: monta public/ll/ll028-guests/batidas.json (12 Guests, 1 Thief, 7 casos encadeados)"""
import json,os,shutil,subprocess
from PIL import Image
D='/home/claude/render-videos/public/ll/ll028-guests'; os.makedirs(D+'/cenas',exist_ok=True)
for k,s in {'d':'t/t28/cenas/d','c':'t/t28/cenas/c','s':'t/t28/cenas/s'}.items(): shutil.copy(f'/home/claude/ll/{s}.jpg',f'{D}/cenas/{k}.jpg')
for f in os.listdir('/home/claude/ll/c28'):
    if f.endswith('.jpg'): shutil.copy(f'/home/claude/ll/c28/{f}',f'{D}/cenas/{f}')
S="SUSPECTS LEFT"; B=[]; caso=[1]; resta=[12]; FORA=[]
G=[("CRANE",.071,.565),("LADY PLUME",.165,.52),("MR. BLACK",.252,.525),("CAPT. REED",.327,.52),("GOLDIE",.435,.515),("MADAME C.",.5,.505),("DR. STONE",.585,.505),("TIM",.66,.53),("THE HAT",.725,.515),("ROSA",.8,.54),("MOSS",.872,.525),("GRANNY",.953,.6)]; IX={g[0]:i for i,g in enumerate(G)}
def b(img,fala=None,de=(.5,.5,1),ate=None,**k):
    x=dict(img=img,de=list(de),ate=list(ate or (de[0],de[1],de[2]*1.05)),conta=[S,str(resta[0])],selo=f"CASE {caso[0]} OF 7"); 
    if fala: x['fala']=fala
    x.update(k); B.append(x); return x
def abre(n,t,img,mus=None):
    caso[0]=n; b(img,cartao=[f"CASE {n}",t],fala=f"Case {['zero','one','two','three','four','five','six','seven'][n]}.",dur=2.6,sfx=[[2908,-14,.1,2]],**({'trilha':mus} if mus else {}))
def caca(img,fala,titulo,resp,foco,r,carimbo,z=2.2,dica=None,t=16):
    """caça à pista: cena vazia, contagem, zoom"""
    b(img,fala,titulo=titulo,timer=t,**({'fala2':dica} if dica else {})); x,y=foco
    b(img,resp,de=(.5,.5,1.05),ate=(x,y,z),cam=.9,circ=[[x,y,r,.8]],carimbo=[carimbo,x+(.14 if x<.6 else -.14),min(y+.13,.86) if y<.7 else y-.17,1.6],resp=.7)
def cartas(nome,L):
    from PIL import ImageDraw,ImageFilter
    W,H=1376,774; im=Image.open(f'{D}/cenas/d.jpg').convert('RGB').resize((W,H)).filter(ImageFilter.GaussianBlur(16)); im=Image.blend(im,Image.new('RGB',(W,H),(20,20,34)),.65); d=ImageDraw.Draw(im)
    for i,q in enumerate(L):
        if isinstance(q,str): g=G[IX[q]]; q=('d',g[1],g[2],.043)
        g,x,y,r=q; a=Image.open(f'{D}/cenas/{g}.jpg').convert('RGB'); w,h=a.size; R=r*w; o=(h-w*9/16)/2; cx=min(max(x*w,R),w-R); cy=min(max(y*w*9/16+o,R),h-R); c=a.crop((int(cx-R),int(cy-R),int(cx+R),int(cy+R))).resize((280,280),Image.LANCZOS); X=62+i*324; Y=270
        d.rounded_rectangle([X-10,Y-10,X+290,Y+290],22,fill=(255,255,255),outline=(0,0,0),width=5); im.paste(c,(X,Y))
    im.save(f'{D}/cenas/{nome}.jpg',quality=95)
PC=[[(202+i*324)/1376,.27] for i in range(4)]
def rapida(nome,L,i,intro,fala,titulo,dica,resp,car,t=15):
    '''pergunta rápida com quatro cartas recortadas das cenas'''
    cartas(nome,L)
    if intro: b(intro[0],intro[1],**intro[2])
    b(nome,fala,titulo=titulo,letras=PC,timer=t,fala2=dica); x=PC[i][0]
    b(nome,resp,de=(.5,.5,1.05),ate=(x,.53,1.7),cam=.9,letras=PC,certa=i,circ=[[x,.53,.115,.9]],carimbo=[car,x+(.2 if x<.6 else -.2),.74,1.7],resp=.9)
def alibis(img,pos,falas,z=2.0):
    for q,((x,y),f) in enumerate(zip(pos,falas)): b(img,f,de=(x,y+.22,z*.96),ate=(x,y+.22,z),letras=pos,quem=q,resp=.45)
def pergunta(img,fala,titulo,pos,dica,t=18): b(img,fala,**({'ty':985} if any(.24<p[0]<.76 and p[1]<.21 for p in pos) else {}),titulo=titulo,letras=pos,timer=t,fala2=dica)
def resposta(img,pos,i,fala,foco,r,carimbo,at,z=2.1):
    x,y=foco; b(img,fala,de=(.5,.5,1.05),ate=(x,y,z),cam=.9,letras=pos,certa=i,circ=[[x,y,r,1.0]],carimbo=[carimbo,x+(.13 if x<.6 else -.13),y+.12 if y<.68 else y-.15,at],resp=.9)
def errados(img,pos,i,fala,T): b(img,fala,letras=pos,certa=i,erradas=T,resp=.5)
def placa(fala,*nomes):
    novos=[IX[n] for n in nomes]; b('d',fala,placa=[list(FORA),novos],dur=2.6+.45*len(novos),resp=.9,sfx=[[2364,-14,.9+.45*k,.3] for k in range(len(novos))]); FORA.extend(novos); resta[0]=12-len(FORA)

b('d',"A storm. An island. One hotel, and twelve guests at the table.",ate=(.5,.5,1.12),sfx=[[1490,-17,0,1.2]])
b('d',"One of them is a thief. You have seven cases to find out who. And every case is a clue for the last one.",de=(.12,.55,1.9),ate=(.88,.55,1.9),titulo=["12 GUESTS,","1 THIEF"])
b('d',"She wore the necklace for dinner, and then she locked it in a glass case. Four million dollars.",de=(.5,.5,1.12),ate=(.5,.54,2.6),cam=1.6)
b('d',"At nine o'clock, the lights went out.",escuro=.88,sfx=[[2908,-10,0,2]])
b('c',"When they came back on, the case was open. And empty.",ate=(.45,.5,1.15),pisca=1,resp=.6)
b('c',"The thief left two clues on this case. Can you find both?",de=(.45,.5,1.0),titulo=["FIND","2 CLUES"],timer=12,fala2="One is red, one is green.")
b('c',"Look at the lid. Red candle wax.",de=(.45,.5,1.15),ate=(.36,.2,2.5),cam=1.0,circ=[[.35,.17,.075,1.0]],leg="Clue 1: red wax",legt=1.1,resp=.9)
b('c',"And look at the lock. One green thread. Wool.",de=(.36,.2,2.5),ate=(.6,.76,2.5),cam=1.1,circ=[[.6,.8,.085,1.1]],leg="Clue 2: green wool",legt=1.3,resp=.9)
P=[[.14,.25],[.39,.32],[.61,.2],[.85,.24]]
alibis('s',P,["The waiter says he was lighting candles.","Granny says she was knitting, all evening.","The man in green says he was looking for the bathroom.","And the cook says he never left his kitchen."],1.9)
pergunta('s',"Two clues, one pair of hands. Who opened the case?",["WHO OPENED THE","CASE?"],P,"Remember. Both clues have to fit.")
b('s',"B. Her shawl is green wool, and it's coming apart. And look at her sleeve. Red wax.",de=(.5,.5,1.06),ate=(.4,.62,2.1),cam=.9,letras=P,certa=1,circ=[[.35,.75,.055,3.6]],carimbo=["SHE OPENED IT",.53,.71,4.6],resp=1.0)
errados('s',P,1,"A has the candle, but nothing green on him. C is green, but that's silk, not wool. And D can't open anything with those gloves.",[[0,.02],[2,.33],[3,.64]])
b('purple_envelope',"But we searched her, and she doesn't have the necklace. Somebody paid her to open that case. Cash, in a purple envelope.",ate=(.6,.6,1.7),circ=[[.62,.66,.15,5.2]],leg="Remember the purple envelope.",legt=5.6,resp=.9,sfx=[[2908,-12,0,2]])
placa("So Granny only opened it. She's not our thief. That leaves eleven.","GRANNY")
# ---- caso 2
abre(2,"THE GUEST WHO DIDN'T EAT",'empty_table')
b('empty_table',"The thief had to leave the table in the dark. So let's go back to the dining room.",ate=(.5,.5,1.1))
caca('empty_table',"Everybody says they never stood up. But this room says something else. What doesn't fit here?",["FIND THE","CLUE"],"Paw prints. Somebody went out into the rain, and came back with a dog.",(.75,.73),.1,"A DOG?",2.1,"Look at the floor.")
P=[[.15,.2],[.4,.27],[.64,.09],[.87,.24]]
b('four_plates',"These four sat closest to the door.",ate=(.5,.5,1.06),letras=P)
alibis('four_plates',P,["Captain Reed says the meat was delicious.","Old Mister Crane says he had two portions.","Lady Plume says she only eats fish.","And Goldie says she skips dinner, and goes straight to dessert."])
PA=P; P=[[.15,.63],[.4,.63],[.65,.63],[.875,.63]]
pergunta('four_plates',"One of them wasn't sitting here at all. Who left the table?",["WHO LEFT THE","TABLE?"],P,"The plates don't lie.")
resposta('four_plates',P,0,"A. Delicious, he says. He didn't touch it. And why is the Captain wet? It's not raining in the dining room.",(.15,.78),.1,"HE LEFT",3.4)
errados('four_plates',P,0,"B still has the sauce in his moustache. C left nothing but bones. And D had three desserts. That takes time.",[[1,.02],[2,.36],[3,.62]])
b('hidden_dog',"But he isn't our thief. Dogs aren't allowed in this hotel. So he hid his best friend in the barn, and brought him dinner.",ate=(.55,.5,1.3),resp=.8)
rapida('q2',["CRANE","LADY PLUME","CAPT. REED","GOLDIE"],1,('four_plates',"Before we go on, a quick memory check.",dict(de=(.64,.8,2.6),ate=(.64,.8,2.8),resp=.5)),"Whose plate had nothing but bones on it?",["WHOSE PLATE WAS","IT?"],"It wasn't the dog's.","B. Lady Plume. I only eat fish, she said. And that's the only true thing I heard at that table.","FISH ONLY")
placa("Four people, four alibis. All of them are out. Seven left.","CRANE","LADY PLUME","CAPT. REED","GOLDIE")
# ---- caso 3
abre(3,"THE MAN WHO ISN'T HIMSELF",'music_room',615)
b('music_room',"At nine o'clock, music came from this room. At least, that's what four people told me.",ate=(.5,.5,1.08))
caca('music_room',"One of them said, I played the piano, all evening. What's wrong with that?",["WHAT'S","WRONG?"],"There's a spider web on the piano, and dust all over it. Nobody has played that thing in years.",(.45,.47),.1,"DUST",2.2,"Don't look at the wine glass.")
P=[[.17,.2],[.36,.16],[.64,.18],[.88,.15]]
b('four_talents',"So one of these four is lying.",letras=P,ate=(.5,.5,1.06))
alibis('four_talents',P,["Doctor Stone says he was with a patient.","Rosa says she was singing.","Tim says he was playing the piano.","And Mister Black says he was practicing his card tricks."])
pergunta('four_talents',"So who isn't who he says he is?",["WHO IS NOT WHO HE","SAYS?"],P,"What is he hiding under his jacket?")
resposta('four_talents',P,2,"C. Tim, the famous pianist. But what's that in his jacket? A camera. He's not a pianist. He's a reporter.",(.68,.65),.08,"REPORTER",4.4,2.3)
errados('four_talents',P,2,"A really is a doctor. His patient has four legs, and we know that dog. B sang so loud that she broke a glass. And D could do this trick in his sleep.",[[0,.02],[1,.45],[3,.74]])
b('red_darkroom',"Tim came for the story of the year. And at nine o'clock, in the dark, he took one photo. Just one.",ate=(.62,.5,1.4),resp=.8)
b('red_darkroom',"Quick question. How many photos are hanging on that string?",titulo=["COUNT THE","PHOTOS"],timer=9)
b('red_darkroom',"Five. And none of them helps us. But the one he's hiding in his pocket does.",de=(.5,.5,1.05),ate=(.32,.25,1.7),cam=1.0,circ=[[.1,.26,.05,.5],[.265,.29,.045,.7],[.375,.28,.035,.9],[.455,.27,.03,1.1],[.525,.2,.035,1.3]],resp=.7)
placa("Tim was behind his camera. The doctor and Rosa were heard by the whole floor. Three more are out. Four left.","TIM","DR. STONE","ROSA")
# ---- caso 4
abre(4,"THE PHOTO FROM NINE O'CLOCK",'corridor_photograph')
b('corridor_photograph',"This is it. The corridor to the glass case, at nine o'clock. The flash caught a shadow.",ate=(.25,.45,1.6),resp=.5)
b('corridor_photograph',"Look at it carefully. All of it. You'll need this photo again.",de=(.25,.45,1.6),ate=(.5,.5,1.0),cam=1.2,titulo=["REMEMBER THIS","PHOTO"],timer=7)
P=[[.19,.2],[.405,.15],[.635,.2],[.855,.2]]
b('four_shadows',"I asked everybody who was still awake to stand in the same corridor.",ate=(.5,.5,1.05),letras=P)
alibis('four_shadows',P,["The waiter was bringing tea.","Mister Black was looking for his rabbit.","Moss was going out for some air. In a storm.","And this man didn't tell me his name. He never does."])
pergunta('four_shadows',"Whose shadow is in the photo?",["WHOSE SHADOW IS","IT?"],P,"Look at the hat. And at the coat.")
resposta('four_shadows',P,3,"D. A wide hat, and a long coat with the collar up. That's him.",(.855,.36),.09,"THAT'S HIM",3.0)
errados('four_shadows',P,3,"A doesn't wear a hat at work. B has a hat, but his is much taller. And C only has that hair.",[[0,.02],[1,.36],[2,.72]])
b('golden_badge',"I thought I had him. Then he opened his coat. He's an insurance detective. And he told me something strange.",ate=(.62,.55,1.6),resp=.6,sfx=[[2908,-12,2.2,2]])
b('golden_badge',"This necklace was insured last week. For twice the price. Somebody knew it would disappear.",de=(.62,.55,1.6),ate=(.76,.46,2.4),cam=1.0,circ=[[.76,.48,.08,1.2]],leg="Insured last week. For double.",legt=2.4,resp=.9)
placa("So he's out too. Three left. Mister Black, Moss, and the lady herself.","THE HAT")
# ---- caso 5
abre(5,"THE HOLE IN THE GARDEN",'garden_hole',188)
b('garden_hole',"Two in the morning. Somebody has been digging in the garden. And you know what people bury.",ate=(.45,.6,1.25),resp=.4)
caca('garden_hole',"The thief left in a hurry, and got hurt on the way. What did he run into?",["FIND THE","CLUE"],"The roses. Blue roses, with a lot of thorns. So we're looking for scratches.",(.7,.55),.15,"THORNS",1.7,"What's sharp in this garden?")
P=[[.18,.11],[.4,.12],[.635,.13],[.86,.12]]
b('four_hands',"Everybody in the kitchen. Show me your hands.",ate=(.5,.5,1.05),letras=P)
alibis('four_hands',P,["The cook says it's only potato dirt.","Moss says he fell down the stairs.","The waiter says he was closing the windows.","And Mister Black says a magician never gets dirty."],1.9)
pergunta('four_hands',"Who was digging in the garden?",["WHO DUG THE","HOLE?"],P,"Forget the dirt. Remember the roses.")
resposta('four_hands',P,1,"B. Those stairs have petals? There's a blue one in his hair. And look at his knees.",(.4,.2),.07,"HE DUG IT",3.2,2.3)
errados('four_hands',P,1,"A has dirt on his hands, but there's a potato in one of them. C is only wet. And D's gloves have never touched a shovel.",[[0,.02],[2,.44],[3,.62]])
b('the_ring',"He did bury something in that garden. A ring. He wanted Rosa to find it between the roses. And she said yes.",ate=(.52,.5,1.5),resp=.9)
rapida('q5',["CRANE","CAPT. REED","TIM","THE HAT"],1,None,"Everybody here has a secret. Quick check. Who was hiding a dog?",["WHO HID THE","DOG?"],"He was wet.","B. Captain Reed. Tim had a camera, and the man with the hat had a badge.","GOOD BOY")
placa("Moss isn't a thief. He's just very romantic. Two left.","MOSS")
# ---- caso 6
abre(6,"THE MAGICIAN'S SECRET",'magician_desk',615)
b('magician_desk',"Two names left. And one of them makes things disappear for a living. This is Mister Black's room.",ate=(.5,.55,1.12))
caca('magician_desk',"He says there's nothing here. But you've already seen something from this desk. What is it?",["YOU'VE SEEN THIS","BEFORE"],"The purple envelope. The same one that Granny had. So somebody paid him, too.",(.52,.65),.075,"AGAIN!",2.4,"Case one. Remember?")
P=[[.16,.3],[.395,.22],[.63,.35],[.85,.13]]
b('magic_tricks',"And there's red glass on that desk. So where's the necklace?",ate=(.5,.5,1.05),letras=P)
alibis('magic_tricks',P,["The hat? There's only a rabbit in there.","The cage? One dove, and it looks innocent.","The box? Nobody wants to look in there.","Or the flowers? They're made of paper."],1.9)
pergunta('magic_tricks',"Where did he hide it?",["WHERE IS THE","NECKLACE?"],P,"Paper flowers don't need water.")
resposta('magic_tricks',P,3,"D. There's a gold chain between the flowers, and a red stone.",(.87,.55),.07,"FOUND IT",3.0,2.4)
errados('magic_tricks',P,3,"A is just a rabbit. B is just a dove. And C is just a very bad place for a nap.",[[0,.02],[1,.3],[2,.58]])
b('melting_ruby',"Case closed? No. Put a real ruby in water, and nothing happens. This one is painted glass.",ate=(.74,.5,1.5),resp=.5,sfx=[[2908,-10,1.0,2]])
b('melting_ruby',"It's a copy. Somebody paid him to make it. So that everybody would look for the wrong one.",de=(.74,.5,1.5),ate=(.25,.35,1.6),cam=1.2,resp=.8)
rapida('q6',[('magician_desk',.52,.65,.06),('magician_desk',.69,.67,.075),('music_room',.83,.25,.075),('magician_desk',.15,.56,.1)],2,None,"Memory check. Three of these things are in his room. Which one isn't?",["WHICH ONE IS NOT","HIS?"],"Mister Black doesn't play music.","C. The violin. That one was next to the piano that nobody plays.","WRONG ROOM")
placa("Mister Black is out. And that leaves only the victim. Which makes no sense at all.","MR. BLACK")
# ---- caso 7
abre(7,"THE LAST GUEST",'four_handbags',188)
b('four_handbags',"Six in the morning. The police boat is on its way. And there's nobody left to ask. Unless we missed something.",ate=(.5,.5,1.06),resp=.4)
b('purple_envelope',"What do we know? Somebody paid Granny to open the case. In a purple envelope.",ate=(.6,.6,1.4),leg="1. The envelope",legt=1.5)
b('melting_ruby',"Somebody paid the magician to make a copy. Same envelope.",ate=(.6,.5,1.3),leg="2. The copy",legt=1.5)
b('golden_badge',"And somebody insured the necklace for twice the price. One week ago.",ate=(.7,.5,1.5),leg="3. The insurance",legt=1.5,resp=.5)
b('corridor_photograph',"And then there's the photo. We all looked at the shadow. But there's something else in it, and we all missed it. Find it.",titulo=["WHAT DID WE","MISS?"],timer=15,fala2="Look all the way down the corridor.",sfx=[[2908,-13,0,2]])
b('corridor_photograph',"There. In the mirror.",de=(.5,.5,1.0),ate=(.64,.45,4.2),cam=2.2,dur=3.4)
b('corridor_photograph',"A long black glove. And a red candle.",de=(.64,.45,4.2),ate=(.64,.45,4.4),circ=[[.64,.45,.035,.3]],carimbo=["A GLOVE",.7,.52,1.6],resp=1.0,sfx=[[2908,-10,0,2]])
rapida('q7',["LADY PLUME","GOLDIE","MADAME C.","ROSA"],2,None,"Four ladies had dinner here. Who was wearing long black gloves?",["WHO WORE THE","GLOVES?"],"Go back to the first minute of this video.","C. She was sitting right there, the whole time.","THE GLOVES")
b('d',"The lady who lost the necklace. But that's only a glove. We need proof.",de=(.5,.5,1.1),ate=(.5,.56,2.8),cam=1.4,circ=[[.5,.63,.05,1.6]],resp=.6)
P=[[.14,.25],[.4,.12],[.645,.25],[.865,.21]]
pergunta('four_handbags',"Ladies, please open your handbags. Where's the proof?",["WHO PAID","THEM?"],P,"You've seen that color twice.")
resposta('four_handbags',P,2,"C. Purple envelopes. Madame C. stole her own necklace.",(.63,.73),.08,"IT WAS HER",3.4,2.3)
errados('four_handbags',P,2,"A only has lipstick. B only has feathers. And D has a ring now, and other things on her mind.",[[0,.02],[1,.3],[3,.56]])
P=[[.155,.55],[.42,.1],[.62,.42],[.86,.32]]
b('lady_bedroom',"She gets the insurance money, twice the price, and she keeps the necklace. So where's the real one?",ate=(.5,.5,1.05),letras=P)
pergunta('lady_bedroom',"This is her room. Last question. Where is it?",["WHERE IS THE REAL","ONE?"],P,"She's always very proud of her hair.",18)
resposta('lady_bedroom',P,1,"B. There's something red, deep in those curls. That isn't her hair. It never was.",(.448,.38),.06,"FOUR MILLION",3.4,2.5)
errados('lady_bedroom',P,1,"A is only tea. C is only a very good dog. And D is really flowers this time.",[[0,.02],[2,.27],[3,.62]])
b('sunrise_boat',"So the thief goes home by boat. Alone. And everybody else gets breakfast. Even the dog.",ate=(.42,.6,1.3),resp=.8,trilha=2)
FORA.append(IX["MADAME C."]) if False else None
R=[["0-4","ROOKIE"],["5-8","DETECTIVE"],["9-12","INSPECTOR"],["13/13","LEGEND"]]
rapida('q8',["CRANE","GOLDIE","TIM","ROSA"],1,None,"One last thing. Who didn't come to the dock to say goodbye?",["WHO IS","MISSING?"],"There's still ice cream in the kitchen.","B. Goldie. She's having breakfast. Three ice creams.","DESSERT",12)
x=b('sunrise_boat',"So, how many did you get? One thief, and a lot of secrets. Write your score, and the moment you knew it was her. If you want another case like this, subscribe. The next one is waiting right here.",fim="HOW MANY DID YOU GET?",ranks=R,dur=21.5); 
for q in B[-1:]: q.pop('conta',None); q.pop('selo',None)
_p=sum(1 for q in B if q.get('timer') and q.get('titulo',[''])[0]!='REMEMBER THIS'); B[-1]['ranks']=[['0-6','ROOKIE'],['7-12','DETECTIVE'],[f'13-{_p-1}','INSPECTOR'],[f'{_p}/{_p}','LEGEND']]
json.dump({"trilha":188,"rostos":{"img":"d","r":.043,"lista":G},"batidas":B},open(D+'/batidas.json','w'),indent=1)
json.dump({"casos":[]},open(D+'/roteiro.json','w'))
perg=sum(1 for q in B if q.get("timer") and q.get("titulo",[""])[0]!="REMEMBER THIS"); print(len(B),'batidas',perg,'contagens',sum(len((q.get('fala','')+' '+q.get('fala2','')).split()) for q in B),'palavras')
