import json,sys; o=json.load(open('spec.json')); 
for k,v in eval(open(sys.argv[1]).read()).items():
    d=o.setdefault(k,{}); 
    for a,b in v.items():
        if isinstance(b,dict) and isinstance(d.get(a),dict): d[a].update(b)
        else: d[a]=b
json.dump(o,open('spec.json','w'),indent=0)
