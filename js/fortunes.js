/* What the land gives and takes: rain and dry years, floods and hunger, sickness and those who care for the sick, flocks, the mine and its metals,
   caravans, ships, the four festivals, and old places that are forgotten and found again. No drawing. */

/* ---------- the weather ----------
   S.fx says what the sky is doing and for how many days (js/life.js takes a day off each morning). S.sky keeps how wet the fields are, from 0 to 1, and a time of hunger. */
const mild=()=>S.built.rail?.4:1; /* trains bring food and help from elsewhere */
const fieldLuck=()=>lerpN(.8,1.12,S.sky.soil),lerpN=(a,b,k)=>a+(b-a)*k;
function weather(live){const fx=S.fx,K=S.sky,se=seasonOf(S.day),wet=fx.rain||fx.shower||fx.storm;
  K.soil=clamp(K.soil+(fx.drought?-.02:wet?.045:-.009*(se===1?1.35:1))+(.55-K.soil)*.004,0,1);
  if(fx.flood===1)note('The water goes back into the lake. It leaves mud everywhere, and good soil.');
  if(!wet&&!fx.drought&&se!==3&&R()<[.17,.1,.16][se])fx.shower=1+Math.floor(R()*2);
  const big=has('village')&&live.length>=20&&S.day>=K.next&&!fx.drought&&!fx.rain&&!fx.storm&&!fx.flood&&!fx.quiet&&!S.star.on;
  if(big&&se===1&&R()<mild()/(92*10)){const long=R()<.3;crossroads('dry',long?'A long drought began':'A dry summer began',[['not','The summer is an ordinary one'],['rain','You send soft rain on the first day']]);fx.drought=long?110+Math.floor(R()*70):30+Math.floor(R()*35);delete fx.shower;K.next=S.day+500;K.bad=S.day;/* in a long drought the grain that is left dries out and the mice find it */K.dry=long?1:0;note(long?'It has not rained since spring. The old people say they have never seen the lake so low.':'No rain has fallen for weeks. The streams shrink, and the fields turn yellow.');tale('drought')}
  else if(big&&se!==1&&se!==3&&R()<mild()/(184*7)){fx.rain=12+Math.floor(R()*14);delete fx.shower;K.next=S.day+400;K.high=R()<.55?1:0;note('It begins to rain, and it does not stop.');tale('rain')}
  else if(big&&R()<1/2600){fx.storm=2+Math.floor(R()*3);note('A storm comes over the hills at night.');tale('storm')}
  if(K.high&&fx.rain===1){K.high=0;flood(live)}
  if(K.dry){if(fx.drought)for(const n in S.store)S.store[n].g*=.984;else K.dry=0}
  hunger(live)}
function flood(live){const b=S.built,part=(b.granary?.15:.35)+R()*.25;for(const n in S.store)S.store[n].g*=1-part;S.fx.flood=6+Math.floor(R()*5);S.sky.floods++;const field=b.field>2&&R()<.5;if(field&&!(S.site&&S.site.k==='field'))b.field--;
  urgent=true;great('The lake climbs over its banks. '+(b.granary?'The granary stands on its posts, but some of the grain is lost':'Much of the food is washed away')+(field?', and a field is gone':'')+'.');tale('flood');leaveFold('the flood');highFlood(live)}
/* hunger that lasts is remembered, and so is its end */
function hunger(live){const K=S.sky,d=foodDays();if(!K.lean){K.low=live.length>=20&&has('village')&&d<7?(K.low||0)+1:0;if(K.low>=8){K.lean=S.day;K.dead=0;K.low=0;urgent=true;great('There is not enough to eat. Everyone who can walk goes out to look for food.');tale('hunger');leaveFold('the hunger')}}
  else if(d>12){const m=Math.max(1,Math.round((S.day-K.lean)/30));great('The hungry time is over. It lasted '+(m===1?'a month':m+' months')+(K.dead?', and '+K.dead+(K.dead===1?' person':' people')+' died of it.':'. Nobody died of it, because they shared.'));K.lean=0;speak('fed',witness());afterHunger(K.dead,live)}}

/* ---------- sickness that spreads ----------
   One falls ill, then those around them. Healers, and family who sit with the sick, save many. Whoever has had it does not get it again. */
