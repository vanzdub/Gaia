/* Bodies, food, illness, birth, death and discovery. No drawing in here. */
/* name, kcal/100g, protein g, vitamin C mg, days before spoiling, season growth [spring,summer,autumn,winter], needs */
const FOOD={'Blueberries':[57,.7,10,5,[0,1,.6,0]],'Wild apples':[52,.3,5,40,[0,.2,1,.1]],'Rosehips':[162,1.6,426,40,[0,0,1,.5]],'Nettles':[42,2.7,100,3,[1,.6,.3,0]],'Wild roots':[86,1.6,17,30,[.7,.7,1,.5]],'Hazelnuts':[628,15,6,200,[0,.1,1,0]],'Mushrooms':[22,3.1,2,3,[.3,.3,1,0]],'Eggs':[143,12.6,0,14,[1,.4,0,0]],'Salmon':[208,20,4,2,[.7,.6,1,.2],'fishing'],'Venison':[158,30,0,3,[.7,.8,1,.6],'spears'],'Wild grain':[340,13,0,400,[.1,.8,1,0],'tools'],'Wheat':[340,13,0,600,[.4,1,1,.2],'farming'],'Goat milk':[69,3.6,1.3,3,[1,1,.8,.4],'herding'],'Goat meat':[143,27,0,3,[.3,.4,.8,.7],'herding']};
const EATFIRST=Object.keys(FOOD).sort((a,b)=>FOOD[a][3]-FOOD[b][3]);
/* key, name, what must be known first, how hard it is (blank means 1). The late ones are hard on purpose. */
const KNOW=[['fire','Fire',[]],['tools','Stone tools',[]],['words','Spoken words',[]],['shelter','Huts',['tools']],['cooking','Cooking',['fire']],['fishing','Fishing',['tools']],['spears','Spear hunting',['tools']],['clothing','Hide clothing',['spears']],['herbs','Healing herbs',['words']],['drying','Drying food',['cooking']],['counting','Counting',['words']],['farming','Farming',['drying','counting']],['pottery','Pottery',['farming']],['village','First village',['pottery','shelter']],
['weaving','Weaving',['village','clothing'],30],['herding','Herding goats',['village','spears'],30],['boats','Boats',['village','fishing'],40],['trade','Trade',['village','counting'],50],['brick','Brick',['village'],60],['copper','Copper',['brick'],80]];
const PLANS=['gather','fish','hunt','experiment','explore','build','rest','care','farm','craft','trade'];
const SEASON=['Spring','Summer','Autumn','Winter'];
let S=null,speed=0,dirty=false,urgent=false;
function person(sex,age,name,par){return{id:S.nid++,name,sex,age,par:par||[],w:age<365?3.4:sex==='f'?60:70,water:90,energy:90,vitc:80,pro:80,health:100,cond:{},alive:true,plan:'gather',thought:'',preg:0,kcal:0,mate:0,gran:[],job:'',deeds:0,mind:0}}
function newWorld(){seed=1+Math.floor(R()*1e9);home=findHome();S={seed,home,day:0,hr:7,clock:7/24,nid:1,people:[],store:{},know:[],log:[],fx:{},sign:''};repair(S);
S.people.push(person('f',20*365,'The woman'),person('m',21*365,'The man'));note('Two people open their eyes on an empty Earth. They have no words, no tools and no food.')}
function note(t,ai){S.log.unshift({d:S.day,h:S.hr%24,t,ai:!!ai});S.log.length=Math.min(S.log.length,60);dirty=true}
const has=k=>S.know.includes(k),adult=p=>p.age>=16*365;
function ill(p,k,days){if(!p.cond[k]){p.cond[k]=days;if(tell(p,p.name+' has '+k+'.'))urgent=true}}
function die(p,why){p.alive=false;const m=byId(p.mate);if(m)m.mate=0;p.mate=0;S.month.died++;S.trust=clamp(S.trust-(why==='old age'?0:60/tally().n),0,100);if(tell(p,p.name+' has died at age '+Math.floor(p.age/365)+' ('+why+').'))urgent=true}
const byId=id=>id?S.people.find(p=>p.id===id):undefined;
/* close family: parents, grandparents, brothers, sisters, uncles, aunts and cousins */
function kin(a,b){const f=p=>[p.id,...p.par,...p.gran],k=f(b);return f(a).some(i=>i&&k.includes(i))}
/* could these two become partners? */
const fit=(a,b)=>a.sex!==b.sex&&Math.min(a.age,b.age)>=18*365&&Math.abs(a.age-b.age)<25*365&&!kin(a,b);
function tick(){S.day++;const season=seasonOf(S.day),fx=S.fx;for(const k in fx)if(--fx[k]<=0)delete fx[k];
const b=S.built,T=tally(),live=S.people.filter(p=>p.alive);if(!live.length){setSpeed(0);return}
/* past a certain size, damp and mice take the grain and nuts. The limit starts high on purpose: the first parents need well over a year of grain put by to raise six children. */
const full=T.food>8e6+T.n*2200*(b.granary?120:30);
for(const n in S.store){const s=S.store[n],life=FOOD[n][3]*(has('drying')?4:1)*(has('pottery')?1.5:1)*(b.granary?2:1)*(1+.5*cover('salt'));s.g*=1-1/Math.max(2,life)-(full&&FOOD[n][3]>=200?.02:0);if(s.g<20)delete S.store[n]}
for(const p of live){if(!adult(p))continue;
const plan=todo(p);
if(FOODWORK.includes(plan)){if(R()<.004)ill(p,R()<.25?'a broken bone':'a deep cut',R()<.25?50:12)}
/* more people do not mean faster ideas: past six adults the chance is shared out, and late ideas often come to nothing */
const odds=({experiment:.035,explore:.015,build:.012,craft:.012}[plan]||.004)*(S.rule==='learning'?1.5:1)*Math.min(1,6/T.adults);
if(R()<odds*(fx.sign?2:1)){const open=KNOW.filter(k=>!has(k[0])&&k[2].every(has));if(open.length){const k=open[Math.floor(R()*open.length)];if(R()<1/(k[3]||1)){S.know.push(k[0]);p.deeds++;urgent=true;if(k[0]==='farming')b.field=Math.max(b.field,1);note(p.name+' discovers something new: '+k[1].toLowerCase()+'.')}}}
if(plan==='explore'&&R()<.02){tell(p,p.name+' comes back with rosehips from a far slope.');(S.store.Rosehips||(S.store.Rosehips={g:0})).g+=900}}
const carers=Math.min(1,(T.plans.care||0)*25/T.n),warm=1-.5*cover('cloth');let pool=live.slice().sort((a,b)=>a.age-b.age);
for(const p of pool){p.age++;const need=adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100;const e=p.eat||{k:0,v:0,p:0},got=e.k,vc=e.v,pr=e.p;p.eat={k:0,v:0,p:0};p.kcal=Math.round(got);const adultW=p.sex==='f'?60:70;
if(adult(p))p.w=clamp(p.w+(got-need)/7700+(got>=need*.95?(adultW-p.w)*.01:0),25,95);else p.w=Math.max(2,p.w+(got>=need*.8?.008:-.02));
p.vitc=clamp(p.vitc+(vc>=10?2:-1),0,100);p.pro=clamp(p.pro+(pr>=(adult(p)?50:15)?2:-1.5),0,100);

if(p.vitc<8)ill(p,'scurvy',20);if(R()<.0012*(b.well?.8:1))ill(p,'a fever',9);
let dmg=0,cause='';const hurt=(v,c)=>{dmg+=v;cause=c};
if(got<need*.5)hurt(1.5,'hunger');if(adult(p)&&p.w<42)hurt(3,'starvation');if(p.water<30)hurt(6,'thirst');
if(season===3&&!has('clothing'))hurt(has('fire')||has('shelter')?.2*warm:1.4,'cold');
for(const c in p.cond){hurt({'scurvy':1,'a fever':2.5,'a deep cut':.8,'food poisoning':4,'a stomach infection':3,'a broken bone':.5}[c]*(has('herbs')?.5:1)*(1-.4*carers),c);
if(c==='a deep cut'&&R()<.02&&!has('herbs'))ill(p,'a fever',10);if(c==='scurvy'){if(p.vitc>30)delete p.cond[c]}else if(--p.cond[c]<=0){delete p.cond[c];tell(p,p.name+' recovers from '+c+'.')}}
p.health=clamp(p.health+(dmg?-dmg:3)+1,0,100);
if(p.health<=0)die(p,cause||'illness');else if(p.age>55*365&&R()<.0002*(p.age/365-54))die(p,'old age')}
if(has('words'))nameAll(live);families(live);if(has('village')){lead(live);if(S.day%10===0)assign(live);trade(live);newcomers(live)}work(live);
if(seasonOf(S.day-1)!==season)note(SEASON[season]+' arrives.');
const gone=S.people.filter(p=>!p.alive);if(gone.length>40)S.people=S.people.filter(p=>p.alive||!gone.slice(0,-40).includes(p));dirty=true}
const kcalStored=()=>Object.entries(S.store).reduce((a,[n,s])=>a+s.g*FOOD[n][0]/100,0);

