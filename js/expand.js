/* How the known world grows: explorers and what they find, towns founded far away and across the sea, rulers who want to rule everything, empires, and the towns that rise against them.
   No drawing. Kingdoms and the end of a war are in js/eras.js, quarrels in js/strife.js. Nazareth is never found, claimed or conquered here, and nothing happens while the birth or the life
   of Christ is being told (calmDay in js/strife.js).
   S.seek   known: round pieces of known land [lat, lon, r]; sites: good places nobody lives in yet; out: the explorers who are away now; trips, lost; all: 1 once the whole Earth is known
   S.conquest  the ruler who wants everything: id the kingdom, who, d since when, took how many places. null when there is none
   S.held, t.held  a place that was taken: by which kingdom, d, and was, the name of the kingdom it had before. r.emp is the day a kingdom became an empire, r.who its ruler. */

const FARLAND=.085,FARSEA=.27,APART=.0145,KNOWNMAX=60; /* how far a new town may lie by land and by sea, and from any other place, in radians */
const apart=(a,b)=>{const k=Math.cos((a.lat+b.lat)/2);let e=Math.abs(a.lon-b.lon);if(e>Math.PI)e=2*Math.PI-e;return Math.hypot(a.lat-b.lat,e*k)};
/* is there open sea on the straight way from the first valley? */
function overSea(p){let n=0;for(let i=1;i<40;i++)if(groundAt(lerp(S.home.lat,p.lat,i/40),lerp(S.home.lon,p.lon,i/40))===-1)n++;return n>5}
const wayAngle=p=>Math.atan2(p.lat-S.home.lat,(p.lon-S.home.lon)*Math.cos(S.home.lat));
/* can a town stand there? Green ground, not close to another, and with room for a road of its own: every road runs straight out of the first valley, so no two may leave it side by side. */
function mayStand(p,skip){if(goodLand(p.lat,p.lon)!==1||Math.abs(p.lat)>1.05||apart(p,S.home)<APART)return'';const other=[...everyPlace(),...S.seek.sites.filter(s=>s!==skip)];if(other.some(q=>apart(q,p)<APART))return'';
  if(overSea(p))return apart(p,S.home)<FARSEA?'sea':'';if(apart(p,S.home)>FARLAND)return'';const a=wayAngle(p);return other.some(q=>!q.sea&&Math.abs(Math.atan2(Math.sin(a-wayAngle(q)),Math.cos(a-wayAngle(q))))<.17)?'':'land'}

/* ---------- explorers ----------
   Two or three people walk or sail to where nobody has been. What they saw stays known. Most come home, some do not. */
const isKnown=(lat,lon)=>S.seek.all||S.seek.known.some(k=>apart({lat,lon},{lat:k[0],lon:k[1]})<k[2]);
function learnLand(lat,lon,r){const K=S.seek,q=[+lat.toFixed(4),+lon.toFixed(4),+r.toFixed(4)],d=k=>apart({lat:k[0],lon:k[1]},{lat,lon});if(K.known.some(k=>d(k)+r<=k[2]+.0005))return;
  K.known=K.known.filter(k=>d(k)+k[2]>r+.0005);if(K.known.length>=KNOWNMAX){/* a long list is made shorter: the new piece is drawn into the nearest old one */const k=K.known.reduce((a,b)=>d(b)<d(a)?b:a),R2=(d(k)+k[2]+r)/2;if(d(k)>1e-6){const u=(R2-k[2])/d(k);k[0]=+(k[0]+(lat-k[0])*u).toFixed(4);k[1]=+(k[1]+(lon-k[1])*u).toFixed(4)}k[2]=+Math.max(k[2],R2).toFixed(4)}else K.known.push(q)}
