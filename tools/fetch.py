"""Fetch webpages.txt into CACHE. Skips any site whose robots.txt disallows ClaudeBot, Claude-User or this tool."""
import sys,os,subprocess,urllib.robotparser as R,re,time
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));C=sys.argv[1];os.makedirs(C,exist_ok=True)
UA="baby-library-builder (Claude-User)"
def curl(u,f):return subprocess.run(["curl","-sL","-m","30","-A",UA,"-o",f,"-w","%{http_code} %{url_effective}",u],capture_output=True,text=True).stdout
by={}
for l in open(here+'/webpages.txt'):
    if l.strip():u=l.strip().split('|')[1];by.setdefault(urlparse(u).netloc,[]).append(u)
def site(h):
    f=f"{C}/robots-{h}";st=curl(f"https://{h}/robots.txt",f);out=[f"robots {h} {st}"]
    p=R.RobotFileParser();p.parse(open(f,errors='ignore').read().splitlines() if st.startswith('200') else [])
    for u in by[h]:
        if not all(p.can_fetch(a,u) for a in('ClaudeBot','Claude-User','baby-library-builder')):out.append('DISALLOWED '+u);continue
        out.append(curl(u,f"{C}/{re.sub('[^a-z0-9]+','-',u[8:])}.html"));time.sleep(2)
    return out
with ThreadPoolExecutor(6) as x:
    for o in x.map(site,by):print('\n'.join(o))
