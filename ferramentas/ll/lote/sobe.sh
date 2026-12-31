#!/bin/bash
# sobe.sh "msg" arquivo...: põe arquivos em envio/liar-lineup do ramo envio-videos, sempre em cima da ponta atual
set -e; cd /home/claude/envio-wt; M=$1; shift
for t in 1 2 3 4; do git fetch -q --depth 1 --filter=blob:none origin envio-videos; git reset -q --hard FETCH_HEAD; mkdir -p envio/liar-lineup; for f in "$@"; do cp "$f" envio/liar-lineup/; git add --sparse envio/liar-lineup/$(basename "$f"); done; git diff --cached --stat | tail -1; git commit -qm "$M" || true; git push -q origin HEAD:envio-videos && { echo ok; exit 0; }; sleep 4; done; exit 1