/* ---------- village to town ---------- */
const CROWD=200,HOMES=44; /* most people the valley holds, and most homes it has room for */
const JOB={gatherer:['Gatherer','gather'],farmer:['Farmer','farm'],fisher:['Fisher','fish'],hunter:['Hunter','hunt'],builder:['Builder','build'],healer:['Healer','care'],potter:['Potter','craft'],weaver:['Weaver','craft'],smith:['Smith','craft'],trader:['Trader','trade']};
const RULE={food:'Food first',homes:'More homes',health:'Keep people well',crafts:'Better crafts',trade:'More trade',learning:'New ideas'};
/* name shown, days of work, what must be known, people needed, how much it is wanted, the priority that favours it */
const BUILD={home:['Hut',12,'shelter',0,5,'homes'],field:['Field',40,'farming',0,4,'food'],well:['Well',60,'village',14,6,'health'],granary:['Granary',160,'village',20,4.5,'food'],workshop:['Workshop',160,'weaving',24,3.5,'crafts'],docks:['Docks',180,'boats',24,3,'food'],market:['Market',220,'trade',40,3.2,'trade'],hall:['Hall',400,'village',45,2.5,'learning'],brick:['Brick house',90,'brick',0,1,'homes']};
const GOODS={pots:'Pots',cloth:'Cloth',copper:'Copper tools',salt:'Salt'},MAKES={potter:['pots',.6],weaver:['cloth',.5],smith:['copper',.25]};
/* one count of the world per hour, so a big town stays quick */
let sum={};
function tally(){if(sum.s===S&&sum.hr===S.hr)return sum;const live=S.people.filter(p=>p.alive);sum={s:S,hr:S.hr,n:live.length||1,adults:live.filter(adult).length||1,food:kcalStored(),plans:{},jobs:{},todo:new Map(),land:{}};
  for(const p of live)if(adult(p)){const k=planOf(p);sum.todo.set(p.id,k);sum.plans[k]=(sum.plans[k]||0)+1;if(p.job)sum.jobs[p.job]=(sum.jobs[p.job]||0)+1}return sum}
