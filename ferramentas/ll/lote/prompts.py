import sys, json
sys.path.insert(0,'/home/claude/ll')
ST=("Generate an image. Colorful 2D cartoon illustration for a detective riddle video, clean bold black outlines, soft cel shading, warm detailed background with texture, bright saturated colors, 16:9 widescreen. "
"The four numbered people stand in one row facing the camera, evenly spaced, full body visible from head to shoes, nobody overlapping, some background space above their heads. Exactly the people described and nobody else. "
"The special details described must be large and clearly visible. Absolutely no text, letters, numbers or labels in the image. Scene: ")
def prom(mod,k,n):
    L=getattr(__import__(mod),k); return ST+L[n-1][4]
if __name__=="__main__":
    mod,k,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
    L=getattr(__import__(mod),k)
    print(json.dumps([[f"{k}_{n:02d}",L[n-1][4]] for n in range(a,b+1)],ensure_ascii=False))
