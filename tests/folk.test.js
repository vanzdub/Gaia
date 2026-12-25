// The rules in js/lives.js and js/fortunes.js: stories, families, learning, quarrels, weather, sickness, flocks, metal, caravans, ships, festivals and old places.
// Usage: node tests/folk.test.js [seed]. It can run at the same time as life.test.js.
const fs = require('fs'), vm = require('vm'), path = require('path'), zlib = require('zlib');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const SEED = Number(process.argv[2]) || 4;
Object.assign(globalThis, { setSpeed() {}, SEED });
const run = code => vm.runInThisContext(code);
run('{let a=SEED;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}'
  + ['earthmap', 'terrain', 'life', 'christ', 'eras', 'firms', 'electric', 'modern', 'lives', 'fortunes', 'recovery', 'will', 'bonds', 'wander', 'strife', 'expand', 'lore'].map(f => read(f + '.js')).join('') + 'let home=null;const alive=()=>S.people.filter(p=>p.alive);');
let bad = 0;
const check = (ok, text) => { if (!ok) { bad++; console.error('  FAILED: ' + text); } else console.log('  ok: ' + text); };

console.log('A hundred and ten years');
const a = run(`{const texts=[],n0=note;note=function(t,ai){n0(t,ai);texts.push(t)};const out={wrong:0,holy:0,out:0,home:0,lostAway:0,sea:0,fests:{},festBad:0,most:0,holes:0,hurt:0};
/* a valley may die out in its first years. Then another begins. */
for(let k=0;k<20;k++){newWorld();/* some worlds are ready for the birth within these years. It has its own tests, so here it is held back. */S.star.pick='hold';texts.length=0;while(S.day<365*110&&!over()){advance(1);if(S.star.on)break;const f=festToday();if(f){out.fests[f]=(out.fests[f]||0)+1;const a=dateOf(S.day);if(a.m!==FESTS[f][0]||a.d!==FESTS[f][1]||genna()||feast()||S.plague||S.sky.lean)out.festBad++}
  for(const c of S.caravans)for(const i of c.who){const p=byId(i);if(p&&p.alive&&p.away!==c.id)out.lostAway++}for(const p of S.people)if(p.alive&&p.away>0&&!S.caravans.some(c=>c.id===p.away)&&!(S.seek.out&&S.seek.out.id===p.away))out.lostAway++;if(S.day%30===0&&[S.sky.soil,...Object.values(S.goods),...Object.values(S.store).map(s=>s.g),...alive().map(p=>p.health)].some(v=>!Number.isFinite(v)||v<0))out.holes++}if(S.day>=365*110)break}
note=n0;/* the records are kept once a month, so a stranger who has just come in is written down first */keepRecords();const K=S.kin,A=alive();out.n=A.length;out.kin=Object.keys(K).length;
out.told=A.every(p=>p.age<40||storyOf(p.id).length>0);out.order=Object.keys(K).every(i=>{const l=storyOf(i);return l.every((x,j)=>!j||x[0]>=l[j-1][0])});
out.ends=Object.keys(K).filter(i=>K[i].d).every(i=>storyOf(i).pop()[2].startsWith('Died'));out.deadAlive=Object.keys(K).filter(i=>K[i].d&&A.some(p=>p.id===+i)).length;
out.links=A.every(p=>{const f=familyOf(p.id);return !f||f.down.every(c=>K[c].p.includes(p.id))&&f.up.every(q=>familyOf(q).down.includes(p.id))&&!f.same.includes(p.id)});out.families=A.filter(p=>{const f=familyOf(p.id);return f&&f.up.length&&f.upper.length}).length;
out.crafts=A.filter(p=>p.craft).length;out.lit=readers();out.flocks=S.flocks.length;out.owners=new Set(S.flocks.map(f=>f.who)).size;out.mine=S.built.mine;out.gate=S.built.gate;out.metal=metalNow()[1];out.law=S.law;
out.shrines=S.towns.filter(t=>t.shrine).length;out.travelled=S.towns.reduce((n,t)=>n+t.tales.length,0);out.texts=texts.join('\\n');out.count=k=>0;delete out.count;out.census=worldPop()===S.census.base+S.census.born+S.census.came-S.census.died-S.census.out;out.text=JSON.stringify(S);out.star=S.star.on;out}`);
const said = r => (a.texts.match(r) || []).length;
console.log('  ' + a.n + ' people, ' + a.kin + ' lives on record. Floods ' + said(/climbs over/g) + ', droughts ' + said(/No rain has|has not rained/g) + ', hunger ' + said(/not enough to eat\. Every/g) + ', outbreaks ' + said(/They call it/g) + ', caravans ' + said(/set out for/g) + ', quarrels ' + a.law.n + ', wolves ' + said(/Wolves/g) + '.');
check(a.told && a.order && a.ends && !a.deadAlive, 'every life has a story, in order, and it ends when they die');
check(a.links && a.families > 5, 'families fit together: parents know their children and children their parents');
check(a.crafts > 5 && a.lit > .1 && a.lit <= 1, 'children learn crafts from elders and some learn to read (' + a.crafts + ' crafts, ' + Math.round(a.lit * 100) + ' of 100 can read)');
check(a.gate && a.law.n > 3 && a.law.fair <= a.law.n, 'a gate is built, and quarrels are settled there');
check(a.flocks > 0 && a.owners === a.flocks, 'families keep flocks, one flock to a family');
check(a.mine && a.metal !== 'Stone', 'ore is dug, and tools are no longer made of stone (' + a.metal + ')');
check(said(/set out for/g) > 3 && said(/ home from /g) > 3 && !a.lostAway, 'caravans go out and come home, and nobody is lost on the way');
check(a.census, 'nobody is lost or counted twice');
check(Object.keys(a.fests).length === 4 && !a.festBad, 'four festivals are kept on their days, never on a holy day or in a bad time');
check(a.travelled > 0 && a.shrines > 0, 'stories travel to other towns, and towns build shrines of their own');
check(said(/climbs over|has not rained|No rain has|never seen the lake/g) > 1, 'the weather brings floods and dry years');
check(!a.holes, 'no broken numbers');
check(!run('NOTYET').test(a.texts.split('\n').filter(t => !/^(The night|A new star)/.test(t)).join('\n')) && !/\ba (iron|a|e|o)\b|undefined|NaN|null/.test(a.texts), 'the new words say nothing about Jesus, and have no holes in them');
const kb = zlib.gzipSync(a.text).toString('base64').length / 1024;
check(kb < 160, 'the save stays well under the 256 KB the artifact can keep (' + Math.round(kb) + ' KB once squeezed)');

