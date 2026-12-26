import sys,glob
from PIL import Image,ImageDraw
D,step=sys.argv[1],float(sys.argv[2]); F=sorted(glob.glob(D+'/*.jp*g')); W,H,C,R=400,225,5,6
for s in range(0,len(F),C*R):
    o=Image.new('RGB',(C*W,R*H))
    for j,f in enumerate(F[s:s+C*R]):
        im=Image.open(f).convert('RGB').resize((W-3,H-3)); d=ImageDraw.Draw(im); t='%.1f'%((s+j)*step/30); d.rectangle((0,0,52,18),fill=(255,255,255)); d.text((3,1),t,fill=(220,0,0),font_size=16); o.paste(im,(j%C*W,j//C*H))
    o.save(f'{D}_s{s//(C*R):02d}.png')
