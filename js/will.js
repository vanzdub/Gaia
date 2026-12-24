/* What the owner can do from above, and how the towns feel about it: gentle powers that cost belief, dreams, mood, and the turning points a what-if can go back to.
   No drawing. Nothing here may touch the birth, the life of Christ, the promise or the feasts: while the world waits for one of those days no power works and no dream is
   sent, and a what-if stops before it reaches one. Only what people pray to (p.bel) can be spent, never what they think of the news (p.word, p.rise). */

/* ---------- mood and belief ---------- */
const prayers=t=>folkOf(t).filter(p=>p.age>12*365&&p.bel>=0);
/* how strongly a place believes, from 0 to 100, or -1 where nobody prays yet */
function beliefIn(t){const a=prayers(t);return a.length&&(t?t.creed:S.creed)?a.reduce((s,p)=>s+p.bel,0)/a.length:-1}
const MOODS=[[72,'Joyful','#7fd6a4'],[57,'Content','#bcd99a'],[43,'Calm','#e4dfcb'],[28,'Worried','#f3b06c'],[-1,'Troubled','#ff8266']];
const moodWord=v=>MOODS.find(m=>v>=m[0]);
/* a place that has been given something: t.good is {k,until} for another town, the valley keeps it in S.fx */
const blessed=(t,k)=>t?!!t.good&&t.good.k===k&&S.day<t.good.until:!!S.fx[k];
const quietAt=t=>blessed(t,'quiet');
/* how the people of a place feel, from 0 to 100, and the reasons that weigh most. Worked out from what is there, never stored. */
function moodOf(t){const why=[],w=woeOf(t),add=(n,x)=>{if(n)why.push([n,x])};
  if(blessed(t,'harvest'))add(9,'a good harvest');if(quietAt(t))add(8,'a quiet season');if(fighting(t?t.realm:S.realm))add(-13,'the war');else if(feuding(t?t.realm:S.realm)>1)add(-2*feuding(t?t.realm:S.realm),'a quarrel at the border');{const c=crowdAt(t?t.id:0);if(c)add(-4-3*c.step,c.step>3?'a riot':'a protest against '+CAUSE[c.k][0])}
  if(w)add(w.ill?-26:-5-Math.round(9*w.broke.length/Math.max(1,w.all)),w.ill?'a great sickness':'getting over '+(w.k==='sickness'?w.n:WOE[w.k].replace(/^T/,'t')));
  if(t){if(blessed(t,'heal'))add(9,'the sick are well again');if(!t.road)add(-5,'far from everyone');if(t.shrine)add(3,'a shrine of their own');if(t.rail)add(4,'the railway');if(t.folk.length>=capOf(t)*.9)add(-4,'crowded houses')}
  else{const live=folkOf(null),n=live.length||1,d=foodDays(),ill=live.filter(p=>Object.keys(p.cond).length).length/n,trust=S.leader?Math.round((S.trust-50)*.16):0;
    if(S.sky.lean||d<4)add(-24,'hunger');else if(d<10)add(-9,'little food');else if(d>30)add(9,'plenty of food');
    if(S.plague)add(-18,'sickness');else if(ill>.12)add(-8,'many are ill');else if(ill<.03)add(5,'good health');
    if(has('village')&&beds()<n)add(-6,'too few beds');if(S.fx.drought)add(-9,'the drought');if(S.fx.storm)add(-6,'the storm');if(S.lore&&S.lore.fear>30)add(-Math.round(S.lore.fear/7),'fear of witches');if(festToday())add(10,'the festival');
    if(trust)add(trust,trust>0?'a leader they trust':'a leader they do not trust');if(!has('fire')||!S.built.home&&!S.built.lean)add(-7,'no roof and no fire')}
  why.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));const v=clamp(52+why.reduce((s,x)=>s+x[0],0),0,100),m=moodWord(v);
  return{v,word:m[1],colour:m[2],/* the reasons that fit the mood */why:(l=>l.length?l:why)(why.filter(x=>x[0]>0===v>=52)).slice(0,2).map(x=>x[1])}}
const feelings=()=>[null,...S.towns].map(t=>({id:t?t.id:0,name:t?t.name:S.place||'The valley',bel:Math.round(beliefIn(t)),...moodOf(t)}));

