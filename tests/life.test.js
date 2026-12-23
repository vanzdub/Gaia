// Runs the life rules with no graphics. Usage: node tests/life.test.js [seed]
// The same seed always gives the same worlds, so a failure can be repeated.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 1;
// run here rather than in a separate context: the same rules, about five times faster
Object.assign(globalThis, { setSpeed() {}, SEED });
const run = code => vm.runInThisContext(code);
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

console.log('Beliefs, writing, towns and roads');
// The same world lives on. The things that should happen are checked, and every person is counted each month.
const w = run(`{const all=()=>[...S.people.filter(p=>p.alive),...S.towns.flatMap(t=>t.folk)],start={came:0,born:0,on:0};let lost=0,twice=0,badPairs=0,kinPairs=0,kinBirths=0,nan=0,big=0,moved=0,late=0,seen=new Set(all().map(p=>p.id));
const fam=new Map(all().map(p=>[p.id,p])),steps=[];let fixed=null,rewritten=0;
for(let m=0;m<12*50&&alive().length;m++){const was=S.month,mv=was.moved+was.left;advance(30);moved+=Math.max(0,S.month.moved+S.month.left-(S.month===was?mv:0));
  if(S.towns.length&&!start.on){start.on=S.day;start.came=S.census.came;start.born=S.census.born}
  const a=all(),c=S.census;if(a.length!==c.base+c.born+c.came-c.died)lost++;if(new Set(a.map(p=>p.id)).size!==a.length)twice++;
  const by=new Map(a.map(p=>[p.id,p]));for(const p of a){fam.set(p.id,p);if(p.mate){const q=by.get(p.mate);if(!q||q.mate!==p.id)badPairs++;else if(kin(p,q))kinPairs++}
    if(!seen.has(p.id)){seen.add(p.id);const x=fam.get(p.par[0]),y=fam.get(p.par[1]);if(x&&y&&kin(x,y))kinBirths++}if(!Number.isFinite(p.age+p.bel))nan++}
  big=Math.max(big,...S.towns.map(t=>t.folk.length));
  if(has('writing')){const now=new Map(S.tales.map(x=>[x.id,x.t]));if(fixed)for(const[i,t]of now)if(fixed.has(i)&&fixed.get(i)!==t)rewritten++;fixed=now}}
const f=S.census;({year:Math.round(S.day/365),valley:alive().length,towns:S.towns.map(t=>t.name+' '+t.folk.length),n:S.towns.length,roads:S.towns.filter(t=>t.road).length,road:S.built.road,lost,twice,badPairs,kinPairs,kinBirths,nan,big,cap:TOWNCAP,moved,rewritten,born:f.born-start.born,came:f.came-start.came,writing:has('writing'),chron:S.chron.length,creed:S.creed,shrine:S.built.shrine,promise:S.promise,words:PROMISE,told:S.log.concat(S.chron).map(l=>l.t).join(' ')+S.tales.map(x=>x.t).join(' '),beliefs:[...new Set(alive().filter(p=>p.age>13*365).map(belief))].filter(Boolean).sort().join(),names:all().length-new Set(all().map(p=>p.name)).size,size:JSON.stringify(S).length,text:JSON.stringify(S),keys:Object.keys(S)})}`);
console.log('  Year ' + w.year + ': ' + w.valley + ' people in the valley, other towns: ' + (w.towns.join(', ') || 'none') + '. Since the second town began, ' + w.born + ' born and ' + w.came + ' strangers. ' + w.moved + ' people moved house. Save is ' + Math.round(w.size / 1024) + ' KB.');
check(w.n >= 2, 'families leave a full valley and begin new towns');
check(w.roads >= 1 && w.roads === w.road, 'roads are built to them');
check(w.lost === 0 && w.twice === 0, 'nobody is lost or counted twice when families move');
check(w.badPairs === 0, 'partners always live in the same world and point at each other');
check(w.kinPairs === 0 && w.kinBirths === 0, 'no close relatives marry or have children, even between towns');
check(w.came * 9 <= w.born, 'strangers are at most 1 in 10 of the people added after the second town');
check(w.big <= w.cap * 1.35, 'the other towns do not overfill');
check(w.nan === 0 && w.names === 0, 'no broken numbers, and no two people share a name');
check(w.creed && w.shrine && w.beliefs === 'Believes,Does not care,Doubts', 'people pray, and some believe, some doubt and some do not care');
check(w.writing && w.chron > 5, 'writing keeps a chronicle');
check(w.rewritten === 0, 'written stories never change');
check(w.promise && w.told.includes(w.words), 'the promise comes, in the words the owner chose');
const kept = Math.round(require('zlib').gzipSync(w.text).toString('base64').length / 1024);
check(kept < 128, 'the save stays well under the 256 KB the artifact can keep (' + kept + ' KB once squeezed)');

