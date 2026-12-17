# uso: pega.sh tc014 → baixa o render, confere, põe vídeo, capas e legenda no envio-wt
set -e; K=$1; cd /home/claude; mkdir -p saida; rm -rf saida/$K
for i in $(seq 1 40); do git clone -q --depth 1 -b saida-$K https://github.com/tavinpz/render-videos saida/$K 2>/dev/null && break; sleep 15; done
cd saida/$K; ls -la; [ -f $K.mp4 ] || cat $K.mp4.part_* > $K.mp4
ffmpeg -v error -i $K.mp4 -c:v copy -af 'aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=48000' -c:a aac -b:a 192k -movflags +faststart -y t.mp4; mv t.mp4 $K.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of csv=p=0 $K.mp4
ffmpeg -hide_banner -i $K.mp4 -af ebur128=peak=true,silencedetect=n=-45dB:d=0.8 -vn -f null - 2>&1 | grep -E "^ +(I|Peak):|silence_duration" | tail -6
ffmpeg -hide_banner -i $K.mp4 -vf blackdetect=d=0.3:pix_th=0.05 -an -f null - 2>&1 | grep black_start || echo "sem quadro preto"
cd /home/claude; python3 - $K <<'PY'
import sys, shutil, hashlib; sys.path.insert(0, '/home/claude')
from PIL import Image
from meta import V
k = sys.argv[1]; m = V[k]; d = '/home/claude/envio-wt/envio/two-childhoods/'; p = m['pid']
shutil.copy(f'/home/claude/saida/{k}/{k}.mp4', d + p + '.mp4'); shutil.copy(f'/home/claude/tc/build/{k}/legenda.en.srt', d + p + '.en.srt')
L = []
for nova, v in zip('abc', m['ord']):
    f = f'{p}-capa-{nova}.jpg'; Image.open(f"/home/claude/qa/{m['ep']}_{v}.png").convert('RGB').save(d + f, quality=92); L.append(f"('two-childhoods/{f}','{hashlib.sha256(open(d + f, 'rb').read()).hexdigest()}')")
print('insert into videos_envio(caminho, sha256) values ' + ', '.join(L) + ' on conflict do nothing;')
PY
