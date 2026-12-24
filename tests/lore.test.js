// The rules in js/lore.js: charms, omens, the star reader and the alchemist, and the witch trials.
// Usage: node tests/lore.test.js [seed]. The years 400 to 1760 pass by these rules alone, with the same people all the way through, so that it stays quick. After that a few years are lived in full. It can run at the same time as the others.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 4;
Object.assign(globalThis, { setSpeed() {}, SEED });
const run = code => vm.runInThisContext(code);
run('{let a=SEED;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}'
  + ['earthmap', 'terrain', 'life', 'christ', 'eras', 'firms', 'electric', 'modern', 'lives', 'fortunes', 'recovery', 'will', 'bonds', 'wander', 'strife', 'expand', 'lore'].map(f => read(f + '.js')).join('') + 'let home=null;const alive=()=>S.people.filter(p=>p.alive);');
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.error('  FAILED: ' + text); } else console.log('  ok: ' + text); };

console.log('From the year 400 to 1760');
const a = run(`{for(let k=0;k<20;k++){newWorld();S.star.pick='hold';while(S.day<365*100&&!over())advance(1);if(!over())break}
/* the birth and all that was told after it lie four hundred years back */
const tell=S.day-Math.round(398*365.25);S.star.born=tell;S.star.kings=tell+700;S.star.at=6;S.life.at=LIFE.length;S.life.days=LIFE.map((l,i)=>tell+800+i);S.life.news=tell+1200;S.star.pick='let';for(const k of['iron','wheel','coins','shops','law','school','writing','trade','roads','herbs'])if(!has(k))S.know.push(k);if(!has('coins'))firstCoins(alive());if(!S.money)firstCoins(alive());
const texts=[],n0=note;note=function(t,ai){n0(t,ai);texts.push([S.day,t,!!(hushed()&&!S.log[0].holy)])};const o={early:0,leader:0,holes:0,fear:0,pastCase:0,quiet:0,save:'',mid:'',thrown:'',};
const J=judgement;judgement=function(l,p,j){if(hushed()||spared())o.quiet++;if(!trialTime()&&!trying)o.early++;if(p.id===S.leader)o.leader++;if(!o.mid&&S.lore.case)o.mid=JSON.stringify(S);return J(l,p,j)};
try{const later={print:1435,vaccine:1800},full=S.people.length;while(yearsOn()<1760){S.day++;S.hr=S.day*24;S.clock=S.day;sum={};for(const k in S.fx)if(--S.fx[k]<=0)delete S.fx[k];
  if(S.day%(9*365)===0)S.fx.drought=60;if(S.day%(41*365)===0)S.sky.bad=S.day;for(const k in later)if(yearsOn()>=later[k]&&!has(k))S.know.push(k);for(const p of S.people)if(p.away)p.away=0;
  dailyLore(alive());if(S.day%30)continue;mark(S.day);if(S.people.some(p=>!p.alive))S.people=S.people.filter(p=>p.alive);/* others grow up in place of those who are gone */while(S.people.length<full){comes(R()<.5?'f':'m',(20+R()*40)*365|0)}if(!loreLeader()){elect(alive())}const L=S.lore;if(!Number.isFinite(L.fear)||L.fear<0||L.fear>100)o.holes++;o.fear=Math.max(o.fear,L.fear);if(L.case&&S.day-L.case.d>200)o.pastCase++;if(!o.save&&yearsOn()>1300)o.save=JSON.stringify(S)}}catch(e){o.thrown=String(e.stack).slice(0,400)}
judgement=J;note=n0;o.year=yearsOn();o.n=alive().length;o.lore=S.lore;o.know=S.know;o.texts=texts;o.yearOf=[S.lore.first,S.lore.read,S.lore.law,S.lore.end].map(d=>d&&Math.round((d-S.star.born)/365.25));o.census=worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;o.when=['wise','stars','witchlaw','witchend'].map(k=>S.when[k]);o.text=JSON.stringify(S);o}`);
if (a.thrown) console.error(a.thrown);
const L = a.lore, all = a.texts.map(t => t[1]), said = r => all.filter(t => r.test(t));
const mine = said(/charm|witch|hidden folk|the stars|long hair|comet|wart|horseshoe|bees of|toothache|blue lights|black dog|a hare |mushrooms|lead|gold|brass|accuses|guilty/i);
console.log('  First wise one ' + a.yearOf[0] + ', star reader ' + a.yearOf[1] + ', law ' + a.yearOf[2] + ', end ' + a.yearOf[3] + '. Tried ' + L.tried + ', let go ' + L.freed + ', sent away ' + L.sent + ', put to death ' + L.dead + ', in other towns ' + L.far + '. Comets ' + L.comets + ', readings right ' + L.right + ' of ' + L.said + ', most fear ' + Math.round(a.fear) + '.');
if (process.env.SHOW) console.log(mine.slice(0, 400).join('\n'));
check(!a.thrown && a.year >= 1760 && a.n > 40, 'the world lives through all of it');
check(a.yearOf[0] >= 400 && a.yearOf[1] >= 1000 && a.yearOf[2] >= 1430 && a.yearOf[3] >= 1690 && a.when.every(d => d > 0), 'everything comes in its own century, and the timeline knows the days');
check(!a.early && !a.leader && !a.quiet && !a.pastCase, 'trials only while the law stands, never of a leader, never on a holy day, and nobody waits for ever');
check(L.tried === L.freed + L.sent + L.dead && L.tried > 0 && L.dead < 25, 'every trial has an end');
check(a.census, 'nobody is lost or counted twice');
check(L.comets >= 12 && L.said > 10 && L.right > 0 && L.right < L.said, 'comets come back, and the star reader is sometimes wrong');
check(!a.holes, 'no broken numbers');
check(!mine.some(t => /undefined|NaN|null|\{|\ba (iron|a|e|o)\b/.test(t)) && !run('NOTYET').test(mine.filter(t => !/It is |A year/.test(t)).join('\n')) && !/promise/i.test(mine.join()), 'the words have no holes, and say nothing about Jesus or the promise');

console.log('Saving, mercy and what-ifs');
const b = run(`{const t=${JSON.stringify(a.text)};S=repair(JSON.parse(t));sum={};const once=JSON.stringify(S),same=JSON.stringify(repair(JSON.parse(once)))===once&&JSON.stringify(S.lore)===JSON.stringify(JSON.parse(t).lore);
/* a medieval world from before this, and one long past it */
const old=(x,y)=>{const o=JSON.parse(x);delete o.lore;for(const k of['wise','stars','witchlaw','witchend'])delete o.when[k];if(y)o.know.push('vaccine');S=repair(o);sum={};return S};
old(${JSON.stringify(a.save)});const f0=S.lore.first;let threw='';try{for(let i=0;i<900;i++)advance(1)}catch(e){threw=String(e)}const mid=f0===0&&S.lore.first>0;
old(t,1);const e0=eraNow(),kept=S.lore.end===1&&S.when.witchend===-1;try{for(let i=0;i<900;i++)advance(1)}catch(e){threw=String(e)}({same,mid,kept,threw,quiet:S.lore.tried===0&&!S.lore.wise})}`);
check(b.same, 'the world opens again just as it was');
check(!b.threw && b.mid && b.kept && b.quiet, 'an older medieval world gets all of this, and a later one keeps its history' + (b.threw ? ': ' + b.threw : ''));
if (a.mid) { const c = run(`{const t=${JSON.stringify(a.mid)},one=m=>{S=repair(JSON.parse(t));sum={};S.lore.mercy=m;S.lore.fear=100;const c=S.lore.case,p=byId(c.id),d=S.lore.dead+S.lore.sent;judgement(alive(),p,loreLeader());return S.lore.dead+S.lore.sent-d};let hard=0,soft=0;for(let i=0;i<30;i++){hard+=one(0);soft+=one(1)}
  S=repair(JSON.parse(t));sum={};const l=loreLeader(),dream=dreamsFor(l).includes('mercy');let cop='';keepPast=(s,n,x)=>{cop=x};for(let i=0;i<40&&!cop;i++){S=repair(JSON.parse(t));sum={};S.will.turns=[];S.lore.fear=100;judgement(alive(),byId(S.lore.case.id),loreLeader())}
  const q=S.will.turns.find(q=>q.k==='witch'),was=JSON.stringify(S.lore);let free=null;if(q){const W=whatIf(cop,q,'free');free=W.told.length>=0;while(W.step(200));}
  ({hard,soft,dream,q:!!q,same:JSON.stringify(S.lore)===was,free})}`);
  check(c.hard > 3 && c.soft === 0 && c.dream, 'a leader who has dreamed of mercy lets the accused go');
  check(c.q && c.free && c.same, 'a verdict can be played again as a what-if, and the real world stays as it was'); }
else check(false, 'a trial was seen');
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
