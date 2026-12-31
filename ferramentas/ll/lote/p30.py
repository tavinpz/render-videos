from pb import pedido
Q="all almost the same, evenly spread over the whole picture, big enough to see, free space at the very top. Only ONE of them is different and has EXACTLY the same size, height and pose as the others, NOT bigger, NOT alone, NOT in the center:"
# (titulo, cena, fala da pergunta, dica, fala da resposta, carimbo)
C=[
("SCHOOL OF FISH",f"Underwater, twenty orange fish swim to the right in rows, {Q} one in the lower right part has a diver mask and a snorkel."),
("SHEEP FIELD",f"A green hill with eighteen white sheep, {Q} one on the left side is a grey WOLF wearing a sheep fur with a small zipper."),
("OWL TREE",f"A big old tree at night with sixteen brown owls sitting on the branches with open eyes, {Q} one on the upper right is a brown CAT with owl feathers."),
("FLAMINGO LAKE",f"A lake with sixteen pink flamingos standing on one leg, {Q} one in the left half is a plastic garden flamingo on a thin metal STICK."),
("CACTUS DESERT",f"A desert with sixteen green cactuses with two arms, {Q} one on the right side is a man in a cactus costume, two eyes and brown sandals."),
("TEDDY SHELF",f"A toy shop shelf with eighteen brown teddy bears, {Q} one on the bottom shelf right is a real bear cub with a wet nose and small claws."),
("SOLDIER PARADE",f"Eighteen wooden toy soldiers with red uniforms and tall black hats in three rows, {Q} one in the middle row on the right yawns with an open mouth and closed eyes."),
("BEE HIVE",f"A golden honeycomb with twenty bees, {Q} one in the lower left is a small man in a bee costume with glasses."),
("DUCK POND",f"A blue pond with eighteen yellow rubber ducks, {Q} one in the upper left part is a real living duckling with feathers and orange feet in the water."),
("PUMPKIN PATCH",f"A field at dusk with eighteen orange carved pumpkins with the same smile, {Q} one on the right side is an orange BASKETBALL with the same carved smile."),
("CHESS KNIGHTS",f"A chess board room with sixteen white stone chess horses, {Q} one on the left is a real white horse head with a wet nose and a carrot in its mouth."),
("ROBOT FACTORY",f"Eighteen grey robots with blue eyes in rows in a factory, {Q} one in the back row on the left is a boy in a cardboard robot costume with silver tape."),
("BAT CAVE",f"A dark cave with eighteen black bats hanging upside down, {Q} one in the right half is a black closed UMBRELLA hanging upside down."),
("NUTCRACKER ROW","PLACEHOLDER")]
C=C[:-1]+[
("CLOWN CARS",f"A circus ring with sixteen clowns with red noses and orange hair, {Q} one in the second row on the left has no make up and holds a coffee cup and looks tired."),
("EGG CARTON",f"A huge egg carton with twenty white eggs, {Q} one in the lower right is a white GOLF BALL with small dimples."),
("STONE HEADS",f"A green island with sixteen big grey stone statues heads with long noses, {Q} one on the right side has a mosquito on its nose and squints with living eyes."),
("CANDLE ALTAR",f"A stone wall with twenty lit white candles, {Q} one on the left half is a white stick of CHALK with a painted flame."),
("GHOST PARTY",f"A haunted ballroom with sixteen white floating ghosts, {Q} one in the right half is a child under a bed sheet with two sneakers visible under it."),
("FROG LEAVES",f"A pond with eighteen green frogs on round leaves, {Q} one in the lower left wears a tiny golden CROWN."),
("SANTA LINE",f"A snowy town square with eighteen men dressed as Santa with white beards and red coats, {Q} one in the back row on the right has a real reindeer nose and small antlers under the hat."),
("KEY WALL",f"A wall with twenty four golden keys on hooks, {Q} one in the lower part on the left is a golden SPOON."),
("MASK SHOP",f"A shop wall with sixteen white theater masks with empty black eyes, {Q} one in the upper part on the right has two real blue EYES looking to the side."),
("SNAIL RACE",f"A garden path with sixteen brown snails, {Q} one on the right side has a tiny house with a CHIMNEY and a window as a shell."),
("CROW WIRES",f"Four telephone wires against an orange sky with twenty black crows, {Q} one on the third wire on the left is a black SOCK with an orange beak."),
("PANDA FOREST",f"A bamboo forest with sixteen pandas eating bamboo, {Q} one on the left eats a slice of PIZZA."),
("MUSHROOM RING",f"A forest floor with eighteen red mushrooms with white dots, {Q} one in the right half is a tiny red UMBRELLA with white dots."),
("ZEBRA HERD",f"The savanna with fourteen zebras with vertical stripes, {Q} one in the lower left has HORIZONTAL stripes."),
("TIN CANS",f"A shop shelf with twenty four identical silver tin cans, {Q} one in the lower right part has two tiny feet and holds its breath with puffed cheeks."),
("GOLDFISH BOWLS",f"A shelf wall with sixteen round fish bowls, each with one goldfish, {Q} one in the middle row on the right has a small orange CARROT in it."),
("SWAN LAKE",f"A stage with sixteen ballet dancers in white tutus in the same pose, {Q} one in the second row on the left has a thick black beard."),
("ASTRONAUT CREW",f"The moon surface with sixteen white astronauts with dark visors, {Q} one in the back row on the right has a green alien hand with three fingers."),
("LADYBUG LEAF",f"A giant green leaf with twenty red ladybugs with black dots, {Q} one in the lower left is a red round BUTTON with four black holes."),
("PIRATE CREW",f"A ship deck with sixteen pirates with black hats and an eye patch on the RIGHT eye, {Q} one in the second row on the right has the patch on the LEFT eye."),
("MOUSE CHEESE",f"A giant yellow cheese with eighteen grey mice looking out of the holes, {Q} one in the upper left is a grey computer MOUSE with a cable."),
("KOALA TREES",f"Tall eucalyptus trees with sixteen grey koalas hugging the trunks, {Q} one on the right half is a grey BACKPACK with two round ears."),
("NINJA ROOF",f"A japanese roof at night with sixteen black ninjas, {Q} one in the back row on the left wears pink fluffy slippers."),
("DOMINO PENGUINS","PLACEHOLDER")]
C=[c for c in C if c[1]!="PLACEHOLDER"]
if __name__=="__main__":
    print(len(C))
    for k in range(0,len(C),9): pedido(f'll030_{k//9+1}',C[k:k+9])
