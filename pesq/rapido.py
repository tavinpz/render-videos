import json, subprocess
import os; os.makedirs("out", exist_ok=True)
a = json.load(open('pesq/alvo.json')); out = {'canais': {}, 'videos': {}}
def info(url):
    r = subprocess.run(['yt-dlp', '-J', '--skip-download', '--no-playlist', url], capture_output=True, text=True, timeout=120)
    try: return json.loads(r.stdout) or {'erro': r.stderr[-300:]}
    except Exception: return {'erro': r.stderr[-300:]}
for cid in a['cids']:
    r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', f'https://www.youtube.com/channel/{cid}/videos'], capture_output=True, text=True, timeout=200)
    try: d = json.loads(r.stdout); es = [e for e in d['entries'] if e]
    except Exception: out['canais'][cid] = 'erro'; continue
    old = es[-1]['id'] if es else None
    i = info(f'https://www.youtube.com/watch?v={old}') if old else {}
    out['canais'][cid] = {'canal': d.get('channel'), 'inscritos': d.get('channel_follower_count'), 'n': len(es), 'mais_antigo': old, 'data_mais_antigo': i.get('upload_date')}
for v in a['vids']:
    i = info(f'https://www.youtube.com/watch?v={v}')
    out['videos'][v] = {k: i.get(k) for k in ('title', 'view_count', 'upload_date', 'duration', 'channel', 'channel_follower_count', 'erro')}
json.dump(out, open('out/idade.json', 'w'), ensure_ascii=False, indent=1)
