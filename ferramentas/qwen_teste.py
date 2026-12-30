# Teste de vozes Qwen3-TTS (Apache 2.0) em CPU: uma voz por job, mesmo texto. uso: qwen_teste.py <k> <saida>
import json, sys, os, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
k, out = int(sys.argv[1]), sys.argv[2]; os.makedirs(out, exist_ok=True)
F = json.load(open('public/td/v7/roteiro.json'))['falas']; falas = [F[i]['txt'] for i in (0, 1, 2, 5, 6)]
REF = 'Olá, tudo bem? Hoje eu vou te contar uma história curiosa, sobre uma marca que todo brasileiro conhece. E no final, você vai entender por que ela deu tão certo.'
V = [
 ('design', 'locutor grave', 'Voz masculina brasileira de locutor profissional de comercial de TV e trailer de cinema, 45 anos. Timbre bem grave, encorpado e aveludado, dicção impecável, ritmo seguro com pausas dramáticas, tom confiante. Português do Brasil, sotaque neutro.'),
 ('design', 'jovem criador', 'Voz masculina brasileira jovem, 26 anos, criador de conteúdo de vídeos curtos. Timbre médio, limpo e brilhante, fala animada, rápida e empolgada, muito natural, como quem conta uma curiosidade para um amigo. Português do Brasil, sotaque de São Paulo.'),
 ('design', 'mulher', 'Voz feminina brasileira, 30 anos, apresentadora e narradora. Timbre médio, quente e claro, fala natural, simpática e segura, com sorriso na voz e boa energia. Português do Brasil, sotaque neutro.'),
 ('design', 'contador de história', 'Voz masculina brasileira, 35 anos, contador de histórias de podcast. Timbre médio grave, relaxado e próximo do microfone, fala conversada, com leve ironia e variação de entonação, nada robótica. Português do Brasil, sotaque neutro.'),
 ('custom', 'Ryan', 'Narrador de documentário, fala natural, envolvente e confiante.'),
 ('custom', 'Aiden', 'Narrador de vídeo curto, fala animada, clara e natural.'),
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
