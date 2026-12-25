/* Charms, omens and the fear of witches, as people really believed in them. No drawing.
   Nobody here has any power: herbs help as they always did (js/life.js), a charm only comforts, and no charm, star or curse ever changes a number.
   From about the year 400 after the birth there is someone the others go to for herbs and charms, later also a star reader and an alchemist, until medicine takes their place.
   For most of that time talk of witches is waved away. About 1430 a law makes it a crime, and people are tried for it, more when times are hard. Around 1700 it ends.
   Trials are told plainly in the journal and never shown. Nothing here may speak of Jesus, the feasts or the promise, and nothing happens on those days (`hushed`). */

/* S.lore: wise, stars and gold are the ids of those three people (0 is nobody), was the name of the last wise one, first and read the days the first wise one and the first star reader began,
   fear from 0 to 100, law and end the days the law came and went, case the accusation being heard {id, by, why, d, heard}, mercy 1 when the leader has dreamed of it,
   tried, freed, sent and dead what came of it all, names those who died, fore what the star reader has said {d, good}, said and right how often, comet the day of the next one. */
const LOREAGE={wise:400,stars:1000,gold:1080,law:1430,doubt:1690};
const ROLE={wise:p=>p.sex==='f'?'Wise woman':'Wise man',stars:()=>'Star reader',gold:()=>'Alchemist'};
const charmTime=()=>yearsOn()>=LOREAGE.wise&&has('village')&&has('herbs')&&!has('vaccine');
const loreKind=p=>S.lore?Object.keys(ROLE).find(k=>S.lore[k]===p.id)||'':'';
const roleOf=p=>{const k=loreKind(p);return k?ROLE[k](p):''};
const loreOne=k=>{const p=S.lore&&byId(S.lore[k]);return p&&p.alive?p:null};
const trialTime=()=>!!S.lore.law&&!S.lore.end;

Object.assign(TOLD,{e:k=>({wise:'Became the one people go to for herbs and charms.',stars:'Began to read the stars for others.',gold:'Set out to turn lead into gold.'})[k],
  p:k=>k==='free'?'Was accused of witchcraft, and let go.':k==='sent'?'Was called a witch, and sent away.':'Was called a witch, though nobody here ever was one.'});
Object.assign(SAY,{
  charm:{all:['I do not know if it helps. I sleep better with it.','My grandmother wore one just like it.'],curious:['What is inside the little bag? Nobody will tell me.'],stubborn:['It was the herbs, not the words.'],funny:['It smells so bad that every illness runs away.']},
  comet:{all:['I pulled the blanket over my head, and looked anyway.','It was there again last night, with its long hair.'],brave:['It is a light. A light has never bitten anyone.'],curious:['I want to know where it goes.'],calm:['It will pass. It does not even know we are here.']},
  accused:{all:['Yesterday they greeted me. Today they cross the road.','I gave them herbs when they were ill.'],stubborn:['I will not say I did what I did not do.'],shy:['I do not know what they want me to say.']},
  cleared:{all:['They let me go. Nobody will look at me.','I only want to go home.'],kind:['I am not angry. They were afraid.']},
  after:{all:['We were afraid, and we called it justice.','I said nothing that day. I think of it every night.'],kind:['I should have stood beside {n}.']}});

/* ---------- small things that happen ----------
   {w} is the wise one, {a} someone who comes, {b} another. The first three are close to ones that are written down in old books, and so are the bean pod and the word that gets shorter. */
