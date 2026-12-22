# film_metrics.py <dir>: <dir>/a and <dir>/b hold numbered clips (001.mp4 ...). Writes <dir>/metrics.json (per-clip frames, duration, per-frame change, held share, luma, rms).
# "cuts" are CANDIDATES only: fire, flashes and stamp slams count as cuts. Use clip durations for cadence.
import sys,subprocess,json,glob,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; W,H=213,120
def one(f):
    n=os.path.basename(f)[:3]
    v=subprocess.run(["ffprobe","-v","error","-show_entries","stream=codec_type,width,height,r_frame_rate,nb_frames","-of","json",f],capture_output=True,text=True).stdout
    v=json.loads(v)["streams"]; vs=[s for s in v if s["codec_type"]=="video"][0]
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    a=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(np.int16)
    d=np.abs(a[1:]-a[:-1]).mean((1,2,3)) if len(a)>1 else np.array([0.])
    # share of pixels changed noticeably
    ch=(np.abs(a[1:]-a[:-1]).max(3)>24).mean((1,2)) if len(a)>1 else np.array([0.])
    cuts=[int(i+1) for i in range(len(d)) if ch[i]>0.45 and d[i]>12]
    pcm=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","8000","-f","s16le","-"],capture_output=True).stdout
    p=np.frombuffer(pcm,np.int16).astype(np.float32)/32768
    rms=float(20*np.log10(np.sqrt((p**2).mean())+1e-9)) if len(p) else None
    return dict(n=n,w=vs["width"],h=vs["height"],fps=vs["r_frame_rate"],frames=len(a),dur=len(a)/30,cuts=cuts,held=float((d<0.35).mean()),med=float(np.median(d)),
      ch_small=float(((ch>0.002)&(ch<0.05)).mean()),rms=rms,luma=float(a.mean()),d=[round(float(x),2) for x in d],ch=[round(float(x),4) for x in ch])
fs=sorted(glob.glob(S+"/a/**/*.mp4",recursive=True)+glob.glob(S+"/b/**/*.mp4",recursive=True),key=lambda f:os.path.basename(f))
with ThreadPoolExecutor(4) as ex: r=list(ex.map(one,fs))
json.dump(r,open(S+"/metrics.json","w"))
D=np.array([x["dur"] for x in r]); 
print(len(r),"clips",D.sum(),"s frames",sum(x["frames"] for x in r),"median",np.median(D),"pct",np.percentile(D,[10,25,75,90,100]))
shots=[]
for x in r:
    c=[0]+x["cuts"]+[x["frames"]]; shots+= [(c[i+1]-c[i])/30 for i in range(len(c)-1)]
s=np.array(shots); print("shots",len(s),"median",np.median(s),"pct",np.percentile(s,[10,25,75,90]))
print("held frac median",np.median([x["held"] for x in r]),"rms",np.percentile([x["rms"] for x in r if x["rms"]],[10,50,90]))
print({(x["w"],x["h"],x["fps"]) for x in r})
print("with cuts",[(x["n"],len(x["cuts"])) for x in r if x["cuts"]])
