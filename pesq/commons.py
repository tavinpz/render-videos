import json, os, re, time, urllib.parse, urllib.request
UA = {'User-Agent': 'CrosswindResearch/1.0 (github.com/tavinpz/render-videos)'}
os.makedirs('out/commons', exist_ok=True)
busca = {}
for q in [l.strip() for l in open('pesq/commons_buscas.txt') if l.strip()]:
    u = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=640&format=json&gsrsearch=' + urllib.parse.quote(q)
    try:
        r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
        L = []
        for p in r.get('query', {}).get('pages', {}).values():
            ii = (p.get('imageinfo') or [{}])[0]; m = ii.get('extmetadata', {})
            g = lambda k: re.sub('<[^>]+>', '', m.get(k, {}).get('value', '') or '')
            L.append({'title': p['title'], 'w': ii.get('width'), 'h': ii.get('height'), 'lic': g('LicenseShortName'), 'autor': g('Artist')[:120], 'thumb': ii.get('thumburl'), 'desc': g('ImageDescription')[:200]})
        busca[q] = L
    except Exception as e: busca[q] = [str(e)]
    time.sleep(1)
json.dump(busca, open('out/commons/busca.json', 'w'), indent=1, ensure_ascii=False)
# miniaturas para eu olhar (640 px)
n = 0
for q, L in busca.items():
    for x in L:
        if not isinstance(x, dict) or not x.get('thumb'): continue
        if (x.get('w') or 0) < 1600: continue
        nome = re.sub(r'[^A-Za-z0-9]+', '_', x['title'][5:])[:70] + '.jpg'
        if os.path.exists('out/commons/' + nome): continue
        try:
            open('out/commons/' + nome, 'wb').write(urllib.request.urlopen(urllib.request.Request(x['thumb'], headers=UA), timeout=30).read()); n += 1
        except Exception: pass
        time.sleep(0.3)
print('commons thumbs', n)
