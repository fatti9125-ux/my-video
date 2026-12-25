# stage.py enc|draw|dec <model> <out> <jobs.json> -- FLUX schnell in three separate processes (15 GB RAM is too little for all parts at once)
import sys, json, time, os, numpy as np, openvino as ov
mode, M, O, J = sys.argv[1:5]; jobs = [j for j in json.load(open(J)) if not os.path.exists(f"{O}/{j['name']}.png")]
c = ov.Core()
def load(m, **k): return c.compile_model(f"{M}/{m}/openvino_model.xml", "CPU", {"PERFORMANCE_HINT": "LATENCY", **k})
if mode == "enc":
    import openvino_tokenizers  # registers the ops
if mode == "enc":
    core = ov.Core(); tk = core.compile_model(f"{M}/tokenizer/openvino_tokenizer.xml", "CPU")
    t5 = core.compile_model(f"{M}/tokenizer_2/openvino_tokenizer.xml", "CPU"); clip = load("text_encoder"); enc = load("text_encoder_2")
    for j in jobs:
        a = tk([j["prompt"]]); ids = [int(x) for x in np.array(a["input_ids"])[0]][:77]; ids[-1] = 49407; ids += [49407] * (77 - len(ids))
        pool = clip({"input_ids": np.array([ids], np.int64)})["pooler_output"]
        e = [int(x) for x in np.array(t5([j["prompt"]])["input_ids"])[0]]; e = [x for x in e if x > 1][:255] + [1]; e += [0] * (256 - len(e)); h = enc({"input_ids": np.array([e], np.int64)})["last_hidden_state"]
        np.savez(f"{O}/{j['name']}.enc.npz", p=pool, h=h.astype(np.float16)); print("enc", j["name"], ids[:5], flush=True)
if mode == "draw":
    t = time.time(); tr = load("transformer", INFERENCE_PRECISION_HINT="f32", DYNAMIC_QUANTIZATION_GROUP_SIZE="64"); print("compiled", round(time.time() - t), flush=True); q = tr.create_infer_request()
    for j in jobs:
        d = np.load(f"{O}/{j['name']}.enc.npz"); h, w, n = j.get("h", 1088) // 16, j.get("w", 640) // 16, j.get("steps", 4)
        z = np.random.default_rng(j["seed"]).standard_normal((1, 16, h * 2, w * 2)).astype(np.float32)
        x = z.reshape(1, 16, h, 2, w, 2).transpose(0, 2, 4, 1, 3, 5).reshape(1, h * w, 64)
        ids = np.zeros((h, w, 3), np.float32); ids[..., 1] = np.arange(h)[:, None]; ids[..., 2] = np.arange(w)[None]; ids = ids.reshape(-1, 3)
        s = list(np.linspace(1, 1 / n, n)) + [0.0]
        for i in range(n):
            t = time.time(); v = q.infer({"hidden_states": x, "encoder_hidden_states": d["h"].astype(np.float32), "pooled_projections": d["p"].astype(np.float32), "timestep": np.array([s[i]], np.float32), "img_ids": ids, "txt_ids": np.zeros((256, 3), np.float32)})[tr.output(0)]
            x = x + (s[i + 1] - s[i]) * np.array(v, np.float32); x = x.astype(np.float32); print(j["name"], "step", i, round(time.time() - t), "s", flush=True)
        np.save(f"{O}/{j['name']}.lat.npy", x.reshape(1, h, w, 16, 2, 2).transpose(0, 3, 1, 4, 2, 5).reshape(1, 16, h * 2, w * 2))
if mode == "dec":
    from PIL import Image
    v = load("vae_decoder")
    for j in jobs:
        if not os.path.exists(f"{O}/{j['name']}.lat.npy"): continue
        y = v({"latent_sample": np.load(f"{O}/{j['name']}.lat.npy") / 0.3611 + 0.1159})[v.output(0)][0]
        Image.fromarray(((y.transpose(1, 2, 0) / 2 + 0.5).clip(0, 1) * 255).round().astype(np.uint8)).save(f"{O}/{j['name']}.png"); print("dec", j["name"], flush=True)
