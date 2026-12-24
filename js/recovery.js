/* Hard blows and the years after them: a great sickness that travels by road, a war that reaches a town, a flood or a hunger that empties houses,
   and how a town gets over it: the houses that are mended one by one, the help of other towns, the families who move in, and the stones that remember. No drawing.
   Ordinary floods, hunger and sickness are in js/fortunes.js and battles in js/eras.js. This file only says when one of them is grave, and what comes after. */

/* S.woe is the blow the valley is getting over, and t.woe that of another town (null when all is well):
   k what it was, n its name, d the day, pop how many lived there before, dead, names of some who died, broke the houses (numbers) and buildings (words) that cannot be used,
   per the work in each, done the work put into the first of them, all how many there were, help the places that have sent something, stone 1 once a stone stands for the dead.
   S.scars keeps the blows that are over: p the town's id (0 is the valley), and from d to e. */
const SOLID=['granary','workshop','market','hall'],SCARS=24;
const broken=k=>!!S.woe&&S.woe.broke.includes(k),works=k=>S.built[k]&&!broken(k)?S.built[k]:0;
const brokenHomes=()=>S.woe?S.woe.broke.filter(k=>typeof k==='number').length:0;
const bedsLost=()=>S.woe?S.woe.broke.reduce((a,k)=>a+(typeof k!=='number'?0:k<S.built.brick?6:4),0):0;
const townById=id=>S.towns.find(t=>t.id===id),woeOf=t=>t?t.woe:S.woe,folkOf=t=>t?t.folk:S.people.filter(p=>p.alive);
/* how many houses another town has. Those that stand empty after a blow are still there. */
const housesOf=t=>Math.min(HOMES,Math.ceil((Math.max(t.folk.length,t.woe?t.woe.pop:0)+8)/4.8));
const WOE={sickness:'The great sickness',war:'The war',flood:'The great flood',hunger:'The long hunger'};
const woeName=w=>w.k==='sickness'&&w.n?w.n[0].toUpperCase()+w.n.slice(1):WOE[w.k];
/* No great blow while the birth and the life of Christ are being told, nor when the world is ready for it. */
const spared=()=>!!S.star.on||!!S.star.called||(S.star.born?S.life.at<LIFE.length:S.star.pick!=='hold'&&ready());
const people=n=>n===1?'1 person':n.toLocaleString('en')+' people',yearsWord=n=>n===1?'a year':n+' years';

/* ---------- a blow ---------- */
/* part is how much of the houses can no longer be used */
function strike(t,k,{n='',dead=0,pop,part=0,names=[],solid=false}={}){const now=folkOf(t).length,had=woeOf(t),homes=t?housesOf(t):S.built.home,adults=Math.max(4,folkOf(t).filter(adult).length);
  const w=had||{k,n,d:S.day,pop:pop||now+dead,dead:0,names:[],broke:[],per:0,done:0,all:0,help:[],stone:0,half:0};
  /* a second blow before the first is over: the town begins again from here */
  if(had){w.k=k;w.n=n;w.help=[];w.half=0;w.stone=0}w.dead+=dead;w.names=[...w.names,...names].slice(-6);
  const shops=t?[]:S.shops.map(s=>s.slot),free=[...Array(homes).keys()].filter(i=>!w.broke.includes(i)&&!shops.includes(i)).sort(()=>R()-.5),more=free.slice(0,Math.min(Math.round(homes*part),Math.floor(homes*.6)-w.broke.length));
  if(solid){const l=SOLID.filter(x=>(t?t.folk.length>=BUILD[x][3]:S.built[x])&&!w.broke.includes(x)).sort(()=>R()-.5).slice(0,1+(R()<.4?1:0));more.splice(1,0,...l)}
  w.broke.push(...more);w.all=w.broke.length;w.done=0;
  /* from about three years for a few houses to about six for half a town, with the hands there are now */
  const want=w.all?(2+9*w.all/Math.max(8,homes))*365:0;w.per=w.all?want*effortOf(adults)*(t?1.4:2.4)/w.all:0;
  if(t){t.woe=w}else{S.woe=w;sum={};urgent=true}return w}
/* what about this many grown people can put into mending in a day, beside their other work */
const effortOf=adults=>adults*.075;

