"""Insert silent gaps into a VO after given lines (the user wants a 2 s beat after every "Disaster number N: ..."
heading before the story starts). Shifts every line/word/stress time after the gap and pads the 0..9 envelope.
Always run from the UN-gapped sources (keep them as *_nogap.json / the original mp3) so re-runs never stack gaps.
usage: python3 -I vo_gap.py <ep_nogap.json> <vo_nogap.mp3> <ep_out.json> <vo_out.mp3> <gap_s> [--heading-regex RE | idx,idx,...]
Default: after every line matching ^Disaster number. The gap goes at the force-aligned start of the next line (headings often run straight on), with
15 ms fades either side."""
import json, os, re, subprocess, sys
ep, vo, epo, voo, gap = sys.argv[1:6]; gap = float(gap)
D = json.load(open(ep))
arg = sys.argv[6] if len(sys.argv) > 6 else "--heading-regex"
if arg == "--heading-regex":
    rx = sys.argv[7] if len(sys.argv) > 7 else r"^Disaster number"
    idx = [i for i, (_, s) in enumerate(D["lines"]) if re.match(rx, s)]
else:
    idx = [int(v) for v in arg.split(",")]
cuts = []
for i in idx:
    if i + 1 >= len(D["lines"]): continue
    # narrators often run the heading straight into the next sentence with no pause. Cut exactly at the
    # force-aligned start of the next line's first word (ASR-checked: the envelope's quietest dip was INSIDE
    # "barbecue"/"cheese", fricatives read as quiet). Verify each cut by ASR of both sides.
    # AT="<line>=<sec>,..." overrides a cut that ASR shows lands inside a word
    ov = dict(kv.split("=") for kv in os.environ.get("AT", "").split(",") if kv)
    cuts.append(float(ov[str(i)]) if str(i) in ov else round(D["lines"][i + 1][0] - 0.01, 2))
cuts.sort()
def sh(t):
    return round(t + gap * sum(1 for c in cuts if t >= c), 3)
D["lines"] = [[sh(t), s] for t, s in D["lines"]]
D["words"] = [[w, li, sh(t)] for w, li, t in D["words"]]
D["stress"] = [sh(t) for t in D["stress"]]
env = D["env"]
for c in reversed(cuts):
    k = int(round(c * 100)); env[k:k] = [0] * int(round(gap * 100))
D["env"] = env; D["dur"] = round(D["dur"] + gap * len(cuts), 2); D["gaps"] = [[sh(c) - gap, gap] for c in cuts]
json.dump(D, open(epo, "w"), separators=(",", ":"))
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", vo], capture_output=True, text=True).stdout)["streams"][0]
sr, ch = probe["sample_rate"], probe["channels"]
fl, prev, labels = [], 0.0, []
for k, c in enumerate(cuts):
    fin = ",afade=t=in:d=0.015" if k else ""
    fl.append(f"[0:a]atrim={prev}:{c},asetpts=PTS-STARTPTS{fin},afade=t=out:st={round(c - prev - 0.015, 3)}:d=0.015[p{k}]"); labels.append(f"[p{k}]")
    fl.append(f"anullsrc=r={sr}:cl={'mono' if ch == 1 else 'stereo'},atrim=0:{gap}[s{k}]"); labels.append(f"[s{k}]")
    prev = c
fl.append(f"[0:a]atrim={prev},asetpts=PTS-STARTPTS,afade=t=in:d=0.015[pe]"); labels.append("[pe]")
fl.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vo, "-filter_complex", ";".join(fl), "-map", "[out]", "-b:a", "256k", voo], check=True)
print("gaps after lines", idx, "at", cuts, "new dur", D["dur"])
