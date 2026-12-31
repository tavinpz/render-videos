"""m30.py: One of These Doesn't Belong (39 rodadas, 4 níveis)"""
import json,os,shutil
from PIL import Image,ImageDraw,ImageFilter
D='/home/claude/render-videos/public/ll/ll030-belong'; os.makedirs(D+'/cenas',exist_ok=True)
for p in ('c30a','c30b'):
    for f in os.listdir('/home/claude/ll/'+p):
        if f.endswith('.jpg'): shutil.copy(f'/home/claude/ll/{p}/{f}',f'{D}/cenas/{f}')
for k,s in {'snowmen':'s','penguins':'p','gnomes':'g'}.items(): shutil.copy(f'/home/claude/ll/t/t30/cenas/{s}.jpg',f'{D}/cenas/{k}.jpg')
# pirata: o gerador deixou todos iguais; espelha só o olho de um deles (fileira 2, quarto)
im=Image.open('/home/claude/ll/c30b/pirate_crew.jpg').convert('RGB'); w,h=im.size; e=w/1376
bx=tuple(int(v*e) for v in (999,303,1053,336)); c=im.crop(bx).transpose(Image.FLIP_LEFT_RIGHT)
m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle([4*e,3*e,c.size[0]-4*e,c.size[1]-3*e],int(8*e),fill=255); m=m.filter(ImageFilter.GaussianBlur(2*e)); im.paste(c,bx[:2],m); im.save(f'{D}/cenas/pirate_crew.jpg',quality=96)
# img, x, y, raio, zoom, pergunta, dica, resposta, carimbo, titulo no pé?
N=[("EASY",10,2,[
("snowmen",.18,.74,.13,1.9,"All of these are snowmen. Except one.","Snow doesn't get cold.","Down on the left. Snowmen don't need gloves. Or boots.","HE'S COLD",0),
("chess_knights",.155,.5,.1,2,"Fourteen chess pieces, and one liar. Who is it?","One of them is having lunch.","That one's a real horse. Chess horses don't eat carrots.","REAL HORSE",0),
("tin_cans",.79,.83,.075,2.2,"A shelf full of cans. One of them has a secret.","It really needs to breathe.","Bottom shelf. It has feet, and it's holding its breath. How long has it been standing there?","BREATHE!",0),
("bat_cave",.795,.45,.1,1.9,"Bats, sleeping upside down. Which one doesn't belong?","It only wakes up when it rains.","That's an umbrella. Somebody hung it there and never came back.","UMBRELLA",1),
("clown_cars",.12,.63,.1,2,"A circus full of happy clowns. One of them isn't happy.","He needs his coffee.","On the left. No makeup, no smile, only coffee. It's Monday for clowns, too.","MONDAY",0),
("mouse_cheese",.31,.42,.085,2.1,"Everybody in this cheese is a mouse. But one is a different kind of mouse.","It has a very long tail.","Technically, it's still a mouse. But this one doesn't eat cheese. It clicks.","CLICK",0),
("egg_carton",.865,.8,.1,1.9,"Don't make breakfast yet. One of these isn't an egg.","Look at the surface.","A golf ball. That would have been a very hard omelet.","GOLF BALL",0),
("robot_factory",.225,.4,.1,2,"Twenty robots. One of them has to be home for dinner.","Look for the tape.","That's a boy in a cardboard box. Nice try. The eyes don't even light up.","CARDBOARD",0),
("goldfish_bowls",.84,.645,.075,2.3,"Sixteen bowls, fifteen fish. What's in the last one?","It's orange, too. But it can't swim.","A carrot. And somebody has been feeding it for two weeks.","A CARROT",0),
("zebra_herd",.87,.77,.13,1.8,"All the zebras are going home. One of them has other plans.","Forget the stripes. Where are they going?","The last one is walking the other way. Maybe he forgot his keys.","WRONG WAY",0)]),
("MEDIUM",11,615,[
("penguins",.335,.42,.05,2.6,"One of these penguins takes the bus to work. Which one?","No, the big one is just big.","Back row, third from the left. He has a zipper, and brown shoes. Good try, Kevin.","KEVIN",0),
("ghost_party",.675,.83,.1,2,"A party for ghosts. One guest is still alive.","Ghosts don't need shoes.","He's a kid under a bed sheet, with sneakers. He only came for the candy.","ALIVE",0),
("ladybug_leaf",.24,.7,.075,2.3,"One of these ladybugs has never moved in its life.","Look for the legs.","It's a button. Four holes, no legs. Somebody's coat is open right now.","A BUTTON",0),
("swan_lake",.155,.49,.05,2.6,"The ballet has started. One dancer didn't have time to shave.","Second row.","On the left. That's a beautiful beard. And honestly, his legs are perfect.","STEVE",0),
("key_wall",.255,.83,.06,2.4,"Twenty-four golden keys. One of them won't open anything.","You already used one today.","That's a spoon. It opens a yogurt, if you're patient.","A SPOON",0),
("sheep_field",.31,.55,.075,2.3,"Count these sheep. And please don't fall asleep, because one of them is hungry.","Look at the fur. It has a zipper.","There he is. A wolf in a sheep costume. The oldest trick in the book.","A WOLF",0),
("bee_hive",.225,.76,.07,2.3,"Everybody in this hive is working. One of them is only pretending.","Bees have very good eyes.","That's a man with glasses and a striped sweater. He's been here since Tuesday, and he still hasn't made any honey.","NOT A BEE",0),
("koala_trees",.885,.6,.08,2.2,"Koalas sleep twenty hours a day. One of these never wakes up.","It has pockets.","On the right. That's a backpack with ears. Somebody is walking home without lunch.","A BACKPACK",0),
("frog_leaves",.255,.63,.065,2.3,"One of these frogs would like you to kiss him.","He's a little better dressed than the others.","He's wearing a crown. He's a prince. Or he's a frog who found a crown. You go first.","A PRINCE?",0),
("pumpkin_patch",.86,.6,.08,2.2,"Pumpkins. The same smile on every one. But one of them bounces.","Look at the lines.","That's a basketball. Same color, same smile, terrible soup.","BASKETBALL",0)]),
("HARD",13,188,[
("gnomes",.277,.47,.055,2.6,"Eighteen garden gnomes. Seventeen of them are made of clay.","Look at the faces.","Middle shelf, first on the left. He's sweating, he's blushing, and he's breathing. Don't buy that one.","ALIVE",1),
("stone_heads",.745,.57,.07,2.4,"These heads haven't moved for a thousand years. Well. One of them just did.","There's something on his nose.","A mosquito landed on his nose, and he can't scratch it. He doesn't have hands.","IT ITCHES",0),
("flamingo_lake",.297,.6,.1,2.1,"One of these flamingos was on sale for nine dollars.","Look at the legs.","No knee, no foot, only a metal stick. He's a garden flamingo. And he's living his dream.","PLASTIC",0),
("duck_pond",.22,.33,.06,2.5,"Rubber ducks. One of them can actually say quack.","Rubber doesn't have feathers.","Up on the left. That's a real duckling. He thinks this is his family. Nobody tell him.","QUACK",0),
("astronaut_crew",.79,.26,.09,2.3,"Sixteen people went to the moon. Fifteen are coming back.","Look at the hands.","Back row, on the right. Those are green hands. Nobody say anything. Stay calm, and close the door.","GREEN HANDS",0),
("owl_tree",.75,.26,.06,2.5,"A tree full of owls. One of them is just waiting for the others to fall asleep.","Owls don't have whiskers.","It's a cat. With feathers glued on. That took all afternoon.","MEOW",0),
("panda_forest",.12,.7,.08,2.2,"Pandas eat bamboo. Only bamboo. Always bamboo. Right?","Check what everybody is having for lunch.","On the left. That's a slice of pizza. And I don't blame him.","PIZZA",0),
("mushroom_ring",.81,.55,.065,2.4,"One of these mushrooms isn't poisonous. But I still wouldn't eat it.","It has a handle.","It's a tiny umbrella. So who's the owner? That's another riddle.","UMBRELLA",0),
("school_of_fish",.78,.7,.065,2.4,"All these fish are swimming to school. One of them can't swim very well.","He's afraid of getting water in his eyes.","He has a mask and a snorkel. A fish. With a snorkel. He's doing his best.","BEGINNER",0),
("snail_race",.86,.58,.07,2.3,"Every snail carries its house. One of them takes that very seriously.","Look for the window.","It has a window and a chimney. In this economy, that snail is rich.","HOMEOWNER",0)]),
("ALMOST IMPOSSIBLE",15,615,[
("crow_wires",.185,.57,.045,2.7,"A lot of crows on the wires. One of them came out of a washing machine.","Third wire.","That's a black sock with a beak. So that's where they all go.","A SOCK",0),
("cactus_desert",.81,.58,.09,2.2,"It's very hot, and nobody here is moving. But one of them would love a glass of water.","A cactus doesn't blink.","He has two eyes, and he's wearing sandals. Be careful if he wants a hug.","THIRSTY",0),
("santa_line",.885,.22,.06,2.5,"Eighteen Santas. One of them normally pulls the sleigh.","Look at the hats.","Back row, on the right. Antlers, and a very red nose. He wants to know how it feels to sit down.","REINDEER",0),
("soldier_parade",.81,.43,.05,2.7,"Wooden soldiers don't get tired. So who's this one?","It's getting late for him.","Middle row, on the right. He's yawning. And now you're yawning, too.","SO TIRED",0),
("ninja_roof",.23,.22,.065,2.6,"Sixteen ninjas. Silent, invisible, deadly. One of them is also very comfortable.","Look down. Look at the feet.","Pink bunny slippers. You can laugh. He didn't make any noise, did he?","FLUFFY",1),
("mask_shop",.82,.37,.065,2.5,"Every mask in this shop is empty. Every mask but one.","It's looking at something.","This one has blue eyes. And it's not looking at you. It's looking at the person behind you.","DON'T TURN",0),
("candle_altar",.217,.57,.05,2.7,"All of these candles are melting. One of them never will.","Wax drips.","No drops, no wax, perfectly straight. That's a piece of chalk with a painted flame.","CHALK",0),
("teddy_shelf",.92,.78,.08,2.2,"This is a toy shop. One of these teddy bears isn't for sale.","The others don't have claws.","That's a real bear cub. And if the baby is here, then where's the mother?","WHERE'S MOM?",0),
("pirate_crew",.745,.415,.04,3.0,"The last one. Sixteen pirates, and they all look the same. I promise, one of them is different.","It's not the beard. It's not the hat. It's the eye.","Second row, on the right. His patch is on the other eye. He forgot which one was missing.","OTHER EYE",0)])]
B=[]; tot=sum(len(n[3]) for n in N); r=0
def b(img,fala=None,de=(.5,.5,1),ate=None,**k):
    x=dict(img=img,de=list(de),ate=list(ate or (de[0],de[1],de[2]*1.05)))
    if fala: x['fala']=fala
    x.update(k); B.append(x)
