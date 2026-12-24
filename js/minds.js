/* The people's minds. In the artifact they think through the viewer's Claude plan.
   To run elsewhere, replace connectMinds() so that `ask(prompt)` returns the parsed JSON. */
let useAI=true,ask=null,busy=false,lastAI=0,aiMsg='';
/* How often they think: never twice within `gap` real seconds. One thought covers the whole valley and all that has happened since the last.
   Big news (`urgent`) always asks for one. Otherwise there is at most one in `hours` hours of their world, and a day on which nothing happened gets none, unless `quiet` hours have gone by, which is as long as a plan of theirs lasts.
   When the days go by faster than the gap, a thought about an ordinary day would come too late to matter, so only big news gets one. The rules decide everything else. */
const THINK={gap:300,hours:24,quiet:72},MOST=3600/THINK.gap;
/* What this visit has used. A thought that is lost on the way counts too, because it may have been charged. The page can only count thoughts: it cannot see the plan. */
const Used={n:0,big:0,sent:0,got:0,back:0};
const wordsIn=t=>(String(t).match(/[\p{L}\p{N}’']+/gu)||[]).length;
/* the most thoughts an hour about ordinary days, at this speed */
const perHour=v=>v>0&&v*THINK.gap<=THINK.hours*3600?v/THINK.hours:0;
function paceText(v){const n=perHour(v);return!useAI||!(v>0)?'no thoughts':!n?'only for big news, at most '+MOST+' an hour':n>=1?'at most 1 thought every '+Math.round(60/n)+' minutes':'at most 1 thought every '+Math.round(1/n)+' hours'}
function costText(){return useAI?'While you watch, the people think with Claude, using your Claude plan. One thought covers the whole valley. At real time that is '+paceText(1)+', and a few more for big news. It is never more than '+MOST+' an hour, however fast you go. Nothing is used while the world is paused or the page is hidden.':'Their minds are off. They live on instinct, and nothing of your plan is used.'}
function usedText(){const u=Used;return(u.n===1?'1 thought':u.n+' thoughts')+' used this visit'+(u.big?', '+(u.big===u.n?u.n===1?'':'all ':u.big+' of them ')+'for big news':'')+'.'+(u.back?' On average one sends about '+Math.round(u.sent/u.n)+' words to Claude and gets '+Math.round(u.got/u.back)+' back.':'')}
function nowText(){return speed?'At this speed: '+paceText(speed)+(useAI&&perHour(speed)&&perHour(speed)<MOST?', and a few more when there is big news.':'.'):'The world is paused, so nothing is used.'}
async function connectMinds(){const s=window.claude?await window.claude.use('sample'):null;if(s)ask=p=>s.json(p)}
/* what has happened since they last thought */
const sinceThen=()=>S.log.filter(l=>!l.ai&&!l.holy&&l.d*24+(l.h||0)>=(S.think??-99));
const worthIt=()=>urgent||S.think==null||perHour(speed)>0&&S.hr-S.think>=(sinceThen().length?THINK.hours:THINK.quiet);
/* the work of everyone who is not asked by name, the most common first */
function trades(who){const m=new Map();for(const p of S.people)if(p.alive&&adult(p)&&!who.includes(p)){const k=p.job||'gatherer';if(!m.has(k))m.set(k,[]);m.get(k).push(p)}
  return[...m].sort((a,b)=>b[1].length-a[1].length).slice(0,6)}
async function think(){
  if(!useAI||!ask||busy||!S||!speed||S.star.on||document.hidden||Date.now()-lastAI<THINK.gap*1000||!worthIt())return;
  /* eight people choose for themselves: whoever you follow, the leader, and the ones who matter most. The others get a thought that fits their work, but what they do stays with the rules. */
  const f=byId(Land.follow),who=[...new Set([...(f&&f.alive?[f]:[]),...keyPeople(40)])].filter(adult).slice(0,8);if(!who.length)return;
  /* the birth of Christ is never sent to the AI: its journal entries are marked holy and left out below */
  const rest=trades(who),news=sinceThen(),big=urgent,before=S.think;busy=true;lastAI=Date.now();urgent=false;aiMsg='They are thinking…';render();
  const world=S,sign=S.sign;let size=0;S.think=S.hr;
  try{
    const data={date:dateText(S.day),hour:hourNow(),season:SEASON[seasonOf(S.day)],known:S.know.map(k=>([...KNOW,...LATER].find(x=>x[0]===k)||['',k])[1]),daysOfFood:Math.round(kcalStored()/(S.people.filter(p=>p.alive).length*2200)),weather:Object.keys(S.fx),strangeEvent:sign,population:S.people.filter(p=>p.alive).length,buildings:Object.fromEntries(Object.entries(S.built).filter(e=>e[1]&&e[0]!=='church')),beingBuilt:S.site&&S.site.k!=='church'?BUILD[S.site.k][0]:'',goods:Object.fromEntries(Object.entries(S.goods).filter(e=>e[1]>=1).map(([k,v])=>[k,Math.round(v)])),leadersPriority:S.rule,theyPrayTo:S.creed?CREED[S.creed][0]:undefined,storiesTheyTell:S.tales.length?S.tales.filter(x=>!S.star.born||x.k!=='promise').map(x=>x.t):undefined,thePromise:S.promise&&!S.star.born?{words:PROMISE,spokenBy:S.promise.who,generationsWaited:S.promise.gen}:undefined,ruler:crowned()?titled(byId(S.leader))+' of '+realmOf(S.realm).name:undefined,folkBeliefs:loreNote(),recoveringFrom:S.woe?woeName(S.woe):undefined,war:fighting(S.realm)?'at war over '+S.war.why:feuding(S.realm)?'a quarrel with '+foeOf(S.realm).name+' over '+quarrel().why+', '+FEUD[feuding(S.realm)][0].toLowerCase():undefined,protest:crowdAt(0)?STREET[crowdAt(0).step][0].toLowerCase()+' against '+CAUSE[crowdAt(0).k][0]:undefined,shops:S.shops.length?S.shops.map(s=>s.name):undefined,cityHas:S.more?cityOf()+' people':undefined,companies:S.firms.length?S.firms.map(f=>f.name+' ('+WARE[f.kind][0].toLowerCase()+')'):undefined,newspaper:S.paper&&S.paper.n?S.paper.name:undefined,trains:S.towns.some(t=>t.rail)||undefined,homesThatHave:Object.keys(S.homes).length?Object.fromEntries(Object.keys(HOMEHAS).filter(k=>homesWith(k)>.01).map(k=>[HOMEHAS[k][0].toLowerCase(),Math.round(homesWith(k)*100)+'%'])):undefined,otherTowns:S.towns.length?S.towns.map(t=>({name:t.name,people:t.folk.length,road:!!t.road})):undefined,recent:[...new Set([...news.filter(l=>l.big),...S.log.filter(l=>!l.holy)])].slice(0,10).map(l=>l.t),everyoneElse:rest.length?Object.fromEntries(rest.map(([k,l])=>[k,l.length])):undefined,people:who.map(p=>({id:p.id,name:p.name,sex:p.sex,age:Math.floor(p.age/365),health:Math.round(p.health),conditions:Object.keys(p.cond),work:p.job||undefined,partner:(byId(p.mate)||{}).name,leader:p.id===S.leader||undefined,nature:natureOf(p).join(', '),friends:friendsOf(p.id).map(i=>(byId(i)||{}).name).filter(Boolean).join(', ')||undefined,rival:(byId(rivalOf(p.id))||{}).name,faith:belief(p)||undefined,lastThought:p.thought}))};
    const say=(S.star.born?'You are the minds of people in a simulated world, long after its first humans. They live as people did in the age their inventions belong to. ':'You are the minds of the first humans in a survival simulation. ')+'They know only what is listed in "known"; they have no knowledge of our history, its religions or its holy books. Never mention Jesus, Christ, Mary, Joseph or angels, and never speak for them.'+(data.thePromise?' "thePromise" is something they may believe, doubt or ignore, but it has not been answered: nobody has come, and nobody says who it is or when.':'')+' "recent" is what has happened since they last thought, the greatest things first. Each decides for themself what to do in the next days, and thinks and speaks as their "nature" says. ' +(rest.length?'"everyoneElse" is how many others do each kind of work: give each kind two short first-person thoughts under "others", which any of them could have. ':'')+'"craft" is only for potters, weavers and smiths, and "pray" only once they know prayer. If one of them is marked leader, that person may also set "priority" for everyone, one of: '+Object.keys(RULE).join(', ')+'. Reply with JSON only: {"people":[{"id":1,"plan":"'+PLANS.join('|')+'","thought":"one short first-person thought"}],'+(rest.length?'"others":{"'+rest[0][0]+'":["",""]},':'')+'"priority":"","journal":"two sentences in third person about these days"}. World: '+JSON.stringify(data);
    size=wordsIn(say);Used.n++;if(big)Used.big++;Used.sent+=size;
    const out=await ask(say);
    Used.got+=wordsIn(JSON.stringify(out));Used.back++;
    if(S===world){
      for(const o of out.people||[]){const p=who.find(q=>q.id===o.id);if(!p)continue;
        if(PLANS.includes(o.plan)){p.plan=o.plan;p.mind=S.hr}const th=String(o.thought||'').slice(0,200);if(!barred(th))p.thought=th}
      for(const[k,l]of rest){const a=out.others&&Object.hasOwn(out.others,k)?out.others[k]:null,t=(Array.isArray(a)?a:[]).slice(0,3).map(x=>String(x||'').slice(0,200)).filter(x=>x&&!barred(x));if(t.length)l.forEach((p,i)=>p.thought=t[i%t.length])}
      if(S.leader&&who.some(p=>p.alive&&p.id===S.leader)&&Object.hasOwn(RULE,String(out.priority))){setRule(String(out.priority));S.mindRule=S.day}
      if(out.journal&&!barred(String(out.journal)))note(String(out.journal).slice(0,400),true);
      if(S.sign===sign)S.sign=''}
    aiMsg='';
  }catch(e){const c=e&&e.code;
    /* one that was turned away at the door used nothing */if(size&&(c==='not_granted'||c==='rate_limited')){Used.n--;if(big)Used.big--;Used.sent-=size;/* so the news is still waiting for them */if(S===world){S.think=before;urgent=urgent||big}}
    if(c==='not_granted'){useAI=false;aiMsg='Minds are not allowed here, so they live on instinct.'}
    else if(c==='rate_limited'){lastAI=Date.now()+600000;aiMsg='Your usage limit was reached. They live on instinct for now.'}
    else aiMsg='A thought was lost. They will try again.'}
  busy=false;render()}
