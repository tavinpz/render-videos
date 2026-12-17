set -e; cd /home/claude/render-videos; ID=$1; V=$2
mkdir -p public/tc/$V; cp /home/claude/tc/build/$ID/{tempos.json,mix.m4a} public/tc/$V/
printf '20\nTC3Video tc/%s\nhq 720\n# 17-12\n' $V > fila/$ID.txt
git add public/tc/$V fila/$ID.txt src ferramentas; BASE=$(git rev-parse HEAD); git commit -qm "Two Childhoods $ID"
git fetch -q --depth 20 origin main; git rebase -q --onto origin/main $BASE; git push -q origin HEAD:main 2>&1 | tail -2; git log -1 --format='%h %s'; git diff HEAD~1 --stat | tail -1
