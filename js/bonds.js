/* The people and each other: what each of them is like, friends and rivals, growing up, the short things they say at big moments,
   one household followed through the years, and a few lines each morning about the day before. No drawing.
   Nothing here may speak of Jesus, the birth, the feasts or the promise. On those days nobody says anything here (`hushed`). */

/* ---------- what someone is like ----------
   p.nat holds two words, the stronger one first. They come from the person's number and from the parents, never from chance, so an older world gets them too and always the same. */
const NATURE={brave:['Brave','brave','shy'],shy:['Shy','shy','brave'],funny:['Funny','funny','proud'],stubborn:['Stubborn','stubborn','calm'],kind:['Kind','kind','proud'],curious:['Curious','curious',''],calm:['Calm','calm','stubborn'],proud:['Proud','proud','kind']};
const NATURES=Object.keys(NATURE),dice=(id,k)=>hash(id|0,k,977);
function natureOf(p){if(p.nat)return p.nat;const from=(p.par||[]).map(i=>byId(i)||(S.kin[i]&&S.kin[i].t?{nat:S.kin[i].t}:null)).filter(q=>q&&q.nat);
  const a=from.length&&dice(p.id,1)<.45?from[Math.floor(dice(p.id,2)*from.length)].nat[0]:NATURES[Math.floor(dice(p.id,3)*NATURES.length)],l=NATURES.filter(n=>n!==a&&n!==NATURE[a][2]&&NATURE[n][2]!==a);
  p.nat=[a,l[Math.floor(dice(p.id,4)*l.length)]];const r=S.kin[p.id];if(r)r.t=p.nat;return p.nat}
const isLike=(p,n)=>natureOf(p).includes(n);
/* how strongly each of the two shows is each person's own */
const natureText=p=>{const[a,b]=natureOf(p);return NATURE[a][0]+[', and a little ',', and at times ',', but also '][Math.floor(dice(p.id,5)*3)]+NATURE[b][1]};

/* ---------- friends and rivals ----------
   S.ties holds [a, b, how they get on, 'f' friends, 'r' rivals or '', the day it was settled]. It grows with time spent together, and with quarrels. */
const FRIEND=4,RIVAL=-3,TIES=180;
const tieOf=(a,b)=>S.ties.find(t=>t[0]===a&&t[1]===b||t[0]===b&&t[1]===a);
const tiesOf=(id,k)=>S.ties.filter(t=>t[3]===k&&(t[0]===id||t[1]===id)).map(t=>t[0]===id?t[1]:t[0]);
const friendsOf=id=>tiesOf(id,'f'),rivalOf=id=>tiesOf(id,'r')[0]||0;
const family=(p,q)=>p.mate===q.id||kin(p,q);
/* how two people take to each other, before chance has its say */
function match(p,q){const a=natureOf(p),b=natureOf(q),both=n=>a.includes(n)&&b.includes(n),one=n=>a.includes(n)||b.includes(n);
  return.35+(p.job&&p.job===q.job?.35:0)+(a[0]===b[0]?.25:0)+(one('funny')?.3:0)+(one('kind')?.3:0)-(both('proud')?1.1:0)-(both('stubborn')?1.2:0)-(one('proud')&&one('stubborn')?.7:0)}
function getOn(p,q,by){if(!p||!q||p===q||p.mate===q.id)return;let t=tieOf(p.id,q.id);if(!t){t=[p.id,q.id,0,'',S.day];S.ties.push(t)}const was=t[3];t[2]=clamp(t[2]+by,-9,12);
  if(!was&&t[2]>=FRIEND&&friendsOf(p.id).length<3&&friendsOf(q.id).length<3)settleTie(t,'f',p,q);
  else if(!was&&t[2]<=RIVAL&&!rivalOf(p.id)&&!rivalOf(q.id))settleTie(t,'r',p,q);
  else if(was==='r'&&t[2]>-.5){t[3]='';t[4]=S.day;for(const[x,y]of[[p,q],[q,p]])happened(x,'t',y.name);const say=[p,q].sort((x,y)=>rank(y)-rank(x));tell(say[0],p.name+' and '+q.name+' have not spoken for a long time. Today they shake hands.')}
  else if(was==='f'&&t[2]<1){t[3]='';t[4]=S.day}}
