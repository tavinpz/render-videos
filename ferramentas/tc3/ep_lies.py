# Two Childhoods #18 — "Every Type of Lie Your Parents Told You" (sai 22/12/2026, 3 dias antes do Natal).
# Hospedeiro (17/12): Stickyresearch "Why Lying to Your Kids Comes Back to You", 67,4 mil em 7 dias (O2GRilse9ks).
# Estudos conferidos em 17/12: Heyman, Hsu, Fu & Lee 2013 (Int. J. Psychology: 84% dos pais nos EUA mentem para o filho obedecer); Heyman, Luu & Lee 2009 (J. Moral Education);
# Hays & Carver 2014 (Developmental Science, 186 crianças de 3 a 7: entre 5 e 7 anos, espiar 60→~80%, mentir 60→~90%); Setoh et al. 2020 (J. Exp. Child Psychology, 379 adultos);
# Waters et al. 2020 (J. Family Psychology, 107 pares pai/mãe e filho de 7 a 11 anos); Mills, Goldstein et al. 2023 (Developmental Psychology: Papai Noel, ~8 anos, 1/3 das crianças e metade dos adultos com algum sentimento ruim, a maioria passa logo);
# Anderson & Prentice 1994 (Child Psychiatry & Human Development, 52 crianças, descoberta por volta dos 7, reação na maioria positiva).
from base import *
META = dict(id='tc018', pasta='tc/v18', titulo='Every Type of Lie Your Parents Told You')
L = fileira([('THE THREAT', 'threat'), ('THE WALLET', 'money'), ('THE FARM', 'farm'), ('THE LEGEND', 'hero'), ("I'M FINE", 'fine'), ('THE LAST ONE', 'santa')], 'WHICH LIE DID YOU GET?')
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='casa', txt="You were six, and you were absolutely sure about three things. If you swallow your gum, it stays inside you for seven years.", s='hall', aberta=True, a=[K(760, hu='choque', olhao=True), P('hero', 1180, hu='neutro', br='mao')], b=bal(1, 'SEVEN YEARS!'), pop=['idade:6'], cam=['w', 1, 0]),
    dict(txt="It's illegal to turn on the light in the back of the car.", s='living', n=True, a=[P('hero', 560, hu='neutro', br='aponta'), K(1100, hu='choque', olhao=True)], b=bal(0, "IT'S ILLEGAL!"), cam=[0, 1]),
    dict(txt="And your dog, Biscuit, went to live on a farm. With other dogs. And a lake.", s='kitchen', a=[P('farm', 640, hu='feliz', br='mao'), K(1100, hu='feliz')], b=bal(0, "THERE'S A LAKE!"), cam=[0, 1, 'w']),
    dict(clima='memoria', txt="You were thirty one when it hit you. In a supermarket. Holding a melon.", s='kitchen', a=[A(960, hu='choque', olhao=True)], pop=['idade:31', 'stamp:THE FARM...@2.6'], cam=['w', 0]),
    dict(txt="There was no farm.", a=[A(960, hu='triste')], cam=[0]),
    dict(txt="The people who taught you never to lie, lied to you almost every day. With love. Mostly. And some of those lies you can laugh about. And some of them are still running in the background.", s='living', a=[P('farm', 560, hu='feliz'), K(960, hu='feliz'), P('hero', 1380, hu='feliz')], cam=['w', 1, 0, 2]),
    dict(clima='casa', txt="So let's sort them out.", lin=L(tit=True, cont=False)),
    dict(txt="The last one gets told by millions of people this week. And it turns out it's the only one that gets better after you find out.", lin=L(5, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Threat', look='threat'),
    dict(clima='casa', txt="Okay, bye! I'm leaving without you!", s='hall', aberta=True, a=[P('threat', 640, hu='neutro', br='mao'), Y(1100, hu='triste')], b=bal(0, "I'M LEAVING", 'WITHOUT YOU!'), cam=[0, 1]),
    dict(som=['passos', 'passos@0.5', 'passos@1.0'], txt="Three steps toward the door. Slow ones. Looking back over one shoulder, like a spy in a bad movie.", a=[P('threat', 760, hu='neutro'), Y(400, hu='choque')], cam=['w', 0, 1]),
    dict(txt="They even waved. A little wave, at nobody, just so you'd see the wave.", a=[P('threat', 760, hu='feliz', br='mao'), Y(400, hu='triste')], cam=[0, 'w']),
    dict(txt="And it worked. You dropped the toy. You ran. You never found out that they weren't going to make it past the parking lot.", a=[Y(700, hu='choque'), P('threat', 1050, hu='riso')], cam=[0, 1, 'w']),
    dict(txt="If yours did this, they had company. Researchers asked parents if they'd ever lied to make a kid behave. In the United States, eighty four percent said yes.", s='school', lousa='84%', a=[P('threat', 620, hu='choque'), P('hero', 960, hu='riso'), P('mom', 1300, hu='choque')], pop=['fonte:Heyman, Hsu, Fu & Lee, International Journal of Psychology, 2013', 'num:84%|of parents@4.4'], cam=['w', 1, 0, 'v']),
    dict(txt="The police are coming. The doctor will give you a shot. That man's going to be mad at you. Poor man. He's just buying bread.", s='kitchen', a=[P('threat', 560, br='aponta', hu='neutro'), Y(960, hu='choque'), N('c6', 1400, hu='choque', olhao=True)], b=bal(0, "HE'LL BE MAD!"), cam=[0, 2, 1]),
    dict(txt="And every family had a local version. There was a man who took kids who didn't eat. There was a school, far away, for children who whine. Somebody's uncle had supposedly been there.", s='dinner', a=[P('threat', 560, hu='neutro', br='mao'), Y(960, hu='choque', olhao=True)], pop=['prato'], cam=['w', 0, 1]),
    dict(txt="It's fast. It's free. And it only has one small problem. It works by scaring somebody with the thing they need most. You.", s='bedroom', n=True, a=[Y(960, hu='triste')], cam=['w', 0, 'v']),
    dict(txt="What the parent says: bye, I'm leaving. What the kid hears: there's a version of today where you actually go.", s='hall', n=True, aberta=True, a=[P('threat', 640, hu='neutro', br='mao'), Y(1100, hu='triste')], b=bal(0, "BYE! I'M LEAVING!"), cam=[0, 1]),
    dict(txt="At thirty, they get to the airport four hours early. A part of them still thinks the family's going to leave.", s='hall', aberta=True, a=[A(760, hu='choque')], pop=['idade:30', 'relogio:4 H EARLY@1.4'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this, if you're the parent. Tell the true version. It's shorter. We're going in two minutes. Do you want to walk, or do you want me to carry you?", s='hall', aberta=True, a=[P('threat', 640, hu='feliz', br='mao'), Y(1050, hu='riso')], b=bal(0, 'WALK, OR CARRY?'), pop=['relogio:2 MIN'], cam=[0, 1, 'w']),

    # ---------- 2 ----------
    dict(sec=2, nome='The Wallet', look='money'),
    dict(clima='casa', txt="We don't have money for that.", s='kitchen', a=[P('money', 640, hu='neutro'), K(1150, hu='triste')], b=bal(0, "WE DON'T HAVE", 'MONEY FOR THAT.'), cam=[0, 1]),
    dict(som=['moedas@2.4'], txt="Sometimes it was true, and they said it very quietly. But sometimes they said it in the toy aisle, and then bought themselves a leaf blower.", s='hall', aberta=True, a=[P('money', 760, hu='riso', br='festa'), K(1200, hu='raiva')], pop=['moeda:$249'], cam=['w', 0, 1]),
    dict(txt="They didn't mean any harm. No would've started a fight. We can't afford it ends one.", s='kitchen', a=[P('money', 640, hu='neutro', br='mao'), K(1150, hu='neutro')], cam=[0, 'w']),
    dict(txt="It's the perfect sentence, really. Nobody's the bad guy. It's just the money. You can't argue with money when you're four feet tall.", a=[P('money', 640, hu='feliz'), K(1150, hu='triste')], cam=[1, 'w', 0]),
    dict(txt="But kids don't hear a tactic. They hear news. And one night, an eight year old is lying awake, wondering if you're going to lose the house.", s='bedroom', n=True, a=[K(960, hu='choque', olhao=True)], pop=['idade:8', 'relogio:11:40 PM@2.0'], cam=['w', 0, 'v']),
    dict(txt="So they help. They stop asking for things. They tell you they're not hungry. They put two dollars in your purse, and they never mention it.", s='kitchen', a=[K(760, hu='neutro', br='mao')], pop=['moeda:$2'], cam=['w', 0]),
    dict(txt="You find it three days later, at the gas station. Two dollars, folded up really small. And you can't think how it got there.", s='hall', aberta=True, a=[P('money', 760, hu='choque')], pop=['moeda:$2', 'interroga'], cam=['w', 0]),
    dict(txt="At thirty, they've got savings, and they still feel sick buying shoes.", s='apart', a=[A(760, hu='choque')], pop=['idade:30', 'moeda:$60'], cam=[0, 'w']),
    dict(txt="They read the menu from right to left. Price first. Food second. And they'll tell you that they weren't really in the mood for the salmon.", s='dinner', a=[A(760, hu='neutro')], pop=['nota:$$$'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this. Say the real reason. We have the money, and I'm choosing not to spend it on that. They'll be annoyed. But they'll sleep.", s='hall', aberta=True, a=[P('money', 640, hu='feliz', br='mao'), K(1120, hu='raiva')], b=bal(0, "I'M CHOOSING", 'NOT TO.'), cam=[0, 1, 'w']),

    # ---------- 3 ----------
    dict(sec=3, nome='The Farm', look='farm'),
    dict(clima='memoria', txt="Where's Biscuit?", s='living', a=[K(760, hu='neutro'), P('farm', 1250, hu='triste')], b=bal(0, "WHERE'S BISCUIT?"), cam=[0, 1]),
    dict(txt="And there's that little pause. You can see it now, when you look back. Your mom looks at your dad. Your dad looks at the floor.", a=[P('farm', 560, hu='triste'), K(960, hu='neutro'), P('dad', 1380, hu='triste')], cam=[0, 2, 1]),
    dict(txt="And then somebody says it, a little too brightly. He went to live on a farm! And you asked the only question that mattered to you. Can we visit?", a=[P('farm', 560, hu='riso', br='mao'), K(960, hu='riso', br='festa'), P('dad', 1380, hu='choque')], b=bal(1, 'CAN WE VISIT?'), cam=[0, 1, 2]),
    dict(txt="This is the soft one. They weren't trying to control you. They just couldn't stand to see your face. Not that day.", a=[P('farm', 700, hu='triste', br='abraco'), K(960, hu='feliz')], cam=['w', 0]),
    dict(txt="The trouble with the farm isn't the dog. It's what happens three years later, when a cousin tells you at a barbecue.", s='dinner', a=[S('c4', 640, hu='riso'), K(1100, hu='choque', olhao=True)], b=bal(0, "YOU DIDN'T KNOW?!"), cam=['w', 0, 1]),
    dict(txt="Now you lose him all over again. But this time, you can't even be sad in front of them. Because that would mean telling them that you know.", s='bedroom', n=True, a=[K(960, hu='triste', lag=True)], pop=['idade:11', 'cadeado@3.6'], cam=['w', 0, 'v']),
    dict(txt="So you do something very strange for an eleven year old. You keep their secret for them. Somebody says farm at dinner, and you nod, and you pass the potatoes.", s='dinner', a=[P('farm', 560, hu='feliz'), K(1000, hu='neutro')], pop=['prato'], cam=['w', 1, 0]),
    dict(txt="What the parent says: I didn't want you to be sad. What the kid hears: when something terrible happens, I won't be told.", s='living', a=[P('farm', 640, hu='feliz', br='mao'), K(1120, hu='triste')], b=bal(0, "I DIDN'T WANT YOU", 'TO BE SAD.'), cam=[0, 1]),
    dict(txt="At thirty, they can't relax when the phone rings late. They ask, is everyone okay? And then they ask again.", s='apart', n=True, a=[A(760, hu='choque', ol=[0.6, 0.3])], pop=['phone:MOM|1150|430', 'idade:30'], cam=['w', 0]),
    dict(txt="And if you tell them, don't worry about it, you've just said the single most worrying sentence in the English language.", a=[A(760, hu='choque', olhao=True)], b=bal(0, 'WHAT DO YOU MEAN,', "DON'T WORRY?!"), cam=[0, 'v']),
    dict(clima='esperanca', txt="Try this. Biscuit died today. He wasn't in pain. I'm really sad, and you can be sad with me. It's four short sentences. It's the hardest thing you'll say all year.", s='living', a=[P('farm', 700, hu='triste', br='abraco'), K(960, hu='triste', lag=True)], pop=['coracao'], cam=['w', 0, 1, 0]),

    # ---------- 4 ----------
    dict(sec=4, nome='The Legend', look='hero'),
    dict(clima='casa', txt="When I was your age, I never talked back to my parents.", s='dinner', a=[P('hero', 560, hu='neutro', br='aponta'), O(1000, hu='choque', olhao=True), K(1400, hu='neutro')], b=bal(0, 'I NEVER', 'TALKED BACK.'), cam=[0, 1, 2]),
    dict(txt="They said it with a straight face, too. They said it in front of the one person at the table who'd actually been there.", a=[P('hero', 560, hu='feliz', br='festa'), O(1000, hu='choque', olhao=True), K(1400, hu='neutro')], cam=['w', 1, 0]),
    dict(txt="Your grandmother nearly choked on her soup.", a=[P('hero', 560, hu='choque'), O(1000, hu='riso')], cam=[1, 'w']),
    dict(txt="The Legend had perfect grades. The Legend loved broccoli, and went to bed at eight, and was never once scared of the dark.", s='bedroom', a=[P('hero', 700, hu='feliz', br='festa'), K(1150, hu='triste')], pop=['trofeu'], cam=['w', 0, 1]),
    dict(txt="They walked to school in the snow. Uphill. The story got longer every year, and so did the hill.", s='hall', n=True, a=[P('hero', 760, hu='neutro', br='aponta')], pop=['clip:12 MILES'], cam=['w', 0]),
    dict(txt="They thought they were giving you something to aim for. But what you got was a person who'd never failed at anything. And then you failed at something.", s='school', lousa='58%', a=[K(960, hu='triste')], pop=['nota:58%'], cam=['w', 0, 'v']),
    dict(txt="So you hid the test. Not because they'd be angry. Because they wouldn't understand. They were never like this.", s='bedroom', n=True, a=[K(960, hu='triste')], b=bal(0, "THEY'D NEVER", 'GET IT.', pensa=True), cam=[0, 'w']),
    dict(txt="What the parent says: I know you can do better. What the kid hears: I'm the first person in this family who ever got a fifty eight.", s='kitchen', a=[P('hero', 640, hu='neutro', br='mao'), K(1120, hu='triste')], b=bal(0, 'YOU CAN DO', 'BETTER.'), cam=[0, 1]),
    dict(som=['papel'], txt="And then, at thirty, you're helping them move. And you find the report card. Three D's. And a note from the principal.", s='living', a=[A(760, hu='choque', olhao=True)], pop=['nota:D, D, D', 'idade:30@0.8'], cam=['w', 0, 'v']),
    dict(txt="And you laugh so hard that you have to sit down. And then, for a second, you don't laugh. Because you think about a kid with a fifty eight percent, hiding a test under a mattress, who really could've used that piece of paper.", a=[A(760, hu='riso', br='festa')], pop=['nota:D, D, D'], cam=[0, 'w', 'v', 0]),
    dict(clima='esperanca', txt="Try this. Give your kid one real failure. Yours. Tell it badly. You'll watch their shoulders come down about two inches.", s='dinner', a=[P('hero', 560, hu='riso', br='mao'), K(1000, hu='riso')], b=bal(0, 'I GOT THREE D\'S.'), pop=['coracao'], cam=[0, 1, 'w']),

    # ---------- 5 ----------
    dict(sec=5, nome="Everything's Fine", look='fine'),
    dict(clima='memoria', txt="Mommy's not crying. Mommy's just tired.", s='kitchen', n=True, a=[P('fine', 640, hu='feliz', lag=True), Y(1100, hu='neutro')], b=bal(0, "I'M JUST TIRED."), cam=[0, 1]),
    dict(txt="This one has almost no words in it. It's a smile that shows up half a second too late. And every kid on earth can see it.", a=[P('fine', 640, hu='feliz'), Y(1100, hu='triste')], cam=['w', 0, 1]),
    dict(txt="They've tested that, too. They stressed out a parent on purpose, then sent them back to their kid. Half of them were told, act normal. The other half were told, hide it.", s='school', lousa='HIDE IT', a=[P('fine', 640, hu='feliz'), K(1150, hu='neutro')], pop=['fonte:Waters et al., J. of Family Psychology, 2020', 'num:107|parents & kids@2.0'], cam=['w', 0, 1, 'v']),
    dict(txt="When parents hid it, both of them got colder. Less warm. Less involved. And with the mothers, the kids' own bodies started showing the stress.", a=[P('fine', 640, hu='neutro'), K(1150, hu='triste')], pop=['fonte:Waters et al., J. of Family Psychology, 2020', 'coracao'], cam=[0, 1, 'w']),
    dict(txt="Nobody said a word. And it got across the room anyway.", a=[K(960, hu='triste')], cam=[0, 'v']),
    dict(txt="Not because kids are magic. Because they've been studying one face their entire life. Yours. They know it better than you do.", s='kitchen', a=[P('fine', 640, hu='choque', olhao=True), Y(1050, hu='neutro')], cam=['w', 1, 0]),
    dict(txt="So the kid's left with two choices. Either mom's lying, or I'm imagining things. And a kid will pick, I'm imagining things, every time.", s='bedroom', n=True, a=[K(960, hu='triste')], pop=['interroga'], cam=['w', 0]),
    dict(txt="So the kid gets to work. They tell a joke. They clean up a room nobody asked them to clean. They're six, and they've just taken a job.", s='living', a=[Y(760, hu='riso', br='festa'), P('fine', 1250, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="At thirty, they can feel something's wrong in any room. And they'll apologize for bringing it up.", s='office', a=[A(760, hu='choque'), N('partner', 1350, hu='neutro')], b=bal(0, 'SORRY,', 'NEVER MIND.'), pop=['idade:30'], cam=['w', 0, 1]),
    dict(txt="They were right, by the way. At six years old, in that kitchen, they were completely right. Nobody ever went back and told them.", s='kitchen', n=True, a=[Y(960, hu='triste')], pop=['idade:6'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Give them the headline, and not the whole story. Yes, I'm sad today. It's a grown up thing. It's not about you, and I'm taking care of it.", s='kitchen', a=[P('fine', 640, hu='triste', br='abraco'), Y(960, hu='feliz')], b=bal(0, "IT'S NOT", 'ABOUT YOU.'), cam=[0, 1, 'w']),

    # ---------- o preço ----------
    dict(sec=0, nome='', look=''),
    dict(clima='memoria', txt="Now, does any of this actually stick? Somebody ran the experiment.", s='school', lousa='THE CANDY TEST', a=[Y(700, hu='feliz'), N('c5', 1250, hu='neutro')], cam=['w', 0]),
    dict(txt="An adult told some kids there was a huge bowl of candy in the next room. There wasn't. Then they played a game, and the adult stepped out, and said, don't peek.", a=[N('c5', 640, hu='riso', br='mao'), Y(1150, hu='riso')], pop=['pote:9', 'fonte:Hays & Carver, Developmental Science, 2014'], cam=[0, 1, 'w', 'v']),
    dict(txt="Among the five to seven year olds, about sixty percent of the kids nobody had lied to took a look. With the kids who'd been lied to, it was closer to eighty.", a=[Y(960, hu='choque', ol=[0.8, 0])], pop=['num:60 > 80%|peeked@3.6', 'fonte:Hays & Carver, Developmental Science, 2014'], cam=['w', 0, 'v']),
    dict(txt="And when they got asked about it, nearly nine out of ten of those kids looked the adult in the eye, and lied right back.", a=[Y(700, hu='feliz'), N('c5', 1200, hu='neutro')], b=bal(0, "I DIDN'T PEEK!"), pop=['fonte:Hays & Carver, Developmental Science, 2014'], cam=[0, 1]),
    dict(txt="In another study, adults who remembered more of these lies growing up also told more lies to their parents now. So when your mom asks how you are, and you say, I'm fine. Well. You had a good teacher.", s='apart', a=[A(760, hu='feliz', ol=[0.6, 0.3])], b=bal(0, "I'M FINE, MOM!"), pop=['phone:MOM|1150|430', 'fonte:Setoh et al., J. of Experimental Child Psychology, 2020'], cam=['w', 0, 'v', 0]),

    # ---------- 6 VIRADA ----------
    dict(sec=6, nome='The Big One', look='santa'),
    dict(clima='esperanca', txt="Which brings us to the biggest one of all. The one with a costume.", s='living', n=True, natal=True, a=[P('santa', 760, hu='riso', br='festa')], cam=['w', 0]),
    dict(txt="If any of these lies should've broken something, it's this one. It goes on for years. The whole country is in on it. There's fake handwriting. There's a half eaten cookie.", s='living', n=True, natal=True, a=[P('hero', 700, hu='riso', br='mao')], pop=['nota:FROM SANTA', 'prato:vazio@5.0'], cam=['w', 0, 'v']),
    dict(txt="Your dad climbed on a roof, in December, in slippers, to make a noise. Your mom used the fancy wrapping paper, and hid the rest of the roll like it was evidence.", s='living', n=True, natal=True, a=[P('hero', 640, hu='choque', br='festa'), P('mom', 1100, hu='riso')], pop=['presente:400'], cam=['w', 0, 1]),
    dict(txt="And you had questions, too. How does he get in? We don't have a chimney. And your dad, who can't find his own keys, came up with an answer in under a second. Magic key.", s='living', n=True, natal=True, a=[K(760, hu='neutro', br='aponta'), P('hero', 1150, hu='choque', br='mao')], b=bal(1, 'UH. MAGIC KEY.'), pop=['interroga'], cam=[0, 1, 'w']),
    dict(txt="Psychologists asked kids and adults how it felt to find out. Most figured it out at around eight. About a third of the kids, and half of the adults, remembered feeling bad about it.", s='school', lousa='AGE 8', natal=1500, a=[K(760, hu='triste')], pop=['fonte:Mills et al., Developmental Psychology, 2024', 'idade:8@2.4'], cam=['w', 0, 'v', 0]),
    dict(txt="But for most of them, it passed pretty quickly. And then nearly all of them said the same strange thing. They'd do it with their own kids.", s='living', natal=True, a=[A(700, hu='riso'), Y(1050, hu='riso')], pop=['fonte:Mills et al., Developmental Psychology, 2024', 'coracao'], cam=['w', 1, 0]),
    dict(txt="So why does this one heal, when the farm doesn't? Think about what happened right after you found out.", s='bedroom', n=True, a=[K(760, hu='neutro'), P('mom', 1200, hu='neutro')], pop=['interroga'], cam=['w', 0, 1]),
    dict(txt="Somebody sat on the edge of your bed, and said, okay. Now you know. So now you get to help. Don't tell your little brother.", a=[P('mom', 640, hu='feliz', br='mao'), K(1000, hu='choque', olhao=True)], b=bal(0, 'NOW YOU GET', 'TO HELP.'), cam=[0, 1, 'w']),
    dict(txt="You went from the person being fooled, to the person holding the ladder. In about ten seconds.", a=[K(960, hu='riso')], pop=['stamp:PROMOTED@1.4'], cam=[0, 'v']),
    dict(txt="And that night, you stayed up late. You ate the cookie. You were on the inside.", s='living', n=True, natal=True, a=[K(760, hu='riso', br='festa'), P('mom', 1120, hu='riso')], pop=['relogio:11:58 PM', 'presente:420@2.0'], cam=['w', 0, 1]),
    dict(txt="That's the whole difference. It isn't how big the lie was. It's who it was for. And whether, one day, somebody let you in.", s='living', n=True, natal=True, a=[K(760, hu='feliz'), P('mom', 1120, hu='feliz', br='abraco')], cam=['v', 0, 1]),
    dict(txt="The threat never gets explained. Neither does the money, or the dog. You just find out alone, one day, holding a melon.", s='kitchen', a=[A(960, hu='neutro')], cam=['w', 0]),
    dict(txt="So, if your parents are still around, you could ask for one this week. Just one. Hey. What really happened to Biscuit?", s='dinner', natal=1650, a=[A(640, hu='feliz', br='mao'), O(1100, hu='choque')], b=bal(0, 'WHAT REALLY', 'HAPPENED?'), cam=[0, 1, 'w']),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="Tell me the lie your parents told you, in the comments. I'll start. The light in the back of the car. I want to know who else fell for it.", lin=L(tit=True, cont=False)),
    dict(txt="Subscribe if you're going to let somebody in on it this year. And watch this one next. It's about the parents you can't tell anything.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(txt="Your dad puts down his fork. He looks at your mom. And then he starts to laugh, and he says, okay. Sit down. There was never any farm.", s='dinner', natal=1650, a=[A(560, hu='riso'), O(960, hu='riso', look='old'), O(1300, hu='riso', look='old')], b=bal(1, 'OKAY. SIT DOWN.'), pop=['coracao'], gap=0.4, cam=['w', 1, 0]),
]
FIM = dict(dur=20, titulo='', looks=['threat', 'money', 'farm', 'hero', 'fine', 'santa'])
