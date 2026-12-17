"""Short de corte v3 (Two Childhoods): painel 16:9 sobre fundo desfocado, gancho no topo, legenda de 2 linhas
embaixo do painel (nao cobre a cena), cartao final. Texto todo dentro da area segura (x 110-910, y 290-1250).
uso: python3 short3.py cfg.json [--still t1,t2]   cfg: src, words, trechos [[ini,fim],..], topo [[txt,cor]..], fim, saida"""
import json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
W, H, CX, LARG = 1080, 1920, 510, 790
ANTON = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
INTER = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FOL = '/home/claude/sons/soft-sounds/sounds/foley/'
CORES = {'branco': (255, 255, 255), 'amarelo': (255, 214, 0), 'vermelho': (255, 59, 48)}
YV, HV = 512, 608
FD = 2.6

def cabe(d, txt, arq, tam, larg=LARG):
    while True:
        f = ImageFont.truetype(arq, tam)
        if d.textlength(txt, font=f) <= larg: return f
        tam -= 2

def escreve(d, txt, cor, y, arq, tam, st):
    f = cabe(d, txt, arq, tam)
    d.text((CX, y), txt, font=f, fill=CORES[cor], anchor='mt', stroke_width=st, stroke_fill=(0, 0, 0))
    b = d.textbbox((CX, y), txt, font=f, anchor='mt', stroke_width=st)
    return b[3]

def main(c):
    sai = c['saida']; nome = os.path.splitext(os.path.basename(sai))[0]; tmp = f'/tmp/{nome}'; os.makedirs(tmp, exist_ok=True)
    tr = c['trechos']; D = sum(b - a for a, b in tr); T = D + FD
    pal = []; off = 0
    for a, b in tr:
        for w in json.load(open(c['words'])):
            if w['start'] >= a - .03 and w['end'] <= b + .12: pal.append((w['word'], w['start'] - a + off, w['end'] - a + off))
        off += b - a
    # legendas: blocos curtos, quebra em pontuacao
    blocos, cur = [], []
    for w in pal:
        cur.append(w); tx = ' '.join(x[0] for x in cur)
        if w[0][-1] in '.?!,' and len(tx) > 9 or w[0][-1] in '.?!' or len(tx) >= 26: blocos.append(cur); cur = []
    if cur: blocos.append(cur)
    legs = []
    for i, b in enumerate(blocos):
        t0 = b[0][1]; t1 = blocos[i + 1][0][1] if i + 1 < len(blocos) else D
        legs.append((max(t0, 0), min(t1, b[-1][2] + .8), ' '.join(x[0] for x in b)))
    ent = []; n = 0
    def png(im, k, dur=T):
        nonlocal n
        p = f'{tmp}/{k}.png'; im.save(p); ent.extend(['-loop', '1', '-framerate', '30', '-t', f'{dur}', '-i', p]); n += 1; return n - 1
    for a, b in tr: ent.extend(['-ss', f'{a}', '-t', f'{b - a}', '-i', c['src']]); n += 1
    k = len(tr); fil = []
    for i in range(k): fil.append(f'[{i}:v]setpts=PTS-STARTPTS,fps=30[p{i}];[{i}:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={tr[i][1]-tr[i][0]-.08}:d=0.08[q{i}]')
    fil.append(''.join(f'[p{i}][q{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=1[vv][aa]')
    fil.append(f'[vv]tpad=stop_mode=clone:stop_duration={FD},split[a][b]')
    fil.append(f'[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=12:2,eq=brightness=-0.22,scale={W}:{H}[bg]')
    fil.append(f"[b]scale={W}:{HV}[fg];[bg][fg]overlay=0:{YV}[v0]")
    g = Image.new('RGBA', (W, H), (0,) * 4); d = ImageDraw.Draw(g); y = 296
    for t, cor in c['topo']: y = escreve(d, t, cor, y, ANTON, c.get('tam', 92), 7) + 8
    assert y <= YV + 6, y
    fil.append(f"[v0][{png(g, 'g')}:v]overlay=0:0:enable='lt(t,{D})'[v1]")
    b = Image.new('RGBA', (W, 10), (255, 214, 0, 255))
    fil.append(f"[v1][{png(b, 'b')}:v]overlay=x='-{W}+{W}*t/{D}':y={YV + HV}:enable='lt(t,{D})'[l0]")
    for i, (a, z, tx) in enumerate(legs):
        im = Image.new('RGBA', (W, 110), (0,) * 4); escreve(ImageDraw.Draw(im), tx, 'branco', 20, INTER, 58, 6)
        fil.append(f"[l{i}][{png(im, f'l{i}')}:v]overlay=0:1136:enable='gte(t,{a:.3f})*lt(t,{z:.3f})'[l{i + 1}]")
    e = Image.new('RGBA', (W, H), (0, 0, 0, 190)); d = ImageDraw.Draw(e); y = 560
    for t, cor, tam, f in c['fim']: y = escreve(d, t, cor, y, ANTON if f == 'anton' else INTER, tam, 5) + 34
    fil.append(f"[{png(e, 'e')}:v]fade=t=in:st={D}:d=0.2:alpha=1[ee];[l{len(legs)}][ee]overlay=0:0:enable='gte(t,{D})',format=yuv420p[v]")
    rot = [f'[o]']; fil.append(f'[aa]afade=t=out:st={D - .25}:d=0.25,apad=whole_dur={T}[o]')
    for arq, t0, db in [('whoosh-2.mp3', 0, -10), ('whoosh-3.mp3', D - .1, -6)]:
        ent.extend(['-i', FOL + arq]); ms = int(t0 * 1000)
        fil.append(f'[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{n}]'); rot.append(f'[s{n}]'); n += 1
    fil.append(''.join(rot) + f'amix=inputs={len(rot)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.8:LRA=11,aresample=48000[au]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + ent + ['-filter_complex', ';'.join(fil), '-map', '[v]', '-map', '[au]', '-t', f'{T}', '-r', '30',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', sai], check=True)
    print('ok', sai, round(T, 2))

if __name__ == '__main__': main(json.load(open(sys.argv[1])))
