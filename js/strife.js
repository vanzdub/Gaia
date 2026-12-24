/* Quarrels, wars and protests: how two kingdoms fall out step by step before a war begins, what is remembered of the last battle so that it can be shown,
   and how the people of a place come together against something. No drawing. The battles themselves, those who fall and the peace are in js/eras.js.
   S.strife holds it all:
   feud  the quarrel now (null when all is calm): a and b the kingdoms, why, step 1 to 4 (FEUD), d the day it began and next the day it moves on
   clash the last battle: d the day, a and b the names, win 0 or 1 for whoever won, n how many did not come home, at the place it was fought near (0 is the valley)
   crowds the protests now, at most one in a place: p the place, k what it is about (CAUSE), step 1 to 4 (STREET), d, next, and n how many people
   law   what protests have won for good, with the day; count and quarrels how many there have been; out the leader who was made to step down.
   Nothing here happens on a holy day, while the birth or the life of Christ is being told, or in Nazareth. */

const FEUD=[,['Harsh words','They send each other angry letters'],['Trade is stopped','No caravan goes between them'],['Soldiers gather','Both sides put up camps'],['A last warning','One more step and it is war']];
const STREET=[,['A gathering','People stand together in the square'],['A march','They walk through the streets'],['A strike','Nobody goes to work'],['A riot','Barricades and fires in the streets']];
/* what it is about, the words on the banners, what they ask for */
const CAUSE={
  bread:['hunger','BREAD','They ask for bread.'],prices:['high prices','FAIR PRICES','They ask for prices that a family can pay.'],war:['the war','PEACE','They want the war to end.'],
  work:['long working days','SHORTER DAYS','They want shorter days and better pay.'],smoke:['the smoke of the factories','CLEAN AIR','They want air that a child can breathe.'],leader:['the one who leads them','STEP DOWN','They want someone else to lead.'],
  homes:['too few homes','HOMES FOR ALL','They ask for a roof for every family.'],vote:['a voice for everyone','LET US VOTE','They want to choose who rules.'],free:['rule from far away','OUR OWN TOWN','They want to rule themselves.']};

const quarrel=()=>{const f=S.strife.feud;return f&&realmOf(f.a)&&realmOf(f.b)?f:null};
const feuding=id=>{const f=quarrel();return f&&(f.a===id||f.b===id)?f.step:0};
const crowdAt=id=>S.strife.crowds.find(c=>c.p===id)||null;
/* a caravan does not go to the side one has fallen out with */
const fallenOut=id=>{const f=foeOf(S.realm);return!!f&&f.id===id};
/* the one across the border, for a place that is in a quarrel or a war */
const foeOf=id=>{const x=S.war||quarrel();return x?realmOf(x.a===id?x.b:x.b===id?x.a:0)||null:null};
const calmDay=()=>!spared()&&!genna()&&!feast()&&!over();
const leaderAt=id=>{const t=id&&townById(id);return id?t&&t.folk.find(p=>p.id===t.lead):byId(S.leader)};
const nameAt=id=>placeOf(id)||'the valley',leadsAt=id=>{const l=leaderAt(id),r=realmOf(id?(townById(id)||{}).realm:S.realm);return!l?'the crown':r&&r.seat===id?titled(l):l.name};
/* news of other towns comes by road */
const tellOf=(id,t,big)=>{if(!id||townById(id).road)(big?great:note)(t)};
const bigStep=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- a quarrel between two kingdoms ----------
   About four in ten end in war, the others are talked out. */
const MANY=12;
const ableTo=(a,b)=>[...lands(a),...lands(b)].every(p=>adultsIn(p).length>MANY);
function fallOut(a,b,why){const s=S.strife;if(S.war||quarrel()||!a||!b||a===b)return false;s.quarrels++;s.feud={a:a.id,b:b.id,why:why||pickOne(QUARREL),step:1,d:S.day,next:S.day+30+Math.floor(R()*40)};
  (s.quarrels===1?great:note)(titled(rulerOf(a))+' of '+a.name+' and '+titled(rulerOf(b))+' of '+b.name+' quarrel over '+s.feud.why+'. Angry letters go back and forth.');return true}
function coolDown(f,how){S.strife.feud=null;const a=realmOf(f.a),b=realmOf(f.b);if(a&&b)(f.step>2?great:note)(how||(f.step>2?'At the last moment ':'')+a.name+' and '+b.name+' talk it over. The quarrel about '+f.why+' is settled'+(f.step>2?', and the soldiers go home.':'.'))}
function worsen(f){const a=realmOf(f.a),b=realmOf(f.b);if(f.step>=4){if(putOff('war'))return coolDown(f);S.strife.feud=f;declareWar(a,b,f.why);return}
  f.step++;f.next=S.day+30+Math.floor(R()*40);
  if(f.step===2)note(a.name+' and '+b.name+' stop all trade with each other. Bread and iron grow dearer.');
  if(f.step===3){great('Soldiers of '+a.name+' and '+b.name+' gather on both sides of the border, and light their fires within sight of each other.');if(feuding(S.realm))speak('feud',witness())}
  if(f.step===4){great(titled(rulerOf(b))+' of '+b.name+' sends a last warning to '+a.name+': settle it now, or it is war.');if(feuding(S.realm))today('bad','A last warning between '+a.name+' and '+b.name)}}