function settleTie(t,k,p,q){t[3]=k;t[4]=S.day;happened(p,k==='f'?'f':'x',q.name);happened(q,k==='f'?'f':'x',p.name);const a=rank(p)>=rank(q)?p:q;
  if(tell(a,k==='f'?p.name+' and '+q.name+' have become close friends.':p.name+' and '+q.name+' cannot stand each other. Whatever one of them does, the other wants to do better.')&&R()<.5)speak(k==='f'?'friend':'rival',a,a===p?q:p)}
/* once a month: a few pairs who work side by side, or are of an age, get to know each other better, or worse */
function acquaint(live){const a=live.filter(p=>p.alive&&p.age>7*365&&!p.away);if(!has('words')||a.length<3)return;
  const alive=new Set(a.map(p=>p.id));for(const p of live)if(p.away)alive.add(p.id);S.ties=S.ties.filter(t=>alive.has(t[0])&&alive.has(t[1]));
  for(let i=Math.ceil(a.length/4);i>0;i--){const p=pickOne(a),known=[...tiesOf(p.id,'f'),...tiesOf(p.id,'r'),...tiesOf(p.id,'')],near=a.filter(q=>q!==p&&!family(p,q)&&(known.includes(q.id)?R()<.8:Math.abs(q.age-p.age)<9*365&&(R()<.1||adult(p)&&p.job===q.job)));
    if(!near.length)continue;const q=near.find(q=>known.includes(q.id)&&R()<.6)||pickOne(near),t=tieOf(p.id,q.id);getOn(p,q,match(p,q)+(R()-.5)*1.7-(t&&t[3]==='r'?.2:0))}
  /* those who hardly know each other are let go first */if(S.ties.length>TIES)S.ties=S.ties.sort((x,y)=>(y[3]?9:0)+Math.abs(y[2])-(x[3]?9:0)-Math.abs(x[2])).slice(0,TIES)}

/* ---------- growing up ----------
   p.grown adds up what is behind someone: 1 the first hunt, 2 the day they are counted among the grown, 4 the first marriage. */
function growUp(live){for(const p of live){if(!p.alive||p.away||p.age<14*365)continue;if(p.mate)p.grown|=4;
    if(!(p.grown&2)&&adult(p)){p.grown|=2;if(p.age<17*365){happened(p,'b');if(tell(p,p.name+' is sixteen, and sits with the grown people from today.')||p.id===S.leader)speak('grown',p);moment('grown',[p.id,...p.par],p.name+' comes of age')}}
    if(p.grown&1||p.age>19*365)continue;
    if(!has('spears')||has('factory')){if(p.age>18*365)p.grown|=1;continue}
    if(p.health<60||p.preg||R()>=.09)continue;const old=live.filter(q=>q.alive&&!q.away&&q!==p&&q.age>24*365&&q.health>50),e=old.find(q=>p.par.includes(q.id)&&q.job==='hunter')||old.find(q=>q.job==='hunter')||old.find(q=>p.par.includes(q.id));if(!e)continue;
    const got=R()<(isLike(p,'brave')?.7:.5);p.grown|=1;happened(p,'u',[e.name,got?1:0]);if(got)(S.store.Venison||(S.store.Venison={g:0})).g+=6000;
    tell(p,p.name+' goes on a first hunt with '+e.name+(got?', and comes home with a deer.':'. They come home with nothing but wet feet, and laugh about it.'));moment('hunt',[p.id,e.id],'The first hunt of '+p.name);if(live.length<=14||R()<.25)speak(got?'hunt':'miss',p)}}
/* two people of the valley marry. Called from pair() in js/life.js, also for other towns, where nothing is said. */
function married(a,b){if(!S.people.includes(a)||!S.people.includes(b))return;const first=!(a.grown&4)||!(b.grown&4);a.grown|=4;b.grown|=4;if(!first)return;moment('wedding',[a.id,b.id],a.name+' and '+b.name+' marry');if(S.day>30&&(rank(a)>30||rank(b)>30||tally().n<=14||R()<.12))speak('wedding',R()<.5?a:b,a)}

/* ---------- scenes worth seeing ----------
   What has just happened to someone, for js/keep.js to offer in slow motion. Not saved. */
