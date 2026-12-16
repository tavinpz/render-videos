# Two Childhoods #13 — "Every Type of Sibling, Explained" (16/12/2026).
# Hospedeiros (busca do YouTube, esta semana, 16/12): Tuskel "Every Type of Sibling Explained" (80 mil em 3 dias);
# Typez "Every Type of Sibling Explained" (27 mil em 4 dias); Insomniac "Every Birth Order Personality Explained" (98 mil);
# nosso "Golden Child or Scapegoat? Which Were You?" e "Which Strict Parent Raised You?" (melhor do canal).
# Estudos: Rohrer, Egloff & Schmukle 2015 (PNAS, ~20 mil adultos: ordem de nascimento quase não muda personalidade, leve vantagem de QI do mais velho);
# Damian & Roberts 2015 (J. Research in Personality, 377 mil estudantes: efeitos minúsculos); Falbo & Polit 1986 (Psychological Bulletin, filho único);
# Suitor & Pillemer (Cornell, Within-Family Differences Study: a maioria das mães idosas aponta um filho adulto preferido);
# Jensen et al. 2025 (Psychological Bulletin, favoritismo); Feinberg & Hetherington 2001 (tratamento diferente); Hooper 2007 (parentificação).
META = dict(id='tc013', pasta='tc/v13', titulo='Every Type of Sibling, Explained')

def P(look='parent', x=700, br='baixo', hu='neutro', **k): return dict(r='P', look=look, x=x, br=br, hu=hu, **k)
def S(look, x=1180, br='baixo', hu='neutro', **k): return dict(r='S', look=look, x=x, br=br, hu=hu, **k)
def A(x=760, br='baixo', hu='neutro', **k): return dict(r='A', x=x, br=br, hu=hu, **k)
def O(x=700, br='baixo', hu='neutro', look='old', **k): return dict(r='O', look=look, x=x, br=br, hu=hu, **k)
def Z(x=1200, br='baixo', hu='neutro', **k): return dict(r='Z', x=x, br=br, hu=hu, **k)
def Y(x=1200, hu='feliz', **k): return dict(r='Y', x=x, hu=hu, **k)
def T(x=1300, br='baixo', hu='feliz', **k): return dict(r='T', x=x, br=br, hu=hu, **k)
def bal(i, *l, pensa=False): return dict(i=i, l=list(l), pensa=pensa)

TIPOS = [dict(nome='OLDEST', look='c1'), dict(nome='MIDDLE', look='c2'), dict(nome='YOUNGEST', look='baby'), dict(nome='ONLY CHILD', look='c3'),
         dict(nome='FAVORITE', look='golden'), dict(nome='RIVAL', look='c4'), dict(nome='???', look='c5')]
def L(on=None, titulo=None, cont=True): return dict(tipos=TIPOS, on=on, titulo=titulo, cont=cont)

