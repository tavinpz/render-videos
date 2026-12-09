import json, subprocess, os, urllib.request, io
from PIL import Image
os.makedirs('out/capas', exist_ok=True)
res = {}
for h in ['channel/UCysUS3TjpBLsEPkp0NTV8FA', '@MentourPilot', '@FlyByMax', '@CrewLife']:
    r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', '--playlist-end', '40', '--extractor-args', 'youtubetab:approximate_date', f'https://www.youtube.com/{h}/videos'], capture_output=True, text=True, timeout=200)
    try: d = json.loads(r.stdout)
    except Exception: res[h] = r.stderr[-300:]; continue
    es = [e for e in d.get('entries', []) if e]
    res[h] = {'canal': d.get('channel'), 'inscritos': d.get('channel_follower_count'), 'v': [{'id': e['id'], 't': e.get('title'), 'v': e.get('view_count'), 'dur': e.get('duration'), 'data': e.get('upload_date')} for e in es]}
    for e in es[:16]:
        try:
            raw = urllib.request.urlopen(f"https://i.ytimg.com/vi/{e['id']}/hqdefault.jpg", timeout=20).read()
            im = Image.open(io.BytesIO(raw)).convert('RGB'); w0, h0 = im.size
            im.crop((0, (h0 - w0 * 9 // 16) // 2, w0, (h0 - w0 * 9 // 16) // 2 + w0 * 9 // 16)).save(f"out/capas/{e['id']}.jpg", quality=88)
        except Exception: pass
json.dump(res, open('out/rapido.json', 'w'), ensure_ascii=False, indent=1)