/* ---------- powers ----------
   Name, what it costs in belief, 1 when it can go to another town, what it does, and the story it may become. The hard ones cost nothing, as before. */
const POWER={
  rain:['Soft rain',4,0,'Ends a drought and wets the fields.','rain'],harvest:['A good harvest',8,1,'Four months in which the land gives more.'],quiet:['A quiet season',10,1,'Three months without storms, battles or new sickness.'],
  heal:['Healing',12,1,'Those who are ill get better.'],gift:['Gift of food',3,0,'Meat for everyone, for a few days.','gift'],
  quarrel:['A quarrel',0,0,''],unrest:['Unrest',0,1,''],
  drought:['Drought',0,0,'','drought'],storm:['Storm',0,0,'','storm'],sick:['Sickness',0,0,'','sickness'],sign:['Sign in the sky',0,0,'','sign']};
const GENTLE=['rain','harvest','quiet','heal','gift'],LEAST=10; /* belief never falls below this by spending it */
/* what a power costs there now. Where nobody prays yet there is nothing to spend, so it is free. */
const priceOf=(k,t)=>beliefIn(t)<0?0:POWER[k][1];
/* why it cannot be used now, or '' */
function cannot(k,t){if(S.star.on)return'The world is waiting for you first.';if(over())return'Nobody is left.';if(t&&!POWER[k][2])return'Only for the first town.';
  const c=priceOf(k,t);if((k==='rain'&&S.fx.rain)||blessed(t,k))return'It is at work now.';if(k==='quarrel'&&mayQuarrel())return mayQuarrel();if(k==='unrest'&&mayRise(t))return mayRise(t);if(k==='heal'&&!(t?t.woe&&t.woe.ill:folkOf(null).some(p=>Object.keys(p.cond).length)))return'Nobody is ill there.';
  return c&&beliefIn(t)-c<LEAST?'Too few pray for it now.':''}
function usePower(k,id=0){const t=id?townById(id):null,P=POWER[k];if(!P||id&&!t||cannot(k,t))return'';const at=t?t.name:S.place||'the valley',c=priceOf(k,t);
  crossroads('power','You sent '+{rain:'soft rain',harvest:'a good harvest',quiet:'a quiet season',heal:'healing',gift:'food',drought:'a drought',storm:'a storm',sick:'a sickness',quarrel:'a quarrel',unrest:'unrest',sign:'a sign in the sky'}[k]+' to '+at,
    [['not','You did nothing'],...GENTLE.filter(g=>g!==k&&(k==='drought'||k==='storm'||k==='quarrel'||k==='unrest'||c)&&!cannot(g,t)).slice(0,2).map(g=>[g,'You sent '+POWER[g][0].toLowerCase()+' instead'])],id);
  S.will.last={k,id,d:S.day,was:Object.fromEntries(feelings().map(f=>[f.id,[Math.round(f.v),f.bel]]))};S.will.used++;
  /* help that comes too easily: people pray a little less for some years */if(c)for(const p of prayers(t))p.bel=Math.max(0,p.bel-c);
  const fx=S.fx,sky=()=>{for(const x of['rain','shower','storm','drought'])delete fx[x]};let say='';
  if(k==='rain'){sky();fx.rain=20;S.sky.high=S.sky.dry=0;S.sky.soil=Math.max(S.sky.soil,.6);say='Long, soft rain begins to fall.'}
  if(k==='harvest'){if(t)t.good={k,until:S.day+120};else{fx.harvest=120;S.sky.soil=Math.max(S.sky.soil,.7)}say='Everything grows as it has not grown for years'+(t?' around '+at:'')+'.'}
  if(k==='quiet'){if(t)t.good={k,until:S.day+90};else{fx.quiet=90;delete fx.storm;delete fx.drought;S.sky.high=S.sky.dry=0;S.trust=clamp(S.trust+4,0,100)}say='A quiet season begins'+(t?' in '+at:'')+'. The wind is mild, and nobody raises a voice.'}
  if(k==='heal'){if(t){t.good={k,until:S.day+120};t.woe.ill=1;t.woe.part=0}else for(const p of S.people)if(p.alive){p.cond={};p.bad=0;p.vitc=Math.max(p.vitc,50);p.health=Math.max(p.health,70)}say='In one night the fevers break'+(t?' in '+at:'')+'. The sick sit up and ask for bread.'}
  if(k==='gift'){const n=folkOf(null).length;(S.store.Venison||(S.store.Venison={g:0})).g+=Math.max(15000,n*900);say=n>25?'Deer come down to the edge of the fields, more than anyone can count.':'A fallen deer is found beside the camp.'}
  if(k==='drought'){sky();fx.drought=25;say='The sky turns hard and the streams shrink.'}
  if(k==='storm'){sky();fx.storm=6;say='A violent storm tears across the land.'}
  if(k==='sick'){S.people.filter(p=>p.alive&&R()<.7).forEach(p=>ill(p,'a fever',9));say='A sickness spreads through the camp.'}
  if(k==='quarrel')say=stir();
  if(k==='unrest'){rise(id);say='A whisper goes from door to door'+(t?' in '+at:'')+'.'}
  if(k==='sign'){fx.sign=30;say='A great light hangs in the sky.'}
  sum={};if(!t)S.sign=say;note(say);if(P[4])tale(P[4]);urgent=true;return say}