const SICKNESS=['the spotted sickness','the coughing sickness','the red fever'];
const sickOf=p=>S.plague&&p.cond[S.plague.k];
const sickHurt=p=>p.bad||3; /* what a day of it costs: most people get over it, a few have it badly, and good care halves it */
function catches(p){const q=S.plague;p.had=q.id;p.bad=R()<(p.age<5*365||p.age>60*365?q.big?.48:.3:q.big?.28:.12)?24+Math.floor(R()*36):0;q.n++;p.cond[q.k]=9+Math.floor(R()*6);fellIll(p,q.k)}
/* now and then it is a great sickness (`big`): it spreads faster, more die, and it goes on to other towns. js/recovery.js tells what comes after. */
function breakOut(live,from,big){if(S.plague||live.length<30||quietAt(null))return;crossroads('sick',big?'A great sickness reached the valley':'A sickness began in the valley',[['not','It never comes'],...(big&&S.towns.length?[['shut','The roads are closed on the first day']]:[])],[from||'',big||0]);const p=pickOne(live.filter(p=>p.alive));S.plague={id:S.nid++,k:typeof big==='string'?big:pickOne(SICKNESS),d:S.day,n:0,dead:0};if(big){S.plague.big=1;S.grim=S.day}catches(p);/* a great one is already in several houses when it is noticed */if(big)for(const o of live.filter(o=>o.alive&&o!==p&&!o.away).sort(()=>R()-.5).slice(0,4))catches(o);S.ill=S.day;urgent=true;
  note(p.name+' falls ill with something nobody has seen before'+(from?big?'. It has come up the road from '+from:'. The caravan from '+from+' may have brought it':'')+'. They call it '+S.plague.k+'.'+(big&&!from?' It is worse than anything they remember.':''));tale('sickness')}
function outbreak(live){const q=S.plague;live=live.filter(p=>p.alive);
  if(!q){if(has('village')&&live.length>=40&&S.day-S.ill>6*365&&!S.star.on&&R()<(has('cure')?.15:has('clean')?.35:has('roads')?1.2:.8)/(365*30))breakOut(live,'',mayBeGreat(live));return}
  const sick=live.filter(p=>p.cond[q.k]),spread=(q.big?.27:.17)*(has('vaccine')?.45:1)*(has('clean')?.6:1)*(has('cure')?.6:1)*(S.built.well?.9:1)*(1-.25*Math.min(1,(tally().plans.care||0)*25/live.length));
  if(sick.length){for(const p of live)if(p.had!==q.id&&R()<spread*sick.length/live.length*(sick.some(s=>s.mate===p.id||s.par.includes(p.id)||p.par.includes(s.id))?2.2:1))catches(p);
    /* family and healers sit with them */let room=Math.ceil(live.length*.1);const near=new Set(sick.flatMap(p=>[p.mate,...p.par,...live.filter(c=>c.par.includes(p.id)).map(c=>c.id)]));
    for(const p of live){const on=adult(p)&&!p.away&&!p.cond[q.k]&&(p.job==='healer'||near.has(p.id)&&room-->0);p.nurse=on?(p.nurse||0)+1:0;if(p.nurse===4){happened(p,'n',q.k);q.who=q.who||p.name}}return}
  S.plague=null;for(const p of S.people){p.nurse=0;p.bad=0}
  const t=q.k[0].toUpperCase()+q.k.slice(1)+' is over. '+(q.n===1?'One person was':q.n+' people were')+' ill'+(q.dead?', and '+q.dead+' died':', and all of them lived')+'.'+(q.who?' '+q.who+' sat with the sick day and night.':'');(q.n>9?great:note)(t);if(q.n>4)speak('well',witness());if(q.dead>5)leaveFold('the sickness');afterSickness(q,live)}

/* ---------- flocks ----------
   Goats and sheep that belong to a family. Milk goes to everyone's store, and wool to the weavers. */
