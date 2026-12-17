"""telas.py id=sufixo ...: grava cada captura pelo sufixo exato do arquivo (ex.: 15_16=zsdghl), sem depender da ordem"""
import sys, glob, cv2
for a in sys.argv[1:]:
    i,s=a.split('='); L=glob.glob(f'/tmp/claude-tool-results/*/*-{s}-*.png'); assert len(L)==1,(a,L)
    im=cv2.imread(L[0]); assert im.shape[:2]==(819,1456); cv2.imwrite(f'/home/claude/ll/bruto/{i}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95])
print('ok',len(sys.argv)-1)
