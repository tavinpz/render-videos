import json, subprocess, os, urllib.parse
os.makedirs('out/capas', exist_ok=True)
Q = ['MH370 satellite pings explained', 'MH370 Inmarsat handshake', 'MH370 search 2026', 'MH370 explained',
     'Columbia foam strike explained', 'Columbia disaster physics', 'Space Shuttle Columbia explained', 'Columbia last 40 seconds',
     'Qantas 32 explained', 'Qantas 32 A380 engine', 'A380 engine explosion', 'QF32']
res = {}
for q in Q:
    for sp, tag in (('CAMSAhAB', 'views_all'), ('CAMSBAgEEAE%3D', 'views_mes'), ('', 'relev')):
        u = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(q) + ('&sp=' + sp if sp else '')
        r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', '--playlist-end', '25', u], capture_output=True, text=True, timeout=200)
        try: d = json.loads(r.stdout)
        except Exception: res[q + '|' + tag] = r.stderr[-200:]; continue
        res[q + '|' + tag] = [{'id': e.get('id'), 't': e.get('title'), 'v': e.get('view_count'), 'c': e.get('channel'), 'cid': e.get('channel_id'), 'dur': e.get('duration')} for e in d.get('entries', []) if e]
json.dump(res, open('out/escala.json', 'w'), ensure_ascii=False, indent=1)
# inscritos dos canais que aparecem
cids = {}
for L in res.values():
    if isinstance(L, list):
        for e in L: cids[e['cid']] = e['c']
subs = {}
for cid in list(cids)[:120]:
    r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', '--playlist-end', '1', f'https://www.youtube.com/channel/{cid}/videos'], capture_output=True, text=True, timeout=120)
    try: subs[cid] = json.loads(r.stdout).get('channel_follower_count')
    except Exception: subs[cid] = None
json.dump(subs, open('out/subs.json', 'w'))
