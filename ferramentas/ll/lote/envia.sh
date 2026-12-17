#!/bin/bash
# envia.sh <id> <NN>: push do vídeo e das capas no ramo envio-videos
cd /home/claude/envio-wt; git add envio/liar-lineup/$1.mp4 envio/liar-lineup/ll0$2-capa*.jpg && git commit -qm "liar-lineup: $1"
for k in 1 2 3 4; do git fetch -q --depth=20 origin envio-videos && git rebase -q FETCH_HEAD && git -c push.negotiate=true -c http.postBuffer=157286400 push -q origin HEAD:envio-videos && break; sleep 5; done
git status -sb | head -1; sleep 5; curl -sI https://raw.githubusercontent.com/tavinpz/tavindigial/envio-videos/envio/liar-lineup/$1.mp4 | grep -iE "^HTTP|content-length"
