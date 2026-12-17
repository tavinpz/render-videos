# Two Childhoods #15 — "Every Type of Fake Friend, Explained" (sai 19/12/2026).
# Hospedeiro (17/12): Tuskel "Every Type of Fake Friend Explained", 154 mil em 7 dias (YxetoOxVe94). Tipos, cenas e texto próprios; nosso ângulo é da infância aos 30.
# Estudos conferidos em 17/12: Holt-Lunstad, Uchino, Smith, Olson-Cerny & Nealey-Moore 2003 (102 pessoas, 3 dias de pressão; Health Psychology);
# Holt-Lunstad, Uchino, Smith & Hicks 2007 (Annals of Behavioral Medicine; BYU: até metade da rede é ambivalente); Hall 2018 (J. Social and Personal Relationships; 50/90/200 h);
# Almaatouq et al. 2016 (PLOS ONE; só cerca de metade das amizades é recíproca; release da TAU: 95% achavam que era mútua);
# Gable, Reis, Impett & Asher 2004 (JPSP; contar a boa notícia e a reação ativa); Bagwell, Newcomb & Bukowski 1998 (Child Development; amizade aos 10-11 e vida adulta).
from base import *
META = dict(id='tc015', pasta='tc/v15', titulo='Every Type of Fake Friend, Explained')
L = fileira([('BORROWER', 'borrower'), ('SCOREKEEPER', 'score'), ('LEAK', 'leak'), ('JUST KIDDING', 'kidding'), ('PART-TIMER', 'parttime'), ('MAIN', 'mainchar'), ('???', 'faded')], 'WHO JUST CAME TO MIND?')
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='memoria', som=['fone'], txt="You find out from a photo. Six of your friends, one table, big smiles. And you're at home, looking at it on your phone.", s='apart', n=True, a=[A(760, hu='triste', ol=[0.6, 0.4])], pop=['phone:6 TAGGED YOU: 0|1150|430'], cam=['w', 0, 'v']),
    dict(txt="So you text one of them. Looks fun! And three little dots appear. And then they disappear.", a=[A(760, hu='neutro', ol=[0.6, 0.4])], pop=['phone:LOOKS FUN!|1150|430', 'phone:...|1150|430@3.0'], cam=[0, 'w']),
    dict(som=['fone'], txt="Oh my god, we thought you were busy!", s='dinner', a=[N('leak', 640, hu='choque'), N('score', 1000, hu='riso'), N('mainchar', 1360, hu='riso')], b=bal(0, 'WE THOUGHT YOU', 'WERE BUSY!'), cam=[0, 1, 'w']),
    dict(txt="You weren't busy. They didn't ask.", s='apart', n=True, a=[A(760, hu='triste')], cam=[0]),
    dict(clima='casa', txt="And the strange thing is, you know this feeling. You've had it before. You were nine, holding a lunch tray, and somebody said, that seat's taken.", s='school', lousa='LUNCH', a=[K(760, hu='choque'), S('c4', 1250, hu='neutro')], b=bal(1, "SEAT'S TAKEN."), pop=['idade:9', 'prato'], cam=[0, 'w', 1, 0]),
    dict(txt="Most fake friends aren't evil. That's why they're so hard to spot. They're fun. They're sweet. They remember your birthday.", s='living', a=[A(640, hu='riso'), N('kidding', 1000, hu='riso', br='festa'), N('mainchar', 1380, hu='riso')], pop=['presente:520'], cam=['w', 1, 2, 0]),
    dict(txt="But your body usually knows before you do. And in a minute, I'll show you how it knows.", a=[A(760, hu='neutro')], pop=['coracao'], cam=[0, 'v']),
    dict(txt="So, as we go, see whose face shows up in your head.", lin=L(tit=True, cont=False)),
    dict(txt="And be careful with the last one. It's the one almost everybody gets wrong.", lin=L(6, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Borrower', look='borrower'),
    dict(som=['fone'], txt="Hey stranger! Quick question.", s='office', a=[A(760, hu='feliz', ol=[0.6, 0])], pop=['phone:HEY STRANGER!|1150|420'], b=bal(0, 'OH NO.', pensa=True), cam=[0, 'w']),
    dict(txt="The Borrower hasn't talked to you since April. But they're moving on Saturday, and you have a truck.", s='hall', aberta=True, a=[N('borrower', 640, hu='riso', br='mao'), A(1180, hu='neutro')], pop=['clip:SATURDAY'], cam=['w', 0, 1]),
    dict(txt="And you say yes. Of course you say yes. You carry a washing machine up two flights of stairs, and you get half a slice of pizza and a, we have to do this more often!", s='living', a=[A(640, hu='choque', br='mao'), N('borrower', 1200, hu='riso')], b=bal(1, 'WE SHOULD DO THIS', 'MORE OFTEN!'), cam=[0, 'w', 1]),
    dict(txt="You don't do it more often. You hear from them again in October. They need a ride to the airport.", s='apart', a=[A(760, hu='neutro')], pop=['phone:AIRPORT?|1150|430', 'relogio:OCTOBER'], cam=['w', 0]),
    dict(txt="And the truth is, you like being needed. That's the part you don't tell people. For one Saturday, somebody's day would've fallen apart without you.", s='hall', aberta=True, a=[A(760, hu='feliz', br='mao')], cam=['w', 0, 'v']),
    dict(txt="In third grade, it was your crayons. In high school, it was your homework. Now it's your couch, your contacts, and your weekend.", s='school', lousa='3RD GRADE', a=[S('borrower', 700, hu='riso', br='mao'), K(1180, hu='neutro')], pop=['nota:HOMEWORK@2.2'], cam=['w', 0, 1]),
    dict(txt="They're never rude about it. That's the trick. They're so happy to see you. And they are. The way you're happy to see a phone charger.", s='living', a=[N('borrower', 640, hu='riso', br='festa'), A(1180, hu='feliz')], cam=[0, 1, 'w']),
    dict(txt="Here's the one question that catches them. When was the last time they called, and there was no favor at the end of the call?", s='apart', a=[A(760, hu='neutro')], pop=['interroga', 'phone:LAST CALL?|1150|430'], cam=['w', 0]),
    dict(txt="If you grew up as the helpful one, this friend feels normal. You learned very young that people stay when you're useful.", s='kitchen', a=[P('parent', 560, hu='feliz'), K(1000, hu='neutro', br='mao')], b=bal(0, 'MY LITTLE HELPER!'), cam=[0, 1, 'w']),
    dict(txt="What they say: you're the only one I can count on. What you hear: if I stop carrying things, I'll be alone.", s='hall', aberta=True, a=[N('borrower', 640, hu='riso', br='abraco'), A(1150, hu='triste')], b=bal(0, "YOU'RE THE ONLY", 'ONE I TRUST!'), cam=[0, 1]),
    dict(clima='esperanca', txt="Try this. Say no to one small thing. Just one. I can't this time. A friend will say, no problem. The Borrower will go find another truck.", s='hall', aberta=True, a=[A(640, hu='neutro', br='mao'), N('borrower', 1180, hu='choque')], b=bal(0, "I CAN'T THIS TIME."), cam=[0, 1, 'w']),

    # ---------- 2 ----------
    dict(sec=2, nome='The Scorekeeper', look='score'),
    dict(clima='casa', txt="You got the job? Wow. I mean, it's a small company, right?", s='dinner', a=[A(640, hu='riso', br='festa'), N('score', 1250, hu='neutro')], b=bal(1, "SMALL COMPANY,", "RIGHT?"), cam=[0, 1]),
    dict(txt="The Scorekeeper is amazing when your life falls apart. They bring soup. They stay up with you until two in the morning.", s='apart', n=True, a=[A(640, hu='triste'), N('score', 1100, hu='feliz', br='abraco')], pop=['relogio:2:00 AM'], cam=['w', 1, 0]),
    dict(txt="It's your good news they can't stand.", s='apart', a=[A(640, hu='riso', br='festa'), N('score', 1250, hu='raiva')], pop=['trofeu'], cam=[1, 0]),
    dict(txt="You got engaged, and they got a headache. You lost ten pounds, and they ordered you dessert. You bought a house, and they asked about the roof.", s='living', a=[A(640, hu='feliz'), N('score', 1250, hu='neutro')], b=bal(1, "HOW OLD'S", 'THE ROOF?'), cam=['w', 1, 0]),
    dict(txt="It's never an insult. It's a question with a tiny needle in it. And you walk away feeling smaller, and you can't explain why to anybody.", s='living', a=[A(760, hu='triste')], cam=['w', 0, 'v']),
    dict(txt="We always judge friends by who shows up for the bad days. But psychologists looked at the other half. What happens when you share something good?", s='school', lousa='GOOD NEWS', a=[A(960, hu='neutro')], pop=['fonte:Gable, Reis, Impett & Asher, J. Personality & Social Psychology, 2004'], cam=['w', 0, 'v']),
    dict(txt="When the other person lights up and asks questions, the relationship tends to do better. A flat, that's nice, wasn't linked to anything good at all.", a=[A(700, hu='riso', br='festa'), N('partner', 1250, hu='riso', br='festa')], b=bal(1, 'TELL ME', 'EVERYTHING!'), pop=['fonte:Gable, Reis, Impett & Asher, J. Personality & Social Psychology, 2004'], cam=['w', 1, 0]),
    dict(txt="And usually, the Scorekeeper was a compared kid. Why can't you be more like your friend? So they grew up thinking there's one trophy, and you're holding it.", s='kitchen', a=[P('parent', 560, hu='raiva', br='aponta'), S('score', 1100, hu='triste')], b=bal(0, "WHY CAN'T YOU BE", 'LIKE YOUR FRIEND?'), pop=['idade:8'], cam=[0, 1, 'w']),
    dict(txt="It isn't that they want you to fail. They want you to do well. Just a tiny bit less well than them.", s='apart', a=[N('score', 760, hu='neutro')], pop=['nota:9.5 / 10'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this. Next time something good happens, tell them first, and don't watch their words. Watch the first second of their face.", s='dinner', a=[A(640, hu='feliz'), N('score', 1250, hu='choque', olhao=True)], pop=['relogio:1 SEC'], cam=[0, 1]),

    # ---------- 3 ----------
    dict(sec=3, nome='The Leak', look='leak'),
    dict(clima='casa', txt="Okay, you didn't hear this from me.", s='office', a=[N('leak', 700, hu='riso', br='mao'), A(1200, hu='neutro')], b=bal(0, "YOU DIDN'T HEAR", 'THIS FROM ME.'), cam=[0, 1]),
    dict(txt="The Leak is the most entertaining person you know. They know who's divorcing. They know who got fired. They know why.", a=[N('leak', 700, hu='riso', br='festa'), A(1200, hu='riso')], cam=['w', 0, 1]),
    dict(txt="Dinner with them goes by in five minutes. You laugh until you can't breathe. And on the drive home, you feel a little bit dirty, and you turn the radio up.", s='dinner', a=[N('leak', 640, hu='riso', br='festa'), A(1100, hu='riso')], pop=['relogio:11:30 PM'], cam=['w', 0, 1]),
    dict(txt="And for a while, it feels like closeness. They trust me, you think. They're telling me everything.", s='living', a=[N('leak', 640, hu='riso'), A(1100, hu='feliz')], cam=[1, 'w', 0]),
    dict(txt="You start giving them little pieces back. A worry. A crush. Something about your brother. It'd be rude not to. They just told you about a divorce.", a=[N('leak', 640, hu='riso'), A(1100, hu='neutro', br='mao')], cam=[1, 0, 'w']),
    dict(txt="Right. And where do you think your things go?", a=[A(960, hu='choque', olhao=True)], pop=['interroga'], cam=[0, 'v']),
    dict(som=['fone', 'fone@1.2', 'fone@2.1'], clima='memoria', txt="In seventh grade, it was a note, passed down four desks. Now it's a screenshot. And it moves a lot faster than a note.", s='school', lousa='7TH GRADE', a=[S('leak', 560, hu='riso', br='mao'), S('c1', 960, hu='riso'), S('c2', 1360, hu='riso')], pop=['nota:SECRET', 'phone:SCREENSHOT|1600|420@3.0'], cam=['w', 0, 1, 2]),
    dict(txt="A lot of Leaks grew up in a house where news was the only way to get attention. Guess what your brother did! And suddenly, everyone's listening.", s='dinner', a=[S('leak', 560, hu='riso', br='aponta'), P('parent', 1000, hu='choque'), P('dad', 1400, hu='choque')], b=bal(0, 'GUESS WHAT', 'HE DID!'), cam=[0, 1, 'w']),
    dict(txt="They're not trying to hurt you. You're just the best story they've got this week.", s='apart', n=True, a=[A(760, hu='triste')], cam=['w', 0]),
    dict(txt="And you can't even be angry in peace. Because if you tell them you're angry, well, now that's the story.", a=[A(760, hu='raiva')], pop=['phone:SHE IS MAD LOL|1150|430'], cam=[0, 'w']),
    dict(clima='esperanca', txt="Try this. Give them one small, harmless secret. Something only they know. Then wait a week, and see if it comes home.", s='apart', a=[A(640, hu='riso', br='mao'), N('leak', 1200, hu='riso')], pop=['cadeado', 'relogio:7 DAYS@2.8'], cam=['w', 0, 1]),

    # ---------- 4 ----------
    dict(sec=4, nome="The Just Kidding", look='kidding'),
    dict(clima='casa', txt="Careful, everybody, she's eating again! I'm kidding! You know I'm kidding.", s='dinner', a=[N('kidding', 560, hu='riso', br='aponta'), A(1000, hu='triste'), N('c1', 1400, hu='riso')], b=bal(0, "I'M KIDDING!"), cam=[0, 1, 'w']),
    dict(txt="It's always in front of people. It's always about the one thing you told them you were insecure about.", a=[N('kidding', 560, hu='riso'), A(1000, hu='triste'), N('c1', 1400, hu='riso')], cam=[1, 'w', 0]),
    dict(txt="So you laugh. You laugh first, and you laugh loudest, because then it's a joke you're in on, and not a joke that's about you.", a=[N('kidding', 560, hu='riso'), A(1000, hu='riso', lag=True), N('c1', 1400, hu='riso')], cam=[1, 'w']),
    dict(txt="And if you say something, now you're the problem. Wow. Somebody's sensitive today.", a=[N('kidding', 560, hu='choque', br='mao'), A(1000, hu='triste'), N('c1', 1400, hu='neutro')], b=bal(0, "SOMEBODY'S", 'SENSITIVE!'), cam=[0, 1]),
    dict(clima='memoria', txt="Now, remember I said your body knows? Here it is. Researchers put blood pressure monitors on a hundred and two people, and let them live their lives for three days.", s='office', a=[A(760, hu='neutro')], pop=['fonte:Holt-Lunstad et al., Health Psychology, 2003', 'num:102|people, 3 days@3.0'], cam=['w', 0, 'v']),
    dict(txt="It went up around people they felt mixed about. The friend who's lovely on Monday and cutting on Friday. And it was higher than around people they flat out disliked.", a=[A(640, hu='choque'), N('kidding', 1250, hu='riso')], pop=['coracao', 'fonte:Holt-Lunstad et al., Health Psychology, 2003'], cam=['w', 0, 1, 'v']),
    dict(txt="Think about that. An enemy is easier on your heart than a friend you can't predict. With an enemy, at least you know when to duck.", s='apart', a=[A(760, hu='choque', olhao=True)], cam=[0, 'w']),
    dict(txt="And this isn't rare. The same team says that for a typical person, as much as half of their social circle could be people they feel mixed about.", s='dinner', a=[N('c1', 560, hu='riso'), N('kidding', 960, hu='riso'), N('c2', 1380, hu='neutro')], pop=['num:up to half|of your circle@2.6', 'fonte:Holt-Lunstad et al., Annals of Behavioral Medicine, 2007'], cam=['w', 1, 'v']),
    dict(txt="And if you grew up with teasing that was love one day and a knife the next, unpredictable feels like home.", s='living', a=[P('dad', 560, hu='riso', br='aponta'), K(1050, hu='triste')], b=bal(0, "CAN'T TAKE", 'A JOKE?'), pop=['idade:10'], cam=[0, 1, 'w']),
    dict(clima='esperanca', txt="Try this. Don't laugh. Don't argue. Just say, what's the funny part? Say it kindly. And let them explain it to the table.", s='dinner', a=[N('kidding', 560, hu='choque', olhao=True), A(1000, hu='neutro'), N('c1', 1400, hu='neutro')], b=bal(1, "WHAT'S THE", 'FUNNY PART?'), cam=[1, 0, 'w']),

    # ---------- 5 ----------
    dict(sec=5, nome='The Part-Timer', look='parttime'),
    dict(clima='casa', txt="You're my best friend. Wait, hold on, Jessica's calling.", s='hall', aberta=True, a=[N('parttime', 640, hu='riso'), A(1150, hu='feliz')], b=bal(0, "JESSICA'S CALLING!"), pop=['phone:JESSICA|900|420@1.4'], cam=[0, 1, 'w']),
    dict(txt="The Part-Timer loves you. Between other people. When they break up, you get forty texts a day. When they get back together, you get a thumbs up.", s='apart', a=[A(760, hu='neutro', ol=[0.6, 0.3])], pop=['phone:40 NEW|1150|430', 'phone:1 LIKE|1150|430@4.6'], cam=['w', 0]),
    dict(txt="You're not their second choice, exactly. You're their rain plan. Wonderful, as long as the weather's bad.", s='living', a=[N('parttime', 640, hu='riso', br='mao'), A(1150, hu='neutro')], pop=['stamp:RAIN PLAN@1.2'], cam=['w', 1]),
    dict(txt="As a kid, this was the friend who played with you every day after school. And then walked right past you in the hallway, when the cool kids were there.", s='school', lousa='HALLWAY', a=[S('parttime', 640, hu='neutro'), K(1180, hu='triste'), S('popular', 360, hu='riso')], cam=['w', 0, 1]),
    dict(txt="You kept forgiving it. Because the good days were really good.", s='bedroom', a=[S('parttime', 700, hu='riso'), K(1100, hu='riso')], cam=['w', 1]),
    dict(txt="And there's an excuse for every single time. They're shy. They're going through something. They didn't see me. You got very good at writing their excuses for them.", s='bedroom', n=True, a=[K(760, hu='triste')], pop=['clip:EXCUSES'], cam=[0, 'w', 'v']),
    dict(txt="And having even one real friend at that age matters more than it sounds. Researchers followed fifth graders for twelve years. The ones who'd had a true best friend grew up feeling better about themselves.", s='school', lousa='5TH GRADE', a=[K(760, hu='riso'), S('c2', 1160, hu='riso')], pop=['fonte:Bagwell, Newcomb & Bukowski, Child Development, 1998', 'num:12|years later@3.2'], cam=['w', 0, 1, 'v']),
    dict(txt="One. Not twenty. A mutual one. Somebody who'd pick you, even with everyone watching.", a=[K(760, hu='feliz'), S('c2', 1160, hu='feliz', br='abraco')], pop=['coracao'], cam=[1, 'w']),
    dict(txt="So if your kid has exactly one good friend, don't panic about the birthday party list. One is the number that counts.", s='living', a=[P('warmth', 560, hu='feliz'), K(960, hu='riso'), S('c2', 1300, hu='riso')], pop=['stamp:1 = ENOUGH@2.6'], cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this. Stop being available by accident. When they text, we should hang out, answer with a day and a time. Thursday, seven. Part-Timers are allergic to Thursday.", s='apart', a=[A(760, hu='feliz', br='mao')], pop=['phone:THURSDAY, 7?|1150|430', 'relogio:THU 7 PM@3.4'], cam=['w', 0]),

    # ---------- 6 ----------
    dict(sec=6, nome='The Main Character', look='mainchar'),
    dict(clima='casa', txt="Your dad's in the hospital? That's so crazy, because I had the worst day.", s='office', a=[A(640, hu='triste'), N('mainchar', 1200, hu='riso', br='festa')], b=bal(1, 'I HAD THE', 'WORST DAY!'), cam=[0, 1]),
    dict(txt="With the Main Character, you always know everything about their week. Their landlord. Their ex. Their ex's new girlfriend's dog.", s='living', a=[N('mainchar', 640, hu='riso', br='festa'), A(1200, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="They couldn't tell you your sister's name.", a=[N('mainchar', 640, hu='choque'), A(1200, hu='neutro')], pop=['interroga'], cam=[1, 0]),
    dict(txt="You once told them something huge. It took you a week to find the courage. And they said, oh my god, that reminds me. And it did remind them. Of them.", s='apart', n=True, a=[A(640, hu='triste', br='mao'), N('mainchar', 1200, hu='riso', br='festa')], b=bal(1, 'THAT REMINDS ME!'), cam=[0, 1, 'w']),
    dict(txt="You're not really in this friendship. You're in the audience. And if you were the good listener in your family, you've had season tickets since you were six.", s='kitchen', a=[P('collapse', 560, hu='triste', br='mao'), K(1050, hu='neutro')], pop=['idade:6'], cam=['w', 1, 0]),
    dict(txt="And it's comfortable in the audience. Nobody asks you anything hard. You can go for years without noticing that nobody's asked you anything at all.", s='apart', a=[A(760, hu='neutro')], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Next time you talk, stop asking questions. Just stop, and leave a silence. A friend will fill it with, so how are you? The Main Character fills it with more Main Character.", s='dinner', a=[A(640, hu='neutro'), N('mainchar', 1250, hu='riso')], pop=['relogio:5 SEC'], cam=[0, 1, 'w']),

    # ---------- 7 VIRADA ----------
    dict(sec=7, nome='The Faded Friend', look='faded'),
    dict(clima='memoria', txt="Last one. You had a friend you talked to every single day. No fight. No betrayal. And now you watch each other's stories.", s='apart', n=True, a=[A(640, hu='triste', ol=[0.6, 0.3]), N('faded', 1300, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="And at some point, you decided they were fake too. If they cared, they'd call.", a=[A(760, hu='raiva')], b=bal(0, "THEY'D CALL.", pensa=True), cam=[0]),
    dict(txt="So here's the twist. Most of the time, that isn't a fake friend. That's math.", s='school', lousa='MATH', a=[A(960, hu='neutro')], cam=['w', 0]),
    dict(txt="Think about when you were closest. You didn't try. Nobody planned it. You just kept ending up in the same room.", s='bedroom', a=[S('faded', 700, hu='riso'), K(1100, hu='riso')], pop=['idade:12'], cam=['w', 0, 1]),
    dict(txt="One study worked out how long friendship takes. Around fifty hours together to become casual friends. And more than two hundred hours to become close ones.", a=[A(700, hu='neutro'), N('faded', 1250, hu='feliz')], pop=['fonte:Hall, J. of Social and Personal Relationships, 2018', 'num:200+|hours@4.6'], cam=['w', 1, 0, 'v']),
    dict(txt="School gave you those hours for free. Six hours a day, same building, same bad pizza. Then you turned twenty two, and nobody scheduled it anymore.", s='school', lousa='6 HOURS A DAY', a=[S('faded', 700, hu='riso'), K(1150, hu='riso')], pop=['idade:22@5.0'], cam=['w', 0, 1]),
    dict(txt="Now you have a job, and they have a baby, and you're both lying on two different couches, thinking the same sentence. They never call.", s='apart', n=True, a=[A(760, hu='triste')], b=bal(0, 'THEY NEVER CALL.', pensa=True), cam=['w', 0]),
    dict(txt="And it gets a little uncomfortable. Researchers asked people to name their friends. Then they checked the other person's list.", s='office', a=[A(760, hu='choque')], pop=['clip:MY FRIENDS', 'fonte:Almaatouq et al., PLOS ONE, 2016'], cam=['w', 0]),
    dict(txt="Almost everyone was sure it was mutual. Only about half of the time, it was.", a=[A(760, hu='choque', olhao=True)], pop=['num:~50%|mutual@2.4', 'fonte:Almaatouq et al., PLOS ONE, 2016'], cam=[0, 'v']),
    dict(txt="Which means that right now, somewhere, somebody has you on their list. And you have no idea.", s='apart', n=True, a=[N('faded', 760, hu='triste', ol=[0.6, 0.3])], pop=['phone:MISS HIM|1150|430'], cam=['w', 0]),
    dict(txt="They're looking at your photo. Six people, one table. Wondering why you never asked.", a=[N('faded', 760, hu='triste')], pop=['phone:6 TAGGED|1150|430'], cam=[0, 'v']),
    dict(clima='esperanca', txt="You might be the fake friend in somebody's story. Not because you're cruel. Because you thought they were busy.", s='apart', a=[A(760, hu='choque')], b=bal(0, 'I THOUGHT THEY', 'WERE BUSY.', pensa=True), cam=['w', 0]),
    dict(txt="So before you cut somebody off, run one last test. Was I ever scared of what they'd do with my secrets, my good news, or my bad day? If it's yes, let them go. If it's no, they didn't betray you. They just ran out of hours.", s='living', a=[A(640, hu='neutro'), N('faded', 1250, hu='feliz')], pop=['interroga'], cam=['w', 0, 1, 'v']),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So, whose face showed up? Don't write their name. Just write the type. Borrower, Scorekeeper, Leak, Just Kidding, Part-Timer, or Main Character.", lin=L(tit=True, cont=False)),
    dict(txt="And if somebody you miss came to mind, subscribe later. Text them first. Then come back, and watch the one about brothers and sisters next.", s='office', a=[A(760, hu='feliz')], pop=['phone:HEY STRANGER|1150|420'], cam=['w', 0]),
    dict(som=['fone@2.6'], txt="Three little dots appear. And this time, they don't disappear.", s='apart', a=[A(760, hu='riso', ol=[0.6, 0.3])], pop=['phone:OMG HI!!|1150|430@2.4', 'coracao'], gap=0.4, cam=[0, 'w']),
]
FIM = dict(dur=20, titulo='', looks=['borrower', 'score', 'leak', 'kidding', 'parttime', 'mainchar'])
