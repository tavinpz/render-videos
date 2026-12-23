"""pega_tela.py <video 17|18> n1 n2 ...: as últimas len(args) capturas png (ordem do nome) viram bruto/VV_NN.jpg"""
import sys,glob,cv2,os
v=sys.argv[1]; ns=[int(x) for x in sys.argv[2:]]; L=sorted((p for p in glob.glob('/tmp/claude-tool-results/*/*.png')),key=lambda p:int(os.path.basename(p).split('-')[5]))[-len(ns):]
from collections import Counter
for n,p in zip(ns,L):
    im=cv2.imread(p); assert im.shape[:2]==(819,1456),(p,im.shape); cv2.imwrite(f'/home/claude/ll/bruto/{v}_{n:02d}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95]); print(n,os.path.basename(p)[23:])
