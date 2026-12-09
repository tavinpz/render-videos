import os, urllib.request
os.makedirs('out/capas', exist_ok=True)
for v in open('pesq/ids.txt').read().split():
    for q in ('maxresdefault', 'hqdefault'):
        try:
            open(f'out/capas/{v}.jpg', 'wb').write(urllib.request.urlopen(f'https://i.ytimg.com/vi/{v}/{q}.jpg', timeout=20).read()); break
        except Exception: pass