function feudDay(){const f=S.strife.feud;if(!f)return;if(!quarrel()||S.war){S.strife.feud=null;return}if(S.day<f.next)return;
  if(spared()||quietAt(null))return coolDown(f);const p=isConqueror(f.a)?.92:[,.72,.78,.8,.84][f.step];R()<p&&(f.step<4||ableTo(realmOf(f.a),realmOf(f.b)))?worsen(f):coolDown(f)}
/* the war itself, once nothing else is left */
function declareWar(a,b,why){crossroads('war','War began between '+a.name+' and '+b.name,[['not','They settle it by talking']]);S.strife.feud=null;
  S.war={a:a.id,b:b.id,d:S.day,end:S.day+Math.round((.8+R()*3.5)*365),won:0,lost:0,why};S.wars++;today('bad','War between '+a.name+' and '+b.name);speak('war',witness());
  (S.wars===1?turning:great)((S.wars===1?'The first war begins. ':'War. ')+titled(rulerOf(a))+' of '+a.name+' and '+titled(rulerOf(b))+' of '+b.name+' fight over '+why+'.');urgent=true}
/* called by battle() in js/eras.js: x has won and y has lost */
function remember(x,y,n){const w=S.war,mine=w&&fighting(S.realm);S.strife.clash={d:S.day,a:x.name,b:y.name,win:0,n,at:mine?0:y.seat,ours:mine?(x.id===S.realm?1:-1):0};if(mine)moment('battle',[],'The battle between '+x.name+' and '+y.name)}

/* ---------- protests ---------- */
/* what the people of a place have to complain about, and how much each thing weighs */
function grievances(id){const t=id?townById(id):null,r=realmOf(t?t.realm:S.realm),L=S.strife.law,w={},f=fighting(t?t.realm:S.realm);
  if(t?t.woe&&t.woe.k==='hunger':S.sky.lean||foodDays()<8)w.bread=5;if(S.money)w.prices=f||feuding(t?t.realm:S.realm)>1?1.6:.6;if(f)w.war=S.day-S.war.d>300?4:1.2;
  if(has('factory')){w.work=L.work?.3:2;if(!has('wind'))w.smoke=L.smoke?.2:.8}if(!t&&S.leader&&S.trust<40)w.leader=S.trust<25?5:2.5;
  if(t?t.folk.length>=capOf(t)*.9:beds()<folkOf(null).length)w.homes=1.2;if(r&&has('print')&&!L.vote)w.vote=1.5;if(r&&r.seat!==id&&adultsIn(id).length>MANY)w.free=heldAt(id)?3:1.1;return w}
/* from a quarter of the grown people to almost half: more when the cause is a grave one */
const howMany=(id,part)=>Math.max(6,Math.round((cityOf(id?townById(id):null)*.6)*part));
function rise(id,k){const s=S.strife,w=grievances(id);if(crowdAt(id))return false;if(!k){let x=R()*Object.values(w).reduce((a,b)=>a+b,0);k=Object.keys(w).find(k=>(x-=w[k])<=0)||'prices'}
  const c={p:id,k,step:1,d:S.day,next:S.day+3+Math.floor(R()*4),n:howMany(id,.2+Math.min(5,w[k]||1)*.05)},first=!s.count++;s.crowds.push(c);sum={};
  const say=(first?'For the first time the people stand together and say no. ':'')+people(c.n)+' gather in '+nameAt(id)+' against '+CAUSE[k][0]+'. '+CAUSE[k][2];
  if(first)turning(say);else tellOf(id,say);if(!id){today('bad','A protest against '+CAUSE[k][0]);speak('protest',witness());moment('protest',[],'The people gather in the square')}return true}
function goHome(c,t,big){const s=S.strife;s.crowds=s.crowds.filter(x=>x!==c);sum={};if(t)tellOf(c.p,t,big)}
/* they get what they came for */
function giveIn(c){const id=c.p,L=S.strife.law,at=nameAt(id),who=leadsAt(id),mine=!id;let t='';if(mine)S.trust=clamp(S.trust+10,0,100);
  if(c.k==='war'&&S.war&&realmOf(S.war.a)&&realmOf(S.war.b)){const w=S.war;goHome(c,who+' listens to the people of '+at+' and sends for the enemy, to talk.',1);peace(realmOf(w.a),realmOf(w.b),w);return}
  if(c.k==='leader'&&mine){const l=byId(S.leader);S.strife.out=S.leader;S.leader=0;goHome(c,(l?l.name:'The leader')+' steps down. The people have asked for it, and nobody stands in the way.',1);elect(folkOf(null));return}
  if(c.k==='free'){const r=realmOf(id?townById(id).realm:S.realm);if(r&&r.seat!==id){const old=titled(rulerOf(r)),n=newRealm(id);goHome(c);great(bigStep(at)+' will no longer obey '+old+'. '+titled(rulerOf(n))+' now rules there.');return}}
  if(c.k==='vote'){L.vote=S.day;goHome(c);turning(who+' gives in to the people of '+at+'. From now on a council chosen by everyone sits beside the crown.');return}
  if(c.k==='bread'){if(mine)setRule('food');t='opens the granary, and bread is handed out in the square'}
  if(c.k==='prices'){if(mine&&S.money)for(const x in S.money.price)S.money.price[x]*=.85;t='sets a limit to what bread and cloth may cost'}
  if(c.k==='homes'){if(mine)setRule('homes');t='promises new houses, and the first stakes are set the same day'}
  if(c.k==='work'){t=L.work?'agrees to better pay':'agrees to a shorter working day';L.work=L.work||S.day}if(c.k==='smoke'){t='orders taller chimneys and cleaner fires';L.smoke=L.smoke||S.day}
  goHome(c,who+' '+(t||'promises to do better')+'. The people of '+at+' go home singing.',c.step>2)}
