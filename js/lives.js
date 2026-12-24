/* One life at a time: each person's story from birth to death, who belongs to whom, what children learn from their elders,
   quarrels settled at the gate, prayer in the other towns, and stories that travel between them. No drawing.
   Nothing here speaks of Jesus, the feasts or the promise. They keep their own places. */

/* ---------- their story and their family ----------
   S.kin keeps a short record of everyone who lives in the valley or once did: name, sex, day of birth, day of death (0 while they live) and why, parents, partners,
   what happened to them as [day, kind, detail], and `at`, the town they live in (0 is the valley). Those long dead with no one left who descends from them are let go,
   except the first two, leaders and those who found something out (w). */
const ELDERS=3,NOTABLE=40,LONGEST=18; /* generations kept, how many well known people are never forgotten, and most entries in one story */
/* where someone went to live: another town, or (-1) the houses outside the old ones, where people are only counted */
const whereNow=r=>r.at===-1?'the new houses':(S.towns.find(t=>t.id===r.at)||{}).name||'another town';
function tie(p){const K=S.kin,r=K[p.id];if(r){r.n=p.name;return r}const n=K[p.id]={n:p.name,s:p.sex,b:S.day-p.age,d:0,c:'',p:(p.par||[]).slice(),m:[],e:[],at:0,j:''};
  /* born in another town: the names of the parents are kept, as far as anyone knows them */
  if(n.p.length&&!n.p.some(i=>K[i])){const q=n.p.map(i=>{for(const t of S.towns||[]){const f=t.folk.find(x=>x.id===i);if(f)return f.name}return''}).filter(Boolean);if(q.length)n.q=q}return n}
function happened(p,kind,x='',day=S.day){const r=tie(p),e=r.e;e.push([day,kind,x]);if('dlk'.includes(kind))r.w=1;
  /* a long life keeps what mattered most */if(e.length>LONGEST){const i=e.findIndex(q=>'ijqhnfxt'.includes(q[1]));e.splice(i<0?1:i,1)}return r}
/* an illness is only worth telling when it was a grave one */
function fellIll(p,k){if(k==='a broken bone'||k==='scurvy'||SICKNESS.includes(k)){if(!tie(p).e.some(q=>q[1]==='i'&&q[2]===k))happened(p,'i',k)}}
function ended(p,why){const r=tie(p);r.d=S.day;r.c=why}
/* once a month: whoever is new, moved, married, had a child or took up other work */
function keepRecords(){const K=S.kin,seen=new Set(),nameOfId=i=>(K[i]||{}).n||'';
  const look=(p,at,name)=>{const fresh=!K[p.id];if(fresh&&at)return;const r=tie(p);seen.add(String(p.id));
    if(fresh){if(p.par.length){for(const i of p.par)if(K[i])K[i].e.push([r.b,'c',[p.name,p.sex]])}else if(p.id>2)happened(p,'a')}
    if(r.at!==at){r.at=at;happened(p,'v',name)}
    if(p.mate&&!r.m.includes(p.mate)){r.m.push(p.mate);happened(p,'m',nameOfId(p.mate)||(byId(p.mate)||{}).name||'')}
    if(at)return;const job=adult(p)?p.job:'';if(job&&job!==r.j){r.j=job;if(job!=='gatherer'&&!r.e.some(q=>q[1]==='j'&&q[2]===job))happened(p,'j',job)}
    if(p.id===S.leader&&!r.l){r.l=1;happened(p,crowned()?'k':'l')}
    const s=S.shops.length&&shopOf(p)||S.firms.length&&ownFirm(p);if(s&&r.o!==s.id){r.o=s.id;happened(p,'o',s.name)}};
  for(const p of S.people)if(p.alive)look(p,0,S.place||'the valley');else seen.add(String(p.id));
  for(const t of S.towns)for(const p of t.folk)look(p,t.id,t.name);
  for(const i in K)if(!K[i].d&&!seen.has(i)&&!(K[i].at===-1&&S.day-K[i].b<72*365)){K[i].d=S.day;K[i].c=''}
  if(S.day%360<30)letGo()}
