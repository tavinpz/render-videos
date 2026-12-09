# Two Childhoods v3 ("every type of X"), 09/12/2026

Motor: `src/tc3/Video.tsx` (composição `TC3Video`) e `src/tc3/Thumb.tsx` (`TC3Thumb`, props `ep` + `v` = a|b|c).
Roteiro em beats: `ep_<pauta>.py` (BEATS com a fala + o que aparece na tela; META; FIM).

Fluxo:
1. `pip install kokoro-onnx soundfile`; baixar `kokoro-v1.0.onnx` e `voices-v1.0.bin` dos releases do GitHub `thewh1teagle/kokoro-onnx` (model-files-v1.0) para `/home/claude/kok/`.
2. `python3 tc3_build.py ep_x --ate 45` → teste curto; sem `--ate` = vídeo inteiro. Voz af_heart, velocidade 0,82 (~2,85 palavras/s), trilha de piano sintetizada com preenchimento dos vãos (0 buracos), efeitos (pop/whoosh/ding/thud), −14 LUFS.
   Saída em `/home/claude/tc/build/<id>/`: tempos.json, mix.m4a, words.json, roteiro.txt, legenda.en.srt.
3. Copiar tempos.json + mix.m4a para `public/tc/vNN/`, criar `fila/<id>.txt` com `20` / `TC3Video tc/vNN` / `hq 720` e dar push na main → saída no ramo `saida-<id>` (~80 MB para 12–13 min).
4. `formula_viral.py nota --canal two-childhoods ...` (nota ≥ 80) e `grade.py` (capas ao lado do modelo).

Regras do formato: dor do título até 8 s; nada de cartão de estudo (chip pequeno + fonte no rodapé por cima da cena); corte a cada ≤ 3,1 s; câmera sempre andando; cada tipo = frase do pai/mãe → cena da infância → estudo falado → o adulto aos 30 → "try this"; virada no último tipo; CTA só depois de 85%.
