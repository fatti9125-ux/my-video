import sys,time,os; sys.path.insert(0,'/home/user/my-video/.claude/skills/2d-animation/scripts')
from PIL import Image; import numpy as np, scipy.ndimage as nd
from sr_cartoon import x4
S='/tmp/claude-0/s/292015019286/scratchpad/pb/v6/'; LUM=np.array([.299,.587,.114],np.float32)
N="01_neutral_pose 02_action_pose 03_story_pose 04_neutral_head 05_reaction_head 06_resolve_head".split()
def up(f):
    a=np.pad(np.asarray(Image.open(f).convert("RGBA")),((6,6),(6,6),(0,0))); al=a[...,3]
    i=nd.distance_transform_edt(al<200,return_distances=False,return_indices=True); rgb=a[...,:3][i[0],i[1]]
    c=x4(rgb).astype(np.float32); m=x4(np.repeat(al[...,None],3,2)).mean(2).astype(np.float32); sz=(c.shape[1],c.shape[0])
    L=np.asarray(Image.fromarray(rgb).resize(sz,Image.BICUBIC)).astype(np.float32); Lm=np.asarray(Image.fromarray(al).resize(sz,Image.BICUBIC)).astype(np.float32)
    ink=nd.binary_opening((c@LUM)<70,iterations=1); k=nd.gaussian_filter(nd.binary_dilation(ink,iterations=5).astype(np.float32),2)[...,None]
    o=(c*.6+L*.4)*k+(c*.25+L*.75)*(1-k)                                    # lines: clean but with the pen's own soft edge; fills: the painted texture
    d=nd.distance_transform_edt(~ink); far=(d>13)&(m>250); near=(d>1.5)&(d<=13)&(m>250); g=nd.gaussian_filter(far.astype(np.float32),9)
    med=np.dstack([nd.gaussian_filter(np.where(far,o[...,j],0),9) for j in range(3)])/(g[...,None]+1e-6)
    hal=near&(g>.04)&((o@LUM)>(med@LUM)+1.5)&(np.abs(o-med).max(2)<60); w=nd.gaussian_filter(hal.astype(np.float32),1)[...,None]; w=np.where((d<1.5)[...,None],0,w); o=o*(1-w)+med*w   # pale rim beside the lines
    n=nd.gaussian_filter(np.random.default_rng(5).standard_normal(ink.shape),1.7); o+=((n/n.std()*1.9)*(~ink))[...,None]
    A=np.clip((m*.6+Lm*.4-20)*1.12,0,255); A=np.where(A>250,255,A); return np.dstack([o.clip(0,255),A]).astype(np.uint8)
C=[c for c in open(S+'cast.txt').read().split()]
for n in [N[i] for i in (3,4,5)]:
    for c in C:
        out=f'{S}up/{c}/{n[1]}.png'
        if os.path.exists(out): continue
        os.makedirs(S+'up/'+c,exist_ok=True); b=S+('x/' if os.path.isdir(S+'x/'+c) else 'x5/'); Image.fromarray(up(f'{b}{c}/{n}.png')).save(out+'.t','PNG'); os.replace(out+'.t',out)
    print(n,time.strftime('%T'),flush=True)
print('ALLUP')
