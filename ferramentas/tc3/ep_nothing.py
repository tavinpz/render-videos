# Two Childhoods #19 — "Every Type of Parent Who Acts Like Nothing Happened" (sai 28/12/2026).
# Hospedeiro (23/12): FamPsyche "Why Toxic Parents Act Innocent When Their Children Leave", 341.461 em 5 dias (4Yx9lv_H0n0).
# Estudos conferidos em 23/12: Baumeister, Stillwell & Wotman 1990 (JPSP: quem fere conta um episódio fechado, quem foi ferido conta algo que continua); Okimoto, Wenzel & Hedrick 2013 (EJSP, 228 e 219 pessoas: recusar desculpa
# aumenta autoestima e sensação de poder); Carr et al. 2015 (J. Family Communication, 898 pais e filhos, amostras não pareadas); Lewicki, Polin & Lount 2016 (NCMR, 755 pessoas: assumir a responsabilidade é o que mais pesa, pedir perdão o que menos).
from base import *
META = dict(id='tc019', pasta='tc/v19', titulo='Every Type of Parent Who Acts Like Nothing Happened')
L = fileira([('AMNESIAC', 'amnesiac'), ('MARTYR', 'martyr'), ('GIFT SHOP', 'gifter'), ('CALENDAR', 'calendar'), ('PRESS OFFICE', 'press'), ('DIAGNOSIS', 'diagnosis'), ('???', 'owner')], 'WHICH ONE IS YOURS?')
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='memoria', som=['fone'], txt="They said the worst thing anybody ever said to you. And the next morning, they asked if you wanted eggs.", s='kitchen', a=[P('martyr', 640, hu='feliz', br='mao'), K(1150, hu='choque', olhao=True)], b=bal(0, 'WANT EGGS?'), cam=[0, 1, 'w']),
    dict(txt="Nobody mentioned it. There was toast. The radio was on. And you sat there, eleven years old, wondering if you'd made it up.", a=[P('martyr', 640, hu='feliz'), K(1150, hu='triste')], pop=['idade:11@3.2'], cam=['w', 1, 0]),
    dict(txt="You didn't make it up. You grew up with a parent who acts like nothing happened. And there are six types.", lin=L(tit=True, cont=False)),
    dict(txt="And now you're thirty four. You've finally said it out loud. And the person on the other end of the phone sounds confused.", s='apart', n=True, a=[A(760, hu='triste')], b=bal(0, 'YOU REALLY', "DON'T REMEMBER?"), pop=['idade:34', 'phone:MOM|1150|430@1.6'], cam=['w', 0, 'v']),
    dict(txt="Not sorry. Not angry. Confused. As if you'd called to complain about the weather in another country.", a=[A(760, hu='choque')], cam=[0, 'v']),
    dict(txt="So is it an act? That's the question. And the honest answer is stranger than yes, and stranger than no.", s='hall', aberta=True, a=[O(560, hu='choque', look='amnesiac'), A(1100, hu='raiva')], pop=['interroga'], cam=['w', 1, 0]),
    dict(clima='casa', txt="Let's meet them. And save a little room for the last one. Almost nobody gets that parent. But some people become one.", lin=L(6, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Amnesiac', look='amnesiac'),
    dict(clima='memoria', txt="That never happened.", s='living', a=[O(640, hu='neutro', look='amnesiac', br='mao'), A(1200, hu='choque')], b=bal(0, 'THAT NEVER', 'HAPPENED.'), cam=[0, 1]),
    dict(txt="You've got the date. You've got the color of the car. You've got the song that was playing. And they've got nothing. They look at you like you're describing a movie they haven't seen.", a=[O(640, hu='neutro', look='amnesiac'), A(1200, hu='raiva')], pop=['clip:EVIDENCE@1.2', 'interroga@6.5'], cam=[1, 0, 'w']),
    dict(txt="It drives you crazy. Literally. You go home, and you call your sister, and you say, please tell me you remember the car.", s='apart', n=True, a=[A(760, hu='triste')], pop=['phone:SISTER|1150|430'], b=bal(0, 'PLEASE SAY', 'YOU REMEMBER.'), cam=['w', 0, 'v']),
    dict(txt="Now, here's an old experiment. Psychologists asked people for two true stories. One about a time somebody made them furious. And one about a time they made somebody else furious.", s='school', lousa='TWO STORIES', a=[A(760, hu='neutro')], pop=['fonte:Baumeister, Stillwell & Wotman, J. Personality & Social Psychology, 1990', 'num:2|stories@3.4'], cam=['w', 0, 'v', 0]),
    dict(txt="Same people. Both stories. When they were the one who got hurt, the story had a long tail. It was still going on. It still cost them something.", s='bedroom', n=True, a=[K(800, hu='triste')], pop=['fonte:Baumeister, Stillwell & Wotman, J. Personality & Social Psychology, 1990'], cam=['w', 0, 'v']),
    dict(txt="And when they were the one who did the hurting? It was a small thing. It had reasons. And it was over.", s='kitchen', a=[P('amnesiac', 760, hu='feliz')], pop=['stamp:CASE CLOSED@3.6', 'fonte:Baumeister, Stillwell & Wotman, J. Personality & Social Psychology, 1990'], cam=['w', 0]),
    dict(txt="So for you, it was the night your childhood changed. And for them, it was a Tuesday.", s='living', a=[O(640, hu='neutro', look='amnesiac'), A(1200, hu='triste')], pop=['relogio:TUESDAY@3.0'], cam=[1, 0, 'w']),
    dict(txt="That doesn't make it okay. It only means that some of them aren't lying. They really did put it down that same night. You're the one who had to carry it.", a=[O(640, hu='neutro', look='amnesiac'), A(1200, hu='triste', lag=True)], cam=['w', 1]),
    dict(txt="There's an old saying about this. The axe forgets. The tree remembers. Which is beautiful, until you're at Thanksgiving, sitting across from the axe.", s='dinner', a=[O(560, hu='riso', look='amnesiac'), N('c3', 960, hu='riso'), A(1400, hu='neutro')], cam=['w', 2, 0]),
    dict(clima='esperanca', txt="Try this. Stop asking them to confirm it. You're not in court. Say, I'm not asking if you remember. I'm telling you what it was like.", s='living', a=[O(640, hu='choque', look='amnesiac'), A(1200, hu='neutro', br='mao')], b=bal(1, "I'M TELLING YOU", 'WHAT IT WAS LIKE.'), cam=[1, 0, 'w']),

    # ---------- 2 ----------
    dict(sec=2, nome='The Martyr', look='martyr'),
    dict(clima='memoria', txt="So I was a terrible mother. Fine. I guess I did everything wrong.", s='dinner', a=[O(640, hu='triste', look='martyr', br='medo'), A(1200, hu='choque')], b=bal(0, 'I GUESS I DID', 'EVERYTHING WRONG.'), cam=[0, 1]),
    dict(txt="You said one sentence. One. It took you nine years and most of a bottle of wine. And somehow the person crying is not you.", a=[O(640, hu='triste', look='martyr', lag=True), A(1200, hu='neutro')], pop=['relogio:9 YEARS@1.6'], cam=['w', 1, 0]),
    dict(txt="That's the trick of the Martyr. You bring them one small, true thing, and they blow it up until it's too big for anybody to agree with.", s='living', a=[O(700, hu='triste', look='martyr', br='festa')], cam=[0, 'w', 'v']),
    dict(txt="You said, it hurt when you missed my graduation. You never said terrible. You never said everything. But now you have to spend an hour explaining how good they were.", a=[O(640, hu='triste', look='martyr', lag=True), A(1000, hu='triste', br='abraco')], b=bal(1, 'NO, NO.', 'YOU WERE GREAT.'), cam=['w', 1, 0]),
    dict(txt="And you drive home, and you realize that you just apologized for bringing up the thing they did.", s='office', n=True, a=[A(760, hu='choque', olhao=True)], pop=['interroga@3.0'], cam=['w', 0]),
    dict(txt="It isn't always a trick, either. Some of them are drowning in guilt. The feeling is real. But they've handed it to you to hold, and your arms were already full.", s='living', a=[O(700, hu='triste', look='martyr', lag=True)], cam=['w', 0, 'v']),
    dict(txt="At eight years old, it worked the same way. You learned that your feelings were a kind of weapon. So you put them away, somewhere safe. Somewhere even you couldn't find them.", s='bedroom', n=True, a=[K(960, hu='triste')], pop=['idade:8', 'cadeado@4.2'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Don't pick up the big sentence. Hand them back the small one. I didn't say everything. I said the graduation.", s='dinner', a=[O(640, hu='choque', look='martyr'), A(1200, hu='neutro', br='mao')], b=bal(1, 'I SAID', 'THE GRADUATION.'), cam=[1, 0, 'w']),

    # ---------- 3 ----------
    dict(sec=3, nome='The Gift Shop', look='gifter'),
    dict(clima='casa', som=['papel'], txt="I saw this, and I thought of you!", s='hall', aberta=True, a=[O(640, hu='riso', look='gifter', br='mao'), A(1200, hu='choque')], b=bal(0, 'I THOUGHT', 'OF YOU!'), pop=['presente'], cam=[0, 1]),
    dict(txt="You haven't spoken in four months. The last thing they said to you can't be repeated in this video. And today, they're on your porch, with an air fryer.", a=[O(640, hu='riso', look='gifter'), A(1200, hu='neutro')], pop=['relogio:4 MONTHS@0.6', 'presente@5.0'], cam=['w', 1, 0]),
    dict(txt="The Gift Shop never says the word. They pay. Forty dollars in a birthday card. A new coat. Your car, washed, at seven in the morning, by a man who won't look at you.", s='living', a=[O(760, hu='feliz', look='gifter')], pop=['moeda@1.4', 'presente@3.4'], cam=['w', 0, 'v']),
    dict(txt="And here's what's hard. Sometimes, it's real. In a lot of houses, that's the only sorry anybody was ever taught. Their own father said it with a bicycle.", s='living', n=True, a=[P('dad', 640, hu='neutro'), Y(1100, hu='feliz')], pop=['presente@4.6'], cam=['w', 0, 1]),
    dict(txt="Their father got it from his father, who once drove three hours to fix a gate, and drove home, and never told anybody it was an apology.", s='hall', aberta=True, a=[O(760, hu='neutro', look='old')], pop=['relogio:3 HOURS@2.6'], cam=['w', 0]),
    dict(txt="So the kid gets a bike, and no explanation. And learns two things at the same time. I'm loved. And, we don't talk about it.", s='hall', a=[P('dad', 560, hu='feliz'), K(1050, hu='neutro')], pop=['coracao@2.6', 'cadeado@5.0'], cam=['w', 1, 'v']),
    dict(txt="At thirty, that kid sends flowers after every fight. Expensive ones. Their partner has a beautiful kitchen, and has never once heard the word sorry.", s='kitchen', a=[A(640, hu='feliz', br='mao'), N('partner', 1200, hu='triste')], pop=['idade:30', 'coracao@2.0'], cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this. Take the air fryer, and ask for the sentence. Thank you. I'd also like to hear you say it.", s='hall', aberta=True, a=[O(640, hu='choque', look='gifter'), A(1200, hu='feliz', br='mao')], b=bal(1, "I'D LIKE TO", 'HEAR YOU SAY IT.'), cam=[1, 0, 'w']),

    # ---------- 4 ----------
    dict(sec=4, nome='The Calendar', look='calendar'),
    dict(clima='casa', txt="That was twenty years ago. Are you still on that?", s='dinner', a=[O(640, hu='raiva', look='calendar', br='mao'), A(1200, hu='triste')], b=bal(0, "YOU'RE STILL", 'ON THAT?'), pop=['relogio:20 YEARS'], cam=[0, 1]),
    dict(txt="The Calendar doesn't argue about what happened. They argue about the expiration date. And according to them, your feelings went bad in two thousand and seven.", s='school', lousa='2007', a=[O(760, hu='neutro', look='calendar', br='aponta')], pop=['stamp:EXPIRED@5.0'], cam=['w', 0, 'v']),
    dict(txt="It sounds so reasonable. Everybody moves on. Why can't you? So you start asking yourself the same thing, in their voice, in the shower.", s='bedroom', n=True, a=[A(800, hu='triste')], b=bal(0, "WHY CAN'T I", 'MOVE ON?', pensa=True), cam=['w', 0]),
    dict(txt="But think about when you were supposed to bring it up. At nine, you'd have been sent to your room. At fifteen, it was attitude. At twenty two, it was, not at Christmas.", s='hall', a=[S('kid', 560, hu='triste'), A(1050, hu='triste')], pop=['idade:9@2.6', 'nota:NOT AT CHRISTMAS@7.0'], cam=['w', 0, 1]),
    dict(txt="There was never a good day. And then one morning, it was too late. You didn't miss the deadline. Nobody told you there was one.", a=[A(960, hu='choque')], pop=['relogio:TOO LATE@2.6'], cam=[0, 'w']),
    dict(txt="And watch what they do remember. They remember the time you broke the lamp, in nineteen ninety six. That one gets told every Christmas. That one never expired.", s='living', a=[O(700, hu='riso', look='calendar', br='festa'), A(1250, hu='neutro')], pop=['clip:THE LAMP@2.6'], cam=['w', 0, 1]),
    dict(txt="And one more thing about time. A splinter from two thousand and seven is still a splinter. It doesn't dissolve because it's been in there a while.", s='kitchen', a=[A(760, hu='neutro', br='mao')], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Agree with them. You're right. It was twenty years ago. That's how long I've been waiting to talk about it.", s='dinner', a=[O(640, hu='choque', look='calendar'), A(1200, hu='neutro')], b=bal(1, "THAT'S HOW LONG", "I'VE WAITED."), cam=[1, 0, 'w']),

    # ---------- 5 ----------
    dict(sec=5, nome='The Press Office', look='press'),
    dict(clima='memoria', som=['fone'], txt="I have no idea why she won't talk to us. We gave her everything.", s='living', a=[O(700, hu='triste', look='press', br='mao')], b=bal(0, 'WE GAVE HER', 'EVERYTHING.'), pop=['phone:AUNT LINDA|1150|420'], cam=[0, 'w']),
    dict(txt="They're not saying it to you. They're saying it about you. To your aunt. To the neighbors. To a lady at church, who's now praying for your heart to soften.", s='hall', aberta=True, a=[O(560, hu='triste', look='press', br='mao'), N('c6', 1000, hu='choque'), N('c3', 1350, hu='choque')], cam=['w', 0, 1, 2]),
    dict(txt="By the time you hear it, the story's been printed. You're the one who changed. You're the one who's cold. Probably it's the new boyfriend.", s='apart', a=[A(640, hu='choque'), N('partner', 1200, hu='choque')], pop=['nota:BREAKING NEWS'], cam=['w', 0, 1]),
    dict(txt="And it turns out there's a pattern. Researchers collected reasons from almost nine hundred estranged parents and grown children. Different families, but the same silence.", s='school', lousa='WHY?', a=[O(640, hu='neutro', look='press'), A(1150, hu='neutro')], pop=['fonte:Carr et al., Journal of Family Communication, 2015', 'num:898|people@3.2'], cam=['w', 0, 1, 'v']),
    dict(txt="The parents mostly pointed at something outside. Who the kid married. Who they hung around with. Or, they're just entitled.", a=[O(760, hu='raiva', look='press', br='aponta')], pop=['fonte:Carr et al., Journal of Family Communication, 2015'], cam=[0, 'w']),
    dict(txt="The grown children mostly pointed at the parents. How they were treated. And never feeling accepted. Two groups of people, describing two different planets.", a=[A(760, hu='triste')], pop=['fonte:Carr et al., Journal of Family Communication, 2015'], cam=[0, 'v', 'w']),
    dict(txt="So when they say, I have no idea why, some of them mean it. You told them six times. But it never sounded like a reason. It sounded like an attack.", s='kitchen', a=[A(560, hu='raiva', br='mao'), O(1150, hu='choque', look='press')], pop=['num:6|times@3.4'], cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this. You don't have to hold a press conference. The people who really want to know will ask you. And the ones who don't ask were only reading the headline.", s='apart', a=[A(640, hu='feliz'), N('partner', 1200, hu='feliz')], pop=['coracao@3.4'], cam=['w', 0, 1]),

    # ---------- 6 ----------
    dict(sec=6, nome='The Diagnosis', look='diagnosis'),
    dict(clima='casa', txt="Did your therapist tell you to say that?", s='dinner', a=[O(640, hu='raiva', look='diagnosis', br='mao'), A(1200, hu='choque')], b=bal(0, 'DID YOUR THERAPIST', 'SAY THAT?'), cam=[0, 1]),
    dict(txt="With this one, there's nothing to discuss, because there's something wrong with you. You're too sensitive. You were always dramatic. You read too much on the internet.", a=[O(640, hu='neutro', look='diagnosis', br='aponta'), A(1200, hu='triste')], pop=['clip:TOO SENSITIVE@2.6'], cam=['w', 0, 1]),
    dict(txt="It's the family's oldest medicine. Someone gets hurt, someone says ouch, and everybody turns around to look at the person who made the noise.", s='living', a=[O(480, hu='neutro', look='diagnosis'), N('c1', 860, hu='raiva'), K(1350, hu='triste')], cam=['w', 2, 0]),
    dict(txt="And after enough years, you do it to yourself. Before anybody else can. I'm probably overreacting. Sorry. Ignore me. It's nothing.", s='office', a=[A(760, hu='triste')], b=bal(0, "IT'S NOTHING.", 'SORRY.'), cam=[0, 'w']),
    dict(txt="You say it to doctors. You say it to waiters. You once said it to a dentist, while he was drilling.", s='office', a=[A(640, hu='choque', olhao=True), N('c6', 1150, hu='choque')], b=bal(0, "I'M FINE!"), cam=['w', 0, 1]),
    dict(txt="And here's the odd thing. You weren't too sensitive. You were the smoke alarm. The house just preferred to take the battery out.", s='hall', a=[K(960, hu='triste')], pop=['stamp:TOO LOUD@4.6'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Take the word sensitive, and swap it for accurate. I'm not too accurate. That's not a thing. Nobody's ever been too accurate.", s='apart', a=[A(760, hu='riso', br='mao')], pop=['stamp:ACCURATE@2.2'], cam=['w', 0, 'v']),

    # ---------- 7 VIRADA ----------
    dict(sec=7, nome='The One Who Remembers', look='owner'),
    dict(clima='memoria', txt="So why don't they just say it? Six types, and one missing word. It's five letters long. It's free.", lin=L(6, tit=True, cont=False)),
    dict(txt="Because not saying it feels good. That's not an insult. Somebody tested it. They asked people to remember something they'd done wrong, and whether they'd apologized, or refused.", s='school', lousa='SORRY', a=[O(760, hu='neutro', look='calendar')], pop=['fonte:Okimoto, Wenzel & Hedrick, European J. of Social Psychology, 2013', 'num:228|adults@4.4'], cam=['w', 0, 'v', 0]),
    dict(txt="The ones who'd refused walked away feeling stronger. More in control. Better about themselves. Saying no to sorry works like armor.", a=[O(760, hu='feliz', look='calendar', br='festa')], pop=['fonte:Okimoto, Wenzel & Hedrick, European J. of Social Psychology, 2013', 'trofeu@2.4'], cam=[0, 'w']),
    dict(txt="So that's the honest answer. It's an act, and it isn't. They're not hiding it from you. They're hiding it from themselves. And you're the only person who keeps turning the light on.", s='hall', n=True, aberta=True, a=[O(560, hu='triste', look='amnesiac'), A(1100, hu='neutro')], cam=['w', 0, 1, 'v']),
    dict(txt="And one more reason, the quietest one. If they say it happened, then they were the kind of parent who'd do that. And some of them would rather lose you than meet that person.", s='bedroom', n=True, a=[O(800, hu='triste', look='martyr', lag=True)], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="But every so often, there's the last type. It's a normal Sunday. You're both doing the dishes. And your dad says, without looking up, I think about that night. The car.", s='kitchen', a=[O(640, hu='triste', look='owner'), A(1150, hu='choque', olhao=True)], b=bal(0, 'I THINK ABOUT', 'THAT NIGHT.'), gap=0.35, cam=['w', 0, 1]),
    dict(txt="You were right there in the back seat. I scared you. It was wrong, and it wasn't your fault.", a=[O(640, hu='triste', look='owner', br='mao'), A(1150, hu='triste')], b=bal(0, 'I WAS WRONG.'), gap=0.35, cam=[0, 1]),
    dict(txt="No excuses. No tears for you to clean up. When researchers tested what makes an apology work, that was the part that mattered most. Not please forgive me. That mattered the least. Just, I did it.", s='kitchen', a=[O(640, hu='neutro', look='owner'), A(1150, hu='triste')], pop=['fonte:Lewicki, Polin & Lount, Negotiation & Conflict Management Research, 2016', 'num:755|people@3.2'], cam=['w', 1, 0, 'v']),
    dict(txt="It doesn't fix the car. It doesn't give you back the year. But something in your shoulders comes down, about two inches. Somebody else is finally holding the other end of it.", a=[O(640, hu='triste', look='owner'), A(1000, hu='feliz', br='abraco')], pop=['coracao@6.0'], cam=['w', 1, 0]),
    dict(txt="And if you never get that parent, and a lot of people don't, there's still one left you can be. Because one day, your kid is going to say, remember that time?", s='bedroom', a=[A(640, hu='choque'), Y(1100, hu='triste')], b=bal(1, 'REMEMBER', 'THAT TIME?'), cam=['w', 1, 0]),
    dict(txt="And everything in you is going to reach for the eggs.", s='kitchen', a=[A(700, hu='choque', olhao=True), Y(1150, hu='triste')], gap=0.4, cam=[0, 'w']),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So, which one's yours? Amnesiac, Martyr, Gift Shop, Calendar, Press Office, or Diagnosis? And if somebody ever did say sorry, tell me what they said. I'd really like to read those.", lin=L(tit=True, cont=False)),
    dict(txt="Subscribe if you're trying to be the last type. And the next video is about the parents you could never tell anything. You'll see a couple of these faces again.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(clima='esperanca', txt="You turn off the stove. You sit down on the floor, so you're the same height. And you say it. I do remember. I was wrong. Tell me what it was like.", s='kitchen', a=[A(700, hu='feliz', br='mao'), Y(1050, hu='feliz')], b=bal(0, 'TELL ME WHAT', 'IT WAS LIKE.'), pop=['coracao@7.0'], gap=0.4, cam=['w', 1, 0]),
]
FIM = dict(dur=20, titulo='', looks=['amnesiac', 'martyr', 'gifter', 'calendar', 'press', 'diagnosis'])
