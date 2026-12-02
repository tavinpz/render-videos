# Baixa arquivos do Wikimedia Commons (imagem em até 2400 px) + créditos/licença. Saída em out/
import json, os, re, time, urllib.parse, urllib.request
UA = {'User-Agent': 'CrosswindResearch/1.0 (github.com/tavinpz/render-videos)'}
os.makedirs('out', exist_ok=True)
T = [l.strip() for l in open('baixar/lista.txt') if l.strip() and not l.startswith('#')]
# também busca mais arquivos por termos (só lista, não baixa)
busca = {}
for q in ['N722BD', 'Learjet 60 crash', 'Learjet 60', 'Learjet 60XR', 'NTSB Learjet', 'Greenacres Learjet']:
    u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=40&format=json&srsearch=' + urllib.parse.quote(q)
    try: busca[q] = [x['title'] for x in json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))['query']['search']]
    except Exception as e: busca[q] = [str(e)]
    time.sleep(1)
json.dump(busca, open('out/busca.json', 'w'), indent=1)
cred = {}
for i in range(0, len(T), 10):
    lote = T[i:i + 10]
    u = 'https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=2400&format=json&titles=' + urllib.parse.quote('|'.join(lote))
    r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
    for p in r['query']['pages'].values():
        if 'imageinfo' not in p: cred[p['title']] = {'erro': 'sem arquivo'}; continue
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        g = lambda k: re.sub('<[^>]+>', '', m.get(k, {}).get('value', '') or '')
        src = ii.get('thumburl') or ii['url']
        nome = re.sub(r'[^A-Za-z0-9]+', '_', p['title'][5:]).strip('_')[:60] + os.path.splitext(src.split('?')[0])[1].lower()
        try:
            urllib.request.urlretrieve(src, 'out/' + nome) if False else open('out/' + nome, 'wb').write(urllib.request.urlopen(urllib.request.Request(src, headers=UA), timeout=60).read())
        except Exception as e: nome = 'ERRO ' + str(e)
        cred[p['title']] = {'arquivo': nome, 'w': ii['width'], 'h': ii['height'], 'licenca': g('LicenseShortName'), 'autor': g('Artist')[:200], 'credito': g('Credit')[:200], 'descricao': g('ImageDescription')[:400], 'pagina': ii.get('descriptionurl')}
        time.sleep(1)
json.dump(cred, open('out/creditos.json', 'w'), indent=1, ensure_ascii=False)
