import sys, glob
from PIL import Image, ImageDraw
d, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sorted(glob.glob(f'/home/claude/qa/{d}/*.jpg')); h = w * 9 // 16; por = int(sys.argv[4]) if len(sys.argv) > 4 else 48
for p in range(0, len(fs), por):
    L = fs[p:p + por]; G = Image.new('RGB', (cols * (w + 4), -(-len(L) // cols) * (h + 4)), '#222')
    for i, f in enumerate(L):
        im = Image.open(f).resize((w, h)); ImageDraw.Draw(im).text((4, h - 13), str(p + i), fill='#f0f', stroke_width=2, stroke_fill='white'); G.paste(im, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
    G.save(f'/home/claude/qa/{d}_{p // por}.jpg', quality=85)
