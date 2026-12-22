import subprocess,glob,os
ps=sorted(glob.glob('patch/*.mp4'),key=lambda p:int(os.path.basename(p).split('-')[0]))
N=8982; seg=[]; cur=0
for i,p in enumerate(ps,1):
    a,b=map(int,os.path.basename(p)[:-4].split('-'))
    if a>cur: seg.append((0,cur,a))
    seg.append((i,0,b-a+1)); cur=b+1
seg.append((0,cur,N))
assert sum(e-s for _,s,e in seg)==N
raws=[k for k,x in enumerate(seg) if x[0]==0]
fc=f"[0:v]split={len(raws)}"+''.join(f'[r{k}]' for k in raws)+';'
for k,(i,s,e) in enumerate(seg):
    src=f'[r{k}]' if i==0 else f'[{i}:v]'
    fc+=f"{src}trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS,settb=1/30,fps=30[s{k}];"
fc+=''.join(f'[s{k}]' for k in range(len(seg)))+f"concat=n={len(seg)}:v=1:a=0,scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p[v]"
cmd=['ffmpeg','-v','error','-y','-i','raw.mp4']
for p in ps: cmd+=['-i',p]
cmd+=['-i','big.mp4','-filter_complex',fc,'-map','[v]','-map',f'{len(ps)+1}:a']
import sys
if len(sys.argv)>1: cmd+=sys.argv[1:]
else: cmd+=['-c:v','libx264','-crf','17','-maxrate','8500k','-bufsize','17000k','-preset','fast','-profile:v','high','-level:v','4.1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','copy','-movflags','+faststart','final.mp4']
subprocess.run(cmd,check=True)
