#!/bin/bash
# dispara6.sh <id>: sobe os dados do vídeo e dispara o render no GitHub (workflow ll), neste ramo
set -e; cd /home/claude/render-videos; I=$1; mkdir -p fila-ll
git add --sparse ferramentas/ll $(ls public/ll/$I/{roteiro,plano,falas,batidas}.json 2>/dev/null) public/ll/$I/mix.m4a public/ll/$I/cenas; git commit -qm "$I: dados" || true
printf '%s\n\n' "${2:-18}" > fila-ll/$I.txt; date >> fila-ll/$I.txt; git add --sparse -f fila-ll/$I.txt; git commit -qm "$I: render"; git push -q origin HEAD; git log -1 --format=%h
