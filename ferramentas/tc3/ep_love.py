# Two Childhoods #20 — "Every Type of Childhood, and Who It Makes You Love" (sai 30/12/2026).
# Hospedeiro (23/12): WeirdlyHuman "How Your Childhood Affects the Way You Love", 313.728 em 3 semanas (XfIg7FLN-9o).
# Estudos conferidos em 23/12: Hazan & Shaver 1987 (JPSP, "love quiz" de jornal, 620 respostas, 56% seguros); Simpson, Collins, Tran & Haydon 2007 (JPSP, 78 pessoas de 12 meses a 20-23 anos);
# Dugan et al. 2025/2026 (JPSP, 705 pessoas, ~3 décadas; mãe e amizades; efeito pequeno); Roisman, Padrón, Sroufe & Egeland 2002 (Child Development, "earned secure").
from base import *
META = dict(id='tc020', pasta='tc/v20', titulo='Every Type of Childhood, and Who It Makes You Love')
L = fileira([('AUDITION', 'audition'), ('WEATHER', 'weather'), ('EMPTY HOUSE', 'empty'), ('NURSE', 'nurse'), ('WAR ROOM', 'warroom'), ('GOOD CHILD', 'goodkid'), ('???', 'calm')], 'WHICH HOUSE WAS YOURS?')
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='memoria', txt="Your childhood picked your last three relationships. You just signed for the delivery.", s='hall', aberta=True, a=[A(760, hu='choque', olhao=True)], pop=['nota:DELIVERED@2.6'], cam=['w', 0]),
    dict(txt="Think about it. Different names. Different haircuts. One of them had a boat. And somehow, it was always the same fight, in a different kitchen.", s='kitchen', a=[A(640, hu='raiva'), N('partner', 1200, hu='raiva')], b=bal(0, 'WHY IS IT ALWAYS', 'LIKE THIS?'), cam=['w', 0, 1]),
    dict(txt="You met somebody kind last year. Do you remember them? They texted when they said they would. They asked about your day. And you told your friends there was no spark.", s='dinner', a=[N('calm', 640, hu='feliz', br='mao'), A(1200, hu='neutro')], pop=['phone:GOOD MORNING :)|960|300@2.4'], cam=['w', 0, 1]),
    dict(txt="And then you met the other one. Late. Gorgeous. Gone for two days. And your whole body said, there you are.", s='dinner', n=True, a=[N('weather', 640, hu='riso'), A(1200, hu='feliz')], pop=['coracao@4.4'], cam=['w', 1, 0]),
    dict(txt="That wasn't a spark. That was a memory. You learned what love feels like before you could tie your shoes, in one specific house.", s='living', a=[P('parent', 560, hu='neutro'), Y(1050, hu='neutro')], pop=['idade:4@3.4'], cam=['w', 1, 0]),
    dict(clima='casa', txt="There are six houses that do this. Find yours, and you'll know who you keep choosing. The last one is the reason you left the kind one.", lin=L(tit=True, cont=False)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Audition', look='audition'),
    dict(clima='casa', txt="Second place? What happened?", s='kitchen', a=[P('audition', 640, hu='neutro', br='mao'), K(1150, hu='triste')], b=bal(0, 'SECOND PLACE?'), pop=['trofeu'], cam=[0, 1]),
    dict(txt="In this house, there was love. There was a lot of it. It came out when you won. Good grade, big hug. Bad game, quiet car.", s='living', a=[P('audition', 560, hu='riso', br='festa'), K(1050, hu='feliz')], pop=['nota:A+@4.0'], cam=['w', 0, 1]),
    dict(txt="Nobody ever said, I'll love you if. Nobody had to. You were seven, and you could read a face across a football field.", s='school', lousa='GAME DAY', a=[K(800, hu='neutro')], pop=['idade:7@4.0'], cam=['w', 0, 'v']),
    dict(txt="So you worked out the exchange rate. One trophy, one weekend of peace. A broken arm was worth almost as much, but you couldn't do that every month.", s='bedroom', a=[K(800, hu='neutro')], pop=['trofeu@1.6', 'moeda@3.4'], cam=['w', 0]),
    dict(txt="So as an adult, you date like it's a job interview. You're funny. You're low maintenance. You remember their sister's birthday. You're so impressive that nobody notices you've never asked for anything.", s='dinner', a=[A(640, hu='riso', br='festa'), N('partner', 1200, hu='riso')], pop=['clip:RESUME@1.4'], cam=['w', 0, 1]),
    dict(txt="And who do you pick? The one who's hard to impress. Because if they clapped right away, you wouldn't know what it was for.", s='dinner', n=True, a=[N('boss', 640, hu='neutro'), A(1200, hu='triste')], cam=[0, 1, 'w']),
    dict(txt="And when somebody loves you on an ordinary Wednesday, in sweatpants, for no reason, you get suspicious. What did I do? What do they want?", s='apart', a=[A(640, hu='choque'), N('partner', 1200, hu='riso')], b=bal(0, 'WHAT DO', 'THEY WANT?', pensa=True), cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this. Let somebody see you on a bad day, before you've cleaned it up. No jokes. Don't bring a cake. See who stays when there's nothing to clap for.", s='apart', a=[A(640, hu='triste', lag=True), N('partner', 1150, hu='feliz')], cam=['w', 0, 1]),

    # ---------- 2 ----------
    dict(sec=2, nome='The Weather House', look='weather'),
    dict(clima='memoria', som=['porta'], txt="You heard the key in the door. And you listened to how it turned.", s='hall', n=True, a=[K(800, hu='choque', olhao=True, br='medo')], pop=['idade:9@2.4'], cam=['w', 0]),
    dict(txt="Some nights, they came home singing. There was pizza. There was dancing in the kitchen. And some nights, the exact same person came in, and everybody went upstairs.", s='kitchen', a=[P('weather', 640, hu='riso', br='festa'), K(1150, hu='riso')], cam=['w', 0, 1]),
    dict(txt="And nobody told you which night it was. So you became a weather station. You can still tell somebody's mood from the way they put down a cup.", s='kitchen', n=True, a=[P('weather', 640, hu='raiva'), K(1150, hu='choque')], pop=['prato@4.6'], cam=['w', 1, 0]),
    dict(txt="Here's what that does. If love is there every day, you relax. If it's never there, you leave. But if it's there sometimes, you stay, and you wait, and you watch the door.", s='living', a=[K(960, hu='triste')], pop=['relogio:MAYBE TODAY@5.0'], cam=['w', 0, 'v']),
    dict(txt="And at thirty, somebody doesn't text back for five hours, and you've already planned the breakup, written the speech, and divided the furniture.", s='apart', n=True, a=[A(760, hu='choque')], pop=['idade:30', 'phone:SEEN 2:14 PM|1150|430@0.8'], cam=['w', 0, 'v']),
    dict(txt="Then they answer. Sorry! I was at the dentist. And it feels like the sun came out. That feeling is why you'll never date a calm person.", a=[A(760, hu='riso')], pop=['phone:SORRY! DENTIST|1150|430'], cam=[0, 'w']),
    dict(txt="It's the same machine they use in casinos. Nobody sits for nine hours in front of a machine that pays every time.", s='living', n=True, a=[A(960, hu='neutro')], pop=['relogio:9 HOURS@2.8', 'moeda@4.2'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this. When the panic comes, put a name on the date. This is Tuesday. And this feeling is from nineteen ninety eight. It really does take some of the air out of it.", s='bedroom', n=True, a=[A(800, hu='neutro')], pop=['stamp:1998@4.6'], cam=['w', 0]),

    # ---------- 3 ----------
    dict(sec=3, nome='The Empty House', look='empty'),
    dict(clima='memoria', som=['chave'], txt="You had your own key at eight.", s='hall', aberta=True, a=[K(900, hu='neutro')], pop=['idade:8', 'cadeado@0.8'], cam=['w', 0]),
    dict(txt="Nobody was cruel. There was food. There was a note on the fridge. They worked, or they were tired, or they were in the next room, behind a door you'd learned not to knock on.", s='kitchen', a=[K(960, hu='neutro')], pop=['nota:BACK AT 9@1.6'], cam=['w', 0, 'v']),
    dict(txt="So you got good at it. You cooked. You fixed your own bike. You cried in the bathroom, with the tap on, and you came out, and you said you had a cold.", s='bedroom', n=True, a=[K(800, hu='triste')], pop=['suor@4.0'], cam=['w', 0]),
    dict(txt="People call you independent. They say it like a compliment. Nobody asks how old you were when you started.", s='office', a=[A(760, hu='neutro'), N('c3', 1250, hu='riso')], b=bal(1, 'SO INDEPENDENT!'), cam=['w', 1, 0]),
    dict(txt="And in love, you're wonderful for four months. Then somebody leaves a toothbrush at your place. And you look at that toothbrush the way other people look at a snake.", s='apart', a=[A(760, hu='choque', olhao=True)], pop=['relogio:4 MONTHS@1.4', 'interroga@4.0'], cam=['w', 0, 'v']),
    dict(txt="So you start finding things. The way they chew. The way they say library. By Friday, you've got a list, and the list is very convincing.", s='dinner', a=[N('partner', 640, hu='feliz'), A(1200, hu='neutro')], pop=['clip:THE LIST@4.6'], cam=['w', 1, 0]),
    dict(txt="They didn't do anything wrong. They just got close enough to be missed. And you promised yourself, with a key in your hand, that you'd never need that again.", s='hall', aberta=True, a=[A(960, hu='triste')], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this. Ask for something small that you could absolutely do yourself. Can you pick me up? And then, let them.", s='apart', a=[A(640, hu='neutro', br='mao'), N('partner', 1150, hu='feliz')], b=bal(0, 'CAN YOU', 'PICK ME UP?'), cam=[0, 1, 'w']),

    # ---------- 4 ----------
    dict(sec=4, nome='The Little Nurse', look='nurse'),
    dict(clima='memoria', txt="Mommy's having a hard day. Can you be my big helper?", s='bedroom', a=[P('collapse', 640, hu='triste', lag=True), Y(1050, hu='neutro')], b=bal(0, 'BE MY BIG', 'HELPER?'), cam=[0, 1]),
    dict(txt="You were six. You brought water. You brought a blanket. You did your funny voice. And when she smiled, it was the best thing you'd ever done in your life.", a=[P('collapse', 640, hu='feliz'), Y(960, hu='riso', br='festa')], pop=['idade:6', 'coracao@5.4'], cam=['w', 1, 0]),
    dict(txt="So that's what love is. Somebody hurts, and you fix it. And if nobody hurts, what are you even for?", s='living', a=[K(960, hu='neutro')], pop=['interroga@3.6'], cam=[0, 'w']),
    dict(txt="You've dated a man between jobs. You've dated a woman between cities. You've dated a poet. You have never, in your life, dated somebody with a dentist and a savings account.", s='apart', a=[N('c5', 560, hu='triste', lag=True), A(1050, hu='feliz', br='abraco')], pop=['clip:PATIENT NO. 4@3.6'], cam=['w', 0, 1]),
    dict(txt="Your friends have a name for it. They say you've got a type. You don't have a type. You've got a uniform.", s='dinner', a=[N('c1', 560, hu='riso'), N('c4', 960, hu='riso'), A(1400, hu='neutro')], cam=['w', 2, 0]),
    dict(txt="And then they get better. You did it. They've got a job, and a haircut. And they leave. Or you do. Because the shift is over.", s='hall', aberta=True, a=[N('c5', 560, hu='riso'), A(1050, hu='triste')], cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this. On the third date, don't ask what's wrong. Tell them what's wrong with you. And watch what they do with it. That's the whole test.", s='dinner', a=[A(640, hu='triste', br='mao'), N('partner', 1200, hu='feliz')], pop=['relogio:DATE 3'], cam=['w', 0, 1]),

    # ---------- 5 ----------
    dict(sec=5, nome='The War Room', look='warroom'),
    dict(clima='memoria', som=['bate'], txt="Go to your room! This doesn't concern you!", s='living', a=[P('warroom', 560, hu='raiva', br='aponta'), P('dad', 960, hu='raiva'), K(1450, hu='choque', br='medo')], pop=['grito'], cam=[0, 2, 'w']),
    dict(txt="It concerned you. The walls were thin. You knew about the money. You knew about Denise. You lay there, doing the math on who you'd live with.", s='bedroom', n=True, a=[K(800, hu='triste', br='medo')], b=bal(0, 'MOM, OR DAD?', pensa=True), cam=['w', 0, 'v']),
    dict(txt="Kids from this house grow up into one of two people. The first one fights about everything. Because in their house, if somebody was yelling, at least somebody was still there.", s='kitchen', a=[A(640, hu='raiva', br='aponta'), N('partner', 1200, hu='choque')], cam=['w', 0, 1]),
    dict(txt="And the second one never fights at all. It's fine. Whatever you want. They swallow it, for three years. And then one day, over a dishwasher, they move out.", s='kitchen', a=[A(640, hu='neutro'), N('partner', 1200, hu='feliz')], b=bal(0, "IT'S FINE."), pop=['relogio:3 YEARS@4.0'], cam=['w', 0, 1]),
    dict(txt="In Minnesota, researchers started with babies, twelve months old, and followed them into their twenties. Then they sat them down with the person they loved, and asked them to talk about a fight.", s='school', lousa='20 YEARS', a=[Y(560, hu='neutro'), A(960, hu='neutro'), N('partner', 1350, hu='neutro')], pop=['fonte:Simpson, Collins, Tran & Haydon, J. Personality & Social Psychology, 2007', 'num:78|people@2.4'], cam=['w', 0, 1, 'v']),
    dict(txt="And there was a thread. A long one. The babies who'd felt safe did better with other kids at school. Those kids had closer friends as teenagers. And those teenagers were gentler with the person they loved.", s='living', a=[Y(400, hu='feliz'), K(800, hu='feliz'), A(1250, hu='feliz')], pop=['fonte:Simpson, Collins, Tran & Haydon, J. Personality & Social Psychology, 2007', 'coracao@8.4'], cam=['w', 0, 1, 2]),
    dict(txt="Not a chain. A thread. It can be picked up at any point along the way. Remember that. It matters in about two minutes.", a=[K(800, hu='neutro'), A(1250, hu='feliz')], cam=['w', 1]),
    dict(clima='esperanca', txt="Try this. In the middle of the next fight, say the thing nobody said in that living room. I'm angry, and I'm not leaving.", s='kitchen', a=[A(640, hu='neutro', br='mao'), N('partner', 1200, hu='choque')], b=bal(0, "I'M ANGRY, AND", "I'M NOT LEAVING."), cam=[0, 1, 'w']),

    # ---------- 6 ----------
    dict(sec=6, nome='The Good Child', look='goodkid'),
    dict(clima='casa', txt="She's never any trouble!", s='living', a=[P('parent', 560, hu='riso', br='mao'), N('c6', 960, hu='riso'), K(1400, hu='neutro')], b=bal(0, 'NEVER ANY', 'TROUBLE!'), cam=[0, 2, 'w']),
    dict(txt="You were easy. That was your whole name. Your brother was the smart one, or the sick one, or the one on fire. And you were easy.", a=[S('sib', 640, hu='raiva', br='festa'), K(1150, hu='neutro')], cam=['w', 1, 0]),
    dict(txt="You learned that the way to be loved was to take up less room. Eat what there is. Want what they want. Say you're not cold.", s='dinner', a=[K(960, hu='neutro')], b=bal(0, "I'M NOT HUNGRY."), cam=['w', 0, 'v']),
    dict(txt="And it worked. Nobody ever worried about you. And it took you about twenty years to notice that that's not a compliment.", s='bedroom', n=True, a=[K(800, hu='triste')], pop=['relogio:20 YEARS@3.6'], cam=['w', 0, 'v']),
    dict(txt="So somebody asks you out, and says, what do you feel like eating? And you honestly don't know. You've been not picky for so long that you never found out.", s='dinner', a=[N('partner', 640, hu='feliz', br='mao'), A(1200, hu='choque')], b=bal(1, "I DON'T MIND!"), pop=['interroga@3.0'], cam=[0, 1, 'w']),
    dict(txt="And who finds you? Somebody with a lot of opinions. It's so restful, at first. They choose the couch. They choose the friends. And one day, you can't find anything in your own house that belongs to you.", s='apart', a=[N('boss', 640, hu='riso', br='aponta'), A(1200, hu='triste')], cam=['w', 0, 1, 'v']),
    dict(clima='esperanca', txt="Try this. Send something back at a restaurant. Politely. The soup is cold. The world won't end. I know it feels like it will.", s='dinner', a=[A(760, hu='choque', br='mao'), N('c6', 1250, hu='feliz')], b=bal(0, 'THE SOUP', 'IS COLD.'), cam=[0, 1, 'w']),

    # ---------- 7 VIRADA ----------
    dict(sec=7, nome='The Boring One', look='calm'),
    dict(clima='memoria', txt="Which brings us back to the kind one. The one with no spark.", s='dinner', a=[N('calm', 640, hu='feliz'), A(1200, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="You weren't bored. You were waiting for something bad to happen. And it didn't. And your body didn't have a word for that. So it used the closest one it had.", s='apart', n=True, a=[A(760, hu='choque')], b=bal(0, 'BORING?', pensa=True), cam=['w', 0, 'v']),
    dict(txt="Think about how a house sounds when the fridge switches off. You didn't know it was humming until it stopped. That's what they were. They were the quiet.", s='kitchen', n=True, a=[A(960, hu='choque')], cam=['w', 0, 'v']),
    dict(txt="So are you stuck? In nineteen eighty seven, two psychologists put a love quiz in a newspaper. Six hundred and twenty people cut it out, and mailed it in.", s='school', lousa='LOVE QUIZ', a=[A(760, hu='feliz')], pop=['fonte:Hazan & Shaver, J. Personality & Social Psychology, 1987', 'num:620|answers@4.4'], cam=['w', 0, 'v']),
    dict(txt="A little over half of them said that closeness came pretty easily. The rest were running, or chasing. And that paper started forty years of people blaming their mothers.", a=[A(640, hu='neutro'), O(1150, hu='choque', look='old')], pop=['num:56%|felt secure@0.8', 'fonte:Hazan & Shaver, J. Personality & Social Psychology, 1987'], cam=['w', 1, 0]),
    dict(txt="But then somebody followed seven hundred people, from the crib to thirty. And yes, childhood was there. You could see it. It was just much smaller than anybody expected.", s='school', lousa='AGE 0 TO 30', a=[Y(640, hu='feliz'), A(1100, hu='feliz')], pop=['fonte:Dugan et al., J. Personality & Social Psychology, 2025', 'num:705|people@1.4'], cam=['w', 0, 1, 'v']),
    dict(txt="And it wasn't only the parents. Friendships counted too. The kid who saved you a seat on the bus? They were teaching you how to love somebody.", s='school', lousa='BUS 14', a=[K(700, hu='riso'), S('c2', 1100, hu='riso')], pop=['coracao@4.4', 'fonte:Dugan et al., J. Personality & Social Psychology, 2025'], cam=['w', 0, 1]),
    dict(clima='esperanca', txt="There's even a name for people who start out in one of those six houses, and end up somewhere safe. Earned secure. Not lucky secure. Earned.", s='therapy', a=[A(760, hu='feliz')], pop=['stamp:EARNED@4.4', 'fonte:Roisman, Padrón, Sroufe & Egeland, Child Development, 2002'], cam=['w', 0]),
    dict(txt="When researchers tracked down adults who'd had a rough start as babies, and later found their footing, they were doing just fine in love.", s='living', a=[A(700, hu='feliz'), N('calm', 1100, hu='feliz')], pop=['fonte:Roisman, Padrón, Sroufe & Egeland, Child Development, 2002', 'coracao@5.0'], cam=['w', 0, 1]),
    dict(txt="So the spark isn't a compass. It's an old address. It only tells you where you used to live.", s='hall', aberta=True, a=[A(960, hu='neutro')], pop=['clip:OLD ADDRESS@2.0'], cam=['w', 0]),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So, which house was yours? Audition, Weather, Empty House, Nurse, War Room, or Good Child? Write it in the comments. Bonus points if you can name who it made you date. First letter only.", lin=L(tit=True, cont=False)),
    dict(txt="Subscribe if you've ever left somebody for being nice. And the next one's about the parent who acts like nothing happened. A few of these houses had one.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(clima='esperanca', som=['fone'], txt="Your phone lights up. It's the kind one. Hey, no pressure. I just heard our song in a supermarket. And there's no spark. It's quiet. It's warm. And this time, you know what that is.", s='apart', n=True, a=[A(760, hu='feliz')], pop=['phone:HEARD OUR SONG :)|1150|430', 'coracao@9.0'], gap=0.4, cam=['w', 0, 'v']),
]
FIM = dict(dur=20, titulo='', looks=['audition', 'weather', 'empty', 'nurse', 'warroom', 'goodkid'])
