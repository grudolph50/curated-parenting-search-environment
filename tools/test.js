// Lines starting with ! must find nothing. Everything else must find something.
const fs=require("fs"),S=require("../app/search.js");S.load(require("../app/library.json"));let bad=0;
for(const l of fs.readFileSync(__dirname+"/questions_test.txt","utf8").trim().split("\n")){const no=l[0]==="!",r=S.find(l.replace("! ",""));const ok=no===!r.length;bad+=!ok;console.log(ok?"ok":"FAIL",l,"=>",r.slice(0,4).map(x=>x.page.title.slice(0,40)+(x.hits[0]?.h?" ["+x.hits[0].h.slice(0,40)+"]":"")).join(" ; "))}
console.log(bad+" failed");process.exit(bad?1:0);
