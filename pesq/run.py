# Pesquisa Crosswind: acha canais de aviação/engenharia, mede x-média dos vídeos dos últimos 30 dias.
import json, subprocess, os, statistics, urllib.request, urllib.parse, io, datetime, time
from PIL import Image, ImageDraw, ImageFont
os.makedirs('out/capas', exist_ok=True)
HOJE = datetime.date.today()
def yd(url, n=60, extra=()):
    cmd = ['yt-dlp', '--flat-playlist', '-J', '--playlist-end', str(n), '--extractor-args', 'youtubetab:approximate_date', *extra, url]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        return json.loads(r.stdout or 'null'), r.stderr[-300:]
    except Exception as e:
        return None, str(e)
Q = [l.strip() for l in open('pesq/buscas.txt') if l.strip() and not l.startswith('#')]
FIX = [l.strip() for l in open('pesq/canais.txt') if l.strip() and not l.startswith('#')]
log = {'buscas': {}, 'erros': []}
cands = {}
for q in Q:
    for sp, tag in (('CAMSBAgEEAE%3D', 'mes_views'), ('', 'relev')):
        u = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(q) + ('&sp=' + sp if sp else '')
        d, err = yd(u, 40)
        if not d: log['erros'].append([q, tag, err]); continue
        es = [e for e in d.get('entries', []) if e]
        log['buscas'][q + ' | ' + tag] = [{'t': e.get('title'), 'v': e.get('view_count'), 'c': e.get('channel'), 'cid': e.get('channel_id'), 'id': e.get('id'), 'dur': e.get('duration')} for e in es]
        for e in es:
            if e.get('channel_id'): cands.setdefault(e['channel_id'], e.get('channel'))
json.dump(log, open('out/buscas.json', 'w'), ensure_ascii=False, indent=1)
canais = []
alvos = [('fixo', c) for c in FIX] + [('busca', 'channel/' + c) for c in cands]
vistos = set()
for origem, h in alvos:
    url = 'https://www.youtube.com/' + h + '/videos'
    d, err = yd(url, 400)
    if not d: log['erros'].append([h, err]); continue
    cid = d.get('channel_id') or d.get('id')
    if cid in vistos: continue
    vistos.add(cid)
    es = [e for e in d.get('entries', []) if e and e.get('view_count') is not None]
    for e in es:
        ud = e.get('upload_date') or (datetime.datetime.utcfromtimestamp(e['timestamp']).strftime('%Y%m%d') if e.get('timestamp') else None)
        e['_d'] = ud
    datas = [e['_d'] for e in es if e['_d']]
    primeira = min(datas) if datas else None
    longos = [e for e in es if (e.get('duration') or 0) >= 180]
    ult30 = longos[:30]
    med = statistics.median([e['view_count'] for e in ult30]) if ult30 else 0
    vids = []
    for e in longos[:60]:
        if not e['_d']: continue
        dd = datetime.datetime.strptime(e['_d'], '%Y%m%d').date()
        idade = (HOJE - dd).days
        vids.append({'id': e['id'], 't': e.get('title'), 'v': e['view_count'], 'dur': e.get('duration'), 'data': e['_d'], 'dias': idade,
                     'x': round(e['view_count'] / med, 1) if med else None})
    canais.append({'origem': origem, 'h': h, 'cid': cid, 'canal': d.get('channel') or d.get('title'), 'inscritos': d.get('channel_follower_count'),
                   'n_videos': len(es), 'n_longos': len(longos), 'primeiro_video': primeira, 'mediana30': med, 'videos': vids})
    time.sleep(0.5)
json.dump(canais, open('out/canais.json', 'w'), ensure_ascii=False, indent=1)
json.dump(log, open('out/buscas.json', 'w'), ensure_ascii=False, indent=1)
# capas dos vídeos que interessam (últimos 45 dias, x>=2 ou views>=50k) + todas do Airspeed
quero = set()
for c in canais:
    for v in c['videos']:
        if (v['dias'] <= 45 and ((v['x'] or 0) >= 2 or v['v'] >= 50000)) or (c['canal'] == 'Airspeed' and v['dias'] <= 400):
            quero.add(v['id'])
for vid in list(quero)[:250]:
    try:
        raw = urllib.request.urlopen(f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg', timeout=20).read()
        im = Image.open(io.BytesIO(raw)).convert('RGB'); w0, h0 = im.size
        im = im.crop((0, (h0 - w0 * 9 // 16) // 2, w0, (h0 - w0 * 9 // 16) // 2 + w0 * 9 // 16))
        im.save(f'out/capas/{vid}.jpg', quality=85)
    except Exception as e: pass
for vid in [l.strip() for l in open('pesq/maxres.txt') if l.strip()]:
    for q in ('maxresdefault', 'hqdefault'):
        try:
            raw = urllib.request.urlopen(f'https://i.ytimg.com/vi/{vid}/{q}.jpg', timeout=20).read(); open(f'out/capas/{vid}_max.jpg', 'wb').write(raw); break
        except Exception: pass
print('canais', len(canais), 'erros', len(log['erros']))
