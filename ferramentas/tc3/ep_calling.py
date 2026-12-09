# Two Childhoods #12 — "Every Type of Grown Kid Who Stops Calling" (seg 21/12/2026).
# Hospedeiros: Psychology with Dr. Ana "An estranged mom wrote a book that debunked her own point" (335 mil em 1 dia);
# Behavior In Ink "5 Truths About People Who Rarely Call Anyone" (547 mil, 25x); Raised Two Ways "13 Years Later, Only One Dad Gets Visits" (104 mil);
# nosso "Why Grown Kids Stop Calling" (CTR 3,4%, o melhor do canal).
# Estudos: Gilligan, Suitor & Pillemer 2015 (J. Marriage and Family); Carr et al. 2015 (J. Family Communication); Scharp 2017+ (estranhamento como processo);
# Pew Research Center 2013 (Sandwich Generation); Pillemer 2020 (Fault Lines).
META = dict(id='tc012', pasta='tc/v12', titulo='Every Type of Grown Kid Who Stops Calling')

def O(x=700, br='baixo', hu='neutro', look='old', **k): return dict(r='O', look=look, x=x, br=br, hu=hu, **k)
def A(x=1200, br='baixo', hu='neutro', **k): return dict(r='A', x=x, br=br, hu=hu, **k)
def K(x=1180, br='baixo', hu='neutro', **k): return dict(r='K', x=x, br=br, hu=hu, **k)
def P(look='parent', x=700, br='baixo', hu='neutro', **k): return dict(r='P', look=look, x=x, br=br, hu=hu, **k)
def Z(x=1500, br='baixo', hu='neutro', **k): return dict(r='Z', x=x, br=br, hu=hu, **k)
def BO(x=1300, br='baixo', hu='neutro', **k): return dict(r='B', look='boss', x=x, br=br, hu=hu, **k)
def T(x=1300, br='baixo', hu='feliz', **k): return dict(r='T', x=x, br=br, hu=hu, **k)
def bal(i, *l, pensa=False): return dict(i=i, l=list(l), pensa=pensa)

TIPOS = [dict(nome='TIRED', look='adult'), dict(nome='JUDGED', look='c1'), dict(nome='DIFFERENT', look='c2'), dict(nome='SWAMPED', look='c3'),
         dict(nome='HURT', look='c4'), dict(nome='FADING', look='c6'), dict(nome='???', look='c5')]
def L(on=None, titulo=None, cont=True): return dict(tipos=TIPOS, on=on, titulo=titulo, cont=cont)