function letGo(){const K=S.kin,keep=new Set(['1','2']);let row=Object.keys(K).filter(i=>!K[i].d);for(let g=0;g<=ELDERS&&row.length;g++){for(const i of row)keep.add(i);row=[...new Set(row.flatMap(i=>K[i].p.map(String)))].filter(i=>K[i]&&!keep.has(i))}
  Object.keys(K).filter(i=>K[i].w&&K[i].d).sort((a,b)=>K[b].d-K[a].d).slice(0,NOTABLE).forEach(i=>keep.add(i));
  for(const i in K)if(!keep.has(i))delete K[i];else if(K[i].d&&!K[i].w&&S.day-K[i].d>40*365&&K[i].e.length>5){const e=K[i].e,q=e.filter(x=>!'ijqhnfxt'.includes(x[1]));K[i].e=(q.length>4?q:e).slice(0,5)}}
/* a life in sentences: [day, words] from the first to the last */
const TOLD={a:()=>'Came over the hills and asked to stay.',c:([n,s])=>'A '+(s==='f'?'daughter':'son')+' was born: '+n+'.',m:n=>n?'Chose '+n+' as partner, and was chosen.':'Found a partner.',
  j:k=>'Began to work as a '+JOB[k][0].toLowerCase()+'.',l:()=>'Was chosen to lead the people.',k:()=>'Was crowned.',o:n=>'Ran '+n+'.',v:n=>'Went to live in '+n+'.',d:n=>'Found out something nobody knew: '+n.toLowerCase()+'.',
  i:k=>k==='a broken bone'?'Broke a bone.':'Fell ill with '+k+'.',n:k=>'Sat with the sick through '+k+'.',h:n=>'Walked to '+n+' and back with a caravan.',y:n=>'Sailed far away on '+n+', and came home.',g:([k,n])=>'Learned the work of a '+JOB[k][0].toLowerCase()+(n?' from '+n:'')+'.',w:()=>'Learned to read and write.',z:([n,yes])=>yes?'Had a dream, and followed it: '+n.toLowerCase()+'.':'Had a dream, and let it go.',q:n=>'Stood at the gate in a quarrel with '+n+'.',
  b:()=>'Came of age, and sat with the grown people.',u:([n,got])=>'Went on a first hunt with '+n+(got?', and brought home a deer.':', and came home with nothing.'),f:n=>'Became close friends with '+n+'.',x:n=>'Fell out with '+n+', and they became rivals.',t:n=>'Made peace with '+n+'.',s:k=>'Tamed a wild '+k+'.'};
function storyOf(id){const r=S.kin[id];if(!r)return[];const own=r.p.map(i=>(S.kin[i]||{}).n).filter(Boolean),names=own.length?own:r.q||[],age=d=>Math.max(0,Math.floor((d-r.b)/365)),l=[];
  if(+id<=2&&!r.p.length)l.push([0,age(0),'Woke in this valley, with no one to teach them anything.']);else if(names.length||r.p.length)l.push([r.b,0,'Was born'+(names.length?' to '+listed(names):'')+'.']);
  /* a stranger with nothing else on record yet */if(!l.length&&!r.e.length)l.push([r.b,0,'Was born far away from here.']);
  for(const[d,k,x]of r.e.slice().sort((a,b)=>a[0]-b[0]))/* a child born after its father died is in the tree, not in his story */if(TOLD[k]&&!(r.d&&d>r.d))l.push([d,age(d),TOLD[k](x)]);
  if(r.d)l.push([r.d,age(r.d),r.c?'Died'+(r.c==='old age'?' of old age':r.c==='childbirth'?' in childbirth':r.c==='the war'?' in the war':r.c==='the sea'?' at sea':r.c==='a journey'?' on a journey into unknown land':r.c==='a witch trial'?' after a witch trial, having done nothing wrong':' of '+r.c)+'.':'Died'+(r.at?' in '+whereNow(r):'')+'.']);return l}
/* the people nearest to someone in the family: ids only */
function familyOf(id){id=+id;const K=S.kin,r=K[id];if(!r)return null;const all=Object.keys(K).map(Number),kids=i=>all.filter(j=>K[j].p.includes(i)),here=l=>[...new Set(l)].filter(i=>K[i]);
  const up=here(r.p),down=kids(id).sort((a,b)=>K[a].b-K[b].b);return{up,upper:here(up.flatMap(i=>K[i].p)),same:here(up.flatMap(kids)).filter(i=>i!==id).sort((a,b)=>K[a].b-K[b].b),with:here([...r.m,...down.flatMap(i=>K[i].p)]).filter(i=>i!==id),down,lower:here(down.flatMap(kids)).sort((a,b)=>K[a].b-K[b].b)}}