const FLOCKED=16;
const herdSize=k=>S.flocks.reduce((a,f)=>a+f[k],0);
const flockOf=p=>S.flocks.find(f=>f.who===p.id||p.mate&&f.who===p.mate||p.age<18*365&&p.par.includes(f.who));
function flocks(live){if(!has('herding'))return;const grass=[1,1,.7,.35][seasonOf(S.day)]*(S.fx.drought?.4:1);if(S.flocks.length)(S.store['Goat milk']||(S.store['Goat milk']={g:0})).g+=herdSize('goats')*900*grass;
  if(S.day%30!==2)return;const F=S.flocks,m=dateOf(S.day).m,most=S.built.super?2:Math.min(9,Math.max(1,Math.floor(live.length/12)));
  for(const f of F.slice()){const p=byId(f.who);if(!p||!p.alive){const r=S.kin[f.who]||{m:[],p:[]},next=live.find(q=>q.alive&&r.m.includes(q.id))||live.filter(q=>q.alive&&adult(q)&&q.par.includes(f.who)&&!F.some(x=>x.who===q.id)).sort((a,b)=>b.age-a.age)[0],other=next&&F.find(x=>x!==f&&x.who===next.id&&S.flocks.includes(x));if(other){/* two flocks in one family become one */for(const k of['goats','sheep'])other[k]=Math.min(FLOCKED,other[k]+f[k]);S.flocks=S.flocks.filter(x=>x!==f);continue}if(next)f.who=next.id;else{S.flocks=S.flocks.filter(x=>x!==f);continue}}
    for(const k of['goats','sheep']){let n=f[k];if(n>1&&m>1&&m<5)n+=Math.round(n*.16*R()*2);if(m===10&&n>8)n-=Math.round(n*.25);if(S.fx.drought&&n>2&&R()<.5)n--;f[k]=Math.min(FLOCKED-(f.id*7+(k==='sheep'?3:0))%11,n)}
    if(has('weaving')&&!f.sheep&&R()<.08){f.sheep=2;if(!S.wool){S.wool=1;note((byId(f.who)||{}).name+' brings home two woolly sheep from the hills. Their wool is warmer than any grass cloth.')}}}
  if(F.length>most&&R()<.2)S.flocks=F.slice(1);
  else if(F.length<most&&R()<.35){const p=pickOne(live.filter(p=>p.alive&&adult(p)&&p.mate&&!flockOf(p))||[]);if(p){S.flocks.push({id:S.nid++,who:p.id,goats:2+Math.floor(R()*3),sheep:0});if(S.flocks.length===1)note(p.name+'’s family begins a flock of its own, with a few goats.')}}
  const g=S.goods,n=live.length;if(g.cloth<n*1.5)g.cloth+=herdSize('sheep')*.05;
  if(S.flocks.length&&!S.built.factory&&R()<.012*guarded()){const f=S.flocks[Math.floor(R()*S.flocks.length)],k=f.sheep?'sheep':'goats',c=Math.min(f[k],1+Math.floor(R()*3));if(c){f[k]-=c;note('Wolves come down from the hills at night, and '+(byId(f.who)||{}).name+' loses '+c+' '+(c===1&&k==='goats'?'goat':k)+'.');today('bad','Wolves took '+c+' '+(c===1&&k==='goats'?'goat':k))}}}

/* ---------- the mine, and better metal ---------- */
const METAL=[['steel','Steel'],['iron','Iron'],['bronze','Bronze'],['copper','Copper'],['tools','Stone']];
const metalNow=()=>METAL.find(m=>has(m[0]))||['','Wood'],edgeOf=()=>METAL.length-1-Math.max(0,METAL.findIndex(m=>has(m[0])));
const weaponsNow=()=>has('gas')?'Rifles':{Steel:'Steel swords',Iron:'Iron swords and spears',Bronze:'Bronze swords and spears',Copper:'Copper spears',Stone:'Stone spears'}[metalNow()[1]]||'Sticks';
/* those who dig bring ore to the smiths. With ore at hand a smith makes half as much again. */
function digOre(live){if(!S.built.mine)return;const g=S.goods;for(const p of live)if(p.alive&&p.job==='miner'&&todo(p)==='mine'){g.ore=Math.min(live.length*3,g.ore+.7*skill(p)*p.health/100);if(R()<.0012)ill(p,'a broken bone',45)}}
function fromOre(){const g=S.goods;if(g.ore<.5)return 1;g.ore-=.5;return 1.5}

/* ---------- caravans ----------
   Real people of the valley walk to another town with what is spare, and come back with what is short, and with news. While they are away they are not seen here.
   Once a railway reaches the town, goods go by train and nobody has to walk. */