console.log('Saving');
const b = run(`{const t=${JSON.stringify(a.text)};S=repair(JSON.parse(t));sum={};/* towns get this field when the first kingdoms come */const was=JSON.parse(t);for(const x of was.towns)if(x.realm==null)x.realm=0;const same=JSON.stringify(S)===JSON.stringify(was);
/* a world from before all this */const o=JSON.parse(t);for(const k of['kin','law','told','sky','plague','ill','flocks','wool','caravans','ship','sailed','fest','fold','ruins','spots','quality'])delete o[k];for(const p of o.people)for(const k of['craft','lit','away','nurse','had','bad','elder','years'])delete p[k];for(const x of o.towns)for(const k of['tales','shrine','keeper','led'])delete x[k];delete o.built.gate;delete o.built.mine;delete o.goods.ore;o.know=o.know.filter(k=>k!=='bronze');
S=repair(o);sum={};const n=alive().length,bronze=has('bronze'),stories=alive().every(p=>S.kin[p.id]&&storyOf(p.id).length>0);let threw='';try{for(let i=0;i<500&&!S.star.on;i++)advance(1)}catch(e){threw=String(e)}({same,n,now:alive().length,bronze,stories,threw,q:S.quality,ok:Number.isFinite(S.goods.ore)&&S.built.gate>=0})}`);
check(b.same, 'the world opens again just as it was');
check(!b.threw && b.ok && b.bronze && b.stories && b.now > b.n * .7 && b.q === 'high', 'an older world opens, gets all of this and goes on' + (b.threw ? ': ' + b.threw : ''));

console.log('Quarrels and coins');
const c = run(`{S=repair(JSON.parse(${JSON.stringify(a.text)}));sum={};S.money={coin:'lumo'};for(const p of alive())p.coins=20;const all=()=>alive().reduce((s,p)=>s+p.coins,0),was=all();let paid=0;for(let i=0;i<4000;i++){justice(alive());if(/pays \\d/.test(S.law.last))paid++}({was,now:all(),paid,least:Math.min(...alive().map(p=>p.coins)),fair:S.law.fair/S.law.n})}`);
check(c.paid && c.was === c.now && c.least >= 0, 'a fine moves coins from one person to another, and none are made or lost');
check(c.fair > .4 && c.fair < 1, 'most quarrels end well, not all (' + Math.round(c.fair * 100) + ' of 100)');

