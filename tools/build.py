"""Build library.json from MedlinePlus topic summaries (public domain). and a few federal pages.
Usage: build.py MEDLINE_CACHE WEB_CACHE (run fetch.py WEB_CACHE first).
Text is copied, never rewritten. Every passage is checked against the source before the file is saved."""
import sys,os,re,json,html,subprocess,time,urllib.parse,datetime
import xml.etree.ElementTree as E
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));cache=sys.argv[1];os.makedirs(cache,exist_ok=True)
slug=lambda t:re.sub('[^a-z0-9]+','-',t.lower()).strip('-')
want=[l.strip().split('|') for l in open(here+'/topics.txt') if l.strip()]
def get(t):
    f=f"{cache}/{slug(t)}.xml"
    if os.path.exists(f) and time.time()-os.path.getmtime(f)<86400:return
    u="https://wsearch.nlm.nih.gov/ws/query?"+urllib.parse.urlencode({"db":"healthTopics","term":f'title:"{t}"',"retmax":3,"rettype":"all"})
    subprocess.run(["curl","-sf","-m","25","-o",f,u]);time.sleep(3)
with ThreadPoolExecutor(4) as p:list(p.map(lambda w:get(w[1]),want))
sys.path.insert(0,here)
from extract import blocks,passages
key=lambda t:re.sub(r'[\s•–|]','',t)
DROP_H={'Breadcrumb','On This Page','Citations','Safe Infant Sleep for Trusted Caregivers (7.5 min)'}
DROP_T=re.compile(r'(Learn (more|how|the def|about more)|Read AAP|Video Length|Order the DVD|\* The Consumer).{0,200}$')
CREDIT=re.compile(r'(NIH|CDC|FDA|Centers for|Food and Drug|National|Department|Environmental|Consumer|U\.S\.|Office|Agency)[^.]{0,120}$')
def sections(raw,start,src):
    """One passage per section, so no sentence is shown without the text around it."""
    out=[];prev=''
    for x in passages(blocks(raw,start)):
        if x['h'] in DROP_H or DROP_T.match(x['t']) or CREDIT.match(x['t']):continue
        h=x['h']
        if h=='What you can do':h=prev+': What you can do'
        else:prev=h
        if out and out[-1]['h']==h:out[-1]['t']+='\n\n'+x['t']
        else:out.append({'h':h,'t':x['t']})
    whole=key(re.sub(r'\s+',' ',html.unescape(re.sub(r'(?s)<(script|style|sup)\b.*?</\1>|<[^>]+>','',raw))))
    for x in out:
        for ln in x['t'].split('\n'):assert key(ln) in whole,('NOT IN SOURCE',src,ln)
    return out
pages=[];missing=[]
for topic,t in want:
    try:h=next(h for h in E.parse(f"{cache}/{slug(t)}.xml").getroot().iter('health-topic') if h.get('title').lower()==t.lower() and h.get('language')=='English')
    except Exception:missing.append(t);continue
    raw=h.findtext('full-summary');ps=sections(raw,None,t)
    n=len(key(html.unescape(re.sub('<[^>]+>','',raw))));g=sum(len(key(x['h']))+len(key(x['t'])) for x in ps)
    if g<.93*n:print('CHECK',t,g,n)
    pages.append({'id':slug(t),'title':h.get('title'),'find':' '.join(a.text for a in h.findall('also-called')),'org':'MedlinePlus, National Library of Medicine','url':h.get('url'),'topic':topic,'passages':ps})
for l in open(here+'/webpages.txt'):
    topic,u,title,org=l.strip().split('|');raw=open(f"{sys.argv[2]}/{re.sub('[^a-z0-9]+','-',u[8:])}.html").read()
    ps=sections(raw,lambda t,a:t=='main' or a.get('role')=='main',title);assert len(ps)>3,title
    pages.append({'id':slug(title),'title':title,'org':org,'url':u,'topic':topic,'passages':ps})
links=json.load(open(here+'/links.json'))
for l in links['pages']:pages.append({'id':slug('link '+l['title']),'passages':[],**l})
by={p['title']:p for p in pages};qs=[]
for g in links['questions']:
    for q,refs in g['items']:
        r=[]
        for x in refs:
            t,_,sec=x.partition('#');p=by[t];i=next(i for i,y in enumerate(p['passages']) if y['h'].startswith(sec)) if sec else None;r.append([p['id'],i])
        qs.append({'topic':g['topic'],'q':q,'refs':r})
assert len({p['id'] for p in pages})==len(pages)
out={'questions':qs,'built':datetime.date.today().isoformat(),'pages':pages,'milestones':links['milestones'],'urgent':[slug('link Fever: When to Call the Pediatrician')]}
json.dump(out,open(here+'/../app/library.json','w'),ensure_ascii=False,indent=1)
print(len(pages),'pages',sum(len(p['passages']) for p in pages),'passages; not found:',missing)