function protestDay(c){if(c.p&&!townById(c.p)){goHome(c);return}const id=c.p,at=nameAt(id),mine=!id;
  if(!calmDay()||quietAt(id?townById(id):null))return goHome(c,'The people of '+at+' roll up their banners and go home.');
  if(c.k==='war'&&!fighting(id?townById(id).realm:S.realm))return goHome(c,'The war is over, and the banners in '+at+' come down.');if(mine&&c.step>2)S.trust=clamp(S.trust-.5,0,100);if(S.day<c.next)return;
  const x=R();
  if(c.step<4){if(x<.24+c.step*.06)return giveIn(c);if(x<.5)return goHome(c,'After '+(S.day-c.d)+' days the crowd in '+at+' grows smaller, and one morning nobody comes.');
    c.step++;c.n=Math.round(c.n*(c.step===4?.6:1.3));c.next=S.day+(c.step===4?1+Math.floor(R()*2):4+Math.floor(R()*(c.step===3?8:4)));
    if(c.step===2)tellOf(id,'Nobody has given an answer. Now '+people(c.n)+' march through '+at+', with banners and drums.');
    if(c.step===3)tellOf(id,'A strike in '+at+'. The '+(has('factory')?'machines stand still, and the chimneys are cold.':'market is empty, and the tools lie where they fell.'),1);
    if(c.step===4){tellOf(id,'The strike in '+at+' turns into a riot. Carts are pulled across the street, and fires burn in the square.',1);if(mine){today('bad','A riot in the streets');speak('protest',witness());for(const p of folkOf(null).filter(p=>adult(p)&&!p.away&&!(p.preg>0)&&p.age<50*365&&p.id!==S.leader).sort(()=>R()-.5).slice(0,1+Math.floor(R()*3)))ill(p,'a deep cut',8)}}return}
  if(x<.45)return giveIn(c);if(mine)S.trust=clamp(S.trust-(x<.75?14:4),0,100);
  goHome(c,x<.75?'Soldiers clear the square of '+at+'. Nobody is killed, but nobody forgets it either.':'After a night of fires the people of '+at+' sweep the street together, and are ashamed. Nothing has been settled.',1)}
/* how likely it is that a protest begins in a month. The valley has one about every six years, and more often when something is badly wrong. */
function unrest(){if(!has('writing')||!S.town||!calmDay()||S.plague||S.strife.crowds.length>2||S.day%30!==7||putOff('protest'))return;
  for(const id of[0,...(S.towns.length?[pickOne(S.towns).id]:[])]){if(crowdAt(id)||quietAt(id?townById(id):null)||adultsIn(id).length<=MANY)continue;const w=Object.values(grievances(id)).reduce((a,b)=>a+b,0);if(R()>=clamp(w/4,0,2.5)/72)continue;
    if(!id)crossroads('protest','The people rose up in '+nameAt(0),[['not','Nobody comes to the square'],['yes','They get what they ask for at once']]);rise(id);return}}

/* ---------- what the owner can stir up from above ----------
   Both are free, like the storm and the drought. A quarrel that is there already goes one step further. */
const mayQuarrel=()=>S.realms.length<2?'It takes two kingdoms.':S.war?'There is a war already.':'';
function stir(){tidyRealms();const f=quarrel();if(f){worsen(f);return S.war?'War has begun.':quarrel()?'The quarrel grows worse.':'The quarrel is talked out.'}const a=realmOf(S.realm);if(a)fallOut(a,pickOne(S.realms.filter(r=>r!==a)));return'A quarrel begins at the border.'}
const mayRise=t=>!has('village')?'They are too few.':crowdAt(t?t.id:0)?'They are in the streets now.':adultsIn(t?t.id:0).length<=MANY?'They are too few.':'';

/* every day */
function dailyStrife(){feudDay();for(const c of S.strife.crowds.slice())protestDay(c);unrest();if(S.strife.clash&&S.day-S.strife.clash.d>400)S.strife.clash=null}
function repairStrife(s){const w=s.strife||(s.strife={});for(const[k,v]of Object.entries({feud:null,clash:null,crowds:[],law:{},count:0,quarrels:0,out:0}))if(w[k]===undefined)w[k]=v}
