#!/bin/bash
# partes.sh <id> <NN>: sobe o vídeo em qualidade cheia (áudio final) em partes de 90 MB no ramo saida-<id>
cd /home/claude/saida$2 && rm -f *.part_* && split -b 90m -d full.mp4 $1.mp4.part_ && sha256sum full.mp4 > sha256.txt && git config user.name Claude && git config user.email noreply@anthropic.com
git rm -q --cached ${1}_yt.mp4 2>/dev/null; git add *.part_* sha256.txt && git commit -qm "$1: audio final, qualidade cheia" && git -c http.postBuffer=157286400 push -q -f origin HEAD:saida-$1 2>&1 | grep -v warning; ls *.part_*; git ls-remote origin saida-$1
