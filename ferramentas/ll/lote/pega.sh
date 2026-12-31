#!/bin/bash
# pega.sh <id> <nn>: baixa a saída do render, confere e faz o arquivo do painel (<92 MB)
set -e; cd /home/claude; rm -rf s$2; git clone -q --depth 1 --single-branch -b saida-$1 https://github.com/tavinpz/render-videos s$2; git -C s$2 log -1 --format='saida: %s | %cd'
cat s$2/$1.mp4.part_0* > ll/$1-hq.mp4; [ "$(sha256sum ll/$1-hq.mp4 | cut -c1-64)" = "$(head -1 s$2/sha256.txt | cut -c1-64)" ] && echo sha ok
cd ll; python3 - <<P
import json,subprocess
a=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$1-hq.mp4'],capture_output=True,text=True).stdout); b=json.load(open('/home/claude/render-videos/public/ll/$1/plano.json'))['dur']; print('duração',a,'plano',b); assert abs(a-b)<.2
P
ffmpeg -nostats -i $1-hq.mp4 -vf blackdetect=d=0.1 -af silencedetect=n=-45dB:d=1,ebur128=peak=true -f null - 2>&1 | grep -E 'black_start|silence_start|^ +I:|Peak:' | tail -6
ffmpeg -v error -y -i $1-hq.mp4 -vf "select='not(mod(n,1230)-600)',scale=384:-1,tile=5x5" -frames:v 1 qa$2.jpg
ffmpeg -v error -y -i $1-hq.mp4 -c:v libx264 -preset faster -b:v 620k -maxrate 1300k -bufsize 2600k -c:a aac -b:a 160k -movflags +faststart $1.mp4; ls -la $1.mp4