const CARRY=['pots','cloth','copper','iron','salt'];
const caravanAt=c=>{const w=c.go,k=S.clock-c.d;return k<w?k/w:k<w+3?1:Math.max(0,1-(k-w-3)/w)};
function caravans(live){for(const c of S.caravans.slice()){const t=S.towns.find(t=>t.id===c.to);if(!t||S.day>=c.d+c.go*2+3)homecoming(c,t)}
  if(!has('trade')||S.day%30!==19||live.length<30||S.plague||S.sky.lean||S.star.on)return;const g=S.goods,n=live.length;
  for(const t of S.towns){if(t.rail||t.sea||t.realm!==S.realm&&(fighting(S.realm)||feuding(S.realm)>1)&&fallenOut(t.realm)||S.caravans.some(c=>c.to===t.id)||S.caravans.length>1||R()>=(t.road?.06:.03))continue;
    const a=live.filter(p=>p.alive&&adult(p)&&!p.away&&!(p.preg>0)&&p.health>70&&p.age<55*365&&p.id!==S.leader&&(p.job==='trader'||p.job==='gatherer')&&!live.some(c=>c.par.includes(p.id)&&c.age<3*365)).sort((x,y)=>(y.job==='trader')-(x.job==='trader')||R()-.5).slice(0,2+Math.floor(R()*2));if(a.length<2)continue;
    const load=CARRY.filter(k=>k!=='salt'&&g[k]>n*.25+3).sort((x,y)=>g[y]-g[x]).slice(0,2);if(!load.length)continue;for(const k of load)g[k]-=Math.min(6,g[k]*.08);
    const c={id:S.nid++,to:t.id,name:t.name,d:S.day,go:onHorse(walk(t)),who:a.map(p=>p.id),load,home:[]};for(const p of a)p.away=c.id;c.home=['salt',...CARRY.filter(k=>!load.includes(k)&&k!=='salt'&&(k!=='iron'||has('iron'))&&(k!=='copper'||has('copper')))].sort((x,y)=>g[x]-g[y]).slice(0,2);S.caravans.push(c);sum={};
    note(listed(a.map(p=>p.name))+' set out for '+t.name+' with '+listed(load.map(goodName))+'. They will be gone about '+(c.go*2+3)+' days.')}}
const goodName=k=>k==='copper'?has('bronze')?'bronze tools':'copper tools':GOODS[k].toLowerCase();
function homecoming(c,t){S.caravans=S.caravans.filter(x=>x!==c);const g=S.goods,a=c.who.map(byId).filter(p=>p&&p.alive);for(const p of a){p.away=0;if(t)happened(p,'h',t.name)}for(let i=1;i<a.length;i++)getOn(a[0],a[i],1.6);sum={};if(!a.length||!t)return;
  const n=tally().n;for(const k of c.home)g[k]=Math.max(g[k],Math.min(n*(k==='salt'?2:1.5),g[k]+5));if(foodDays()<20)(S.store.Wheat||(S.store.Wheat={g:0})).g+=60000;
  const l=t.folk.find(p=>p.id===t.lead),young=t.folk.filter(p=>p.age<365).length,news=pickOne([l&&l.name+' leads them now',t.folk.length+t.more>20&&(t.folk.length+t.more).toLocaleString('en')+' people live there now',young&&young+(young===1?' child was':' children were')+' born there this year',t.shrine&&'they keep a shrine of their own'].filter(Boolean));
  note(listed(a.map(p=>p.name))+(a.length>1?' come':' comes')+' home from '+t.name+' with '+listed(c.home.map(goodName))+(news?', and with news: '+news:'')+'.');carryTale(t);if(!has('clean')&&!S.plague&&S.day-S.ill>6*365&&R()<.02)breakOut(S.people.filter(p=>p.alive),t.name)}

/* ---------- ships ----------
   Small boats fish on the lake from the day boats are known. Once the people write and trade, some go down to the sea and sail along the coast; with a compass they go far out. */