/* ---------- dreams ----------
   One person dreams, and decides for themself within the hour. S.will.dreams keeps the last ones: id, k, d the day, yes (null until they have decided) and until, the day it fades.
   Name, the plan they follow for a month, what must be known, and what they dream of. The ones for a leader change what matters most, or end a war. */
const DREAM={
  explore:['Look beyond the hills','explore','','a path that goes on behind the last hill'],experiment:['Try something new','experiment','','their own hands, making something nobody has a name for'],
  build:['Build','build','','a roof, and people laughing under it'],care:['Look after the others','care','','a child who is cold, and a blanket'],farm:['Work the fields','farm','farming','a field so full that it hums'],
  food:['Put food first','','','an empty bowl that everyone is looking at'],homes:['Build more homes','','','a row of doors, and a light behind each one'],health:['Keep the people well','','','clean water running over their hands'],learning:['Let them try new ideas','','','a box that opens, and another box inside'],
  mercy:['Let the accused go','','','a frightened face, and a door that opens'],
  peace:['Make peace','','','two old enemies sharing one loaf']};
const FORLEADER=['food','homes','health','learning','peace','mercy'],DREAMDAYS=30;
const dreamsFor=p=>Object.keys(DREAM).filter(k=>FORLEADER.includes(k)?p.id===S.leader&&(k==='mercy'?!!S.lore.case&&S.lore.case.id!==p.id:k==='peace'?fighting(S.realm)||feuding(S.realm)>0:S.rule!==k):!DREAM[k][2]||has(DREAM[k][2]));
const dreamOf=p=>S.will.dreams.find(e=>e.id===p.id&&(e.yes==null||e.yes&&S.day<e.until));
/* how likely someone is to act on a dream: those who believe listen more readily */
const listens=p=>clamp(.2+(p.bel<0?45:p.bel)*.006+(p.age>60*365?.1:0)-(p.health<50?.1:0)+(isLike(p,'curious')?.08:0)-(isLike(p,'stubborn')?.1:0),.1,.9);
const listenWord=p=>{const c=listens(p);return c>.6?'They will probably listen.':c>.42?'They may listen, or they may not.':'They will probably shrug it off.'};
function noDream(p){return S.star.on?'The world is waiting for you first.':!p||!p.alive||!adult(p)?'Only grown people can be sent a dream.':p.away?'They are far from home.':S.will.dreams.some(e=>e.yes==null)?'Someone else is dreaming now.':S.will.dreams.some(e=>e.id===p.id&&S.day-e.d<DREAMDAYS)?p.name+' has had a dream this month. Let them sleep.':''}
function sendDream(id,k){const p=byId(id);if(noDream(p)||!dreamsFor(p).includes(k))return false;S.will.dreams.push({id,k,d:S.day,yes:null,until:0});if(S.will.dreams.length>12)S.will.dreams.shift();note(p.name+(asleep(hourNow())?' turns over in the dark, and dreams.':' sits down for a moment, falls asleep, and dreams.'));return true}
/* each hour: whoever has dreamed wakes up and makes up their mind */
function waking(){const e=S.will.dreams.find(e=>e.yes==null);if(!e)return;const p=byId(e.id);if(!p||!p.alive||p.away||!dreamsFor(p).includes(e.k)){S.will.dreams=S.will.dreams.filter(x=>x!==e);return}
  const yes=R()<listens(p);crossroads('dream',p.name+' dreamed: '+DREAM[e.k][0].toLowerCase(),[yes?['no',p.name+' shrugs it off']:['yes',p.name+' follows the dream']]);decide(e,p,yes)}