const CHARMS=[
  'The bees of {a} swarm. {w} throws a handful of earth over them and says: sit down, brave ones, and do not fly to the wood. The bees settle. They often do.',
  '{a} has a sudden stabbing pain. People say the hidden folk have shot an arrow that nobody can see. {w} boils nettle, plantain and feverfew in butter, and rubs it in.',
  'The field of {a} grows badly. Before sunrise {w} cuts a piece of turf from each corner, pours milk and honey on it, and puts it back.',
  '{a} has a toothache. {w} ties a knotted thread round the wrist and says a few words over it. The tooth still hurts, but {a} is less afraid.',
  '{a} has lost a ring. {w} hangs a sieve from a pair of shears and says one name after another. It turns at none of them. The ring is found under the bed.',
  '{a} asks for a charm to win the heart of {b}. {w} says: wash your face, and talk to them.',
  '{a} rubs a wart with a bean pod and buries the pod. {w} says that the wart will go when the pod is gone. It takes four months.',
  '{a} hangs a horseshoe over the door and a twig of rowan over the cradle. {w} says that nothing bad will pass them.',
  'The child of a neighbour cannot sleep. {w} sews lavender and a small stone with a hole in it into a bag. {a} carries it over at dusk.',
  'The butter of {a} will not come, however long the churn is turned. {w} says to put a silver coin in it. {a} has no silver, and turns it until dark. It comes.',
  '{a} walks to {w} with a cough that will not end. {w} gives thyme and honey, and nine words to say over the cup. {a} forgets the words, and gets better.',
  '{a} pulls a mandrake for {w}. People say that the root screams. {a} stops both ears with wax, and hears nothing.',
  '{a} dreamed of falling teeth three nights in a row, and asks {w} what it means. {w} says it means that {a} eats too late.',
  'A wolf has been seen near the flock. {w} ties a knot in a red thread for {a}, to tie its mouth. The wolf goes elsewhere. Two men with dogs were out that night as well.',
  '{a} is afraid of the evil eye, and wears a blue bead from {w}. A week later half of the valley wears one.',
  'On the shortest night {w} gathers mugwort and yarrow while the dew is on them. {a} carries the basket, and is not allowed to speak.',
  '{a} has a fever. {w} brews willow bark, and writes a word on a leaf that gets shorter with every line. {a} is up again in three days.'];
const RUMOURS=[
  '{a} saw small blue lights over the wet ground by the lake last night. They moved away when {a} came nearer.',
  '{a} says a black dog as big as a calf walked beside the road all the way home, and made no sound.',
  '{a} swears that a hare stopped, sat up and looked back like a person who had forgotten something.',
  '{a} heard a bell from under the lake at midnight. {b} says it was a goat.',
  'The milk of {a} turned sour three days in a row. Some whisper that the hidden folk are angry. {b} says the jug was dirty.',
  '{a} found a ring of mushrooms on the grass and walked around it, not through it. So did everyone after that.',
  '{a} met a stranger at dusk who asked for the way to a town that nobody has heard of. There were no footprints. It had not rained, says {b}.',
  '{a} says that the old stones on the hill are never the same number twice. {b} went up and counted eleven. {a} counted twelve.',
  '{a} hears footsteps on the roof at night. {b} climbs up, and finds an owl.',
  'A calf is born with a white star on its head. {a} says it means luck. {b} says it means a calf.',
  '{a} will not cut the lone thorn tree by the field. It belongs to the hidden folk, and everyone ploughs around it.'];
const GOLDEN=['{w} melts lead with sulphur for nine days. At the end it is still lead.','{w} finds no gold, but a red that does not wash out. The weavers are delighted.','There is a loud bang, and a hole in the roof of {w}. Nobody is hurt. It was not gold.','{w} heats a clear water that burns with a blue flame. It is no gold, but it cleans a wound.','{w} shows a small yellow lump to everyone. The smith bites it. It is brass.'];
const fillIn=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>o[k].name);
function smallMagic(live){const L=S.lore,w=loreOne('wise'),a=live.filter(p=>adult(p)&&!p.away&&!loreKind(p)&&p.id!==S.leader);if(a.length<4)return;const x=pickOne(a),b=pickOne(a.filter(q=>q!==x&&q.mate!==x.id&&!kin(q,x)))||a.find(q=>q!==x);
  if(w&&!w.away&&R()<.04){const l=CHARMS.filter(t=>!L.told.includes(t)&&(!t.includes('win the heart')||!x.mate&&!b.mate&&x.sex!==b.sex)&&(!t.includes('field')||x.job==='farmer')),t=pickOne(l);recall(t);note(fillIn(t,{w,a:x,b}));speak('charm',x);return}
  if(R()<.02){const l=RUMOURS.filter(t=>!L.told.includes(t));if(l.length){const t=pickOne(l);recall(t);note(fillIn(t,{a:x,b}))}return}
  const g=loreOne('gold');if(g&&!g.away&&R()<.02){const l=GOLDEN.filter(t=>!L.told.includes(t));if(l.length){const t=pickOne(l);recall(t);note(fillIn(t,{w:g}))}}}
/* not the same thing twice in a row */
function recall(t){const l=S.lore.told;l.push(t);if(l.length>9)l.shift()}

