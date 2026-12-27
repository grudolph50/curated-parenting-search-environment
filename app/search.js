// Finds passages in the approved library. It never writes text: it only ranks what is already there.
const Search=(()=>{
const STOP=new Set("a an and are as at be been but by can could did do does for from get got had has have her hers him his how i if in into is it its just me my of on or our she he they them their should so than that the there these this to too us was we were what when where which who why will with would you your baby babies infant infants child children kid kids toddler toddlers son daughter little one ok okay safe normal much many old about need needs give start stop make long often really very also not no am im don doesn t s during while at after before some any more less almost suddenly lately lot lots keep keeps isnt arent doesnt dont wont cant hasnt something someone because like just thing things month months week weeks year years day days".split(" "));
// Everyday words -> the words medical sources use.
const SAME=[["vomit","vomits","vomited","throw up","throws up","throwing up","threw up","puke","puking","vomiting"],["spit up","spits up","spitting up","reflux","spitup"],["poop","pooping","stool","bowel movement","poo"],["pee","peeing","urine","urinate"],["fever","temperature","hot"],["diarrhea","runny poop"],["constipation","constipated"],["tylenol","acetaminophen"],["motrin","advil","ibuprofen"],["pacifier","binky","paci"],["tummy","belly","stomach","abdomen"],["breastfeed","breastfeeding","nursing","breast milk","breastmilk"],["formula","bottle"],["shot","shots","vaccine","vaccines","immunization","immunizations"],["solids","solid foods","solid food"],["peanut","peanuts","peanut butter"],["sleep","sleeping","asleep","nap","naps"],["crib","bassinet"],["car seat","carseat"],["tantrum","tantrums","meltdown","meltdowns"],["teething","teeth","tooth"],["rash","rashes","bumps"],["cold","runny nose","congestion","stuffy"],["ear infection","earache"],["choke","choking"],["potty","toilet"],["screen","screens","tv","tablet"],["roll","rolls","rolling","rolled","roll over","rolls over","rolling over","rolled over"],["twitch","twitches","twitching","jerk","jerks","jerking","jerky","movement","movements","moving","moves","move","moved","myoclonus"],["eat","eats","eating","ate","appetite","hungry","hunger","feed","feeds","feeding","feedings","refuse","refuses","refusing"],["growth spurt","growth spurts","leap","leaps","developmental leap","developmental leaps"],["wake","wakes","wakes up","waking","waking up","woke","wakeful"],["bite","bites","biting","bit"],["hit","hits","hitting","aggressive","aggression"],["clingy","separation anxiety","clings"],["behavior","behaviors","behaviour","misbehaving","acting out","misbehave"],["picky","picky eater","fussy eater","choosy"],["diet","nutrition"],["crying","cry","cries","colic","fussy"]];
const norm=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9.]+/g," ").replace(/\.(?!\d)/g," ").trim();
const stem=w=>w.length<5?w:w.replace(/(ies)$/,"y").replace(/(ing|ed|es|s)$/,"").replace(/(.)\1$/,"$1").replace(/e$/,"");
const phrases=[];SAME.forEach((g,i)=>g.forEach(p=>phrases.push([norm(p),"zz"+i])));phrases.sort((a,b)=>b[0].length-a[0].length);
const toks=s=>{let t=" "+norm(s)+" ";for(const[p,c]of phrases)t=t.split(" "+p+" ").join(" "+c+"  ");return t.split(/\s+/).filter(w=>w&&!STOP.has(w)).map(w=>w.startsWith("zz")?w:stem(w))};
const LEAP=toks("leap")[0];
let docs=[],df={},avg=1;
function load(lib){docs=[];df={};
 for(const p of lib.pages)for(const s of p.passages.length?p.passages:[{t:"",h:""}]){const tf={};const add=(x,n)=>toks(x).forEach(w=>tf[w]=(tf[w]||0)+n);add(s.t,1);add(s.h||"",4);add(p.title,2);if(!s.t)add(p.find||"",2);
  docs.push({p,s,tf,len:toks(s.t).length+4});for(const w in tf)df[w]=(df[w]||0)+1}
 avg=docs.reduce((a,d)=>a+d.len,0)/(docs.length||1)}
const idf=w=>Math.log(1+(docs.length-(df[w]||0)+.5)/((df[w]||0)+.5));
function find(q){let ws=[...new Set(toks(q))];
 // A bare number that no source mentions ("fever 101") should not block the rest of the question.
 const known=ws.filter(w=>df[w]||!/^[\d.]+$/.test(w));if(known.length)ws=known;
 // "Leap" is not a word the sources use: it can add matches but never rule one out.
 const need=ws.filter(w=>w!==LEAP),must=need.length?need:ws;if(!ws.length||!docs.length)return[];
 const total=must.reduce((a,w)=>a+idf(w),0),out=[];
 for(const d of docs){let sc=0,cov=0;for(const w of ws){const f=d.tf[w];if(!f)continue;if(must.includes(w))cov+=idf(w);sc+=idf(w)*f*2.2/(f+1.2*(.25+.75*d.len/avg))}
  // A passage must cover most of the question's meaningful words, or it is not offered.
  if(cov/total>=.6)out.push({d,sc:sc*(cov/total)})}
 out.sort((a,b)=>b.sc-a.sc);const pages=new Map;
 for(const{d,sc}of out){const g=pages.get(d.p)||{page:d.p,score:sc,hits:[]};if(d.s.t&&g.hits.length<2)g.hits.push(d.s);pages.set(d.p,g)}
 const all=[...pages.values()],top=all[0]?.score;return all.filter(g=>g.score>=top*(ws.includes(LEAP)?.1:.3)).slice(0,8)}
return{load,find,toks}})();
if(typeof module!=="undefined")module.exports=Search;
