#!/bin/bash
# dispara.sh <id>: sobe os arquivos do vídeo e dispara o render
cd /home/claude/render-videos; I=$1
git add ferramentas/ll public/ll/$I/{roteiro,falas,plano,capas}.json public/ll/$I/mix.m4a public/ll/$I/cenas public/ll/$I/capa*.jpg && git commit -qm "$I: cenas, voz e mixagem"
printf '20\n\n' > fila-ll/$I.txt; [ -n "$2" ] && echo "# $2" >> fila-ll/$I.txt
git add fila-ll/$I.txt && git commit -qm "render $I"
for k in 1 2 3 4; do git fetch -q --depth=30 origin main && git rebase -q --autostash FETCH_HEAD && git push -q origin HEAD:main && break; sleep 5; done; git log --oneline -2; git status -sb | head -1