console.log('Sickness');
const d = run(`{const go=care=>{let ill=0,dead=0,long=0;for(let k=0;k<10;k++){S=repair(JSON.parse(${JSON.stringify(a.text)}));sum={};S.star.pick='hold';S.plague=null;breakOut(alive());const q=S.plague;let i=0;for(;i<400&&S.plague;i++){if(!care)for(const p of S.people){p.nurse=0;if(p.job==='healer')p.job='gatherer';p.plan='gather';p.mind=S.hr}advance(1)}if(S.plague)long++;ill+=q.n;dead+=q.dead}return{ill,dead,long}};({care:go(true),none:go(false)})}`);
console.log('  With carers ' + d.care.ill + ' fell ill and ' + d.care.dead + ' died, in ten outbreaks. Without, ' + d.none.ill + ' and ' + d.none.dead + '.');
check(!d.care.long && !d.none.long && d.care.ill > 20, 'a sickness spreads, and it ends');
check(d.none.dead / d.none.ill > d.care.dead / d.care.ill && d.care.dead / d.care.ill < .2, 'those who sit with the sick save lives');

console.log('Water, hunger and old places');
const e = run(`{const fresh=()=>{S=repair(JSON.parse(${JSON.stringify(a.text)}));sum={};S.star.pick='hold'};fresh();const f0=Object.values(S.store).reduce((s,x)=>s+x.g,0);flood(alive());const f1=Object.values(S.store).reduce((s,x)=>s+x.g,0);
fresh();for(const k in S.store)S.store[k].g=0;const n0=alive().length;let lean=0,i=0;for(;i<500;i++){if(!lean)for(const k in S.store)S.store[k].g=Math.min(S.store[k].g,50);advance(1);if(S.sky.lean)lean=1;else if(lean)break}const n1=alive().length;
fresh();S.day+=365*200;S.clock=S.day;S.ruins=[{n:'Old Fold',by:'Someone',d:900,q:0,e:9000,why:'the flood',seen:0,dug:[]}];if(!has('school'))S.know.push('school');for(let i=0;i<30000;i++){S.day+=30;digs(alive());if(S.ruins.length>1&&S.ruins.every(r=>r.dug.length>=4))break}
({f0,f1,lean,over:lean&&i<500,n0,n1,dug:S.ruins.map(r=>[r.n,...r.dug])})}`);
check(e.f1 < e.f0 && e.f1 > e.f0 * .2, 'a flood takes part of the food, never all of it');
check(e.over && e.n1 > e.n0 * .6, 'hunger is noticed, and it passes (' + e.n0 + ' people before, ' + e.n1 + ' after)');
check(e.dug.length === 2 && e.dug.every(r => r.length === 5) && !/undefined|\ba [aeiou]/.test(JSON.stringify(e.dug)), 'old places are found, and tell what happened there: ' + e.dug[0].slice(1, 3).join('; '));
console.log('Natures, friends, families and mornings');
const f = run(`{S=repair(JSON.parse(${JSON.stringify(a.text)}));sum={};S.star.pick='hold';const o={ties:0,most:0,rivals:0,near:0,loud:0,dawns:0,quotes:0,moved:[],beds:0,herds:0,tame:0,wild:0,holy:0,odd:0};
const A=alive();o.nat=A.every(p=>{const n=natureOf(p),again=natureOf({...p,nat:undefined});return n.length===2&&n[0]!==n[1]&&NATURE[n[0]][2]!==n[1]&&(p.par.length||again.join()===n.join())});
const head=A.filter(p=>p.mate&&A.some(c=>c.par.includes(p.id)))[0];followFamily(head.id);const first=S.hearth.id;let n=S.river.n,last=0;const say=speak;speak=(k,p,q)=>{const was=S.quotes.length?S.quotes[S.quotes.length-1]:null,r=say(k,p,q);if(r&&hushed())o.loud++;if(r)o.said=(o.said||0)+1;return r};
for(let y=0;y<75*365&&!over()&&!S.star.on;y++){advance(1);if(S.river.n!==n){o.moved.push((S.day-(last||S.day))/365);last=S.day;n=S.river.n}if(S.day%30)continue;const F={},V={};for(const t of S.ties){const p=byId(t[0]),q=byId(t[1]);if(t[3]==='f')for(const i of[t[0],t[1]])F[i]=(F[i]||0)+1;if(t[3]==='r')for(const i of[t[0],t[1]])V[i]=(V[i]||0)+1;if(!Number.isFinite(t[2]))o.odd++;if(t[3]&&p&&q&&p.par.includes(q.id))o.near++}
  o.ties=Math.max(o.ties,S.ties.length);o.most=Math.max(o.most,0,...Object.values(F));o.rivals=Math.max(o.rivals,0,...Object.values(V));o.dawns=Math.max(o.dawns,S.dawns.length);o.quotes=Math.max(o.quotes,S.quotes.length);o.beds=Math.max(o.beds,S.river.was.length);o.tame=Math.max(o.tame,S.tame.length);o.herds=Math.max(o.herds,S.herds.length);for(const x of S.tame){const p=byId(x.who);if(!p)o.wild++}if(NOTYET.test(JSON.stringify([S.dawns,S.quotes])))o.holy++}
speak=say;o.gen=S.hearth.gen;o.home=hearthNow().gone;o.other=S.hearth.id!==first;o.kin=S.hearth.ids.length;o.friends=S.ties.filter(t=>t[3]==='f').length;o.lines=Object.values(SAY).flatMap(x=>Object.values(x).flat()).join('\\n');o.kinds=Object.values(SAY).every(x=>x.all.length&&Object.keys(x).every(k=>k==='all'||NATURE[k]));o.same=JSON.stringify(repair(JSON.parse(JSON.stringify(S))))===JSON.stringify(S);
S.log[0].holy=1;o.hush=[...Array(40)].every(()=>!speak('find',alive().find(adult)));o}`);
check(f.nat, 'everyone has two natures that go together, always the same ones');
check(f.friends > 3 && f.most <= 3 && f.rivals <= 1 && !f.near && !f.odd && f.ties <= 185, 'friends and rivals: at most three friends and one rival each, never parent and child (' + f.friends + ' friendships)');
check(f.said > 10 && f.quotes <= 24 && f.kinds && !f.loud && f.hush, 'they speak up now and then (' + f.said + ' times), and never on a holy day');
check(!f.holy && !run('NOTYET').test(f.lines) && !/promise(?! what)|\b(god|pray|christmas)\b/i.test(f.lines), 'nothing they say, and no morning, speaks of Jesus, the feasts or the promise');
check(f.dawns === 7, 'the last seven mornings are kept');
check(f.other && f.gen > 0 && !f.home, 'a followed family goes on with the children (' + (f.gen + 1) + ' generations, ' + f.kin + ' people)');
check(f.moved.length && f.moved.slice(1).every(y => y >= 20 && y < 50) && f.beds <= 2, 'the river moves every few decades, and two old beds are kept');
check(f.herds > 0 && f.herds <= 4 && f.tame > 0 && f.tame <= 18, 'wild herds wander, and some animals are tamed (' + f.tame + ' at most)');
check(f.same, 'and the world opens again just as it was');
const w1 = run(`{newWorld();followFamily(S.people[0].id);scenes=[];const t=JSON.parse(JSON.stringify(S));for(const k of['ties','quotes','hearth','dawns','eve','marks','pins','herds','tame','seen','turned','river'])delete t[k];for(const p of t.people){delete p.grown;delete p.nat}S=repair(t);let threw='';try{advance(400)}catch(e){threw=String(e)}({threw,ok:S.ties&&S.river&&S.pins&&S.marks.length===0&&S.herds.length>0,grown:S.people[0].grown})}`);
check(!w1.threw && w1.ok && w1.grown >= 3, 'a world from before all this opens and goes on' + (w1.threw ? ': ' + w1.threw : ''));