let scenes=[];
function moment(k,ids,t){if(trying)return;scenes.push({k,ids:ids.filter(Boolean),t,hr:S.hr,s:S});if(scenes.length>6)scenes.shift()}

/* ---------- what they say ----------
   One short line at a big moment, from someone who was there. The first list is for everyone, the others for those who are like that. {n} is another person's name. */
const SAY={
  find:{all:['I did not look for it. It was just there.','Come and see! No, closer.','Now try it again, all of you.'],shy:['I found something. You can look, if you want.'],funny:['I was trying to do something else entirely.'],proud:['Remember who showed you this.'],stubborn:['You all said it would not work.'],curious:['And now I want to know what else there is.'],calm:['It took a while. Most good things do.']},
  lead:{all:['I will do what I can. I cannot do it alone.','Tell me when I am wrong. Tell me early.'],shy:['Are you sure you mean me?'],brave:['Then let us begin today.'],funny:['Too late to change your minds now.'],proud:['You have chosen well.'],kind:['Nobody eats last while I am here.'],stubborn:['I will not promise what I cannot keep.']},
  leave:{all:['There is good land out there. I have seen it from the ridge.','We are not leaving you. We are only going first.'],brave:['Somebody has to take the first step.'],funny:['At last, a house without your snoring.'],kind:['Our door will be open to every one of you.']},
  build:{all:['My hands hurt, and I do not mind at all.','Every one of us carried something for this.'],proud:['It will still stand when we are gone.'],funny:['Only one of the beams is crooked. Do not look up.'],stubborn:['We built the corner twice. Now it is right.'],calm:['Stone by stone. That is all it ever was.']},
  flood:{all:['I heard the water before I saw it.','We carried out the children first, and then the seed.'],brave:['I went back for the goats. Twice.'],calm:['Water goes down again. Wait for it.'],funny:['I always wanted to live by the lake.']},
  hunger:{all:['The children ask, and I have no answer for them.','We cut the last loaf very thin.'],kind:['I am not hungry. Give mine to the little ones.'],stubborn:['We have been hungry before. We are still here.']},
  fed:{all:['I had forgotten what it is to be full.','Tonight nobody counts the bread.'],funny:['I will never complain about porridge again. Until tomorrow.']},
  sickness:{all:['Keep the fire going, and keep the children away.','Every morning I count who is awake.'],brave:['Somebody has to sit with them. I will.'],kind:['Hold my hand. I am not going anywhere.'],shy:['I am frightened. I have not told anyone.']},
  well:{all:['The doors are open again. Listen to the noise!','We came through it. Not all of us, but we came through.'],calm:['Now we rest, and then we work.']},
  drought:{all:['The mud in the stream has cracked like old bread.','Every cloud goes somewhere else.'],stubborn:['Then we dig deeper.']},
  storm:{all:['The roof held. I did not think it would.','I have never heard the wind shout like that.'],brave:['I stood in the door and shouted back.'],shy:['I hid under the table until it was over.']},
  war:{all:['Nobody who has seen it speaks of it gladly.','I sharpened the blade and hoped not to need it.'],brave:['I am going. Look after my mother.'],kind:['They have children too.']},
  feud:{all:['They have put up tents across the river. I counted the fires.','All this over so little.'],brave:['Let them come and say it to my face.'],calm:['Somebody only has to say the first kind word.'],kind:['My sister lives over there.']},
  protest:{all:['I have never shouted so loud in my life.','I stood next to people I had never spoken to.','We only want to be heard.'],brave:['I carried the banner in front.'],shy:['I stood at the back. But I was there.'],proud:['They looked at us, and for once they looked down first.'],funny:['Nobody could read my sign. I shouted it instead.'],kind:['We brought soup for everyone, the guards too.'],stubborn:['I will come back tomorrow, and the day after.']},
  peace:{all:['I put the spear behind the door. May it rust there.','Now we can walk the road again.'],calm:['It could have ended a year ago.']},
  birth:{all:['So small, and already so loud.','Look at those hands.','I counted the fingers three times.'],funny:['My nose. Poor child.'],shy:['Can I hold the little one a moment longer?'],proud:['The finest child in the valley. Anyone can see it.'],calm:['Sleep now. The world can wait.']},
  wedding:{all:['I knew it before you did.','Whatever comes, we carry it together.'],shy:['I practised what to say, and forgot all of it.'],funny:['Somebody had to take pity on me.'],stubborn:['I asked three times. I would have asked ten.']},
  hunt:{all:['My heart was so loud, I thought the deer would hear it.','I did not think I could do it.'],brave:['Again tomorrow!'],shy:['Please do not make me tell it by the fire.'],proud:['One throw. Only one.']},
  miss:{all:['It looked at me, and I forgot to throw.','Next time I will wait longer.'],funny:['The deer won. I think it knew.']},
  grown:{all:['Yesterday I was told to go to bed.','Now they ask me what I think.'],shy:['I would rather sit at the back.'],curious:['Now I can finally ask everything.']},
  friend:{all:['With {n} the work is half as long.','{n} knows what I mean before I say it.'],shy:['I can talk to {n}. I cannot talk to everyone.'],funny:['{n} laughs at my jokes. That is all I ask.']},
  rival:{all:['If {n} says left, I go right.','Let {n} try to do it better.'],proud:['{n} has never beaten me at anything.'],calm:['I have nothing to say about {n}.']},
  death:{all:['The place by the fire is empty.','I still set out two bowls.','I tell the children how {n} used to laugh.'],calm:['{n} is not in pain any more.']}};
