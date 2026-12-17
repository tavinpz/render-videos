# Two Childhoods #17 — "Every Type of Kid in Your Class, 20 Years Later" (sai 21/12/2026).
# Hospedeiro (17/12): Tuskel "Every Type of School Explained", 2,3 milhões em 17 dias (rid0G4LzRHc). Ângulo adulto: o que cada um virou.
# Estudos conferidos em 17/12: Allen et al. 2014 (Child Development, 184 adolescentes dos 13 aos 23); Arnold 1995 (Lives of Promise, 81 melhores alunos, 14 anos, média 3,6);
# Barnett 2018 (Frontiers in Psychology, 278 crianças, do jardim à 3ª série); Takizawa, Maughan & Arseneault 2014 (Am. J. Psychiatry, 7.771 crianças, efeito ~40 anos depois);
# Boothby et al. 2018 (Psychological Science, "liking gap"); Oishi & Schimmack 2010 (JPSP, mudança de casa na infância); Gilovich, Medvec & Savitsky 2000 (JPSP, camiseta: previram ~metade, foi ~1/4).
from base import *
META = dict(id='tc017', pasta='tc/v17', titulo='Every Type of Kid in Your Class, 20 Years Later')
L = fileira([('POPULAR', 'popular'), ('STRAIGHT A', 'straight'), ('CLOWN', 'clown'), ('BULLIED', 'bullied'), ('QUIET', 'quiet'), ('NEW KID', 'newkid'), ('???', 'you')], 'WHICH ONE WERE YOU?')
C = dict(s='school', carteiras=True)
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='memoria', txt="You're thirty eight years old, standing outside your old school. And your hands are sweating.", s='hall', aberta=True, a=[A(760, hu='choque')], pop=['idade:38', 'suor'], cam=['w', 0]),
    dict(txt="It's a reunion. There's a name tag. There's a cheese plate. And in about nine seconds, you're going to turn back into whoever you were in seventh grade.", a=[A(760, hu='neutro')], pop=['nota:HELLO I AM', 'relogio:9 SEC@4.0'], cam=[0, 'w', 'v']),
    dict(txt="Because you can feel it already. Where to stand. Who not to look at. Which table was never yours.", s='dinner', a=[N('popular', 560, hu='riso'), N('clown', 960, hu='riso', br='festa'), A(1480, hu='triste')], cam=[2, 'w', 0]),
    dict(txt="You've paid off a car. You've buried a grandparent. And one person laughs near the door, and you check if it's about you.", s='hall', aberta=True, a=[A(640, hu='choque', olhao=True), N('popular', 1200, hu='riso')], cam=['w', 1, 0]),
    dict(txt="It's ridiculous. You know it's ridiculous. You have a retirement account. But your stomach never graduated.", a=[A(760, hu='triste')], pop=['suor'], cam=[0, 'v']),
    dict(clima='casa', txt="Every class had the same kids. Yours did. Mine did. And scientists have actually followed a lot of them home, some of them for forty years.", **C, lousa='CLASS OF 2006', a=[S('popular', 360, hu='riso'), S('straight', 700, hu='neutro'), S('clown', 1040, hu='riso', br='festa'), S('quiet', 1380, hu='neutro'), S('newkid', 1660, hu='triste')], cam=['w', 2, 1, 'v']),
    dict(txt="So let's open the yearbook, and see who they turned into.", som=['livro'], lin=L(tit=True, cont=False)),
    dict(txt="Stay for the last one. You'll recognize them. You just won't like how.", lin=L(6, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Popular Kid', look='popular'),
    dict(clima='casa', txt="You can't sit here. We're saving it.", s='school', lousa='LUNCH', a=[S('popular', 640, hu='riso', br='mao'), K(1180, hu='triste')], b=bal(0, "YOU CAN'T", 'SIT HERE.'), cam=[0, 1]),
    dict(txt="At thirteen, the Popular Kid already lived in the future. First phone. First party. First person in the grade with a boyfriend who could drive.", a=[S('popular', 700, hu='riso', br='festa'), S('c4', 1100, hu='riso')], pop=['idade:13', 'phone:PARTY SAT|1400|420@2.0'], cam=['w', 0, 1]),
    dict(txt="Everybody copied their backpack. Everybody knew their middle name. And you'd have traded your whole life for one Saturday of theirs.", **C, lousa='MATH', a=[S('popular', 700, hu='riso'), K(1250, hu='triste')], cam=['w', 1, 0]),
    dict(txt="A team in Virginia found kids like that at thirteen. The ones rushing to look grown up. Then they followed them for ten years.", s='school', lousa='10 YEARS', a=[S('popular', 760, hu='neutro')], pop=['fonte:Allen et al., Child Development, 2014', 'num:184|teenagers@2.0'], cam=['w', 0, 'v']),
    dict(txt="At first, it worked. Their classmates really did look up to them. But it didn't last. By their early twenties, those same kids were rated as less socially skilled than the ones nobody had noticed.", a=[N('popular', 760, hu='choque')], pop=['idade:22@5.4', 'fonte:Allen et al., Child Development, 2014'], cam=[0, 'w', 'v', 0]),
    dict(txt="They also had more trouble with alcohol, and more trouble staying close to anybody. Because being watched and being known turned out to be two different skills.", s='apart', n=True, a=[N('popular', 760, hu='triste')], pop=['fonte:Allen et al., Child Development, 2014'], cam=['w', 0]),
    dict(txt="Think about what they were practicing every day. How to look. How to leave first. How to laugh without meaning it. Nobody ever saw them having a bad day, so nobody ever learned how to help them through one.", s='hall', a=[S('popular', 800, hu='riso')], pop=['clip:HOW TO LOOK'], cam=['w', 0, 'v']),
    dict(txt="Tonight, at the reunion, they walk over to you first. And they say something you didn't see coming. You always seemed so sure of yourself.", s='dinner', a=[N('popular', 700, hu='triste', br='mao'), A(1200, hu='choque', olhao=True)], b=bal(0, 'YOU ALWAYS SEEMED', 'SO SURE.'), cam=[0, 1, 'w']),
    dict(txt="You laugh. You think they're joking. And then you look at their face, and you realize that for twenty years, the two of you have been jealous of each other.", a=[N('popular', 700, hu='triste'), A(1200, hu='riso')], cam=['w', 1, 0]),

    # ---------- 2 ----------
    dict(sec=2, nome='The Straight A Kid', look='straight'),
    dict(clima='casa', txt="Excuse me. You forgot to give us homework.", **C, lousa='FRIDAY', a=[S('straight', 700, hu='neutro', br='mao'), S('clown', 1180, hu='raiva')], b=bal(0, 'YOU FORGOT', 'THE HOMEWORK.'), cam=[0, 1]),
    dict(txt="They had five highlighters. They cried over a ninety four. And everybody signed their yearbook with the same sentence. Remember me when you're famous.", s='bedroom', a=[S('straight', 800, hu='triste')], pop=['nota:94%', 'clip:PLAN@3.0'], cam=['w', 0, 'v']),
    dict(txt="And at home, it was simple. Good grade, big smile. So somewhere around ten years old, they stopped being able to tell the difference between, I did well, and, I'm loved.", s='kitchen', a=[P('parent', 560, hu='riso', br='festa'), S('straight', 1050, hu='feliz')], pop=['nota:A+', 'idade:10@2.6'], cam=[0, 1, 'w']),
    dict(txt="So did they get famous? One researcher took eighty one of the top students in Illinois, class of nineteen eighty one, and kept in touch for fourteen years.", s='school', lousa='CLASS OF 1981', a=[S('straight', 760, hu='feliz')], pop=['fonte:Karen Arnold, Lives of Promise, 1995', 'num:81|top students@3.0'], cam=['w', 0, 'v']),
    dict(txt="They did well. Really well. Good grades in college, solid careers, pretty steady lives. Lawyers. Accountants. Engineers. Teachers.", s='office', a=[N('straight', 760, hu='feliz')], pop=['trofeu', 'fonte:Karen Arnold, Lives of Promise, 1995'], cam=['w', 0]),
    dict(txt="And this is the part people always tell wrong. The top students didn't crash. They weren't miserable. The system was made for them, and they kept on winning inside it.", s='office', a=[N('straight', 760, hu='riso')], cam=[0, 'w', 'v']),
    dict(txt="But in her words, they're not mold breakers. School rewards you for finding the answer somebody already has. Life keeps handing you questions nobody's answered.", a=[N('straight', 760, hu='neutro')], pop=['interroga', 'fonte:Karen Arnold, Lives of Promise, 1995'], cam=[0, 'w', 'v']),
    dict(txt="At forty, some of them are still waiting for the grade. They finish a huge project, they look up, and nobody's holding a red pen.", s='office', n=True, a=[N('straight', 760, hu='triste')], pop=['idade:40', 'nota:???@2.4'], cam=['w', 0]),
    dict(clima='esperanca', txt="If that's you, try this. Do one thing this month that can't be graded. Bake something ugly. Sing in a car. Let it be a C plus, and leave it there.", s='kitchen', a=[N('straight', 760, hu='riso', br='festa')], pop=['stamp:C+@4.4'], cam=['w', 0]),

    # ---------- 3 ----------
    dict(sec=3, nome='The Class Clown', look='clown'),
    dict(clima='casa', som=['bate'], txt="Out! Hallway! Now!", **C, lousa='QUIET!', a=[P('parent', 560, hu='raiva', br='aponta'), S('clown', 1100, hu='riso', br='festa')], b=bal(0, 'HALLWAY! NOW!'), pop=['grito'], cam=[0, 1, 'w']),
    dict(txt="You still remember one of their jokes. You don't remember the capital of a single country, but you remember the thing with the stapler.", **C, lousa='GEOGRAPHY', a=[S('clown', 760, hu='riso', br='festa'), K(1250, hu='riso')], cam=['w', 0, 1]),
    dict(txt="They could read a room in two seconds. They knew exactly when a lesson was dying, and exactly how to save it. If you'd paid them, you'd have called it talent.", a=[S('clown', 760, hu='riso', br='mao')], pop=['relogio:2 SEC'], cam=[0, 'w', 'v']),
    dict(txt="What you didn't see was how early it got decided. One study followed two hundred and seventy eight kids from kindergarten to third grade.", s='school', lousa='GRADE 1', a=[Y(700, hu='riso'), Y(960, hu='riso'), Y(1220, hu='riso')], pop=['fonte:Barnett, Frontiers in Psychology, 2018', 'num:278|kids@3.2'], cam=['w', 1, 'v']),
    dict(txt="In first grade, the playful boys were everyone's favorite. The other kids lined up to sit with them. But the teachers had already started to frown.", a=[Y(960, hu='riso'), P('parent', 1400, hu='raiva')], pop=['fonte:Barnett, Frontiers in Psychology, 2018'], cam=[0, 1, 'w']),
    dict(txt="And by third grade, the other kids had learned it from the grown ups. Same boys. Same jokes. Now nobody wanted to play with them. And worst of all, the boys had started to agree.", s='hall', a=[Y(960, hu='triste')], pop=['idade:8', 'fonte:Barnett, Frontiers in Psychology, 2018'], cam=['w', 0, 'v']),
    dict(txt="Nobody asked why they needed the laugh. Sometimes it was just joy. Sometimes it was the only good sound in their whole day.", s='dinner', n=True, a=[S('clown', 960, hu='triste')], cam=['w', 0]),
    dict(txt="At the reunion, they're still the funniest person in the room. Watch what happens when you ask them a real question. There's a joke. Then another joke. Then, if you wait, there's a person.", a=[N('clown', 640, hu='riso', br='festa'), A(1150, hu='feliz')], b=bal(1, 'NO, REALLY.', 'HOW ARE YOU?'), cam=[0, 'w', 1, 0]),
    dict(txt="And that person will probably tell you something that isn't funny at all. And then they'll say, anyway, and do an impression of your old principal.", a=[N('clown', 640, hu='neutro'), A(1150, hu='feliz')], b=bal(0, 'ANYWAY!'), cam=['w', 0, 1]),

    # ---------- 4 ----------
    dict(sec=4, nome='The One They Picked On', look='bullied'),
    dict(clima='memoria', txt="There was one kid. You remember the name. You might've gone quiet just now.", s='hall', n=True, a=[S('bullied', 960, hu='triste')], cam=['w', 0]),
    dict(txt="They took the long way to class. They ate in the library. They knew exactly which bathroom was safe, and at what time.", som=['passos@0.8', 'passos@1.3'], s='school', lousa='LIBRARY', a=[S('bullied', 960, hu='neutro', ol=[0.6, 0])], pop=['relogio:12:15 PM'], cam=['w', 0, 'v']),
    dict(txt="And the adults said, ignore it. It's a phase. You'll forget all about it.", a=[P('parent', 560, hu='feliz', br='mao'), S('bullied', 1100, hu='triste')], b=bal(0, "IT'S JUST A PHASE."), cam=[0, 1]),
    dict(txt="So they learned not to bring it home. Dinner was the only hour of the day when nobody was after them, and they weren't going to ruin it by talking about the other six.", s='dinner', a=[S('bullied', 700, hu='neutro'), P('parent', 1200, hu='feliz')], b=bal(1, 'HOW WAS SCHOOL?'), cam=['w', 1, 0]),
    dict(txt="Britain tested that sentence by accident. They'd been tracking thousands of children born in a single week of nineteen fifty eight.", s='school', lousa='BORN 1958', a=[S('bullied', 760, hu='neutro')], pop=['fonte:Takizawa, Maughan & Arseneault, Am. J. of Psychiatry, 2014', 'num:7,771|children@3.0'], cam=['w', 0]),
    dict(txt="Forty years after the bullying, you could still see it. At fifty, those kids had poorer health, fewer friends to lean on, and more distress than the ones who'd been left alone.", s='apart', n=True, a=[O(760, hu='triste', look='bullied')], pop=['idade:50', 'fonte:Takizawa, Maughan & Arseneault, Am. J. of Psychiatry, 2014'], cam=['w', 0, 'v']),
    dict(txt="So no. They didn't forget. They just stopped bringing it up around people who were there.", a=[O(760, hu='neutro', look='bullied')], cam=[0]),
    dict(txt="That isn't everybody's ending. Plenty of them are okay. Better than okay. They're often the first person at work to notice the new guy eating alone.", s='office', a=[N('bullied', 700, hu='feliz', br='mao'), N('newkid', 1250, hu='feliz')], pop=['coracao'], cam=['w', 0, 1]),
    dict(clima='esperanca', txt="And if you were one of the ones who laughed, you can still write to them. No excuses. Just, I remember what I did. I was wrong. You don't have to answer this.", s='apart', a=[A(760, hu='triste', ol=[0.6, 0.3])], pop=['phone:I WAS WRONG|1150|430'], cam=['w', 0, 'v']),

    # ---------- 5 ----------
    dict(sec=5, nome='The Quiet Kid', look='quiet'),
    dict(clima='casa', txt="Wait. You were in our class?", s='dinner', a=[N('popular', 640, hu='choque'), N('quiet', 1180, hu='neutro')], b=bal(0, 'YOU WERE IN', 'OUR CLASS?'), cam=[0, 1]),
    dict(txt="Four years. Second row. They once lent you a pencil, and you still have it.", **C, lousa='ROW 2', a=[S('quiet', 760, hu='neutro'), K(1180, hu='neutro')], cam=['w', 0]),
    dict(txt="Every report card said the same thing. A pleasure to have in class. Should speak up more.", s='bedroom', a=[S('quiet', 800, hu='neutro')], pop=['nota:SPEAK UP'], cam=[0, 'w']),
    dict(txt="And the Quiet Kid went home every day and replayed everything. Why did I say that? Why did I say it like that? They must think I'm so weird.", s='bedroom', n=True, a=[S('quiet', 800, hu='triste')], b=bal(0, 'WHY DID I', 'SAY THAT?', pensa=True), cam=['w', 0, 'v']),
    dict(txt="They weren't shy about everything. They had a best friend, and a whole world, and very strong opinions about dragons. They were just waiting for somebody to ask the second question.", s='bedroom', a=[S('quiet', 700, hu='riso', br='festa'), K(1150, hu='riso')], cam=['w', 0, 1]),
    dict(txt="They were wrong, and somebody measured it. Researchers had strangers talk, and then asked both sides the same thing. How much did you like them? How much did they like you?", s='school', lousa='THE GAP', a=[N('quiet', 700, hu='neutro'), N('c2', 1250, hu='feliz')], pop=['fonte:Boothby, Cooney, Sandstrom & Clark, Psychological Science, 2018'], cam=['w', 0, 1]),
    dict(txt="Over and over, people guessed too low. The other person liked them more than they thought. They called it the liking gap.", a=[N('quiet', 700, hu='choque'), N('c2', 1250, hu='riso')], pop=['coracao', 'fonte:Boothby, Cooney, Sandstrom & Clark, Psychological Science, 2018'], cam=[1, 0, 'w']),
    dict(txt="Twenty years later, the Quiet Kid runs a team of forty people. They still don't talk much. But when they do, the whole room leans in.", s='office', a=[N('quiet', 700, hu='feliz'), N('c1', 1200, hu='neutro'), N('c3', 1500, hu='neutro')], pop=['idade:38'], cam=['w', 0, 'v']),
    dict(txt="And at the reunion, if you walk over and ask them about dragons, you'll be there until they turn the lights off.", s='dinner', a=[N('quiet', 640, hu='riso', br='festa'), A(1150, hu='riso')], pop=['relogio:1:30 AM'], cam=['w', 0, 1]),

    # ---------- 6 ----------
    dict(sec=6, nome='The New Kid', look='newkid'),
    dict(clima='memoria', som=['porta'], txt="Class, this is Daniel. Daniel just moved here. Tell us something fun about you, Daniel.", **C, lousa='WELCOME', a=[P('parent', 560, hu='feliz', br='mao'), S('newkid', 960, hu='choque')], b=bal(0, 'SOMETHING FUN!'), cam=[0, 1, 'w']),
    dict(txt="March. Middle of the year. Every seat taken, every joke already made, and one kid holding a map of the building.", s='hall', a=[S('newkid', 800, hu='triste')], pop=['clip:MAP', 'relogio:MARCH'], cam=['w', 0]),
    dict(txt="And they had about four minutes to pick a personality. Funny? Mysterious? From a farm? Every new school was an audition, and nobody handed them the script.", a=[S('newkid', 800, hu='choque')], pop=['relogio:4 MIN', 'interroga'], cam=[0, 'v', 'w']),
    dict(txt="By the third move, they get good at it. They can make a friend in an hour. What they stop doing is believing it'll still be there in June.", s='bedroom', a=[S('newkid', 800, hu='neutro')], pop=['stamp:MOVING@4.4'], cam=[0, 'w', 'v']),
    dict(txt="When researchers looked at thousands of American adults, the ones who'd moved a lot as children tended to have fewer close relationships, and be a little less satisfied with life. Mostly the introverts. The outgoing kids did fine.", s='school', lousa='MOVED AGAIN', a=[N('newkid', 760, hu='neutro')], pop=['fonte:Oishi & Schimmack, J. Personality & Social Psychology, 2010', 'num:7,000+|adults@1.2'], cam=['w', 0, 'v', 0]),
    dict(txt="At the reunion, they know everybody, and everybody likes them. And they've already worked out which door they'll leave by.", s='hall', aberta=True, a=[N('newkid', 900, hu='riso')], cam=['w', 0]),
    dict(txt="It isn't rude. It's a habit. If you leave first, then it was your idea. Nobody gets to wave at you from the back window of a car.", s='hall', aberta=True, a=[N('newkid', 900, hu='neutro')], cam=[0, 'w', 'v']),
    dict(clima='esperanca', txt="If that's you, try this. Stay twenty minutes longer than you want to. That's usually when the real conversation starts.", s='dinner', a=[N('newkid', 700, hu='feliz'), A(1150, hu='feliz')], pop=['relogio:+20 MIN'], cam=['w', 0, 1]),
    dict(txt="And if you were the one who already lived there, go back and think of one kid who showed up in March. You might be the only person who remembers where they sat.", **C, lousa='SEAT 14', a=[K(700, hu='neutro'), S('newkid', 1150, hu='feliz')], cam=['w', 1, 0]),

    # ---------- 7 VIRADA ----------
    dict(sec=7, nome='The One Everybody Was Watching', look='you'),
    dict(clima='memoria', txt="Last one. Every class had one kid that everybody was looking at. Judging their hair. Their shoes. The time they tripped in front of the whole cafeteria.", s='school', lousa='EVERYONE SAW', a=[K(960, hu='choque', olhao=True, br='medo')], pop=['suor'], cam=['w', 0, 'v']),
    dict(txt="You. At least, that's what you thought.", a=[K(960, hu='triste')], cam=[0]),
    dict(txt="So here's an experiment. They took college students, one at a time, and made them walk into a full room wearing a deeply embarrassing T shirt. Then they asked, how many people noticed?", s='school', lousa='THE T-SHIRT', a=[A(960, hu='choque', br='medo')], pop=['fonte:Gilovich, Medvec & Savitsky, J. Personality & Social Psychology, 2000'], cam=['w', 0, 'v', 0]),
    dict(txt="About half the room, they said. At least. The real answer was about a quarter. They called it the spotlight effect.", a=[A(960, hu='choque', olhao=True)], pop=['num:1 in 4|noticed@3.0', 'fonte:Gilovich, Medvec & Savitsky, J. Personality & Social Psychology, 2000'], cam=[0, 'w']),
    dict(txt="Now go back to that cafeteria, and look at the other tables. The Popular Kid is terrified of being dropped. The Straight A Kid is doing math about a ninety four.", s='dinner', a=[S('popular', 640, hu='triste'), S('straight', 1250, hu='triste')], cam=['w', 0, 1]),
    dict(txt="The Clown is checking if you laughed. The Quiet Kid is replaying a sentence from Tuesday. And the New Kid is counting exits.", a=[S('clown', 560, hu='neutro'), S('quiet', 960, hu='triste'), S('newkid', 1380, hu='neutro')], cam=[0, 1, 2, 'w']),
    dict(txt="Nobody was watching you trip. They were all busy being the one that everybody was watching.", s='school', lousa='EVERYONE', a=[S('popular', 360, hu='triste'), S('straight', 660, hu='triste'), S('you', 960, hu='choque'), S('quiet', 1260, hu='triste'), S('newkid', 1560, hu='triste')], cam=['w', 2, 'v']),
    dict(txt="And tonight, at the reunion, it's the same room. Everybody's sucking in their stomach. Everybody's rehearsing what they do for a living.", s='dinner', a=[N('popular', 480, hu='neutro'), N('straight', 860, hu='neutro'), N('clown', 1240, hu='neutro'), A(1600, hu='neutro')], cam=['w', 0, 2, 3]),
    dict(clima='esperanca', txt="Thirty kids in one room, for an entire year. And every single one of them thought they were the only one pretending.", a=[S('popular', 360, hu='neutro'), S('straight', 660, hu='neutro'), S('you', 960, hu='feliz'), S('quiet', 1260, hu='neutro'), S('newkid', 1560, hu='feliz')], pop=['num:30|kids@0.6'], cam=['w', 1, 3, 2]),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So, which one were you? Popular, Straight A, Clown, Picked On, Quiet, or New? And did you guess what happened to them? Tell me in the comments.", lin=L(tit=True, cont=False)),
    dict(txt="Subscribe if you'd like to know what your house did to you, and not just your school. The next one's about brothers and sisters, and the type that matters more than birth order.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(som=['porta'], txt="You open the door. The whole room turns around. And every single person in it is thinking the same thing. I hope nobody remembers me like that.", s='hall', aberta=True, a=[A(900, hu='riso')], pop=['coracao@5.6'], gap=0.4, cam=['w', 0, 'v']),
]
FIM = dict(dur=20, titulo='', looks=['popular', 'straight', 'clown', 'bullied', 'quiet', 'newkid'])