BEATS = [
    # ---------- GANCHO ----------
    dict(txt="Three kids. Same house. Same parents. And somehow, three completely different childhoods.", s='dinner', a=[S('c1', 520, hu='neutro'), S('c2', 960, hu='triste'), S('baby', 1400, hu='riso')], pop=['interroga'], cam=['w', 0, 1, 2]),
    dict(txt="Ask them about growing up, and you'd think they lived in three different families.", s='living', a=[S('c1', 520, hu='raiva'), S('c2', 960, hu='neutro'), S('baby', 1400, hu='feliz')], b=bal(2, 'BEST CHILDHOOD', 'EVER!'), cam=[2, 0, 'w']),
    dict(txt="Your sibling is probably the longest relationship you'll ever have. Longer than your parents. Longer than your partner.", s='apart', a=[A(640, hu='neutro'), S('c4', 1250, hu='neutro')], pop=['relogio:70+ YEARS'], cam=['w', 0, 1]),
    dict(txt="So what made you the way you are with them? The order you were born in? Or something else?", s='school', lousa='WHY?', a=[A(960, hu='neutro')], pop=['interroga']),
    dict(txt="There's the Oldest. The Middle. The Youngest.", lin=L(on=0, titulo='WHICH ONE ARE YOU?', cont=False)),
    dict(txt="The Only Child. The Favorite. The Rival.", lin=L(on=3, titulo='WHICH ONE ARE YOU?')),
    dict(txt="And one last type that the science says matters more than all the others combined.", lin=L(on=6, titulo='WHICH ONE ARE YOU?')),
    dict(txt="Stick around for that one, because it flips everything you think you know about birth order.", lin=L(titulo='WHICH ONE ARE YOU?')),
    dict(txt="Quick test before we start. When your family argues, who fixes it? Who gets blamed? And who somehow gets away with everything?", s='dinner', a=[P('parent', 480, hu='raiva', br='aponta'), S('c1', 900, hu='neutro', br='mao'), S('c2', 1300, hu='triste'), S('baby', 1640, hu='riso')], cam=['w', 1, 2, 3]),
    dict(txt="Keep your answer in mind. It'll make sense by the end.", s='living', a=[A(960, hu='neutro')], pop=['interroga']),

    # ---------- 1: OLDEST ----------
    dict(sec=1, nome='The Oldest', look='c1'),
    dict(txt="You're the oldest. You should know better.", s='kitchen', a=[P('parent', 640, br='aponta', hu='raiva'), S('c1', 1150, hu='triste')], b=bal(0, 'YOU SHOULD', 'KNOW BETTER.')),
    dict(txt="The Oldest was the practice kid. The first one their parents ever raised, with no manual and a lot of nerves.", s='living', a=[P('parent', 620, hu='choque', olhao=True), S('c1', 1100, hu='neutro')], pop=['clip:FIRST TRY'], cam=['w', 0, 1]),
    dict(txt="Stricter rules. Earlier curfews. Higher expectations. And then a little brother or sister showed up, and suddenly they were a babysitter too.", s='bedroom', a=[S('c1', 700, hu='neutro', br='mao'), Y(1150, hu='riso'), Y(1400, hu='feliz')], pop=['relogio:9 PM'], cam=['w', 0, 1, 2]),
    dict(txt="At eleven years old, they were packing lunches, checking homework, and getting in trouble when the younger ones broke something.", s='kitchen', a=[S('c1', 640, hu='triste', br='mao'), Y(1100, hu='riso')], pop=['idade:11', 'stamp:YOUR FAULT@2.4'], cam=[0, 1, 'w']),
    dict(txt="Psychologists have a name for a kid who takes on adult jobs too early. Parentification.", s='school', lousa='PARENTIFIED', a=[S('c1', 960, hu='neutro')], pop=['fonte:Hooper, parentification research, 2007']),
    dict(txt="What the parent says: you're so mature for your age. What the kid hears: I don't get to be a kid.", s='living', a=[P('parent', 620, hu='feliz', br='mao'), S('c1', 1150, hu='triste')], b=bal(0, "YOU'RE SO MATURE!"), cam=[0, 1, 'w']),
    dict(txt="At thirty, the Oldest is the one everyone calls in a crisis. The organizer. The responsible one.", s='office', a=[A(760, hu='neutro', br='mao')], pop=['idade:30', 'phone:MOM, SIS, BRO|1150|420'], cam=['w', 0]),
    dict(txt="They're great in an emergency, and terrible at asking for help.", s='apart', n=True, a=[A(760, hu='triste')], pop=['suor']),
    dict(txt="And there's one small finding in their favor. In a study of about twenty thousand adults, oldest kids scored slightly higher on intelligence tests. Slightly. About one and a half points.", s='school', lousa='+1.5 IQ', a=[A(960, hu='feliz')], pop=['fonte:Rohrer, Egloff & Schmukle, PNAS, 2015'], cam=['w', 0, 'v']),
    dict(txt="Try this, if you're the oldest. Next time there's a family problem, wait one full day before you fix it. See who steps up.", s='apart', a=[A(760, hu='neutro', br='mao')], pop=['relogio:24 H']),
    dict(txt="The Oldest got the expectations. The next one got something stranger. Almost nothing at all.", lin=L(on=1)),

    # ---------- 2: MIDDLE ----------
    dict(sec=2, nome='The Middle One', look='c2'),
    dict(txt="Oh, you're here? I didn't even notice you came in.", s='kitchen', a=[P('parent', 640, hu='choque'), S('c2', 1150, hu='triste')], b=bal(0, "OH, YOU'RE HERE?")),
    dict(txt="The Middle One never got the first-time excitement, and never got the baby treatment either.", s='living', a=[S('c1', 520, hu='feliz'), S('c2', 960, hu='neutro'), S('baby', 1400, hu='riso')], cam=['w', 1]),
    dict(txt="Hand-me-down clothes. Hand-me-down toys. Fewer photos in the family album.", s='bedroom', a=[S('c2', 900, hu='neutro')], pop=['stamp:USED', 'nota:3 PHOTOS@2.0'], cam=['w', 0, 'v']),
    dict(txt="So they learned two skills early. How to keep the peace, and how to need nothing.", s='dinner', a=[S('c1', 520, hu='raiva'), S('c2', 960, hu='neutro', br='mao'), S('baby', 1400, hu='raiva')], b=bal(1, "GUYS, IT'S FINE."), cam=[1, 0, 2]),
    dict(txt="When the oldest and the youngest fought, the Middle One was the referee. When nobody asked how they were doing, they said fine anyway.", a=[S('c1', 520, hu='raiva', br='aponta'), S('c2', 960, hu='triste'), S('baby', 1400, hu='raiva', br='aponta')], pop=['stamp:REFEREE'], cam=['w', 1, 0, 2]),
    dict(txt="What the parent says: you were always the easy one. What the kid hears: I didn't have to worry about you, so I didn't.", s='kitchen', a=[P('parent', 640, hu='feliz', br='mao'), S('c2', 1150, hu='triste')], b=bal(0, 'YOU WERE THE', 'EASY ONE!'), cam=[0, 1]),
    dict(txt="At thirty, the Middle One is often the best friend everyone has. Great listener. Great negotiator.", s='office', a=[A(640, hu='feliz', br='mao'), Z(1250, hu='feliz')], pop=['idade:30'], cam=[0, 1, 'w']),
    dict(txt="And quietly hurt when the family forgets their birthday. Again.", s='apart', n=True, a=[A(760, hu='triste')], pop=['phone:0 MESSAGES|1150|430', 'relogio:11:58 PM'], cam=['w', 0]),
    dict(txt="Here's the thing about middle child syndrome, though. When researchers tested it on huge samples, the effect was so small it barely showed up.", s='school', lousa='MYTH?', a=[A(960, hu='choque', olhao=True)], pop=['fonte:Damian & Roberts, J. Research in Personality, 2015']),
    dict(txt="Which means if you felt invisible, it probably wasn't your birth order. It was how attention got handed out in your house.", a=[A(960, hu='neutro')], cam=['v', 0]),
    dict(txt="Try this, if you're the middle one. Ask for one thing this week. Out loud. Without saying it's no big deal.", s='apart', a=[A(760, hu='feliz', br='mao')], b=bal(0, 'I NEED THIS.')),
    dict(txt="The Middle One got overlooked. The next one never got overlooked once in their entire life.", lin=L(on=2)),

    # ---------- 3: YOUNGEST ----------
    dict(sec=3, nome='The Youngest', look='baby'),
    dict(txt="Leave the baby alone!", s='living', a=[P('parent', 640, br='aponta', hu='raiva'), S('baby', 1150, hu='riso')], b=bal(0, 'LEAVE THE', 'BABY ALONE!')),
    dict(txt="By the time the Youngest came along, the parents were tired, relaxed, and out of rules.", s='kitchen', a=[P('parent', 620, hu='riso'), S('baby', 1100, hu='riso', br='festa')], pop=['stamp:NO CURFEW'], cam=['w', 0, 1]),
    dict(txt="The oldest had to be home by nine. The youngest got the car keys at sixteen and a shrug.", s='hall', a=[S('c1', 620, hu='raiva'), S('baby', 1100, hu='riso', br='festa')], aberta=True, pop=['relogio:9 PM', 'idade:16@2.5'], cam=[0, 1, 'w']),
    dict(txt="Their older siblings call it unfair. They're not wrong.", s='dinner', a=[S('c1', 520, hu='raiva', br='aponta'), S('c2', 960, hu='raiva'), S('baby', 1400, hu='riso')], b=bal(0, 'WE NEVER GOT', 'THAT!'), cam=['w', 0, 2]),
    dict(txt="But being the baby has a cost nobody sees. In the family's eyes, you never quite grow up.", a=[P('parent', 640, hu='feliz', br='abraco'), S('baby', 1150, hu='neutro')], cam=[1, 'v']),
    dict(txt="They get a promotion at work. At dinner, someone still cuts their food. Or asks if they've got enough money for gas.", s='dinner', a=[P('parent', 520, hu='feliz', br='mao'), A(1300, hu='neutro')], b=bal(0, 'DO YOU NEED', 'GAS MONEY?'), pop=['idade:32'], cam=[0, 1, 'w']),
    dict(txt="What the parent says: you'll always be my baby. What the kid hears: nobody here will ever take me seriously.", s='living', a=[P('parent', 620, hu='feliz', br='abraco'), A(1150, hu='triste')], b=bal(0, "YOU'LL ALWAYS BE", 'MY BABY!'), cam=[0, 1]),
    dict(txt="So a lot of youngest kids become the charmer. The funny one. The risk-taker. Because being cute worked, and being serious never got heard.", s='apart', a=[A(640, hu='riso', br='festa'), Z(1250, hu='riso')], pop=['stamp:FUNNY'], cam=['w', 0, 1]),
    dict(txt="One famous theory said youngest kids are born rebels. Later studies mostly couldn't find it.", s='school', lousa='REBEL?', a=[A(960, hu='neutro')], pop=['fonte:Rohrer et al., PNAS, 2015']),
    dict(txt="What they could find was simpler. The baby of the family is often the last one anyone asks for advice.", a=[A(960, hu='triste')], cam=['v', 0]),
    dict(txt="Try this, if you're the youngest. Next family decision, give your opinion first. Before anyone has a chance to decide for you.", s='dinner', a=[A(760, hu='neutro', br='mao'), P('parent', 1300, hu='choque')], b=bal(0, 'HERE\'S WHAT', 'I THINK.')),
    dict(txt="The Youngest had to compete for respect. The next one never had anyone to compete with.", lin=L(on=3)),

    # ---------- 4: ONLY CHILD ----------
    dict(sec=4, nome='The Only Child', look='c3'),
    dict(txt="Must be nice, having your parents all to yourself.", s='living', a=[S('c4', 640, hu='raiva'), S('c3', 1150, hu='neutro')], b=bal(0, 'MUST BE', 'NICE!')),
    dict(txt="The Only Child got all the attention. All the photos. All the money for lessons.", s='kitchen', a=[P('parent', 520, hu='feliz'), S('c3', 960, hu='feliz'), P('dad', 1400, hu='feliz')], pop=['trofeu', 'nota:A+@1.6'], cam=['w', 1, 0, 2]),
    dict(txt="And all the worry. Every grade, every friend, every scraped knee, watched by two adults with nothing else to watch.", s='dinner', a=[P('parent', 520, hu='choque', olhao=True), S('c3', 960, hu='triste'), P('dad', 1400, hu='choque')], pop=['suor'], cam=[1, 0, 2, 'w']),
    dict(txt="People assume they're spoiled, bossy, and bad at sharing. The stereotype is more than a hundred years old.", s='school', lousa='SPOILED?', a=[S('c3', 960, hu='raiva')], pop=['stamp:SPOILED']),
    dict(txt="But when researchers pulled together over a hundred studies, only children turned out just like everyone else. And a little ahead in school.", a=[S('c3', 960, hu='feliz')], pop=['fonte:Falbo & Polit, Psychological Bulletin, 1986', 'num:115|studies@1.8'], cam=['w', 0, 'v']),
    dict(txt="What the parent says: you're our whole world. What the kid hears: so please don't ever let us down.", s='living', a=[P('parent', 620, hu='feliz', br='abraco'), S('c3', 1150, hu='neutro')], b=bal(0, "YOU'RE OUR", "WHOLE WORLD!"), cam=[0, 1]),
    dict(txt="At thirty, the Only Child is often independent, comfortable alone, and great with adults.", s='apart', a=[A(760, hu='feliz')], pop=['idade:30']),
    dict(txt="And there's one weight they carry by themselves. When the parents get older, there's nobody to split it with.", s='kitchen', a=[O(560, hu='triste'), O(860, hu='neutro', look='old'), A(1320, hu='triste')], pop=['phone:DOCTOR 2 PM|1450|420'], cam=['w', 2, 0]),
    dict(txt="No one to call and say, can you believe what Mom just said? No one who remembers the same kitchen.", s='apart', n=True, a=[A(760, hu='triste')], pop=['phone:...|1150|430']),
    dict(txt="Try this, if you're an only child. Pick one friend and tell them they're family to you. Say it out loud. It matters more than you think.", a=[A(640, hu='feliz', br='mao'), Z(1250, hu='feliz')], pop=['coracao']),
    dict(txt="Only children never compete for love. In the next type, the competition was over before it started.", lin=L(on=4)),

    # ---------- 5: FAVORITE ----------
    dict(sec=5, nome='The Favorite', look='golden'),
    dict(txt="Why can't you be more like your sister?", s='dinner', a=[P('parent', 520, br='aponta', hu='raiva'), S('golden', 960, hu='riso'), S('c2', 1400, hu='triste')], b=bal(0, "WHY CAN'T YOU BE", 'MORE LIKE HER?'), cam=[0, 1, 2]),
    dict(txt="Parents swear they love all their kids the same. Most of them believe it.", s='living', a=[P('parent', 640, hu='feliz', br='mao')], b=bal(0, 'I LOVE YOU', 'ALL THE SAME!')),
    dict(txt="But when Cornell researchers asked older mothers which adult child they felt closest to, most of them could name one. Without much hesitation.", s='school', lousa='WHO?', a=[O(960, hu='neutro')], pop=['fonte:Suitor & Pillemer, Cornell, Within-Family Differences Study'], cam=['w', 0, 'v']),
    dict(txt="The Favorite gets the softer voice. The second chance. The proud story told at every dinner party.", s='dinner', a=[P('parent', 520, hu='riso', br='abraco'), S('golden', 960, hu='riso')], pop=['trofeu'], cam=[0, 1, 'w']),
    dict(txt="And here's what the other kids notice. It's never one big thing. It's a thousand tiny ones.", a=[S('c2', 960, hu='triste')], pop=['stamp:UNFAIR'], cam=['v', 0]),
    dict(txt="Who gets picked up when it rains. Whose mistakes become funny stories. Whose call gets answered on the first ring.", s='kitchen', a=[P('parent', 640, hu='riso'), S('golden', 1150, hu='riso')], pop=['phone:RING!|1450|420'], cam=['w', 1, 0]),
    dict(txt="A big review of the research found that kids who felt less favored had worse relationships with their siblings, and their parents, well into adulthood.", s='school', lousa='FAVORITISM', a=[A(960, hu='neutro')], pop=['fonte:Jensen et al., Psychological Bulletin, 2025']),
    dict(txt="And being the Favorite isn't free either. Your siblings resent you for something you never asked for. And you're terrified of falling off the pedestal.", s='apart', n=True, a=[S('golden', 760, hu='triste')], pop=['suor'], cam=['w', 0]),
    dict(txt="What the parent says: I don't have favorites. What every kid at the table hears: yes, you do.", s='dinner', a=[P('parent', 520, hu='feliz'), S('golden', 960, hu='neutro'), S('c2', 1400, hu='raiva')], b=bal(0, "I DON'T HAVE", "FAVORITES!"), cam=[0, 2, 'w']),
    dict(txt="Try this, if you're the parent. Once a month, spend one hour alone with each kid. Doing their thing, not yours.", s='living', a=[P('parent', 640, hu='feliz', br='abraco'), S('c2', 1150, hu='riso')], pop=['relogio:1 HOUR', 'coracao']),
    dict(txt="When there's a favorite, someone always keeps score. And the next type never stopped keeping score.", lin=L(on=5)),

    # ---------- 6: RIVAL ----------
    dict(sec=6, nome='The Rival', look='c4'),
    dict(txt="I'm faster. No, I'm faster. Mom, who's faster?", s='hall', a=[S('c4', 640, hu='raiva', br='aponta'), S('c1', 1150, hu='raiva', br='aponta')], b=bal(0, "I'M FASTER!"), aberta=True),
    dict(txt="The Rival turned everything into a contest. Grades. Sports. Who got the front seat. Who got the bigger slice.", s='dinner', a=[S('c4', 640, hu='raiva'), S('c1', 1150, hu='raiva')], pop=['trofeu', 'prato:vazio@2.0'], cam=['w', 0, 1]),
    dict(txt="And deep down, it was never about the slice of cake. It was about who mattered more.", a=[S('c4', 640, hu='triste'), S('c1', 1150, hu='triste')], cam=['v', 0]),
    dict(txt="Rivalry usually gets worse when parents compare. Your brother never needed help with math. Your sister was already reading at four.", s='kitchen', a=[P('parent', 520, hu='neutro', br='aponta'), S('c4', 960, hu='raiva'), S('c1', 1400, hu='neutro')], b=bal(0, 'YOUR SISTER WAS', 'READING AT FOUR.'), cam=[0, 1, 2]),
    dict(txt="Researchers found that when parents treat siblings differently, the kids fight more, and it shows up in how they feel about themselves too.", s='school', lousa='DIFFERENT?', a=[A(960, hu='neutro')], pop=['fonte:Feinberg & Hetherington, J. Family Psychology, 2001']),
    dict(txt="At thirty, the rivalry just changes outfits. Salaries. Houses. Whose kids are doing better. Who visits Mom more.", s='dinner', a=[A(640, hu='raiva'), S('c1', 1250, hu='raiva')], pop=['idade:30', 'stamp:WHO WON?@2.6'], cam=['w', 0, 1]),
    dict(txt="Some siblings spend their whole adult lives competing in a race that ended when they were twelve.", s='apart', n=True, a=[A(760, hu='triste')], pop=['relogio:20 YEARS']),
    dict(txt="What the parent says: a little competition is healthy. What the kids hear: only one of us can win.", s='living', a=[P('parent', 620, hu='feliz', br='mao'), S('c4', 1150, hu='raiva')], b=bal(0, 'COMPETITION IS', 'HEALTHY!'), cam=[0, 1]),
    dict(txt="Try this, if you're the rival. Text your sibling one real compliment this week. No joke attached. No but. Just the compliment.", s='apart', a=[A(760, hu='neutro', br='mao')], pop=['phone:PROUD OF YOU|1150|430']),
    dict(txt="So. Oldest, Middle, Youngest, Only, Favorite, Rival. Now here's the twist.", lin=L(titulo='WHICH ONE ARE YOU?')),

    # ---------- 7 (virada): THE TRUTH ----------
    dict(sec=7, nome='The Twist', look='c5'),
    dict(txt="Birth order is one of the most popular ideas in pop psychology. Oldest is bossy. Middle is invisible. Youngest is spoiled.", s='school', lousa='BIRTH ORDER', a=[A(960, hu='neutro')], cam=['w', 0]),
    dict(txt="So researchers tested it. Properly. Tens of thousands of people, comparing brothers and sisters inside the same families.", a=[A(960, hu='neutro')], pop=['num:20,000+|adults@1.4'], cam=['v', 0]),
    dict(txt="And for personality, birth order barely made a difference. Outgoing, anxious, responsible, rebellious. Almost no link to whether you were born first or last.", s='school', lousa='~0', a=[A(960, hu='choque', olhao=True)], pop=['fonte:Rohrer, Egloff & Schmukle, PNAS, 2015', 'stamp:MYTH@3.0'], cam=['w', 0, 'v']),
    dict(txt="So why does it feel so true? Because what shaped you wasn't the order. It was the treatment.", s='dinner', a=[P('parent', 520, hu='neutro'), S('c1', 900, hu='neutro'), S('c2', 1280, hu='triste'), S('baby', 1640, hu='riso')], cam=['w', 1, 2, 3]),
    dict(txt="Who got the patience. Who got the blame. Who got asked how their day was, and who got asked to help with the dishes.", a=[P('parent', 520, hu='feliz', br='mao'), S('golden', 960, hu='riso'), S('c2', 1400, hu='triste', br='mao')], pop=['prato:vazio'], cam=[1, 2, 0]),
    dict(txt="Remember the test from the start? Who fixes it, who gets blamed, who gets away with it? That's not birth order. That's how love got divided at your table.", s='dinner', a=[S('c1', 520, hu='neutro', br='mao'), S('c2', 960, hu='triste'), S('baby', 1400, hu='riso')], cam=['w', 0, 1, 2]),
    dict(txt="Which means the last type isn't a birth order at all. It's a choice. The sibling who decides to stop playing the old game.", s='hall', a=[A(1000, hu='feliz')], aberta=True, pop=['stamp:GAME OVER']),
    dict(txt="They're the one who calls and says, I know Mom treated us differently. That wasn't your fault. And it wasn't mine.", s='apart', a=[A(640, hu='neutro', br='mao'), S('c4', 1250, hu='choque')], b=bal(0, "IT WASN'T", 'YOUR FAULT.'), cam=[0, 1, 'w']),
    dict(txt="Brothers and sisters who talk about what happened, out loud, as adults, often end up closer than they ever were as kids.", s='kitchen', a=[A(640, hu='feliz'), S('c1', 1150, hu='feliz', br='abraco')], pop=['coracao'], cam=['w', 0, 1]),
    dict(txt="Because the race was never between the two of you. You were both just kids, trying to get noticed by the same two people.", s='living', n=True, a=[S('c4', 700, hu='triste'), S('c1', 1150, hu='triste')], cam=['v', 0, 1]),
    dict(txt="And at seventy, when the parents are gone, your sibling will be the only person alive who remembers your childhood the way you do.", s='living', a=[O(640, hu='feliz', look='old'), O(1150, hu='feliz', look='old')], pop=['idade:70', 'coracao'], cam=['w', 0, 1]),

    # ---------- FECHO ----------
    dict(txt="So, which one are you? And which one is your brother or sister? Tell me in the comments. I want to see if they agree.", lin=L(titulo='WHICH ONE ARE YOU?')),
    dict(txt="If you were the golden child or the scapegoat, watch this one next. Every family role, and what it does to you at thirty.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420']),
    dict(txt="You didn't pick your place in the family. But you can pick up the phone.", s='apart', a=[A(760, hu='feliz', br='mao')], pop=['phone:CALLING SIS...|1150|430', 'coracao'], gap=0.4),
]
FIM = dict(dur=20, titulo='', looks=['c1', 'c2', 'baby', 'c3', 'golden', 'c4'])
