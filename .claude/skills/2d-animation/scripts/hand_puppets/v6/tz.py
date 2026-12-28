import sys; from PIL import Image
# torso zoom: python3 tz.py out.png <chars>
ims=[]
for c in sys.argv[2:]:
    a=Image.open(f'dbg/{c}.png'); H=a.height; t=Image.open(f'out/{c}/0/t.webp').convert('RGBA'); b=Image.new('RGBA',t.size,(110,190,120,255)); b.alpha_composite(t); ims.append(b.convert('RGB').resize((int(b.width*620/b.height),620),1))
W=sum(i.width+10 for i in ims); o=Image.new('RGB',(W,620),'white'); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save(sys.argv[1]); print(o.size)