/* this hour's plan, worked out once */
const todo=p=>tally().todo.get(p.id)||planOf(p);
const foodDays=()=>tally().food/(tally().n*2200),beds=()=>S.built.home*4+S.built.brick*2;
/* goods to go round: 0 is none, 1 is enough for everyone */
const cover=k=>Math.min(1,S.goods[k]/tally().n);
/* who matters most to the story: used to choose who is drawn, who gets a mind and whose news is told */
const rank=p=>(p.id===S.leader?100:0)+(p.id<=2?40:0)+p.deeds*20+({healer:8,trader:8,smith:8}[p.job]||0)+(adult(p)?4:0)+p.age/7300;
const keyPeople=n=>S.people.filter(p=>p.alive).sort((a,b)=>rank(b)-rank(a)).slice(0,n);
function tell(p,t){if(tally().n>14&&rank(p)<30)return false;note(t);return true}
/* Names. Once the people have words, everyone gets one. Bible names are left out on purpose. Add your own to either list. */
const NAMES={f:'Asha Amara Anuli Ayela Belani Beru Chana Delu Dinara Elani Enya Eshe Fela Halani Hesa Ilari Imani Isaura Kaleni Kesi Kira Lani Lelise Liora Luma Maila Marisa Mela Mirembe Nala Nimba Nima Nuri Olena Orla Pela Rania Resha Rilu Saba Sanari Selam Senna Sola Suri Tala Temira Tiva Umari Vela Wenna Yara Yemi Zala Zuri'.split(' '),
m:'Abaro Adu Amaru Aren Baro Bekele Boran Dabo Daran Desta Edan Eluno Enzi Faro Garan Hadu Hanu Ibaro Ilan Iru Jaro Kato Kebo Kiran Kofi Lemar Lior Loran Makal Maro Miko Naru Neron Obari Omari Oren Paro Rafi Ruan Runo Sabo Samir Senu Taro Tekle Temu Tobin Ujan Varo Wendo Yaro Yoro Zane Zeko Zuko'.split(' ')};
const START='Ba Be Da De Fa Ha He Ka Ke La Le Ma Me Na Ne Ra Re Sa Se Ta Te Wa Ya Ye Za Ze'.split(' '),MID='la li lo ma mi na ni no ra ri ro sa ta ya'.split(' '),END={f:'la na ra ya sha li ma'.split(' '),m:'n r k mo ro do ren lan'.split(' ')};
function nameNew(sex){const pickOne=a=>a[Math.floor(R()*a.length)],taken=new Set(S.people.map(p=>p.name)),free=NAMES[sex].filter(n=>!taken.has(n));if(free.length)return pickOne(free);
  /* the list is used up: put a new one together */
  for(let i=0;i<200;i++){const n=pickOne(START)+pickOne(MID)+pickOne(END[sex]);if(!taken.has(n))return n}return pickOne(NAMES[sex])+' the younger'}
