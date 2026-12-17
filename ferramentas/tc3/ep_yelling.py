# Two Childhoods #14 — "Every Type of Yelling Parent, Explained" (sai 18/12/2026).
# Hospedeiro (17/12): Dad Verb "Why Your Kids Only Listen When You Yell", 164,5 mil em 9 dias (84iDYPaLZeo). Vizinho do nosso Strict Parent (o mais visto do canal).
# Estudos conferidos em 17/12: Graham, Fisher & Pfeifer 2013 (Psychological Science, 20 bebês de 6 a 12 meses, dormindo, fMRI);
# Wang & Kenny 2014 (Child Development, 967 adolescentes, 2 anos; carinho não anulou o efeito; relação nos dois sentidos);
# Straus & Field 2003 (J. Marriage and Family, 991 pais: 90% aos 2 anos, 98% aos 5); Vissing et al. 1991 (Child Abuse & Neglect, 3.346 pais);
# Mikolajczak, Gross & Roskam 2019 (Clinical Psychological Science, esgotamento parental, 2 estudos longitudinais).
from base import *
META = dict(id='tc014', pasta='tc/v14', titulo='Every Type of Yelling Parent, Explained')
L = fileira([('VOLCANO', 'volcano'), ('FAR AWAY', 'faraway'), ('6 PM', 'sixpm'), ('SMILER', 'smiler'), ('SIDELINE', 'sideline'), ('SORRY', 'sorry'), ('???', 'loop')], 'WHICH ONE RAISED YOU?')
BEATS = [
    # ---------- GANCHO: a porta da garagem ----------
    dict(clima='memoria', som=['porta'], txt="You hear the garage door. And before anyone yells, your whole body checks the house.", s='bedroom', n=True, a=[K(960, hu='choque', olhao=True)], pop=['suor'], cam=['w', 0, 'v']),
    dict(txt="Shoes on the rug? Dish in the sink? TV too loud? You're eight years old, and you're doing a safety inspection.", s='living', n=True, a=[K(960, hu='choque', br='mao')], pop=['clip:CHECKLIST', 'idade:8@1.0'], cam=[0, 'w', 'v']),
    dict(som=['bate'], txt="Who left this here?", s='hall', n=True, aberta=True, a=[P('volcano', 620, hu='raiva', br='aponta'), K(1180, hu='choque', br='medo')], b=bal(0, 'WHO LEFT', 'THIS HERE?!'), pop=['grito'], cam=[0, 1]),
    dict(txt="It's a backpack. It was one backpack.", a=[P('volcano', 620, hu='raiva'), K(1180, hu='triste')], cam=['w', 1]),
    dict(txt="Now you're thirty two. Nobody's yelled at you in years. Then your boss closes a door a little too hard.", som=['bate@5.2'], s='office', a=[A(760, hu='neutro'), N('boss', 1400, hu='neutro')], pop=['idade:32'], cam=['w', 0, 1, 0]),
    dict(txt="And for one second, you're eight again.", s='office', a=[A(760, hu='choque', olhao=True, br='medo')], pop=['suor'], cam=[0]),
    dict(txt="Here's what nobody tells you. Not all yelling is the same. There are very different yellers, and each one teaches a kid a different lesson.", s='living', a=[P('volcano', 560, hu='raiva'), K(960, hu='triste'), P('sixpm', 1380, hu='raiva')], cam=['w', 0, 2, 1]),
    dict(clima='casa', txt="So let's find yours.", lin=L(tit=True, cont=False)),
    dict(txt="And watch for the last one. Almost everybody watching this has been it.", lin=L(6, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Volcano', look='volcano'),
    dict(clima='memoria', txt="I'm fine. I said I'm fine.", s='kitchen', a=[P('volcano', 640, hu='neutro'), K(1180, hu='neutro')], b=bal(0, "I'M FINE."), cam=[0, 1]),
    dict(txt="The Volcano was quiet for three days. Short answers. Cabinets closing a little harder than they needed to.", som=['bate@3.4'], s='kitchen', a=[P('volcano', 640, hu='neutro', br='mao'), K(1180, hu='choque', olhao=True)], pop=['relogio:DAY 3'], cam=['w', 0, 1]),
    dict(txt="Then somebody spilled juice. And it was never about the juice.", som=['bate@1.9'], a=[P('volcano', 640, hu='raiva', br='aponta', olhao=True), K(1180, hu='choque', br='medo')], b=bal(0, 'EVERY SINGLE TIME!'), pop=['grito'], cam=[1, 0, 'w']),
    dict(txt="Afterwards, everybody cleaned the kitchen in silence. And nobody ever mentioned it again. Which meant the kid never found out what they'd actually done wrong.", a=[P('volcano', 640, hu='neutro'), K(1180, hu='triste')], pop=['interroga'], cam=['w', 1, 0]),
    dict(txt="The yelling wasn't even the worst part. The worst part was the waiting.", s='bedroom', n=True, a=[K(960, hu='triste')], cam=['w', 0]),
    dict(txt="So the kid became a weather forecaster. They could read footsteps. They could read a car door. They could read a sigh from two rooms away.", som=['passos@2.4', 'passos@2.9', 'passos@3.4'], a=[K(960, hu='choque', olhao=True, ol=[0.7, 0])], pop=['clip:FORECAST'], cam=[0, 'v', 'w']),
    dict(txt="They knew which stair squeaked. They knew that keys on the counter meant a good night, and keys thrown on the counter meant, go do your homework.", som=['chave@3.2', 'bate@5.0'], s='hall', n=True, a=[K(760, hu='neutro', ol=[0.8, 0])], cam=['w', 0, 'v']),
    dict(txt="And this starts earlier than you'd think. In one brain scan study, babies were played voices while they were fast asleep.", s='bedroom', n=True, a=[Y(960, hu='neutro')], pop=['fonte:Graham, Fisher & Pfeifer, Psychological Science, 2013'], cam=['w', 0]),
    dict(txt="Babies from homes with more arguing had a stronger brain response to a very angry voice. Asleep. Not even a year old.", a=[Y(960, hu='choque')], pop=['fonte:Graham, Fisher & Pfeifer, Psychological Science, 2013', 'num:6-12|months old@3.4'], cam=[0, 'w', 'v']),
    dict(txt="At thirty, the Volcano's kid asks one question more than any other. Are you mad at me?", s='apart', a=[A(640, hu='triste'), N('partner', 1250, hu='neutro')], b=bal(0, 'ARE YOU MAD', 'AT ME?'), pop=['idade:30'], cam=['w', 0, 1]),
    dict(txt="You're not. You're just tired. But quiet never meant tired in their house.", a=[A(640, hu='neutro'), N('partner', 1250, hu='choque')], cam=[1, 0]),
    dict(txt="So they clean. They apologize for nothing. They make you a sandwich you didn't ask for, and watch your face while you eat it.", s='kitchen', a=[A(640, hu='feliz', br='mao'), N('partner', 1250, hu='neutro')], pop=['prato'], cam=[0, 1, 'w']),
    dict(clima='esperanca', txt="Try this, if that's you. Ask once, then believe the answer. If they say they're tired, let them be tired.", s='apart', a=[A(640, hu='neutro', br='mao'), N('partner', 1250, hu='feliz')], b=bal(1, 'JUST TIRED.'), cam=[0, 1, 'w']),

    # ---------- 2 ----------
    dict(sec=2, nome='The Long Distance Yeller', look='faraway'),
    dict(clima='casa', txt="Dinner! Dinner! I'm not saying it again! Dinner!", s='kitchen', a=[P('faraway', 760, hu='raiva')], b=bal(0, 'DINNERRR!'), pop=['grito'], cam=[0, 'w']),
    dict(txt="The Long Distance Yeller wasn't angry. They were just in another room. Always in another room.", s='hall', a=[P('faraway', 640, hu='neutro')], cam=['w', 0]),
    dict(txt="The whole house ran on shouting. Where's the remote! What! The remote! What! Come here! No, you come here!", s='living', a=[P('faraway', 520, hu='raiva'), K(1380, hu='raiva')], b=bal(1, 'WHAAAT?!'), pop=['grito'], cam=[0, 1, 'w']),
    dict(txt="And honestly? If the words are friendly, loud is just loud. Some families are loud the way some families are tall.", s='dinner', a=[P('faraway', 520, hu='riso'), K(960, hu='riso'), P('mom', 1400, hu='riso')], cam=['w', 1, 0, 2]),
    dict(txt="You can tell it's this kind by what happens next. Nobody flinches. The kid yells back, what, with a mouth full of cereal, and keeps watching TV.", s='living', a=[K(960, hu='riso')], b=bal(0, 'IN A MINUTE!'), cam=['w', 0, 'v']),
    dict(txt="What worries researchers isn't only the volume. It's the words.", s='school', lousa='WORDS', a=[A(960, hu='neutro')], cam=['w', 0]),
    dict(txt="When scientists measure the harmful kind, they're counting shouting, cursing and insults. Lazy. Stupid. What is wrong with you.", s='kitchen', a=[P('volcano', 640, hu='raiva', br='aponta'), K(1180, hu='triste', lag=True)], b=bal(0, 'WHAT IS WRONG', 'WITH YOU?'), pop=['fonte:Wang & Kenny, Child Development, 2014'], cam=[0, 1, 'w']),
    dict(txt="Dinner's ready at ninety decibels never hurt anybody's feelings.", s='kitchen', a=[P('faraway', 760, hu='riso', br='festa')], pop=['coracao'], cam=[0]),
    dict(txt="At thirty, this kid talks at a volume that scares their coworkers. And gets told to calm down while feeling completely calm.", s='office', a=[A(760, hu='riso', br='festa'), N('boss', 1400, hu='choque', olhao=True)], b=bal(0, 'I AM CALM!'), pop=['idade:30'], cam=['w', 0, 1]),
    dict(clima='esperanca', txt="Try this, if that was your house. Walk to the room. Every time. Same sentence, half the volume, and suddenly people answer you.", s='living', a=[A(640, hu='feliz', br='mao'), K(1180, hu='feliz')], cam=['w', 0, 1]),

    # ---------- 3 ----------
    dict(sec=3, nome='The 6 PM Yeller', look='sixpm'),
    dict(clima='memoria', txt="I just walked in the door! Can I have five minutes?", s='hall', a=[P('sixpm', 640, hu='raiva'), K(1180, hu='triste')], aberta=True, b=bal(0, 'FIVE MINUTES!', 'PLEASE!'), pop=['relogio:6:04 PM'], cam=[0, 1]),
    dict(txt="In the morning, this parent was wonderful. Pancakes. Jokes. Silly voices.", s='kitchen', a=[P('sixpm', 640, hu='riso', br='festa'), K(1180, hu='riso')], pop=['relogio:7:30 AM'], cam=['w', 0, 1]),
    dict(txt="By six, there was nothing left. Same parent. Same kid. Empty tank.", s='living', n=True, a=[P('sixpm', 640, hu='triste')], pop=['relogio:6:00 PM', 'suor'], cam=['w', 0]),
    dict(txt="The bills were on the counter. The phone was still buzzing. Somebody needed a ride, somebody needed a signature, and the pasta was boiling over.", s='kitchen', a=[P('sixpm', 640, hu='choque', br='medo')], pop=['phone:BOSS: CALL ME|980|420', 'nota:BILLS@1.0'], cam=['w', 0, 'v']),
    dict(txt="And the kid, who'd been saving up a story all day, got the worst hour of somebody they loved.", a=[K(960, hu='triste')], pop=['nota:A+'], cam=[0, 'v']),
    dict(txt="What made it confusing was the morning. Because the pancakes were real. So which one was the real parent? A kid can spend twenty years on that question.", s='kitchen', a=[K(640, hu='neutro'), P('sixpm', 1150, hu='riso')], pop=['interroga'], cam=['w', 0, 1]),
    dict(txt="Psychologists call the extreme version parental burnout. And when they followed parents for a year, burnout came first, and neglect and harsh behavior got worse after it.", s='school', lousa='BURNOUT', a=[P('sixpm', 960, hu='triste')], pop=['fonte:Mikolajczak, Gross & Roskam, Clinical Psychological Science, 2019'], cam=['w', 0, 'v', 0]),
    dict(txt="Not bad people. People running on nothing.", a=[P('sixpm', 960, hu='neutro')], cam=[0]),
    dict(txt="But a kid can't see a tank. What the parent means: I'm exhausted. What the kid hears: I'm exhausting.", s='hall', a=[P('sixpm', 640, hu='triste'), K(1180, hu='triste', lag=True)], b=bal(1, "I'M EXHAUSTING.", pensa=True), cam=[0, 1, 'w']),
    dict(txt="At thirty, they start every message with sorry to bother you.", s='apart', a=[A(760, hu='neutro')], pop=['phone:SORRY TO BOTHER|1150|430', 'idade:30'], cam=[0, 'w']),
    dict(txt="They'll drive themselves to the emergency room before they'll ask you for a ride. Because somewhere in there, needing something still sounds like being too much.", s='apart', n=True, a=[A(760, hu='triste')], pop=['relogio:2:14 AM'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this, if you're the parent. Say it out loud before you walk in. My battery is low, it's not about you, I want to hear it in ten minutes. And then, in ten minutes, go ask.", s='living', a=[P('sixpm', 640, hu='feliz', br='mao'), K(1180, hu='feliz')], pop=['relogio:10 MIN'], cam=['w', 0, 1, 0]),

    # ---------- 4 ----------
    dict(sec=4, nome='The Smiler', look='smiler'),
    dict(clima='memoria', txt="Wait until we get in the car.", s='dinner', a=[P('smiler', 640, hu='riso'), K(1000, hu='choque', olhao=True), N('c1', 1450, hu='feliz')], b=bal(0, 'WAIT UNTIL WE GET', 'IN THE CAR.'), cam=[0, 1, 'w']),
    dict(txt="Six words, through teeth, with a smile. If you felt that in your stomach, you already know who this is.", a=[P('smiler', 640, hu='riso', olhao=True), K(1000, hu='choque', br='medo')], pop=['suor'], cam=[1, 0]),
    dict(txt="The Smiler never yelled in public. Teachers loved them. Your friends said, your mom's so nice!", s='school', lousa='PARENT NIGHT', a=[P('smiler', 640, hu='riso', br='mao'), N('c2', 1300, hu='riso')], b=bal(1, "SHE'S SO NICE!"), cam=['w', 0, 1]),
    dict(som=['bate'], txt="Then the front door closed.", s='hall', a=[P('smiler', 640, hu='raiva', br='aponta'), K(1180, hu='choque', br='medo')], pop=['grito'], cam=[0, 1]),
    dict(txt="So this kid learned something lonelier than fear. They learned nobody would believe them.", s='bedroom', n=True, a=[K(960, hu='triste', lag=True)], cam=['w', 0]),
    dict(txt="They tried once. They told an aunt. And the aunt laughed and said, your mother? She wouldn't hurt a fly.", s='living', a=[K(760, hu='triste'), N('c4', 1250, hu='riso')], b=bal(1, 'YOUR MOTHER?', 'NO WAY!'), cam=['w', 1, 0]),
    dict(txt="There's a comforting idea that yelling doesn't matter, as long as your parents are loving the rest of the time.", s='living', a=[P('smiler', 640, hu='feliz', br='abraco'), K(1000, hu='neutro')], cam=['w', 1]),
    dict(txt="That got tested. Nearly a thousand teenagers, followed for two years. Harsh words at thirteen were followed by more depression and more trouble at fourteen.", s='school', lousa='13 TO 14', a=[S('c1', 620, hu='triste'), S('c2', 960, hu='triste'), S('c4', 1300, hu='neutro')], pop=['fonte:Wang & Kenny, Child Development, 2014', 'num:967|teenagers@1.2'], cam=['w', 1, 0, 2]),
    dict(txt="And warmth didn't cancel it out. The hug afterwards was real. So was the sentence before it.", s='living', a=[P('smiler', 640, hu='feliz', br='abraco'), K(960, hu='triste')], pop=['fonte:Wang & Kenny, Child Development, 2014'], cam=[1, 0, 'w']),
    dict(txt="So if you've ever said, but they were so loving the rest of the time. Yes. They probably were. And it still hurt. You're allowed to keep both.", s='apart', a=[A(760, hu='triste')], cam=['w', 0, 'v']),
    dict(txt="At thirty, they're suspicious of nice people. They're always waiting for the car.", s='office', a=[A(760, hu='choque'), N('partner', 1350, hu='riso')], pop=['idade:30'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this, if you were that kid. Tell one person what the car rides were like. You don't need them to fix it. You need one person to say, I believe you.", s='apart', a=[A(640, hu='triste', br='mao'), N('partner', 1250, hu='neutro')], b=bal(1, 'I BELIEVE YOU.'), cam=[0, 1, 'w']),

    # ---------- 5 ----------
    dict(sec=5, nome='The Sideline Yeller', look='sideline'),
    dict(clima='casa', txt="Run! Run! What are you doing? Shoot it! Not there!", s='hall', aberta=True, a=[P('sideline', 640, hu='raiva', br='aponta'), K(1180, hu='choque')], b=bal(0, 'SHOOT IT!', 'NOT THERE!'), pop=['grito'], cam=[0, 1]),
    dict(txt="You were seven. It was a soccer game with orange slices. And one voice was louder than the entire field.", s='school', lousa='0 - 0', a=[P('sideline', 560, hu='raiva'), K(1250, hu='triste')], pop=['idade:7'], cam=['w', 1, 0]),
    dict(txt="This parent would tell you it wasn't yelling. It was support. And they drove you to every single practice, so you couldn't even complain.", s='living', a=[P('sideline', 640, hu='feliz', br='festa'), K(1180, hu='neutro')], b=bal(0, "I'M SUPPORTING", 'YOU!'), cam=[0, 1, 'w']),
    dict(clima='memoria', txt="Then came the ride home. Twenty minutes of everything you did wrong, while you stared at your cleats.", s='hall', n=True, a=[P('sideline', 640, hu='neutro', br='aponta'), K(1120, hu='triste')], pop=['clip:MISTAKES'], cam=[1, 0, 'w']),
    dict(txt="What the parent says: I just want you to reach your potential. What the kid hears: I'm only fun to watch when I win.", s='living', a=[P('sideline', 640, hu='feliz', br='mao'), K(1180, hu='triste')], b=bal(0, 'YOUR POTENTIAL!'), cam=[0, 1]),
    dict(txt="At thirty, they can't do anything badly. They quit the guitar in a week. They won't dance at weddings. If somebody's watching, it's a performance review.", s='apart', a=[A(760, hu='choque')], pop=['idade:30', 'stamp:QUIT@2.6'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this, if you're the parent in the folding chair. One sentence after the game, and only one. I love watching you play.", s='hall', aberta=True, a=[P('sideline', 640, hu='feliz', br='abraco'), K(1000, hu='riso')], b=bal(0, 'I LOVE WATCHING', 'YOU PLAY.'), pop=['coracao'], cam=[0, 1, 'w']),
    dict(txt="And if you were the kid, go do something badly this week. On purpose. Nobody's keeping score anymore.", s='apart', a=[A(760, hu='riso', br='festa')], cam=['w', 0]),

    # ---------- 6 ----------
    dict(sec=6, nome='The Sorry Yeller', look='sorry'),
    dict(clima='memoria', txt="I'm sorry. I'm so sorry. I'm a terrible parent.", s='bedroom', n=True, a=[P('sorry', 640, hu='triste', lag=True), K(1120, hu='neutro')], b=bal(0, "I'M A TERRIBLE", 'PARENT.'), cam=[0, 1]),
    dict(txt="Ten minutes after every explosion, there was a knock on the door. Tears. A hug. Sometimes ice cream.", som=['tique@1.8', 'tique@2.0'], a=[P('sorry', 640, hu='triste', br='abraco'), K(960, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="And then the strangest part. The kid ended up comforting the parent.", a=[P('sorry', 640, hu='triste', lag=True), K(960, hu='neutro', br='abraco')], b=bal(1, "IT'S OKAY, MOM."), cam=[1, 'w']),
    dict(txt="Saying sorry is good. Really good. A lot of kids never hear it once. The problem is sorry on a schedule.", s='kitchen', a=[P('sorry', 640, hu='triste')], pop=['stamp:SORRY x 200@3.4'], cam=['w', 0, 'v']),
    dict(txt="Because when nothing changes, sorry stops being a promise. It just becomes the last step of the yelling.", a=[P('sorry', 640, hu='raiva'), K(1180, hu='neutro')], cam=[1, 0, 'w']),
    dict(txt="And a big survey of more than three thousand parents found it's the frequent kind that shows up in kids' lives. More fights. More trouble with other people.", s='school', lousa='HOW OFTEN?', a=[S('c1', 700, hu='raiva'), S('c2', 1200, hu='raiva')], pop=['fonte:Vissing, Straus, Gelles & Harrop, Child Abuse & Neglect, 1991', 'num:3,346|parents@1.0'], cam=['w', 0, 1]),
    dict(txt="At thirty, this kid forgives everyone in four seconds. Especially people who haven't changed a thing.", s='apart', a=[A(640, hu='feliz', br='mao'), N('c6', 1250, hu='triste')], b=bal(0, 'NO, NO,', "IT'S FINE!"), pop=['idade:30'], cam=['w', 0, 1]),
    dict(txt="They've got a whole museum of second chances. Same people. Same apology. Same Tuesday.", s='apart', a=[A(760, hu='neutro')], pop=['clip:CHANCE #41'], cam=[0, 'w']),
    dict(clima='esperanca', txt="Try this, if you're the parent. Swap, I'm a terrible parent, for two sentences. I yelled, and that was wrong. Next time I'm leaving the room first.", s='living', a=[P('sorry', 640, hu='neutro', br='mao'), K(1180, hu='feliz')], b=bal(0, 'THAT WAS WRONG.'), cam=[0, 1, 'w']),
    dict(txt="The first one asks the kid to take care of you. The second one takes care of the kid.", a=[P('sorry', 640, hu='feliz'), K(1180, hu='feliz')], cam=['w', 1]),

    # ---------- 6 VIRADA ----------
    dict(sec=7, nome='The Loop', look='loop'),
    dict(clima='memoria', txt="Okay. The last one. This parent promised, out loud, that they'd never yell.", s='bedroom', a=[P('loop', 700, hu='feliz', br='abraco'), Y(1000, hu='feliz')], b=bal(0, "I'LL NEVER BE", 'LIKE THEM.'), cam=['w', 0, 1]),
    dict(txt="They grew up with one of the first six. They read the books. They meant it.", a=[P('loop', 700, hu='neutro')], pop=['clip:THE PLAN'], cam=[0]),
    dict(txt="Please put your shoes on. Please put your shoes on. Sweetie. Shoes. We're late. Shoes!", som=['bate@5.0'], s='hall', a=[P('loop', 640, hu='raiva', br='aponta'), Y(1180, hu='riso')], b=bal(0, 'SHOOOES!'), pop=['relogio:8:11 AM', 'grito@4.6'], cam=['w', 1, 0]),
    dict(txt="And the shoes went on. Instantly.", a=[P('loop', 640, hu='choque', olhao=True), Y(1180, hu='choque')], cam=[1, 0]),
    dict(txt="And in that second of silence, they heard it. It wasn't their voice. It was their mother's. Same pitch. Same words. Coming out of their own mouth, twenty five years later.", a=[P('loop', 760, hu='choque', olhao=True, br='medo')], pop=['relogio:25 YEARS'], cam=[0, 'v', 'w']),
    dict(txt="That's the trap. Yelling works. For about eleven seconds. So tomorrow, the kid waits for the yell, because that's how you know it's real.", s='school', lousa='THE LOOP', a=[P('loop', 700, hu='neutro'), Y(1200, hu='neutro')], cam=['w', 1, 0]),
    dict(txt="And remember those thousand teenagers? Here's the part I left out. It ran in both directions.", s='living', a=[S('c1', 700, hu='neutro'), P('loop', 1200, hu='neutro')], pop=['fonte:Wang & Kenny, Child Development, 2014'], cam=['w', 0, 1]),
    dict(txt="Harsh words led to worse behavior. And worse behavior led to more harsh words. The yelling was building the exact thing it was yelling about.", a=[S('c1', 700, hu='raiva', br='aponta'), P('loop', 1200, hu='raiva', br='aponta-e')], pop=['fonte:Wang & Kenny, Child Development, 2014', 'grito'], cam=[0, 1, 'w', 'v']),
    dict(txt="Now the number that surprised me most. Researchers asked almost a thousand American parents. And by the time the kid was five, ninety eight percent said they'd yelled, threatened, sworn, or something like it, in the past year.", s='school', lousa='98%', a=[P('mom', 560, hu='choque'), P('dad', 960, hu='choque', olhao=True), P('loop', 1360, hu='triste')], pop=['fonte:Straus & Field, J. of Marriage and Family, 2003', 'num:98%|by age five@4.5'], cam=['w', 1, 0, 2]),
    dict(txt="Ninety eight. So there was never a group of parents who yell, and a group who don't.", a=[P('mom', 560, hu='neutro'), P('dad', 960, hu='neutro'), P('loop', 1360, hu='neutro')], cam=['v', 'w']),
    dict(clima='esperanca', txt="The real difference is what happens next. Because a loop only needs one person to step out of it.", s='hall', aberta=True, a=[P('loop', 800, hu='neutro')], cam=['w', 0]),
    dict(txt="It looks like this. You yell about the shoes. You stop. You get down on the floor, where their eyes are.", s='hall', a=[P('loop', 760, hu='triste', br='mao'), Y(1060, hu='triste')], cam=['w', 0, 1]),
    dict(txt="And you say, that was too loud. You're not in trouble. Let's do the shoes together.", a=[P('loop', 760, hu='feliz', br='mao'), Y(1060, hu='feliz')], b=bal(0, 'THAT WAS', 'TOO LOUD.'), pop=['coracao'], cam=[0, 1, 'w']),
    dict(txt="It takes nine seconds. And some people watching this have waited thirty years to hear it.", s='apart', n=True, a=[A(760, hu='triste')], pop=['relogio:9 SEC'], cam=['w', 0]),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So which one was your house? Volcano, long distance, six p.m., smiler, sideline, or sorry? Write it in the comments. Just the one word.", lin=L(tit=True, cont=False)),
    dict(txt="And if you hear yourself in the loop, you're not your parents. Your parents probably never watched ten minutes about it.", s='living', a=[P('loop', 640, hu='feliz', br='abraco'), Y(960, hu='riso')], pop=['coracao'], cam=['w', 0, 1]),
    dict(txt="Subscribe if you're the one in your family who's stepping out of it. Then watch this one next. It's about strict parents, and what they do to you at thirty.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(txt="The garage door opens. And this time, somebody runs toward it.", som=['porta', 'passos@2.6', 'passos@2.9', 'passos@3.2'], s='hall', aberta=True, a=[A(1080, hu='riso', br='abraco'), Y(700, hu='riso', br='festa')], pop=['coracao'], gap=0.4, cam=['w', 1, 0]),
]
FIM = dict(dur=20, titulo='', looks=['volcano', 'faraway', 'sixpm', 'smiler', 'sideline', 'loop'])