const SHIPS='The Grey Goose|The Morning|The Long Patience|The Otter|The Two Sisters|The Salt Wind|The Heron|The Kind Star'.split('|');
function ships(live){const q=S.ship;if(q){const p=byId(q.by);if(S.day<q.back)return;S.ship=null;S.sailed++;if(!p||!p.alive)return;p.away=0;sum={};
    if(q.lost){great(q.n+' does not come back. '+p.name+' and the crew are never seen again.');die(p,'the sea');return}
    happened(p,'y',q.n);const g=S.goods,n=live.length;g.salt=Math.max(g.salt,Math.min(n*2,g.salt+n*.25));if(g.cloth<n)g.cloth+=8;note(q.n+' is home again. '+p.name+' brings '+pickOne(['salt and dyed cloth','spices that nobody can name','seeds of a fruit that does not grow here','a bird that repeats every word','shells, and a map of the coast'])+'.');return}
  if(!has('boats')||!has('writing')||!has('trade')||has('air')||S.day%30!==21||live.length<50||S.star.on||R()>=(has('compass')?.02:.008))return;
  const p=pickOne(live.filter(p=>p.alive&&adult(p)&&!p.away&&!(p.preg>0)&&p.id!==S.leader&&p.age<50*365&&['fisher','trader','gatherer'].includes(p.job))||[]);if(!p)return;const far=has('compass'),n=pickOne(SHIPS);p.away=-1;sum={};
  S.ship={n,by:p.id,d:S.day,back:S.day+(far?150+Math.floor(R()*300):40+Math.floor(R()*50)),far,lost:R()<(has('steam')?.02:.06)};
  (S.sailed?note:great)(p.name+' goes down to the sea and sails away on '+n+(far?', out of sight of land':', along the coast')+'.')}
/* where someone is who is not in the valley */
const awayText=p=>{if(S.seek.out&&S.seek.out.id===p.away)return seekText(S.seek.out);if(p.away<0)return S.ship?'At sea on '+S.ship.n:'At sea';const c=S.caravans.find(c=>c.id===p.away);if(!c)return'On the road';const k=S.clock-c.d;return k<c.go?'Walking to '+c.name:k<c.go+3?'Trading in '+c.name:'Walking home from '+c.name};

/* ---------- the four festivals ----------
   They belong to the seasons, not to any belief, and never fall on a holy day. Nobody dances when there is hunger or sickness. */
const FESTS={lights:[0,12,'the winter lights','They set small lights in every doorway, to show the sun the way back.'],flowers:[4,28,'the flower festival','They hang flowers on every door, and dance until the fire is low.'],summer:[5,21,'midsummer night','On the shortest night of the year nobody sleeps. They dance until morning.'],harvest:[9,10,'the harvest festival','They put the first bread by the fire, and dance.']};
const festHours=h=>h>=17&&h<21;
function festival(live){const F=S.fest,a=dateOf(S.day),k=Object.keys(FESTS).find(k=>FESTS[k][0]===a.m&&FESTS[k][1]===a.d);if(!k||!has('village')||live.length<12)return;
  if(S.plague||S.sky.lean||foodDays()<8||S.star.on||genna()||feast()||fighting(S.realm)){if(k==='harvest')note('There is no harvest festival this year.');return}
  F.d=S.day;F.k=k;S.trust=clamp(S.trust+2,0,100);const soil=S.sky.soil,good=S.sky.bad>S.day-200?'poor':soil>.6?'rich':soil<.32?'thin':'good';
  if(!F.seen[k]){F.seen[k]=S.day;great('For the first time the people keep '+FESTS[k][2]+'. '+FESTS[k][3])}else if(k==='harvest')note('The harvest is '+good+' this year. The people dance around the fire.')}
/* Nazareth keeps no festivals of ours */
const festToday=()=>S.fest.d===S.day&&S.guest!==NAZ?S.fest.k:'';

/* ---------- old places ----------
   Some families keep huts on a far pasture. When trouble comes nobody goes back, grass grows over the walls, and generations later someone finds them.
   Once there are schools, people dig there. What they find is what really happened. S.fold is the pasture in use; `q` is the spot it stands on. */
function pasture(live){const f=S.fold;
  if(f){if(R()<.0012*(has('factory')?8:1))leaveFold('');return}
  if(!has('village')||has('factory')||live.length<60||S.ruins.filter(r=>r.q!=null).length>2||S.star.on||R()>=.012)return;const p=pickOne(live.filter(p=>p.alive&&adult(p)&&p.mate)||[]);if(!p)return;
  S.fold={n:p.name+'’s Fold',by:p.name,d:S.day,q:S.ruins.filter(r=>r.q!=null).length};note(p.name+' and some others build three huts on a far pasture, for the summers with their flocks. They call the place '+S.fold.n+'.')}