function decide(e,p,yes){const[name,,,of]=DREAM[e.k];e.yes=yes?1:0;happened(p,'z',[name,e.yes]);
  if(!yes){note(p.name+' wakes from a dream of '+of+', shakes it off, and goes back to work.');return}
  p.thought='I dreamed of '+of.replace('their own','my own').replace('their','my')+'. I cannot stop thinking about it.';if(p.bel>=0)p.bel=Math.min(100,p.bel+6);
  if(FORLEADER.includes(e.k)){e.until=S.day+1;note(p.name+' wakes from a dream of '+of+', and calls the people together.');if(e.k==='mercy')S.lore.mercy=1;else if(e.k==='peace'){const w=S.war,a=w&&realmOf(w.a),b=w&&realmOf(w.b);if(a&&b)peace(a,b,w);else if(quarrel())coolDown(quarrel())}else{setRule(e.k);S.mindRule=S.day}return}
  e.until=S.day+DREAMDAYS;p.plan=DREAM[e.k][1];p.mind=S.hr;sum={};note(p.name+' wakes from a dream of '+of+', and sets out to follow it.')}
/* someone who follows a dream finds things out more easily */
const dreaming=p=>{const w=S.will;return w.dreams.length&&w.dreams.some(e=>e.id===p.id&&e.yes&&S.day<e.until)};
function followDreams(){for(const e of S.will.dreams){if(!e.yes||!DREAM[e.k][1]||S.day>e.until)continue;const p=byId(e.id);if(!p||!p.alive)continue;
    if(S.day<e.until){p.plan=DREAM[e.k][1];p.mind=S.hr;continue}
    const got=((S.kin[p.id]||{}).e||[]).filter(q=>q[1]==='d'&&q[0]>=e.d).map(q=>q[2].toLowerCase());note('The dream fades, and '+p.name+' goes back to ordinary work.'+(got.length?' It led to something new: '+listed(got)+'.':''))}}

/* ---------- turning points and what-ifs ----------
   Just before something that could have gone another way, a copy of the world is put aside with keepPast(slot, name, text), which js/save.js provides. S.will.turns keeps only the list:
   n a number, slot where the copy is, d the day, k the kind, t what happened, o the other outcomes, x what is needed to play them, and real, what really came of it, twice a year for ten years. */
const TURNS=12,HALFYEAR=182.5,SPAN=20;
let keepPast=null,trying=0; /* trying is 1 while a what-if is being played: nothing of it may reach the page or the save */
const pastName=q=>S.seed+'-'+q.n;
const measure=()=>[souls(),cityOf(null),Math.round(moodOf(null).v),Math.max(0,Math.round(beliefIn(null))),S.know.length,S.towns.length,S.census.died];
function crossroads(k,t,o,x=0){if(trying||!keepPast||S.star.on||!o.length)return;const w=S.will,l=w.turns;
  /* the list thins out toward the past, so that some of every age stay, the very first always does, and what the owner did stays longer */
  if(l.length>=TURNS){let i=1,least=1e99;for(let j=1;j<l.length-1;j++){const v=(l[j+1].d-l[j-1].d)/(S.day-l[j].d+30)*(l[j].k==='power'||l[j].k==='dream'?6:1);if(v<least){least=v;i=j}}l.splice(i,1)}
  const q={n:w.nid,slot:[...Array(TURNS).keys()].find(i=>!l.some(y=>y.slot===i)),d:S.day,k,t,o,x,real:[measure()]};/* the little pictures of the bookmarks stay with the real world */keepPast(q.slot,pastName(q),JSON.stringify(S,(k,v)=>k==='pic'?undefined:v));w.nid++;l.push(q)}
