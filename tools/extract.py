"""Turn HTML into passages without changing a word. A passage is a paragraph, or a lead-in line with its whole list."""
import re
from html.parser import HTMLParser
SKIP={'script','style','nav','header','footer','aside','form','button','svg','noscript','iframe','select','sup'}  # sup = footnote numbers
VOID={'br','img','input','meta','link','hr','source','wbr','area','col','embed'}
BLOCK={'p','table','tr','div','section','article','ul','ol','li','h1','h2','h3','h4','h5','h6','main','blockquote','dd','dt','dl','figure','details','summary'}
class P(HTMLParser):
    def __init__(s,start):
        super().__init__();s.start=start;s.on=start is None;s.stack=[];s.skip=0;s.out=[];s.buf='';s.kind='p';s.lists=0;s.from_=None;s.sk=set();s.row=0
    def inh(s):return any(re.fullmatch('h[1-6]',x) for x in s.stack)
    def flush(s):
        t=re.sub(r'\s+',' ',s.buf).strip()
        if t:s.out.append((s.kind,s.lists,t))
        s.buf=''
    def handle_starttag(s,t,a):
        if t in VOID:
            if t=='br':s.buf+=' '
            return
        d=dict(a);s.stack.append(t)
        if not s.on and s.start(t,d):s.on=True;s.from_=len(s.stack)
        if t in('td','th') and s.on and not s.skip:
            if s.row:s.buf+=' | '
            s.row=1
        if t in SKIP and not (t=='button' and s.inh()):s.skip+=1;s.sk.add(len(s.stack))
        if t in BLOCK and s.on and not s.skip:
            s.flush()
            if t in('ul','ol'):s.lists+=1
            if t=='tr':s.row=0
            s.kind='li' if t=='tr' else 'h' if re.fullmatch('h[1-6]',t) or t in('summary','dt') else 'li' if t=='li' or (s.lists and t!='ul') else 'p'
    def handle_endtag(s,t):
        if t in VOID or t not in s.stack:return
        while s.stack:
            x=s.stack.pop()
            if x in BLOCK and s.on and not s.skip:
                s.flush()
                if x in('ul','ol'):s.lists=max(0,s.lists-1)
                s.kind='li' if s.lists else 'p'
            if len(s.stack)+1 in s.sk:s.skip-=1;s.sk.discard(len(s.stack)+1)
            if s.from_ and len(s.stack)<s.from_:s.on=False;s.from_=None;s.start=lambda *_:False
            if x==t:break
    def handle_data(s,d):
        if s.on and not s.skip:s.buf+=d
def blocks(html,start=None):
    p=P(start);p.feed(html);p.close();p.flush();return p.out
def passages(bl):
    ps=[];h='';lead=None;items=[]
    def end():
        nonlocal lead,items
        if items:ps.append({'h':h,'t':'\n'.join(([lead] if lead else [])+items)})
        elif lead:ps.append({'h':h,'t':lead})
        lead=None;items=[]
    for k,d,t in bl:
        if k=='h':end();h=t
        elif k=='li':items.append(('  – ' if d>1 else '• ')+t)
        else:
            end();lead=t   # held: a following list joins it
    end();return ps