/* ---------- the three of them ---------- */
function loreRoles(live){const L=S.lore,y=yearsOn(),free=live.filter(p=>adult(p)&&!p.away&&p.id!==S.leader&&p.health>40&&!loreKind(p)&&!(L.case&&L.case.id===p.id)&&p.job!=='soldier'),best=f=>free.map(p=>[f(p)+R()*2,p]).sort((a,b)=>b[0]-a[0])[0];
  for(const k in ROLE){if(L[k]&&!loreOne(k))L[k]=0;if(!charmTime()){L[k]=0;continue}if(L[k]||y<LOREAGE[k]||live.length<20||R()>=.2)continue;
    const g=k==='wise'?best(p=>p.age<34*365?-9:(p.job==='healer'?3:0)+(p.craft==='healer'?2:0)+(p.sex==='f'?1.5:0)+(isLike(p,'kind')?.7:0)):best(p=>p.age<24*365?-9:(isLike(p,'curious')?2.5:0)+(p.lit?2:0)+(k==='gold'&&p.job==='smith'?1.5:0));
    if(!g||g[0]<-4)continue;const p=g[1];L[k]=p.id;happened(p,'e',k);
    if(k==='wise'){if(!L.first){L.first=S.day;great('More and more people walk out to the last house, where '+p.name+' lives. '+(p.sex==='f'?'She':'He')+' knows every herb, and says a few old words over them. Some believe in the words, some only in the herbs.')}else note('People now go to '+p.name+' for herbs and charms'+(L.was?', as they once went to '+L.was:'')+'.');L.was=p.name}
    else if(k==='stars'){if(!L.read){L.read=S.day;great(p.name+' writes down where the stars stand each night, and says that they tell what will come.')}else note(p.name+' now reads the stars for whoever asks.')}
    else note(p.name+' builds a small furnace and buys all the lead in the market. Lead, says '+p.name+', is only gold that is not finished yet.')}}
/* what the star reader says about the year to come, and what came of it. It is right about as often as a coin. */
const troubleSince=d=>S.sky.bad>=d||S.ill>=d||!!S.sky.lean||S.scars.some(x=>x.p===0&&x.d>=d)||!!S.woe&&S.woe.d>=d;
function starReading(){const L=S.lore,p=loreOne('stars'),f=L.fore;if(f){if(S.day-f.d<365)return;L.fore=null;const bad=troubleSince(f.d),right=f.good!==bad;L.said++;if(right)L.right++;if(p)note(right?'The year went as '+p.name+' had read in the stars. Everyone remembers that.':p.name+' had read '+(f.good?'a good year':'a hard year')+' in the stars. It was '+(bad?'a hard one':'a good one')+'. '+p.name+' says a cloud was in the way.');return}
  if(!p||p.away||R()>=.012)return;L.fore={d:S.day,good:R()<.5};note(p.name+' reads the stars'+(crowned()&&loreLeader()?' for '+loreLeader().name:'')+' and sees '+(L.fore.good?'a good year: full barns and quiet roads.':'a hard year: empty barns, or a sickness.'))}
const loreLeader=()=>{const l=byId(S.leader);return l&&l.alive?l:null};
/* a comet, about every 76 years. S.fx.comet is how many nights it can still be seen. */
function comet(){const L=S.lore;if(!L.comet)L.comet=S.day+Math.floor((1+R()*5)*365);if(S.day<L.comet||hushed()||spared()||S.fx.sign||S.fx.storm||S.fx.rain)return;L.comet=S.day+Math.floor((74+R()*5)*365);S.fx.comet=45;L.comets++;
  if(yearsOn()>1750){note(L.comets>1?'The comet is back, in the very year that had been worked out for it. People stand in the street and wave.':'A comet stands in the night sky. People stand in the street and look up.');return}
  if(charmTime())L.fear=clamp(L.fear+14,0,100);const p=loreOne('stars');great('A star with long hair stands in the night sky, and everyone is afraid of it. Some say it means war, others a hard winter.'+(p?' '+p.name+' has drawn it on a page, and says nothing.':''));speak('comet',witness())}

