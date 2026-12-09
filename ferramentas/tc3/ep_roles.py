# Two Childhoods #11 — "Golden Child, Scapegoat… Every Family Role" (qui 17/12/2026).
# Hospedeiros: Kid Next Door "Why the Golden Child Struggled More After 18" (371 mil, 75x), "Why the Scapegoat Child Turned Out the Strongest" (24 mil),
# "Why the Black Sheep Was the Only One Who Left" (17 mil); Insomniac "Every Birth Order Personality Explained" / capa "WHICH KID WERE YOU?" (98 mil).
# Estudos: Jensen et al. 2025 (Psychological Bulletin, favoritismo); Brummelman et al. 2015 (PNAS, supervalorização); Feinberg & Hetherington 2001
# (J. Family Psychology, tratamento diferente); Tronick et al. 1978 (rosto parado); Martin et al. 2003 (J. Research in Personality, humor);
# Pillemer 2020 (Fault Lines, Cornell Family Reconciliation Project). Papéis: Wegscheider-Cruse (1981).
META = dict(id='tc011', pasta='tc/v11', titulo='Golden Child or Scapegoat? Which Were You?')

def P(look='parent', x=700, br='baixo', hu='neutro', **k): return dict(r='P', look=look, x=x, br=br, hu=hu, **k)
def K(look='kid', x=1180, br='baixo', hu='neutro', **k): return dict(r='K', look=look, x=x, br=br, hu=hu, **k)
def S(look, x=1180, br='baixo', hu='neutro', **k): return dict(r='S', look=look, x=x, br=br, hu=hu, **k)
def A(x=760, br='baixo', hu='neutro', **k): return dict(r='A', x=x, br=br, hu=hu, **k)
def Z(x=1200, br='baixo', hu='neutro', **k): return dict(r='Z', x=x, br=br, hu=hu, **k)
def BO(x=1250, br='baixo', hu='neutro', **k): return dict(r='B', look='boss', x=x, br=br, hu=hu, **k)
def T(x=1300, br='baixo', hu='feliz', **k): return dict(r='T', x=x, br=br, hu=hu, **k)
def bal(i, *l, pensa=False): return dict(i=i, l=list(l), pensa=pensa)

TIPOS = [dict(nome='GOLDEN', look='golden'), dict(nome='SCAPEGOAT', look='scape'), dict(nome='INVISIBLE', look='lost'), dict(nome='LITTLE PARENT', look='fixer'),
         dict(nome='CLOWN', look='clown'), dict(nome='???', look='sib')]
def L(on=None, titulo=None, cont=True): return dict(tipos=TIPOS, on=on, titulo=titulo, cont=cont)

