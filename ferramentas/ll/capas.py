#!/usr/bin/env python3
"""Capas do Liar Lineup no molde dos hospedeiros (Brain Quiz, s quiz, Pickurry):
cena ilustrada + faixa vermelha no topo com a pergunta (fim em amarelo) + letras A–D sobre os suspeitos.
Uso: python3 capas.py <dir>   (lê capas.json e capas/img1..3.png; grava capa1..3.jpg 1280x720)
Também: python3 capas.py grade <dir> <refs_dir> <ids...>  -> grade_capas.jpg (nossas 3 ao lado das do modelo, tamanho de celular)
"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
GF = "/usr/share/fonts/truetype/google-fonts"
ANTON = f"{GF}/ofl/anton/Anton-Regular.ttf"
W, H = 1280, 720

def capa(img, faixa, letras=None, saida="capa.jpg"):
    im = Image.open(img).convert("RGB"); w, h = im.size; r = W / H
    if w / h > r: nw = int(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / r); im = im.crop((0, 0, w, nh))
    im = im.resize((W, H), Image.LANCZOS)
    dr = ImageDraw.Draw(im); BH = 118
    for y in range(BH):
        k = y / BH; dr.line([(0, y), (W, y)], fill=(int(225 - 50 * k), int(28 - 10 * k), int(30 - 10 * k)))
    dr.rectangle([0, BH - 6, W, BH], fill=(0, 0, 0))
    a, b = faixa; s = 96
    while True:
        f = ImageFont.truetype(ANTON, s)
        tw = dr.textlength(a + " " + b, font=f)
        if tw < W - 60 or s < 50: break
        s -= 4
    x = (W - tw) / 2
    dr.text((x, BH / 2 - 2), a, font=f, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0), anchor="lm")
    dr.text((x + dr.textlength(a + " ", font=f), BH / 2 - 2), b, font=f, fill=(255, 220, 30), stroke_width=6, stroke_fill=(0, 0, 0), anchor="lm")
    if letras:
        fl = ImageFont.truetype(ANTON, 52)
        for i, (px, py) in enumerate(letras):
            X, Y = px * W, py * H
            dr.ellipse([X - 36, Y - 36, X + 36, Y + 36], fill=(255, 220, 30), outline=(0, 0, 0), width=5)
            dr.text((X, Y + 2), "ABCD"[i], font=fl, fill=(0, 0, 0), anchor="mm")
    im.save(saida, quality=92)
    return saida

def grade(d, refs, ids):
    tw, th = 360, 203  # miniatura de celular
    ours = [f"{d}/capa{i}.jpg" for i in (1, 2, 3)]
    theirs = [f"{refs}/v_{v}.jpg" for v in ids if os.path.exists(f"{refs}/v_{v}.jpg")][:5]
    cols = 4; tiles = ours + theirs
    rows = (len(tiles) + cols - 1) // cols
    G = Image.new("RGB", (cols * (tw + 16) + 16, rows * (th + 46) + 60), (15, 15, 15)); dr = ImageDraw.Draw(G)
    f = ImageFont.truetype(ANTON, 22)
    dr.text((16, 16), "AMARELO = NOSSAS 3 CAPAS · resto = modelos que estouraram", font=f, fill=(255, 220, 30))
    for i, p in enumerate(tiles):
        im = Image.open(p).convert("RGB"); w, h = im.size; c = im.crop((0, (h - w * 9 // 16) // 2, w, (h - w * 9 // 16) // 2 + w * 9 // 16)).resize((tw, th))
        x, y = 16 + (i % cols) * (tw + 16), 50 + (i // cols) * (th + 46)
        G.paste(c, (x, y))
        if i < 3: dr.rectangle([x - 4, y - 4, x + tw + 4, y + th + 4], outline=(255, 220, 30), width=4)
        dr.text((x, y + th + 8), (f"NOSSA {i+1}" if i < 3 else os.path.basename(p)[2:-4]), font=f, fill=(230, 230, 230))
    G.save(f"{d}/grade_capas.jpg", quality=90)
    return f"{d}/grade_capas.jpg"

if __name__ == "__main__":
    if sys.argv[1] == "grade": print(grade(sys.argv[2], sys.argv[3], sys.argv[4:]))
    else:
        d = sys.argv[1]; C = json.load(open(f"{d}/capas.json"))
        for i, c in enumerate(C["capas"], 1):
            print(capa(f"{d}/capas/img{i}.png", c["faixa"], c.get("letras"), f"{d}/capa{i}.jpg"))
