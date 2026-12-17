import json, sys; sys.path.insert(0, '.'); import short3
S = '/home/claude/shorts/'
def fim(a, b): return [[a, 'branco', 84, 'anton'], [b, 'amarelo', 84, 'anton'], ['Full video on the channel', 'branco', 46, 'inter']]
C = {
 'tc014s-the-loop': ('tc014', [[463.80, 490.55]], [['YOU SWORE', 'branco'], ["YOU'D NEVER YELL", 'amarelo']], fim('7 YELLING PARENTS', 'WHICH ONE WAS YOURS?')),
 'tc015s-not-invited': ('tc015', [[0.30, 26.30]], [['THEY ALL WENT', 'branco'], ['WITHOUT YOU', 'vermelho']], fim('7 FAKE FRIENDS', 'WHICH ONE DO YOU HAVE?')),
 'tc016s-broadcaster': ('tc016', [[128.98, 158.95]], [['"PLEASE DON\'T', 'branco'], ['TELL ANYONE"', 'amarelo']], fim("7 PARENTS YOU CAN'T TELL", 'WHICH ONE IS YOURS?')),
 'tc017s-quiet-kid': ('tc017', [[369.70, 378.00], [389.15, 406.75]], [['THE QUIET KID', 'branco'], ['WAS WRONG', 'amarelo']], fim('7 KIDS IN YOUR CLASS', 'WHICH ONE WERE YOU?')),
 'tc018s-no-farm': ('tc018', [[0.30, 21.75]], [['3 LIES YOUR', 'branco'], ['PARENTS TOLD YOU', 'vermelho']], fim('EVERY LIE THEY TOLD', 'WHICH ONE DID YOU GET?')),
}
for k, (v, t, topo, f) in C.items():
    if len(sys.argv) > 1 and sys.argv[1] not in k: continue
    short3.main(dict(src=f'/home/claude/saida/{v}/{v}.mp4', words=f'/home/claude/tc/build/{v}/words.json', trechos=t, topo=topo, fim=f, saida=S + k + '.mp4'))