BEATS = [
    # ---------- GANCHO ----------
    dict(txt="In most families, one child gets the golden crown, and another one gets the blame.", s='dinner', a=[P('parent', 520, br='abraco', hu='feliz'), S('golden', 900, hu='riso'), S('scape', 1380, hu='triste')], pop=['interroga'], cam=['w', 2, 1]),
    dict(txt="Nobody hands out the roles out loud. But by age ten, everyone at the table knows who's who.", a=[P('parent', 520, br='aponta', hu='raiva'), S('golden', 900, hu='feliz'), S('scape', 1380, hu='choque', olhao=True)], b=bal(0, 'WHY CAN\'T YOU BE', 'MORE LIKE HER?'), cam=[0, 2, 'w']),
    dict(txt="And here's the strange part. The role you got as a kid is probably still running your life at thirty.", s='office', a=[A(760, hu='triste')], pop=['idade:30']),
    dict(txt="There's the Golden Child, who could do no wrong.", lin=L(on=0, titulo='WHICH WERE YOU?', cont=False)),
    dict(txt="The Scapegoat, who got blamed for everything.", lin=L(on=1, titulo='WHICH WERE YOU?')),
    dict(txt="The Invisible One. The Little Parent. The Clown.", lin=L(on=2, titulo='WHICH WERE YOU?')),
    dict(txt="And one role that almost nobody talks about, the one that ends the whole game.", lin=L(on=5, titulo='WHICH WERE YOU?')),
    dict(txt="Let's find yours.", lin=L(titulo='WHICH WERE YOU?')),
    dict(txt="Here's a quick way to tell. Think about the last big family dinner. Who got asked about their life first?", s='dinner', a=[P('parent', 520, hu='feliz', br='mao'), S('golden', 960, hu='riso'), S('lost', 1400, hu='neutro')], cam=['w', 0, 1, 2]),
    dict(txt="Who got teased? Who did the dishes without being asked? And who made everyone laugh when it got tense?", a=[P('parent', 520, hu='riso'), S('clown', 960, hu='riso', br='festa'), S('fixer', 1400, hu='neutro', br='mao')], pop=['prato:vazio'], cam=[1, 2, 'w', 0]),
    dict(txt="Hold that picture in your head. You'll see it again in a minute.", s='living', a=[A(960, hu='neutro')], pop=['interroga']),

    # ---------- 1: GOLDEN CHILD ----------
    dict(sec=1, nome='The Golden Child', look='golden'),
    dict(txt="That's my girl! Straight A's again!", s='kitchen', a=[P('parent', 640, br='festa', hu='riso'), S('golden', 1150, hu='riso', br='festa')], b=bal(0, "THAT'S MY GIRL!"), pop=['trofeu']),
    dict(txt="The Golden Child was the proof that the family was doing fine.", s='living', a=[P('parent', 620, br='abraco', hu='feliz'), S('golden', 1000, hu='feliz')], pop=['coracao']),
    dict(txt="Their photos covered the fridge. Their mistakes somehow disappeared.", s='kitchen', a=[S('golden', 900, hu='riso')], pop=['nota:A+', 'trofeu']),
    dict(txt="When the Golden Child broke a rule, it was a phase. When anyone else broke the same rule, it was a character flaw.", s='living', a=[P('parent', 520, hu='feliz', br='abraco'), S('golden', 900, hu='riso'), S('scape', 1380, hu='triste')], pop=['stamp:A PHASE'], cam=['w', 2, 1]),
    dict(txt="Relatives asked about them first. And every compliment came with a quiet instruction. Keep this up.", s='dinner', a=[P('parent', 520, hu='riso', br='festa'), S('golden', 960, hu='feliz'), S('scape', 1400, hu='neutro')], b=bal(0, 'KEEP IT UP,', 'SWEETIE!')),
    dict(txt="Sounds like the winning ticket, right?", s='bedroom', a=[S('golden', 900, hu='feliz', br='festa')], pop=['interroga']),
    dict(txt="A huge review of favoritism research, led by Alexander Jensen, found that parents really do have favorites.", s='school', lousa='FAVORITES', a=[P('parent', 600, hu='feliz'), S('golden', 1300, hu='riso')], pop=['fonte:Jensen et al., Psychological Bulletin, 2025'], cam=['w', 0, 1, 'v']),
    dict(txt="Usually the kid who's easiest to raise. Agreeable. Responsible. No trouble.", a=[S('golden', 960, hu='feliz', br='mao')], pop=['num:EASY|kids get favored@0.8']),
    dict(txt="But being the easy one comes with a price.", s='bedroom', n=True, a=[S('golden', 900, hu='triste')], pop=['relogio:01:12']),
    dict(txt="Because the Golden Child isn't loved for who they are. They're loved for what they represent. The family's good news.", s='living', a=[S('golden', 960, hu='neutro')], pop=['stamp:GOOD NEWS'], cam=['v', 0, 'w']),
    dict(txt="In a study of over five hundred kids, Eddie Brummelman found that children whose parents overvalued them, told them they were more special than other kids, grew up more narcissistic, not more confident.", s='school', lousa='SPECIAL?', a=[S('golden', 960, hu='riso', br='festa')], pop=['fonte:Brummelman et al., PNAS, 2015', 'num:MORE EGO|not more confidence@2.5'], cam=['w', 0, 'v', 0, 'w']),
    dict(txt="At thirty, the Golden Child is often successful, and terrified of being ordinary.", s='office', a=[A(640, hu='neutro'), BO(1300, hu='feliz')], pop=['idade:30', 'stamp:PROMOTED']),
    dict(txt="One bad review at work feels like the end of the world.", a=[A(640, hu='choque', olhao=True, br='medo'), BO(1300, hu='neutro')], tela='2 STARS', pop=['suor']),
    dict(txt="They're often the ones who burn out first. Not from hard work, but from never being allowed to have an off day in front of anyone.", s='apart', n=True, a=[A(760, hu='triste', br='baixo')], pop=['relogio:02:40'], cam=['w', 0]),
    dict(txt="They still can't say no to their parents, because the crown was never really theirs. It was on loan.", s='apart', n=True, a=[A(760, hu='triste')], pop=['phone:MOM CALLING|1130|520'], cam=['w', 0, 'v']),
    dict(txt="And many of them carry a strange guilt. They saw how their brother or sister was treated, and never said a word.", s='dinner', n=True, a=[A(960, hu='triste')], pop=['interroga']),
    dict(txt="Try this. Do one thing badly, on purpose, just for fun. Paint. Sing. Lose at something.", s='living', a=[A(760, hu='riso', br='festa')], pop=['stamp:C-']),
    dict(txt="You're allowed to be loved without being impressive.", a=[A(760, hu='feliz')], pop=['coracao']),
    dict(txt="And if you were the Golden Child, here's the sentence you probably never heard. You don't have to earn your place here.", s='living', a=[A(760, hu='triste')], b=bal(0, "YOU DON'T HAVE", "TO EARN IT."), cam=['v', 0]),
    dict(txt="When their own kids turn out to be just, normal, many golden children struggle. Ordinary feels like failure, because nobody ever let them be ordinary.", s='bedroom', a=[A(700, hu='neutro'), dict(r='Y', x=1200, hu='riso', br='festa')], pop=['nota:C'], cam=['w', 0, 1]),
    dict(txt="Every golden child needs someone to compare against. Which brings us to the next role.", lin=L(on=1)),

    # ---------- 2: SCAPEGOAT ----------
    dict(sec=2, nome='The Scapegoat', look='scape'),
    dict(txt="Of course it was you. It's always you.", s='living', a=[P('parent', 620, br='aponta', hu='raiva'), S('scape', 1250, hu='choque', olhao=True, br='medo')], b=bal(0, "OF COURSE IT", "WAS YOU."), pop=['stamp:GUILTY']),
    dict(txt="The Scapegoat got blamed for the broken vase, the bad mood, the fight between the parents.", s='hall', a=[P('parent', 1100, br='aponta-e', hu='raiva'), S('scape', 600, hu='triste')], aberta=False, cam=[1, 0, 'w']),
    dict(txt="Even when they didn't do it. Especially when they didn't do it.", s='kitchen', a=[S('golden', 600, hu='riso'), S('scape', 1200, hu='triste', lag=True)], pop=['stamp:BLAMED']),
    dict(txt="They got the longer lectures, the earlier curfew, and the punishment for fights a sibling started.", s='bedroom', a=[P('parent', 620, br='aponta', hu='raiva'), S('scape', 1240, hu='triste')], pop=['relogio:08:00'], cam=[0, 1, 'w']),
    dict(txt="Family stories always had the same villain. Remember when you ruined Christmas? They were eight.", s='dinner', a=[P('parent', 520, hu='riso', br='aponta'), S('golden', 960, hu='riso'), S('scape', 1400, hu='triste', lag=True)], b=bal(0, 'REMEMBER WHEN YOU', 'RUINED CHRISTMAS?'), pop=['idade:8']),
    dict(txt="Over time, the house needs them to be the problem. Because if they're the problem, nobody has to look at the real one.", s='dinner', a=[P('parent', 520, hu='raiva'), S('golden', 960, hu='feliz'), S('scape', 1400, hu='triste')], cam=['w', 2, 0, 'v']),
    dict(txt="Family therapists see this all the time. A family under stress needs somewhere to put the blame, so nobody has to change. It lands on one kid.", s='therapy', a=[T(1300), S('scape', 700, hu='triste')], cam=['w', 1, 0, 'v']),
    dict(txt="Researchers Mark Feinberg and Mavis Hetherington followed siblings over time.", s='school', lousa='SIBLINGS', a=[S('golden', 600, hu='feliz'), S('scape', 1300, hu='triste')], pop=['fonte:Feinberg & Hetherington, J. Family Psychology, 2001']),
    dict(txt="The kid who got more harshness than their brother or sister had more problems, even when the total amount of strictness in the house was the same.", a=[S('golden', 600, hu='feliz'), S('scape', 1300, hu='raiva')], pop=['num:UNEQUAL|hurts more than strict@2.0'], cam=['w', 1, 0, 'v']),
    dict(txt="It's not just how you're treated. It's how you're treated compared to them.", a=[S('scape', 1300, hu='triste')], cam=['v', 0]),
    dict(txt="At thirty, the Scapegoat expects to be blamed in every room.", s='office', a=[A(640, hu='choque', olhao=True), BO(1300, hu='raiva', br='aponta-e')], pop=['idade:30']),
    dict(txt="When something goes wrong at work, they apologize first and check the facts later.", a=[A(640, hu='triste', br='mao'), BO(1300, hu='neutro')], b=bal(0, 'MY FAULT.', 'I THINK?')),
    dict(txt="They're drawn to jobs and relationships where they have to prove they're not the bad one. And they're exhausted from proving it.", s='apart', n=True, a=[A(760, hu='triste')], pop=['clip:PROVE IT'], cam=['w', 0]),
    dict(txt="And at family events, they can feel the old role snap back into place within ten minutes of walking in the door.", s='dinner', a=[P('parent', 520, hu='raiva', br='aponta'), S('golden', 960, hu='riso'), A(1400, hu='triste')], pop=['relogio:00:10'], cam=['w', 2, 0]),
    dict(txt="But here's the plot twist. Scapegoats are often the first in the family to see clearly.", s='living', a=[A(760, hu='feliz')], pop=['stamp:CLEAR']),
    dict(txt="Being outside the circle means you can see the whole circle.", a=[A(760, hu='neutro', ol=[0, -0.6])], cam=['w', 0]),
    dict(txt="That's why so many scapegoats are the first to go to therapy, or the first to step back. Not because they're the problem. Because they finally stopped believing they were.", s='therapy', a=[A(560, hu='feliz'), T(1300)], cam=[0, 1, 'w', 0]),
    dict(txt="Try this. Next time you start apologizing, stop and ask. Is this actually mine?", s='office', a=[A(640, hu='neutro', br='mao')], b=bal(0, 'IS THIS MINE?', pensa=True)),
    dict(txt="And if you were the Scapegoat, here's what nobody told you. You weren't the problem. You were the place the problem got put.", s='apart', n=True, a=[A(760, hu='triste', lag=True)], b=bal(0, "IT WASN'T YOU."), cam=['v', 0]),
    dict(txt="The Scapegoat was seen too much, always for the wrong reasons. The next kid was barely seen at all.", lin=L(on=2)),

    # ---------- 3: INVISIBLE ----------
    dict(sec=3, nome='The Invisible One', look='lost'),
    dict(txt="Oh. I forgot you were home.", s='hall', a=[P('parent', 1100, hu='choque'), S('lost', 600, hu='neutro')], aberta=True, b=bal(0, 'OH! I FORGOT', 'YOU WERE HOME.')),
    dict(txt="The Invisible One learned that the best way to help was to need nothing.", s='bedroom', a=[S('lost', 900, hu='neutro')], pop=['relogio:07:30']),
    dict(txt="Quiet in their room. Good grades nobody asked about. Problems they solved alone.", a=[S('lost', 900, hu='triste')], pop=['nota:B+'], cam=['w', 0, 'v']),
    dict(txt="They read a lot. Played alone. Made their own dinner at eleven years old.", s='kitchen', n=True, a=[S('lost', 900, hu='neutro', br='mao')], pop=['prato'], cam=['w', 0]),
    dict(txt="Their birthday got forgotten once, and they told themselves it was fine. It wasn't fine.", s='bedroom', a=[S('lost', 900, hu='triste', lag=True)], pop=['relogio:BDAY']),
    dict(txt="While everyone fought about the Scapegoat and celebrated the Golden Child, they just, disappeared.", s='dinner', a=[P('parent', 520, hu='raiva', br='aponta'), S('golden', 960, hu='riso'), S('lost', 1420, hu='neutro')], cam=['w', 2]),
    dict(txt="In the nineteen-seventies, psychologist Edward Tronick ran a famous experiment.", s='school', lousa='STILL FACE', a=[P('parent', 640, hu='neutro'), dict(r='Y', x=1200, hu='feliz')], pop=['fonte:Tronick et al., 1978']),
    dict(txt="A mother played with her baby, then suddenly went still. No reaction. Just a blank face.", a=[P('parent', 640, hu='neutro', ol=[0, 0]), dict(r='Y', x=1200, hu='choque', olhao=True)], cam=[0, 1, 'w']),
    dict(txt="Within two minutes, the babies tried everything. Smiling. Pointing. Then they gave up, and turned away.", a=[P('parent', 640, hu='neutro'), dict(r='Y', x=1200, hu='triste', lag=True)], pop=['relogio:02:00'], cam=['w', 1, 0, 1]),
    dict(txt="The Invisible One is what happens when the still face lasts for years.", s='bedroom', n=True, a=[S('lost', 900, hu='triste')], cam=['v', 0]),
    dict(txt="Kids don't need perfect parents. They need parents who notice. When nobody notices, a kid decides, my feelings don't matter here.", s='living', a=[S('lost', 960, hu='triste')], pop=['stamp:UNSEEN'], cam=['v', 0, 'w']),
    dict(txt="At thirty, they're the friend who always listens and never shares.", s='apart', n=False, a=[A(640, hu='neutro'), Z(1250, hu='riso', br='mao')], pop=['idade:30']),
    dict(txt="When someone asks, how are you, really? They freeze.", a=[A(640, hu='choque', olhao=True), Z(1250, hu='neutro')], b=bal(1, 'HOW ARE YOU,', 'REALLY?')),
    dict(txt="Their partners say they're hard to read. Their friends find out months later that they were struggling the whole time.", a=[A(640, hu='neutro'), Z(1250, hu='choque', olhao=True)], pop=['interroga'], cam=[1, 0, 'w']),
    dict(txt="They're amazing in a crisis and lost on a lazy Sunday, because nobody ever asked them what they wanted.", s='living', a=[A(900, hu='triste')], pop=['interroga']),
    dict(txt="Some of them only realize it in their thirties, in a therapist's office, when someone asks, what did you need back then? And they genuinely don't know.", s='therapy', a=[A(560, hu='triste'), T(1300, hu='feliz', br='mao')], b=bal(1, 'WHAT DID', 'YOU NEED?'), cam=[1, 0, 'w']),
    dict(txt="Try this. Once a day, finish this sentence out loud. I want.", a=[A(900, hu='neutro', br='mao')], b=bal(0, 'I WANT...')),
    dict(txt="And if you were the Invisible One, you needed to hear this. You were never too much. You were just never asked.", s='bedroom', n=True, a=[A(800, hu='triste')], b=bal(0, 'YOU WERE', 'NEVER TOO MUCH.')),
    dict(txt="It sounds tiny. For the Invisible One, it's a revolution.", a=[A(900, hu='riso', br='festa')], pop=['coracao']),
    dict(txt="Quick check. Some kids rotate. You might have been the Clown at eight and the Little Parent at fifteen. When a family changes, it hands out new jobs.", lin=L(titulo='WHICH WERE YOU?')),
    dict(txt="The Invisible One stepped back. The next kid stepped all the way in, into the parent's job.", lin=L(on=3)),

    # ---------- 4: LITTLE PARENT ----------
    dict(sec=4, nome='The Little Parent', look='fixer'),
    dict(txt="Don't worry, Mom. I'll handle it.", s='kitchen', a=[P('parent', 620, hu='triste', lag=True), S('fixer', 1200, hu='neutro', br='abraco')], b=bal(1, "DON'T WORRY, MOM.", "I'LL HANDLE IT.")),
    dict(txt="The Little Parent packed the lunches, calmed the fights, and listened to Mom's problems at ten years old.", s='kitchen', a=[S('fixer', 900, hu='neutro', br='mao')], pop=['clip:LUNCHES', 'relogio:06:15'], cam=['w', 0, 'v']),
    dict(txt="They didn't get a childhood. They got a job.", s='living', a=[S('fixer', 960, hu='triste')], pop=['stamp:HIRED']),
    dict(txt="They knew how much the rent was at twelve. They read the letters from the bank. They put their younger siblings to bed.", s='bedroom', n=True, a=[S('fixer', 760, hu='neutro', br='mao'), dict(r='Y', x=1200, hu='feliz')], pop=['relogio:21:00'], cam=['w', 0, 1]),
    dict(txt="And when Mom cried, they were the one sitting on the edge of her bed.", s='bedroom', n=True, a=[P('parent', 700, hu='triste', lag=True), S('fixer', 1150, hu='neutro', br='abraco')], cam=[1, 0, 'w']),
    dict(txt="Psychologists call this parentification. When a child becomes the emotional support for the adult, instead of the other way around.", s='therapy', a=[P('parent', 560, hu='triste', lag=True), S('fixer', 1250, hu='neutro', br='abraco')], cam=['w', 1, 0, 'v']),
    dict(txt="It looks like maturity. Teachers love these kids. But inside, the alarm never turns off.", s='school', lousa='MATURE', a=[S('fixer', 960, hu='feliz')], pop=['suor']),
    dict(txt="When a child takes care of a parent's feelings, their own needs go on hold. Indefinitely. And the body remembers that, even when the mind calls it love.", s='living', a=[S('fixer', 960, hu='triste')], pop=['stamp:ON HOLD'], cam=['w', 0, 'v']),
    dict(txt="At thirty, the Little Parent is everyone's therapist.", s='apart', a=[A(640, hu='neutro', br='mao'), Z(1250, hu='triste')], pop=['idade:30', 'phone:CAN U TALK?|1450|480']),
    dict(txt="They pick up every call. They solve every problem. They pick partners who need fixing.", a=[A(640, hu='neutro'), Z(1250, hu='triste', lag=True)], pop=['phone:HELP|1450|480'], cam=[0, 1, 'w']),
    dict(txt="And when nobody needs them, they feel useless, and they don't know why.", s='apart', n=True, a=[A(760, hu='triste')], pop=['interroga']),
    dict(txt="Many of them end up in caring jobs. Nurses, teachers, therapists. They're brilliant at it. And they burn out, because they never learned where their job ends.", s='school', lousa='HELPERS', a=[A(960, hu='neutro', br='mao')], cam=['w', 0, 'v']),
    dict(txt="Vacations make them anxious. Who's going to handle everything while they're gone? And asking for help feels like failing at their one job.", s='office', a=[A(640, hu='choque', olhao=True), BO(1300, hu='neutro')], pop=['phone:URGENT|1000|420'], cam=[0, 'w', 0]),
    dict(txt="Try this. The next time someone shares a problem, ask. Do you want help, or do you want me to listen?", s='living', a=[A(640, hu='feliz', br='mao'), Z(1250, hu='neutro')], b=bal(0, 'HELP, OR', 'JUST LISTEN?')),
    dict(txt="Half the time, they just want you to listen. And that's a lot less work.", a=[A(640, hu='riso'), Z(1250, hu='riso', br='festa')], pop=['coracao']),
    dict(txt="And if you were the Little Parent, here's the sentence you deserved at ten years old. It's not your job to fix this. I've got it.", s='kitchen', a=[P('parent', 640, hu='feliz', br='abraco'), S('fixer', 1200, hu='triste', lag=True)], b=bal(0, "IT'S NOT YOUR JOB.", "I'VE GOT IT."), cam=[0, 1, 'w']),
    dict(txt="When the house got too heavy, one kid made everybody laugh.", lin=L(on=4)),

    # ---------- 5: CLOWN ----------
    dict(sec=5, nome='The Clown', look='clown'),
    dict(txt="Hey, hey, look at me!", s='dinner', a=[P('parent', 520, hu='raiva'), S('clown', 960, hu='riso', br='festa'), P('silent', 1400, hu='raiva')], b=bal(1, 'HEY! LOOK AT ME!'), cam=[1, 'w']),
    dict(txt="The Clown noticed the tension before anyone else, and broke it with a joke.", a=[P('parent', 520, hu='riso'), S('clown', 960, hu='riso', br='festa'), P('silent', 1400, hu='riso')], pop=['coracao']),
    dict(txt="They knew the exact joke that could stop a fight. The face that made Dad laugh, even when he was furious.", s='living', a=[P('silent', 640, hu='riso'), S('clown', 1240, hu='riso', br='festa')], pop=['stamp:HA!'], cam=[1, 0, 'w']),
    dict(txt="Parents fighting? Silly voice. Dinner too quiet? Funny face.", s='kitchen', a=[S('clown', 960, hu='riso', br='festa')], pop=['stamp:HA HA'], cam=['w', 0, 'v']),
    dict(txt="It worked. And that's the problem. Humor became their only tool.", a=[S('clown', 960, hu='neutro')], cam=[0]),
    dict(txt="Teachers called them disruptive. At home, they were the most useful kid in the house.", s='school', lousa='DETENTION', a=[S('clown', 960, hu='riso', br='festa')]),
    dict(txt="Humor is a brilliant tool. But when it's your only tool, every hard feeling gets turned into a bit.", s='living', a=[S('clown', 960, hu='neutro')], cam=['v', 0]),
    dict(txt="Rod Martin's research on humor styles found something important.", s='school', lousa='HUMOR', a=[S('clown', 960, hu='riso')], pop=['fonte:Martin et al., J. Research in Personality, 2003']),
    dict(txt="Laughing with people is healthy. But self-defeating humor, making yourself the joke to keep others comfortable, goes with more depression and anxiety.", a=[S('clown', 960, hu='riso', br='festa')], pop=['num:SELF-DEFEATING|humor & depression@2.2'], cam=['w', 0, 'v', 0]),
    dict(txt="At thirty, the Clown is the life of every party, and the loneliest person driving home.", s='apart', n=True, a=[A(760, hu='riso', br='festa')], pop=['idade:30'], cam=['w', 0]),
    dict(txt="When a conversation gets serious, they make a joke. Every time.", s='living', a=[A(640, hu='riso'), Z(1250, hu='triste')], b=bal(1, 'CAN WE BE', 'SERIOUS?')),
    dict(txt="Their partners say the same thing. I never know what you really feel.", a=[A(640, hu='neutro'), Z(1250, hu='triste', br='mao')]),
    dict(txt="Silence in a conversation feels unbearable. And when they hurt someone, they apologize with a joke.", a=[A(640, hu='riso', br='festa'), Z(1250, hu='raiva')], b=bal(0, 'MY BAD! HA!'), cam=[0, 1, 'w']),
    dict(txt="And the people closest to them often feel like they're dating a stand-up routine, not a person.", s='apart', n=True, a=[A(640, hu='riso'), Z(1250, hu='triste')], cam=[1, 0, 'w']),
    dict(txt="Try this. Next time you feel a joke coming, wait three seconds. Say the true thing first. Then make the joke if you still want to.", a=[A(640, hu='neutro', br='mao'), Z(1250, hu='feliz')], pop=['relogio:00:03'], cam=[0, 1, 'w', 0]),
    dict(txt="And if you were the Clown, this one's for you. You're allowed to be sad in front of people. They'll still like you.", s='apart', n=True, a=[A(760, hu='triste')], b=bal(0, "YOU CAN BE SAD.", "THEY'LL STAY.")),
    dict(txt="So, Golden, Scapegoat, Invisible, Little Parent, Clown. Here's the twist.", lin=L(titulo='WHICH WERE YOU?')),
    dict(txt="These aren't personalities. They're jobs. Jobs inside a family system that needed someone to play each part.", lin=L(titulo='WHICH WERE YOU?')),
    dict(txt="Remember that family dinner you pictured at the start? Now you can probably name every role at the table. Including yours.", s='dinner', a=[P('parent', 380, hu='neutro'), S('golden', 760, hu='riso'), S('scape', 1140, hu='triste'), S('clown', 1520, hu='riso')], cam=['w', 1, 2, 3]),
    dict(txt="And here's what's wild. Most families never planned any of this. Nobody sat down and decided. The roles just formed, the way water finds the low spots.", s='living', a=[P('parent', 640, hu='neutro'), S('lost', 1240, hu='neutro')], cam=['w', 0, 1, 'v']),

    # ---------- 6 (virada): THE ONE WHO STEPS OUT ----------
    dict(sec=6, nome='The One Who Steps Out', look='sib'),
    dict(txt="And there's one last role. The one who quits the job.", s='hall', a=[A(1000, hu='neutro')], aberta=True, pop=['stamp:QUIT']),
    dict(txt="Sometimes it's the Scapegoat. Sometimes, surprisingly, it's the Golden Child.", a=[A(1000, hu='neutro')], cam=['w', 0]),
    dict(txt="They're the first one to say, out loud, this family has roles, and I'm done playing mine.", s='therapy', a=[A(560, hu='neutro', br='mao'), T(1300)], b=bal(0, "I'M DONE", "PLAYING MINE."), cam=[0, 1, 'w']),
    dict(txt="They start therapy. They start asking questions at family dinners. They stop laughing at the jokes that hurt.", s='dinner', a=[P('parent', 520, hu='choque'), A(1300, hu='neutro', br='mao')], b=bal(1, 'WHY DO WE', 'ALWAYS DO THIS?'), cam=['w', 1, 0]),
    dict(txt="And the family pushes back. Because when one person stops playing their role, everybody else has to change too.", a=[P('parent', 520, hu='raiva', br='aponta'), A(1300, hu='neutro')], pop=['stamp:PUSHBACK']),
    dict(txt="Families often call this person difficult. Or ungrateful. Or the black sheep.", s='dinner', a=[P('parent', 520, hu='raiva', br='aponta'), S('golden', 960, hu='raiva'), A(1420, hu='neutro')], pop=['stamp:DIFFICULT'], cam=['w', 0, 2]),
    dict(txt="Cornell sociologist Karl Pillemer found that more than one in four Americans is estranged from a close relative.", s='school', lousa='1 IN 4', a=[A(960, hu='neutro')], pop=['fonte:Pillemer, Fault Lines, 2020', 'num:27%|estranged from a relative@1.5']),
    dict(txt="And many of those breaks start the same way. One person refuses the role they were given.", a=[A(960, hu='neutro')], cam=['v', 0]),
    dict(txt="Stepping out doesn't have to mean cutting everyone off. Sometimes it just means changing your lines.", s='living', a=[A(640, hu='feliz'), P('parent', 1250, hu='choque')], b=bal(0, 'NO, MOM.', "THAT'S NOT FAIR."), cam=[0, 1, 'w']),
    dict(txt="Sometimes the Golden Child falls off the pedestal. Sometimes the Scapegoat gets defended for the first time. Everything shifts.", lin=L(on=1, titulo='WHICH WERE YOU?')),
    dict(txt="At thirty, the one who stepped out sometimes feels guilty, and sometimes feels free. Often on the same day.", s='apart', a=[A(760, hu='feliz')], pop=['idade:30', 'coracao']),
    dict(txt="But they're the one who makes sure the roles end with them.", s='bedroom', n=True, a=[A(700, hu='feliz', br='abraco'), dict(r='Y', x=1200, hu='feliz')], pop=['coracao']),
    dict(txt="Their kids don't get a crown. Or a blame tag. They just get to be kids.", s='living', a=[A(640, hu='feliz', br='abraco'), dict(r='Y', x=1100, hu='riso'), dict(r='Y', x=1400, hu='feliz')], pop=['coracao'], cam=['w', 1, 2, 0]),

    # ---------- FECHO ----------
    dict(txt="So, which role did you get? Tell me in the comments. And tell me if your brother or sister would say the same thing.", lin=L(titulo='WHICH WERE YOU?')),
    dict(txt="If you were the strict parent's kid too, watch this one next. Every type of strict parent, and what they do to you at thirty.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420']),
    dict(txt="You didn't choose your role. But you get to choose what you do with it.", s='living', a=[A(760, hu='feliz', br='festa')], pop=['coracao'], gap=0.4),
]
FIM = dict(dur=20, titulo='', looks=['golden', 'scape', 'lost', 'fixer', 'clown', 'sib'])
