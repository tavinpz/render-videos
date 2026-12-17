import sys, json; sys.path.insert(0,'/home/claude/render-videos/ferramentas/ll'); import ll, som
d='/home/claude/render-videos/public/ll/'+sys.argv[1]; R=json.load(open(d+'/roteiro.json')); P=json.load(open(d+'/plano.json')); som.mixar(d,R,P['tl'],P['voz'],P['dur'],ll.wav_load)