/* some who live in a place die. The leader and women expecting a child are spared by war. Returns their names. */
function lose(t,n,why){const names=[],a=folkOf(t).filter(p=>why!=='the war'||adult(p)&&!(p.preg>0)&&p.id!==(t?t.lead:S.leader)&&!p.away).sort(()=>R()-.5).slice(0,n);
  for(const p of a){names.push(p.name);if(!t){die(p,why);continue}t.folk=t.folk.filter(q=>q!==p);S.census.died++;const m=t.folk.find(q=>q.id===p.mate);if(m)m.mate=0;if(S.kin[p.id])ended(p,why)}sum={};return names}
/* those who are only counted. Returns how many died. */
function loseMore(t,part){const o=t||S,n=Math.round((o.more||0)*part);o.more=(o.more||0)-n;return n}

/* ---------- a war reaches a town ----------
   Called after a battle: r has lost it, x has won. */
function raid(r,x,w){if((w.hit||0)>1||spared()||R()>=.2)return;const l=lands(r).filter(p=>!woeOf(p?townById(p):null)&&!quietAt(p?townById(p):null)&&adultsIn(p).length>24&&(p||S.built.home>5));if(!l.length)return;
  const id=pickOne(l),t=id?townById(id):null,wall=!id&&S.built.castle?.55:1,pop=folkOf(t).length;w.hit=(w.hit||0)+1;
  const names=lose(t,Math.round(pop*(.02+R()*.04)*wall),'the war'),dead=names.length+loseMore(t,(.01+R()*.02)*wall),part=(.28+R()*.27)*wall;
  if(!t){for(const n in S.store)S.store[n].g*=1-(.3+R()*.25)*wall;for(const k in S.goods)S.goods[k]*=1-.4*wall}
  const s=strike(t,'war',{dead,pop,part,names,solid:true}),homes=s.broke.filter(k=>typeof k==='number').length;w.lost+=dead;
  great('The war reaches '+(id?t.name:S.place||'the valley')+'. '+(id?'':S.built.castle?'Many find shelter behind the walls of the castle. ':'')+(homes===1?'One house burns':homes+' houses burn')+(dead?', and '+people(dead)+(dead===1?' dies':' die'):'')+'. By morning the soldiers of '+x.name+' are gone.');today('bad','The war reached '+(id?t.name:S.place||'the valley'));if(!id){speak('war',witness());leaveFold('the war')}}

/* ---------- a great sickness ----------
   In the valley it is the sickness of js/fortunes.js, with S.plague.big set. In another town it goes on for about three months. */
const GREAT=()=>(has('cure')?.12:has('vaccine')?.4:1);
/* a generation or two without another one. S.grim is the day the last one began. */
const CALM=50*365,mayBeGreat=live=>live.length>=60&&S.day-S.grim>CALM&&!spared()&&R()<.35*GREAT();
const learnt=k=>S.scars.some(x=>x.k===k);
/* the leader may close the roads, and nearly always does once a town has been through it before */
function closeRoads(live){const q=S.plague,l=byId(S.leader);if(!q||!q.big||q.shut!=null||S.day-q.d<8)return;q.shut=l&&l.alive&&S.towns.length&&R()<(learnt('sickness')?.95:.55)?1:0;
  if(q.shut)note(l.name+' closes the roads'+(learnt('sickness')?', as the old stories advise':'')+'. Nobody comes in and nobody goes out until the sickness is over.')}
const roadsShut=()=>!!S.plague&&S.plague.shut===1;
function fallsIll(t,name,from){t.woe=t.woe||null;const w=strike(t,'sickness',{n:name});w.ill=3;w.part=(.05+R()*.05)*(has('cure')?.3:has('vaccine')?.55:1);if(t.road)great((from?'The sickness has gone down the road to ':'A great sickness has begun in ')+t.name+'. They call it '+name+'.')}
/* a month of it in another town */
function illMonth(t){const w=t.woe;w.ill--;const names=lose(t,Math.min(Math.round(t.folk.length*w.part*(.6+R()*.8)),Math.max(0,t.folk.length-16)),w.n),n=names.length+loseMore(t,w.part*.8);w.dead+=n;w.names=[...w.names,...names].slice(-6);
  if(t.road&&!S.plague&&S.day-S.ill>3*365&&!spared()&&R()<(learnt('sickness')?.1:.2))breakOut(S.people.filter(p=>p.alive),t.name,w.n);
  if(w.ill)return;delete w.ill;delete w.part;strike(t,'sickness',{n:w.n,part:Math.min(.4,w.dead/Math.max(1,cityOf(t)+w.dead)*1.1)});if(t.road)great('The sickness in '+t.name+' is over. '+people(w.dead)+' died there, and many houses stand empty.')}
