/* The people's minds. In the artifact they think through the viewer's Claude plan.
   To run elsewhere, replace connectMinds() so that `ask(prompt)` returns the parsed JSON. */
let useAI=true,ask=null,busy=false,lastAI=0,calls=0,aiMsg='';
async function connectMinds(){const s=window.claude?await window.claude.use('sample'):null;if(s)ask=p=>s.json(p)}
async function think(){
  if(!useAI||!ask||busy||!S||!speed||S.star.on||document.hidden||Date.now()-lastAI<45000)return;
  /* only eight people think at a time: whoever you follow, the leader, and the ones who matter most. The rest live on ordinary code. */
  const f=byId(Land.follow),who=[...new Set([...(f&&f.alive?[f]:[]),...keyPeople(40)])].filter(adult).slice(0,8);if(!who.length)return;
  /* the birth of Christ is never sent to the AI: its journal entries are marked holy and left out below */
  busy=true;lastAI=Date.now();urgent=false;aiMsg='They are thinking…';render();
  const world=S,sign=S.sign;S.think=S.hr;
  try{
    const data={date:dateText(S.day),hour:hourNow(),season:SEASON[seasonOf(S.day)],known:S.know.map(k=>([...KNOW,...LATER].find(x=>x[0]===k)||['',k])[1]),daysOfFood:Math.round(kcalStored()/(S.people.filter(p=>p.alive).length*2200)),weather:Object.keys(S.fx),strangeEvent:sign,population:S.people.filter(p=>p.alive).length,buildings:Object.fromEntries(Object.entries(S.built).filter(e=>e[1]&&e[0]!=='church')),beingBuilt:S.site&&S.site.k!=='church'?BUILD[S.site.k][0]:'',goods:Object.fromEntries(Object.entries(S.goods).filter(e=>e[1]>=1).map(([k,v])=>[k,Math.round(v)])),leadersPriority:S.rule,theyPrayTo:S.creed?CREED[S.creed][0]:undefined,storiesTheyTell:S.tales.length?S.tales.filter(x=>!S.star.born||x.k!=='promise').map(x=>x.t):undefined,thePromise:S.promise&&!S.star.born?{words:PROMISE,spokenBy:S.promise.who,generationsWaited:S.promise.gen}:undefined,ruler:crowned()?titled(byId(S.leader))+' of '+realmOf(S.realm).name:undefined,recoveringFrom:S.woe?woeName(S.woe):undefined,war:fighting(S.realm)?'at war over '+S.war.why:undefined,shops:S.shops.length?S.shops.map(s=>s.name):undefined,cityHas:S.more?cityOf()+' people':undefined,companies:S.firms.length?S.firms.map(f=>f.name+' ('+WARE[f.kind][0].toLowerCase()+')'):undefined,newspaper:S.paper&&S.paper.n?S.paper.name:undefined,trains:S.towns.some(t=>t.rail)||undefined,homesThatHave:Object.keys(S.homes).length?Object.fromEntries(Object.keys(HOMEHAS).filter(k=>homesWith(k)>.01).map(k=>[HOMEHAS[k][0].toLowerCase(),Math.round(homesWith(k)*100)+'%'])):undefined,otherTowns:S.towns.length?S.towns.map(t=>({name:t.name,people:t.folk.length,road:!!t.road})):undefined,recent:S.log.filter(l=>!l.holy).slice(0,8).map(l=>l.t),people:who.map(p=>({id:p.id,name:p.name,sex:p.sex,age:Math.floor(p.age/365),health:Math.round(p.health),conditions:Object.keys(p.cond),work:p.job||undefined,partner:(byId(p.mate)||{}).name,leader:p.id===S.leader||undefined,faith:belief(p)||undefined,lastThought:p.thought}))};
    const out=await ask((S.star.born?'You are the minds of people in a simulated world, long after its first humans. They live as people did in the age their inventions belong to. ':'You are the minds of the first humans in a survival simulation. ')+'They know only what is listed in "known"; they have no knowledge of our history, its religions or its holy books. Never mention Jesus, Christ, Mary, Joseph or angels, and never speak for them.'+(data.thePromise?' "thePromise" is something they may believe, doubt or ignore, but it has not been answered: nobody has come, and nobody says who it is or when.':'')+' Each decides for themself. "craft" is only for potters, weavers and smiths, and "pray" only once they know prayer. If one of them is marked leader, that person may also set "priority" for everyone, one of: '+Object.keys(RULE).join(', ')+'. Reply with JSON only: {"people":[{"id":1,"plan":"'+PLANS.join('|')+'","thought":"one short first-person thought"}],"priority":"","journal":"two sentences in third person about this moment"}. World: '+JSON.stringify(data));
    calls++;
    if(S===world){
      for(const o of out.people||[]){const p=who.find(q=>q.id===o.id);if(!p)continue;
        if(PLANS.includes(o.plan)){p.plan=o.plan;p.mind=S.hr}const th=String(o.thought||'').slice(0,200);if(!barred(th))p.thought=th}
      if(S.leader&&who.some(p=>p.alive&&p.id===S.leader)&&Object.hasOwn(RULE,String(out.priority))){setRule(String(out.priority));S.mindRule=S.day}
      if(out.journal&&!barred(String(out.journal)))note(String(out.journal).slice(0,400),true);
      if(S.sign===sign)S.sign=''}
    aiMsg='';
  }catch(e){const c=e&&e.code;
    if(c==='not_granted'){useAI=false;aiMsg='Minds are not allowed here, so they live on instinct.'}
    else if(c==='rate_limited'){lastAI=Date.now()+600000;aiMsg='Your usage limit was reached. They live on instinct for now.'}
    else aiMsg='A thought was lost. They will try again.'}
  busy=false;render()}
