# Voz Qwen3-TTS (Apache 2.0) em CPU. uso: python3 ferramentas/qwen_voz.py <pasta em public com roteiro.json> <saida> [json da voz]
# voz pronta:   {"tipo":"custom","speaker":"ryan","instruct":"..."}
# voz guardada:  {"tipo":"clone","nome":"velho-grave"}
# voz desenhada: {"tipo":"design","instruct":"..."}  (desenha por descrição e narra clonando essa voz)
import json, sys, os, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
pasta, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
R = json.load(open(f'public/{pasta}/roteiro.json')); falas = R['falas']
VZ = json.loads(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].strip() else (R.get('voz') or {'tipo': 'custom', 'speaker': 'ryan', 'instruct': 'Narrador de documentário, fala natural, envolvente e confiante.'})
ref_text = 'Olá, tudo bem? Hoje eu vou te contar uma história curiosa, sobre uma marca que todo brasileiro conhece. E no final, você vai entender por que ela deu tão certo.'
torch.set_num_threads(os.cpu_count() or 4)
if VZ['tipo'] == 'design':
    d = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
    ref, sr = d.generate_voice_design(text=ref_text, language='Portuguese', instruct=VZ['instruct']); sf.write(f'{out}/ref.wav', ref[0], sr); del d
    c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32)
    p = c.create_voice_clone_prompt(ref_audio=(ref[0], sr), ref_text=ref_text)
    gen = lambda t: c.generate_voice_clone(text=t, language='Portuguese', voice_clone_prompt=p)
elif VZ['tipo'] == 'clone':  # voz já desenhada e guardada em vozes/<nome>.wav: a mesma em todos os vídeos
    c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32)
    p = c.create_voice_clone_prompt(ref_audio=f"vozes/{VZ['nome']}.wav", ref_text=VZ.get('ref_text', ref_text))
    gen = lambda t: c.generate_voice_clone(text=t, language='Portuguese', voice_clone_prompt=p)
else:
    c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', device_map='cpu', dtype=torch.float32)
    gen = lambda t: c.generate_custom_voice(text=t, language='Portuguese', speaker=VZ['speaker'], instruct=VZ.get('instruct', ''))
rel = []
for i, f in enumerate(falas):
    t1 = time.time(); w, sr = gen(f['txt'])
    if len(w[0]) / sr < 0.25 * len(f['txt']) / 16: w, sr = gen(f['txt'])  # fala curta demais: tenta de novo
    sf.write(f'{out}/f{i:02d}.wav', w[0], sr); rel.append({'i': i, 'dur': round(len(w[0]) / sr, 2), 'seg': round(time.time() - t1)}); print(rel[-1], flush=True)
json.dump({'modelo': 'Qwen3-TTS-12Hz-1.7B', 'voz': VZ, 'falas': rel}, open(f'{out}/relatorio.json', 'w'), ensure_ascii=False, indent=1)
