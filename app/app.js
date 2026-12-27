{
const $=s=>document.querySelector(s),main=$("#main");
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):v!=null&&e.setAttribute(n,v);e.append(...k.filter(x=>x!=null));return e};
const KEY="baby-library-v1";let me={};try{me=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(me));return true}catch{return false}};
let lib={pages:[],questions:[],milestones:[],urgent:[]},age=null;
const tel=n=>"tel:"+n.replace(/[^\d+]/g,"");
const line=(name,num,note)=>el("li",{class:"contact"},el("div",{},el("strong",{},name),el("br"),note?el("small",{},note):null),el("a",{class:"call",href:tel(num),"aria-label":`Call ${name}`},num));
const LINES=[["Emergency","911","Not breathing, choking, unresponsive, or a seizure"],["Poison Control","1-800-222-1222","Free, 24 hours. Call for any swallowed medicine or product"],["988 Lifeline","988","Call or text, 24 hours, for a mental health crisis"],["Maternal Mental Health","1-833-852-6262","Call or text, 24 hours, for new and expecting mothers"],["Vanderbilt Children’s ER","615-343-2996","2200 Children’s Way, Nashville. Open 24 hours. For life-threatening problems, call 911"]];
const months=()=>{if(!me.birth)return null;const[y,m,d]=me.birth.split("-").map(Number),n=new Date;return Math.max(0,(n.getFullYear()-y)*12+n.getMonth()+1-m-(n.getDate()<d?1:0))};
const doctor=()=>me.docPhone?el("ul",{},line(me.docName||"Pediatrician",me.docPhone,"Office"),me.afterPhone?line("After hours",me.afterPhone,"Nights and weekends"):null):el("p",{},"No pediatrician saved yet. ",el("a",{href:"#contacts"},"Add the number"));
const ageName=m=>m<24?`${m} month${m===1?"":"s"}`:m%12?`${Math.floor(m/12)} years ${m%12} months`:`${m/12} years`;
function milestones(){const M=lib.milestones,box=el("section",{},el("h2",{},"Milestones"));
 if(!M.length){box.append(el("p",{class:"soft"},"Milestones have not been loaded."));return box}
 const now=months();if(age==null)age=(now==null?M[0]:M.find(x=>x.months>=now)||M.at(-1)).months;
 if(now!=null)box.append(el("p",{},`${me.baby||"Baby"} is ${ageName(now)} old.`));else box.append(el("p",{},el("a",{href:"#contacts"},"Add a birth date")," to open the right age automatically."));
 box.append(el("div",{class:"ages"},...M.map(x=>el("button",{type:"button","aria-pressed":String(x.months===age),onclick:()=>{age=x.months;const n=milestones();box.replaceWith(n);n.querySelector("[aria-pressed=true]").focus()}},x.label))));
 const cur=M.find(x=>x.months===age);box.append(el("p",{class:"soft"},`What most children do by ${cur.label}`));
 for(const g of cur.groups)box.append(el("h3",{},g.name),el("ul",{class:"bullets"},...g.items.map(i=>el("li",{},i))));
 box.append(el("p",{},el("a",{href:cur.url,target:"_blank",rel:"noopener"},`Read the full page at ${cur.org}`)));return box}