function leaveFold(why){const f=S.fold;if(!f||why&&R()<.5)return;S.fold=null;S.ruins.push({...f,e:S.day,why,seen:0,dug:[]});note('After '+(why||'a hard winter')+' nobody goes back to '+f.n+'. The huts on the far pasture stand empty.')}
const knewThen=d=>METAL.find(m=>S.when[m[0]]!=null&&S.when[m[0]]<=d)||['tools','Stone'];
function digs(live){/* the first camp lies under the town, and is only looked for much later */
  if(has('school')&&S.day>300*365&&S.when.village!=null&&!S.ruins.some(r=>r.first)&&R()<.004){const p=pickOne(live.filter(p=>p.alive));S.ruins.push({n:'the first camp',by:'',d:0,e:Math.max(0,S.when.village),why:'',seen:S.day,dug:[],first:1});great(p.name+' digs a hole for a post, and finds black earth and old stones: the place where the first two people slept.');return}
  for(const r of S.ruins){const years=(S.day-r.e)/365;
    if(!r.seen){if(years>120&&R()<.003){r.seen=S.day;const p=pickOne(live.filter(p=>p.alive&&p.age>6*365));great(p.name+' finds a ring of old stones under the grass. Nobody remembers who built it.')}continue}
    if(!has('school')||r.dug.length>=4||S.day-r.seen<365*(3+r.dug.length*14)||R()>=.01)continue;const p=pickOne(live.filter(p=>p.alive&&adult(p))),age=Math.round((S.day-r.d)/365),A=age.toLocaleString('en');
    const l=r.first?['a stone blade, made with great patience. It is '+A+' years old','a ring of burnt stones: the first fire','a bead made of bone, with a hole so small that nobody knows how it was done','the bones of a goat, and beside them two bowls']:['the floor of a hut, trodden hard',(knewThen(r.e)[0]==='iron'?'an ':'a ')+knewThen(r.e)[1].toLowerCase()+' blade, '+Math.round((S.day-r.e)/365).toLocaleString('en')+' years old',has('writing')&&r.by?'marks on a stone that may be a name: '+r.by:'a child’s toy, a goat of clay',r.why?'a layer that tells how it ended: '+({'the flood':'mud, as deep as a hand','the sickness':'many graves, all of one summer','the hunger':'empty jars, licked clean','the war':'ash'}[r.why]||'ash'):'a cooking pot, left behind as if someone meant to come back'];
    const x=l[r.dug.length];r.dug.push(x);(r.dug.length===1?great:note)('Digging at '+r.n+', '+p.name+' finds '+x+'.');return}}
function townLost(t){S.ruins.push({n:t.name,by:t.by||'',d:t.d,e:S.day,why:'',seen:0,dug:[],lat:t.lat,lon:t.lon})}

function dailyFortunes(live){weather(live);outbreak(live);flocks(live);digOre(live);caravans(live);ships(live);festival(live);if(S.day%30===24){pasture(live);digs(live)}}
function repairFortunes(s,old){const set=(k,v)=>{if(s[k]==null)s[k]=v};
  set('sky',{soil:.55,next:0,high:0,lean:0,low:0,dry:0,dead:0,bad:-9999,floods:0});if(s.plague===undefined)s.plague=null;set('ill',-9999);set('flocks',[]);set('wool',0);set('caravans',[]);if(s.ship===undefined)s.ship=null;set('sailed',0);set('fest',{d:-1,k:'',seen:{}});if(s.fold===undefined)s.fold=null;set('ruins',[]);set('spots',{});set('quality','high');
  for(const p of s.people){if(p.away==null)p.away=0;if(p.nurse==null)p.nurse=0;if(p.had==null)p.had=0;if(p.bad==null)p.bad=0}
  /* bronze came between copper and iron. A world that is already past it learned it on the way. */
  if(old&&s.know.includes('copper')&&s.know.includes('writing')&&!s.know.includes('bronze')){s.know.push('bronze');if(s.when)s.when.bronze=-1}}
