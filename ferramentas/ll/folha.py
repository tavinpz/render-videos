# folha de contato: cada cena como vai aparecer no painel, com as letras A-D, o foco/círculo e o rosto do callback
import sys, json
sys.argv_ = sys.argv; d = sys.argv[1]
exec(open('/home/claude/ll/motor/ll.py').read().split('if __name__')[0])
from PIL import ImageDraw
m = Motor(d); R = m.R
tiles = []
for c in R["casos"]:
    big, bg = cena(d, c["n"]); im = big.resize((PW // 3, PH // 3)); dr = ImageDraw.Draw(im)
    for i, (px, py) in enumerate(m.pos(c)):
        X, Y = px * im.width, py * im.height; dr.ellipse([X - 12, Y - 12, X + 12, Y + 12], fill=(255, 255, 255), outline=(0, 0, 0), width=2); dr.text((X - 4, Y - 7), "ABCD"[i], fill=(0, 0, 0))
    ri = "ABCD".index(c["resp"]); fx, fy = c.get("foco", [m.pos(c)[ri][0], c.get("zoom", [0, 0.55])[1]])
    r = c.get("raio", 190) / 1.9 / 3 * 1.9
    dr.ellipse([fx * im.width - 30, fy * im.height - 30, fx * im.width + 30, fy * im.height + 30], outline=(255, 0, 0), width=3)
    dr.rectangle([0, 0, 60, 18], fill=(0, 0, 0)); dr.text((4, 3), f"{c['n']:02d} {c['resp']}", fill=(255, 255, 0))
    tiles.append(im)
W1, H1 = tiles[0].size; cols = 4; rows = (len(tiles) + cols - 1) // cols
G = Image.new("RGB", (W1 * cols, H1 * rows))
for i, t in enumerate(tiles): G.paste(t, ((i % cols) * W1, (i // cols) * H1))
G.save(f"{d}/folha.jpg", quality=80); print(G.size)