const alongTrip=(o,k)=>({lat:lerp(o.from[0],o.lat,k),lon:lerp(o.from[1],o.lon,k)});
/* where they are now: out, a while there, and home again */
function partyAt(){const o=S.seek.out;if(!o)return null;const k=clamp((S.clock-o.d)/(o.back-o.d),0,1);return alongTrip(o,Math.min(1,k<.5?k*2.2:(1-k)*2.2))}
const headingOf=(a,b)=>['east','north-east','north','north-west','west','south-west','south','south-east'][(Math.round(Math.atan2(b.lat-a.lat,(b.lon-a.lon)*Math.cos(a.lat))/(Math.PI/4))+8)%8];
const seekText=o=>(o.sea?'Sailing':'Exploring')+' to the '+headingOf({lat:o.from[0],lon:o.from[1]},o);
TOLD.r=x=>x[1]?'Sailed to unknown land in the '+x[0]+', and came home.':'Walked into unknown land in the '+x[0]+', and came home.';
const ownPeople=ids=>ids.map(byId).filter(p=>p&&p.alive);
function setOut(live){const K=S.seek;if(K.out||K.all)return false;const starts=[null,...S.towns.filter(t=>t.road&&t.folk.length>40&&!t.woe)],t=R()<.6?null:pickOne(starts),b=t||S.home,sail=has('compass')&&has('boats')&&R()<(K.trips>12?.6:.4);
  /* of a few ways they take the one that is least known */
  let best=null,top=-1;for(let i=0;i<14;i++){const a=R()*6.283,far=sail?.1+R()*.19:.022+R()*(has('iron')?.12:has('wheel')?.055:.035),p={lat:clamp(b.lat+Math.sin(a)*far,-1.2,1.2),lon:b.lon+Math.cos(a)*far/Math.cos(b.lat)};let v=0,wet=0;for(let j=1;j<=12;j++){const la=lerp(b.lat,p.lat,j/12),lo=lerp(b.lon,p.lon,j/12);if(!isKnown(la,lo))v++;if(groundAt(la,lo)===-1)wet++}
    if(!sail&&wet>3||sail&&(wet<5||apart(p,S.home)>.33))continue;if(sail&&groundAt(p.lat,p.lon)===-1)v-=4;if(v>top){top=v;best={...p,far}}}
  if(!best||top<2)return false;let who=[],names=[];
  if(t){const l=t.folk.filter(p=>adult(p)&&p.age<50*365&&!(p.preg>0)&&p.id!==t.lead&&!t.folk.some(c=>c.par.includes(p.id)&&c.age<4*365));if(!l.length)return false;const p=pickOne(l);who=[p.id];names=[p.name]}
  else{const l=live.filter(p=>p.alive&&adult(p)&&!p.away&&!(p.preg>0)&&p.health>70&&p.age<50*365&&p.id!==S.leader&&!shopOf(p)&&!ownFirm(p)&&!live.some(c=>c.par.includes(p.id)&&c.age<4*365)).map(p=>[p,(isLike(p,'curious')?.5:0)+(isLike(p,'brave')?.4:0)+R()]).sort((a,b)=>b[1]-a[1]).slice(0,2+Math.floor(R()*2)).map(a=>a[0]);if(l.length<2)return false;who=l.map(p=>p.id);names=l.map(p=>p.name)}
  const o=K.out={id:S.nid++,at:t?t.id:0,from:[b.lat,b.lon],lat:best.lat,lon:best.lon,who,names,d:S.day,back:S.day+Math.round(best.far*6371/(sail?has('steam')?300:110:25)*2+12),sea:sail?1:0,lost:R()<(sail?has('steam')?.03:.1:.05)?1:0};if(!t)for(const p of ownPeople(who))p.away=o.id;sum={};K.trips++;
  (K.trips===1?turning:note)((K.trips===1?'Nobody knows what lies beyond the hills. ':'')+listed(names)+(t?' of '+t.name:'')+(sail?names.length>1||t?' sail':' sails':names.length>1?' set out':' sets out')+(sail?' away to the ':' to the ')+headingOf(b,best)+', where nobody has ever been.'+' The journey will take about '+tripWord(o.back-o.d)+'.');return true}
