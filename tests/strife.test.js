// The rules in js/strife.js: quarrels that grow into wars, the last battle, and protests. And the land of each kingdom, from js/eras.js.
// Usage: node tests/strife.test.js [seed]. It takes about a minute and can run at the same time as the others.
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
/* a world with a few towns, before the birth. It is then moved to a day long after the life of Christ, so that kingdoms are allowed. */
for(let k=0;k<20;k++){newWorld();S.star.pick='hold';while(S.day<365*75&&!over())advance(5);if(!over()&&S.town&&S.towns.length)break}
out.spared=(()=>{S.star.on=1;const r=calmDay();S.star.on=0;return !r})();const T0=globalThis.T0=JSON.stringify(S);
S.star.born=S.day-400*365;S.star.pick='hold';S.star.called=0;S.star.kings=S.star.born+12;S.life.at=LIFE.length;S.life.days=LIFE.map((_,i)=>S.star.born+i);S.life.news=S.star.born+13000;for(const l of LATER)if(!has(l[0])&&l[3]<=400)S.know.push(l[0]);if(!has('crown'))S.know.push('crown');if(!has('print'))S.know.push('print');if(!S.leader)elect(alive());
const setup=()=>{S.realms=[];S.realm=0;const a=newRealm(0);S.towns.forEach(t=>newRealm(t.id));return a};setup();const T=JSON.stringify(S);
const fresh=()=>{S=repair(JSON.parse(T));sum={};S.fx={};S.war=null;S.plague=null},whole=()=>worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;out.towns=S.towns.length;
/* quarrels: one step at a time, never two at once */
let war=0,calm=0,jump=0;const steps=new Set();for(let i=0;i<300;i++){fresh();if(genna()||feast())S.day+=9;fallOut(S.realms[0],S.realms[1]);let last=1;for(let j=0;j<900&&S.strife.feud;j++){S.day++;feudDay();const f=S.strife.feud;if(f){steps.add(f.step);if(f.step-last>1||f.step<last)jump++;last=f.step}}if(S.war){war++;if(last!==4)jump++}else calm++}
out.war=war/300;out.jump=jump;out.steps=steps.size;
fresh();fallOut(S.realms[0],S.realms[1]);S.strife.feud.step=4;out.mood=moodOf(null).why.length>0;S.will.hold.war=S.day+99;S.strife.feud.next=0;feudDay();out.held=!S.war&&!S.strife.feud;
fresh();fallOut(S.realms[0],S.realms[1]);S.fx.quiet=9;S.strife.feud.next=0;feudDay();out.quiet=!S.strife.feud;
fresh();{const l=byId(S.leader);fallOut(S.realms[0],S.realms[1]);out.dream=dreamsFor(l).includes('peace');S.will.dreams=[{id:l.id,k:'peace',d:S.day,yes:null,until:0}];decide(S.will.dreams[0],l,true);out.dream=out.dream&&!S.strife.feud}
fresh();{const[a,b]=S.realms;declareWar(a,b,QUARREL[0]);battle(a,b,S.war);const c=S.strife.clash;out.clash=!!c&&c.at===0&&c.d===S.day&&c.a!==c.b&&whole()}
/* the owner can push it to war, and nothing breaks */
fresh();{let n=0;while(!S.war&&n<9){usePower('quarrel');n++}out.stir=n===5&&!!S.war&&!!cannot('quarrel',null)}
/* protests */
const ends={},most=[0];for(const k in CAUSE)for(let i=0;i<25;i++){fresh();while(!calmDay())S.day++;if(k==='war')declareWar(S.realms[0],S.realms[1],QUARREL[0]);if(k==='free'){S.realm=S.realms[1].id;S.realms=S.realms.slice(1)}const l=S.leader;if(!rise(0,k)){out.norise=1;continue}const c=crowdAt(0);let n=0;while(S.strife.crowds.length&&n++<120){S.day++;protestDay(S.strife.crowds[0])}most[0]=Math.max(most[0],n);const e=c.step+'';ends[e]=(ends[e]||0)+1;if(S.strife.crowds.length||!whole())out.stuck=1;tidyRealms();if(!byId(S.leader)||!realmOf(S.realm)||!Object.values(S.money?S.money.price:{x:1}).every(v=>v>0))out.broken=k}
out.ends=ends;out.most=most[0];
fresh();{S.leader&&rise(0,'leader');const was=S.leader;giveIn(crowdAt(0));out.out=S.leader&&S.leader!==was}
fresh();{declareWar(S.realms[0],S.realms[1],QUARREL[0]);rise(0,'war');giveIn(crowdAt(0));out.peace=!S.war&&!S.strife.crowds.length}
fresh();{out.power=!!usePower('unrest',S.towns[0].id)&&crowdAt(S.towns[0].id)&&!crowdAt(0)&&!!cannot('unrest',S.towns[0])}
fresh();{rise(0,'bread');S.star.on=1;protestDay(crowdAt(0));out.holy=!S.strife.crowds.length;S.star.on=0;while(!calmDay())S.day++;let n=0;const was=spared;for(let i=0;i<4000;i++){S.star.called=1;unrest()}out.holy=out.holy&&!S.strife.crowds.length;S.star.called=0}
/* sixty years of it, with everything else going on */
fresh();{let p=0,f=0,m=0,two=0;const d=S.day;for(let i=0;i<365*60&&!over();i++){const a=S.strife.count,b=S.strife.quarrels;advance(1);if(S.star.on)break;p+=S.strife.count-a;f+=S.strife.quarrels-b;if(S.strife.crowds.length>3||new Set(S.strife.crowds.map(c=>c.p)).size<S.strife.crowds.length||S.war&&S.strife.feud)two++}out.years=(S.day-d)/365;out.p=p;out.f=f;out.wars=S.wars;out.two=two;out.whole=whole();const t=JSON.stringify(S);out.same=JSON.stringify(repair(JSON.parse(t)))===t}
/* what-ifs */
{const copies=new Map();keepPast=(i,n,t)=>copies.set(i,t);fresh();S.will.turns=[];S.money=S.money;let k=0;do{S.day=Math.floor(S.day/30)*30+37}while(!calmDay());S.hr=S.day*24+7;S.clock=S.hr/24;while(!crowdAt(0)&&k++<4e4){S.strife.crowds=[];unrest()}const q=S.will.turns.find(q=>q.k==='protest');const real=JSON.stringify(S);out.whatif=!!q&&q.o.every(o=>{const W=whatIf(copies.get(q.slot),q,o[0]);W.step(1500);return W.marks.length>1})&&JSON.stringify(S)===real;keepPast=null}
{const s=JSON.parse(T0);delete s.strife;S=repair(s);out.old=S.strife.feud===null&&S.strife.crowds.length===0&&JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S)}
note=n0;out.texts=texts.join('\\n');out}`);
console.log(`  ${Math.round(o.war * 100)} of 100 quarrels end in war. In ${o.years.toFixed(0)} years with ${o.towns} other towns: ${o.p} protests, ${o.f} quarrels, ${o.wars} wars. Protests end at step ${JSON.stringify(o.ends)}.`);
check(o.war > .25 && o.war < .5 && !o.jump && o.steps === 4, 'a quarrel grows one step at a time, and most are talked out');
check(o.held && o.quiet && o.dream && o.mood, 'a what-if, a quiet season and a dream of peace can end it');
check(o.clash, 'the last battle is remembered');
check(o.stir, 'from above it can be pushed step by step to war');
check(!o.stuck && !o.broken && !o.norise && o.most < 60 && Object.keys(o.ends).length === 4, 'every kind of protest begins and ends, and nobody is lost');
check(o.out && o.peace && o.power, 'a protest can bring down a leader or end a war, and the owner can start one in any town');
check(o.holy && o.spared, 'nothing of this happens while the birth or the life of Christ is told');
check(o.p > 2 && o.p < 60 && !o.two && o.whole && o.same, 'over the years it neither stops nor takes over, and the world opens again as it was');
check(o.whatif, 'a protest can be played another way');
check(o.old, 'an older world gets all of this');
check(!/undefined|NaN|null|\[object/.test(o.texts) && !/Jesus|Christ|Nazareth/.test(o.texts.split('\n').filter(t => /protest|gather in|march|strike|quarrel|riot/.test(t)).join('\n')), 'its words have no holes in them, and say nothing about Jesus');

console.log('The land on the globe');
const g = run(`{const g={};S=repair(JSON.parse(T0));sum={};S.realms=[];S.realm=0;for(const t of S.towns)t.realm=0;const was=JSON.stringify(S),before=landsNow();g.same=JSON.stringify(S)===was;g.alone=new Set(before.map(l=>l.of)).size===1+S.towns.length&&before.every(l=>l.hue===NOREALM);
const t=S.towns[0],r0=reachOf(t);S.day+=365*80;const r1=reachOf(t);t.more+=5000;const r2=reachOf(t);S.day+=365*3000;g.grows=r0>0&&r1>r0&&r2>r1&&reachOf(t)<=REACH;t.d=S.day;t.more=0;g.begins=reachOf(t)<r0&&reachOf(t)>0;const road=t.road;t.road=0;const far=reachOf(t);t.road=1;g.road=reachOf(t)>far;t.road=road;
const a=newRealm(0),b=newRealm(t.id);const l=landsNow(),v=l.find(x=>x.id===0),w=l.find(x=>x.id===t.id);g.own=v.of!==w.of&&v.hue!==w.hue;give(t.id,a.id);const m=landsNow();g.taken=m.find(x=>x.id===t.id).of===v.of&&m.find(x=>x.id===t.id).hue===v.hue;
S.realms=[];for(let i=0;i<12;i++)S.realms.push({id:i*12+5,name:'K'+i,seat:0,d:0});g.hues=new Set(Object.values(realmHues())).size===12;g.naz=!!NAZ&&!landsNow().some(x=>x.id===NAZ);g}`);
check(g.same && g.alone, 'before the first crown every town has land of its own, and nothing is stored for it');
check(g.grows && g.begins && g.road, 'land widens with years, people and roads, and a new town begins small');
check(g.own && g.taken && g.hues, 'each kingdom has its colour, and a town that changes hands takes the new one');
check(g.naz, 'nobody has land in the name of Nazareth');
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