const unnamed=p=>/^(The (wo)?man|(Child|Stranger|Daughter|Son) \d+)$/.test(p.name);
/* the day they have words, everyone still without a name is given one */
function nameAll(live){const got=[];for(const p of live)if(p.alive&&unnamed(p)){const old=p.name;p.name=nameNew(p.sex);got.push([old,p.name,p])}if(!got.length)return;
  if(got.length>3)note('The people give each other names: '+got.slice(0,8).map(g=>g[1]).join(', ')+(got.length>8?' and more':'')+'.');else for(const g of got)note(g[0]+' is now called '+g[1]+'.')}
function pair(a,b){a.mate=b.id;b.mate=a.id}
/* partners, births, and strangers for those with no one to marry */
function families(live){const n=live.length;
  for(const w of live){if(!w.alive||w.sex!=='f'||w.mate||w.age<18*365||R()>=.02)continue;const m=live.find(q=>q.alive&&!q.mate&&fit(w,q));if(m){pair(w,m);if(n>2)tell(rank(w)>rank(m)?w:m,w.name+' and '+m.name+' choose each other.')}}
  for(const m of live){if(!m.alive||m.sex!=='f')continue;
    if(m.preg){if(--m.preg===0){const sex=R()<.5?'f':'m',c=person(sex,0,has('words')?nameNew(sex):'Child '+S.nid,[m.id,m.dad]);c.gran=[...m.par,...(m.line||[])];S.people.push(c);S.month.born++;if(tell(m,m.name+' gives birth to a '+(sex==='f'?'girl':'boy')+(has('words')?', '+c.name:'')+'.'))urgent=true;if(R()<(has('herbs')?.01:.04))die(m,'childbirth')}continue}
    if(m.age<18*365||m.age>42*365||m.health<70||!m.mate||live.length>=CROWD)continue;const dad=byId(m.mate);if(!dad||!dad.alive||dad.health<=60||kin(m,dad))continue;
    /* a crowded or hungry village has fewer children */
    const calm=has('village')?(beds()<n?.35:1)*(foodDays()<5?.3:1):1;
    if(R()<.006*calm&&!live.some(c=>c.alive&&c.par[0]===m.id&&c.age<600)){m.preg=270;m.dad=dad.id;m.line=dad.par}}
  if(S.day%365===0&&n<CROWD-2){const single=live.find(p=>p.alive&&!p.mate&&p.age>=18*365&&p.age<45*365&&!live.some(q=>q.alive&&!q.mate&&fit(p,q)));
    if(single){const sex=single.sex==='f'?'m':'f',s=person(sex,19*365+Math.floor(R()*1500),has('words')?nameNew(sex):'Stranger '+S.nid);S.people.push(s);S.month.came++;urgent=true;note('A stranger walks in from beyond the hills'+(has('words')?' and gives the name '+s.name:'')+'. They were not alone on this Earth.')}}}