console.log('Places and keys');
{ const src = read('keep.js'), get = n => run('(' + src.match(new RegExp('(?:const |,)' + n + '=(\\[\\[[^\\n]*?\\]\\]);'))[1] + ')'), places = get('HOLYPLACE'), life = run('LIFE');
  check(places.length === 8 && places.every(p => { const s = life.find(l => l.name === p[1]); return s && (s.t + s.name).includes(p[0]) }), 'every place on the painted map is named in the words of its scene');
  const codes = [...src.slice(src.indexOf('const KEYS='), src.indexOf('function openKeys')).matchAll(/\['((?:Key|Digit)\w|Space)','/g)].map(m => m[1]); check(codes.length > 18 && new Set(codes).size === codes.length && !codes.some(k => /Key[WASD]$/.test(k)), 'every key does one thing, and none of them is for walking (' + codes.length + ' keys)');
  const names = {}; let twice = []; for (const f of fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/js\/\w+\.js/g)) for (const m of fs.readFileSync(path.join(__dirname, '..', f), 'utf8').matchAll(/^(?:async )?(?:function\*?|const|let|class) +([A-Za-z_$][\w$]*)/gm)) { if (names[m[1]]) twice.push(m[1]); names[m[1]] = f } check(!twice.length, 'no two files use the same name' + (twice.length ? ': ' + twice.join() : '')) }
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
