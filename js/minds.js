/* The people's minds. In the artifact they think through the viewer's Claude plan.
   To run elsewhere, replace connectMinds() so that `ask(prompt)` returns the parsed JSON. */
let useAI=true,ask=null,busy=false,lastAI=0,calls=0,aiMsg='';
async function connectMinds(){const s=window.claude?await window.claude.use('sample'):null;if(s)ask=p=>s.json(p)}
async function think(){
  if(!useAI||!ask||busy||!S||!speed||document.hidden||Date.now()-lastAI<45000)return;
  const who=S.people.filter(p=>p.alive&&adult(p)).slice(0,8);if(!who.length)return;
  busy=true;lastAI=Date.now();urgent=false;aiMsg='They are thinking…';render();
  const world=S,sign=S.sign;S.think=S.hr;
  try{
    const data={date:dateText(S.day),hour:hourNow(),season:SEASON[seasonOf(S.day)],known:S.know,daysOfFood:Math.round(kcalStored()/(S.people.filter(p=>p.alive).length*2200)),weather:Object.keys(S.fx),strangeEvent:sign,recent:S.log.slice(0,8).map(l=>l.t),people:who.map(p=>({id:p.id,name:p.name,sex:p.sex,age:Math.floor(p.age/365),health:Math.round(p.health),conditions:Object.keys(p.cond),lastThought:p.thought}))};
    const out=await ask('You are the minds of the first humans in a survival simulation. They know only what is listed in "known"; they have no knowledge of our history. Each decides for themself. Once "words" is known, unnamed people may invent a short original name. Reply with JSON only: {"people":[{"id":1,"name":"","plan":"'+PLANS.join('|')+'","thought":"one short first-person thought"}],"journal":"two sentences in third person about this moment"}. World: '+JSON.stringify(data));
    calls++;
    if(S===world){
      for(const o of out.people||[]){const p=who.find(q=>q.id===o.id);if(!p)continue;
        if(PLANS.includes(o.plan))p.plan=o.plan;p.thought=String(o.thought||'').slice(0,200);
        if(o.name&&has('words')&&/^(The |Child |Stranger )/.test(p.name))p.name=String(o.name).slice(0,20)}
      if(out.journal)note(String(out.journal).slice(0,400),true);
      if(S.sign===sign)S.sign=''}
    aiMsg='';
  }catch(e){const c=e&&e.code;
    if(c==='not_granted'){useAI=false;aiMsg='Minds are not allowed here, so they live on instinct.'}
    else if(c==='rate_limited'){lastAI=Date.now()+600000;aiMsg='Your usage limit was reached. They live on instinct for now.'}
    else aiMsg='A thought was lost. They will try again.'}
  busy=false;render()}