/* Growth comes from children. Now and then, about once in several years, others come from elsewhere, when there is food to share and a roof to sleep under */
function newcomers(live){const n=live.length;if(n<30||n>=120||foodDays()<20||beds()<n+4||R()>=(S.built.market?.0008:.0004))return;
  const add=(sex,age,par)=>{const p=person(sex,age,nameNew(sex),par);S.people.push(p);S.month.came++;return p};
  if(R()<.4){const p=add(R()<.5?'f':'m',(18+R()*17)*365|0);note(p.name+' comes over the hills and asks to stay.');return}
  const w=add('f',(20+R()*14)*365|0),m=add('m',w.age+Math.floor((R()*6-1)*365));pair(w,m);const kids=Math.floor(R()*4);for(let i=0;i<kids;i++)add(R()<.5?'f':'m',Math.floor(R()*Math.min(12*365,w.age-18*365)),[w.id,m.id]);
  note(w.name+' and '+m.name+' arrive'+(kids?' with '+(kids===1?'a child':kids+' children'):'')+' and ask to stay.')}
/* the leader: chosen by voices, replaced after five years, at death, or when trust is gone */
function elect(live){const a=live.filter(p=>p.alive&&adult(p));if(a.length<5)return;
  const worth=p=>p.deeds*4+Math.min(p.age/365,50)/5+({healer:3,trader:2}[p.job]||0)+(p.id===S.leader?(S.trust-50)/8:0),run=a.filter(p=>p.age>22*365&&p.age<72*365&&p.health>40).sort((x,y)=>worth(y)-worth(x)).slice(0,4);if(!run.length)return;
  const votes=run.map(()=>0);for(const v of a){let best=0,top=-1e9;run.forEach((p,i)=>{const s=worth(p)+(p===v?5:kin(p,v)||p.mate===v.id?6:0)+R()*12;if(s>top){top=s;best=i}});votes[best]++}
  const i=votes.indexOf(Math.max(...votes)),p=run[i],same=p.id===S.leader;S.leader=p.id;S.since=S.day;S.trust=same?Math.max(50,S.trust):60;urgent=true;note('The people gather and '+(same?'keep ':'choose ')+p.name+(same?' as their leader, ':' to lead them, ')+votes[i]+' voices of '+a.length+'.')}
function lead(live){const l=byId(S.leader),days=foodDays();S.trust=clamp(S.trust+(days>10?.03:-.4),0,100);
  if(!l||!l.alive||S.day-S.since>=5*365||(S.trust<20&&S.day-S.since>90)){if(!l||!l.alive)S.leader=0;elect(live)}
  if(S.leader&&S.day%30===0&&S.day>=S.mindRule+60)setRule(ownRule(live,days));
  if(dateOf(S.day).d===1){const m=S.month,t=[];if(m.born)t.push(m.born+' born');if(m.died)t.push(m.died+' died');if(m.came)t.push(m.came+' arrived');if(t.length&&live.length>14)note('The past month: '+t.join(', ')+'. '+S.people.filter(p=>p.alive).length+' people live here now.');S.month={born:0,died:0,came:0};}
  const b=S.built;if(!S.town&&live.length>=80&&b.well&&b.granary&&b.workshop&&b.market&&b.hall){S.town=S.day;urgent=true;note('With '+live.length+' people, a well, a granary, a workshop, a market and a hall, this is no longer a village. It is a town.')}}
