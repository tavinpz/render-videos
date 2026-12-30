"""flowp.py <mod> <lista> <a> <b>: pedido em lote para o Google Flow (uma imagem por item)"""
import sys
ST="Generate {n} separate images with Nano Banana 2.1, 16:9 landscape, exactly one image per numbered item, pass each scene description word for word. Style for ALL images: colorful 2D cartoon illustration for a detective riddle video, clean bold black outlines, soft cel shading, warm detailed background, bright saturated colors, 16:9 widescreen, the four main people in one row facing the viewer, evenly spaced, big in the frame, nobody overlapping, some background space above their heads, the special details large and clearly visible, absolutely no text, no letters, no numbers. "
def pedido(mod,k,ns):
    L=getattr(__import__(mod),k); return ST.format(n=len(ns))+" ".join(f"[{i}] {L[n-1][4]}" for i,n in enumerate(ns,1))
if __name__=="__main__": print(pedido(sys.argv[1],sys.argv[2],list(range(int(sys.argv[3]),int(sys.argv[4])+1))))