const byId=id=>lib.pages.find(p=>p.id===id);
const questions=()=>{const by={};lib.questions.forEach((q,i)=>(by[q.topic]??=[]).push(el("li",{},el("a",{class:"q",href:"#ask-"+i},q.q))));return Object.entries(by).flatMap(([t,l])=>[el("h2",{},t),el("ul",{},...l)])};
const V={
home:()=>[el("h2",{},"Pediatrician"),doctor(),...questions(),lib.milestones.length?milestones():null,el("h2",{},"Emergency lines"),el("ul",{},...LINES.map(l=>line(...l)))],
urgent:()=>[el("div",{class:"alert"},el("h2",{},"In an emergency, call 911"),el("p",{},"Don’t use this app to decide whether to call."),el("a",{class:"call",href:"tel:911"},"Call 911")),el("ul",{},...LINES.slice(1).map(l=>line(...l))),el("h2",{},"Pediatrician"),doctor(),...lib.urgent.map(byId).filter(Boolean).flatMap(p=>card(p,[]))],
topics:()=>{const by={};lib.pages.forEach(p=>(by[p.topic]??=[]).push(p));return[el("h2",{},"Every approved page"),el("p",{class:"soft"},"Search looks at these pages and nothing else."),...Object.entries(by).flatMap(([t,ps])=>[el("h3",{},t),el("ul",{},...ps.map(p=>el("li",{},p.passages.length?el("a",{href:"#page-"+p.id},p.title):el("a",{href:p.url,target:"_blank",rel:"noopener"},p.title),el("br"),el("small",{},p.org+(p.passages.length?"":" · opens their website")))))])]},
contacts:()=>{const F=[["baby","Baby’s name","text"],["birth","Birth date","date"],["docName","Pediatrician or office name","text"],["docPhone","Office phone","tel"],["afterPhone","After-hours phone","tel"]],msg=el("p",{role:"status"});
 return[el("h2",{},"Your contacts"),el("p",{class:"soft"},"Saved only on this phone."),el("form",{onsubmit:e=>{e.preventDefault();F.forEach(([k])=>me[k]=$("#c-"+k).value.trim());age=null;head();msg.textContent=save()?"Saved.":"This browser would not save. Turn off private browsing and try again."}},...F.flatMap(([k,l,t])=>{const i=el("input",{id:"c-"+k,type:t,autocomplete:"off"});i.value=me[k]||"";return[el("label",{for:"c-"+k},l),i]}),el("p",{},el("button",{},"Save")),msg)]}};
const cite=p=>el("p",{class:"soft"},p.org+(p.reviewed?` · Page dated ${p.reviewed}`:""));
const hl=(t,q)=>{const w=new Set(q?Search.toks(q):[]),b=el("blockquote");t.split(/(\s+)/).forEach(x=>{const k=x.trim()&&Search.toks(x)[0];b.append(k&&w.has(k)?el("mark",{},x):x)});return b};
const open=p=>el("p",{},el("a",{class:"call",href:p.url,target:"_blank",rel:"noopener"},"Read the original"));
const card=(p,hits,q)=>el("article",{},el("h2",{},p.title),cite(p),...(hits.length?hits.flatMap(x=>[x.h&&x.h!==p.title?el("h3",{},x.h):null,hl(x.t,q)]):[el("p",{},"Approved page. Its words can’t be shown here, so open it to read.")]),open(p));
const LEAP="Nothing quoted in this app uses the words “developmental leap.” The closest approved pages are below.";
function results(q){const r=Search.find(q);
 if(!r.length)return[el("h2",{},"Not found in your approved sources"),el("p",{},"Try fewer or different words, or ask your pediatrician."),doctor()];
 return[el("p",{class:"soft"},"Exact words from your approved sources."),/\bleaps?\b/i.test(q)?el("p",{},LEAP):null,...r.map(({page:p,hits})=>card(p,hits,q))]}
const ask=q=>[el("h2",{},q.q),el("p",{class:"soft"},"Approved pages on this. If something worries you, call the pediatrician."),...q.refs.map(([id,i])=>{const p=byId(id);return card(p,i==null?p.passages.slice(0,6):[p.passages[i]])})];
const page=p=>[el("h2",{},p.title),cite(p),...p.passages.flatMap(s=>[s.h&&s.h!==p.title?el("h3",{},s.h):null,hl(s.t)]),open(p)];
function head(){$("#title").textContent=me.baby?`${me.baby}’s library`:"Baby library"}
function show(){const h=location.hash.slice(1)||"home",p=h.startsWith("page-")&&lib.pages.find(x=>x.id===h.slice(5));
 const a=h.startsWith("ask-")&&lib.questions[h.slice(4)];
 main.replaceChildren(...(a?ask(a):h==="results"&&$("#q").value.trim()?results($("#q").value):p?page(p):(V[h]||V.home)()).filter(Boolean));
 document.querySelectorAll("nav a").forEach(a=>a.hash==="#"+h?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));scrollTo(0,0)}
$("#f").addEventListener("submit",e=>{e.preventDefault();if(!$("#q").value.trim())return;$("#q").blur();location.hash==="#results"?show():location.hash="results"});
addEventListener("hashchange",()=>{show();main.focus({preventScroll:true})});
head();show();
fetch("library.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{lib=j;Search.load(j);$("#scope").textContent=`${j.pages.filter(p=>p.passages.length).length} approved pages quoted, ${j.pages.filter(p=>!p.passages.length).length} linked. Nothing else.`;show()}).catch(()=>$("#scope").textContent="The library did not load. Close the app and open it again.");
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
}
