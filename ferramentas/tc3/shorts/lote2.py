import sys; sys.path.insert(0, '.'); import short3
S = '/home/claude/shorts/'
def fim(a, b): return [[a, 'branco', 84, 'anton'], [b, 'amarelo', 84, 'anton'], ['Full video on the channel', 'branco', 46, 'inter']]
C = {
 'tc019s-eggs': ('tc019', [[0.30, 26.75]], [['THEY HURT YOU', 'branco'], ['THEN MADE EGGS', 'amarelo']], fim('6 PARENTS LIKE THIS', 'WHICH ONE IS YOURS?')),
 'tc020s-no-spark': ('tc020', [[14.10, 33.22]], [['YOU LEFT', 'branco'], ['THE KIND ONE', 'vermelho']], fim('6 KINDS OF CHILDHOOD', 'WHICH ONE WAS YOURS?')),
}
for k, (v, t, topo, f) in C.items():
    if len(sys.argv) > 1 and sys.argv[1] not in k: continue
    short3.main(dict(src=f'/home/claude/saida/{v}/{v}.mp4', words=f'/home/claude/tc/build/{v}/words.json', trechos=t, topo=topo, fim=f, saida=S + k + '.mp4'))
