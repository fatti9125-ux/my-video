# python3 sheet.py dir out cols w  -> contact sheets with frame numbers
import sys,glob,os
from PIL import Image,ImageDraw
d,o,c,w,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
fs=sorted(glob.glob(d+'/s*.png'));
if len(sys.argv)>6: a,b=map(int,sys.argv[6].split('-')); fs=[f for f in fs if a<=int(os.path.basename(f)[1:-4])<=b]
h=w*9//16
for i in range(0,len(fs),n):
    g=fs[i:i+n]; S=Image.new('RGB',(c*w,((len(g)+c-1)//c)*h))
    for j,f in enumerate(g):
        im=Image.open(f).convert('RGB').resize((w,h)); D=ImageDraw.Draw(im); D.rectangle((0,0,64,16),fill='black'); D.text((3,2),os.path.basename(f)[1:-4],fill='yellow'); S.paste(im,((j%c)*w,(j//c)*h))
    S.save(f'{o}_{i//n}.jpg',quality=88); print(f'{o}_{i//n}.jpg')
