# cs.py <dir> <N> <from> <outprefix> <ep> [cols rows]: labelled contact sheets of a sweep, with the line being spoken
import sys,glob,json,re,textwrap
from PIL import Image,ImageDraw,ImageFont
d,N,F0,out,ep=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],json.load(open(sys.argv[5])); C,R=(int(sys.argv[6]),int(sys.argv[7])) if len(sys.argv)>7 else (5,7)
fs=sorted(glob.glob(d+'/*.jpeg')); ft=ImageFont.truetype('/home/user/my-video/public/fonts/'+[f for f in __import__('os').listdir('/home/user/my-video/public/fonts') if 'ont' in f and f.endswith('ttf')][0],15) if any(f.endswith('ttf') for f in __import__('os').listdir('/home/user/my-video/public/fonts')) else ImageFont.load_default(15)
W=400;H=225;L=36
for s in range(0,len(fs),C*R):
    o=Image.new('RGB',(W*C,(H+L)*R),'white'); g=ImageDraw.Draw(o)
    for i,f in enumerate(fs[s:s+C*R]):
        fr=int(re.search(r'(\d+)\.jpeg',f)[1])*N+F0; im=Image.open(f).resize((W,H),Image.LANCZOS); x,y=i%C*W,i//C*(H+L); o.paste(im,(x,y+L)); t=fr/30; k=max((j for j,l in enumerate(ep['lines']) if l[0]<=t+.05),default=0)
        ws=[w[0] for w in ep['words'] if w[1]==k and w[2]<=t]; g.text((x+3,y+1),f"{fr} L{k}: {ep['lines'][k][1]}"[:56],fill='black',font=ft); g.text((x+3,y+17),'>> '+' '.join(ws[-5:]),fill=(180,0,0),font=ft)
    n=f'{out}{s//(C*R)}.png'; o.save(n); print(n)
