# Voz Qwen3-TTS (Apache 2.0) em CPU: desenha uma voz por descrição e narra todas as falas com ela.
# uso: python3 ferramentas/qwen_voz.py <pasta em public com roteiro.json> <saida>
import json, sys, os, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
pasta, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
R = json.load(open(f'public/{pasta}/roteiro.json'))
falas = R['falas']
inst = R.get('voz_instrucao') or 'Voz masculina brasileira, cerca de 35 anos, narrador de documentário e de comercial de TV. Timbre grave e caloroso, dicção clara, fala natural e envolvente, ritmo firme, com sorriso na voz. Português do Brasil, sotaque neutro de São Paulo.'
ref_text = R.get('voz_ref') or 'Olá, tudo bem? Hoje eu vou te contar uma história curiosa, sobre uma marca que todo brasileiro conhece.'
torch.set_num_threads(os.cpu_count() or 4); t0 = time.time()
d = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
print('linguas', d.get_supported_languages() if hasattr(d, 'get_supported_languages') else '?', flush=True)
ref, sr = d.generate_voice_design(text=ref_text, language='Portuguese', instruct=inst)
sf.write(f'{out}/ref.wav', ref[0], sr); print('ref', round(len(ref[0]) / sr, 1), 's em', round(time.time() - t0), 's', flush=True); del d
c = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32)
p = c.create_voice_clone_prompt(ref_audio=(ref[0], sr), ref_text=ref_text)
rel = []
for i, f in enumerate(falas):
    t1 = time.time(); w, sr = c.generate_voice_clone(text=f['txt'], language='Portuguese', voice_clone_prompt=p)
    sf.write(f'{out}/f{i:02d}.wav', w[0], sr); rel.append({'i': i, 'dur': round(len(w[0]) / sr, 2), 'seg': round(time.time() - t1)}); print(rel[-1], flush=True)
json.dump({'modelo': 'Qwen3-TTS-12Hz-1.7B (VoiceDesign + Base)', 'instrucao': inst, 'falas': rel}, open(f'{out}/relatorio.json', 'w'), ensure_ascii=False, indent=1)