/* what a leader without a mind of their own would ask for */
function ownRule(live,days){if(days<20)return'food';if(beds()<live.length)return'homes';if(live.filter(p=>p.health<60).length>live.length*.15)return'health';if(S.day-S.ruled<365)return S.rule||'learning';const o=['learning','homes'];if(has('weaving'))o.push('crafts');if(has('trade'))o.push('trade');return o[Math.floor(R()*o.length)]}
function setRule(r){if(!RULE[r]||r===S.rule)return;S.rule=r;S.ruled=S.day;note(byId(S.leader).name+' sets what matters most now: '+RULE[r].toLowerCase()+'.')}
/* work is shared out every ten days, a few changes at a time. Children tend to take up a parent's work. */
function assign(live){const a=live.filter(p=>p.alive&&adult(p)),n=a.length;if(n<5)return;
  const pop=live.length,days=foodDays(),rich=days>30?1:days>12?.6:.25,b=S.built,up=k=>S.rule===k?1.5:1,eat=days>90?.6:1,craft=n*.03*rich*up('crafts');
  const want={farmer:has('farming')?Math.min(b.field*6,n*.35*eat*up('food')):0,fisher:has('fishing')?Math.min(b.docks?20:has('boats')?12:6,n*.14*eat*up('food')):0,hunter:has('spears')?Math.min(6,n*.1):0,builder:S.site?Math.max(1,n*.09*rich*up('homes')):0,
    healer:has('herbs')?Math.max(pop>=20?1:0,pop/40*up('health')):0,potter:Math.max(rich>.5?1:0,craft),weaver:has('weaving')?Math.max(rich>.5?1:0,craft):0,smith:has('copper')?Math.max(rich>.5?1:0,craft):0,trader:has('trade')?Math.max(rich>.5?1:0,n*.04*rich*up('trade')):0};
  const count={};for(const p of a){if(!p.job)p.job='gatherer';count[p.job]=(count[p.job]||0)+1}
  for(const k in want){const w=Math.round(want[k]);let gap=w-(count[k]||0);
    if(gap<-1){const p=a.find(p=>p.job===k);p.job='gatherer';count.gatherer=(count.gatherer||0)+1;continue}
    for(gap=Math.ceil(gap/2);gap>0;gap--){let best=null,top=-1;for(const p of a){if(p.job!=='gatherer')continue;const s=p.health/100+(p.par.some(i=>(byId(i)||{}).job===k)?.6:0)+R()*.3;if(s>top){top=s;best=p}}if(!best)break;best.job=k;count.gatherer--}}}
/* the next thing to build: whatever is most wanted, leaning towards the leader's priority */
function nextSite(n){const b=S.built,o=[];for(const k in BUILD){const[,,know,people,score,rule]=BUILD[k];if(!has(know)||n<people)continue;
    if(k==='home'?b.home>=HOMES||beds()>=n+6:k==='field'?b.field>=Math.min(8,Math.ceil(n/14)):k==='brick'?b.brick>=b.home:k==='hall'?b.hall||!S.leader:b[k])continue;o.push([k,score+(S.rule===rule?4:0)])}
  return o.length?o.sort((x,y)=>y[1]-x[1])[0][0]:''}
/* building and making. Everyone helps a little in the evenings; builders do it all day. */
function work(live){const T=tally(),b=S.built,g=S.goods,n=live.length,tools=1+.3*cover('copper');
  if(!S.site){const k=nextSite(n);if(k)S.site={k,done:0,need:BUILD[k][1]}}
  if(S.site){const s=S.site;s.done+=((T.plans.build||0)+T.adults*.05)*tools;if(s.done>=s.need){b[s.k]++;S.site=null;if(s.k==='home'||s.k==='brick'||s.k==='field'?b[s.k]===1:true)note({home:'The first hut stands. There is a roof against the rain.',brick:'The first house of brick is finished.',field:'The first field is cleared and sown.',well:'The well is dug. Clean water, even in a drought.',granary:'The granary is finished. Food keeps far longer in it.',workshop:'The workshop opens its doors.',docks:'The docks reach out over the lake.',market:'The market opens. People come from beyond the hills to trade.',hall:'The great hall is finished. The people have a place to decide things together.'}[s.k])}}
  for(const p of live){const m=MAKES[p.job];if(m&&p.alive&&adult(p)&&g[m[0]]<n*1.5&&todo(p)==='craft')g[m[0]]+=m[1]*(b.workshop?1.5:1)*p.health/100}
  g.pots*=1-1/300;g.cloth*=1-1/400;g.copper*=1-1/900;g.salt=Math.max(0,g.salt-n/120)}