const tripWord=d=>d<75?d+' days':Math.round(d/30.4)+' months';
const SAWLAND=['a river so wide that they could hardly see the other side','a plain full of wild horses','a forest where the light is green at noon','a lake as still as glass, with white birds on it','red cliffs, and caves with nobody in them','warm springs that steam in the cold'],SAWSEA=['an island with nothing on it but birds','whales, longer than the ship','a coast that goes on for days','a bay where a hundred ships could lie','a mountain that smokes'];
function comeHome(){const K=S.seek,o=K.out;if(!o||S.day<o.back)return;K.out=null;const t=o.at?townById(o.at):null,own=o.at?[]:ownPeople(o.who);for(const p of own)p.away=0;sum={};if(o.at&&!t)return;if(!o.at&&!own.length)return;
  if(o.lost){K.lost++;if(t){const p=t.folk.find(p=>p.id===o.who[0]);if(p){t.folk=t.folk.filter(q=>q!==p);S.census.died++;const m=t.folk.find(q=>q.id===p.mate);if(m)m.mate=0;if(S.kin[p.id])ended(p,o.sea?'the sea':'a journey')}}else for(const p of own)die(p,o.sea?'the sea':'a journey');
    great(listed(o.names)+(o.names.length>1?' do':' does')+' not come back from the '+headingOf({lat:o.from[0],lon:o.from[1]},o)+'. Nobody ever learns what happened.');return}
  const n=o.sea?9:6,wide=o.sea?.03:.0135;for(let i=1;i<=n;i++){const p=alongTrip(o,i/n);learnLand(p.lat,p.lon,wide)}
  /* good ground on the way, for those who may want to live there one day */
  let found=null;for(let i=0;i<90&&!found;i++){const m=alongTrip(o,o.sea?.45+R()*.55:.3+R()*.7),a=R()*6.283,r=Math.sqrt(R())*wide*.95,p={lat:m.lat+Math.sin(a)*r,lon:m.lon+Math.cos(a)*r/Math.cos(m.lat)},how=mayStand(p);if(how)found={id:S.nid++,lat:+p.lat.toFixed(5),lon:+p.lon.toFixed(5),by:o.names[0],d:S.day,sea:how==='sea'?1:0}}
  if(found){K.sites.push(found);while(K.sites.length>8)K.sites.splice(Math.max(0,K.sites.findIndex(s=>s.sea===found.sea)),1)}for(const p of own)happened(p,'r',[headingOf({lat:o.from[0],lon:o.from[1]},o),o.sea]);for(let i=1;i<own.length;i++)getOn(own[0],own[i],1.8);
  (found&&K.sites.length===1?great:note)(listed(o.names)+(o.names.length>1?' are':' is')+' home again. They saw '+pickOne(o.sea?SAWSEA:SAWLAND)+(found?', and they found a good place to live: green ground, with water near'+(found.sea?', on the far side of the sea':'')+'.':'.'))}
function exploring(live){const K=S.seek;if(K.all)return;if(has('plane')||has('satellite')){if(K.out)return comeHome();K.all=1;K.known=[];great('The last white places on the map are filled in. Every coast and every mountain has been seen.');return}
  comeHome();if(K.out||!has('village')||!has('words')||S.day%30!==11||live.length<45||S.plague||S.sky.lean||fighting(S.realm)||!calmDay()||putOff('seek'))return;if(R()<(K.sites.length<2||has('compass')&&!K.sites.some(s=>s.sea)?.055:.02))setOut(live)}

/* ---------- towns far away ----------
   The first four are begun by families of the valley (settle in js/life.js). Later ones come from any full town, but only where explorers have been, and many years apart. */
const FEWYEARS=45,LANDTOWNS=8; /* the last places are kept for towns across the sea, until there are steamships and still nobody has found any */
function farTown(live){if(S.towns.length<FIRSTTOWNS||S.towns.length>=TOWNS||!S.star.born||!has('iron')||!calmDay()||putOff('town')||S.day-Math.max(0,...S.towns.map(t=>t.d))<FEWYEARS*365||R()>=.0022)return;
  const K=S.seek;K.sites=K.sites.filter(s=>mayStand(s,s));const full=[...(live.length>=FULL&&foodDays()>=10&&!S.woe?[null]:[]),...S.towns.filter(t=>t.folk.length>=capOf(t)*.65&&!t.woe&&t.road)];if(!K.sites.length||!full.length)return;
  const site=K.sites.filter(s=>s.sea?has('compass'):S.towns.filter(t=>!t.sea).length<LANDTOWNS||has('steam')).sort((a,b)=>b.sea-a.sea||a.d-b.d)[0];if(!site)return;const from=full.sort((a,b)=>apart(a||S.home,site)-apart(b||S.home,site))[0];beginFar(from,site)}
function beginFar(from,site){const all=folkOf(from),boss=from?from.lead:S.leader,go=[];let lead=null;
  for(const w of all.filter(p=>p.sex==='f'&&p.mate&&p.age>18*365&&p.age<38*365).sort(()=>R()-.5)){const h=household(w,all);if(h.some(p=>p.id===boss||p.away||go.includes(p)))continue;lead=lead||(R()<.5?w:all.find(p=>p.id===w.mate));go.push(...h);if(go.length>=26)break}
  if(go.length<14||!lead)return null;crossroads('town','Families left '+(from?from.name:S.place||'the valley')+' to begin a new town',[['not','Everyone stays at home']]);
  const o=from||S,more=Math.min(120,Math.floor(o.more*.08)),t={id:S.nid++,name:placeNew(),lat:site.lat,lon:site.lon,d:S.day,by:lead.name,lead:lead.id,folk:[],river:null,road:site.sea?1:0,sea:site.sea?1:0,more:0,rail:0,realm:from?from.realm:S.realm,tales:[],shrine:0,keeper:'',creed:from?from.creed:S.creed,promise:S.promise?1:0,mark:50,woe:null,held:null,far:1};
  o.more-=more;t.more=more;if(from){const gone=new Set(go);from.folk=from.folk.filter(p=>!gone.has(p));t.folk.push(...go)}else moveOut(go,t);S.seek.sites=S.seek.sites.filter(s=>s!==site);S.towns.push(t);learnLand(t.lat,t.lon,.0135);urgent=true;sum={};
  great(lead.name+' leads '+people(go.length+more)+' out of '+(from?from.name:S.place||'the valley')+(t.sea?' and over the sea':'')+' to begin a new town, '+t.name+', '+(t.sea?'in the '+heading(t)+'. The voyage takes '+walk(t)+' days':walk(t)+' days’ walk to the '+heading(t))+'. '+site.by+' found the place.');if(!from)speak('leave',lead);return t}

