# draw.py <model> <out> <jobs.json> -- FLUX transformer cut into K parts by block, loaded one after another (all jobs share each load)
import sys, json, time, os, re, gc, numpy as np, openvino as ov
M, O, J = sys.argv[1:4]; K = int(os.environ.get("K", 3)); c = ov.Core(); XML = f"{M}/transformer/openvino_model.xml"
jobs = [j for j in json.load(open(J)) if not os.path.exists(f"{O}/{j['name']}.lat.npy")]
CUT = [int(57 * (i + 1) / K) for i in range(K)]            # 19 double + 38 single blocks
def blk(n):
    m = re.search(r"single_transformer_blocks\.(\d+)[./]", n)
    if m: return 19 + int(m[1])
    m = re.search(r"transformer_blocks\.(\d+)[./]", n); return int(m[1]) if m else -1
def plan(m):
    ops = m.get_ordered_ops(); ix = {o.get_name(): i for i, o in enumerate(ops)}; const, st = [False] * len(ops), [0] * len(ops)
    for i, o in enumerate(ops):
        src = [ix[x.get_source_output().get_node().get_name()] for x in o.inputs()]; t = o.get_type_name()
        const[i] = t == "Constant" or (bool(src) and all(const[s] for s in src)); b = blk(o.get_friendly_name())
        st[i] = max([next(k for k, e in enumerate(CUT) if b < e)] + [st[s] for s in src if not const[s]])
    return ops, ix, const, st
def part(k):
    m = c.read_model(XML); ops, ix, const, st = plan(m); params, res, seen = [], [], {}
    outs = []
    for i, o in enumerate(ops):                             # what later parts need from this one
        if const[i] or st[i] != k or o.get_type_name() in ("Parameter", "Result"): continue
        for p in o.outputs():
            if any(st[ix[t.get_node().get_name()]] > k and t.get_node().get_type_name() != "Result" for t in p.get_target_inputs()): outs.append((f"t{i}_{p.get_index()}", p))
            elif any(t.get_node().get_type_name() == "Result" for t in p.get_target_inputs()): outs.append(("OUT", p))
    for i, o in enumerate(ops):
        if const[i] or st[i] != k or o.get_type_name() == "Parameter": continue
        for x in o.inputs():
            s = x.get_source_output(); n = s.get_node(); a = ix[n.get_name()]
            if const[a]: continue
            isp = n.get_type_name() == "Parameter"
            if isp or st[a] < k:
                key = s.get_any_name() if isp else f"t{a}_{s.get_index()}"
                if key not in seen:
                    q = ov.opset13.parameter(s.get_partial_shape(), s.get_element_type(), name=key); q.output(0).get_tensor().set_names({key}); seen[key] = q; params.append(q)
                x.replace_source_output(seen[key].output(0))
    names = [n for n, _ in outs]; res = [ov.opset13.result(p) for _, p in outs]
    sub = ov.Model(res, params, f"p{k}"); cm = c.compile_model(sub, "CPU", {"PERFORMANCE_HINT": "LATENCY"}); return cm, list(seen), names
S = {}
for j in jobs:
    d = np.load(f"{O}/{j['name']}.enc.npz"); h, w = j.get("h", 1088) // 16, j.get("w", 640) // 16
    z = np.random.default_rng(j["seed"]).standard_normal((1, 16, h * 2, w * 2)).astype(np.float32)
    ids = np.zeros((h, w, 3), np.float32); ids[..., 1] = np.arange(h)[:, None]; ids[..., 2] = np.arange(w)[None]
    S[j["name"]] = dict(h=h, w=w, x=z.reshape(1, 16, h, 2, w, 2).transpose(0, 2, 4, 1, 3, 5).reshape(1, h * w, 64), e=d["h"].astype(np.float32), p=d["p"].astype(np.float32), ids=ids.reshape(-1, 3))
n = int(os.environ.get("STEPS", 4)); sg = list(np.linspace(1, 1 / n, n)) + [0.0]
for i in range(n):
    T = {a: {"hidden_states": s["x"], "encoder_hidden_states": s["e"], "pooled_projections": s["p"], "timestep": np.array([sg[i]], np.float32), "img_ids": s["ids"], "txt_ids": np.zeros((256, 3), np.float32)} for a, s in S.items()}
    for k in range(K):
        t = time.time(); cm, need, names = part(k); t1 = time.time()
        for a in S:
            r = cm({q: T[a][q] for q in need})
            for u, nm in enumerate(names): T[a][nm] = np.array(r[cm.output(u)])
        print(f"step {i} part {k} load {t1 - t:.0f}s run {time.time() - t1:.0f}s", len(need), len(names), flush=True); del cm, r; gc.collect()
    for a, s in S.items(): s["x"] = (s["x"] + (sg[i + 1] - sg[i]) * T[a]["OUT"]).astype(np.float32)
for a, s in S.items(): np.save(f"{O}/{a}.lat.npy", s["x"].reshape(1, s["h"], s["w"], 16, 2, 2).transpose(0, 3, 1, 4, 2, 5).reshape(1, 16, s["h"] * 2, s["w"] * 2))
