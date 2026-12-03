import subprocess, numpy as np, json, sys
vid=sys.argv[1]
raw=subprocess.run(["ffmpeg","-v","error","-i",vid,"-vf","scale=54:96","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,96,54).astype(float)
sc=np.array([min(np.abs(f[p:]-f[:-p]).mean() for p in range(12,40)) for f in F]); med=np.median(sc)
bad=set(i for i,s in enumerate(sc) if s<med*0.35)
for i in range(1,len(F)-1):
    a=np.abs(F[i]-F[i-1]).mean(); b=np.abs(F[i]-F[i+1]).mean(); c=np.abs(F[i-1]-F[i+1]).mean()
    if a>12 and b>12 and c<a*0.5: bad.add(i)
json.dump(sorted(bad),open(sys.argv[2],"w")); print(len(F),"quadros, ruins:",len(bad))