b('soldier_parade',"In every picture, one of these doesn't belong. One of them is lying to you.",de=(.3,.6,1.5),ate=(.35,.6,1.3),sfx=[[1490,-17,0,1.2]])
b('ghost_party',f"{'Thirty-nine'} pictures. Four levels. It starts easy. Then it gets mean. Count your points.",de=(.6,.6,1.4),ate=(.3,.5,1.4),titulo=["39 PICTURES.","4 LEVELS"])
ENT=["Level one. Easy. If you miss one of these, go back to bed.","Level two. Medium. Now they're starting to hide.","Level three. Hard. You'll need to look at every single one.","Level four. Almost impossible. Most people lose their points right here."]
TT=["IS DIFFERENT","DOESN'T BELONG","IS LYING"]
for i,(niv,tm,mus,L) in enumerate(N):
    b(L[0][0],ENT[i],cartao=[f"LEVEL {i+1}",niv],selo="",sfx=[[2908,-15,.1,1.6]],trilha=mus,resp=.3)
    for (g,x,y,R,z,q,dica,resp,car,pe) in L:
        r+=1; s=f"{r} OF {tot}"
        k={'ty':985} if pe else {}
        b(g,q,titulo=["ONE",TT[r%3]],timer=tm,fala2=dica,selo=s,**k)
        m=.5/z; cx=min(max(x,m),1-m); cy=min(max(y,m),1-m); lado=1 if x<=cx+.001 else -1
        b(g,resp,de=(.5,.5,1.05),ate=(x,y,z),cam=.85,circ=[[x,y,R,.9]],carimbo=[car,round(cx+lado*.24/z,3),round(cy+(.3 if y<=cy+.02 else -.3)/z,3),1.7],selo=s,resp=.6)
b('pirate_crew',"That was all of them. So, how many did you find? Write your number in the comments, and the one that got you. If you like games like this, subscribe. The next one is waiting right here.",de=(.5,.5,1.2),ate=(.5,.5,1),fim="HOW MANY DID YOU FIND?",ranks=[["0-12","SLEEPY"],["13-25","AWAKE"],["26-38","DETECTIVE"],["39/39","LEGEND"]],dur=21.5,selo="")
json.dump({"trilha":2,"batidas":B},open(D+'/batidas.json','w'),indent=1); json.dump({"casos":[]},open(D+'/roteiro.json','w')); print(len(B),'batidas',tot)