/* the first of the days that no what-if may reach, after a given day. S is the real world here. */
function holyAfter(d){const L=S.life,a=[S.star.born,S.star.kings,...L.days,S.star.on?S.day:0].filter(x=>x>d);return a.length?Math.min(...a):Infinity}
/* a what-if in a world of its own. step(ms) plays on for a moment and says whether there is more; the real world is always back in its place afterwards. */
function whatIf(text,q,choice){const end=Math.min(q.d+SPAN*HALFYEAR,holyAfter(q.d)-1),W={q,choice,marks:[],told:[],done:end-q.d<HALFYEAR,why:end-q.d<HALFYEAR?'holy':'',day:q.d,end};let world=null,mine={},top=null;
  const inside=f=>{const was=[S,sum,dirty,urgent,lastFind];trying=1;S=world;sum=mine;try{return f()}finally{world=S;mine=sum;[S,sum,dirty,urgent,lastFind]=was;trying=0}};
  if(!W.done){world=JSON.parse(text);inside(()=>{S=repair(world);S.will.turns=[];W.marks.push(measure());top=S.log[0];another(q,choice)})}
  W.share=()=>clamp((W.day-q.d)/(end-q.d),0,1);
  W.step=ms=>{if(W.done)return false;const t=performance.now();inside(()=>{do{
      if(S.star.on||over()||S.day>=end){W.done=true;W.why=over()?'over':S.star.on||end<q.d+SPAN*HALFYEAR-1?'holy':'';break}
      advance(1);if(!S.star.on&&S.day-q.d>=W.marks.length*HALFYEAR&&W.marks.length<=SPAN)W.marks.push(measure());
      const i=S.log.indexOf(top);for(const l of S.log.slice(0,i<0?20:i).reverse())if(l.big&&!l.holy&&!barred(l.t)&&!/promise/i.test(l.t)&&W.told.length<60)W.told.push([l.d,l.t]);top=S.log[0]}while(performance.now()-t<ms);W.day=S.day});return!W.done};
  return W}
/* the other outcome. The copy was made just before the event, so for "it did not happen" it is enough to keep it away for some years. */
function another(q,c){const w=S.will,x=q.x;
  if(q.k==='power'){if(c!=='not')usePower(c,x)}
  else if(q.k==='dream'){const e=w.dreams.find(e=>e.yes==null),p=e&&byId(e.id);if(p)decide(e,p,c==='yes')}
  else if(q.k==='war'||q.k==='town'||q.k==='rising')w.hold[q.k]=S.day+5*365;
  else if(q.k==='protest'){w.hold.protest=S.day+5*365;if(c==='yes'){rise(0);const x=crowdAt(0);if(x)giveIn(x)}}
  else if(q.k==='witch'){const p=S.lore.case&&byId(S.lore.case.id),j=loreLeader();S.lore.mercy=1;if(p&&j)judgement(folkOf(null),p,j)}
  else if(q.k==='dry'){S.sky.next=S.day+500;if(c==='rain')usePower('rain')}
  else if(q.k==='sick'){S.ill=S.day;if(x[1])S.grim=S.day;if(c==='shut'){breakOut(folkOf(null),x[0],x[1]);if(S.plague)S.plague.shut=1}}
  else if(q.k==='leader'){const p=byId(+c);if(p){S.leader=p.id;S.since=S.day;S.trust=60;great(p.name+' is chosen to lead the people.')}}}
const putOff=k=>(S.will.hold[k]||0)>S.day;

/* what this file does each day, and what an older world still lacks */
function dailyWill(){followDreams();if(!trying)for(const q of S.will.turns)if(q.real.length<=SPAN&&S.day-q.d>=q.real.length*HALFYEAR)q.real.push(measure())}
function repairWill(s){const w=s.will||(s.will={});for(const[k,v]of Object.entries({used:0,last:null,dreams:[],turns:[],hold:{},nid:1}))if(w[k]===undefined)w[k]=v}
