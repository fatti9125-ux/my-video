# base.py : skin / ink touch-ups on the head drawings, given in the coordinates of the eyes.cjs cells
import json,shutil,os
D=os.path.dirname(os.path.abspath(__file__)); R='public/hate/hc/'; C=json.load(open('src/HATE/chars.json')); SK='#f8bd93'; INK='#0e0c0c'
J=[('WW_Washington','4',0,[(SK,[(178,110),(196,104),(207,108),(204,119),(186,119)]),(INK,[(50,66),(92,68),(94,72.5),(60,71),(50,70)]),(INK,[(170,60),(208,50),(208,58),(172,68)])]),
('WW_Arnold','5',0,[(INK,[(148,85),(154,83),(187,123),(179,135)])]),('WW_Redcoat','4',5,[(INK,[(147,88),(155,86),(178,121),(169,129)])]),('WW_Redcoat','5',6,[(INK,[(150,92),(156,90),(179,125),(171,129)])]),
('WW_Jefferson76','4',4,[(INK,[(148,85),(153,84),(178,117),(171,119)])]),('WW_Jefferson76','5',5,[(INK,[(148,84),(153,84),(180,115),(173,120)])])]
for c,n,_,L in J:
    h=C[c]['heads'][n]; b=f'{D}/base/{c}-{n}.svg'; f=f'{R}{c}/h/{n}.svg'
    if not os.path.exists(b): shutil.copy(f,b)
    s=open(b).read(); xs=[e[0] for e in h['eyes']]; ys=[e[1] for e in h['eyes']]; x0=min(xs)-85; y0=min(ys)-110; z=170/(max(ys)+90-y0); q=[float(v) for v in s.split('viewBox="')[1].split('"')[0].split()]; k=q[2]/h['W']
    p=''.join('<path d="M'+' '.join(f'{q[0]+(x0+x/z)*k:.1f},{q[1]+(y0+y/z)*k:.1f}' for x,y in P)+f'Z" fill="{col}" stroke="{col}" stroke-width="3" stroke-linejoin="round"/>' for col,P in L)
    open(f,'w').write(s.replace('</svg>',p+'</svg>'))