/* on the days that belong to the birth, the life of Christ and the feasts nobody speaks up here */
const hushed=()=>!!S.star.on||genna()||!!feast()||!!(S.log[0]&&S.log[0].holy);
let spoke={k:'',d:-99,s:null}; /* the last thing said, so that they do not all talk at once */
function speak(k,p,other){if(trying||!has('words')||!p||!p.alive||!adult(p)||!SAY[k]||hushed())return false;if(spoke.s===S&&S.day-spoke.d<4&&!['find','lead','leave','war','peace'].includes(k))return false;
  const can=l=>l.filter(t=>other||!t.includes('{n}')),unsaid=l=>l.filter(t=>!S.quotes.some(q=>q.w===t)),own=can(natureOf(p).flatMap(n=>SAY[k][n]||[])),every=can(SAY[k].all),mine=unsaid(own),rest=unsaid(every);
  const w=pickOne(mine.length&&(R()<.6||!rest.length)?mine:rest.length?rest:every);if(!w)return false;
  const t=w.split('{n}').join(other?other.name:'');spoke={k,d:S.day,s:S};S.quotes.push({d:S.day,id:p.id,n:p.name,k,t,w});if(S.quotes.length>24)S.quotes.shift();return true}
/* someone who was there: usually one of the better known, never a child */
const witness=()=>{const l=keyPeople(12).filter(p=>adult(p)&&!p.away&&!sickOf(p));return l.length?pickOne(l):null};

/* ---------- the family you follow ----------
   S.hearth is {id, n, d, ids}: the head of the house now, the name the family had when you began, the day you began, and everyone who ever lived in it.
   When the parents are gone the eldest child in the house goes on with it, then children who moved out, then grandchildren. */
const atHome=(p,all)=>{const m=p.mate&&all.find(q=>q.id===p.mate);return[p,...(m?[m]:[]),...all.filter(q=>q!==p&&q!==m&&!q.mate&&q.age<26*365&&q.par.some(i=>i===p.id||m&&i===m.id)).sort((a,b)=>b.age-a.age)]};
/* where someone lives now: [the person, everyone there, the town's id] */
function findOne(id){const p=S.people.find(p=>p.id===id&&p.alive);if(p)return[p,S.people.filter(q=>q.alive),0];for(const t of S.towns){const q=t.folk.find(q=>q.id===id);if(q)return[q,t.folk,t.id]}return null}
function followFamily(id){const f=findOne(id);if(!f)return false;const[p,all]=f;let head=p;/* a child still at home belongs to the house of the parents */if(!p.mate&&p.age<26*365)head=p.par.map(i=>all.find(q=>q.id===i)).filter(Boolean)[0]||p;
  const m=head.mate&&all.find(q=>q.id===head.mate);S.hearth={id:head.id,n:head.name+(m?' and '+m.name:''),d:S.day,gen:0,ids:atHome(head,all).map(q=>q.id)};return true}
