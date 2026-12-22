import json,glob,os,sys
o={}
for p in sorted(glob.glob(sys.argv[1]+'/meta/*.json')):
    c,q=os.path.basename(p)[:-5].rsplit('.',1);o.setdefault(c,{})[q]=json.load(open(p))
json.dump(o,open('/home/user/my-video/src/HATE/chars.json','w'),separators=(',',':'));print({k:list(v) for k,v in o.items()})
