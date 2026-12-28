import json,sys,os,shutil
R='/home/user/my-video/'; F=R+'src/HATE/chars.json'; o=json.load(open(F))
for a in sys.argv[1:]:
    s,_,d=a.partition(':'); d=d or s; o[d]=json.load(open(f'meta/{d}.json')); t=f'{R}public/hate/hc/{d}'
    for q in ('h','0'): shutil.rmtree(f'{t}/{q}',ignore_errors=True)
    for x in (os.listdir(t) if os.path.isdir(t) else []):
        if os.path.isdir(f'{t}/{x}') and x.isdigit(): shutil.rmtree(f'{t}/{x}')
    shutil.copytree(f'out/{d}',t,dirs_exist_ok=True)
import subprocess
json.dump(o,open(F+'.t','w'),separators=(',',':')); os.replace(F+'.t',F); print(len(sys.argv)-1,'in')
subprocess.run(["python3","elbow.py"])
