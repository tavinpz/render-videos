"""ll018-father em 25 casos (pedido do Tavin, 24/12), com explicação mais longa: por que os outros não são. Casos fora: guardados no r4.LL018."""
import r4
E={
1:"A has black hair. B has a great smile, but every tooth is in place.",
2:"The others brought a balloon, a juice and a party hat. Aunts know how these parties work.",
3:"The photo on the wall gives it away. Three brothers, three noses, and nobody with an earring.",
4:"B is asleep, C is reading, and D only came to play checkers. And look who's blushing on the right.",
5:"D is blond too, but hers is perfectly straight. That curl stands up on its own.",
6:"Everybody else got a normal dinner and a glass of water. He got a straw.",
7:"The others have a bowling ball, a cold drink and an open shoelace. He has a pink balloon, and a phone that won't stop ringing.",
8:"Mom came for water, the big sister is half asleep, and grandpa brought a candle. Nobody else is hiding a tooth.",
9:"And look between their eyes. That's one long eyebrow, twice.",
17:"The others are wearing their own clothes. And look at dad on the right. He's in his undershirt, and he's not amused.",
14:"The others came from yoga, from tennis and from the store. He came from the kitchen, and he's on his way to the night shift.",
12:"A fishing rod, a toolbox, a book. None of the others has a single cat hair. He's covered in it.",
15:"A has two brown eyes, C has two blue ones, and D's are green. And B kept the teddy bear all this time.",
21:"The others have a trophy, a medal and a pile of presents. She has a smile that's working overtime.",
22:"The other three are busy with a ball, a kite and a bike. He's not going anywhere. And mom is already on her way.",
20:"A tracksuit, a business suit, and shorts. Those three slept eight hours. And nobody else brings a bouquet to breakfast.",
19:"A brought a photo, C brought an old toy, and D brought a letter. B brought a small bottle of water.",
33:"The other three have a sore back, baby socks and a bottle of water. She has a pillowcase under her shirt.",
34:"The other three are six, ten and sixteen. He remembers when phones had a cord.",
27:"C and D have simple rings that fit. A even has a tan line next to it. B's ring is big enough for a window.",
36:"Forget the tired face and count the patches. None, one, four, and then nobody counts anymore.",
29:"B and C are taller today, and D isn't far behind. But that flower has been hers since the beginning.",
30:"The other three brought things for a parrot. She brought the same wooden spoon. He learned that at home.",
35:"Milk and diapers, a pile of bread, a mountain of apples. Those are houses full of noise. His pot is the size of a cup.",
40:"Look at his pockets. Those are gold bars. The pearls, the fan and the big nose all belong here. He never did."}
ORDEM=list(E)
LL018=[(c[:6]+(c[6]+" "+E[k],)+c[7:]) for k in ORDEM for c in [r4.LL018[k-1]]]
assert len(LL018)==25