/* ---------- learning from the elders ----------
   A child from six years on learns a craft beside a grandparent, a parent or another elder. Reading and writing come with writing itself, and to nearly everyone once there is a school. */
const CRAFTS=['farmer','fisher','hunter','builder','healer','potter','weaver','smith','miner','trader','keeper'];
function lessons(live){if(!has('words'))return;const elders=live.filter(p=>p.alive&&p.age>=38*365&&CRAFTS.includes(p.job)),teacher=S.built.school&&live.some(p=>p.alive&&p.job==='teacher');
  for(const p of live){if(!p.alive||p.age<6*365||p.age>=18*365)continue;
    if(!p.lit&&has('writing')&&R()<(teacher?.035:p.par.some(i=>(byId(i)||{}).lit)?.02:live.some(q=>q.alive&&q.job==='keeper')?.003:0)){p.lit=1;happened(p,'w')}
    if(p.craft||p.age<9*365)continue;let e=p.elder&&byId(p.elder);
    if(!e||!e.alive||!CRAFTS.includes(e.job)){const own=[...p.gran,...p.par].map(byId).filter(q=>q&&q.alive&&CRAFTS.includes(q.job));e=own[0]||(elders.length&&R()<.2?pickOne(elders):null);p.elder=e?e.id:0;p.years=0}
    if(!e)continue;p.years=(p.years||0)+1;if(p.years>=36){p.craft=e.job;happened(p,'g',[e.job,e.name]);p.elder=p.years=0}}}
/* someone who learned the work as a child does it better */
const skill=p=>p.craft&&p.craft===p.job?1.15:1;
const readers=()=>{const a=S.people.filter(p=>p.alive&&p.age>=12*365);return a.length?a.filter(p=>p.lit).length/a.length:0};

/* ---------- quarrels, settled at the gate ----------
   The gate stands by itself, with benches on both sides. Nobody ever built a wall to go with it. */
const DISPUTE=[['a goat that ate a garden',1],['a borrowed tool that came back broken',1],['where one field ends and the next begins',0],['who may draw water first',0],['a dog that barks all night',0],['a pot that was not paid for',2],['wages for a day of work',2],['a tree that fell on a roof',1],['harsh words at the fire',0]];
function justice(live){if(!S.built.gate||live.length<25||R()>=(has('law')?.07:.09))return;const L=S.law,a=live.filter(p=>p.alive&&adult(p)&&!p.away&&p.health>40),lead=byId(S.leader),judge=lead&&lead.alive&&!lead.away?lead:a.slice().sort((x,y)=>y.age-x.age)[0],free=a.filter(p=>p!==judge);if(!judge||free.length<4)return;
  const x=pickOne(free),foe=R()<.6&&free.find(q=>q.id===rivalOf(x.id)),y=foe||pickOne(free.filter(q=>q!==x&&q.mate!==x.id&&!kin(q,x)));if(!y)return;const[what,kind]=pickOne(DISPUTE),fair=R()<(has('law')?.95:.45+S.trust/220);let end;
  if(!fair){end=x.name+' goes home angry, and says it was not fair';S.trust=clamp(S.trust-2,0,100)}
  else{S.trust=clamp(S.trust+1,0,100);if(kind===2&&S.money&&y.coins>=2){const c=Math.min(8,Math.floor(y.coins/2));y.coins-=c;x.coins+=c;end=y.name+' pays '+c+' '+S.money.coin+(c===1?'':'s')}else end=kind?pickOne([y.name+' will work three days for '+x.name,y.name+' makes good the damage']):pickOne(['they agree to share','both say they are sorry','they take turns from now on'])}
  getOn(x,y,fair?R()<.4?.9:-.4:-2.2);L.n++;L.fair+=fair?1:0;L.now={d:S.day+1,a:x.id,b:y.id,j:judge.id,what,end};happened(x,'q',y.name);happened(y,'q',x.name);
  const text=x.name+' and '+y.name+' bring a quarrel '+(has('factory')?'to the court':'to the gate')+': '+what+'. '+judge.name+' hears them both'+(has('law')?', and reads from the laws':'')+'. In the end '+end+'.';L.last=text;L.day=S.day;note(text)}

/* ---------- prayer in the other towns ----------
   Belief grows in families, and it grows in towns: a town where enough people believe builds a shrine of its own, and towns that meet on the road learn how the others pray. */
