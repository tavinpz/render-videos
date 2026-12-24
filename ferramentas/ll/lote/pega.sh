#!/bin/bash
# pega.sh <id> <NN>: baixa a saída do render, confere e coloca no envio (vídeo do painel + partes em qualidade cheia)
set -e; I=$1; N=$2; cd /home/claude; rm -rf saida$N; git clone -q --depth 1 -b saida-$I https://github.com/tavinpz/render-videos saida$N
git -C saida$N log -1 --format=%s; cat saida$N/$I.mp4.part_* > saida$N/full.mp4; sha256sum saida$N/full.mp4 | cut -c1-16; head -1 saida$N/sha256.txt | cut -c1-16
ffmpeg -v error -y -i render-videos/public/ll/$I/mix.wav -af "lowpass=f=16000,volume=${GANHO:-0}dB,alimiter=limit=0.7:level=false" -c:a aac -b:a 256k saida$N/a.m4a   # pico real abaixo de -1 dB
for f in full ${I}_yt; do ffmpeg -v error -y -i saida$N/$f.mp4 -i saida$N/a.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart saida$N/t.mp4 && mv saida$N/t.mp4 saida$N/$f.mp4; done
ffprobe -v error -show_entries format=duration,size -of csv=p=0 saida$N/full.mp4; ffprobe -v error -show_entries format=duration,size -of csv=p=0 saida$N/${I}_yt.mp4
ffmpeg -nostats -i saida$N/full.mp4 -vn -af "ebur128=peak=true,silencedetect=-40dB:d=0.7" -f null - 2>&1 | grep -E "silence_start|^    I:|^    Peak:"
python3 - <<P
import json,subprocess
P=json.load(open('/home/claude/render-videos/public/ll/$I/plano.json')); T=[1,5]+[s['tt']+2.6 for s in P['tl'] if s['tipo']=='caso']+[P['tl'][-1]['t0']+10]
from PIL import Image
W=Image.new('RGB',(7*320,4*180))
for j,t in enumerate(T[:28]):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i','saida$N/full.mp4','-frames:v','1','-vf','scale=320:180','/tmp/q.png'],check=True); W.paste(Image.open('/tmp/q.png'),((j%7)*320,(j//7)*180))
W.save('/home/claude/ll/qa_$N.jpg',quality=88)
P
W=/home/claude/envio-wt/envio/liar-lineup; cp saida$N/${I}_yt.mp4 $W/$I.mp4; for i in 1 2 3; do cp render-videos/public/ll/$I/capa$i.jpg $W/ll0$N-capa$i.jpg; done; python3 /home/claude/render-videos/ferramentas/ll/lote/ficha.py $I | tail -1
