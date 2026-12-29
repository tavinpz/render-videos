"""Monta o MP4 final: quadros + texto fixo + legendas + som. uso: final.py [saida.mp4]"""
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = "/home/claude/chinelo"; W, H = 1080, 1920
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
OUT = sys.argv[1] if len(sys.argv) > 1 else f"{D}/out/chinelo-reserva-teste.mp4"


def card(lines, size, fill, cy, stroke=7, name="x"):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); f = ImageFont.truetype(FONT, size); lh = int(size * 1.22)
    y0 = cy - lh * len(lines) // 2
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for i, l in enumerate(lines):
        w = ds.textlength(l, font=f); assert w <= 800, (l, w)
        ds.text(((W - w) / 2, y0 + i * lh + 5), l, font=f, fill=(0, 0, 0, 150), stroke_width=stroke + 2, stroke_fill=(0, 0, 0, 150))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        w = d.textlength(l, font=f); d.text(((W - w) / 2, y0 + i * lh), l, font=f, fill=fill, stroke_width=stroke, stroke_fill=(12, 12, 12, 255))
    p = f"{D}/out/ov_{name}.png"; im.save(p); return p


WH, YE = (255, 255, 255, 255), (255, 214, 64, 255)
hook = card(["A primeira vez que você", "segura o chinelo", "da sua mãe"], 58, WH, 392, 6, "hook")
SUBS = [  # inicio, fim, linhas, cor
    (0.0, 1.2, ["Vem cá, moleque!"], WH), (1.35, 2.4, ["Opa! Segurei."], YE), (2.55, 4.25, ["Você segurou", "o meu chinelo?"], WH),
    (4.55, 5.62, ["Nove meses", "na barriga!"], WH), (5.62, 6.85, ["Trinta horas", "de parto!"], WH), (6.95, 8.9, ["Pra hoje você segurar", "a minha mão?!"], WH),
    (9.0, 11.32, ["Eu lavei a tua cueca", "até os vinte e cinco!"], WH), (11.45, 13.3, ["Eu vou contar tudo", "pro teu pai!"], WH),
    (13.65, 15.68, ["Mãe, eu tenho", "trinta e dois anos."], YE), (15.85, 17.78, ["E eu tenho um", "chinelo reserva."], WH),
]
ins = ["-framerate", "30", "-i", f"{D}/frames/%05d.jpg", "-i", f"{D}/out/mix.wav", "-i", hook]
fc = ["[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,vignette=PI/5.5,noise=alls=3:allf=t,eq=saturation=1.06:contrast=1.03[b0]", "[b0][2:v]overlay=0:0[b1]"]
last = "b1"
for i, (a, b, lines, col) in enumerate(SUBS):
    p = card(lines, 54, col, 1188, 7, f"s{i}"); ins += ["-i", p]
    fc.append(f"[{last}][{3 + i}:v]overlay=0:0:enable='between(t,{a},{b})'[c{i}]"); last = f"c{i}"
fc.append("[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]")
cmd = ["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(fc), "-map", f"[{last}]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-b:v", "8500k", "-maxrate", "11M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", "18", "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True); print("ok", OUT)
