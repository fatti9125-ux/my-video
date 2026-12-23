"""put finished art into public/: plates -> jpg, props -> trimmed webp + aspect ratios"""
import glob,os,json,sys
import numpy as np
from PIL import Image
sys.path.insert(0,'/home/user/my-video/.claude/skills/2d-animation/scripts'); from sheet_puppet import raster
D='/tmp/claude-0/s/292015019286/scratchpad/hand/'; P='/home/user/my-video/public/hate/'
for f in sorted(glob.glob(D+'up/bg/??.png')): Image.open(f).convert('RGB').resize((3336,1876),Image.LANCZOS).save(P+'bg/'+os.path.basename(f)[:-4]+'.jpg',quality=93,subsampling=0)
j='/home/user/my-video/src/HATE/props.json'; r=json.load(open(j)) if os.path.exists(j) else {}
for f in sorted(glob.glob(D+'up/pr/*.png')):
    if f.endswith('.t.png'): continue
    a=np.asarray(Image.open(f)); ys,xs=np.nonzero(a[...,3]>30); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; n=os.path.basename(f)[:-4]; raster(a,P+'pr/'+n+'.webp'); r[n]=round(a.shape[0]/a.shape[1],4)
json.dump(r,open(j,'w'),indent=0); print(r)
