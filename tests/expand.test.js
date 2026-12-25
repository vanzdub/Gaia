// The rules in js/expand.js: explorers, towns founded far away and across the sea, conquest, empires and the towns that rise against them.
// Usage: node tests/expand.test.js [seed]. It takes about a minute and can run at the same time as the others.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 4;
Object.assign(globalThis, { setSpeed() {}, SEED });
const run = code => vm.runInThisContext(code);
run('{let a=SEED;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}'
  + ['earthmap', 'terrain', 'life', 'christ', 'eras', 'firms', 'electric', 'modern', 'lives', 'fortunes', 'recovery', 'will', 'bonds', 'wander', 'strife', 'expand', 'lore'].map(f => read(f + '.js')).join('') + 'let home=null;const alive=()=>S.people.filter(p=>p.alive);');
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.error('  FAILED: ' + text); } else console.log('  ok: ' + text); };

const o = run(`{const out={},texts=[],n0=note;note=function(t,ai){n0(t,ai);if(!trying)texts.push(t)};
for(let k=0;k<20;k++){newWorld();S.star.pick='hold';while(S.day<365*75&&!over())advance(5);if(!over()&&S.town&&S.towns.length>1)break}
const T0=JSON.stringify(S);out.early={known:S.seek.known.length,open:!isKnown(S.home.lat+.4,S.home.lon+.4)&&isKnown(S.home.lat,S.home.lon)};
/* long after the life of Christ, with every road built, a crown and good ships */
S.star.born=S.day-400*365;S.star.pick='hold';S.star.called=0;S.star.kings=S.star.born+12;S.life.at=LIFE.length;S.life.days=LIFE.map((_,i)=>S.star.born+i);S.life.news=S.star.born+13000;for(const l of LATER)if(!has(l[0])&&l[3]<=400)S.know.push(l[0]);for(const k of['crown','print','iron','wheel'])if(!has(k))S.know.push(k);if(!S.leader)elect(alive());for(const t of S.towns)t.road=1;S.built.road=S.towns.length;
S.realms=[];S.realm=0;newRealm(0);S.towns.forEach(t=>newRealm(t.id));const T=JSON.stringify(S);
const fresh=()=>{S=repair(JSON.parse(T));sum={};S.fx={};S.war=null;S.plague=null;S.strife.feud=null;S.seek.out=null;for(const p of alive())if(p.away)p.away=0},whole=()=>worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;

/* explorers */
fresh();{let went=0,back=0,gone=0,twice=0,sick=0,n0=S.seek.known.length;const area=()=>S.seek.known.reduce((s,k)=>s+k[2]*k[2],0),a0=area();for(let i=0;i<60;i++){if(!setOut(alive()))continue;went++;const o=S.seek.out,own=o.at?[]:o.who.map(byId);if(own.some(p=>p.away!==o.id||p.age<16*365||p.id===S.leader||p.preg>0))sick++;if(setOut(alive()))twice++;const l=o.lost;S.day=o.back-1;comeHome();if(!S.seek.out)sick++;S.day=o.back;S.clock=S.day;comeHome();if(S.seek.out||own.some(p=>p.alive&&p.away))sick++;l?gone++:back++;if(!whole())sick++;if(alive().length<60)fresh()}
  out.seek={went,back,gone,twice,sick,more:area()>a0,max:S.seek.known.length<=KNOWNMAX,sites:S.seek.sites.length,fair:S.seek.sites.every(s=>mayStand(s,s)&&apart(s,S.naz||{lat:9,lon:0})>=APART)}}
fresh();{setOut(alive());const o=S.seek.out;if(o)S.clock=o.d;const p=o&&partyAt();out.party=!!p&&apart(p,{lat:o.from[0],lon:o.from[1]})<1e-6;if(o){S.clock=(o.d+o.back)/2;out.party=out.party&&apart(partyAt(),o)<1e-6}}
fresh();S.know.push('compass','boats');{let sea=0;for(let i=0;i<150&&!(sea&&S.seek.sites.some(s=>s.sea));i++){if(!setOut(alive()))continue;if(S.seek.out.sea)sea++;S.seek.out.lost=0;S.day=S.seek.out.back;comeHome()}out.sail=sea;out.seaSite=S.seek.sites.some(s=>s.sea&&overSea(s))}
const seaside=S.seek.sites.find(s=>s.sea);
fresh();S.know.push('plane');exploring(alive());out.all=S.seek.all===1&&isKnown(1,2)&&!S.seek.known.length;

/* a town founded from what they found */
fresh();{const n=S.towns.length,p=worldPop(),site={id:S.nid++,lat:0,lon:0,by:'Ada',d:S.day,sea:0};S.seek.sites=[];let q=null;for(let i=0;i<4e4&&!q;i++){const a=R()*6.283,r=.02+R()*.06,c={lat:S.home.lat+Math.sin(a)*r,lon:S.home.lon+Math.cos(a)*r/Math.cos(S.home.lat)};if(mayStand(c)==='land')q=c}Object.assign(site,q);S.seek.sites.push(site);const t=beginFar(null,site);out.found=!!q&&!!t&&S.towns.length===n+1&&worldPop()===p&&whole()&&t.folk.length>=14&&t.folk.some(p=>p.id===t.lead)&&!S.seek.sites.length&&t.road===0&&capOf(t)<capOf(S.towns[0])&&isKnown(t.lat,t.lon);
  const from=S.towns[0];const s2={...site,id:S.nid++};S.seek.sites=[s2];const u=beginFar(from,s2);out.other=!u||whole()&&u.realm===from.realm&&worldPop()===p}
if(seaside){fresh();S.know.push('compass');const b=S.built.road,s={...seaside};S.seek.sites=[s];const t=beginFar(null,s);out.over=!!t&&t.sea===1&&t.road===1&&!byLand(t)&&S.built.road===b&&walk(t)>1&&whole();if(t){S.know.push('rail');t.folk=t.folk.slice(0,3);S.census.died=S.census.base+S.census.born+S.census.came-S.census.out-worldPop();townMonth(t);out.over=out.over&&S.built.road===b&&whole()&&!S.towns.includes(t)}}

/* conquest */
fresh();{const r=S.realms[0],n=S.realms.length;out.begins=wantAll(r)&&isConqueror(r.id)&&!wantAll(S.realms[1]);let k=0;while(S.realms.length>1&&k++<20){const y=S.realms.find(x=>x.id!==r.id);S.war={a:r.id,b:y.id,d:S.day-900,end:S.day,won:3,lost:0,why:'x'};peace(r,y,S.war)}out.took=S.realms.length===1&&lands(r).length===S.towns.length+1&&S.towns.every(t=>t.held&&t.held.by===r.id&&t.held.was)&&S.conquest.took===S.towns.length;S.day+=400;conquest();out.done=!S.conquest;
  out.empire=(()=>{while(S.towns.length<4)S.towns.push({...JSON.parse(JSON.stringify(S.towns[0])),id:S.nid++,name:'Extra'+S.nid,lat:S.home.lat+.05+S.towns.length*.01,folk:[]});for(const t of S.towns)give(t.id,r.id);r.d=S.day-30*365;r.emp=0;empires();return !!r.emp&&/^Emp/.test(titled(rulerOf(r)))&&/empire/.test(realmName(r))})()}
fresh();{const[a,b]=S.realms;const p=b.seat;wantAll(a);S.war={a:a.id,b:b.id,d:S.day-900,end:S.day,won:-3,lost:0,why:'x'};peace(a,b,S.war);out.lost=!S.conquest&&realmOf(b.id)&&!!realmOf(a.id)}
/* a town that was taken rises, and is sometimes free again */
{let free=0,not=0,bad=0;for(let i=0;i<80;i++){fresh();const a=S.realms[0],t=S.towns[0];give(t.id,a.id);S.realms=S.realms.filter(r=>r.seat!==t.id||r===a);if(wantsOut(t.id)<=0)bad++;riseUp(t.id)?free++:not++;const r=realmOf(t.realm);if(!r||!whole()||(r.seat===t.id)===!!t.held)bad++}out.rise={free,not,bad}}
{fresh();const t=S.towns[0];out.calm=wantsOut(t.id)===0;give(t.id,S.realms[0].id);const w=wantsOut(t.id);t.held.d-=200*365;out.fades=wantsOut(t.id)<w}
/* nothing of it while his birth and life are told */
{fresh();const texts0=texts.length;S.star.on=1;const was=JSON.stringify([S.towns.length,S.realms,S.seek]);for(let i=0;i<4000;i++){S.day++;dailyExpand(alive());conquest()}S.star.on=0;out.holy=JSON.stringify([S.towns.length,S.realms,S.seek])===was}
/* what-if */
{const copies=new Map();keepPast=(i,n,t)=>copies.set(i,t);fresh();S.will.turns=[];S.day=Math.floor(S.day/30)*30+37;S.hr=S.day*24+7;S.clock=S.hr/24;const t=S.towns[0];give(t.id,S.realms[0].id);S.realms=S.realms.filter(r=>r.seat!==t.id);for(let i=0;i<30&&!S.will.turns.some(q=>q.k==='rising');i++)riseUp(t.id);const q=S.will.turns.find(q=>q.k==='rising'),real=JSON.stringify(S);out.whatif=!!q&&q.o.every(o=>{const W=whatIf(copies.get(q.slot),q,o[0]);W.step(800);return W.marks.length>1})&&JSON.stringify(S)===real;keepPast=null}
/* an older world, and eighty years with everything going on */
{const s=JSON.parse(T0);for(const k of['seek','conquest','held','risings','empires'])delete s[k];for(const t of s.towns){delete t.sea;delete t.held;delete t.far}S=repair(s);sum={};out.old=S.seek.known.length>0&&S.towns.every(t=>isKnown(t.lat,t.lon)&&t.sea===0&&t.held===null)&&JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S)}
fresh();{const n=S.towns.length,y=S.day;while(S.day<y+365*80&&!over())advance(5);const t=JSON.stringify(S);out.years={towns:[n,S.towns.length],trips:S.seek.trips,wars:S.wars,whole:whole(),same:JSON.stringify(repair(JSON.parse(t)))===t,few:S.towns.length<=TOWNS}}
note=n0;out.naz=!JSON.stringify([S.seek.sites,S.realms,S.towns.map(t=>t.name)]).includes('Nazareth')&&!lands({id:S.realms[0]?S.realms[0].id:0}).includes(NAZ);out.texts=texts.join('\\n');out}`);
console.log('Explorers');
const k = o.seek; console.log(`  ${k.went} journeys: ${k.back} came home, ${k.gone} did not. ${o.sail} by ship. In eighty years: ${JSON.stringify(o.years)}`);
check(o.early.known && o.early.open, 'at first only the land around the valley is known');
check(k.went > 5 && k.back > k.gone && !k.twice && !k.sick && k.more && k.max, 'they go out one party at a time, most come home, and what they saw stays known');
check(k.fair, 'the good places they find are clear of every town and of Nazareth');
check(o.party, 'they can be followed on the globe');
check(o.sail && o.seaSite, 'with a compass they cross the sea, and find places there');
check(o.all, 'once people can fly, the whole Earth is known');
console.log('New towns');
check(o.found && o.other, 'families begin a town where explorers have been, and nobody is lost or counted twice');
check(o.over, 'a town across the sea is reached by ship, and needs no road');
check(o.years.few && o.years.whole && o.years.same, 'over the years there are never too many, and the world opens again as it was');
console.log('Conquest and empires');
check(o.begins && o.took && o.done, 'a ruler can take town after town until there is nobody left to conquer');
check(o.empire, 'who rules many towns rules an empire');
check(o.lost, 'a conqueror who loses gives it up');
check(o.rise.free > 15 && o.rise.not > 15 && !o.rise.bad, `a town that was taken rises, and is free again ${o.rise.free} times of 80`);
check(o.calm && o.fades, 'a town that was never taken does not, and the memory fades');
check(o.holy, 'nothing of this happens while the birth or the life of Christ is told');
check(o.naz, 'nobody finds, claims or rules Nazareth');
check(o.whatif, 'a rising can be played another way');
check(o.old, 'an older world gets all of this, and knows its own towns');
check(!/undefined|NaN|null|\[object/.test(o.texts), 'its words have no holes in them');
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