/* ---------- conquest ----------
   Now and then a ruler wants everything. They pick one quarrel after another, and take what they win. It ends when they die, lose, or grow old in the saddle. */
const nearPair=(a,b)=>{let best=null;for(const x of lands(a))for(const y of lands(b)){const p=x?townById(x):S.home,q=y?townById(y):S.home,d=apart(p,q);if(!best||d<best.d)best={d,x,y,touch:d<reachOf(x?townById(x):null)+reachOf(y?townById(y):null)}}return best};
/* two kingdoms fall out most easily where their lands meet */
function whoFallsOut(){const l=[];S.realms.forEach((a,i)=>S.realms.slice(i+1).forEach(b=>{const p=nearPair(a,b);if(p)for(let k=p.touch?4:1;k--;)l.push([a,b,p])}));if(!l.length)return;const[a,b,p]=pickOne(l);fallOut(...(R()<.5?[a,b]:[b,a]),p.touch&&R()<.65?'the land between '+nameAt(p.x)+' and '+nameAt(p.y):'')}
const strengthOf=r=>lands(r).reduce((n,p)=>n+adultsIn(p).length,0);
const isConqueror=id=>!!S.conquest&&S.conquest.id===id;
const mayConquer=()=>has('crown')&&!has('computer')&&S.realms.length>1;
function wantAll(r){const l=rulerOf(r);if(!l||S.conquest||!mayConquer())return false;S.conquest={id:r.id,who:l.id,d:S.day,took:0,rest:0};great(titled(l)+' of '+r.name+' looks at the map for a long time, and says that every town on it should have one ruler.');return true}
function endConquest(t){S.conquest=null;if(t)great(t)}
/* twice a year, while there is no war. Says whether this half year is taken up by it. */
function conquest(){const C=S.conquest;if(putOff('war')||!calmDay())return false;
  if(!C){if(mayConquer()&&!quarrel()&&R()<(has('rail')?.002:.0045)){const l=S.realms.filter(r=>{const p=rulerOf(r);return p&&p.age<52*365&&strengthOf(r)>40});if(l.length){const r=l.map(r=>[r,strengthOf(r)*(.4+R())]).sort((a,b)=>b[1]-a[1])[0][0];return wantAll(r)}}return false}
  const r=realmOf(C.id),l=r&&rulerOf(r);if(!r||!l){endConquest();return false}
  if(l.id!==C.who){endConquest(titled(l)+' of '+r.name+' has seen enough of war, and sends the soldiers home.');return true}
  if(!mayConquer()){endConquest(S.realms.length<2?'There is nobody left to conquer. '+titled(l)+' rules every town that is known.':'');return true}
  if(S.day-C.d>28*365||l.age>70*365){endConquest(titled(l)+' of '+r.name+' is tired, and hangs the sword on the wall.');return true}
  if(quarrel()||S.day<(C.rest||0)||R()>=.4)return true;const t=S.realms.filter(x=>x!==r).map(x=>[x,strengthOf(x)*(1+nearPair(r,x).d*12)]).sort((a,b)=>a[1]-b[1])[0][0];if(!ableTo(r,t))return true;fallOut(r,t,'who shall rule '+t.name);const f=S.strife.feud;if(f)f.step=2;return true}