/* ---------- fear, and what comes of it ---------- */
const WHYWITCH={plague:'of bringing the sickness',dry:'of keeping the rain away',lean:'of spoiling the harvest',storm:'of calling the storm'},WHYSMALL=['of making a cow fall ill','of turning the milk sour','of looking at a child, who then fell ill','of talking to a hare','of knowing too much about herbs'];
function fearOf(){const L=S.lore,fx=S.fx;L.fear=clamp(L.fear*.95+(S.plague?S.plague.big?14:8:0)+(S.sky.lean?8:0)+(fx.drought?4:0)+(fx.storm?2:0)+(fighting(S.realm)?1.5:0)+(S.woe?1:0),0,100)}
/* who may be named: never a leader, someone expecting a child, or a parent of a small one */
const mayBeNamed=(p,live)=>adult(p)&&!p.away&&!(p.preg>0)&&p.id!==S.leader&&!live.some(c=>c.age<4*365&&c.par.includes(p.id));
function accuse(live){const L=S.lore,l=live.filter(p=>mayBeNamed(p,live));if(l.length<12||!loreLeader())return;
  /* those who live alone, are old, know herbs, or have an enemy are named first. In most places more women than men were. */
  const w=l.map(p=>[(p.sex==='f'?2.4:1)*(loreKind(p)==='wise'?4:loreKind(p)?1.6:1)*(p.age>50*365?1.7:1)*(p.job==='healer'?1.6:1)*(rivalOf(p.id)?2.4:1)*(p.mate?1:1.5)*(friendsOf(p.id).length?1:1.4),p]);let k=R()*w.reduce((s,x)=>s+x[0],0);const x=w.find(q=>(k-=q[0])<0)||w[0],p=x[1];
  const foe=byId(rivalOf(p.id)),a=foe&&foe.alive&&adult(foe)&&!foe.away?foe:pickOne(live.filter(q=>adult(q)&&!q.away&&q!==p&&q.mate!==p.id&&!kin(p,q)&&q.id!==S.leader&&!friendsOf(p.id).includes(q.id)));if(!a)return;
  const why=S.plague?WHYWITCH.plague:S.fx.drought?WHYWITCH.dry:S.sky.lean?WHYWITCH.lean:S.fx.storm?WHYWITCH.storm:pickOne(WHYSMALL);
  if(!trialTime()){note(a.name+' accuses '+p.name+' '+why+'. '+loreLeader().name+' says that no one can do such a thing, and sends '+a.name+' home.');getOn(a,p,-1.5);return}
  L.case={id:p.id,by:a.id,why,d:S.day,heard:0};L.mercy=0;urgent=true;great(a.name+' accuses '+p.name+' of witchcraft, '+why+'. '+loreLeader().name+' will hear it in three weeks.');speak('accused',p);getOn(a,p,-3)}
/* the hearing stands on one day, and the judgement comes on the next */
function hearing(live){const L=S.lore,c=L.case;if(!c||S.day-c.d<21||hushed()||spared()||festToday())return;const p=live.find(q=>q.id===c.id),j=loreLeader();
  if(!p){L.case=null;L.mercy=0;return}if(!j||j===p||j.away||p.away)return;
  if(!c.heard){c.heard=S.day;const a=byId(c.by);S.law.now={d:S.day,a:a&&a.alive?a.id:0,b:p.id,j:j.id,what:'a charge of witchcraft',end:''};return}
  if(S.day>c.heard)judgement(live,p,j)}
function harsh(p,j){const L=S.lore;return L.mercy||!trialTime()?0:clamp(.42+L.fear*.004-friendsOf(p.id).length*.1-(isLike(j,'kind')?.12:0)-(isLike(j,'calm')?.05:0)+(isLike(j,'stubborn')?.06:0)-(yearsOn()>1650?.2:0),.06,.85)}
function judgement(live,p,j){const L=S.lore,why=L.case.why,by=byId(L.case.by),friends=friendsOf(p.id).map(byId).filter(q=>q&&q.alive&&!q.away),guilty=R()<harsh(p,j);
  if(!guilty){L.case=null;L.tried++;L.freed++;happened(p,'p','free');
    great(p.name+' was accused '+why+'. '+(L.mercy?j.name+' has slept badly, and lets '+p.name+' go. Nobody, says '+j.name+', can do such things.':friends.length?friends[0].name+' stands up and speaks for '+p.name+', and '+j.name+' lets '+p.name+' go.':j.name+' finds no proof, and lets '+p.name+' go.'));L.mercy=0;L.fear*=.8;speak('cleared',p);return}
  crossroads('witch',p.name+' was found guilty of witchcraft',[['free',p.name+' is let go']]);L.case=null;L.mercy=0;L.tried++;urgent=true;
  const t=pickOne(S.towns.filter(t=>t.road&&!t.woe&&t.folk.length<capOf(t)-8)),who=household(p,live);
  if(t&&R()<.5&&who.every(q=>q.id!==S.leader&&!q.away&&!(q.preg>0))){L.sent++;happened(p,'p','sent');great(j.name+' finds '+p.name+' guilty '+why+', and sends '+p.name+' away. '+(who.length>1?'The family packs what it can carry and walks':(p.sex==='f'?'She':'He')+' walks')+' to '+t.name+'. There was never any magic.');moveOut(who,t);L.fear*=.7;return}
  L.dead++;const r=happened(p,'p','dead');r.w=1;die(p,'a witch trial');L.names.push(p.name);if(L.names.length>12)L.names.shift();L.fear*=.55;S.trust=clamp(S.trust-4,0,100);
  great(p.name+' is found guilty '+why+', and is put to death. '+p.name+' had done nothing. '+(friends.length?friends[0].name+' does not come to the fire that evening.':by&&by.alive?by.name+' does not sleep that night.':'It is very quiet in the valley that evening.'));const s=friends[0]||witness();speak('after',s,p)}