console.log('Stories by word of mouth');
const v = run(`{let changed=0,lost=0,kept=0,moved=0;const people=(n)=>{newWorld();S.know=['fire','tools','words','stories'];learned('stories',S.people[0]);for(let i=0;i<n;i++)S.people.push({...person('f',30*365,'P'+i),tales:S.tales.map(x=>x.id)})};
for(let k=0;k<20;k++){people(3);const first=S.tales[0].t;for(let m=0;m<240;m++){S.day=m*30;beliefs(alive())}if(S.tales[0].t!==first)changed++;
  S.know.push('writing');learned('writing',S.people[0]);const now=JSON.stringify(S.tales.map(x=>x.t));for(const p of S.people)p.tales=[];for(let m=0;m<240;m++){S.day+=30;beliefs(alive())}if(JSON.stringify(S.tales.map(x=>x.t))===now)kept++}
people(0);for(const p of S.people)p.tales=[];S.day=30;beliefs(alive());lost=S.tales.length;
({changed,kept,lost})}`);
check(v.changed > 5, 'a story can change in the telling (' + v.changed + ' of 20 did)');
check(v.lost === 0, 'a story nobody knows is forgotten');
check(v.kept === 20, 'once written, a story stays the same and is not lost');

console.log('The promise and what must wait');
const h = run(`{let came=0,most=0;for(let k=0;k<20;k++){newWorld();S.know=['words','fire','stories','village','prayer'];learned('prayer',S.people[0]);for(let i=0;i<20;i++)S.people.push(person('m',40*365,'P'+i));for(S.day=1;S.day<365*26&&!S.promise;S.day++)promise(alive());if(S.promise){came++;most=Math.max(most,S.promise.d/365)}}
const d=S.promise.d;S.day=d+365*51;promise(alive());({came,most,gen:S.promise.gen,blocks:['Jesus is near','The Messiah has come','born in Bethlehem'].every(t=>NOTYET.test(t)),allows:!NOTYET.test('I hope someone comes. The harvest is good.'),words:PROMISE+JSON.stringify(TELL)+JSON.stringify(CREED)})}`);
check(h.came === 20, 'it comes in every lasting world, at the latest after ' + h.most.toFixed(0) + ' years of prayer');
check(h.gen === 2, 'the generations that wait are counted');
check(h.blocks && h.allows, 'an AI mind cannot bring in the story of Christ early');
check(!run('NOTYET').test(h.words) && !run('NOTYET').test(w.told) && !w.keys.some(k => /christ|jesus|birth|star/i.test(k)), 'nothing from step 3 is in the world yet');

console.log('A step 1 town, saved before this step');
// made from the same world by taking away everything this step added
const g = run(`{newWorld();advance(365*12);const s=JSON.parse(JSON.stringify(S));for(const k of['census','towns','place','creed','tales','chron','promise','hope'])delete s[k];delete s.built.shrine;delete s.built.road;delete s.month.moved;delete s.month.left;
s.know=KNOW.slice(0,20).map(k=>k[0]);for(const p of s.people){delete p.bel;delete p.tales}const ids=s.people.map(p=>p.id).join(),n=s.people.filter(p=>p.alive).length,log=JSON.stringify(s.log),built=JSON.stringify(s.built);
S=repair(JSON.parse(JSON.stringify(s)));const same=S.people.map(p=>p.id).join()===ids&&JSON.stringify(S.log)===log&&Object.entries(JSON.parse(built)).every(([k,v])=>S.built[k]===v),base=S.census.base===n,own=new Set(S.people.map(p=>p.tales)).size===S.people.length,again=JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S);
advance(365*3);const c=S.census;({same,base,own,again,n:alive().length,count:worldPop()===c.base+c.born+c.came-c.died})}`);
check(g.same && g.base, 'everyone, the journal and every building are still there');
check(g.own && g.again, 'missing parts are filled in once, and loading twice changes nothing');
check(g.n > 0 && g.count, 'it lives on, and everyone is counted');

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