/* what the winner takes when a conqueror has won. Called by peace() in js/eras.js; '' when it is an ordinary peace. */
function spoils(x,y){const C=S.conquest;if(!C)return'';if(C.id===y.id){endConquest();const l=lands(y).filter(p=>p!==y.seat&&(p?townById(p).held:S.held));for(const p of l.slice(0,2))newRealm(p);return titled(rulerOf(y))+' has lost, and will conquer nobody now.'+(l.length?' '+listed(l.slice(0,2).map(p=>bigStep(nameAt(p))))+(l.length>1?' are':' is')+' free again.':'')}
  if(C.id!==x.id)return'';/* the soldiers go home for some years before the next one */C.rest=S.day+Math.round((3+R()*4)*365);const rest=lands(y).filter(p=>p!==y.seat);
  if(rest.length){const l=rest.slice(0,2);for(const p of l)give(p,x.id);C.took+=l.length;return listed(l.map(p=>bigStep(nameAt(p))))+(l.length>1?' are':' is')+' taken, and now '+(l.length>1?'belong':'belongs')+' to '+x.name+'.'}
  const loser=titled(rulerOf(y));give(y.seat,x.id);S.realms=S.realms.filter(r=>r!==y);C.took++;return loser+' kneels and gives up the crown. '+y.name+' now belongs to '+x.name+'.'}

/* ---------- empires, and those who rise against them ---------- */
const EMPIRE=4,heldAt=p=>p?(townById(p)||{}).held:S.held;
/* a town that was taken remembers it, most of all in the first years */
const wantsOut=p=>{const h=heldAt(p),r=realmOf(p?(townById(p)||{}).realm:S.realm);return h&&r&&r.seat!==p?(.001+.011*Math.exp(-(S.day-h.d)/365/60))*(r.emp?1.3:1)*(has('radio')?2:1):0};
function riseUp(p){const r=realmOf(p?townById(p).realm:S.realm),h=heldAt(p),at=bigStep(nameAt(p)),k=lands(r).length;crossroads('rising',at+' rose against '+r.name,[['not','Nobody dares']]);S.risings++;
  if(R()<.42+(k>5?.15:0)+(has('radio')?.25:0)){const old=titled(rulerOf(r)),n=newRealm(p);great(at+' has not forgotten the days before '+r.name+'. The people rise, open the gates of the prison and send '+old+'’s soldiers home. '+titled(rulerOf(n))+' now rules there.');return true}
  h.d=S.day;const dead=lose(p?townById(p):null,1+Math.floor(R()*3),'the war');great(at+' rises against '+r.name+', but the soldiers are too many. '+(dead.length?dead.length+(dead.length===1?' person dies':' people die')+', and the others':'The people')+' go home in silence.');return false}
function empires(){for(const r of S.realms.slice()){if(!realmOf(r.id))continue;const l=rulerOf(r),n=lands(r).length;if(!l)continue;
    /* when the one who held it together dies, much may fall apart */
    if(r.who&&r.who!==l.id&&r.emp&&n>=EMPIRE&&calmDay()&&!S.war&&R()<.32){const free=lands(r).filter(p=>p!==r.seat&&heldAt(p)&&R()<.65);if(free.length){for(const p of free)newRealm(p);great('The empire of '+r.name+' was held together by one pair of hands, and they are gone. '+listed(free.map(p=>bigStep(nameAt(p))))+(free.length>1?' crown rulers of their own.':' crowns a ruler of its own.'))}}
    r.who=l.id;const m=lands(r).length;if(!r.emp&&m>=EMPIRE&&S.day-r.d>20*365){r.emp=S.day;(S.empires++?great:turning)(bigStep(numberWord(m))+' towns now obey '+r.name+'. '+l.name+' is no longer called '+(l.sex==='f'?'queen, but empress':'king, but emperor')+'.')}
    else if(r.emp&&m<EMPIRE-1){r.emp=0;note('Nobody speaks of the empire of '+r.name+' any more. It is a kingdom again.')}}}
const numberWord=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n);
function risings(){if(S.war||!calmDay()||putOff('rising'))return;for(const p of[0,...S.towns.map(t=>t.id)]){const w=wantsOut(p);if(w&&adultsIn(p).length>12&&!quietAt(p?townById(p):null)&&R()<w){riseUp(p);return}}}

function dailyExpand(live){exploring(live);farTown(live);if(S.realms.length&&S.day%182===101&&calmDay()){empires();risings()}}
function repairExpand(s){const set=(k,v)=>{if(s[k]===undefined)s[k]=v};set('conquest',null);set('held',null);set('risings',0);set('empires',0);for(const t of s.towns){if(t.sea===undefined)t.sea=0;if(t.held===undefined)t.held=null}
  if(!s.seek){s.seek={known:[],sites:[],out:null,trips:0,lost:0,all:0};if(s.home){const was=S;S=s;const old=s.know.includes('village');learnLand(s.home.lat,s.home.lon,old?.014:.005);/* an older world knows its towns and the roads between them */for(const t of s.towns)for(let i=1;i<=4;i++)learnLand(lerp(s.home.lat,t.lat,i/4),lerp(s.home.lon,t.lon,i/4),i===4?.0135:.007);S=was}}}
