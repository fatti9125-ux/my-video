# sheet.py <dir> <cols> <per> : contact sheets with frame numbers
import sys,glob,os; from PIL import Image,ImageDraw
d,c,p=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sorted(glob.glob(d+'/s*.png')); k0=0
for k in range(0,len(fs),p):
    q=[Image.open(f).convert('RGB') for f in fs[k:k+p]]; w=2000//c; h=int(w*9/16); o=Image.new('RGB',(w*c,(h)*((len(q)+c-1)//c)))
    for i,m in enumerate(q):
        m=m.resize((w-4,h-4),1); D=ImageDraw.Draw(m); D.rectangle((0,0,92,26),fill='black'); D.text((4,1),os.path.basename(fs[k+i])[1:6],fill='yellow',font_size=24); o.paste(m,((i%c)*w,(i//c)*h))
    o.save(f'{d}/m{k0:02d}.png'); k0+=1
print(k0)