/* it may begin anywhere, and it travels by road */
function sickRoads(){const q=S.plague;if(q&&q.big&&!spared()){for(const t of S.towns)if(!t.woe&&!quietAt(t)&&t.road&&t.folk.length>24&&R()<(q.shut?.05:.28)&&!(q.been||[]).includes(t.id)){(q.been=q.been||[]).push(t.id);fallsIll(t,q.k,true);return}}
  for(const t of S.towns)if(!t.woe&&!quietAt(t)&&t.folk.length>50&&S.day-S.grim>CALM&&R()<GREAT()/(12*300)&&!spared()){S.grim=S.day;fallsIll(t,pickOne(SICKNESS),false);return}}
/* called when a sickness in the valley is over */
function afterSickness(q,live){const pop=live.length+q.dead;if(q.shut)note('The roads are open again.');if(q.dead<(q.big?Math.max(4,pop*.04):Math.max(8,pop*.09))||spared())return;const far=q.big?loseMore(null,Math.min(.2,q.dead/pop*.7)):0;
  strike(null,'sickness',{n:q.k,dead:q.dead+far,pop,part:Math.min(.4,q.dead/pop*1.3),names:S.people.filter(p=>!p.alive&&p.had===q.id).map(p=>p.name)});
  note('It is quiet in the valley. Some houses have nobody left to light the fire.')}

/* ---------- the way back ---------- */
/* each day in the valley. Whoever builds puts more than half of the work into what is broken; the function gives back what is left for new buildings. */
function mending(work){const w=S.woe;if(!w||!w.broke.length)return work;const part=work*.6;w.done+=part;sum={};mended(null,w);return work-part}
function mended(t,w){while(w.broke.length&&w.done>=w.per){w.done-=w.per;const k=w.broke.shift(),left=w.broke.length,at=t?t.name:S.place||'the valley',say=x=>{if(!t||t.road)note(x)};
    if(left===w.all-1)say(typeof k==='number'?'The first '+(w.k==='war'?'burnt house':w.k==='flood'?'ruined house':'empty house')+' in '+at+' has a new roof. Someone lights a fire in it.':'The '+BUILD[k][0].toLowerCase()+' in '+at+' is mended first.');
    else if(typeof k!=='number')say('The '+BUILD[k][0].toLowerCase()+' in '+at+' is mended, and in use again.');
    if(!w.half&&left<=w.all/2&&left&&w.all>3){w.half=1;say('Half of what was broken in '+at+' is whole again.')}
    if(!left){w.done=0;if(w.all>1)say('The last broken '+(typeof k==='number'?'house':'building')+' in '+at+' is mended.')}}}
/* other towns send food, timber and hands, each of them once */
function sendHelp(t,w){if(w.ill||w.help.length>2||!t&&S.plague)return;const from=[0,...S.towns.map(x=>x.id)].filter(id=>id!==(t?t.id:0)&&!w.help.includes(id)&&!woeOf(id?townById(id):null)&&(!id||townById(id).road)&&(!t||t.road)&&!(w.k==='war'&&S.war&&foes(id,t?t.id:0)));if(!from.length||R()>.45)return;
  const id=pickOne(from),at=t?t.name:S.place||'the valley';if(!id&&(foodDays()<25||S.plague||S.sky.lean))return;w.help.push(id);w.done+=w.per;
  if(!t)(S.store.Wheat||(S.store.Wheat={g:0})).g+=tally().n*650*15;else if(!id)for(const n in S.store)S.store[n].g*=.96;sum={};
  note((id?townById(id).name:S.place||'The valley')+' sends '+(has('car')?'lorries':townById(t?t.id:id).rail?'a train':has('wheel')?'carts':'people')+' with grain, timber and builders to '+at+'.')}
