# Real sound effects from Wikimedia Commons (PD / CC0 / CC-BY / CC-BY-SA audio), throttled with 429 backoff.
#   search:  python3 -I sfx_fetch.py search "<query>" [n]          -> title | duration | licence | size
#   fetch:   python3 -I sfx_fetch.py fetch <outdir> name="File:X.ogg" ...  -> <outdir>/<name>.wav (mono 48k) + CREDITS.txt
import json, os, subprocess, sys, time, urllib.parse, urllib.request
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "video-research-bot/1.0"}
def get(url, binary=False):
    for k in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read()
                return b if binary else json.loads(b)
        except urllib.error.HTTPError as e:
            if e.code in (429, 503):
                time.sleep(20 * (k + 1)); continue
            raise
    raise SystemExit("rate limited")
def info(titles):
    q = API + "?" + urllib.parse.urlencode({"action": "query", "titles": "|".join(titles), "prop": "imageinfo", "iiprop": "url|size|extmetadata|mediatype|metadata", "format": "json"})
    return get(q)["query"]["pages"].values()
def lic(p):
    m = p["imageinfo"][0].get("extmetadata", {})
    return m.get("LicenseShortName", {}).get("value", "?"), m.get("Artist", {}).get("value", "?")
if sys.argv[1] == "search":
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 12
    q = API + "?" + urllib.parse.urlencode({"action": "query", "list": "search", "srnamespace": 6, "srsearch": sys.argv[2] + " filetype:audio", "srlimit": n, "format": "json"})
    ts = [x["title"] for x in get(q)["query"]["search"]]
    time.sleep(2)
    for p in info(ts) if ts else []:
        ii = p.get("imageinfo", [{}])[0]
        dur = next((m["value"] for m in (ii.get("metadata") or []) if m["name"] == "length"), "?")
        print(f'{p["title"]} | {dur} | {lic(p)[0]} | {ii.get("size", 0)//1024} KB')
else:
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for a in sys.argv[3:]:
        name, title = a.split("=", 1)
        p = list(info([title]))[0]
        url = p["imageinfo"][0]["url"]; L, A = lic(p)
        raw = f"{out}/_{name}{os.path.splitext(urllib.parse.urlparse(url).path)[1]}"
        open(raw, "wb").write(get(url, True))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ac", "1", "-ar", "48000", f"{out}/{name}.wav"], check=True)
        os.remove(raw)
        with open(f"{out}/CREDITS.txt", "a") as c: c.write(f"{name}.wav: {title} | {L} | {A} | {p['imageinfo'][0]['descriptionurl'] if 'descriptionurl' in p['imageinfo'][0] else url}\n")
        print("ok", name, L, flush=True); time.sleep(20)