/* traders carry what is spare over the hills and bring back what is short */
function trade(live){if(!has('trade'))return;const g=S.goods,n=live.length;for(let i=Math.ceil((tally().plans.trade||0)*(S.built.market?2:1));i>0;i--){
    const spare=['pots','cloth','copper'].sort((a,b)=>g[b]-g[a])[0];if(g[spare]<n*.6+2||R()<.5)continue;g[spare]--;
    if(foodDays()<15){(S.store.Wheat||(S.store.Wheat={g:0})).g+=5000;continue}
    if(!S.salted){S.salted=1;note('The traders come home with something new: salt. Food will keep longer.')}
    const low=['cloth','copper'].find(k=>k!==spare&&g[k]<n*.3);if(low&&R()<.4)g[low]+=.7;else g.salt=Math.min(n*2,g.salt+3)}}

/* ---------- the calendar: real months, real leap years. The first day is 1 March, year 1 ---------- */
const MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dateOf(day){const d=new Date(Date.UTC(2001,2,1)+day*864e5);return{d:d.getUTCDate(),m:d.getUTCMonth(),y:d.getUTCFullYear()-2000}}
let seasonMemo=[-1,0];
function seasonOf(day){if(seasonMemo[0]!==day)seasonMemo=[day,Math.floor(((dateOf(day).m+10)%12)/3)];return seasonMemo[1]}
const dateText=day=>{const a=dateOf(day);return a.d+' '+MONTH[a.m]+', year '+a.y};
/* ---------- the hours of a day ---------- */
const hourNow=()=>S.hr%24,asleep=h=>h>=21||h<6,MEAL=[7,12,18],WORK=h=>h>=8&&h<18&&h!==12;
const FOODWORK=['gather','fish','hunt','farm'],PLANNEEDS={fish:'fishing',hunt:'spears',farm:'farming',trade:'trade'};
/* what someone does today: their own mind's choice for three days, then their work. Hunger comes before everything. */
function planOf(p){const T=tally();let plan=p.job&&S.hr-(p.mind||-99)>72?JOB[p.job][1]:p.plan;
  if(PLANNEEDS[plan]&&!has(PLANNEEDS[plan])||plan==='craft'&&!MAKES[p.job])plan='gather';if(T.food<T.n*4400&&!FOODWORK.includes(plan))plan='gather';return plan}
/* wild land, water and fields each feed only so many workers */
function share(plan){const w=tally().plans[plan]||1;return Math.min(1,(plan==='gather'?25:plan==='hunt'?8:plan==='fish'?(S.built.docks?24:has('boats')?14:8):S.built.field*6)/w)}
const WILD=Object.keys(FOOD).filter(n=>!['Salmon','Venison','Wheat','Goat milk','Goat meat'].includes(n));
/* what this hour offers to each kind of work: which foods, and how generous the land is */
function offer(plan){const T=tally();if(T.land[plan])return T.land[plan];const fx=S.fx,season=seasonOf(S.day);
  const list=(plan==='fish'?['Salmon']:plan==='hunt'?['Venison']:plan==='farm'?['Wheat','Wheat','Goat milk','Goat meat']:[...WILD,'Wheat']).filter(n=>FOOD[n][4][season]>0&&(!FOOD[n][5]||has(FOOD[n][5])));
  const grow=(fx.drought?(S.built.well&&plan==='farm'?.6:.35):1)*(fx.rain?1.3:1)*(fx.storm?.4:1);
  return T.land[plan]={season,list,budget:(has('tools')?9000:7000)*(1+.25*cover('copper'))*grow*share(plan)*(plan==='farm'?1.3:1)*(season===3?.6:1)}}
function forage(p){const plan=todo(p);if(!FOODWORK.includes(plan))return;const o=offer(plan),list=o.list;if(!list.length)return;
  const skill=(p.health/100)*(p.cond['a broken bone']?.2:1)*(p.cond['a fever']?.4:1),n=plan==='gather'&&has('farming')&&R()<.25?'Wheat':list[Math.floor(R()*list.length)],f=FOOD[n];
  (S.store[n]||(S.store[n]={g:0})).g+=Math.min(o.budget*skill/9*f[4][o.season]/f[0]*100*(.5+R()),1800)}
