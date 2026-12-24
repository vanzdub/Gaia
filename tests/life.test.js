// Runs the life rules with no graphics. Usage: node tests/life.test.js [seed]
// The same seed always gives the same worlds, so a failure can be repeated.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 1;
// run here rather than in a separate context: the same rules, about five times faster
Object.assign(globalThis, { setSpeed() {}, SEED });
const run = code => vm.runInThisContext(code);
run('{let a=SEED;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}'
  + read('earthmap.js') + read('terrain.js') + read('life.js') + read('christ.js') + read('eras.js') + read('firms.js') + read('electric.js') + read('modern.js') + read('lives.js') + read('fortunes.js') + read('recovery.js') + read('will.js') + read('bonds.js') + read('wander.js') + read('strife.js') + read('expand.js') + read('lore.js') + 'let home=null;const alive=()=>S.people.filter(p=>p.alive);');
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.error('  FAILED: ' + text); } else console.log('  ok: ' + text); };

console.log('Early survival');
const r = run(`{const WORLDS=20,YEARS=20;let survived=0;const ends=[];
for(let k=0;k<WORLDS;k++){newWorld();for(let d=0;d<365*YEARS&&alive().length;d++)advance(1);const n=alive().length;if(n)survived++;ends.push(n)}
({WORLDS,YEARS,survived,ends})}`);
console.log('  ' + r.survived + ' of ' + r.WORLDS + ' worlds still had people after ' + r.YEARS + ' years. People alive:', r.ends.join(', '));
check(r.survived >= r.WORLDS / 2, 'at least half the worlds survive');

console.log('When a family is in trouble');
const orphans = run(`{const go=n=>{for(let d=0;d<n&&!over();d++)advance(1)},WORLDS=20;let saved=0,tooClose=0,later=0;
for(let k=0;k<WORLDS;k++){newWorld();const[w,m]=S.people;for(let i=0;i<3;i++){const c=person(i%2?'f':'m',(4+i*2)*365,'Child '+S.nid,[w.id,m.id]);S.people.push(c)}
  const kids=S.people.slice(2);w.alive=m.alive=false;w.mate=m.mate=0;go(100);if(alive().some(adult))saved++;const g=alive().filter(adult);if(g.some(p=>kids.some(c=>kin(p,c))))tooClose++;go(265);if(!over())later++}
newWorld();const p=S.people[0];p.plan='care';p.mind=S.hr=24*100;const now=(S.store.Hazelnuts={g:1e5},sum={},planOf(p));S.hr+=73;sum={};const after=planOf(p);
newWorld();for(const p of S.people)p.alive=false;const was=S.hr,n=advance(50);({WORLDS,saved,later,tooClose,now,after,stands:n===0&&S.hr===was&&S.clock===S.hr/24})}`);
console.log('  ' + orphans.saved + ' of ' + orphans.WORLDS + ' groups of orphans were found, and ' + orphans.later + ' lived on a year later.');
check(orphans.saved >= 14 && orphans.later >= 12, 'children left alone are usually taken in');
check(orphans.tooClose === 0, 'those who take them in are not family');
check(orphans.now === 'care' && orphans.after === 'gather', 'a plan from the AI is dropped after three days');
check(orphans.stands, 'the clock stands still once everyone has died');

console.log('The real Earth');
const earth = run(`{const D=Math.PI/180,at=(la,lo)=>groundAt(la*D,lo*D),homes=[];for(let i=0;i<200;i++)homes.push(findHome());
newWorld();const h={lat:-.3,lon:3};S.home={...h};delete S.earth;S.towns=[[.03,.01],[-.02,.03],[.01,-.035],[-.025,-.02]].map(([a,b],i)=>({id:900+i,name:'T'+i,lat:h.lat+a,lon:h.lon+b,road:i%2,folk:[]}));
const old=JSON.stringify(S),ways=S.towns.map(t=>walk(t)+heading(t)),a=repair(JSON.parse(old)),b=repair(JSON.parse(old)),once=JSON.stringify(a);repair(a);S=a;
const out={land:[[9,39],[48,2],[-15,-55],[40,-100],[-25,133],[23,78]].every(p=>at(...p)!==-1),sea:[[0,-30],[0,-150],[-30,80],[35,18],[60,-35]].every(p=>at(...p)===-1),
 good:homes.every(h=>goodLand(h.lat,h.lon)===1&&byWater(h.lat,h.lon)),spread:new Set(homes.map(h=>Math.round(h.lon*2))).size,
 dry:groundAt(a.home.lat,a.home.lon)!==-1&&a.towns.every(t=>groundAt(t.lat,t.lon)!==-1),same:a.towns.map(t=>walk(t)+heading(t)).join()===ways.join(),steady:JSON.stringify(b)===once&&JSON.stringify(a)===once};out}`);
check(earth.land && earth.sea, 'continents and oceans are where they are on the real Earth');
check(earth.good, 'the first two always wake on green land near water');
check(earth.spread >= 5, 'different worlds begin in different parts of the Earth');
check(earth.dry, 'an older world moves onto dry land, other towns included');
check(earth.same, 'its towns keep their distance and direction');
check(earth.steady, 'it moves once, and always to the same place');

console.log('Calendar');
const want = ['1 March, year 1', '31 March, year 1', '1 April, year 1', '1 January, year 2', '31 December, year 4', '1 January, year 5'];
check(run('[0,30,31,306,1401,1402].map(dateText)').join() === want.join(), 'months and leap years are right');

console.log('Everyday life');
{const dir=path.join(__dirname,'..','js'),seen={},twice=[];
for(const f of fs.readdirSync(dir))if(!/^earth/.test(f))for(const m of fs.readFileSync(path.join(dir,f),'utf8').matchAll(/^(?:async function|function|const|let|class) ([A-Za-z0-9_$]+)/gm)){if(seen[m[1]])twice.push(m[1]+' in '+seen[m[1]]+' and '+f);seen[m[1]]=f}
check(!twice.length,'no two files use the same name for different things'+(twice.length?': '+twice.join(', '):''));
const start=run(`{const lean=[],hut=[];for(let i=0;i<30;i++){newWorld();let a=0;while(!S.built.home&&S.day<900&&!over()){advance(1);if(S.built.lean&&!a)a=S.day}lean.push(a||999);hut.push(S.built.home?S.day:999)}const mid=l=>l.sort((a,b)=>a-b)[15];({lean:mid(lean),hut:mid(hut),gone:S.built.home?!S.built.lean:true})}`);
console.log('  A shelter of branches stands after '+start.lean+' days and the first hut after '+start.hut+', in the middle one of 30 worlds.');
check(start.lean<=2&&start.hut<=120&&start.gone,'they build on the first day, and have a hut within months');
const days=read('days.js'),line=n=>days.split('\n').find(l=>l.startsWith('const '+n+'=')),miss=run('KNOW.map(k=>k[0])').filter(k=>!['TRY','GIVES'].every(n=>new RegExp('[{,]'+k+':').test(line(n))));
check(!miss.length,'every early discovery can be tried out, shown and explained'+(miss.length?': '+miss.join(', '):''));
const f=run(`{newWorld();lastFind=null;let ok=1,n=0;for(let d=0;d<365*4&&!over();d++){const k=S.know.length;advance(1);if(S.know.length>k){n++;if(!lastFind||!has(lastFind.k)||!byId(lastFind.id)||!S.log.some(l=>l.fresh===lastFind.k))ok=0;lastFind=null}}({ok,n})}`);
check(f.ok&&f.n>0,'each discovery is handed to the camp to act out, with the person who made it')}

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
/* the birth must wait for its own part of the test */S.star.pick='hold';const fam=new Map(all().map(p=>[p.id,p])),steps=[];let fixed=null,rewritten=0;
for(let m=0;m<12*50&&alive().length;m++){const was=S.month,mv=was.moved+was.left;advance(30);moved+=Math.max(0,S.month.moved+S.month.left-(S.month===was?mv:0));
  if(S.towns.length&&!start.on){start.on=S.day;start.came=S.census.came;start.born=S.census.born}
  const a=all(),c=S.census;if(a.length!==c.base+c.born+c.came-c.died-c.out)lost++;if(new Set(a.map(p=>p.id)).size!==a.length)twice++;
  const by=new Map(a.map(p=>[p.id,p]));for(const p of a){fam.set(p.id,p);if(p.mate){const q=by.get(p.mate);if(!q||q.mate!==p.id)badPairs++;else if(kin(p,q))kinPairs++}
    if(!seen.has(p.id)){seen.add(p.id);const x=fam.get(p.par[0]),y=fam.get(p.par[1]);if(x&&y&&kin(x,y))kinBirths++}if(!Number.isFinite(p.age+p.bel))nan++}
  big=Math.max(big,...S.towns.map(t=>t.folk.length));
  if(has('writing')){const now=new Map(S.tales.map(x=>[x.id,x.t]));if(fixed)for(const[i,t]of now)if(fixed.has(i)&&fixed.get(i)!==t)rewritten++;fixed=now}}
