# Two Childhoods #16 — "Every Type of Parent You Can't Tell Anything" (sai 20/12/2026).
# Hospedeiro (17/12): FamPsyche "Why Some Parents Use Your Secrets Against You", 263,6 mil em 7 dias (wE5DS5ooIVo). Apoio: Money Mind Films "You Stopped Telling Your Parents Things at 8.", 142 mil em 16 dias.
# Estudos conferidos em 17/12: Stattin & Kerr 2000 (Child Development) e Kerr & Stattin 2000 (Developmental Psychology): o que os pais sabem vem mais do que o filho conta do que de vigiar;
# Tilton-Weaver et al. 2010 (J. of Adolescence, 982 jovens, 3 ondas: reação ruim → mais controlado, menos ligado → mais segredo); Slepian, Chun & Mason 2017 (JPSP: 13 segredos, 5 nunca contados; pensar neles pesa mais que escondê-los);
# Gottman, Katz & Hooven 1996 (J. Family Psychology: pais que dispensam × pais que acolhem emoção).
from base import *
META = dict(id='tc016', pasta='tc/v16', titulo="Every Type of Parent You Can't Tell Anything")
L = fileira([('LAWYER', 'lawyer'), ('BROADCASTER', 'crier'), ('COLLAPSER', 'collapse'), ('MINIMIZER', 'mini'), ('REPAIR CREW', 'repair'), ('DETECTIVE', 'detective'), ('???', 'warmth')], 'WHICH ONE IS YOURS?')
BEATS = [
    # ---------- GANCHO ----------
    dict(clima='memoria', som=['fone'], txt="Your mom calls. How are you? And you say, good! Everything's good!", s='apart', n=True, a=[A(760, hu='feliz', ol=[0.6, 0.2])], b=bal(0, "EVERYTHING'S GOOD!"), pop=['phone:MOM|1150|430'], cam=['w', 0]),
    dict(txt="You lost your job on Tuesday.", a=[A(760, hu='triste')], pop=['clip:YOUR DESK', 'relogio:TUESDAY@0.8'], cam=[0, 'v']),
    dict(txt="You've told your best friend. You've told your dentist. You told a man named Greg at the bus stop. You will not be telling your mother.", s='hall', aberta=True, a=[A(640, hu='triste', br='mao'), N('c6', 1200, hu='choque')], b=bal(1, "I'M SO SORRY."), cam=['w', 1, 0]),
    dict(txt="And if somebody asked you why, you'd probably shrug. It's just easier.", s='apart', n=True, a=[A(760, hu='neutro')], b=bal(0, "IT'S JUST EASIER."), cam=[0]),
    dict(txt="It's a funny word, easier. It means you ran the whole conversation in your head. Her voice, your voice, the sigh at the end. And you decided you couldn't afford it this week.", a=[A(760, hu='triste')], b=bal(0, '...AND THEN SHE', 'SIGHS.', pensa=True), cam=['v', 0, 'w']),
    dict(txt="But you used to tell her everything. At five, you reported your dreams. You reported bugs. You once ran across a supermarket to announce that you'd burped.", s='kitchen', a=[P('warmth', 560, hu='riso'), Y(1050, hu='riso')], b=bal(1, 'MOM! MOM!', 'I BURPED!'), pop=['idade:5'], cam=['w', 1, 0]),
    dict(txt="So somewhere between the burp and the job, a door closed. It didn't slam. It closed one sentence at a time.", som=['porta@3.0'], s='hall', n=True, a=[K(760, hu='triste')], pop=['cadeado'], cam=['w', 0, 'v']),
    dict(clima='casa', txt="And it usually closed because of one of these parents.", lin=L(tit=True, cont=False)),
    dict(txt="They're not monsters. Most of them would be shocked to know. Especially the last one, who thinks their kid tells them everything.", lin=L(6, tit=True)),

    # ---------- 1 ----------
    dict(sec=1, nome='The Lawyer', look='lawyer'),
    dict(clima='memoria', txt="Oh, like the time you lied about the math test?", s='dinner', a=[P('lawyer', 560, hu='neutro', br='aponta'), K(1050, hu='choque', olhao=True)], b=bal(0, 'LIKE THE TIME', 'YOU LIED?'), cam=[0, 1]),
    dict(txt="You told them that in March. You were crying. You told them because you wanted to stop feeling guilty. It's now November.", s='bedroom', n=True, a=[K(760, hu='triste', lag=True), P('lawyer', 1200, hu='neutro')], pop=['relogio:MARCH'], cam=['w', 0, 1]),
    dict(txt="The Lawyer never forgets a confession. They file it. And someday, in the middle of a completely different argument, they read it back to you.", s='living', a=[P('lawyer', 640, hu='neutro', br='mao'), K(1180, hu='triste')], pop=['clip:EVIDENCE'], cam=[0, 'w', 1]),
    dict(txt="So the kid learns the first rule of every courtroom. Anything you say can be used against you.", s='school', lousa='EXHIBIT A', a=[K(960, hu='neutro')], pop=['stamp:GUILTY@2.8'], cam=['w', 0]),
    dict(txt="And here's what's sad about it. The truth was going well. The kid was practicing honesty, and honesty kept costing more than the lie would have.", s='kitchen', a=[P('lawyer', 560, hu='raiva'), K(1100, hu='triste')], pop=['moeda:-$'], cam=['w', 1, 0]),
    dict(txt="So next time, they do the math first. Tell the truth, and pay for it for eight months. Or say nothing, and pay nothing.", s='bedroom', n=True, a=[K(960, hu='neutro')], b=bal(0, 'SAY NOTHING.', pensa=True), cam=[0, 'w']),
    dict(txt="What the parent says: I'm just reminding you. What the kid hears: you will always be the worst thing you ever told me.", s='living', a=[P('lawyer', 640, hu='neutro', br='mao'), K(1180, hu='triste')], b=bal(0, "I'M JUST", 'REMINDING YOU.'), cam=[0, 1]),
    dict(txt="At thirty, they apologize like a press release. Short. Careful. Nothing in it that could be quoted later.", s='office', a=[A(760, hu='neutro', br='mao')], pop=['idade:30', 'nota:NO COMMENT@1.6'], cam=['w', 0, 'v']),
    dict(txt="And their partner keeps asking, are you hiding something? No. They just grew up in a house with a transcript.", s='apart', a=[A(640, hu='neutro'), N('partner', 1250, hu='raiva')], b=bal(1, 'ARE YOU HIDING', 'SOMETHING?'), cam=['w', 1, 0]),
    dict(clima='esperanca', txt="Try this, if you're the parent. When a kid confesses something, close the case. Say the words. This is handled, and I won't bring it up again. And then, the hard part. Don't.", s='living', a=[P('lawyer', 640, hu='feliz', br='mao'), K(1100, hu='feliz')], b=bal(0, 'CASE CLOSED.'), cam=[0, 1, 'w']),

    # ---------- 2 ----------
    dict(sec=2, nome='The Broadcaster', look='crier'),
    dict(clima='casa', som=['fone'], txt="Guess who has her first crush!", s='kitchen', a=[P('crier', 700, hu='riso')], b=bal(0, 'GUESS WHO HAS', 'A CRUSH!'), pop=['phone:AUNT LINDA|1050|420', 'grito@0.6'], cam=[0, 'w']),
    dict(txt="You said, please don't tell anyone. They said, of course not! By Sunday, your uncle was winking at you.", s='dinner', a=[K(760, hu='choque', olhao=True), P('dad', 1250, hu='riso')], b=bal(1, 'SO, WHO IS HE?'), pop=['relogio:SUNDAY'], cam=['w', 1, 0]),
    dict(txt="The Broadcaster thinks it's love. They're proud of you. They think you're adorable. They'd never call it a secret, because it was cute.", a=[P('crier', 560, hu='riso', br='festa'), K(1050, hu='triste')], cam=[0, 1, 'w']),
    dict(txt="And that's exactly why you can't win the argument. You say, you told everyone. And they say, because I love you! And somehow, now you're the one apologizing.", a=[P('crier', 560, hu='choque', br='mao'), K(1050, hu='raiva')], b=bal(0, 'BECAUSE I', 'LOVE YOU!'), cam=[1, 0, 'w']),
    dict(txt="But to an eleven year old, it wasn't cute. It was classified.", s='bedroom', a=[K(960, hu='raiva')], pop=['stamp:TOP SECRET@1.6', 'idade:11'], cam=[0, 'v']),
    dict(txt="And there's no way to explain that at eleven. So you just stop giving them material. How was school? Fine. Who'd you sit with? Nobody.", s='hall', aberta=True, a=[P('crier', 560, hu='riso'), K(1150, hu='neutro')], b=bal(1, 'FINE.'), cam=[0, 1, 'w']),
    dict(txt="What the parent says: I only told your aunt. What the kid hears: I only told the internet.", s='living', a=[P('crier', 560, hu='feliz', br='mao'), K(1100, hu='choque')], b=bal(0, 'I ONLY TOLD', 'YOUR AUNT!'), cam=[0, 1]),
    dict(txt="At thirty, they announce things late. You find out they got engaged from the wedding invitation. You find out they moved when the Christmas card comes back.", som=['papel@2.8'], s='hall', aberta=True, a=[P('crier', 700, hu='choque', olhao=True)], pop=['idade:30', 'nota:RETURN TO SENDER@3.6'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this. Four words, before you tell a soul. Is this story mine? If it isn't, ask the owner.", s='kitchen', a=[P('crier', 640, hu='neutro', br='mao'), K(1100, hu='riso')], b=bal(0, 'CAN I TELL', 'AUNT LINDA?'), cam=[0, 1, 'w']),

    # ---------- 3 ----------
    dict(sec=3, nome='The Collapser', look='collapse'),
    dict(clima='memoria', txt="You're sad? Oh no. Oh no, what did I do wrong?", s='living', a=[P('collapse', 640, hu='triste', lag=True, br='medo'), K(1120, hu='choque')], b=bal(0, 'WHAT DID I', 'DO WRONG?'), cam=[0, 1]),
    dict(txt="You came in with a small problem. Somebody was mean to you at lunch. And ninety seconds later, you were rubbing your mother's back.", a=[P('collapse', 640, hu='triste', lag=True), K(900, hu='neutro', br='abraco')], pop=['relogio:90 SEC'], cam=['w', 1, 0]),
    dict(txt="The Collapser feels everything you feel, twice as hard. So if you bring them one sad person, now there are two sad people. And one of them has to make dinner.", s='kitchen', a=[P('collapse', 560, hu='triste', lag=True), K(1050, hu='triste')], cam=[0, 1, 'w']),
    dict(txt="Teachers loved this parent. So did the neighbors. She's so sensitive. She cares so much. Nobody ever asked who was taking care of the person who cared so much.", s='school', lousa='PARENT NIGHT', a=[P('collapse', 640, hu='feliz'), K(1150, hu='neutro')], cam=['w', 0, 1]),
    dict(txt="It looks like caring, and it is caring. But for a kid, the math is simple. My feelings break my mom. So my feelings are dangerous.", s='bedroom', n=True, a=[K(960, hu='triste')], pop=['cadeado'], cam=['w', 0, 'v']),
    dict(txt="What the parent says: when you hurt, I hurt. What the kid hears: then I'd better not hurt.", s='living', a=[P('collapse', 640, hu='triste', br='abraco'), K(1000, hu='neutro')], b=bal(0, 'WHEN YOU HURT,', 'I HURT.'), cam=[0, 1]),
    dict(txt="They start pre-chewing the news. They take out the scary parts. Then they take out the sad parts. And one day, there's nothing left to say but, good!", s='hall', a=[K(760, hu='feliz')], b=bal(0, 'GOOD!'), pop=['nota:CENSORED'], cam=[0, 'w']),
    dict(txt="And the parent tells everyone how mature they are. Such an easy kid. Never any trouble. And they're right. There's no trouble. There's no kid, either.", s='kitchen', a=[P('collapse', 560, hu='feliz'), K(1050, hu='neutro')], b=bal(0, 'SUCH AN EASY KID!'), cam=['w', 0, 1]),
    dict(txt="At thirty, they sit in the hospital parking lot, deciding which version to tell her.", s='office', n=True, a=[A(760, hu='triste', ol=[0.6, 0.3])], pop=['phone:MOM?|1150|420', 'idade:30'], cam=['w', 0]),
    dict(clima='esperanca', txt="Try this, if you're the parent. You're allowed to cry. Just not in their arms. Say, that makes me sad too, and I'm still okay. Tell me the rest.", s='living', a=[P('collapse', 640, hu='neutro', br='abraco'), K(960, hu='feliz')], b=bal(0, "I'M STILL OKAY."), cam=['w', 0, 1]),

    # ---------- 4 ----------
    dict(sec=4, nome='The Minimizer', look='mini'),
    dict(clima='casa', txt="That's it? That's what you're crying about?", s='kitchen', a=[P('mini', 640, hu='riso'), K(1150, hu='triste', lag=True)], b=bal(0, "THAT'S IT?"), cam=[0, 1]),
    dict(txt="When I was your age, I walked to school. I had two jobs. I didn't have time to be sad.", a=[P('mini', 640, hu='neutro', br='aponta'), K(1150, hu='neutro')], b=bal(0, "I DIDN'T HAVE", 'TIME TO BE SAD.'), cam=[0, 'w', 1]),
    dict(txt="The Minimizer honestly believes they're helping. They're trying to shrink the problem. It's just that they shrink the kid along with it.", s='living', a=[P('mini', 640, hu='feliz'), Y(1150, hu='triste')], cam=['w', 1, 0]),
    dict(txt="It starts with a scraped knee. You're fine. Then it's a friend who moved away. You'll make new ones. Then it's the first time somebody breaks your heart, and you don't even bring it downstairs.", s='bedroom', n=True, a=[K(960, hu='triste', lag=True)], pop=['idade:7', 'stamp:YOU ARE FINE@1.6'], cam=['w', 0, 'v']),
    dict(txt="John Gottman spent years watching how parents react when kids get emotional. Some wave it away. Some get curious about it.", s='school', lousa='FEELINGS', a=[P('mini', 620, hu='neutro'), P('warmth', 1280, hu='feliz')], pop=['fonte:Gottman, Katz & Hooven, J. of Family Psychology, 1996'], cam=['w', 0, 1]),
    dict(txt="The kids whose parents got curious were better at calming themselves down, years later. Not softer. Calmer.", a=[K(760, hu='feliz'), P('warmth', 1280, hu='feliz')], pop=['fonte:Gottman, Katz & Hooven, J. of Family Psychology, 1996', 'coracao'], cam=[0, 'w']),
    dict(txt="Because a feeling doesn't leave when you tell it it's small. It leaves when somebody's seen it.", a=[K(760, hu='neutro')], cam=['v', 0]),
    dict(txt="At thirty, they tell you they had a little car thing. You ask. The car flipped.", s='hall', a=[A(640, hu='neutro', br='mao'), N('partner', 1200, hu='choque', olhao=True)], b=bal(0, 'JUST A LITTLE', 'CAR THING.'), pop=['idade:30'], cam=[0, 1, 'w']),
    dict(txt="They aren't hiding it from you. They honestly don't know where the line is anymore, between a small thing and a big one. Somebody moved it when they were seven.", a=[A(760, hu='neutro')], pop=['interroga'], cam=['w', 0, 'v']),
    dict(clima='esperanca', txt="Try this. Swap, that's it, for, that sounds hard. Same number of words. Completely different childhood.", s='kitchen', a=[P('mini', 640, hu='feliz', br='mao'), K(1100, hu='feliz')], b=bal(0, 'THAT SOUNDS HARD.'), cam=[0, 1]),

    # ---------- 5 ----------
    dict(sec=5, nome='The Repair Crew', look='repair'),
    dict(clima='casa', som=['chave'], txt="Okay. Give me the kid's name. Who's the principal? I'm calling right now.", s='kitchen', a=[P('repair', 640, hu='raiva', br='aponta'), K(1150, hu='choque', olhao=True)], b=bal(0, "I'M CALLING", 'RIGHT NOW!'), pop=['phone:PRINCIPAL|900|420@1.6'], cam=[0, 1, 'w']),
    dict(txt="You didn't want a rescue. You wanted to complain for four minutes, and have a snack.", a=[K(960, hu='neutro')], pop=['pote:3', 'relogio:4 MIN'], cam=[0, 'w']),
    dict(txt="You had a plan, even. You were going to ignore him for a week, and then be friends again by Friday. It was a pretty good plan, for a ten year old.", s='bedroom', a=[K(960, hu='feliz')], pop=['clip:THE PLAN', 'idade:10'], cam=['w', 0]),
    dict(txt="The Repair Crew hears a feeling and reaches for a toolbox. And now your bad day is a project. There's a meeting. There's an email. Your teacher knows your middle name.", s='school', lousa='MEETING 3 PM', a=[P('repair', 560, hu='neutro', br='mao'), K(960, hu='triste'), N('boss', 1400, hu='neutro')], cam=['w', 0, 1, 2]),
    dict(txt="What the parent says: nobody messes with my kid. What the kid hears: you can't handle this. And also: never, ever mention it again.", s='living', a=[P('repair', 640, hu='raiva', br='mao'), K(1150, hu='triste')], b=bal(0, 'NOBODY MESSES', 'WITH MY KID!'), cam=[0, 1, 'w']),
    dict(txt="So the kid learns to ask themselves one question first. Is this worth what they're going to do about it? And usually, the answer is no.", s='bedroom', n=True, a=[K(960, hu='triste')], b=bal(0, 'NOT WORTH IT.', pensa=True), cam=['w', 0]),
    dict(txt="At thirty, they only call home with problems they've already solved.", s='apart', a=[A(760, hu='feliz', ol=[0.6, 0.2])], pop=['phone:ALL FIXED!|1150|430', 'idade:30'], cam=['w', 0]),
    dict(txt="Mom, so, funny story, I was in the hospital last month. Last month. They tell it like a joke, and they wait to see if anyone reaches for the toolbox.", s='kitchen', a=[A(640, hu='riso', br='mao'), O(1200, hu='choque')], b=bal(0, 'FUNNY STORY!'), cam=[0, 1, 'w']),
    dict(clima='esperanca', txt="Try this. One question, every time, before you touch anything. Do you want help, or do you want company?", s='living', a=[P('repair', 640, hu='feliz', br='mao'), K(1100, hu='feliz')], b=bal(0, 'HELP, OR COMPANY?'), cam=[0, 1, 'w']),

    # ---------- 6 ----------
    dict(sec=6, nome='The Detective', look='detective'),
    dict(clima='memoria', txt="Who was there? Whose car? What time? Why's your phone off?", s='hall', n=True, a=[P('detective', 640, hu='neutro', br='aponta'), S('you', 1150, hu='choque')], b=bal(0, 'WHOSE CAR?'), pop=['relogio:10:07 PM'], cam=[0, 1]),
    dict(txt="The Detective never stopped loving you for one second. They were scared. So they checked. Your drawers, your texts, your friends' parents.", s='bedroom', a=[P('detective', 760, hu='neutro', br='mao')], pop=['phone:READING...|1050|420', 'diary@2.4'], cam=['w', 0, 'v']),
    dict(txt="And this feels like the responsible way to know your kid. Ask more. Check more. Know more.", a=[P('detective', 760, hu='neutro')], pop=['clip:FACTS'], cam=[0, 'w']),
    dict(txt="But the kid on the other side of the door isn't learning to be honest. They're learning to be good at it. Second accounts. Deleted threads. A friend who covers for them.", s='bedroom', n=True, a=[S('you', 960, hu='neutro', ol=[0.5, 0.3])], pop=['phone:DELETED|1150|430'], cam=['w', 0, 'v']),
    dict(txt="Two researchers in Sweden decided to test that. They looked at parents who really did know what their teenagers were up to, and asked how they knew.", s='school', lousa='HOW?', a=[P('detective', 620, hu='neutro'), P('warmth', 1280, hu='neutro')], pop=['fonte:Stattin & Kerr, Child Development, 2000'], cam=['w', 0, 1]),
    dict(txt="It wasn't mostly the questions. It wasn't mostly the rules. Mostly, the kid had just told them.", a=[S('you', 700, hu='riso', br='mao'), P('warmth', 1280, hu='riso')], pop=['fonte:Stattin & Kerr, Child Development, 2000', 'stamp:THEY TOLD@3.6'], cam=['w', 0, 1]),
    dict(txt="Think about that for a second. All that checking, and the best information in the house was free. It just wouldn't come out for a flashlight.", s='bedroom', n=True, a=[P('detective', 760, hu='choque')], cam=['w', 0, 'v']),
    dict(txt="You can't investigate your way into somebody's life. You have to be invited.", s='hall', n=True, a=[P('detective', 760, hu='triste')], pop=['cadeado'], cam=[0, 'v']),
    dict(txt="At thirty, they leave their phone face down on every table. They've got nothing to hide. Their hand just does it.", s='office', a=[A(760, hu='neutro'), N('partner', 1350, hu='neutro')], pop=['idade:30'], cam=['w', 0, 1]),
    dict(clima='esperanca', txt="Try this. For one week, trade every question for one story about your own day. The embarrassing kind. Then be quiet, and see what comes back.", s='dinner', a=[P('detective', 560, hu='riso', br='mao'), S('you', 1100, hu='riso')], pop=['relogio:7 DAYS'], cam=['w', 0, 1]),

    # ---------- 7 VIRADA ----------
    dict(sec=7, nome="The One Who's Sure", look='warmth'),
    dict(clima='memoria', txt="And now the last one. My kid tells me everything.", s='living', a=[P('warmth', 760, hu='riso')], b=bal(0, 'MY KID TELLS ME', 'EVERYTHING!'), cam=[0, 'w']),
    dict(txt="This is a good parent. Kind. Calm. Honestly trying. And they're wrong. Because everybody's wrong about this one.", a=[P('warmth', 760, hu='feliz')], pop=['coracao'], cam=['w', 0]),
    dict(txt="Psychologists asked people to list what they were hiding. The average person was carrying secrets in thirteen different areas of life. Five of those, they'd never told to anyone.", s='office', a=[A(760, hu='neutro')], pop=['num:13|secrets@3.2', 'fonte:Slepian, Chun & Mason, J. Personality & Social Psychology, 2017'], cam=['w', 0, 'v']),
    dict(txt="And the heavy part wasn't hiding them in conversation. It was being alone with them, when nobody was asking.", s='apart', n=True, a=[A(760, hu='triste')], pop=['cadeado', 'fonte:Slepian, Chun & Mason, J. Personality & Social Psychology, 2017'], cam=[0, 'w']),
    dict(txt="So no parent gets everything. That was never the goal. The goal is to be the person they call when it's the bad one.", s='hall', aberta=True, a=[P('warmth', 640, hu='neutro'), S('you', 1150, hu='triste')], cam=['w', 1, 0]),
    dict(txt="The flat tire at two a.m. The test result. The thing they did that they can't undo. One of those calls is worth a thousand, how was schools.", s='apart', n=True, a=[S('you', 760, hu='triste', ol=[0.6, 0.3])], pop=['phone:CALLING MOM|1150|430', 'relogio:2:06 AM'], cam=['w', 0, 'v']),
    dict(txt="And you can actually see how that gets decided. A team followed almost a thousand teenagers, and tracked what happened after they opened up.", s='school', lousa='THEN WHAT?', a=[S('you', 700, hu='neutro', br='mao'), P('parent', 1280, hu='neutro')], pop=['fonte:Tilton-Weaver et al., J. of Adolescence, 2010', 'num:982|teenagers@3.0'], cam=['w', 0, 1]),
    dict(txt="When parents reacted badly, the kids felt more controlled, and less close. And then they told them less, and hid more.", a=[S('you', 700, hu='triste'), P('parent', 1280, hu='raiva', br='aponta-e')], pop=['fonte:Tilton-Weaver et al., J. of Adolescence, 2010'], cam=[1, 0, 'w']),
    dict(txt="It worked the other way too. When parents reacted well, kids felt closer. Nobody had to ask twice.", a=[S('you', 700, hu='feliz', br='mao'), P('warmth', 1280, hu='feliz')], pop=['fonte:Tilton-Weaver et al., J. of Adolescence, 2010', 'coracao'], cam=['w', 1, 0]),
    dict(clima='esperanca', txt="It doesn't come down to the big talks. It comes down to your face, in the first five seconds after they say something terrible.", s='kitchen', a=[P('warmth', 640, hu='neutro', olhao=True), S('you', 1150, hu='triste')], pop=['relogio:5 SEC'], cam=[0, 1]),
    dict(txt="Five seconds. Breathe in. Keep your eyebrows where they are. And say one line. I'm glad you told me.", a=[P('warmth', 640, hu='feliz', br='mao'), S('you', 1150, hu='choque')], b=bal(0, "I'M GLAD YOU", 'TOLD ME.'), pop=['coracao@3.4'], cam=[0, 1, 'w']),
    dict(txt="You can be furious in an hour. You can still take the car keys. But they'll remember the first five seconds for the rest of their life.", som=['chave@2.4'], a=[P('warmth', 640, hu='feliz', br='abraco'), S('you', 960, hu='feliz')], cam=['w', 1]),
    dict(txt="And if your kid's already thirty, it isn't too late. Call them. Tell them something true about you first. Something that costs you a little. That's how you knock on a door that closed twenty years ago.", s='kitchen', a=[O(700, hu='neutro')], pop=['phone:CALLING...|1000|420'], cam=['w', 0, 'v']),

    # ---------- FECHO ----------
    dict(sec=0, nome='', look=''),
    dict(clima='casa', txt="So, which one did you grow up with? Lawyer, Broadcaster, Collapser, Minimizer, Repair Crew, or Detective? Tell me in the comments. I promise I won't tell your aunt.", lin=L(tit=True, cont=False)),
    dict(txt="And subscribe if you're trying to be the five seconds you never got. If your house was a loud one, the video about yelling parents is the one to watch next.", s='office', a=[A(760, hu='feliz')], pop=['phone:WATCH NEXT|1150|420'], cam=['w', 0]),
    dict(som=['fone'], txt="Your mom calls. How are you? And you take a breath. Actually, mom? Not great.", s='apart', n=True, a=[A(760, hu='neutro', ol=[0.6, 0.2])], b=bal(0, 'ACTUALLY, MOM?'), pop=['phone:MOM|1150|430'], gap=0.3, cam=['w', 0]),
    dict(txt="And there's a little silence. And then she says, okay. I'm here. Tell me.", s='kitchen', a=[O(760, hu='feliz')], pop=['phone:LISTENING|1150|420', 'coracao'], gap=0.4, cam=[0, 'w']),
]
FIM = dict(dur=20, titulo='', looks=['lawyer', 'crier', 'collapse', 'mini', 'repair', 'detective'])