/* what is heard of the other towns, where the same thing happens to real people of theirs */
function elsewhere(){for(const t of S.towns){if(t.woe||t.folk.length<30||R()>=.0008)continue;const l=t.folk.filter(p=>adult(p)&&!(p.preg>0)&&p.id!==t.lead&&!t.folk.some(c=>c.age<4*365&&c.par.includes(p.id)));if(!l.length)continue;const p=pickOne(l),say=x=>{if(t.road)note('Word from '+t.name+': '+x)};
    if(R()<.5){say(p.name+' was tried there for witchcraft, and let go.');continue}
    t.folk=t.folk.filter(q=>q!==p);S.census.died++;S.lore.far++;const m=t.folk.find(q=>q.id===p.mate);if(m)m.mate=0;if(S.kin[p.id])ended(p,'a witch trial');say(p.name+' was called a witch there and put to death. People speak of it in low voices.')}}
/* the law, and its end. The longer it has been possible, the likelier it is, as with inventions. */
function witchLaw(){const L=S.lore,y=yearsOn(),odds=(from,usual)=>2*(y-from+1)*30/(usual*usual*365),j=loreLeader();if(!j)return;
  if(!L.law&&y>=LOREAGE.law&&(has('law')||y>1520)&&R()<odds(LOREAGE.law,40)){L.law=S.day;urgent=true;great('For a thousand years people laughed at talk of witches, or were told off for it. Now '+j.name+' signs a law that makes witchcraft a crime. '+(has('print')?'Printed books tell how to find a witch, and they sell well.':'A book is passed around that tells how to find one.'));return}
  if(L.law&&!L.end&&y>=LOREAGE.doubt&&R()<odds(LOREAGE.doubt,28)){L.end=S.day;const c=L.case&&byId(L.case.id);L.case=null;L.mercy=0;L.fear=0;urgent=true;
    great('The witch trials are over. '+j.name+' strikes the law from the book: there are no witches, and there never were.'+(c&&c.alive?' '+c.name+', who was waiting to be heard, goes home.':'')+(L.names.length?' The names of the dead are read aloud: '+listed(L.names)+'. They had done nothing.':''))}}

/* what the people's minds are told, so that they believe as people did and never claim that it works */
const loreNote=()=>{const L=S.lore;if(!charmTime()||!L.first)return;const w=loreOne('wise'),c=L.case&&byId(L.case.id);return'They believe in charms, omens, the stars and hidden folk'+(L.fear>35?', and are afraid of witches':'')+'. Nobody really has such powers: never write that magic works.'+(w?' People go to '+w.name+' for herbs and charms.':'')+(c?' '+c.name+' is accused of witchcraft and waits to be heard.':'')};

/* what this file does each day, and what an older world still lacks */
function dailyLore(live){if(yearsOn()<LOREAGE.wise)return;comet();const d=S.day%30,L=S.lore;if(d===4)loreRoles(live);if(!charmTime()&&!L.case&&(L.end||!L.law&&yearsOn()<LOREAGE.law))return;hearing(live);if(hushed())return;
  if(d===14&&charmTime()){smallMagic(live);starReading()}
  if(d===24){witchLaw();if(L.end)return;fearOf();if(spared())return;if(!L.case&&!putOff('witch')&&L.first&&R()<(trialTime()?.002+L.fear*.00013:.0012))accuse(live);if(trialTime())elsewhere()}}
function repairLore(s){const l=s.lore||(s.lore={});for(const[k,v]of Object.entries({wise:0,stars:0,gold:0,was:'',first:0,read:0,fear:0,law:0,end:0,case:null,mercy:0,tried:0,freed:0,sent:0,dead:0,far:0,names:[],told:[],fore:null,said:0,right:0,comet:0,comets:0}))if(l[k]===undefined)l[k]=v;
  /* a world that is already past all this keeps its history as it was */
  const b=s.star&&s.star.born;if(b&&!l.end&&!l.first&&(s.day-b)/365.25>=LOREAGE.doubt+10){l.first=l.read=l.law=l.end=1;if(s.when)for(const k of['wise','stars','witchlaw','witchend'])if(s.when[k]==null)s.when[k]=-1}}