function hearthNow(){const h=S.hearth;if(!h)return null;const f=findOne(h.id);if(!f)return{gone:1,home:[],out:[],at:0};const home=atHome(f[0],f[1]),ids=new Set(home.map(p=>p.id));
  return{gone:0,home,at:f[2],out:h.ids.filter(i=>!ids.has(i)).map(i=>findOne(i)).filter(Boolean).map(f=>f[0])}}
function keepHearth(){const h=S.hearth;if(!h)return;let f=findOne(h.id);
  if(!f){const K=S.kin,was=h.id,mate=((K[was]||{}).m||[]).slice().reverse().find(i=>findOne(i)),kids=i=>Object.keys(K).map(Number).filter(j=>K[j].p.includes(i)).sort((a,b)=>K[a].b-K[b].b),down=[...new Set(h.ids.filter(i=>K[i]&&(i===was||K[i].p.includes(was))).concat(was).flatMap(kids))];
    const next=mate||down.filter(i=>h.ids.includes(i)).find(i=>findOne(i))||down.find(i=>findOne(i))||down.flatMap(kids).find(i=>findOne(i))||h.ids.slice().reverse().find(i=>findOne(i));if(!next)return;h.id=next;f=findOne(next);if(next!==mate)h.gen++}
  /* in the first days nobody has a name yet */if(/^(The|A) /.test(h.n))h.n=f[0].name;
  for(const p of atHome(f[0],f[1]))if(!h.ids.includes(p.id))h.ids.push(p.id);
  /* a long line: only the last ones are needed */if(h.ids.length>90)h.ids=h.ids.slice(-90)}

/* ---------- each morning ----------
   S.eve gathers what happens in a day; at six it is closed and joins S.dawns, which keeps the last seven. */
const newEve=()=>({d:S.day,born:[],died:[],fresh:[],bad:[]});
function today(kind,t){const l=S.eve[kind];if(t&&!l.includes(t)&&l.length<12&&!(S.log[0]&&S.log[0].holy))l.push(t)}
const TROUBLE=['drought','storm','flood','hunger','sickness'];
/* called at the start of tale() in js/life.js, right after the news it belongs to */
function wentWrong(k){if(!TROUBLE.includes(k)||!S.log[0])return;today('bad',S.log[0].t.split('. ')[0].replace(/\.$/,''));speak(k,witness())}
function dawn(){const e=S.eve;e.to=S.day;e.n=S.people.filter(p=>p.alive).length;S.dawns.push(e);if(S.dawns.length>7)S.dawns.shift();S.eve=newEve()}
/* several mornings as one, and the words for it: [heading, lines] */
const dawnsSince=d=>{const l=S.dawns.filter(e=>e.to>d);return l.length?{d:l[0].d,to:l[l.length-1].to,n:l[l.length-1].n,...Object.fromEntries(['born','died','fresh','bad'].map(k=>[k,[...new Set(l.flatMap(e=>e[k]))]]))}:null};
const dawnLines=e=>[['Born',e.born],['Died',e.died],['New',e.fresh],['Went wrong',e.bad]].filter(r=>r[1].length);

function dailyBonds(live){const d=S.day%30,a=dateOf(S.day);if(a.m===7&&a.d===12&&S.built.field&&!S.built.power&&!S.fx.drought)moment('harvest',[],'The harvest is being brought in');if(d===4)acquaint(live);if(d===9||d===24)growUp(live);if(d===0){for(const p of live)natureOf(p);for(const t of S.towns)for(const p of t.folk)natureOf(p)}if(S.hearth&&(d%10===0||!findOne(S.hearth.id)))keepHearth()}
function repairBonds(s){const set=(k,v)=>{if(s[k]===undefined)s[k]=v};set('ties',[]);set('quotes',[]);set('hearth',null);set('dawns',[]);set('eve',{d:s.day,born:[],died:[],fresh:[],bad:[]});set('marks',[]);set('pins',{});
  /* whoever is already grown has all of it behind them */
  for(const p of s.people)if(p.grown==null)p.grown=(p.age>=16*365?3:0)|(p.mate?4:0)}
