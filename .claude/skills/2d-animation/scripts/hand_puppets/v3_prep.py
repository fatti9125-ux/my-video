"""v3 president sheets (2 rows x 4 drawings, 4 poses + 4 heads): parts.py sorts by x, so put them back in reading order and name them for the puppet
pipeline: 0 neutral, 1 walking, 2 battle action, 7 story action, heads 3 neutral, 4 speaking, 5 pleased, 6 distressed.  v3_prep.py <pz_dir> <Char..>"""
import sys, os, json
P = sys.argv[1]
for c in sys.argv[2:]:
    d = f'{P}/{c}'; b = json.load(open(d + '/meta.json')); assert len(b) == 8, (c, len(b)); mid = (min(q[1] for q in b) + max(q[3] for q in b)) / 2
    o = sorted(range(8), key=lambda i: ((b[i][1] + b[i][3]) / 2 > mid, b[i][0])); names = [0, 1, 2, 7, 3, 4, 5, 6]
    for i in range(8): os.rename(f'{d}/{i}.png', f'{d}/t{i}.png')
    for n, i in zip(names, o): os.rename(f'{d}/t{i}.png', f'{d}/{n}.png')