const foes=(a,b)=>{const r=x=>x?townById(x).realm:S.realm;return S.war&&[S.war.a,S.war.b].includes(r(a))&&[S.war.a,S.war.b].includes(r(b))&&r(a)!==r(b)};
/* a family from a fuller place moves into a house that has no one */
function moveTo(t,w){const all=folkOf(t);if(w.ill||S.plague||all.length>=w.pop*.9||t&&!t.road||!t&&beds()<all.length+4||R()>=.16)return;
  const l=[0,...S.towns.map(x=>x.id)].filter(id=>id!==(t?t.id:0)&&!woeOf(id?townById(id):null)&&(!id||townById(id).road)&&folkOf(id?townById(id):null).length>70);if(!l.length)return;
  const id=l.sort((a,b)=>folkOf(b?townById(b):null).length-folkOf(a?townById(a):null).length)[0],from=id?townById(id):null,pool=folkOf(from),lead=from?from.lead:S.leader,h=pool.filter(p=>p.sex==='f'&&p.mate&&p.age>19*365&&p.age<38*365&&!p.away).map(p=>household(p,pool)).filter(h=>h.every(p=>p.id!==lead&&!p.away)&&h.length>1);if(!h.length)return;
  const who=pickOne(h);if(!from)moveOut(who,t);else if(!t)moveIn(who,from);else{const s=new Set(who);from.folk=from.folk.filter(p=>!s.has(p));t.folk.push(...who)}
  w.came=(w.came||0)+who.length;note(who[0].name+' and '+(who.length>2?'the family':(who[1]||{}).name)+' move from '+placeOf(id)+' to '+(t?t.name:placeOf(0))+', into a house that stood empty.')}
/* once a month for every place that is getting over something */
function recover(t){const w=woeOf(t);if(!w)return;if(w.ill){illMonth(t);return}if(!t&&S.plague)return;
  if(t&&w.broke.length){w.done+=effortOf(t.folk.filter(adult).length)*30;mended(t,w)}
  sendHelp(t,w);moveTo(t,w);const at=t?t.name:S.place||'the valley',gone=S.day-w.d,now=folkOf(t).length;
  if(!w.stone&&w.dead&&gone>240){w.stone=1;if(!t||t.road)note('The people of '+at+' set up a tall stone for those who died'+(has('writing')&&w.names.length?', and cut their names into it: '+listed(w.names.slice(0,3))+(w.dead>3?' and the others':''):'')+'.')}
  if(w.broke.length||gone<365||now<w.pop*.9&&gone<9*365)return;
  const n=Math.max(1,Math.round(gone/365));if(t)t.woe=null;else S.woe=null;S.scars.push({p:t?t.id:0,at,k:w.k,n:w.n,d:w.d,e:S.day,dead:w.dead,all:w.all,help:w.help.length,names:w.names});if(S.scars.length>SCARS)S.scars.shift();
  if(!t){S.trust=clamp(S.trust+8,0,100);urgent=true}
  if(!t||t.road)great(at[0].toUpperCase()+at.slice(1)+' is itself again. It took '+yearsWord(n)+' to get over '+(w.k==='sickness'?w.n:WOE[w.k].replace(/^T/,'t'))+(w.help.length?', with help from '+listed(w.help.map(placeOf)):'')+'.')}
/* a hungry time in which many died also leaves empty houses */
function afterHunger(dead,live){if(dead<Math.max(6,(live.length+dead)*.07)||spared())return;strike(null,'hunger',{dead,pop:live.length+dead,part:Math.min(.3,dead/live.length)})}
/* now and then a flood is so high that it takes houses too */
function highFlood(live){if(!has('village')||S.built.home<8||S.woe||spared()||R()>=.1*mild())return;const w=strike(null,'flood',{part:.18+R()*.17});note('The water stands in the houses for days. '+w.broke.length+' of them can no longer be lived in, and their families sleep with neighbours.')}

function dailyRecovery(live){closeRoads(live);const m=S.day%30;if(m===13)sickRoads();if(m===8)recover(null);if(m===18)for(const t of S.towns.slice())recover(t)}
function repairRecovery(s){if(s.woe===undefined)s.woe=null;if(!s.scars)s.scars=[];if(s.grim==null)s.grim=-99999;for(const t of s.towns)if(t.woe===undefined)t.woe=null}
