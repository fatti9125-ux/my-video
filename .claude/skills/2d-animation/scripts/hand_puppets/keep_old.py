"""put every character already committed back to its committed data (a re-measure of the new cast must never move the old one)"""
import json,subprocess
P='/home/user/my-video/src/HATE/chars.json';old=json.loads(subprocess.run(['git','-C','/home/user/my-video','show','HEAD:src/HATE/chars.json'],capture_output=True).stdout);n=json.load(open(P))
print('restored',[c for c in old if old[c]!=n.get(c)]); n.update(old); json.dump(n,open(P,'w'),separators=(',',':'))
