# Teste de vozes Qwen3-TTS (Apache 2.0) em CPU: uma voz por job, mesmo texto. uso: qwen_teste.py <k> <saida>
import json, sys, os, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
k, out = int(sys.argv[1]), sys.argv[2]; os.makedirs(out, exist_ok=True)
F = json.load(open('public/td/v7/roteiro.json'))['falas']; falas = [F[i]['txt'] for i in (0, 1, 2, 5, 6)]
REF = 'Olá, tudo bem? Hoje eu vou te contar uma história curiosa, sobre uma marca que todo brasileiro conhece. E no final, você vai entender por que ela deu tão certo.'
V = [
 ('custom', 'ryan', 'Speak as an elderly man in his sixties with a very deep, low, slightly gravelly voice. Slow, calm and weighty motivational narration, with confident pauses.'),
 ('custom', 'uncle_fu', 'Speak as an elderly man in his sixties with a very deep, low, slightly gravelly voice. Slow, calm and weighty motivational narration, with confident pauses.'),
 ('custom', 'aiden', 'Speak as an elderly man in his sixties with a very deep, low, slightly gravelly voice. Slow, calm and weighty motivational narration, with confident pauses.'),
 ('custom', 'ryan', 'Voz de homem mais velho, uns sessenta anos, bem grave e um pouco rouca. Narração de vídeo de motivação: lenta, calma, com peso e pausas.'),
 ('design', 'velho grave EN', 'Elderly Brazilian man, 65 years old. Bass voice, very low pitch, deep, warm and slightly husky. Slow, calm, wise motivational-speech narrator with dramatic pauses. Brazilian Portuguese.'),
 ('design', 'velho grave PT', 'Homem idoso brasileiro, 65 anos. Voz de baixo, tom muito grave, profunda, rouca e pausada. Narrador de vídeo de motivação, sábio e calmo, fala devagar. Português do Brasil.'),
]
tipo, nome, inst = V[k]; torch.set_num_threads(os.cpu_count() or 4); rel = {'k': k, 'tipo': tipo, 'nome': nome, 'instrucao': inst, 'falas': []}
if tipo == 'design':
    d = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
    ref, sr = d.generate_voice_design(text=REF, language='Portuguese', instruct=inst); sf.write(f'{out}/ref.wav', ref[0], sr); del d
    c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32)
    p = c.create_voice_clone_prompt(ref_audio=(ref[0], sr), ref_text=REF)
    gen = lambda t: c.generate_voice_clone(text=t, language='Portuguese', voice_clone_prompt=p)
else:
    c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', device_map='cpu', dtype=torch.float32)
    sp = list(c.get_supported_speakers()) if hasattr(c, 'get_supported_speakers') else []; print('speakers', sp, flush=True)
    m = [s for s in sp if s.lower() == nome.lower()]; spk = m[0] if m else (sp[k % len(sp)] if sp else nome); rel['speaker'] = spk; rel['speakers'] = sp
    gen = lambda t: c.generate_custom_voice(text=t, language='Portuguese', speaker=spk, instruct=inst)
for i, t in enumerate(falas):
    t1 = time.time(); w, sr = gen(t); sf.write(f'{out}/f{i:02d}.wav', w[0], sr); rel['falas'].append({'i': i, 'dur': round(len(w[0]) / sr, 2), 'seg': round(time.time() - t1)}); print(rel['falas'][-1], flush=True)
json.dump(rel, open(f'{out}/relatorio.json', 'w'), ensure_ascii=False, indent=1)