function meal(p){const need=(adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100)/3,e=p.eat||(p.eat={k:0,v:0,p:0});
  if(p.age<730&&S.people.some(q=>q.alive&&p.par.includes(q.id))){e.k+=need;e.v+=10;e.p+=7;return}
  let got=0;for(const n of EATFIRST){if(got>=need)break;if(!S.store[n])continue;const f=FOOD[n],s=S.store[n],g=Math.min(s.g,(need-got)/f[0]*100,400);if(g<=0)continue;s.g-=g;got+=g*f[0]/100*(has('cooking')?1.15:1);e.p+=g*f[1]/100;e.v+=g*f[2]/100*(has('cooking')?.7:1);
    if(n==='Mushrooms'&&!has('herbs')&&R()<.004)ill(p,'food poisoning',5);if((n==='Venison'||n==='Salmon')&&!has('cooking')&&R()<.0035)ill(p,'a stomach infection',7)}
  e.k+=got}
function hourTick(){S.hr++;const h=S.hr%24;if(h===0)tick();dirty=true;const live=S.people.filter(p=>p.alive),nap=asleep(h);
  if(MEAL.includes(h))for(const p of live.slice().sort((a,b)=>a.age-b.age))meal(p);
  for(const p of live){if(WORK(h)&&adult(p))forage(p);
    p.water=clamp(p.water-(nap?0:3)+(!nap&&h%3===1?(S.fx.drought&&!S.built.well?8:12):0),0,100);p.energy=clamp(p.energy+(nap?9:p.plan==='rest'?-2:-5),0,100)}}
/* move the world on by a number of days, hour by hour */
function advance(days){S.clock+=days;let n=0;while(S.hr<Math.floor(S.clock*24+1e-7)&&S.people.some(p=>p.alive)){hourTick();n++}return n}
/* fills in anything an older saved world does not have yet. Every new field on S or on a person needs a line here. */
function repair(s){const set=(o,d)=>{for(const k in d)if(o[k]==null)o[k]=d[k]};
  if(s.hr==null){s.hr=s.day*24+7;s.clock=s.hr/24}
  const old=s.built==null,live=s.people.filter(p=>p.alive);
  set(s,{built:{},goods:{},month:{},site:null,leader:0,since:0,trust:60,rule:'',ruled:-9999,mindRule:-9999,town:0,salted:0});
  set(s.built,{home:0,brick:0,field:0,well:0,granary:0,workshop:0,docks:0,market:0,hall:0});set(s.goods,{pots:0,cloth:0,copper:0,salt:0});set(s.month,{born:0,died:0,came:0});
  for(const p of s.people){set(p,{par:[],mate:0,job:'',deeds:0,mind:0});if(!p.gran)p.gran=p.par.flatMap(i=>(s.people.find(q=>q.id===i)||{par:[]}).par||[])}
  if(old){/* keep the huts, the field and the couples that were already there */
    if(s.know.includes('shelter'))s.built.home=Math.min(12,Math.ceil(live.length/2));if(s.know.includes('farming'))s.built.field=1;
    const wed=(a,b)=>{const x=live.find(p=>p.id===a),y=live.find(p=>p.id===b);if(x&&y&&!x.mate&&!y.mate){x.mate=b;y.mate=a}};
    for(const p of live){if(p.preg){const dad=s.people.find(q=>q.id===p.dad);p.line=dad?dad.par:[];wed(p.id,p.dad)}}
    for(const p of s.people)if(p.par.length===2)wed(p.par[0],p.par[1])}
  return s}
function doing(p){const h=hourNow();if(asleep(h))return'Asleep';if(MEAL.includes(h))return'Eating';if(h>=19)return'Sitting with the others';if(!adult(p))return'Playing near the camp';const k=planOf(p);return k==='craft'?{potter:'Shaping clay',weaver:'Weaving cloth',smith:'Working copper'}[p.job]:k==='build'&&S.site?'Building: '+BUILD[S.site.k][0].toLowerCase():DO[k]}
const DO={gather:'Looking for food',fish:'Fishing',hunt:'Hunting',experiment:'Trying things out',explore:'Exploring',build:'Building',rest:'Resting',care:'Caring for the others',farm:'Working the fields',craft:'Making things',trade:'Trading'};
