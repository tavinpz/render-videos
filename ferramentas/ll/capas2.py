#!/usr/bin/env python3
"""Capas do Liar Lineup a partir da cena real (doc 146): cena recortada e grande embaixo da faixa, letras acima das cabeças,
nada cobrindo rosto, canto inferior direito livre. capas.json: {"capas":[{"cena":1,"box":[x0,y0,larg],"faixa":[a,b],"letras":[[x,y],...],"titulo":..}]}
box em fração da imagem 16:9 (altura sai da proporção); letras em fração da imagem original. Uso: capas2.py <dir>"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fontes", "Anton-Regular.ttf"); W, H, BH = 1280, 720, 132
def capa(d, c, saida):
    im = Image.open(f"{d}/cenas/{c['cena']:02d}.jpg").convert("RGB"); w, h = im.size; x0, y0, lw = c["box"]
    bw = lw * w; bh = bw * (H - BH) / W; X0, Y0 = x0 * w, min(y0 * h, h - bh)
    sc = im.crop((int(X0), int(Y0), int(X0 + bw), int(Y0 + bh))).resize((W, H - BH), Image.LANCZOS)
    sc = ImageEnhance.Color(sc).enhance(1.15); sc = ImageEnhance.Contrast(sc).enhance(1.05)
    o = Image.new("RGB", (W, H)); o.paste(sc, (0, BH)); dr = ImageDraw.Draw(o)
    for y in range(BH): k = y / BH; dr.line([(0, y), (W, y)], fill=(int(228 - 45 * k), int(26 - 8 * k), int(30 - 10 * k)))
    dr.rectangle([0, BH - 6, W, BH], fill=(0, 0, 0)); a, b = c["faixa"]; s = 112
    while True:
        f = ImageFont.truetype(AQ, s); tw = dr.textlength(a + " " + b, font=f)
        if tw < W - 50 or s < 50: break
        s -= 2
    x = (W - tw) / 2; y = BH / 2 - 4
    dr.text((x, y), a, font=f, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0), anchor="lm")
    dr.text((x + dr.textlength(a + " ", font=f), y), b, font=f, fill=(255, 222, 30), stroke_width=6, stroke_fill=(0, 0, 0), anchor="lm")
    fl = ImageFont.truetype(AQ, 50)
    for i, (px, py) in enumerate(c["letras"]):
        X = (px * w - X0) / bw * W; Y = max(BH + 42, BH + (py * h - Y0) / bh * (H - BH)); r = 36
        dr.ellipse([X - r, Y - r, X + r, Y + r], fill=(255, 222, 30), outline=(0, 0, 0), width=5); dr.text((X, Y + 2), "ABCD"[i], font=fl, fill=(0, 0, 0), anchor="mm")
    o.save(saida, quality=93)
d = sys.argv[1]
for i, c in enumerate(json.load(open(f"{d}/capas.json"))["capas"], 1): capa(d, c, f"{d}/capa{i}.jpg"); print(f"{d}/capa{i}.jpg")
