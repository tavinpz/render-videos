# Baixa arquivos do Wikimedia Commons (imagem em até 2400 px) + créditos/licença. Saída em out/
import json, os, re, time, urllib.parse, urllib.request
import random
def abre(req, timeout=60):
    for k in range(8):
        try: return urllib.request.urlopen(req, timeout=timeout)
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(8 * (k + 1) + random.random() * 4)
    raise Exception('429 persistente')
UA = {'User-Agent': 'CrosswindResearch/1.0 (github.com/tavinpz/render-videos)'}
os.makedirs('out', exist_ok=True)
T = [l.strip() for l in open('baixar/lista.txt') if l.strip() and not l.startswith('#')]
# também busca mais arquivos por termos (só lista, não baixa)
busca = {}
for q in ['MH370', '9M-MRO', 'Malaysia Airlines Boeing 777', 'MH370 flaperon', 'Inmarsat-3 F1', 'Ocean Infinity', 'autonomous underwater vehicle seabed', 'Southern Indian Ocean bathymetry', 'MH370 search area', 'side-scan sonar']:
    u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=40&format=json&srsearch=' + urllib.parse.quote(q)
    try: busca[q] = [x['title'] for x in json.load(abre(urllib.request.Request(u, headers=UA), timeout=30))['query']['search']]
    except Exception as e: busca[q] = [str(e)]
    time.sleep(3)
for cat in ['Category:Malaysia Airlines Flight 370', 'Category:9M-MRO (aircraft)', 'Category:Search for Malaysia Airlines Flight 370']:
    u = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtype=file&cmlimit=100&format=json&cmtitle=' + urllib.parse.quote(cat)
    try: busca[cat] = [x['title'] for x in json.load(abre(urllib.request.Request(u, headers=UA), timeout=30))['query']['categorymembers']]
    except Exception as e: busca[cat] = [str(e)]
    time.sleep(3)
json.dump(busca, open('out/busca.json', 'w'), indent=1)
cred = {}
for i in range(0, len(T), 10):
    lote = T[i:i + 10]
    u = 'https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=2400&format=json&titles=' + urllib.parse.quote('|'.join(lote))
    r = json.load(abre(urllib.request.Request(u, headers=UA), timeout=30))
    for p in r['query']['pages'].values():
        if 'imageinfo' not in p: cred[p['title']] = {'erro': 'sem arquivo'}; continue
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        g = lambda k: re.sub('<[^>]+>', '', m.get(k, {}).get('value', '') or '')
        src = ii.get('thumburl') or ii['url']
        nome = re.sub(r'[^A-Za-z0-9]+', '_', p['title'][5:]).strip('_')[:60] + os.path.splitext(src.split('?')[0])[1].lower()
        try:
            urllib.request.urlretrieve(src, 'out/' + nome) if False else open('out/' + nome, 'wb').write(abre(urllib.request.Request(src, headers=UA), timeout=60).read())
        except Exception as e: nome = 'ERRO ' + str(e)
        cred[p['title']] = {'arquivo': nome, 'w': ii['width'], 'h': ii['height'], 'licenca': g('LicenseShortName'), 'autor': g('Artist')[:200], 'credito': g('Credit')[:200], 'descricao': g('ImageDescription')[:400], 'pagina': ii.get('descriptionurl')}
        time.sleep(3)
json.dump(cred, open('out/creditos.json', 'w'), indent=1, ensure_ascii=False)
