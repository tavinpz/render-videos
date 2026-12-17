cd /home/claude/ll/shorts
for x in "$@"; do i=${x%%:*}; python3 ../../render-videos/ferramentas/ll/curto.py ../../render-videos/public/ll/${x##*:} $i.json $i.mp4 && python3 regua.py $i.mp4 ${i}_tmp/words.json; done