const faithful=t=>{const a=(t?t.folk:S.people.filter(p=>p.alive)).filter(p=>p.age>12*365&&p.bel>=0);return a.length?a.filter(p=>p.bel>55).length/a.length:0};
function townFaith(){if(!has('prayer'))return;for(const t of S.towns){if(!t.creed)continue;const f=faithful(t),tell=x=>{if(t.road)note('Word from '+t.name+': '+x)};
    if(!t.shrine&&t.folk.length>=18&&f>.25&&R()<.06){t.shrine=S.day;const k=t.folk.filter(p=>p.age>35*365).sort((a,b)=>b.bel-a.bel)[0];t.keeper=k?k.name:'';tell('they have built a shrine of their own'+(k?', and '+k.name+' keeps its stories':'')+'.')}
    if(t.shrine)for(const p of t.folk)if(p.bel>=0)p.bel=clamp(p.bel+.25,0,100);
    if(t.road&&t.creed!==S.creed&&R()<.003&&f<faithful(null)){t.creed=S.creed;tell('more and more of them now pray as we do.')}}}

/* ---------- stories that travel ----------
   What is told at one fire is carried to the next. Before there is writing it changes on the way, so two towns may tell the same story differently. */
function storiesTravel(){if(!has('stories'))return;for(const t of S.towns){const T=t.tales;
    if(t.led&&t.led[0]!==t.lead&&!T.some(x=>x.who===t.led[1]))T.push({id:S.nid++,k:'death',who:t.led[1],v:1,own:1});const l=t.folk.find(p=>p.id===t.lead);if(l)t.led=[l.id,l.name];
    if(!has('writing'))for(const x of T)if(x.v<3&&R()<.006)x.v++;if(R()<(t.road?.1:.02))carryTale(t);while(T.length>8)T.shift()}}
function carryTale(t){const T=t.tales,ours=S.tales.filter(x=>x.k!=='promise'&&!T.some(y=>y.id===x.id)),theirs=T.filter(x=>x.own&&!S.tales.some(y=>y.id===x.id)&&!x.went),other=T.find(x=>{const y=S.tales.find(y=>y.id===x.id);return y&&y.v!==x.v&&!x.said&&!has('writing')});
  if(other){other.said=1;note('In '+t.name+' they tell the story of '+taleName(other)+' in another way: “'+tellAs(other.k,other.v,other.who)+'”');return}
  if(theirs.length&&R()<.5){const x=theirs[0];x.went=1;const y={id:x.id,k:x.k,who:x.who,d:S.day,v:x.v,t:tellAs(x.k,x.v,x.who),from:t.name};S.tales.push(y);for(const p of S.people)if(p.alive&&p.age>5*365&&R()<.7)p.tales.push(y.id);note('Travellers from '+t.name+' tell a story by the fire that nobody here has heard: “'+y.t+'”');if(S.tales.length>12)dropTale(S.tales.find(q=>q.k!=='promise'&&q!==y));return}
  if(ours.length){const x=pickOne(ours);T.push({id:x.id,k:x.k,who:x.who,v:x.v});if(!S.told){S.told=1;note('The story of '+taleName(x)+' is now told by the fires of '+t.name+' too.')}}}
const toldIn=x=>S.towns.filter(t=>t.tales.some(y=>y.id===x.id)).map(t=>t.name);

/* what this file does each day, and what an older world still lacks */
function dailyLives(live){const d=S.day%30;if(d===6)keepRecords();if(d===11)lessons(live);if(d===16)justice(live);if(d===22)townFaith();if(d===26)storiesTravel()}
function repairLives(s,old){if(!s.kin){s.kin={};const was=S;S=s;
    for(const p of s.people){const r=tie(p);r.m=p.mate?[p.mate]:[];r.j=p.job||'';r.l=p.id===s.leader?1:0;if(!p.alive)r.d=s.day}
    for(const i in s.kin)for(const q of s.kin[i].p)if(s.kin[q])s.kin[q].e.push([s.kin[i].b,'c',[s.kin[i].n,s.kin[i].s]]);S=was}
  if(!s.law)s.law={n:0,fair:0,now:null,last:'',day:0};if(s.told==null)s.told=0;
  for(const p of s.people){if(p.craft==null)p.craft='';if(p.lit==null)p.lit=old&&s.built.school&&p.age>=12*365?1:0}
  for(const t of s.towns){if(!t.tales)t.tales=[];if(t.shrine==null){t.shrine=old&&t.creed&&t.folk.length>=18?s.day:0;t.keeper=''}}}
