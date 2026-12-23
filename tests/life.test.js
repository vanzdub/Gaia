// Runs the life rules with no graphics. Usage: node tests/life.test.js [seed]
// The same seed always gives the same worlds, so a failure can be repeated.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 1;
const box = { console, setSpeed() {}, SEED };
vm.createContext(box);
const run = code => vm.runInContext(code, box);
run('{let a=SEED;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}'
  + read('terrain.js') + read('life.js') + 'let home=null;const alive=()=>S.people.filter(p=>p.alive);');
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.error('  FAILED: ' + text); } else console.log('  ok: ' + text); };

console.log('Early survival');
const r = run(`{const WORLDS=20,YEARS=20;let survived=0;const ends=[];
for(let k=0;k<WORLDS;k++){newWorld();for(let d=0;d<365*YEARS&&alive().length;d++)advance(1);const n=alive().length;if(n)survived++;ends.push(n)}
({WORLDS,YEARS,survived,ends})}`);
console.log('  ' + r.survived + ' of ' + r.WORLDS + ' worlds still had people after ' + r.YEARS + ' years. People alive:', r.ends.join(', '));
check(r.survived >= r.WORLDS / 2, 'at least half the worlds survive');

console.log('Calendar');
const want = ['1 March, year 1', '31 March, year 1', '1 April, year 1', '1 January, year 2', '31 December, year 4', '1 January, year 5'];
check(run('[0,30,31,306,1401,1402].map(dateText)').join() === want.join(), 'months and leap years are right');

console.log('Village to town');
// one family can die out by bad luck (the first check guards how often), so take the first world that lasts
const town = () => run(`{newWorld();let born=0,came=0,leaders=new Set(),kinBirths=0,seen=new Set(),nan=0,peak=0,villageDay=0,lastDay=0,known=0;
for(let d=0;d<365*55&&alive().length;d++){const m=S.month,b=m.born,c=m.came;advance(1);if(S.month===m){born+=m.born-b;came+=m.came-c}
  if(S.leader)leaders.add(S.leader);if(has('village')&&!villageDay)villageDay=S.day;if(S.know.length>known){known=S.know.length;lastDay=S.day}
  for(const p of S.people)if(!seen.has(p.id)){seen.add(p.id);const a=byId(p.par[0]),z=byId(p.par[1]);if(a&&z&&kin(a,z))kinBirths++}
  if(d%30===0){peak=Math.max(peak,alive().length);if(!Number.isFinite(kcalStored()+S.trust+Object.values(S.goods).reduce((a,b)=>a+b,0)+alive().reduce((a,p)=>a+p.w+p.health,0)))nan++}}
const live=alive();({n:live.length,born,came,leaders:leaders.size,kinBirths,nan,peak,villageYears:villageDay/365,lateYears:(lastDay-villageDay)/365,known,all:KNOW.length,built:{...S.built},jobs:{...tally().jobs},town:S.town/365,unnamed:live.filter(unnamed).length,names:live.slice(0,12).map(p=>p.name).join(', '),sameName:live.length-new Set(live.map(p=>p.name)).size,badPairs:live.filter(p=>p.mate&&(!byId(p.mate)||byId(p.mate).mate!==p.id)).length,size:JSON.stringify(S).length,cap:CROWD})}`);
let t = town(); for (let i = 0; i < 3 && !t.n; i++) { console.log('  This family died out. Trying another world.'); t = town(); }
console.log('  After 55 years: ' + t.n + ' people, ' + t.born + ' born, ' + t.came + ' arrived, ' + t.leaders + ' leaders, ' + t.known + ' of ' + t.all + ' discoveries, ' + (t.town ? 'a town since year ' + t.town.toFixed(0) : 'not yet a town'));
console.log('  Built:', JSON.stringify(t.built), 'Jobs:', JSON.stringify(t.jobs));
check(t.n >= 40, 'the village grows');
check(t.peak <= t.cap * 1.35, 'the valley does not overfill');
check(t.born > t.came * 2, 'most people are born here, not arrivals');
check(t.kinBirths === 0, 'no births between close relatives');
check(t.badPairs === 0, 'partners always point at each other');
check(t.unnamed === 0 && t.sameName === 0, 'everyone has a name of their own, such as ' + t.names);
check(t.leaders > 0, 'the people choose a leader');
check(t.built.well && t.built.granary && t.built.home > 4 && t.built.field > 1, 'homes, fields, a well and a granary get built');
check(Object.keys(t.jobs).length >= 5, 'people take up different jobs');
check(t.lateYears > t.villageYears, 'late discoveries take longer than early ones');
check(t.nan === 0, 'no broken numbers');

console.log('An older saved world');
const o = run(`{const P=(id,sex,years,par,more)=>({id,name:id===1?'The woman':id===2?'The man':'Child '+id,sex,age:years*365,par,w:60,water:90,energy:90,vitc:80,pro:80,health:100,cond:{},alive:true,plan:'gather',thought:'',preg:0,kcal:0,...more});
const save={seed:5,home:{lat:.2,lon:0},day:4000,nid:7,people:[P(1,'f',31,[],{preg:100,dad:2}),P(2,'m',32,[]),P(3,'f',9,[1,2]),P(4,'m',6,[1,2]),P(5,'f',3,[1,2]),P(6,'m',70,[],{alive:false})],store:{Wheat:{g:50000}},know:KNOW.slice(0,14).map(k=>k[0]),log:[{d:1,t:'Old news'}],fx:{},sign:''};
S=repair(JSON.parse(JSON.stringify(save)));const couple=byId(1).mate===2&&byId(2).mate===1,huts=S.built.home,field=S.built.field,ids=S.people.map(p=>p.id).join(),log=S.log.length;
const again=JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S);advance(400);
({couple,huts,field,ids,log,again,n:alive().length,names:alive().map(p=>p.name).join(', '),unnamed:alive().filter(unnamed).length,born:S.people.some(p=>p.id>6&&p.par[0]===1)})}`);
check(o.ids === '1,2,3,4,5,6' && o.log === 1, 'nobody and no journal entry is lost');
check(o.couple, 'the parents are recognised as partners');
check(o.huts === 3 && o.field === 1, 'its huts and field are still standing');
check(o.again, 'loading twice changes nothing');
check(o.unnamed === 0, 'its people are given names: ' + o.names);
check(o.n >= 5 && o.born, 'it lives on, and the expected baby is born');

console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