const f=S.census;({year:Math.round(S.day/365),valley:alive().length,towns:S.towns.map(t=>t.name+' '+t.folk.length),n:S.towns.length,roads:S.towns.filter(t=>t.road).length,road:S.built.road,lost,twice,badPairs,kinPairs,kinBirths,nan,big,cap:TOWNCAP,moved,rewritten,born:f.born-start.born,came:f.came-start.came,writing:has('writing'),chron:S.chron.length,creed:S.creed,shrine:S.built.shrine,promise:S.promise,words:PROMISE,told:S.log.concat(S.chron).map(l=>l.t).join(' ')+S.tales.map(x=>x.t).join(' '),beliefs:[...new Set(all().filter(p=>p.age>13*365).map(belief))].filter(Boolean).sort().join(),names:all().length-new Set(all().map(p=>p.name)).size,size:JSON.stringify(S).length,text:JSON.stringify(S),keys:Object.keys(S)})}`);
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

console.log('The birth of Christ');
// The same old world goes on. The AI's part is loaded too, with a stand-in that keeps what it is sent.
Object.assign(globalThis, { document: { hidden: false }, App: {}, Land: { follow: null }, render() {}, speeds: [], setSpeed(v) { speeds.push(v); } });
run(read('minds.js'));
console.log('What the minds use');
const use = run(`{ask=()=>{};useAI=true;const o={pause:perHour(0),real:perHour(1),hour:perHour(60),fast:[288,1440,86400,31536000].map(perHour),
 text:[1,60,288,86400].map(paceText),before:costText()};useAI=false;o.off=[1,60,86400].map(paceText);o.offText=costText();useAI=true;o.none=usedText();ask=null;o}`);
check(use.pause === 0 && Math.abs(use.real - 1 / 24) < 1e-9 && use.hour === 2.5 && use.fast[0] === 12 && use.fast.slice(1).every(n => n === 0), 'at most one thought a day about ordinary days, and none when days fly by');
check(use.text.join() === 'at most 1 thought every 24 hours,at most 1 thought every 24 minutes,at most 1 thought every 5 minutes,only for big news, at most 12 an hour' && use.before.includes(use.text[0]) && use.before.includes('12 an hour'), 'what each speed uses is told beforehand');
check(use.off.every(t => t === 'no thoughts') && use.offText.includes('off') && use.none === '0 thoughts used this visit.', 'with minds turned off nothing is used');
const c = run(`{S=repair(JSON.parse(${JSON.stringify(w.text)}));const evening=()=>dateText(S.day)+' '+S.hr%24,out={};
S.star.pick='hold';let y=0;while(!ready()&&y++<40)advance(365);out.ready=ready();out.waited=Math.round(S.day/365);
/* each sign is needed */const all=out.before=JSON.stringify(S),need=f=>{S=JSON.parse(all);f();const r=ready()||callBirth();S=JSON.parse(all);sum={};return!r};
out.needs=[()=>{S.town=0},()=>{S.towns.length=1},()=>{for(const t of S.towns)t.road=0},()=>{S.know=S.know.filter(k=>k!=='writing')},()=>{S.leader=0},()=>{S.promise.d=S.day-74*365},()=>{S.promise=null}].map(need);
/* left alone, but not ready */out.early=[()=>{S.know=S.know.filter(k=>k!=='writing')},()=>{S.promise.d=S.day-60*365}].some(f=>{S=JSON.parse(all);sum={};f();S.star.pick='let';advance(370);return S.star.on||S.star.born});S=JSON.parse(all);sum={};
/* held back */advance(800);out.held=!S.star.on&&!S.star.born;
/* called */const text=JSON.stringify(S);speed=86400;out.called=callBirth();out.callAt=evening();out.slowed=speeds[speeds.length-1]===1;
/* on its own, during one long absence */S=JSON.parse(text);sum={};S.star.pick='let';const left=S.day;let guard=0;while(!ready()&&guard++<400)advance(1);advance(800);out.at=evening();out.within=S.day-left<=800;const hr=S.hr,clk=S.clock;out.still=advance(500)===0&&S.hr===hr&&S.clock===clk&&S.star.born===0;out.logged=S.log.some(l=>l.holy);
/* the scenes, in order */out.skip=[1,2,5].some(i=>tellScene(i));out.told=[0,1].every(tellScene);out.eve=S.star.born;out.told=out.told&&tellScene(2);out.born=evening();out.wait=advance(9)===0;out.told=out.told&&tellScene(3)&&tellScene(4);out.morning=evening();out.again=[0,1,2,3,4,5].some(i=>tellScene(i))||callBirth();
out.dates=[S.star.born-1,S.star.born-7,S.star.born-400,S.star.born+362].map(dateText);const born=S.star.born;out.shepherds=S.star.first.length===3&&S.star.first.every(i=>byId(i).word>0);
/* two years on, the kings */advance(367);out.genna=S.log.concat(S.chron).some(l=>l.t.includes('Genna'));advance(500);out.kingsAt=evening();out.kingsOn=S.star.on;out.kings=tellScene(5);out.after=JSON.stringify(S);advance(30);out.free=!S.star.on;
/* his life is held back for this part, and has its own test below */S.life.hold=1;
const folk=()=>[...S.people.filter(p=>p.alive),...S.towns.flatMap(t=>t.folk)];advance(365*3);const f=folk();out.word={yes:f.filter(p=>p.word>0).length,no:f.filter(p=>p.word<0).length,none:f.filter(p=>!p.word).length};out.once=S.star.born===born&&!S.star.on;out.heldLife=S.life.at===0&&S.life.late===3;S.life.hold=0;out.next=dateText(sceneDay(0));advance(366);out.stop=S.star.on===3&&dateText(S.day)===out.next&&!S.life.at;S.star.on=0;S.life.hold=1;out.lines=f.every(p=>!p.word||HEARD.yes.concat(HEARD.no).includes(saidOf(p)));
out.chron=BIRTH.map(b=>S.chron.filter(x=>x.t===b.t).length);out.words=BIRTH.map(b=>b.t);out.apart=!f.concat(S.people).some(p=>NOTYET.test(p.name))&&!NAMES.f.concat(NAMES.m).some(n=>NOTYET.test(n));
out.count=worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;out.reload=JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S);
/* what the AI is sent, just after the kings, and what is kept of its answer */for(const b of BIRTH)holy(b.t);ask=async p=>{globalThis.sent=p;return{people:keyPeople(1).map(p=>({id:p.id,plan:'rest',thought:'Jesus smiled at me.'})),journal:'The promised one spoke to them.'}};out.text=JSON.stringify(S);out}`);
check(!c.early, 'it does not happen before the world is ready');
check(c.ready && c.needs.every(Boolean), 'all five signs are needed, even to call it (all there in year ' + c.waited + ')');
check(c.held, 'held back, it does not come');
check(c.called && c.callAt.startsWith('6 January') && c.callAt.endsWith(' 20'), 'called, the star rises on the evening of 6 January');
check(c.slowed, 'fast forward stops when the star appears');
check(c.at.startsWith('6 January') && c.at.endsWith(' 20') && c.within && c.still && !c.logged, 'left alone it comes by itself, and the world waits there until the owner watches');
check(c.told && !c.skip && !c.again && c.wait, 'the scenes are told once and in order, and time holds between them');
check(!c.eve && c.born === '7 January, year 1 0' && c.morning === '7 January, year 1 7', 'the birth is at midnight on 7 January, year 1');
check(c.dates.join() === ['6 January, just before the birth', '31 December, 1 year before the birth', c.dates[2], c.dates[3]].join() && / January, year 2$/.test(c.dates[3]) && /, 2 years before the birth$/.test(c.dates[2]), 'years are counted from the birth: ' + c.dates.join('; '));
check(c.shepherds && c.genna, 'the shepherds believe, and Genna is kept a year later');
check(c.kingsOn === 2 && c.kingsAt === '6 January, year 3 20' && c.kings && c.free && c.once, 'the kings come two years later, and nothing comes twice');
check(c.word.yes > 20 && c.word.no > 20 && c.word.none > 0 && c.lines, 'some believe (' + c.word.yes + '), some doubt (' + c.word.no + ') and some never heard (' + c.word.none + ')');
check(c.chron.every(n => n === 1), 'the chronicle keeps each scene once');
const plan = fs.readFileSync(path.join(__dirname, '..', 'docs', 'PLAN.md'), 'utf8');
check(c.words.every(t => plan.includes(': ' + t + '\n')), 'the words are exactly the ones the owner approved');
check(c.apart && c.count, 'Jesus, Mary and Joseph are not among the simulated people');
check(c.reload, 'the world opens again just as it was');

console.log('The life of Christ, the cross and the resurrection');
check(c.heldLife && c.next === '1 June, year 6' && c.stop, 'held back for three years, all that follows comes three years later');
const l = run(`{const K=${JSON.stringify(c.after)};S=repair(JSON.parse(K));sum={};const out={stops:[],days:[],wrong:0,early:0};setSpeed=v=>{speed=v};speed=86400;let g=0;
const heard=()=>[...S.people,...S.towns.flatMap(t=>t.folk)].some(p=>p.rise)||S.log.some(x=>!sacred(x.t)&&/risen|Timkat|Fasika|baptised/.test(x.t));
/* one long absence after another: each ends at the next stop */while(S.life.at<LIFE.length&&g++<20){if(advance(366*30)<1||S.star.on!==3||speed!==1){out.wrong++;break}if(heard())out.early++;const h=S.hr;out.stops.push(S.life.at);if(advance(400)!==0||S.hr!==h||tellLife(S.life.at+1)||tellLife(S.life.at-1))out.wrong++;speed=86400;
  while(S.star.on){const i=S.life.at;if(!tellLife(i)||tellLife(i))out.wrong++;out.days.push(dateText(S.day)+' '+S.hr%24)}}
out.want=LIFE.map(x=>x.d+' '+MONTH[x.m]+', year '+x.y+' '+x.h);out.quiet=!heard();
/* the news, the church and the feasts */const kept={};let y=0;while(y++<14&&!(S.built.church&&Object.keys(kept).length===5))for(let d=0;d<366;d++){advance(1);const f=feast();if(f&&!kept[f])kept[f]=dateText(S.day);if(!S.life.news&&heard())out.early++}
out.church=S.built.church;out.kept=kept;out.free=!S.star.on;out.news=S.life.news-S.life.days[14];
const f=[...S.people.filter(p=>p.alive),...S.towns.flatMap(t=>t.folk)];out.say={yes:f.filter(p=>p.rise>0).length,no:f.filter(p=>p.rise<0).length,none:f.filter(p=>!p.rise).length};out.lines=f.every(p=>!p.rise||(p.rise>0?RISEN.yes:RISEN.no).includes(saidOf(p)));out.bap=S.people.some(p=>p.bap);
out.towns=S.towns.filter(t=>t.heard).length;out.chron=LIFE.map(b=>S.chron.filter(x=>x.t===b.t).length);out.timeline=LIFE.every((b,i)=>S.when['life'+i]===S.life.days[i]);
out.fasika=[2024,2025,2026].map(y=>{const b=S.star.born;S.star.born=dayOn(1,0,7);const a=dateOf(fasika(y));S.star.born=b;return a.d+' '+MONTH[a.m]});
out.apart=!f.concat(S.people).some(p=>NOTYET.test(p.name));out.count=worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;
const text=out.text=JSON.stringify(S);out.reload=JSON.stringify(repair(JSON.parse(text)))===text;out.life=LIFE.map(x=>({...x,month:MONTH[x.m]}));out.words=[...Object.values(FEASTS),CHURCH,...RISEN.yes,...RISEN.no];
/* worlds saved before any of this was built */const past=years=>{const o=JSON.parse(K);delete o.life;for(const p of[...o.people,...o.towns.flatMap(t=>t.folk)]){delete p.rise;delete p.bap}delete o.built.church;let b=o.star.born-Math.round(years*365.2425)-3;S=o;while(!(dateOf(b).m===0&&dateOf(b).d===7))b++;o.star.kings-=o.star.born-b;o.star.born=b;S=repair(o);sum={};return[S.life.at,LIFE.filter(b=>S.chron.filter(x=>x.t===b.t).length===1).length,S.chron.every((x,i,a)=>!i||a[i-1].d<=x.d),believers().length>0,S.star.on]};
out.old=[0,20,60].map(past);advance(400);out.calm=!S.star.on&&S.life.at===LIFE.length;out}`);
check(!l.wrong && l.stops.join() === '0,1,2,6,7,13,14', 'the world stops seven times and waits, also after a long absence, and each scene is told once and in order');
check(l.days.join() === l.want.join(), 'every scene falls on its day and hour');
check(!l.early && l.quiet && l.news >= 45, 'nobody speaks of it before it happens, and the news takes ' + l.news + ' days to come by road');
check(l.say.yes > 20 && l.say.no > 5 && l.lines && l.towns > 0, 'some believe that he is risen (' + l.say.yes + '), some doubt (' + l.say.no + ') and some have not heard (' + l.say.none + ')');
check(l.bap && l.church && l.free, 'believers are baptised and build a church');
check(Object.keys(l.kept).length === 5 && l.kept.timkat.startsWith('19 January') && l.kept.buhe.startsWith('19 August'), 'the five feasts are kept: ' + Object.entries(l.kept).map(([k, d]) => k + ' ' + d).join('; '));
check(l.fasika.join() === '5 May,20 April,12 April', 'Fasika falls where the Ethiopian Church keeps it: ' + l.fasika.join(', ') + ' in 2024 to 2026');
check(l.life.every((x, i) => plan.includes((i + 1) + '. ' + x.name + ', ' + x.d + ' ' + x.month + ', year ' + x.y + ': ' + x.t + '\n') && (!x.q || plan.includes(x.q.replace(/\n/g, ' ')) && plan.includes(x.by.split(',')[0]))), 'the words, the days and the quotes are exactly the ones the owner approved');
check(l.words.every(t => plan.includes(t)), 'the lines of the people and the feasts are the ones in the plan');
check(l.chron.every(n => n === 1) && l.timeline, 'the chronicle keeps each scene once, and the timeline knows its day');
check(l.apart && l.count, 'Jesus, Mary, the disciples, Herod, Judas and Pilate are not among the simulated people');
check(l.reload, 'the world opens again just as it was');
check(l.old[0].slice(0, 2).join() === '0,0' && l.old[1].slice(0, 2).join() === '2,2' && l.old[2].slice(0, 2).join() === '15,15' && l.old.every(o => (o[2] || !o[0]) && !o[4]) && l.old[2][3] && l.calm, 'a world saved past these days has them in its chronicle, and is not stopped for them');

console.log('Iron, money and kingdoms');
// The world of the test above goes on. To keep this short it is watched for one year in every 45: the birth is moved back in between, and only the inventing goes on.
setSpeed = () => {};
const e = run(`{S=repair(JSON.parse(${JSON.stringify(l.text)}));sum={};const everyone=()=>[...S.people.filter(p=>p.alive),...S.towns.flatMap(t=>t.folk)],out={found:LATER.map(l=>l[0]).filter(has),early:0,order:0,coins:0,debt:0,shops:0,ghosts:0,close:0,lost:0,realms:0,wars:0,fell:0,slots:0,texts:[],opened:new Set(),gone:0,least:1e9,holes:0};
out.before=LATER.filter(l=>has(l[0])).filter(l=>yearsOn()<l[3]).length;const newborn=S.star.born;S.star.born=0;out.never=(()=>{const n=S.know.length;for(let i=0;i<4e3;i++)invent(alive());return S.know.length===n})();S.star.born=newborn;
const told=()=>BIRTH.map(b=>S.chron.filter(x=>x.t===b.t).length).join(),scenes=told();out.scenes=scenes;let seen=new Set(S.know),had=[],hadFirms=[],forced=0;const firms=new Set(),pages=new Set(),aired=new Set(),shared=new Set(),named=new Set();out.homesBad=out.feedBad=0;Object.assign(out,{firmsBad:0,folded:0,bankBad:0,cityBad:0});const logs=new Set();
for(let leap=0;leap<45;leap++){S.star.born-=Math.round(44*365.25);{const a=alive();for(let i=0;i<44*365;i++){invent(a);if(i%30===12)cities();if(i%30===21&&S.bank)business(alive());if(i%30===16&&has('power'))electric()}}if(leap===18&&!S.wars&&S.realms.length>1){const[a,b]=S.realms;S.war={a:a.id,b:b.id,d:S.day,end:S.day+400,won:0,lost:0,why:QUARREL[0]};S.wars++;forced=1}
  for(let d=0;d<365;d+=5){advance(5);for(const k of S.know)if(!seen.has(k)){seen.add(k);const l=LATER.find(x=>x[0]===k);if(l){out.found.push(k);if(yearsOn()<l[3])out.early++;if(!l[2].every(has))out.order++}}
    for(const p of S.people)named.add(p.name);/* whoever shared a note may have died or moved away since */for(const l of S.log)logs.add(l.t);if(S.radio){for(const l of S.radio.lines)aired.add(l)}if(S.feed)for(const q of S.feed.posts){shared.add(q.t);if(!named.has(q.n))out.feedBad++}if(Object.values(S.homes).some(v=>!(v>=0&&v<=1)))out.homesBad++;if(S.war)out.fell=Math.max(out.fell,S.war.lost)}
  for(const f of S.firms){firms.add(f.id);if(S.people.every(p=>p.id!==f.owner||!p.alive)||!(f.coins>=-1e-6)||!(f.debt>=0)||!(f.size>=0))out.firmsBad++}for(const id of hadFirms)if(!S.firms.some(f=>f.id===id))out.folded++;hadFirms=S.firms.map(f=>f.id);
  if(S.bank&&(!(S.bank.coins>=-1e-6)||Math.abs(S.bank.lent-S.firms.reduce((n,f)=>n+f.debt,0))>1))out.bankBad++;if(S.paper)for(const l of S.paper.lines)pages.add(l);if(!(S.more>=0)||S.towns.some(t=>!(t.more>=0)))out.cityBad++;
  const f=everyone();out.least=Math.min(out.least,alive().length);if(worldPop()!==S.census.base+S.census.born+S.census.came-S.census.died-S.census.out)out.lost++;
  if(S.money){out.coins=Math.max(out.coins,Math.abs(held()-S.money.made));if(S.people.some(p=>!(p.coins>=0))||S.shops.some(x=>!(x.coins>=-1e-6))||!(S.money.chest>=-1e-6)||Object.values(S.money.price).some(x=>!(x>0)))out.debt++;
    for(const x of S.shops)out.opened.add(x.id);for(const id of had)if(!S.shops.some(x=>x.id===id))out.gone++;had=S.shops.map(x=>x.id);
    if(S.shops.some(x=>!byId(x.owner)||!byId(x.owner).alive))out.ghosts++;if(new Set(S.shops.map(x=>x.slot)).size!==S.shops.length||S.shops.some(x=>!(x.slot>=0&&x.slot<9)))out.slots++}
  if(S.realms.length&&(!realmOf(S.realm)||S.towns.some(t=>!realmOf(t.realm))||S.realms.some(r=>!lands(r).length||!rulerOf(r))))out.realms++;
  for(const p of S.people)if(p.alive&&p.mate){const m=byId(p.mate);if(m&&kin(p,m))out.close++}}
out.year=Math.round(yearsOn());out.firms=firms.size;out.city=cityOf();out.others=S.towns.map(t=>cityOf(t));out.rails=S.towns.filter(t=>t.rail).length;out.paper=S.paper&&S.paper.name;out.pages=pages.size;out.print=[...pages].join('\\n');out.homes=S.homes;out.aired=aired.size;out.shared=shared.size;out.posts=[...shared].join('\\n');out.arrived=S.arrived;out.scurvy=S.people.filter(p=>p.alive&&p.cond.scurvy).length;out.now=yearNow();out.kinds=[...new Set(S.firms.map(f=>f.kind))];out.air=[...aired].join('\\n');out.wars=S.wars;out.opened=out.opened.size;out.price=S.money&&JSON.stringify(S.money.price);out.shops=S.shops.length;out.built=S.built;out.era=ERAS[eraNow()][0];out.nan=JSON.stringify(S).includes('null,null')||Object.values(S.store).some(x=>!(x.g>=0));
out.birth=told()===scenes;const known=new Set([...Object.values(FEASTS),CHURCH,REACHED(S.place||'the valley'),...S.towns.map(t=>REACHED(t.name))]);const mine=[...logs].filter(t=>!sacred(t)&&!known.has(t)&&!/ Genna[ .]/.test(t)&&!/others go down to the water and are baptised\\.$/.test(t));out.quiet=JSON.stringify([LATER,QUARREL,SHOP,WANT,COIN,TELL,WARE,PAPERS,HOMEHAS,HALF,WORKAT,posting+'',Object.keys(BUILD).filter(k=>k!=='church')]);out.said=mine.join('\\n');
const text=JSON.stringify(S);out.kb=Math.round(text.length/1024);out.same=JSON.stringify(repair(JSON.parse(text)))===text;
/* a world saved before there was money opens too */const old=JSON.parse(${JSON.stringify(c.text)});for(const k of['money','shops','realms','realm','war','wars'])delete old[k];for(const k of['more','firms','bank','paper','homes','radio','feed','arrived'])delete old[k];for(const k of['super','wind','store','power','cinema','mast','press','bank','factory','rail','hospital'])delete old.built[k];for(const t of old.towns)for(const k of['more','rail','top'])delete t[k];for(const p of old.people)delete p.coins;for(const t of old.towns)delete t.realm;for(const k of['forge','school','mill','stone','wall','castle'])delete old.built[k];delete old.goods.iron;
S=repair(old);sum={};const n=worldPop();advance(60);out.older=S.shops.length===0&&S.money===null&&S.built.forge===0&&S.people.every(p=>p.coins===0)&&worldPop()>0&&n>0&&S.firms.length===0&&S.more===0&&S.built.factory===0&&S.built.power===0&&S.radio===null&&S.feed===null&&S.arrived===0&&S.built.super===0&&S.built.wind===0&&!Object.keys(S.homes).length;out.forced=forced;out}`);
console.log('  Year ' + e.year + ', "' + e.era + '": ' + e.found.join(', ') + '. Never fewer than ' + e.least + ' people in the valley, ' + e.wars + ' wars.');
check(e.never && !e.before, 'nothing new is invented before the birth');
check(e.found.length === run('LATER.length') && !e.early && !e.order, 'all ' + e.found.length + ' inventions come, none before its year or before what it needs');
check(e.coins < 1e-3 && !e.debt, 'no coin appears or is lost (' + e.coins + '), and nobody owes (' + e.debt + ')');
check(e.opened > 9 && e.gone > 0 && !e.ghosts && !e.slots, 'shops open and close (' + e.opened + ' so far), and each has a living owner and its own house');
check(!e.realms, 'every town belongs to a kingdom with a ruler');
check(e.wars > 0 && e.fell > 0 && !e.lost, 'wars take lives, and everyone is still counted');
check(!e.close, 'partners are never close family');
check(e.least > 100, 'the town never dies out');
check(['forge', 'school', 'mill', 'castle'].every(k => e.built[k]) && !e.built.wall && e.built.stone > 5, 'they build a smithy, a school, a mill, a castle and stone houses, and no wall');
check(e.birth && !e.scenes.includes('0'), 'the chronicle still tells of the birth');
check(!run('NOTYET').test(e.quiet) && !run('NOTYET').test(e.said), 'the new words say nothing about Jesus');
check(e.same && e.older, 'this world opens again just as it was, and so does one saved before there was money');

if(process.env.SHOW)console.log((e.quiet+e.said).split('\n').filter(t=>run('NOTYET').test(t)).slice(0,5),l.old);
console.log('Machines and factories');
console.log('  ' + e.city.toLocaleString('en') + ' people in the city, the other towns ' + e.others.map(n => n.toLocaleString('en')).join(', ') + '. ' + e.firms + ' companies so far. Newspaper: ' + e.paper + '. Save is ' + e.kb + ' KB.');
check(e.city > 5000 && e.others.every(n => n > 1000) && !e.cityBad, 'the towns grow into cities');
check(e.firms > 8 && e.folded > 0 && !e.firmsBad, 'companies open and close (' + e.folded + ' gone), each with a living owner');
check(!e.bankBad, 'the bank never pays out more than it has, and knows what it lent');
check(e.scurvy < 5, 'once trains bring fruit, hardly anyone falls ill for want of it (' + e.scurvy + ' now)');
check(['press', 'bank', 'factory', 'rail', 'hospital'].every(k => e.built[k]) && e.rails > 0, 'they build a press, a bank, factories, a hospital and a railway to ' + e.rails + ' towns');
check(e.pages > 5 && !run('NOTYET').test(e.print) && !/Genna|birth of/.test(e.print), 'the newspaper tells what happened, and nothing holy (' + e.pages + ' stories)');
check(e.kb < 700, 'the saved world stays small enough to keep');

console.log('Electricity and cities');
console.log('  Homes that have them: ' + Object.entries(e.homes).map(([k, v]) => k + ' ' + Math.round(v * 100) + '%').join(', ') + '.');
check(e.city > 1e5, 'the city passes 100,000 people');
check(['store', 'power', 'cinema', 'mast'].every(k => e.built[k]), 'they build a department store, a power station, a cinema and a radio station');
check(!e.homesBad && ['light', 'phone', 'car', 'radio', 'cold'].every(k => e.homes[k] > .1), 'light, telephones, cars, radios and cold boxes spread from home to home');
check(e.aired > 5 && !run('NOTYET').test(e.air) && !/Genna|birth of|Timkat|Fasika|church/i.test(e.air), 'the radio tells what happened, and nothing holy (' + e.aired + ' lines)');

console.log('Computers and modern times');
console.log('  Their calendar says ' + e.now + '. Companies: ' + e.kinds.join(', ') + '.');
check(e.city > 3e5, 'the city passes 300,000 people');
check(e.built.super && e.built.wind, 'they build a supermarket and the white mills');
check(['tv', 'desk', 'net', 'mobile', 'sun', 'ecar'].every(k => e.homes[k] > .05), 'televisions, computers, the internet, phones, solar panels and electric cars spread');
check(['super', 'air', 'computer', 'soft', 'net'].filter(k => e.kinds.includes(k)).length > 2, 'the new kinds of company open');
check(e.shared > 10 && !e.feedBad && !run('NOTYET').test(e.posts) && !/Genna|birth of|Timkat|Fasika|church|pray|God/i.test(e.posts), 'what people share is true of them, and nothing holy (' + e.shared + ' notes)');
check(e.now < run('THISYEAR') || e.arrived === 1, 'the day they reach our own year is told once');

console.log('The timeline');
const line = run(`{const get=()=>JSON.stringify(S.when);let start,back=0,last=0;
/* about one world in two hundred loses its first two people in the first winter. That is chance, so another one is begun. */
for(let k=0;k<4;k++){newWorld();start=[eraNow(),get()];last=0;for(let d=0;d<365*12&&!over();d++){advance(1);const e=eraNow();if(e<last)back++;last=e}if(!over())break}
const w=S.when,own=ERAS.flatMap(e=>e[1]||[]).filter(m=>w[m[0]]!=null),wrong=own.filter(m=>!m[2]()||w[m[0]]<0||w[m[0]]>S.day).length,missed=ERAS.flatMap(e=>e[1]||[]).filter(m=>m[2]()&&w[m[0]]==null).length;
const text=JSON.stringify(S),again=get(),old=JSON.parse(text);delete old.when;repair(old);const lost=Object.keys(w).filter(k=>old.when[k]==null).length,bad=Object.keys(w).filter(k=>old.when[k]>=0&&old.when[k]!==w[k]).length;
S=repair(JSON.parse(text));sum={};({start,n:own.length,wrong,missed,back,same:get()===again,lost,bad,era:ERAS[last][0]})}`);
console.log('  After 12 years: ' + line.n + ' moments, now in "' + line.era + '"');
check(line.start[0] === 0 && line.start[1] === '{"wake":0}', 'a new world starts with only its first two people');
check(line.n > 4 && !line.wrong && !line.missed && !line.back, 'every moment gets its day, and the eras never go back');
check(line.same && !line.lost && !line.bad, 'the days are kept when the world opens again, and an older world gets them as well as it can');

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
check(!run('NOTYET').test(h.words) && !run('NOTYET').test(w.told), 'nobody tells of the birth before it comes');

console.log('A step 1 town, saved before this step');
// made from the same world by taking away everything this step added
const g = run(`{newWorld();advance(365*12);const s=JSON.parse(JSON.stringify(S));for(const k of['census','towns','place','creed','tales','chron','promise','hope','star'])delete s[k];delete s.built.shrine;delete s.built.road;delete s.month.moved;delete s.month.left;
s.know=KNOW.slice(0,20).map(k=>k[0]);for(const p of s.people){delete p.bel;delete p.word;delete p.tales}const ids=s.people.map(p=>p.id).join(),n=s.people.filter(p=>p.alive).length,log=JSON.stringify(s.log),built=JSON.stringify(s.built);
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

console.log('What the AI is told');
// the last check waits for an answer, so it comes at the end
/* growth goes on when the valley is full: babies every year, new houses outside it, and more people who believe */
{const g = run(`{S=repair(JSON.parse(${JSON.stringify(l.text)}));sum={};const all=()=>[...alive(),...S.towns.flatMap(t=>t.folk)],yes=()=>{const a=all().filter(p=>p.age>=8*365);return a.filter(p=>p.rise>0).length/a.length};S.more=0;for(const t of S.towns)t.more=0;if(!has('iron'))S.know.push('iron');
  const few=[];while(alive().length<CROWD&&few.length<9000){few.push(1);advance(1)}const o={start:alive().length,souls:souls(),yes:yes(),years:[],most:0,shy:0};
  for(let y=0;y<12;y++){const b=S.census.born;for(let d=0;d<365;d++){advance(1);o.most=Math.max(o.most,alive().length)}o.years.push(alive().filter(p=>p.age<365).length);if(!(S.more>=0))o.shy++}
  o.more=S.more;o.end=souls();o.after=yes();o;}`);
/* children come in waves, because a mother waits about two years. One year without a baby is chance, two in a row are not. */
check(g.start >= 200 && g.years.every((n, i) => n > 0 || g.years[i - 1] !== 0) && g.years.reduce((a, b) => a + b, 0) > 40 && g.most < 255, 'a full valley goes on having babies: ' + g.years.join(', ') + ', and at most ' + g.most + ' people (from ' + g.start + ')');
check(g.more > 60 && g.more < 200 && g.end > g.souls + 60 && !g.shy, 'new houses go up outside it: ' + g.more + ' people more after twelve years');
check(g.after >= g.yes, 'more people come to believe: ' + Math.round(g.yes * 100) + '% before, ' + Math.round(g.after * 100) + '% after')}
/* Nazareth stands in the world from the birth on, and takes no part in anything that is counted, told or sent to the AI */
{const z = run(`{const K=${JSON.stringify(c.after)};setSpeed=v=>{speed=v};S=repair(JSON.parse(K));sum={};const o={};const n0=JSON.stringify(S.naz);{const w=JSON.parse(K);delete w.naz;w.star.at=3;w.star.on=1;o.before=!repair(w).naz}S.naz=null;advance(1);o.morning=!!S.naz&&JSON.stringify(S.naz)===n0;while(S.star.on!==3)advance(30);tellLife(0);
  /* a world saved in year 4, while the family is still in Egypt */advance(300);{const w=JSON.parse(JSON.stringify(S));delete w.naz;o.year=+dateText(S.day).split('year ')[1];o.four=!!repair(w).naz&&everyPlace().length===S.towns.length+1}while(S.star.on!==3)advance(30);o.still=!homeTold();const n=worldPop(),t=S.towns.length;tellLife(1);o.home=homeTold();
  o.there=!!S.naz&&S.naz.name==='Nazareth';o.km=Math.round(wayTo(S.naz).far*6371);o.land=groundAt(S.naz.lat,S.naz.lon)!==-1;o.apart=S.towns.length===t&&worldPop()===n;const at=JSON.stringify(S.naz),w=JSON.parse(JSON.stringify(S));delete w.naz;o.same=JSON.stringify(repair(w).naz)===at&&JSON.stringify(repair(JSON.parse(JSON.stringify(S))).naz)===at;
  advance(365*3);o.stays=JSON.stringify(S.naz)===at;o;}`);
check(z.before && z.morning && z.there, 'Nazareth stands in the world from the birth on, not before');
check(z.four && z.year === 4, 'a world saved in year ' + z.year + ', before the return home, has it too');
check(z.still && z.home, 'his home there can be watched only after the return home');
check(z.km >= 140 && z.km <= 160 && z.land, 'it lies on dry land, ' + z.km + ' km from the valley');
check(z.apart && z.same && z.stays, 'it is not counted as a town, and an older saved world gets it in the same place');
const h = run(`({t:HOMELIFE.t,n:LIFE.length,in:JSON.stringify(S).includes(HOMELIFE.t)})`);
check(plan.includes(h.t) && h.n === 15 && !h.in, 'the scene of his home has the words in the plan, and is told nowhere in the world')}
/* the way to the other towns, from js/travel.js with nothing drawn: true distance, an unbroken road that never runs under water, and the first valley as it always was */
run(read('land.js').match(/^const n2=.*$/m)[0]+'const PIECE=160,Land={sync(){},stride(){},frame(){}};'+read('travel.js'));
run(`S=repair(JSON.parse(${JSON.stringify(l.text)}));sum={}`);
const T = run(`(()=>{const o={steps:0,wet:0,wait:0,off:0,ends:0};const before=[];for(let i=0;i<400;i++){const a=i*2.4,r=i*.48;before.push([Math.cos(a)*r,Math.sin(a)*r])}const flat=before.map(p=>earth(...p));Land.setPlaces();before.forEach((p,i)=>{if(earth(...p)!==flat[i])o.off++});
  for(const w of Ways){const t=townOf(w.id),km=wayTo(t).far*6371;if(Math.abs(w.len/1000-km)>km*.02)o.wait++;for(const e of[0,w.len]){const p=alongWay(w,e);if(Math.hypot(p[0]-(e?w.x:0),p[1]-(e?w.z:0))>1)o.ends++}
    let h=null;for(let s=320;s<w.len-320;s+=s<3000||s>w.len-3000?4:97){const p=alongWay(w,s),y=earth(...p);if(y<1.5)o.wet++;const q=alongWay(w,s+4);if(Math.abs(earth(...q)-y)>.7)o.steps++}}o.ways=Ways.length;o.towns=everyPlace().length;return o})()`);
check(T.ways > 0 && T.ways === T.towns, 'there is a way to every other town and to Nazareth');
check(!T.wait && !T.ends, 'every way is as long as the true distance, and goes from town to town');
check(!T.wet, 'no road runs under water');
check(!T.steps, 'no road has a step or a cliff in it');
check(!T.off, 'the first valley keeps its shape when a town is founded');
console.log('Hard blows, and the years after');
const y = run(`{const T=${JSON.stringify(l.text)},go=n=>{for(let i=0;i<n;i++)advance(1)},texts=[],n0=note;note=function(t,ai){n0(t,ai);texts.push(t)};const fresh=()=>{S=repair(JSON.parse(T));sum={};S.fx={};S.plague=null;S.war=null;S.scars=[];S.woe=null;S.ill=S.day;S.grim=S.day;S.sky.next=S.day+9e4;for(const t of S.towns)t.woe=null},whole=()=>worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;
const wars=(seat,back)=>{for(let i=0;i<900;i++){fresh();S.know.push('iron','crown');S.realms=[];S.realm=0;const mine=newRealm(0),t=S.towns.find(t=>t.road);for(const x of S.towns)x.realm=mine.id;const its=newRealm(t.id);S.war={a:mine.id,b:its.id,d:S.day,end:S.day,won:0,lost:0,why:QUARREL[0]};raid(seat?its:mine,seat?mine:its,S.war);if(seat?t.woe:S.woe)return t}};
const out={};wars(0);out.war=!!S.woe&&S.woe.k==='war'&&S.woe.dead>0&&S.woe.broke.some(k=>typeof k==='number')&&S.woe.broke.some(k=>typeof k==='string');out.counted=whole();out.crown=!S.woe.names.includes((byId(S.leader)||{}).name);
{const lost=bedsLost();out.beds=lost>0&&beds()===S.built.home*4+S.built.brick*2-lost;const k=S.woe.broke.find(k=>typeof k==='string');out.shut=works(k)===0&&S.built[k]>0}
S.war=null;const n=S.woe.all,was=S.woe.broke.length;let last=was,up=0;const d=S.day,saved=JSON.stringify(S);out.same=JSON.stringify(repair(JSON.parse(saved)))===saved;while(S.woe&&S.day-d<365*14){go(5);const now=S.woe?S.woe.broke.length:0;if(now>last)up++;last=now}
out.years=(S.day-d)/365;out.up=up;out.scar=S.scars.find(x=>x.p===0);out.mended=bedsLost()===0;out.countedAfter=whole();
{const t=wars(1);out.town=t.woe.k==='war'&&t.woe.broke.length>0&&housesOf(t)>=Math.max(...t.woe.broke.filter(k=>typeof k==='number'))}
{fresh();const t=S.towns.find(t=>t.road),was=t.folk.length;fallsIll(t,'the red fever',true);const d=S.day;while(t.woe&&t.woe.ill&&S.day-d<200)go(5);out.townSick=t.woe&&t.woe.dead>0&&t.woe.broke.length>0&&t.folk.length>=16;while(t.woe&&S.day-d<365*14)go(5);out.townYears=(S.day-d)/365;out.townOver=!t.woe&&whole()}
{let ill=0,dead=0,pop=0;out.never=0;for(let i=0;i<5;i++){fresh();pop+=alive().length;breakOut(alive(),'',1);const q=S.plague;for(let j=0;j<400&&S.plague;j++)advance(1);ill+=q.n;dead+=q.dead;if(!whole()||S.plague)out.never++}out.great=dead/pop}
{fresh();S.life.at=3;out.spared=spared();const t=S.towns[0];S.war=null;const r=newRealm(t.id),m=newRealm(0);let hit=0;for(let i=0;i<300;i++){raid(r,m,{lost:0});highFlood(alive());if(t.woe||S.woe)hit++}out.quiet=!hit}
{fresh();delete S.woe;delete S.scars;delete S.grim;for(const t of S.towns)delete t.woe;repair(S);out.old=S.woe===null&&Array.isArray(S.scars)&&S.towns.every(t=>t.woe===null)}
note=n0;out.texts=texts.join('\\n');out}`);
console.log('  The valley took ' + y.years.toFixed(1) + ' years to recover from a war, a town ' + y.townYears.toFixed(1) + ' from a sickness. A great sickness kills ' + Math.round(y.great * 100) + ' of 100.');
check(y.war && y.counted && y.crown, 'a war can reach the valley: houses and a building are lost, and the dead are counted once');
check(y.beds && y.shut, 'nobody lives in a broken house, and a broken building does no work');
check(y.scar && y.mended && !y.up && y.years > 1.5 && y.years < 13, 'the valley recovers over years, house by house, and it is remembered');
check(y.countedAfter && y.same, 'nobody is lost while families move in, and a world in recovery opens again as it was');
check(y.town && y.townSick && y.townOver && y.townYears > 1 && y.townYears < 13, 'other towns are struck too, and recover');
check(y.great > .06 && y.great < .4 && !y.never, 'a great sickness is grave, and it ends');
check(y.spared && y.quiet, 'no great blow falls while the life of Christ is being told');
check(y.old, 'an older world gets all of this');
check(!/undefined|NaN|null/.test(y.texts) && !/Jesus|Christ|Mary|Joseph|Nazareth/.test(y.texts.split('\n').filter(t => /houses?|sickness|itself again|stone for|sends/.test(t)).join('\n')), 'its words have no holes in them, and say nothing about Jesus');
console.log('From above: powers, dreams, moods and what-ifs');
const above = run(`{const T=${JSON.stringify(c.before)},LT=${JSON.stringify(l.text)},n0=note,texts=[],copies=new Map();note=function(t,ai){n0(t,ai);if(!trying)texts.push(t)};
const fresh=(t=T)=>{S=repair(JSON.parse(t));sum={};S.star.pick='hold';S.fx={};S.plague=null;S.war=null;S.sky.next=S.day+9e4;S.ill=S.grim=S.day;copies.clear()},out={},b=t=>beliefIn(t);keepPast=(i,n,t)=>copies.set(i,{n,t});
/* a power costs belief where it is sent, and only there; what people think of the news, the promise and the signs stay as they are */
const holyBits=()=>JSON.stringify([S.star,S.life,S.promise,signs().map(s=>s[1]),[...S.people,...S.towns.flatMap(t=>t.folk)].map(p=>[p.word,p.rise])]);
fresh(LT);out.cost=out.kept=out.works=true;for(const k of GENTLE){fresh(LT);for(const p of S.people)if(p.bel>=0)p.bel=Math.max(p.bel,20);if(k==='heal')for(const p of alive().slice(0,20))p.cond['a fever']=9;const was=b(null),other=S.towns.map(b).join(),h=holyBits(),food=kcalStored();if(!usePower(k)||Math.abs(was-POWER[k][1]-b(null))>.01||S.towns.map(b).join()!==other)out.cost=false;if(holyBits()!==h)out.kept=false;
  if(!({rain:S.fx.rain,harvest:S.fx.harvest,quiet:S.fx.quiet,heal:!alive().some(p=>Object.keys(p.cond).length),gift:kcalStored()>food}[k]))out.works=false}
fresh(LT);{const t=S.towns[0],was=b(null),tb=b(t);out.town=!!usePower('harvest',t.id)&&b(null)===was&&b(t)<tb&&blessed(t,'harvest')&&!S.fx.harvest&&!usePower('rain',t.id)}
fresh(LT);for(const p of S.people)p.bel=Math.min(p.bel,14);out.poor=!usePower('quiet')&&!!cannot('quiet',null);S.star.on=1;out.waits=Object.keys(POWER).every(k=>!usePower(k))&&!sendDream(alive().filter(adult)[0].id,'build');
newWorld();out.free=priceOf('gift',null)===0&&!!usePower('gift');
/* harvest: the same work brings home more */fresh(LT);{const a=offer('farm').budget;S.fx.harvest=9;sum={};out.more=offer('farm').budget/a}
/* quiet: no war, no sickness, no storm */fresh(LT);S.fx.quiet=90;breakOut(alive());S.know.push('crown');out.quiet=!S.plague&&!copies.size;
/* dreams: the more they believe, the more they listen, and nobody is made to */
const ask1=bel=>{let y=0;for(let i=0;i<300;i++){S.will.dreams=[];const p=alive().filter(p=>adult(p)&&!p.away&&p.id!==S.leader)[i%20];p.bel=bel;p.health=90;sendDream(p.id,'build');waking();if(S.will.dreams[0]&&S.will.dreams[0].yes)y++}return y/300};fresh(LT);keepPast=null;out.low=ask1(5);out.high=ask1(95);
{S.will.dreams=[];const p=alive().filter(p=>adult(p)&&!p.away&&p.age<50*365&&p.id!==S.leader)[0];S.will.dreams.push({id:p.id,k:'explore',d:S.day,yes:null,until:0});decide(S.will.dreams[0],p,true);advance(3);out.follows=p.plan==='explore'&&(planOf(p)==='explore'||tally().food<tally().n*4400);out.again=!sendDream(p.id,'build');advance(40);out.fades=!dreaming(p)&&storyOf(p.id).some(x=>x[2].includes('followed it'));out.child=!sendDream((alive().find(p=>!adult(p))||{}).id,'build')}
{fresh(LT);const l=byId(S.leader);if(l&&l.alive){S.realms=[];S.realm=0;const m=newRealm(0),o=newRealm(S.towns[0].id);S.war={a:m.id,b:o.id,d:S.day,end:S.day+999,won:0,lost:3,why:QUARREL[0]};S.will.dreams=[{id:l.id,k:'peace',d:S.day,yes:null,until:0}];const w=moodOf(null).v;decide(S.will.dreams[0],l,true);out.peace=!S.war&&moodOf(null).v>=w}else out.peace=true}
/* moods */fresh(LT);{const f=feelings();out.moods=f.length===S.towns.length+1&&f.every(x=>x.v>=0&&x.v<=100&&x.word&&x.bel<=100)&&!f.some(x=>x.name==='Nazareth');const t=S.towns[0];/* nothing older to get over */t.woe=null;const v=moodOf(t).v;strike(t,'war',{dead:3,part:.4});out.sad=moodOf(t).v<v&&moodOf(t).why.some(x=>x.includes('the war'));for(const k in S.store)S.store[k].g=0;sum={};out.hungry=moodOf(null).why.includes('hunger')}
/* a what-if: ten years on a copy. Not one letter of the real world changes, nor the clock, nor the news line. */
keepPast=(i,n,t)=>copies.set(i,{n,t});fresh(LT);speed=60;usePower('harvest');const q=S.will.turns[S.will.turns.length-1];advance(365*2);const real=JSON.stringify(S),so=S,u=urgent,f0=lastFind,line=texts.length,calls=[],sp=setSpeed;setSpeed=v=>calls.push(v);
const play=(q,c)=>{const p=copies.get(q.slot);if(!p||p.n!==pastName(q))return null;const W=whatIf(p.t,q,c);let g=0;while(W.step(5)&&g++<1e5)if(S!==so)out.leak=1;return W};
const t0=performance.now(),W=play(q,'not');out.ms=performance.now()-t0;out.same=JSON.stringify(S)===real&&S===so&&urgent===u&&lastFind===f0&&texts.length===line&&!trying&&!out.leak;out.long=W.marks.length===SPAN+1&&!W.why;out.track=q.real.length===5;out.start=JSON.stringify(q.real[0])===JSON.stringify(W.marks[0]);
out.options=q.o.every(o=>{const W=play(q,o[0]);return W&&W.marks.length>5})&&JSON.stringify(S)===real;
/* it cannot go wrong quietly either: an error inside still puts the real world back */const badly=whatIf(copies.get(q.slot).t,q,'not'),adv=advance;advance=()=>{throw 1};try{badly.step(1)}catch(e){}advance=adv;out.safe=S===so&&!trying;setSpeed=sp;
/* before the birth: it stops ahead of it, and tells nothing of it */
fresh(T);S.star.pick='let';copies.clear();usePower('rain');{const q=S.will.turns[S.will.turns.length-1],W=play(q,'not');out.holy=W.why==='holy'&&!W.told.some(x=>BIRTH.some(b=>x[1].includes(b.t))||NOTYET.test(x[1])||/promise/i.test(x[1]));out.unborn=!S.star.born;
 /* and when the real world has seen it since, the days that remain are the only ones played */S.star.born=q.d+100;out.near=whatIf(copies.get(q.slot).t,q,'not').done;S.star.born=0}
/* every kind of turning point can be played */
const kinds=(f,n)=>{fresh(LT);copies.clear();S.will.turns=[];f();const q=S.will.turns.find(q=>q.k===n);return !!q&&q.o.every(o=>{const W=play(q,o[0]);return W&&W.done&&W.marks.length>1})};
out.kinds=[kinds(()=>breakOut(alive(),'',1),'sick'),kinds(()=>{for(let i=0;i<50&&!S.will.turns.length;i++){S.realms=[];S.leader=0;elect(alive())}},'leader'),kinds(()=>{const p=alive().filter(p=>adult(p)&&!p.away)[0];sendDream(p.id,'build');waking()},'dream'),
 kinds(()=>{if(!S.realms.length||S.realms.length<2){S.realms=[];newRealm(0);for(const t of S.towns)newRealm(t.id)}for(let i=0;i<4000&&!S.will.turns.length;i++){crowns();if(S.strife.feud){S.strife.feud.next=0;feudDay()}}},'war'),kinds(()=>{while(seasonOf(S.day)!==1)S.day++;S.sky.next=0;for(let i=0;i<60000&&!S.will.turns.length;i++){S.fx={};weather(alive())}},'dry')].join();
/* the list stays short, reaches back, and no two share a place */fresh(LT);S.will.turns=[];const d0=S.day;for(let i=0;i<60;i++){S.day+=400;crossroads('power','x',[['not','y']],0)}const ds=S.will.turns.map(q=>q.d);out.list=ds.length===TURNS&&new Set(S.will.turns.map(q=>q.slot)).size===TURNS&&ds[0]<d0+400*20&&ds[TURNS-1]===S.day;
/* an older world */{const o=JSON.parse(LT);delete o.will;const r=repair(o);out.old=Array.isArray(r.will.turns)&&r.will.last===null&&JSON.stringify(repair(JSON.parse(JSON.stringify(r))))===JSON.stringify(r)}
keepPast=null;note=n0;out.texts=texts.join('\\n');out}`);
console.log('  ' + Math.round(above.low * 100) + ' of 100 who hardly pray follow a dream, and ' + Math.round(above.high * 100) + ' of 100 who pray often. Ten years of what-if take ' + (above.ms / 1000).toFixed(1) + ' seconds.');
check(above.cost && above.works && above.town, 'each gentle power works and costs belief, in the place it is sent to and nowhere else');
check(above.kept, 'no power changes the star, the life of Christ, the promise, the signs, or who believes the news');
check(above.poor && above.free && above.waits, 'without enough belief a power stays shut, before the first prayer it is free, and none works while the world waits');
check(above.more > 1.2 && above.quiet, 'a good harvest brings more food, and a quiet season keeps sickness away');
check(above.low > .1 && above.high < .95 && above.high > above.low + .25, 'nobody is made to follow a dream, but those who believe listen more');
check(above.follows && above.again && above.fades && above.child && above.peace, 'a dream lasts a month, comes once, goes into their story, is not for children, and can end a war');
check(above.moods && above.sad && above.hungry, 'every town has a mood with a reason, Nazareth is left out, and trouble can be seen in it');
check(above.same && above.safe, 'a what-if does not change one letter of the real world, even when it breaks off');
check(above.long && above.track && above.start && above.options, 'a what-if runs ten years from the same start, beside what really happened');
check(above.holy && above.unborn && above.near, 'a what-if stops before the birth and the life of Christ, and tells nothing of them');
check(above.kinds === 'true,true,true,true,true', 'a sickness, a leader, a dream, a war and a dry summer can all be tried another way (' + above.kinds + ')');
check(above.list && above.old, 'the list of moments stays short and reaches far back, and an older world opens');
check(!/undefined|NaN|null|\ban? (undefined)/.test(above.texts) && !run('NOTYET').test(above.texts.split('\n').filter(t => /dream|season|fevers|grows as/.test(t)).join('\n')), 'the new words have no holes in them, and say nothing about Jesus');
(async () => {
  run(`S=repair(JSON.parse(${JSON.stringify(c.text)}));sum={};speed=1;lastAI=0;busy=false`);
  await run('think()');
  const said = run('({log:S.log[0].ai,thoughts:S.people.map(p=>p.thought).join(" ")})');
  check(globalThis.sent && !run('BIRTH').some(b => sent.includes(b.t)) && !sent.includes('thePromise"') && !/the birth|Genna/.test(sent.split('World: ')[1]), 'nothing about the birth is sent to it');
  check(!said.log && !/Jesus/.test(said.thoughts), 'anything it says about him is thrown away');
  run(`S=repair(JSON.parse(${JSON.stringify(l.text)}));sum={};speed=1;lastAI=0;busy=false;sent=''`);
  await run('think()');
  check(globalThis.sent && !run('LIFE').some(b => sent.includes(b.t)) && !l.words.some(t => sent.includes(t)) && !/crucif|risen|church|bapti|Timkat|Fasika|Nazareth/i.test(sent.split('World: ')[1]) && !/Jesus/.test(run('S.log[0].ai?S.log[0].t:""') + run('S.people.map(p=>p.thought).join(" ")')), 'nothing about his life, the cross or the resurrection is sent to it either');
  if(process.env.SHOW)console.log(sent);
  console.log('Fewer thoughts');
  /* an old world, with a stand-in for Claude that answers for everyone */
  run(`globalThis.asked=[];globalThis.reply=p=>{const d=JSON.parse(p.split('World: ')[1]);return{people:d.people.map(q=>({id:q.id,plan:'rest',thought:'Mine.'})),others:Object.fromEntries(Object.keys(d.everyoneElse||{}).map(k=>[k,['One '+k+'.','Two '+k+'.']])),journal:'A day.'}};
    ask=async p=>{asked.push(p);return reply(p)};S=repair(JSON.parse(${JSON.stringify(w.text)}));sum={};S.log=[];S.think=null;speed=1;urgent=false;lastAI=0;busy=false;useAI=true`);
  const go = async code => { const n = asked.length; await run('{' + code + '};think()'); return asked.length - n; };
  const plans = run('JSON.stringify(S.people.map(p=>[p.id,p.plan,p.mind]))');
  check(await go('') === 1, 'they think when a world is opened for the first time');
  const v = run(`{const d=JSON.parse(asked[asked.length-1].split('World: ')[1]),was=new Map(${plans}.map(a=>[a[0],a])),named=new Set(d.people.map(p=>p.id)),rest=alive().filter(p=>adult(p)&&!named.has(p.id)),kinds=Object.keys(d.everyoneElse);
    ({named:named.size,rest:rest.length,told:rest.filter(p=>kinds.includes(p.job||'gatherer')).every(p=>p.thought.endsWith((p.job||'gatherer')+'.')),most:rest.filter(p=>kinds.includes(p.job||'gatherer')).length,same:rest.every(p=>{const a=was.get(p.id);return a[1]===p.plan&&a[2]===p.mind})})}`);
  check(v.named === 8 && v.told && v.most > v.rest * .7, 'one thought covers the whole valley: 8 by name and ' + v.most + ' of the ' + v.rest + ' others by their work');
  check(v.same, 'what the others do stays with the rules');
  check(await go(`lastAI=0;note('A child is born.')`) === 0, 'small news on the same day waits');
  check(await go(`S.log=[];lastAI=0;S.hr+=24`) === 0, 'a day on which nothing happened needs no thought');
  check(await go(`lastAI=0;S.hr+=48`) === 1, 'after three quiet days they think again, because their plans have run out');
  check(await go(`lastAI=0;S.hr+=24;S.day=Math.floor(S.hr/24);note('A child is born.')`) === 1 && asked[asked.length - 1].includes('A child is born.'), 'a day with news gets one');
  check(await go(`lastAI=0;S.hr+=24;S.day++;note('A child is born.');speed=86400`) === 0, 'when days fly by, small news gets none');
  check(await go(`great('The lake climbs over its banks.');for(let i=0;i<12;i++)note('Small '+i);urgent=true`) === 1 && JSON.parse(asked[asked.length - 1].split('World: ')[1]).recent[0].startsWith('The lake'), 'big news always gets one, and comes first in it');
  check(await go(`urgent=true;lastAI=Date.now()-299000`) === 0 && await go(`lastAI=Date.now()-301000`) === 1, 'never two within 5 minutes, and big news waits its turn');
  const used = run('({n:Used.n,big:Used.big,text:usedText()})');
  await go(`ask=async()=>{throw{code:'rate_limited'}};urgent=true;lastAI=0`);
  check(run('urgent') === true && run('Used.n') === used.n && run('Used.big') === used.big, 'a thought that was turned away is not counted, and its news is kept');
  check(used.text.includes(used.big + ' of them for big news'), 'the counter tells how many were for big news');
  await go(`ask=async()=>({people:'no',others:{farmer:'no',gatherer:[null,{},'Jesus is here.']}});urgent=true;lastAI=0`).catch(() => {});
  check(run('busy') === false && !/Jesus/.test(run('S.people.map(p=>p.thought).join(" ")')), 'a strange answer does no harm');
  const big = run(`{S=repair(JSON.parse(${JSON.stringify(w.text)}));sum={};urgent=false;const p=alive().find(p=>p.id!==S.leader&&p.id>2);p.deeds=9;ill(p,'a cough',3);const a=urgent;die(p,'old age');const b=urgent;die(byId(S.leader),'old age');[a,b,urgent]}`);
  check(big.join() === 'false,false,true', 'ordinary illness and death are left to the rules, the death of a leader is not');
  console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
})();
