import sys
from PIL import Image, ImageDraw, ImageFont
# grade: linha 1 = 3 capas reais do modelo/hospedeiros; linha 2 = nossas 3 capas; tamanho de miniatura de celular (~360x202)
ref = Image.open('/home/claude/tc/refs/insomniac_grid.jpg').convert('RGB')
hosts = Image.open('/home/claude/tc/refs/hosts_grid.jpg').convert('RGB')
def tile(img, c, r): return img.crop((c*480, r*270, c*480+480, r*270+270))
refs = {'ins_parents': tile(ref,0,0), 'ins_dads': tile(ref,1,0), 'ins_birth': tile(ref,2,0), 'ins_dark': tile(ref,0,1), 'ins_toxic': tile(ref,1,1),
        'tavie_strict': tile(hosts,0,0), 'tavie_mom': tile(hosts,1,0), 'raised_gta': tile(hosts,2,0), 'kid_golden': tile(hosts,0,1), 'xolu_parent': tile(hosts,1,1), 'nosso_6parents': tile(hosts,2,1)}
def grade(nossas, modelos, saida, legendas):
    w, h, p = 360, 202, 14
    cols = max(len(nossas), len(modelos))
    G = Image.new('RGB', (cols*(w+p)+p, 2*(h+p)+p+70), '#0F0F0F')
    d = ImageDraw.Draw(G)
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    except: f = ImageFont.load_default()
    for i, m in enumerate(modelos): G.paste(refs[m].resize((w, h)), (p + i*(w+p), p+24)); d.text((p + i*(w+p), p), m, fill='#BBBBBB', font=f)
    for i, n in enumerate(nossas): G.paste(Image.open(n).convert('RGB').resize((w, h)), (p + i*(w+p), 2*p + h + 60)); d.text((p + i*(w+p), 2*p+h+34), legendas[i], fill='#FFD54A', font=f)
    G.save(saida, quality=92)
if __name__ == '__main__':
    ep = sys.argv[1]; mods = sys.argv[2].split(','); legs = sys.argv[3].split('|')
    grade([f'/home/claude/tc/out/{ep}_{v}.png' for v in 'abc'], mods, f'/home/claude/tc/out/grade_{ep}.jpg', legs)