BEATS = [
    # ---------- GANCHO ----------
    dict(txt="When grown kids stop calling their parents, it almost never happens in one big fight.", s='kitchen', a=[O(760, hu='triste', ol=[0.6, 0.6])], pop=['phone:NO NEW CALLS|1150|430', 'relogio:SUNDAY'], cam=[0, 'w']),
    dict(txt="It happens slowly. A shorter call. A missed Sunday. A text instead of a voice.", s='apart', a=[A(760, hu='neutro', ol=[0.7, 0.5])], pop=['phone:MOM CALLING|1150|430'], cam=['w', 0, 'v']),
    dict(txt="And on the other end, a parent wondering, what did I do?", s='kitchen', n=True, a=[O(760, hu='triste', lag=True)], b=bal(0, 'WHAT DID I DO?', pensa=True)),
    dict(txt="And it's more common than most families admit. Cornell's Karl Pillemer found that more than one in four Americans is cut off from a close relative right now.", s='school', lousa='1 IN 4', a=[O(600, hu='triste'), A(1300, hu='neutro')], pop=['fonte:Pillemer, Fault Lines, 2020', 'num:27%|cut off from a relative@1.8'], cam=['w', 0, 1, 'v']),
    dict(txt="The answer depends on which type of grown kid went quiet.", lin=L(titulo='WHICH ONE ARE YOU?', cont=False)),
    dict(txt="The tired one. The judged one. The one who moved far away.", lin=L(on=0, titulo='WHICH ONE ARE YOU?')),
    dict(txt="The one who's drowning. The one who's still hurt.", lin=L(on=4, titulo='WHICH ONE ARE YOU?')),
    dict(txt="And the last type, the one most parents completely misread.", lin=L(on=6, titulo='WHICH ONE ARE YOU?')),
    dict(txt="Whether you're the kid or the parent, one of these is about you.", lin=L(titulo='WHICH ONE ARE YOU?')),
    dict(txt="And for each one, I'll show you what the parent usually says, what the kid actually hears, and the one thing that brings them back.", s='kitchen', a=[O(640, hu='neutro'), A(1250, hu='neutro')], pop=['phone:...|960|400'], cam=['w', 0, 1]),

    # ---------- 1: TIRED ----------
    dict(sec=1, nome='The Tired One', look='adult'),
    dict(txt="If I don't call, nobody calls.", s='apart', n=True, a=[A(760, hu='triste')], b=bal(0, "IF I DON'T CALL,", "NOBODY CALLS."), pop=['phone:CALLING MOM...|1150|430']),
    dict(txt="The Tired One was always the one who reached out. Birthdays. Holidays. Just checking in.", s='office', a=[A(640, hu='feliz', br='mao')], pop=['phone:HAPPY BDAY!|1100|430'], cam=['w', 0, 'v']),
    dict(txt="Every call followed the same script. How are you? Fine. Then forty minutes about everyone else.", s='kitchen', a=[O(640, hu='riso', br='mao'), A(1250, hu='neutro')], pop=['relogio:00:40'], cam=[0, 1, 'w']),
    dict(txt="And if they missed one Sunday, they heard about it for a month.", s='living', a=[O(640, hu='raiva', br='aponta'), A(1250, hu='triste')], b=bal(0, 'OH, NOW', 'YOU CALL?')),
    dict(txt="On their thirtieth birthday, Mom called. Ten minutes in, she was still talking about a cousin's new house. Happy birthday came at the very end. Almost as a goodbye.", s='apart', a=[A(760, hu='neutro', ol=[0.7, 0.4])], pop=['phone:MOM 0:10:42|1150|430', 'idade:30'], cam=['w', 0, 'v', 0]),
    dict(txt="And the calls were always about the parent. Their week. Their back pain. Their neighbor.", s='apart', a=[A(640, hu='neutro')], pop=['phone:52 MIN|1100|430'], cam=[0, 'w', 0]),
    dict(txt="When was the last time they asked about you, and listened to the answer?", a=[A(640, hu='triste', ol=[0.7, 0.4])], pop=['interroga']),
    dict(txt="What the parent says: you know you can always call me. What the kid hears: but I won't call you.", s='kitchen', a=[O(640, hu='feliz', br='mao'), A(1250, hu='triste')], b=bal(0, 'YOU CAN ALWAYS', 'CALL ME!'), cam=[0, 1, 'w']),
    dict(txt="So one day, as an experiment, the Tired One just doesn't call first.", s='living', a=[A(760, hu='neutro')], pop=['relogio:DAY 1']),
    dict(txt="And the phone stays quiet. Day ten. Day thirty.", a=[A(760, hu='triste')], pop=['relogio:DAY 30', 'phone:NO CALLS|1150|430'], cam=['w', 0]),
    dict(txt="That silence tells them something they didn't want to know.", s='apart', n=True, a=[A(760, hu='triste', lag=True)], cam=['v', 0]),
    dict(txt="Relationships run on reciprocity. When one person always reaches, the other person's silence starts to sound like an answer.", s='living', a=[A(700, hu='neutro'), O(1300, hu='neutro')], pop=['stamp:1 WAY'], cam=['w', 0, 1]),
    dict(txt="If you're the tired kid, it's okay to say it, gently. I'd love it if you called me sometimes.", s='apart', a=[A(760, hu='feliz', br='mao')], b=bal(0, 'CALL ME', 'SOMETIMES?')),
    dict(txt="If you're the parent, here's the fix. Call first. And ask a second question, not just a first one.", s='kitchen', a=[O(760, hu='feliz', br='mao')], b=bal(0, 'AND HOW DID THAT', 'MAKE YOU FEEL?'), pop=['phone:CALLING...|1150|430']),
    dict(txt="The tired one stopped calling because nobody called back. The next one stopped because every call felt like a review.", lin=L(on=1)),

    # ---------- 2: JUDGED ----------
    dict(sec=2, nome='The Judged One', look='adult'),
    dict(txt="You look tired. Still single? When are you getting a real job?", s='dinner', a=[O(560, br='aponta', hu='raiva'), A(1320, hu='triste')], b=bal(0, 'STILL SINGLE?'), cam=[0, 1, 'w']),
    dict(txt="For the Judged One, every visit is a performance review they didn't sign up for.", a=[O(560, hu='neutro'), A(1320, hu='triste', br='mao')], pop=['clip:REVIEW']),
    dict(txt="Their weight. Their partner. Their apartment. How they raise their kids.", s='apart', a=[O(640, br='aponta', hu='raiva'), A(1240, hu='raiva')], pop=['stamp:WRONG', 'stamp:WRONG@1.5', 'stamp:WRONG@3.0'], cam=['w', 0, 1, 'v']),
    dict(txt="Even compliments came with a hook. You look great. Did you lose weight? Finally.", s='kitchen', a=[O(640, hu='feliz', br='mao'), A(1240, hu='neutro')], b=bal(0, 'FINALLY!'), cam=[0, 1]),
    dict(txt="Thanksgiving. They bring their new partner home for the first time. Before the turkey is even cut, someone asks, so, what do your parents do? And the whole table goes quiet.", s='dinner', a=[O(520, hu='neutro', br='mao'), A(960, hu='choque', olhao=True), Z(1400, hu='triste')], b=bal(0, 'SO... WHAT DO YOUR', 'PARENTS DO?'), cam=['w', 0, 1, 2]),
    dict(txt="So they rehearse before every visit. What will they say about my job? My hair? My kids?", s='apart', n=True, a=[A(760, hu='choque', olhao=True)], pop=['interroga', 'suor']),
    dict(txt="The parent thinks they're helping. The kid hears, you're still not good enough.", s='kitchen', a=[O(640, hu='feliz', br='mao'), A(1240, hu='triste')], b=bal(0, "I'M JUST HELPING!"), cam=[0, 1]),
    dict(txt="What the parent says: I'm just being honest. What the kid hears: you're still the problem.", s='dinner', a=[O(560, hu='neutro', br='aponta'), A(1320, hu='triste')], b=bal(0, "I'M JUST BEING", "HONEST!"), cam=[0, 1]),
    dict(txt="For a parent, advice feels like love. For a grown kid, advice nobody asked for sounds like, I still don't trust you to run your own life.", s='living', a=[O(640, hu='feliz', br='aponta'), A(1240, hu='raiva')], cam=['w', 1, 0, 'v']),
    dict(txt="Researchers who interviewed estranged adult children found the reasons were rarely one big event.", s='school', lousa='WHY?', a=[A(960, hu='neutro')], pop=['fonte:Carr et al., J. Family Communication, 2015']),
    dict(txt="It was years of feeling criticized, controlled, or simply not accepted for who they became.", a=[A(960, hu='triste')], pop=['num:YEARS|not one fight@1.2'], cam=['w', 0, 'v']),
    dict(txt="So the Judged One protects themselves the only way they can. Shorter calls. Fewer visits.", s='apart', a=[A(760, hu='neutro')], pop=['relogio:4 MIN', 'phone:GOTTA GO!|1150|430'], cam=['w', 0]),
    dict(txt="And here's the part parents rarely see. The kid isn't avoiding the parent. They're avoiding the version of themselves that shows up around the parent. Small, defensive, fifteen again.", s='apart', n=True, a=[A(760, hu='triste')], pop=['idade:15'], cam=['w', 0, 'v']),
    dict(txt="If you're the parent, try this. For one whole visit, give zero advice. Not one tip. Just curiosity.", s='living', a=[O(640, hu='feliz', br='mao'), A(1240, hu='feliz')], b=bal(0, 'TELL ME MORE.'), cam=[0, 1, 'w']),
    dict(txt="You'll be surprised how fast they start calling back.", a=[O(640, hu='riso'), A(1240, hu='riso', br='festa')], pop=['coracao']),
    dict(txt="And if you're the judged kid, you can say it kindly. I know you mean well. I need you to trust me on this one.", s='apart', a=[A(760, hu='neutro', br='mao')], b=bal(0, 'TRUST ME', 'ON THIS ONE.')),
    dict(txt="Some kids go quiet because of what was said. The next type went quiet because of everything that's different now.", lin=L(on=2)),

    # ---------- 3: DIFFERENT ----------
    dict(sec=3, nome='The Different One', look='adult'),
    dict(txt="That's not how we raised you.", s='dinner', a=[O(560, br='aponta', hu='raiva'), A(1320, hu='neutro')], b=bal(0, "THAT'S NOT HOW", "WE RAISED YOU.")),
    dict(txt="The Different One grew up and became someone the family doesn't quite recognize.", s='hall', a=[A(800, hu='feliz')], aberta=True, cam=['w', 0]),
    dict(txt="A different city. A different faith, or no faith. Different politics. A partner the family didn't expect.", s='apart', a=[A(640, hu='feliz'), Z(1250, hu='feliz', br='abraco')], pop=['phone:NEW CITY|1600|420'], cam=['w', 0, 1, 'v']),
    dict(txt="Holidays turn into minefields. Some topics are banned. Some names never get mentioned.", s='dinner', a=[O(560, hu='raiva'), A(1320, hu='neutro')], pop=['stamp:DON\'T'], cam=['w', 1, 0]),
    dict(txt="Picture a wedding where the parents of the groom sit in the back row with their arms crossed. The kid sees it. Every photo from that day carries it.", s='hall', a=[O(700, hu='raiva'), A(1200, hu='triste')], aberta=True, pop=['stamp:THE PHOTO'], cam=['w', 1, 0]),
    dict(txt="They visit less. Not because they love less, but because they have to edit themselves the whole time they're there.", a=[O(560, hu='neutro'), A(1320, hu='triste')], cam=[1, 'w']),
    dict(txt="Cornell researchers Megan Gilligan, Jill Suitor and Karl Pillemer studied mothers and their adult children.", s='school', lousa='VALUES', a=[O(600, hu='neutro'), A(1300, hu='neutro')], pop=['fonte:Gilligan, Suitor & Pillemer, J. Marriage and Family, 2015']),
    dict(txt="About one in ten mothers was estranged from at least one child. And the strongest predictor wasn't addiction or trouble with the law. It was feeling that the child didn't share their values.", a=[O(600, hu='triste'), A(1300, hu='neutro')], pop=['num:1 IN 10|mothers estranged from a child@1.0'], cam=['w', 0, 1, 'v', 0]),
    dict(txt="The kid doesn't feel rejected for something they did. They feel rejected for who they are.", s='apart', n=True, a=[A(760, hu='triste')], cam=['v', 0]),
    dict(txt="What the parent says: I just want what's best for you. What the kid hears: the real you is a disappointment.", s='living', a=[O(640, hu='triste', br='mao'), A(1240, hu='neutro')], b=bal(0, "I WANT WHAT'S", "BEST FOR YOU."), cam=[0, 1, 'w']),
    dict(txt="And there's no apology that fixes that. Only acceptance.", a=[A(760, hu='triste', lag=True)]),
    dict(txt="People feel closest to whoever they can be fully themselves around. If that's not home anymore, home becomes a place you visit. Not a place you belong.", s='hall', a=[A(1000, hu='triste')], aberta=True, cam=['w', 0, 'v']),
    dict(txt="If you're the parent, you don't have to agree. You just have to stop trying to change them every time you talk.", s='kitchen', a=[O(640, hu='neutro', br='mao'), A(1240, hu='feliz')], b=bal(0, "I DON'T GET IT.", "BUT I LOVE YOU.")),
    dict(txt="The Different One is busy being themselves. The next one is just busy. Seriously busy.", lin=L(on=3)),

    # ---------- 4: SWAMPED ----------
    dict(sec=4, nome='The Swamped One', look='adult'),
    dict(txt="Sorry, Mom! Can I call you back? The baby's crying!", s='kitchen', a=[A(760, hu='choque', olhao=True, br='medo'), dict(r='Y', x=1250, hu='choque', lag=True)], b=bal(0, 'CAN I CALL', 'YOU BACK?'), pop=['phone:MOM|1500|420']),
    dict(txt="The Swamped One isn't angry. They're drowning.", s='office', a=[A(640, hu='triste'), BO(1300, hu='raiva', br='aponta-e')], tela='14 EMAILS', pop=['suor']),
    dict(txt="A job, kids, a mortgage, and maybe an aging parent that already needs help.", s='apart', a=[A(760, hu='triste'), dict(r='Y', x=1250, hu='riso', br='festa')], pop=['clip:TODO'], cam=['w', 0, 1]),
    dict(txt="Pew Research found that almost half of adults in their forties and fifties are sandwiched. They have a parent over sixty-five, while also raising a child or supporting a grown one.", s='school', lousa='SANDWICH', a=[O(500, hu='neutro'), A(960, hu='triste'), dict(r='Y', x=1400, hu='feliz')], pop=['fonte:Pew Research Center, 2013', 'num:47%|are sandwiched@1.8'], cam=['w', 1, 'v', 0]),
    dict(txt="When everything is urgent, the people who love you unconditionally get pushed to later. Because they'll wait.", s='apart', n=True, a=[A(760, hu='triste')], pop=['relogio:11:40'], cam=['w', 0]),
    dict(txt="They think about calling. In the car. In the shower. At eleven at night, when it's too late to call.", s='apart', n=True, a=[A(760, hu='neutro', ol=[0.7, -0.4])], pop=['relogio:23:04'], cam=['w', 0]),
    dict(txt="Saturday is a soccer game, two birthday parties, and a sink full of dishes. The phone buzzes. Mom. They mean to call back. They really do.", s='kitchen', a=[A(760, hu='choque', olhao=True, br='mao'), dict(r='Y', x=1250, hu='riso', br='festa')], pop=['phone:MISSED: MOM|1550|420'], cam=['w', 0, 1]),
    dict(txt="And the guilt of not calling makes the next call even harder to start.", a=[A(760, hu='triste', lag=True)], pop=['phone:MOM|1150|430']),
    dict(txt="Later becomes next month. Next month becomes the holidays.", a=[A(760, hu='neutro')], pop=['relogio:DEC 24']),
    dict(txt="What the parent says: I guess you're too busy for us now. What the kid hears: one more person I'm letting down.", s='apart', n=True, a=[A(760, hu='triste', lag=True)], pop=['phone:TOO BUSY?|1150|430'], cam=['v', 0]),
    dict(txt="If you're the parent, make it easy. A two-minute call. A voice message they can answer whenever. No guilt about how long it's been.", s='kitchen', a=[O(760, hu='feliz', br='mao')], pop=['phone:VOICE MSG 0:42|1150|430'], cam=[0, 'w', 0]),
    dict(txt="And ask how you can help. Not why they haven't called.", s='kitchen', a=[O(640, hu='feliz', br='mao'), A(1240, hu='choque', olhao=True)], b=bal(0, 'HOW CAN', 'I HELP?')),
    dict(txt="The Swamped One's silence is about time. The next one's silence is about something much older.", lin=L(on=4)),

    # ---------- 5: HURT ----------
    dict(sec=5, nome='The Hurt One', look='adult'),
    dict(txt="I don't know why you keep bringing that up. That was twenty years ago.", s='living', a=[O(640, hu='raiva', br='aponta'), A(1240, hu='triste')], b=bal(0, 'THAT WAS', '20 YEARS AGO.'), cam=[0, 1, 'w']),
    dict(txt="The Hurt One is carrying something from childhood that never got acknowledged.", s='bedroom', n=True, a=[K(900, hu='triste', lag=True)], pop=['idade:9']),
    dict(txt="Maybe it was the night they waited at school for two hours and nobody came. Maybe it was a word, said once, in anger, that never left.", s='school', n=True, lousa='5:47 PM', a=[K(960, hu='triste', lag=True)], pop=['relogio:17:47'], cam=['w', 0, 'v']),
    dict(txt="The yelling. The divorce nobody explained. The time they needed help and nobody came.", s='hall', a=[K(900, hu='choque', olhao=True)], aberta=False, cam=['w', 0, 'v']),
    dict(txt="Every holiday, the family pretends it never happened. And every holiday, the Hurt One has to pretend too.", s='dinner', a=[O(560, hu='riso'), A(1320, hu='triste')], pop=['stamp:PRETEND'], cam=['w', 1, 0]),
    dict(txt="Most of them have tried to bring it up. More than once. And they heard, that's not how it happened.", a=[O(560, hu='raiva', br='aponta'), A(1320, hu='triste')], b=bal(0, "THAT'S NOT HOW", "IT HAPPENED.")),
    dict(txt="When a parent denies a child's memory, the child doesn't just lose the apology. They start doubting their own mind.", s='apart', n=True, a=[A(760, hu='triste', lag=True)], pop=['interroga'], cam=['v', 0]),
    dict(txt="What the parent says: we did the best we could. What the kid hears: so it doesn't matter that it hurt.", s='living', a=[O(640, hu='neutro', br='mao'), A(1240, hu='triste')], b=bal(0, 'WE DID OUR BEST.'), cam=[0, 1]),
    dict(txt="Both things can be true. You did your best. And it still hurt. Saying the second part is what opens the door.", a=[O(640, hu='triste'), A(1240, hu='neutro')], pop=['stamp:BOTH'], cam=['w', 0, 1]),
    dict(txt="They don't want a gift. They don't want to forget it. They want to hear one sentence.", s='apart', a=[A(760, hu='neutro')], pop=['idade:32']),
    dict(txt="I'm sorry. You were right. That shouldn't have happened to you.", s='kitchen', a=[O(640, hu='triste', br='abraco'), A(1240, hu='triste', lag=True)], b=bal(0, "I'M SORRY.", "YOU WERE RIGHT."), cam=[0, 1, 'w']),
    dict(txt="Family therapist Joshua Coleman, who works with estranged parents, says the parents who reconnect are usually the ones who stop defending themselves and start taking responsibility.", s='therapy', a=[O(560, hu='neutro'), T(1300)], pop=['fonte:Joshua Coleman, Rules of Estrangement, 2021'], cam=['w', 1, 0, 'v']),
    dict(txt="Not because they were monsters. Because the kid's feelings were real, even if the parent's intentions were good.", a=[O(560, hu='triste'), T(1300, hu='feliz', br='mao')], cam=[0, 1]),
    dict(txt="If you're the Hurt One, it's okay to say exactly what you need. One clear sentence. Then see what they do with it.", s='apart', a=[A(760, hu='neutro', br='mao')], b=bal(0, 'I NEED YOU', 'TO HEAR THIS.')),
    dict(txt="Some kids slam the door. The next type just lets it close, one inch at a time.", lin=L(on=5)),

    # ---------- 6: FADING ----------
    dict(sec=6, nome='The Slow Fade', look='adult'),
    dict(txt="Weekly calls became monthly. Monthly became birthdays. Birthdays became a text.", s='apart', a=[A(760, hu='neutro')], pop=['relogio:WEEKLY', 'relogio:MONTHLY@2.0', 'phone:HBD|1150|430@3.8'], cam=['w', 0, 'v', 0]),
    dict(txt="Nobody had a fight. That's exactly why nobody knows how to fix it. There's no single thing to apologize for. Just a lot of missing Sundays.", s='kitchen', a=[O(760, hu='triste', ol=[0.6, 0.6])], pop=['relogio:SUNDAY'], cam=['w', 0]),
    dict(txt="The Slow Fade never decided to leave. They just stopped coming back.", s='hall', a=[A(1000, hu='triste')], aberta=True, cam=['w', 0]),
    dict(txt="Nobody cancelled anything. The calendar just filled up with other things.", s='office', a=[A(640, hu='neutro'), BO(1300, hu='neutro')], pop=['clip:BUSY']),
    dict(txt="A move for a new job. A new baby. A year that went faster than anyone expected. Then one day they realize the last real conversation was before the pandemic.", s='apart', a=[A(760, hu='choque', olhao=True)], pop=['relogio:2019?'], cam=['w', 0, 'v']),
    dict(txt="And each time the gap gets longer, the first call back feels more awkward. So it doesn't happen.", s='apart', a=[A(760, hu='triste')], pop=['phone:CALL MOM?|1150|430'], cam=['w', 0]),
    dict(txt="Communication researcher Kristina Scharp has spent years studying estranged families. Her finding: it's usually a process, not a moment.", s='school', lousa='PROCESS', a=[A(960, hu='neutro')], pop=['fonte:Scharp et al., family estrangement research, 2017–2022'], cam=['w', 0, 'v']),
    dict(txt="People drift away, come back, try again, and drift again. Sometimes for years.", a=[A(700, hu='neutro'), O(1300, hu='triste')], pop=['num:ON & OFF|for years@1.0'], cam=[0, 1, 'w']),
    dict(txt="Which means the door usually isn't locked. It's just heavy.", s='hall', a=[A(1000, hu='neutro')], aberta=False, cam=['v', 0]),
    dict(txt="What the parent says: they'll call when they're ready. What the kid hears: they're not going to try.", s='kitchen', a=[O(760, hu='neutro')], b=bal(0, "THEY'LL CALL", "WHEN READY."), cam=['w', 0]),
    dict(txt="If you're the parent, don't wait for the big talk. Send something small and specific. A photo. A memory. I saw this and thought of you.", s='kitchen', a=[O(760, hu='feliz', br='mao')], pop=['phone:THOUGHT OF YOU|1150|430'], cam=['w', 0, 'v']),
    dict(txt="And if you're the one fading, a two-line text counts. Thinking about you. Busy, but I love you.", s='apart', a=[A(760, hu='feliz', br='mao')], pop=['phone:LOVE YOU|1150|430']),
    dict(txt="So, which one stopped calling you? Here's the twist.", lin=L(on=6)),
    dict(txt="Before the last type, a quick warning-sign check. Calls getting shorter. Visits only on holidays. Big news you hear from someone else.", lin=L(titulo='WHICH ONE ARE YOU?')),
    dict(txt="And answers that are always, fine. Fine is often the last word before quiet.", s='apart', a=[A(760, hu='neutro')], pop=['phone:FINE.|1150|430']),

    # ---------- 7 (virada): WAITING ----------
    dict(sec=7, nome='The One Who Is Waiting', look='adult'),
    dict(txt="A lot of these kids aren't gone. They're waiting.", s='apart', n=True, a=[A(760, hu='triste', ol=[0.7, 0.5])], pop=['phone:...|1150|430']),
    dict(txt="Waiting for the parent to call first, for once. To ask a real question. To say the sentence they've needed for years.", a=[A(760, hu='neutro')], pop=['relogio:WAITING'], cam=['w', 0, 'v']),
    dict(txt="They check their phone on Mother's Day. On their birthday. Half hoping. Half bracing.", a=[A(760, hu='triste', ol=[0.7, 0.5])], pop=['relogio:BDAY'], cam=['v', 0]),
    dict(txt="Some of them have typed the message a dozen times. I miss you. Delete. Can we talk? Delete.", s='apart', n=True, a=[A(760, hu='triste', br='mao')], pop=['phone:I MISS YOU|1150|430', 'phone:DELETE?|1150|430@2.6'], cam=['v', 0]),
    dict(txt="And on the other side, the parent is waiting too. Waiting for the kid to come back on their own.", s='kitchen', n=True, a=[O(760, hu='triste')], pop=['phone:...|1150|430'], cam=['w', 0]),
    dict(txt="They set the table for Christmas and leave one chair for someone who probably won't come. And they tell the neighbors everyone's just busy this year.", s='dinner', n=True, a=[O(700, hu='triste')], pop=['relogio:DEC 25'], cam=['w', 0, 'v']),
    dict(txt="Two people, both waiting by the phone. Both sure it's the other one's move.", s='apart', a=[A(560, hu='triste'), O(1360, hu='triste')], pop=['phone:...|960|400'], cam=['w', 0, 1]),
    dict(txt="Both are protecting themselves from the same fear. What if I reach out, and they don't reach back?", a=[A(560, hu='triste'), O(1360, hu='triste')], pop=['interroga'], cam=[0, 1, 'w']),
    dict(txt="But Pillemer also interviewed people who did find their way back. And their stories rarely started with one big conversation.", s='school', lousa='HOPE', a=[A(700, hu='feliz'), O(1250, hu='feliz')], pop=['fonte:Pillemer, Fault Lines, 2020']),
    dict(txt="It usually starts with one small, humble move. From whoever goes first.", s='kitchen', a=[O(640, hu='feliz', br='abraco'), A(1240, hu='feliz')], pop=['coracao'], cam=[0, 1, 'w']),
    dict(txt="If you're the parent, three things help almost every type on this list. Call first. Ask a second question. And say sorry for one specific thing, without a but.", s='kitchen', a=[O(760, hu='feliz', br='mao')], pop=['clip:1 CALL 2 ASK 3 SORRY'], cam=['w', 0, 'v', 0]),
    dict(txt="If you're the kid, you don't owe anyone a relationship that hurts. But if you want one, a small door left open is enough.", s='hall', a=[A(900, hu='neutro')], aberta=True, cam=['w', 0]),
    dict(txt="Here's a simple script, for whoever goes first. I miss you. I don't want to fight. Can we start small?", s='apart', a=[A(640, hu='feliz', br='mao'), O(1300, hu='feliz')], b=bal(0, 'I MISS YOU.', 'CAN WE START SMALL?'), pop=['coracao'], cam=[0, 1, 'w']),

    # ---------- FECHO ----------
    dict(txt="So which type are you? Or which type is your kid? Tell me in the comments. You might be surprised who's reading.", lin=L(titulo='WHICH ONE ARE YOU?')),
    dict(txt="And if you want to know where this started, watch every type of strict parent next. A lot of these stories begin there.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420']),
    dict(txt="And maybe, after this video, make the call.", s='apart', a=[A(760, hu='feliz', br='mao')], pop=['phone:CALLING MOM...|1150|430', 'coracao'], gap=0.4),
]
FIM = dict(dur=20, titulo='', looks=['adult', 'c1', 'c2', 'c3', 'c4', 'c6'])
