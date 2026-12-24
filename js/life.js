/* Bodies, food, illness, birth, death and discovery. No drawing in here. */
/* name, kcal/100g, protein g, vitamin C mg, days before spoiling, season growth [spring,summer,autumn,winter], needs */
const FOOD={'Blueberries':[57,.7,10,5,[0,1,.6,0]],'Wild apples':[52,.3,5,40,[0,.2,1,.1]],'Rosehips':[162,1.6,426,40,[0,0,1,.5]],'Nettles':[42,2.7,100,3,[1,.6,.3,0]],'Wild roots':[86,1.6,17,30,[.7,.7,1,.5]],'Hazelnuts':[628,15,6,200,[0,.1,1,0]],'Mushrooms':[22,3.1,2,3,[.3,.3,1,0]],'Eggs':[143,12.6,0,14,[1,.4,0,0]],'Salmon':[208,20,4,2,[.7,.6,1,.2],'fishing'],'Venison':[158,30,0,3,[.7,.8,1,.6],'spears'],'Wild grain':[340,13,0,400,[.1,.8,1,0],'tools'],'Wheat':[340,13,0,600,[.4,1,1,.2],'farming'],'Goat milk':[69,3.6,1.3,3,[1,1,.8,.4],'herding'],'Goat meat':[143,27,0,3,[.3,.4,.8,.7],'herding']};
const EATFIRST=Object.keys(FOOD).sort((a,b)=>FOOD[a][3]-FOOD[b][3]);
/* key, name, what must be known first, how hard it is (blank means 1). The late ones are hard on purpose. */
const KNOW=[['fire','Fire',[]],['tools','Stone tools',[]],['words','Spoken words',[]],['shelter','Huts',['tools']],['cooking','Cooking',['fire']],['fishing','Fishing',['tools']],['spears','Spear hunting',['tools']],['clothing','Hide clothing',['spears']],['herbs','Healing herbs',['words']],['drying','Drying food',['cooking']],['counting','Counting',['words']],['farming','Farming',['drying','counting']],['pottery','Pottery',['farming']],['village','First village',['pottery','shelter']],
['weaving','Weaving',['village','clothing'],30],['herding','Herding goats',['village','spears'],30],['boats','Boats',['village','fishing'],40],['trade','Trade',['village','counting'],50],['brick','Brick',['village'],60],['copper','Copper',['brick'],80],
['stories','Stories',['words','fire'],2],['prayer','Prayer',['stories','village'],8],['roads','Roads',['trade','brick'],40],['writing','Writing',['prayer','trade','brick'],80],['bronze','Bronze',['copper','trade'],50]];
const PLANS=['gather','fish','hunt','experiment','explore','build','rest','care','farm','craft','trade','pray'];
const SEASON=['Spring','Summer','Autumn','Winter'];
/* `urgent` is big news, which the people think about (js/minds.js). Births, ordinary illness and strangers are not: the rules look after those. */
let S=null,speed=0,dirty=false,urgent=false;
/* the newest discovery and who made it, so that the camp can act it out. Not saved. */
let lastFind=null;
function person(sex,age,name,par){return{id:S.nid++,name,sex,age,par:par||[],w:age<365?3.4:sex==='f'?60:70,water:90,energy:90,vitc:80,pro:80,health:100,cond:{},alive:true,plan:'gather',thought:'',preg:0,kcal:0,mate:0,gran:[],job:'',deeds:0,mind:0,bel:-1,word:0,rise:0,tales:[],coins:0,firm:0,craft:'',lit:0,away:0,nurse:0,had:0,bad:0,grown:age>=16*365?3:0}}
function newWorld(){seed=1+Math.floor(R()*1e9);home=findHome();S={seed,home,earth:1,day:0,hr:7,clock:7/24,nid:1,people:[],store:{},know:[],log:[],fx:{},sign:''};repair(S);
S.people.push(person('f',20*365,'The woman'),person('m',21*365,'The man'));S.census.base=2;S.site={k:'lean',done:0,need:BUILD.lean[1]};note('Two people open their eyes on an empty Earth. They have no words, no tools and no food.')}
function note(t,ai){S.log.unshift({d:S.day,h:S.hr%24,t,ai:!!ai});S.log.length=Math.min(S.log.length,60);dirty=true}
const has=k=>S.know.includes(k),adult=p=>p.age>=16*365;
function ill(p,k,days){if(!p.cond[k]){p.cond[k]=days;fellIll(p,k);tell(p,p.name+' has '+k+'.')}}
function die(p,why){p.alive=false;ended(p,why);today('died',p.name+', aged '+Math.floor(p.age/365)+', of '+why);{const m=byId(p.mate);if(m&&(rank(p)>30||tally().n<=14)&&R()<.5)speak('death',m,p)}if(sickOf(p))S.plague.dead++;if(why==='hunger'||why==='starvation')S.sky.dead++;const m=byId(p.mate);if(m)m.mate=0;inherit(p,m);p.mate=0;S.month.died++;S.census.died++;if(p.id===S.leader||p.id<=2)tale('death',p.name);S.trust=clamp(S.trust-(why==='old age'?0:60/tally().n),0,100);if(tell(p,p.name+' has died at age '+Math.floor(p.age/365)+' ('+why+').')&&(p.id===S.leader||p.id<=2||tally().n<=14))urgent=true}
const byId=id=>id?S.people.find(p=>p.id===id):undefined;
/* close family: parents, grandparents, brothers, sisters, uncles, aunts and cousins */
function kin(a,b){const f=p=>[p.id,...p.par,...p.gran],k=f(b);return f(a).some(i=>i&&k.includes(i))}
/* could these two become partners? */
const fit=(a,b)=>a.sex!==b.sex&&Math.min(a.age,b.age)>=18*365&&Math.abs(a.age-b.age)<25*365&&!kin(a,b);
function tick(){S.day++;const season=seasonOf(S.day),fx=S.fx;for(const k in fx)if(--fx[k]<=0)delete fx[k];
const b=S.built,T=tally(),live=S.people.filter(p=>p.alive);if(!live.length){setSpeed(0);return}
/* past a certain size, damp and mice take the grain and nuts. The limit starts high on purpose: the first parents need well over a year of grain put by to raise six children. */
const full=T.food>8e6+T.n*2200*(b.granary?120:30);
for(const n in S.store){const s=S.store[n],life=FOOD[n][3]*(has('drying')?4:1)*(has('pottery')?1.5:1)*(works('granary')?2:1)*(1+.5*cover('salt'))*(has('cold')?1.5:1);s.g*=1-1/Math.max(2,life)-(full&&FOOD[n][3]>=200?.02:0);if(s.g<20)delete S.store[n]}
for(const p of live){if(!adult(p))continue;
const plan=todo(p);
if(FOODWORK.includes(plan)){if(R()<.004)ill(p,R()<.25?'a broken bone':'a deep cut',R()<.25?50:12)}
/* more people do not mean faster ideas: past six adults the chance is shared out, and late ideas often come to nothing */
const odds=({experiment:.035,explore:.015,build:.012,craft:.012}[plan]||.004)*(S.rule==='learning'?1.5:1)*(dreaming(p)?2:1)*(isLike(p,'curious')?1.12:.98)*Math.min(1,6/T.adults);
const find=k=>{S.know.push(k[0]);p.deeds++;happened(p,'d',k[1]);urgent=true;if(k[0]==='farming')b.field=Math.max(b.field,1);great(p.name+' discovers something new: '+k[1].toLowerCase()+'.');learned(k[0],p)};
if(R()<odds*(fx.sign?2:1)){const open=KNOW.filter(k=>!has(k[0])&&k[2].every(has));if(open.length){const k=open[Math.floor(R()*open.length)];if(R()<1/(k[3]||1))find(k)}}
/* whoever sleeps in the open thinks about little else: stone tools and the first hut come within months, not years */
const need=!has('tools')?'tools':!has('shelter')?'shelter':'';if(need&&R()<.016)find(KNOW.find(k=>k[0]===need));
if(plan==='explore'&&R()<.02){tell(p,p.name+' comes back with rosehips from a far slope.');(S.store.Rosehips||(S.store.Rosehips={g:0})).g+=900}}
const carers=Math.min(1,(T.plans.care||0)*25/T.n),warm=1-.5*cover('cloth');let pool=live.slice().sort((a,b)=>a.age-b.age);
for(const p of pool){p.age++;const need=adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100;const e=p.eat||{k:0,v:0,p:0},got=e.k,vc=e.v,pr=e.p;p.eat={k:0,v:0,p:0};p.kcal=Math.round(got);const adultW=p.sex==='f'?60:70;
if(adult(p))p.w=clamp(p.w+(got-need)/7700+(got>=need*.95?(adultW-p.w)*.01:0),25,95);else p.w=Math.max(2,p.w+(got>=need*.8?.008:-.02));
p.vitc=clamp(p.vitc+(vc>=10?2:-1),0,100);p.pro=clamp(p.pro+(pr>=(adult(p)?50:15)?2:-1.5),0,100);

if(p.vitc<8)ill(p,'scurvy',20);if(R()<.0012*(b.well?.8:1)*(has('vaccine')?.6:1)*(has('clean')?.7:b.factory?1.2:1)*(has('xray')?.9:1)*(has('scan')?.85:1)*(has('cure')?.6:1))ill(p,'a fever',9);
let dmg=0,cause='';const hurt=(v,c)=>{dmg+=v;cause=c};
if(got<need*.5)hurt(1.5,'hunger');if(adult(p)&&p.w<42)hurt(3,'starvation');if(p.water<30)hurt(6,'thirst');
if(season===3&&!has('clothing'))hurt(has('fire')||has('shelter')?.2*warm:b.lean?1:1.4,'cold');
for(const c in p.cond){hurt(({'scurvy':1,'a fever':2.5,'a deep cut':.8,'food poisoning':4,'a stomach infection':3,'a broken bone':.5}[c]||sickHurt(p))*(has('herbs')?.5:1)*(b.hospital?.7:1)*(1-.4*carers),c);
if(c==='a deep cut'&&R()<.02&&!has('herbs'))ill(p,'a fever',10);if(c==='scurvy'){if(p.vitc>30)delete p.cond[c]}else if(--p.cond[c]<=0){delete p.cond[c];tell(p,p.name+' recovers from '+c+'.')}}
p.health=clamp(p.health+(dmg?-dmg:3)+1,0,100);
if(p.health<=0)die(p,cause||'illness');else if(p.age>55*365&&R()<.0002*(p.age/365-54))die(p,'old age')}
if(has('words'))nameAll(live);takeIn(live);families(live);if(has('village')){lead(live);if(S.day%10===0)assign(live);trade(live);newcomers(live)}work(live);beliefs(live);towns();news();history(live);dailyFortunes(S.people.filter(p=>p.alive));dailyRecovery(S.people.filter(p=>p.alive));dailyLives(S.people.filter(p=>p.alive));dailyWill();dailyBonds(S.people.filter(p=>p.alive));dailyWander(S.people.filter(p=>p.alive));dailyStrife();dailyExpand(S.people.filter(p=>p.alive));dailyLore(S.people.filter(p=>p.alive));mark(S.day);
if(seasonOf(S.day-1)!==season)note(SEASON[season]+' arrives.');
const gone=S.people.filter(p=>!p.alive);if(gone.length>40)S.people=S.people.filter(p=>p.alive||!gone.slice(0,-40).includes(p));dirty=true}
const kcalStored=()=>Object.entries(S.store).reduce((a,[n,s])=>a+s.g*FOOD[n][0]/100,0);

/* ---------- village to town ---------- */
const CROWD=200,HOMES=44,FACTORIES=4; /* most people the valley holds, and most homes it has room for */
const JOB={gatherer:['Gatherer','gather'],farmer:['Farmer','farm'],fisher:['Fisher','fish'],hunter:['Hunter','hunt'],builder:['Builder','build'],healer:['Healer','care'],potter:['Potter','craft'],weaver:['Weaver','craft'],smith:['Smith','craft'],trader:['Trader','trade'],keeper:['Storykeeper','pray'],teacher:['Teacher','teach'],soldier:['Soldier','guard'],shopkeeper:['Shopkeeper','trade'],worker:['Factory worker','work'],miner:['Miner','mine'],owner:['Company owner','work']};
const RULE={food:'Food first',homes:'More homes',health:'Keep people well',crafts:'Better crafts',trade:'More trade',learning:'New ideas',faith:'Prayer and stories'};
/* name shown, days of work, what must be known, people needed, how much it is wanted, the priority that favours it */
const BUILD={lean:['Shelter of branches',1,'',0,9,'homes'],home:['Hut',12,'shelter',0,5,'homes'],field:['Field',40,'farming',0,4,'food'],well:['Well',60,'village',14,6,'health'],granary:['Granary',160,'village',20,4.5,'food'],workshop:['Workshop',160,'weaving',24,3.5,'crafts'],docks:['Docks',180,'boats',24,3,'food'],market:['Market',220,'trade',40,3.2,'trade'],hall:['Hall',400,'village',45,2.5,'learning'],brick:['Brick house',90,'brick',0,1,'homes'],shrine:['Shrine',140,'prayer',18,3.3,'faith'],church:['Church',320,'writing',20,4.2,'faith'],road:['Road',260,'roads',30,3.4,'trade'],
  forge:['Smithy',200,'iron',30,3.2,'crafts'],school:['School',300,'school',50,3,'learning'],mill:['Water mill',320,'mill',50,3,'food'],stone:['Stone house',130,'stone',30,.9,'homes'],castle:['Castle',2200,'castle',90,2.3,'homes'],
  press:['Printing house',320,'print',60,2.6,'learning'],bank:['Bank',420,'bank',60,2.5,'trade'],factory:['Factory',900,'factory',90,3.1,'crafts'],rail:['Railway',1500,'rail',90,3,'trade'],hospital:['Hospital',700,'vaccine',90,2.9,'health'],
  store:['Department store',700,'store',90,2.6,'trade'],power:['Power station',900,'power',90,3.3,'crafts'],cinema:['Cinema',380,'film',90,2.2,'learning'],mast:['Radio station',320,'radio',90,2.4,'learning'],
  gate:['Meeting gate',120,'village',30,3.1,'homes'],mine:['Mine',240,'copper',40,2.9,'crafts'],super:['Supermarket',380,'super',90,2.5,'food'],wind:['Wind power',420,'wind',90,2.6,'crafts']};
const GOODS={pots:'Pots',cloth:'Cloth',copper:'Copper tools',iron:'Iron tools',salt:'Salt',ore:'Ore from the mine'},MAKES={potter:['pots',.6],weaver:['cloth',.5],smith:['copper',.25]};
/* one count of the world every three hours, so a big town stays quick */
let sum={};
function tally(){const now=Math.floor(S.hr/3);if(sum.s===S&&sum.hr===now)return sum;const live=S.people.filter(p=>p.alive);sum={s:S,hr:now,n:live.length||1,adults:live.filter(adult).length||1,food:kcalStored(),plans:{},jobs:{},todo:new Map(),land:{}};
  for(const p of live)if(adult(p)){const k=planOf(p);sum.todo.set(p.id,k);sum.plans[k]=(sum.plans[k]||0)+1;if(p.job)sum.jobs[p.job]=(sum.jobs[p.job]||0)+1}return sum}
/* this hour's plan, worked out once */
const todo=p=>tally().todo.get(p.id)||planOf(p);
const foodDays=()=>tally().food/(tally().n*2200),beds=()=>S.built.home*4+S.built.brick*2-bedsLost();
/* goods to go round: 0 is none, 1 is enough for everyone */
const cover=k=>Math.min(1,S.goods[k]/tally().n);
/* good tools of either metal. Iron ones are better. */
const toolCover=()=>Math.min(1.4,cover('copper')+cover('iron')*1.4);
/* who matters most to the story: used to choose who is drawn, who gets a mind and whose news is told */
const rank=p=>(p.id===S.leader?100:0)+(roleOf(p)?16:0)+(p.id<=2?40:0)+p.deeds*20+({healer:8,trader:8,smith:8}[p.job]||0)+(adult(p)?4:0)+p.age/7300;
const keyPeople=n=>S.people.filter(p=>p.alive).sort((a,b)=>rank(b)-rank(a)).slice(0,n);
function tell(p,t){if(tally().n>14&&rank(p)<30)return false;note(t);return true}
/* Names. Once the people have words, everyone gets one. Bible names are left out on purpose. Add your own to either list. */
const NAMES={f:'Asha Amara Anuli Ayela Belani Beru Chana Delu Dinara Elani Enya Eshe Fela Halani Hesa Ilari Imani Isaura Kaleni Kesi Kira Lani Lelise Liora Luma Maila Marisa Mela Mirembe Nala Nimba Nima Nuri Olena Orla Pela Rania Resha Rilu Saba Sanari Selam Senna Sola Suri Tala Temira Tiva Umari Vela Wenna Yara Yemi Zala Zuri'.split(' '),
m:'Abaro Adu Amaru Aren Baro Bekele Boran Dabo Daran Desta Edan Eluno Enzi Faro Garan Hadu Hanu Ibaro Ilan Iru Jaro Kato Kebo Kiran Kofi Lemar Lior Loran Makal Maro Miko Naru Neron Obari Omari Oren Paro Rafi Ruan Runo Sabo Samir Senu Taro Tekle Temu Tobin Ujan Varo Wendo Yaro Yoro Zane Zeko Zuko'.split(' ')};
const START='Ba Be Da De Fa Ha He Ka Ke La Le Ma Me Na Ne Ra Re Sa Se Ta Te Wa Ya Ye Za Ze'.split(' '),MID='la li lo ma mi na ni no ra ri ro sa ta ya'.split(' '),END={f:'la na ra ya sha li ma'.split(' '),m:'n r k mo ro do ren lan'.split(' ')};
const pickOne=a=>a[Math.floor(R()*a.length)];
function nameNew(sex){const taken=new Set([...S.people,...S.towns.flatMap(t=>t.folk)].map(p=>p.name)),free=NAMES[sex].filter(n=>!taken.has(n));if(free.length)return pickOne(free);
  /* the list is used up: put a new one together */
  for(let i=0;i<200;i++){const n=pickOne(START)+pickOne(MID)+pickOne(END[sex]);if(!taken.has(n)&&!/^s[ae]ta/i.test(n))return n}return pickOne(NAMES[sex])+' the younger'}
const unnamed=p=>/^(The (wo)?man|(Child|Stranger|Daughter|Son) \d+)$/.test(p.name);
/* the day they have words, everyone still without a name is given one */
function nameAll(live){const got=[];for(const p of live)if(p.alive&&unnamed(p)){const old=p.name;p.name=nameNew(p.sex);got.push([old,p.name,p])}if(!got.length)return;
  if(got.length>3)note('The people give each other names: '+got.slice(0,8).map(g=>g[1]).join(', ')+(got.length>8?' and more':'')+'.');else for(const g of got)note(g[0]+' is now called '+g[1]+'.')}
function pair(a,b){a.mate=b.id;b.mate=a.id;married(a,b)}
/* partners, births, and strangers for those with no one to marry */
function families(live){const n=live.length;
  for(const w of live){if(!w.alive||w.sex!=='f'||w.mate||w.age<18*365||R()>=.02)continue;const m=live.find(q=>q.alive&&!q.mate&&fit(w,q));if(m){pair(w,m);if(n>2)tell(rank(w)>rank(m)?w:m,w.name+' and '+m.name+' choose each other.')}}
  for(const m of live){if(!m.alive||m.sex!=='f')continue;
    if(m.preg){if(--m.preg===0){const sex=R()<.5?'f':'m',c=person(sex,0,has('words')?nameNew(sex):'Child '+S.nid,[m.id,m.dad]);c.gran=[...m.par,...(m.line||[])];S.people.push(c);S.month.born++;S.census.born++;today('born',(has('words')?c.name:sex==='f'?'A girl':'A boy')+', to '+m.name);moment('birth',[m.id,m.dad,c.id],has('words')?c.name+' is born':'A child is born');if((n<=14||rank(m)>=30||S.hearth&&S.hearth.ids.includes(m.id))&&R()<.7)speak('birth',R()<.6?m:byId(m.dad)||m);tell(m,m.name+' gives birth to a '+(sex==='f'?'girl':'boy')+(has('words')?', '+c.name:'')+'.');if(R()<(has('cure')?.0006:has('clean')?.002:has('herbs')?.01:.04))die(m,'childbirth')}continue}
    if(m.age<18*365||m.age>42*365||m.health<70||!m.mate||live.length>=CROWD&&!S.more)continue;const dad=byId(m.mate);if(!dad||!dad.alive||dad.health<=60||kin(m,dad))continue;
    /* a crowded or hungry village has fewer children */
    /* once there are houses outside the old ones (moveOutside in js/firms.js), a full valley still has babies every year */
    const calm=(S.woe&&!S.plague&&n<S.woe.pop*.9?1.5:1)*(has('village')?(beds()<n?.35:1)*(foodDays()<5?.3:1):1)*(S.more?clamp((CROWD+45-n)/60,.2,1):1);
    if(R()<.006*calm&&!live.some(c=>c.alive&&c.par[0]===m.id&&c.age<600)){m.preg=270;m.dad=dad.id;m.line=dad.par}}
  if(S.day%365===0&&n<CROWD-2){const single=live.find(p=>p.alive&&!p.mate&&p.age>=18*365&&p.age<45*365&&!live.some(q=>q.alive&&!q.mate&&fit(p,q))&&!S.towns.some(t=>t.folk.some(q=>!q.mate&&fit(p,q))));
    if(single){const sex=single.sex==='f'?'m':'f',s=person(sex,19*365+Math.floor(R()*1500),has('words')?nameNew(sex):'Stranger '+S.nid);S.people.push(s);S.month.came++;S.census.came++;note('A stranger walks in from beyond the hills'+(has('words')?' and gives the name '+s.name:'')+'. They were not alone on this Earth.')}}}
/* someone from beyond the hills joins the people */
function comes(sex,age,par){const p=person(sex,age,has('words')?nameNew(sex):'Stranger '+S.nid,par);S.people.push(p);S.month.came++;S.census.came++;return p}
/* If only children are left, travellers usually find them before they starve, and raise them. Otherwise one hard winter would end the story. */
function takeIn(live){const kids=live.filter(p=>p.alive);if(!kids.length||kids.some(adult)||R()>=.08)return;
  const w=comes('f',(22+R()*8)*365|0),m=comes('m',w.age+Math.floor(R()*4*365));pair(w,m);urgent=true;for(const[n,g]of[['Rosehips',3000],['Hazelnuts',12000]])(S.store[n]||(S.store[n]={g:0})).g+=g;
  great('Two travellers, '+w.name+' and '+m.name+', find '+(kids.length>1?'the children':kids[0].name)+' alone by a cold fire. They share their food, and stay.')}
/* Growth comes from children. Now and then, about once in several years, others come from elsewhere, when there is food to share and a roof to sleep under. Once the people have towns of their own, hardly ever. */
function newcomers(live){const n=live.length;if(n<30||n>=120||foodDays()<20||beds()<n+4||R()>=(S.built.market?.0008:.0004)*(S.towns.length?.2:1))return;
  if(R()<.4){const p=comes(R()<.5?'f':'m',(18+R()*17)*365|0);note(p.name+' comes over the hills and asks to stay.');return}
  const w=comes('f',(20+R()*14)*365|0),m=comes('m',w.age+Math.floor((R()*6-1)*365));pair(w,m);const kids=Math.floor(R()*4);for(let i=0;i<kids;i++)comes(R()<.5?'f':'m',Math.floor(R()*Math.min(12*365,w.age-18*365)),[w.id,m.id]);
  note(w.name+' and '+m.name+' arrive'+(kids?' with '+(kids===1?'a child':kids+' children'):'')+' and ask to stay.')}
/* the leader: chosen by voices, replaced after five years, at death, or when trust is gone */
function elect(live){const a=live.filter(p=>p.alive&&adult(p));if(a.length<5)return;
  const last=byId(S.leader),heir=crowned();
  const worth=p=>(heir&&last&&p.par.includes(last.id)?60+p.age/3650:0)+p.deeds*4+Math.min(p.age/365,50)/5+({healer:3,trader:2}[p.job]||0)+(p.id===S.leader?(S.trust-50)/8:0),run=a.filter(p=>p.age>22*365&&p.age<72*365&&p.health>40&&p.id!==S.strife.out).sort((x,y)=>worth(y)-worth(x)).slice(0,4);if(!run.length)return;
  const votes=run.map(()=>0);for(const v of a){let best=0,top=-1e9;run.forEach((p,i)=>{const s=worth(p)+(p===v?5:kin(p,v)||p.mate===v.id?6:0)+R()*12;if(s>top){top=s;best=i}});votes[best]++}
  const i=votes.indexOf(Math.max(...votes)),p=run[i],same=p.id===S.leader;if(!same&&!crowned()&&run.length>1){const q=run[votes.map((v,j)=>[j===i?-1:v,j]).sort((a,b)=>b[0]-a[0])[0][1]];crossroads('leader',p.name+' was chosen to lead',[[String(q.id),q.name+' is chosen instead']])}S.leader=p.id;S.since=S.day;S.trust=same?Math.max(50,S.trust):60;urgent=true;if(crowned()){great(p.name+' is crowned '+(p.sex==='f'?'queen':'king')+' of '+realmName(realmOf(S.realm))+'.');return}great('The people gather and '+(same?'keep ':'choose ')+p.name+(same?' as their leader, ':' to lead them, ')+votes[i]+' voices of '+a.length+'.');if(!same)speak('lead',p)}
function lead(live){const l=byId(S.leader),days=foodDays();S.trust=clamp(S.trust+(days>10?.03:-.4),0,100);
  if(!l||!l.alive||!crowned()&&(S.day-S.since>=5*365||S.trust<20&&S.day-S.since>90)){elect(live);if(!(byId(S.leader)||{}).alive)S.leader=0}
  if(S.leader&&S.day%30===0&&S.day>=S.mindRule+60)setRule(ownRule(live,days));
  if(dateOf(S.day).d===1){const m=S.month,t=[];if(m.born)t.push(m.born+' born');if(m.died)t.push(m.died+' died');if(m.came)t.push(m.came+' arrived');if(m.moved)t.push(m.moved+' came from the other towns');if(m.left)t.push(m.left+' moved away');if(t.length&&live.length>14)note('The past month: '+t.join(', ')+'. '+S.people.filter(p=>p.alive).length+' people live here now.');S.month=noMonth();}
  const b=S.built;if(!S.town&&live.length>=80&&b.well&&b.granary&&b.workshop&&b.market&&b.hall){S.town=S.day;urgent=true;great('With '+live.length+' people, a well, a granary, a workshop, a market and a hall, this is no longer a village. It is a town.')}}
/* what a leader without a mind of their own would ask for */
function ownRule(live,days){if(days<20)return'food';if(beds()<live.length)return'homes';if(live.filter(p=>p.health<60).length>live.length*.15)return'health';if(S.day-S.ruled<365)return S.rule||'learning';const o=['learning','homes'];if(has('weaving'))o.push('crafts');if(has('trade'))o.push('trade');if(has('prayer'))o.push('faith');return o[Math.floor(R()*o.length)]}
function setRule(r){if(!RULE[r]||r===S.rule||r==='faith'&&!has('prayer'))return;S.rule=r;S.ruled=S.day;note(byId(S.leader).name+' sets what matters most now: '+RULE[r].toLowerCase()+'.')}
/* work is shared out every ten days, a few changes at a time. Children tend to take up a parent's work. */
function assign(live){const a=live.filter(p=>p.alive&&adult(p)),n=a.length;if(n<5)return;
  const pop=live.length,days=foodDays(),rich=days>30?1:days>12?.6:.25,b=S.built,up=k=>S.rule===k?1.5:1,eat=days>90?.6:1,craft=n*.03*rich*up('crafts');
  const want={farmer:has('farming')?Math.min(b.field*6,n*.35*eat*up('food')):0,fisher:has('fishing')?Math.min(b.docks?20:has('boats')?12:6,n*.14*eat*up('food')):0,hunter:has('spears')&&!b.super?Math.min(6,n*.1):0,builder:S.site||S.woe&&S.woe.broke.length?Math.max(1,n*.09*rich*up('homes')):0,
    healer:has('herbs')?Math.max(pop>=20?1:0,pop/40*up('health')):0,potter:Math.max(rich>.5?1:0,craft),weaver:has('weaving')?Math.max(rich>.5?1:0,craft):0,smith:has('copper')?Math.max(rich>.5?1:0,craft):0,trader:has('trade')?Math.max(rich>.5?1:0,n*.04*rich*up('trade')):0,keeper:has('stories')&&pop>=25?Math.max(1,pop/60*up('faith')):0,teacher:b.school?Math.max(1,pop/70*up('learning')):0,worker:b.factory&&S.firms.length?n*(b.super?.34:.16)*rich:0,miner:b.mine?Math.max(1,n*.035*rich*up('crafts')):0,soldier:crowned()?n*(fighting(S.realm)?.1:feuding(S.realm)>2?.07:.03):0};
  const count={};for(const p of a){if(!p.job)p.job='gatherer';count[p.job]=(count[p.job]||0)+1}
  for(const k in want){const w=Math.round(want[k]);let gap=w-(count[k]||0);
    if(gap<-1){const p=a.find(p=>p.job===k);p.job='gatherer';count.gatherer=(count.gatherer||0)+1;continue}
    for(gap=Math.ceil(gap/2);gap>0;gap--){let best=null,top=-1;for(const p of a){if(p.job!=='gatherer')continue;const s=p.health/100+(p.par.some(i=>(byId(i)||{}).job===k)?.6:0)+(p.craft===k?.5:0)+R()*.3;if(s>top){top=s;best=p}}if(!best)break;best.job=k;count.gatherer--}}}
/* the next thing to build: whatever is most wanted, leaning towards the leader's priority */
function nextSite(n){const b=S.built,o=[];for(const k in BUILD){const[,,know,people,score,rule]=BUILD[k];if(know&&!has(know)||n<people)continue;
    if(k==='lean'?b.lean||b.home:k==='home'?b.home>=HOMES||beds()>=n+6||brokenHomes()>0:k==='field'?b.field>=Math.min(8,Math.ceil(n/14)):k==='brick'?b.brick>=b.home:k==='stone'?b.stone>=b.brick||b.brick<b.home:k==='castle'?b[k]||!crowned():k==='hall'?b.hall||!S.leader:k==='church'?b.church||!churchWanted():k==='road'?!S.towns.some(t=>!t.road):k==='rail'?!S.towns.some(t=>byLand(t)&&!t.rail):k==='factory'?b.factory>=Math.min(FACTORIES,S.firms.filter(smokes).length):b[k])continue;o.push([k,score+(S.rule===rule?4:0)])}
  return o.length?o.sort((x,y)=>y[1]-x[1])[0][0]:''}
/* the last branch, beam or stone is in place */
function finish(s){const b=S.built;b[s.k]++;S.site=null;if(s.k!=='church'&&(b[s.k]===1||!['home','brick','stone','field','road'].includes(s.k))){today('fresh',BUILD[s.k][0]);speak('build',witness())}/* a new house in place of a broken one */if((s.k==='brick'||s.k==='stone')&&broken(b[s.k]-1))S.woe.broke=S.woe.broke.filter(k=>k!==b[s.k]-1);if(s.k==='home')b.lean=0;if(s.k==='church')holy(CHURCH);else if(s.k==='road')roadDone();else if(s.k==='rail')railDone();else if(s.k==='factory'&&b.factory>1)note('Another factory is finished. Its chimney smokes from the first morning.');else if(s.k==='home'||s.k==='brick'||s.k==='stone'||s.k==='field'?b[s.k]===1:true)great({lean:'Branches lean against a pole, with leaves on top. It is not much, but it is the first thing anyone has ever built.',home:'The first hut stands. There is a roof against the rain.',brick:'The first house of brick is finished.',stone:'The first house of stone is finished. It may stand for centuries.',forge:'The smithy lights its fire. The ring of hammer on iron carries across the valley.',school:'The school opens its doors to every child.',mill:'The water mill turns. The lake now grinds the grain.',castle:'The castle is finished. Its towers can be seen from the hills.',press:'The printing house opens. The whole street smells of ink.',bank:'The bank opens its doors, and its iron safe.',factory:'The first factory is finished. Its chimney smokes from the first morning.',hospital:'The hospital opens. Nobody has to be ill alone.',store:'The department store opens. Some people come only to ride the moving stairs.',power:'The power station starts, and every lamp in the streets comes on at once. People stand outside until midnight and look.',cinema:'The cinema opens its doors. For an hour, everyone in the dark laughs at the same thing.',mast:'The radio station is on the air. Its mast is the tallest thing for miles.',super:'The supermarket opens. There are forty kinds of bread, and nobody knows which to take.',gate:'The gate is finished: two stones, a beam and benches on both sides. There is no wall. It is a place to sit down and settle a quarrel.',mine:'The mine is open. Those who go in carry a lamp, and those who wait listen for it to come back.',wind:'The first white mills turn on the hill. The smoke over the city grows thinner.',field:'The first field is cleared and sown.',well:'The well is dug. Clean water, even in a drought.',granary:'The granary is finished. Food keeps far longer in it.',workshop:'The workshop opens its doors.',docks:'The docks reach out over the lake.',market:'The market opens. People come from beyond the hills to trade.',hall:'The great hall is finished. The people have a place to decide things together.',shrine:'The shrine is finished. '+(S.creed?CREED[S.creed][2]:'The people go there to pray.')}[s.k])}
/* building and making. Before there is a village, everyone puts part of each day into it, as long as there is food for tomorrow. Later everyone helps a little in the evenings, and builders do it all day. */
function work(live){const T=tally(),b=S.built,g=S.goods,n=live.length,tools=1+.3*toolCover();
  if(S.site&&S.site.k==='lean')return;
  if(!S.site){const k=nextSite(n);if(k)S.site={k,done:0,need:BUILD[k][1]}}
  const hands=mending(((T.plans.build||0)+T.adults*(has('village')||T.food<T.n*4400?.05:.3))*tools);
  if(S.site){const s=S.site;s.done+=hands;if(s.done>=s.need)finish(s)}
  for(const p of live){const m=p.job==='smith'&&b.forge?['iron',.3]:MAKES[p.job];if(m&&p.alive&&adult(p)&&g[m[0]]<n*1.5&&todo(p)==='craft')g[m[0]]+=m[1]*(works('workshop')?1.5:1)*p.health/100*skill(p)*(p.job==='smith'?fromOre():1)}
  g.pots*=1-1/300;g.cloth*=1-1/400;g.copper*=1-1/900;g.iron*=1-1/1500;g.salt=Math.max(0,g.salt-n/120)}
/* traders carry what is spare over the hills and bring back what is short */
function trade(live){if(!has('trade')||roadsShut())return;const g=S.goods,n=live.length;for(let i=Math.ceil((tally().plans.trade||0)*(works('market')?2:1));i>0;i--){
    const spare=['pots','cloth','copper','iron'].sort((a,b)=>g[b]-g[a])[0];if(g[spare]<n*.6+2||R()<.5)continue;g[spare]--;
    if(foodDays()<15){(S.store.Wheat||(S.store.Wheat={g:0})).g+=5000;continue}
    if(!S.salted){S.salted=1;note('The traders come home with something new: salt. Food will keep longer.')}
    const low=['cloth','copper'].find(k=>k!==spare&&g[k]<n*.3);if(low&&R()<.4)g[low]+=.7;else g.salt=Math.min(n*2,g.salt+3)}}

/* ---------- stories, prayer and the promise ---------- */
const noMonth=()=>({born:0,died:0,came:0,moved:0,left:0});
/* something worth remembering: told in the journal, and kept in the chronicle for good once there is writing */
function great(t){note(t);S.log[0].big=1;chronicle(t)}
function chronicle(t,d=S.day){if(!has('writing'))return;S.chron.push({d,t});
  /* the birth is never dropped, nor the great turns of history; the oldest of the rest make room */
  while(S.chron.length>200){const i=S.chron.findIndex(c=>!c.k&&!sacred(c.t));S.chron.splice(Math.max(0,i),1)}}
/* each story as it happened, then how it may change as it is retold. {who} is a name. */
const TELL={
  first:['the first two','Two people woke in this valley with no one to teach them.','Two people walked out of the morning mist, and the valley was their mother.','The valley was lonely, so it dreamed of two people, and they woke.'],
  fire:['the first fire','{who} kept the first fire alive through a whole night.','{who} carried the first fire down from the hills in bare hands.','The sun lent {who} a piece of itself, and has never asked for it back.'],
  death:['{who}','{who} is gone, who helped to build what we have.','When {who} died, no bird sang for a day.','{who} once moved a hill to let the morning in, and is still heard in the wind.'],
  rain:['the long rain','It rained for a month, and the lake climbed its banks.','It rained until the lake came up to the doors, and the people slept in the trees.','The lake once rose over everything, and only those who had shared their bread stayed dry.'],
  drought:['the dry season','The streams shrank, and the people dug for water.','For a whole year no cloud passed, and the people drank the dew.','The sky once closed its eyes, and opened them only when the quarrels stopped.'],
  storm:['the great storm','A storm tore across the valley for days.','The storm threw whole trees across the lake.','The wind once came looking for a thief, and turned over every roof to find him.'],
  sign:['the light in the sky','A great light hung in the sky for a month.','The light in the sky was so bright that the birds sang all night.','The light came to look at us, and went away to think about what it saw.'],
  sickness:['the sickness','A sickness went from bed to bed.','The sickness knocked on every door but one.','The sickness was a traveller nobody had welcomed.'],
  flood:['the flood','The lake came over its banks and took the grain.','The water stood so high that fish swam through the doors.','The lake came to visit, and had to be asked three times to go home.'],
  hunger:['the hungry time','There was a year when there was not enough to eat.','In the hungry time they boiled leather, and called it a feast.','Hunger once sat at the fire like a guest, until everyone gave it half of their bread.'],
  war:['the war','The war took {who} from us, and gave nothing back.','In the war the river ran backwards for a day, and {who} walked home along it.','{who} threw a sword into the lake, and it has been quiet ever since.'],
  gift:['the fallen deer','A deer was found beside the camp when food was needed.','The deer walked in by itself and lay down by the fire.','The deer came every winter until someone forgot to thank it.'],
  leaving:['those who left','{who} led families out of the valley to begin a new town.','{who} walked for forty days with a child on each shoulder.','{who} followed a white bird, and built where it slept.']};
const tellAs=(k,v,who)=>TELL[k][v].split('{who}').join(who||'someone');
const taleName=x=>x.k==='promise'?'the promise':tellAs(x.k,0,x.who);
function tale(k,who){wentWrong(k);if(!has('stories')||!TELL[k]||S.tales.some(x=>x.k===k&&(x.who===who||S.day-x.d<365)))return;
  const x={id:S.nid++,k,who:who||'',d:S.day,v:1,t:tellAs(k,1,who)};S.tales.push(x);for(const p of S.people)if(p.alive&&p.age>5*365)p.tales.push(x.id);
  if(k!=='leaving')chronicle(x.t);const lost=S.tales.filter(x=>x.k==='death');if(lost.length>3)dropTale(lost[0]);else if(S.tales.length>12)dropTale(S.tales.find(x=>x.k!=='first'&&x.k!=='promise'))}
function dropTale(x){S.tales=S.tales.filter(y=>y!==x);for(const p of S.people)p.tales=p.tales.filter(i=>i!==x.id)}
/* what the people pray to. They choose for themselves. Name, how the panel says it, what is said when the shrine opens. */
const CREED={sun:['The sun','They thank the sun for coming back each morning.','It opens to the east, for the first light.'],elders:['Those who came before','They speak to those who lived before them, and ask for advice.','Everyone lays down a stone for someone they miss.'],lake:['The lake','They believe the lake gives, takes and remembers.','A bowl of lake water stands in the middle.'],maker:['One maker','They believe one maker shaped everything, and hears them.','It is left empty inside, because no one knows what the maker looks like.']};
const belief=p=>p.bel<0||!S.creed?'':p.bel>=55?'Believes':p.bel>=30?'Doubts':'Does not care';
/* The promise. These words were chosen by the owner. They never change in the telling, and nothing in this step answers them. */
const PROMISE='A promise has been made to us. One day someone will come and set right what is broken. I do not know when. Tell your children, so that they are ready.';
/* The story of Christ is never an AI mind's to tell. Anything one says on it is thrown away, before the birth and after it. */
const NOTYET=/\b(jesus|christ\w*|messiah|yeshua|iyesus|nazareth|bethlehem|virgin|son of god|saviou?r|mary|joseph|salome|holy (child|one|spirit|family)|manger|three kings|angels?|crucif\w*|the cross|resurrect\w*|is risen|church\w*|baptis\w*|baptiz\w*|disciples?|apostles?|gospel|pentecost|easter|genna|timkat|hosanna|siklet|fasika|buhe)\b/i;
/* once the promise has been answered, the AI is not told, so it may not speak of the promise either */
const barred=t=>NOTYET.test(t)||!!S.star.born&&/\bpromise/i.test(t);
/* what a new discovery sets in motion */
function learned(k,p){lastFind={k,id:p.id};S.log[0].fresh=k;today('fresh',[...KNOW,...LATER].find(x=>x[0]===k)[1]);speak('find',p);
  if(k==='stories'){tale('first');if(has('fire'))tale('fire',p.name)}
  if(k==='prayer'){S.creed=pickOne(Object.keys(CREED));S.hope=S.day;note('For the first time, the people pray. '+CREED[S.creed][1])}
  if(k==='writing'){for(const x of S.tales)chronicle(x.t,x.d);note(S.tales.length?'The people press their stories into clay. From now on they will be read the same way every time.':'The people press marks into clay. What happens now will be remembered.')}}
/* once a month: stories pass to children of eight, change a little, or are lost; hearts turn towards belief or away */
function beliefs(live){if(!has('stories'))return;promise(live);if(S.day%30)return;live=live.filter(p=>p.alive);const kept=has('writing'),keeper=live.some(p=>p.job==='keeper'&&adult(p));
  for(const p of live)if(Math.floor(p.age/30)===97){const mum=byId(p.par[0]),dad=byId(p.par[1]),knows=(q,x)=>q&&q.alive&&q.tales.includes(x.id);
    for(const x of S.tales)if(!p.tales.includes(x.id)&&(kept||x.k==='promise'||(knows(mum,x)||knows(dad,x))&&R()<.8||keeper&&R()<.5))p.tales.push(x.id)}
  if(!kept)for(const x of S.tales.slice()){if(x.k==='promise')continue;
    if(!live.some(p=>p.tales.includes(x.id))){dropTale(x);note('No one is left who knows the story of '+taleName(x)+'.')}
    else if(x.v<3&&R()<.008){x.v++;x.t=tellAs(x.k,x.v,x.who);note('The story of '+taleName(x)+' has changed in the telling: “'+x.t+'”')}}
  if(S.creed)for(const p of live){if(p.age<12*365)continue;
    if(p.bel<0){const a=p.par.map(byId).filter(q=>q&&q.bel>=0);p.bel=clamp((a.length?a.reduce((s,q)=>s+q.bel,0)/a.length:55)+(R()-.5)*50,0,100);continue}
    const m=byId(p.mate);p.bel=clamp(p.bel+(R()-.5)*12+(46-p.bel)*.02+(S.built.shrine?.15:0)+(keeper?.1:0)+(S.fx.sign?4:0)+(p.health<50?(R()<.5?-5:5):0)+(m&&m.bel>=0?(m.bel-p.bel)*.02:0),0,100)}}
/* in any world that lasts, someone speaks of the promise within 25 years of the first prayer. After that the people wait, and count. */
function promise(live){if(!PROMISE||!S.creed)return;const q=S.promise;
  if(!q){if(live.length<12||R()>=.0003&&S.day-S.hope<25*365)return;const p=live.filter(p=>p.alive&&p.age>=30*365).sort((a,b)=>b.bel-a.bel)[0];if(!p)return;
    S.promise={d:S.day,who:p.name,gen:0};const x={id:S.nid++,k:'promise',who:p.name,d:S.day,v:1,t:PROMISE};S.tales.push(x);for(const o of live)if(o.age>5*365)o.tales.push(x.id);for(const t of S.towns)if(t.road)t.promise=1;
    p.deeds+=2;urgent=true;great(p.name+' stands up among the people and says: “'+PROMISE+'”');return}
  if(S.star.born)return;const g=Math.floor((S.day-q.d)/(25*365));if(g>q.gen){q.gen=g;great(g===1?'Children who never met '+q.who+' now teach the promise to children of their own. One generation has waited.':g+' generations have now waited on the promise.')}}

/* ---------- the birth of Christ ----------
   Every word here was approved by the owner. They are fixed: nothing in the simulation or the AI may add to them.
   Jesus, Mary and Joseph are never put in S.people, so hunger, illness and chance do not touch them. */
const BIRTH=[
  {t:'A new star stands in the sky. It is brighter than all the others.',q:'He shall be a staff to the righteous whereon to stay themselves and not fall,\nAnd he shall be the light of the Gentiles,\nAnd the hope of those who are troubled of heart.',by:'1 Enoch 48:4, translated by R. H. Charles, 1917'},
  {t:'Mary and Joseph come along the road. Mary is a virgin, and she is expecting a child by the Holy Spirit. Every house is full, so they shelter in a cave where animals are kept.'},
  {t:'In the night, Mary gives birth to her son. She wraps him and lays him in a manger. His name is Jesus.',q:'And I will build My sanctuary in their midst, and I will dwell with them …',by:'Jubilees 1:16, translated by R. H. Charles, 1913'},
  {t:'An angel tells the shepherds not to be afraid. The one who was promised has been born. The angels sing, and the shepherds go to the cave and find the child with his mother.'},
  {t:'The people waited for generations. This morning the waiting is over.'},
  {t:'Three kings come from far away, following the star. They bring gold for a king, incense for God, and myrrh for the death he will die.'}];
/* what people say when the news reaches them. A person's own words are one of these lines, never the AI's. */
const HEARD={yes:['I waited for this all my life, and so did my mother.','My grandmother said someone would come. I wish she had lived to hear it.','I saw the faces of those who came back from the cave. I believe them.','I believe it. I will tell my children, as I was told to wait.','I walked out last night just to look at the sky.'],
  no:['People see many things at night when they are tired.','We have waited so long. I would need to see it for myself.','Among the animals? That is not what I expected.','I hope it is true. I do not know yet.','I have a field to look after. Ask me another day.']};
const saidOf=p=>p.rise>0?RISEN.yes[p.rise-1]:p.rise<0?RISEN.no[-p.rise-1]:p.word>0?HEARD.yes[p.word-1]:p.word<0?HEARD.no[-p.word-1]:'';
/* the five signs that the world is ready: name, whether it is there, and how far along it is */
function signs(){const n=S.towns.length,r=S.towns.filter(t=>t.road).length,g=S.promise?Math.floor((S.day-S.promise.d)/(25*365)):0,led=S.leader&&n&&S.towns.every(t=>t.lead);
  return[['Towns',!!S.town&&n>=2,S.town?Math.min(n,2)+' of 2 other towns':'The valley is not a town yet'],['Roads',r>=2,Math.min(r,2)+' of 2 finished'],['Writing',has('writing'),'Not discovered yet'],['Rulers',!!led,S.leader?'No other towns to lead yet':'No leader yet'],['Waiting',g>=3,S.promise?Math.min(g,3)+' of 3 generations':'The promise has not been spoken']]}
const ready=()=>signs().every(s=>s[1]);
/* the word goes to the journal and the chronicle, marked so that it is never sent to the AI */
function holy(t,keep=true){if(keep)great(t);else note(t);S.log[0].holy=1}
/* At eight in the evening on 6 January. When the star stands in the sky (S.star.on), the world waits: 1 is the night of the birth, 2 is the coming of the kings. */
function starRises(){const s=S.star,a=dateOf(S.day);if(s.on||a.m!==0||a.d!==6)return;
  if(!s.born){if(s.called||s.pick!=='hold'&&ready())s.on=1}else if(!s.kings&&a.y-dateOf(s.born).y>=2)s.on=2;
  if(s.on){urgent=false;dirty=true;setSpeed(Math.min(speed,1))}}
/* the owner calls it: the world lives on to the evening of the next 6 January */
function callBirth(){const s=S.star;if(s.born||s.on||!ready())return false;s.called=1;let d=S.day;while(!(dateOf(d).m===0&&dateOf(d).d===6&&d*24+20>S.hr))d++;advance((d*24+20.01)/24-S.clock);return!!s.on}
/* the hours that go by between scenes, while the world is held */
function pass(h){while(S.hr%24!==h)hourTick();S.clock=S.hr/24}
/* a scene has begun. Each is told once and in order, and the world remembers how far it got. */
function tellScene(i){const s=S.star;if(!s.on||i!==s.at||(i===5)!==(s.on===2))return false;
  if(i===2){pass(0);s.born=S.day}
  if(i===4)pass(7);
  s.at++;holy(BIRTH[i].t);
  if(i===3){/* those who keep the goats are the first to know */const a=S.people.filter(p=>p.alive&&adult(p)).sort((x,y)=>(y.job==='farmer')-(x.job==='farmer')||x.id-y.id).slice(0,3);for(const p of a)p.word=1+Math.floor(R()*HEARD.yes.length);s.first=a.map(p=>p.id)}
  if(i===4)s.on=0;if(i===5){s.kings=S.day;s.on=0}
  dirty=true;return true}
const genna=(day=S.day)=>{if(!S.star.born||day<=S.star.born)return false;const a=dateOf(day);return a.m===0&&a.d===7};
/* once a month the news goes a little further. Some believe it, some doubt it, and some never hear. */
function hear(p){p.word=R()<clamp((p.bel<0?45:p.bel)*.007+.15,0,1)?1+Math.floor(R()*HEARD.yes.length):-1-Math.floor(R()*HEARD.no.length)}
function news(){const s=S.star;if(!s.born)return;findNazareth(S);risen();
  if(genna()&&S.people.some(p=>p.alive&&p.word>0)){const first=!s.feast;s.feast=S.day;holy(first?'One year has passed since the birth. Those who believe put on white and gather to remember it. Afterwards they play a game with sticks and a ball. They call the day Genna.':'It is Genna. The people put on white, remember the birth, and play with sticks and a ball.',first)}
  if(S.day%30!==3)return;const odds=S.day-s.born<3*365?.12:.02;
  const round=a=>{const by=new Map(a.map(p=>[p.id,p]));for(const p of a){if(p.age<8*365)continue;
    if(!p.word){if(R()<odds+(p.par.some(i=>(by.get(i)||{}).word>0)?.15:0))hear(p)}
    else if(R()<(p.word<0?.006:.003)){const was=p.word;hear(p);if(was>0===p.word>0)p.word=was}}};
  round(S.people.filter(p=>p.alive));
  for(const t of S.towns){if(!t.word){if(t.folk.some(p=>p.word))t.word=S.day;else if(t.road)t.word=S.day+walk(t)+Math.floor(R()*90);else continue}
    if(S.day<t.word)continue;if(!t.told){t.told=1;holy('News of the birth reaches '+t.name+(t.road?' by road.':'.'))}round(t.folk)}}

/* ---------- other towns ----------
   People there are kept in full, with their own names and families, but live by a monthly rule instead of an hourly one. */
const TOWNS=11,FIRSTTOWNS=4,TOWNCAP=150,FULL=130; /* most towns besides the first, how many of them the valley founds by itself, most people in each, and when the valley feels full */
/* towns founded later (t.far) know fewer of their people by name, so that a world with twelve places is still small enough to be saved. The others are counted (t.more). */
const capOf=t=>t&&t.far?80:TOWNCAP;
const PLACES='Oshala Temburi Narisa Dolume Velani Orobi Sumara Talwen Ikaro Benuri Harowe Marend Lisoro Kanduri Ashemi Welore Tamuri Belodan Sarenne Okuma Yalindi Marusha Fenara Duvane Ilmari Corosa'.split(' ');
const placeNew=()=>pickOne(PLACES.filter(n=>n!==S.place&&!S.towns.some(t=>t.name===n)));
const worldPop=()=>S.people.filter(p=>p.alive).length+S.towns.reduce((a,t)=>a+t.folk.length,0);
/* how far and which way, in radians on the globe. North is up. */
function wayTo(t){const n=t.lat-S.home.lat,e=(t.lon-S.home.lon)*Math.cos(S.home.lat);return{far:Math.hypot(n,e),n,e}}
/* days on foot, or by ship to a town across the sea */
const walk=t=>Math.max(1,Math.round(wayTo(t).far*6371/(t.sea?has('steam')?400:150:t.road?35:25)));
/* a road goes there. A town across the sea has news and trade by ship (t.road is 1), but no road. */
const byLand=t=>!!t.road&&!t.sea;
const heading=t=>{const w=wayTo(t);return['east','north-east','north','north-west','west','south-west','south','south-east'][(Math.round(Math.atan2(w.n,w.e)/(Math.PI/4))+8)%8]};
/* dry land a few days away, not on top of another town */
function findPlace(){const h=S.home;let best=null,top=-1e9;for(let i=0;i<400;i++){const a=R()*6.283,d=.016+R()*.03,lat=h.lat+Math.sin(a)*d,lon=h.lon+Math.cos(a)*d/Math.cos(h.lat),e=goodLand(lat,lon);
    const near=Math.min(...everyPlace().map(t=>Math.hypot(t.lat-lat,(t.lon-lon)*Math.cos(lat))),1),s=(e>0?1:e<0?-9:.3)+Math.min(near,.02)*40-d*4;if(s>top){top=s;best={lat,lon}}}return best}
/* someone, their partner, and the children still at home */
function household(p,all){const m=p.mate&&all.find(q=>q.id===p.mate);return all.filter(q=>q===p||q===m||q.age<16*365&&q.par.some(i=>i===p.id||m&&i===m.id))}
/* moving house. Nobody is copied: they leave one list as they join the other. */
function moveOut(who,t){for(const p of who)sellUp(p);const gone=new Set(who);S.people=S.people.filter(p=>!gone.has(p));sum={};S.month.left+=who.length;
  for(const p of who)t.folk.push({id:p.id,name:p.name,sex:p.sex,age:p.age,par:p.par,gran:p.gran,mate:p.mate,preg:p.preg,dad:p.dad,line:p.line,bel:p.bel,word:p.word||0,craft:p.craft||'',lit:p.lit||0,nat:p.nat,grown:p.grown||0})}
function moveIn(who,t){for(const p of who){const r=tie(p);r.at=0;happened(p,'v',S.place||'the valley')}const gone=new Set(who);t.folk=t.folk.filter(p=>!gone.has(p));sum={};S.month.moved+=who.length;
  for(const p of who)S.people.push({...person(p.sex,p.age,p.name,p.par),...p,w:p.age>16*365?p.sex==='f'?60:70:3.4+p.age/365*3.4,tales:p.age>8*365?S.tales.map(x=>x.id):[]})}
/* the valley is full: some young families go and begin a town of their own */
function settle(){const live=S.people.filter(p=>p.alive);if(putOff('town')||S.towns.length>=FIRSTTOWNS||live.length<FULL||foodDays()<10||S.day-Math.max(0,...S.towns.map(t=>t.d))<6*365||R()>=.004)return;
  const go=[],heads=live.filter(p=>p.sex==='f'&&p.mate&&p.age>19*365&&p.age<38*365).sort(()=>R()-.5);let lead=null;
  for(const w of heads){const h=household(w,live);if(h.some(p=>p.id===S.leader||p.away||go.includes(p)))continue;lead=lead||(R()<.5?w:byId(w.mate));go.push(...h);if(go.length>=30)break}
  if(go.length<16)return;
  crossroads('town','Families left to begin a new town',[['not','Everyone stays in the valley']]);
  if(!S.place){S.place=placeNew();note('Now that there will be two towns, the first one needs a name. The people call it '+S.place+'.')}
  const t={id:S.nid++,name:placeNew(),...findPlace(),d:S.day,by:lead.name,lead:lead.id,folk:[],river:null,road:0,more:0,rail:0,tales:[],shrine:0,keeper:'',creed:S.creed&&R()<.3?pickOne(Object.keys(CREED)):S.creed,promise:S.promise?1:0,mark:50,woe:null,sea:0,held:null};
  for(const n in S.store)S.store[n].g*=1-go.length/live.length*.5;
  moveOut(go,t);S.towns.push(t);urgent=true;great(lead.name+' leads '+go.length+' people out of the crowded valley to begin a new town, '+t.name+', '+walk(t)+' days’ walk to the '+heading(t)+'.');tale('leaving',lead.name);speak('leave',lead)}
function roadDone(){const t=S.towns.find(t=>!t.road);if(!t)return;t.road=1;if(S.promise)t.promise=1;great('The road to '+t.name+' is finished. The walk now takes '+walk(t)+' days, and news, goods and people can follow it.')}
/* a month in another town: birthdays, deaths, weddings and births, by the same family rules as the valley */
function townMonth(t){const by=new Map(t.folk.map(p=>[p.id,p])),dead=new Set(),room=clamp((capOf(t)-t.folk.length)/60,0,1)*(t.woe&&!t.woe.ill&&t.folk.length<t.woe.pop*.9?1.35:1),news=x=>{if(t.road||has('trade')&&R()<.4)note('Word from '+t.name+': '+x)};
  for(const p of t.folk){p.age+=30;const y=p.age/365;if(R()<((y<5?.002:.0007)+(y>55?.006*(y-54):0))*(blessed(t,'harvest')||blessed(t,'heal')?.6:1)){dead.add(p);S.census.died++;const m=by.get(p.mate);if(m)m.mate=0}}
  t.folk=t.folk.filter(p=>!dead.has(p));const alone=t.folk.filter(p=>!p.mate&&p.age>=18*365);
  for(const w of alone)if(w.sex==='f'&&!w.mate&&R()<.45){const m=alone.find(q=>!q.mate&&fit(w,q));if(m)pair(w,m)}
  const last=new Map();for(const c of t.folk)if(c.par.length)last.set(c.par[0],Math.min(c.age,last.get(c.par[0])??1e9));
  for(const m of t.folk.slice()){if(m.sex!=='f')continue;
    if(m.preg>0){m.preg-=30;if(m.preg<=0){m.preg=0;const sex=R()<.5?'f':'m';t.folk.push({id:S.nid++,name:nameNew(sex),sex,age:0,par:[m.id,m.dad],gran:[...m.par,...(m.line||[])],mate:0,preg:0,bel:-1});S.census.born++}continue}
    const dad=by.get(m.mate);if(!dad||dead.has(dad)||m.age<18*365||m.age>42*365||kin(m,dad)||(last.get(m.id)??1e9)<600)continue;
    if(R()<.16*room){m.preg=270;m.dad=dad.id;m.line=dad.par}}
  for(const p of t.folk)if(t.creed&&p.age>12*365)p.bel=p.bel<0?20+R()*60:Math.round(clamp(p.bel+(R()-.5)*12+(46-p.bel)*.02,0,100)*10)/10;
  if(!t.folk.some(p=>p.id===t.lead)){const a=t.folk.filter(p=>p.age>25*365&&p.age<65*365),own=realmOf(t.realm),king=own&&own.seat===t.id,p=king&&t.folk.filter(q=>q.par.includes(t.lead)&&q.age>=16*365).sort((x,y)=>y.age-x.age)[0]||(a.length?pickOne(a):t.folk.find(adult));if(p){t.lead=p.id;news(king?p.name+' is now '+(p.sex==='f'?'queen':'king')+' there.':'the people there have chosen '+p.name+' to lead them.')}}
  if(!t.creed&&S.creed&&(t.road||R()<.02))t.creed=S.creed;
  if(t.folk.length>=t.mark){news(t.name+' has grown to '+t.mark+' people.');t.mark+=50}
  /* goods along the road */
  if(t.road){const g=S.goods,n=tally().n;g.salt=Math.min(n*2,g.salt+t.folk.length/12);if(g.cloth<n*.5)g.cloth+=t.folk.length/60;if(foodDays()<15)(S.store.Wheat||(S.store.Wheat={g:0})).g+=t.folk.length*900}
  /* too few to go on: the last of them come home */
  if(t.folk.length<6){const l=t.folk.slice();moveIn(l,t);S.towns=S.towns.filter(x=>x!==t);if(byLand(t))S.built.road--;townLost(t);if(l.length)great('The last people of '+t.name+' come home to the valley. The town stands empty.')}}
/* those with no one to marry at home look in the other towns, most easily where there is a road. This is why strangers become rare. */
function weddings(){if(roadsShut())return;const spots=[null,...S.towns],all=t=>t?t.folk:S.people.filter(p=>p.alive),free=t=>all(t).filter(p=>!p.mate&&p.age>=18*365&&p.age<45*365);
  for(const A of spots){const home=free(A),a=home.find(p=>!home.some(q=>fit(p,q))&&R()<.5);if(!a)continue;
    for(const B of spots){if(A===B||R()>=((!A||A.road)&&(!B||B.road)?1:.25))continue;const b=free(B).find(q=>fit(a,q));if(!b)continue;
      const roomA=all(A).length<(A?capOf(A):CROWD),stay=t=>t?t.lead:S.leader,goes=roomA&&b.id!==stay(B)&&(R()<.5||a.id===stay(A))?b:a.id!==stay(A)?a:null;if(!goes)break;
      const from=goes===a?A:B,to=goes===a?B:A,who=household(goes,all(from));
      if(!from)moveOut(who,to);else if(!to)moveIn(who,from);else{const s=new Set(who);from.folk=from.folk.filter(p=>!s.has(p));to.folk.push(...who)}
      const list=[...S.people,...S.towns.flatMap(t=>t.folk)];pair(list.find(p=>p.id===a.id),list.find(p=>p.id===b.id));
      const other=goes===a?b:a;if(!from||!to)note(goes.name+(to?' leaves the valley for '+to.name+' to marry ':' comes from '+from.name+' to marry ')+other.name+'.');break}}}
function towns(){if(has('village'))settle();if(!S.towns.length)return;for(const t of S.towns.slice())if((S.day+t.id*7)%30===0)townMonth(t);if(S.day%30===15)weddings()}

/* ---------- the calendar: real months, real leap years. The first day is 1 March, year 1 ---------- */
const MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dateOf(day){const d=new Date(Date.UTC(2001,2,1)+day*864e5);return{d:d.getUTCDate(),m:d.getUTCMonth(),y:d.getUTCFullYear()-2000}}
let seasonMemo=[-1,0];
function seasonOf(day){if(seasonMemo[0]!==day)seasonMemo=[day,Math.floor(((dateOf(day).m+10)%12)/3)];return seasonMemo[1]}
/* once the birth has come, years are counted from it. That day is 7 January, year 1. */
const dateText=day=>{const a=dateOf(day),b=S&&S.star&&S.star.born,n=b?dateOf(b).y-a.y:0;return a.d+' '+MONTH[a.m]+', '+(!b?'year '+a.y:day>=b?'year '+(1-n):n?n+(n===1?' year':' years')+' before the birth':'just before the birth')};
/* ---------- the hours of a day ---------- */
const hourNow=()=>S.hr%24,asleep=h=>h>=21||h<6,MEAL=[7,12,18],WORK=h=>h>=8&&h<18&&h!==12;
const FOODWORK=['gather','fish','hunt','farm'],PLANNEEDS={fish:'fishing',hunt:'spears',farm:'farming',trade:'trade',pray:'prayer'};
/* what someone does today: their own mind's choice for three days, then their work. Hunger comes before everything. */
/* a plan from the AI is for the next three days. After that they go back to their own work, or a fast forward would leave them on one plan for years. */
function planOf(p){if(p.away)return'trade';const T=tally();let plan=S.hr-(p.mind||-99)<=72?p.plan:p.job?JOB[p.job][1]:'gather';
  if(PLANNEEDS[plan]&&!has(PLANNEEDS[plan])||plan==='craft'&&!MAKES[p.job]||plan==='mine'&&!S.built.mine)plan='gather';if(p.nurse&&S.plague)plan='care';if(T.food<T.n*4400&&!FOODWORK.includes(plan))plan='gather';return plan}
/* wild land, water and fields each feed only so many workers */
function share(plan){const w=tally().plans[plan]||1;return Math.min(1,(plan==='gather'?25:plan==='hunt'?8:plan==='fish'?(S.built.docks?24:has('boats')?14:8):S.built.field*6)/w)}
const WILD=Object.keys(FOOD).filter(n=>!['Salmon','Venison','Wheat','Goat milk','Goat meat'].includes(n));
/* what this hour offers to each kind of work: which foods, and how generous the land is */
function offer(plan){const T=tally();if(T.land[plan])return T.land[plan];const fx=S.fx,season=seasonOf(S.day);
  const list=(plan==='fish'?['Salmon']:plan==='hunt'?['Venison']:plan==='farm'?['Wheat','Wheat','Goat milk','Goat meat']:[...WILD,'Wheat']).filter(n=>FOOD[n][4][season]>0&&(!FOOD[n][5]||has(FOOD[n][5])));
  const grow=(fx.drought?(S.built.well&&plan==='farm'?.6:.35):1)*(fx.rain?1.3:1)*(fx.storm?.4:1)*(fx.harvest&&plan!=='hunt'?1.35:1);
  return T.land[plan]={season,list,budget:(has('tools')?9000:7000)*(1+.25*toolCover())*grow*share(plan)*(plan==='farm'?(S.built.mill?1.5:1.3)*(has('farm')?1.35:1)*fieldLuck():plan==='hunt'?1+.05*edgeOf():1)*(season===3?.6:1)}}
function forage(p){const plan=todo(p);if(!FOODWORK.includes(plan))return;const o=offer(plan),list=o.list;if(!list.length)return;
  const skill=(p.health/100)*(p.cond['a broken bone']?.2:1)*(p.cond['a fever']?.4:1),n=plan==='gather'&&has('farming')&&R()<.25?'Wheat':list[Math.floor(R()*list.length)],f=FOOD[n];
  (S.store[n]||(S.store[n]={g:0})).g+=Math.min(o.budget*skill/9*f[4][o.season]/f[0]*100*(.5+R()),1800)}
function meal(p){const need=(adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100)/3,e=p.eat||(p.eat={k:0,v:0,p:0});
  if(p.age<730&&S.people.some(q=>q.alive&&p.par.includes(q.id))){e.k+=need;e.v+=10;e.p+=7;return}
  let got=0;for(const n of EATFIRST){if(got>=need)break;if(!S.store[n])continue;const f=FOOD[n],s=S.store[n],g=Math.min(s.g,(need-got)/f[0]*100,400);if(g<=0)continue;s.g-=g;got+=g*f[0]/100*(has('cooking')?1.15:1);e.p+=g*f[1]/100;e.v+=g*f[2]/100*(has('cooking')?.7:1);
    if(n==='Mushrooms'&&!has('herbs')&&R()<.004)ill(p,'food poisoning',5);if((n==='Venison'||n==='Salmon')&&!has('cooking')&&R()<.0035)ill(p,'a stomach infection',7)}
  /* trains bring fruit from warmer places, in every season */if(S.built.rail){e.v+=5;got+=15}
  e.k+=got}
function hourTick(){S.hr++;const h=S.hr%24;if(h===0)tick();if(h===6)dawn();waking();dirty=true;const live=S.people.filter(p=>p.alive),nap=asleep(h);
  if(MEAL.includes(h))for(const p of live.slice().sort((a,b)=>a.age-b.age))meal(p);
  if(nap){for(const p of live)p.energy=Math.min(100,p.energy+9)}
  else{const drink=(h%3===1?(S.fx.drought&&!S.built.well?8:12):0)-3,work=WORK(h);for(const p of live){if(work&&adult(p))forage(p);
    p.water=clamp(p.water+drink,0,100);p.energy=Math.max(0,p.energy-(p.plan==='rest'?2:5))}}
  /* the shelter of branches goes up on the first day, hour by hour, so that they have a roof by the first evening */
  if(S.site&&S.site.k==='lean'&&WORK(h)){S.site.done+=live.filter(adult).length*.06;if(S.site.done>=S.site.need)finish(S.site)}
  if(h===20)starRises();if(S.star.born)lifeStops()}
/* move the world on by a number of days, hour by hour. It stands still while the star waits for the owner. */
/* true once nobody in the valley is alive: the days stop there */
const over=()=>!S.people.some(p=>p.alive);
function advance(days){if(S.star.on)return 0;if(over()){S.clock=S.hr/24;setSpeed(0);return 0}S.clock+=days;let n=0;while(S.hr<Math.floor(S.clock*24+1e-7)){hourTick();n++;if(S.star.on||S.hr%24===0&&over())break}if(S.star.on||over())S.clock=S.hr/24;return n}
/* fills in anything an older saved world does not have yet. Every new field on S or on a person needs a line here. */
function repair(s){const set=(o,d)=>{for(const k in d)if(o[k]==null)o[k]=d[k]};
  if(s.hr==null){s.hr=s.day*24+7;s.clock=s.hr/24}set(s,{sound:.7,mute:0});
  if(!s.earth){if(s.home)ontoEarth(s);s.earth=1}
  const old=s.built==null,live=s.people.filter(p=>p.alive);
  set(s,{built:{},goods:{},month:{},census:{base:live.length},towns:[],place:'',creed:'',tales:[],chron:[],promise:null,hope:0,site:null,leader:0,since:0,trust:60,rule:'',ruled:-9999,mindRule:-9999,town:0,salted:0,star:{},money:null,shops:[],realms:[],realm:0,war:null,wars:0,more:0,firms:[],bank:null,paper:null,homes:{},radio:null,feed:null,arrived:0,naz:null});
  /* there was a town wall once. The land is open now. */
  if(s.site&&s.site.k==='wall')s.site=null;
  if(s.built.wall)s.log.unshift({d:s.day,h:s.hr%24,t:'The town wall is taken down, stone by stone. Now the land is open on every side.',ai:false});delete s.built.wall;
  if(s.money)set(s.money,{city:0});
  set(s.star,{pick:'let',called:0,on:0,at:0,born:0,kings:0,feast:0,first:[]});
  set(s.built,{lean:0,home:0,brick:0,field:0,well:0,granary:0,workshop:0,docks:0,market:0,hall:0,shrine:0,road:0,forge:0,school:0,mill:0,stone:0,castle:0,press:0,bank:0,factory:0,rail:0,hospital:0,church:0,store:0,power:0,cinema:0,mast:0,super:0,wind:0,gate:0,mine:0});set(s.census,{base:0,born:0,died:0,came:0,out:0});set(s.goods,{pots:0,cloth:0,copper:0,iron:0,salt:0,ore:0});set(s.month,noMonth());
  for(const p of s.people){set(p,{par:[],mate:0,job:'',deeds:0,mind:0,bel:-1,word:0,rise:0,coins:0,firm:0});if(!p.tales)p.tales=[];if(!p.gran)p.gran=p.par.flatMap(i=>(s.people.find(q=>q.id===i)||{par:[]}).par||[])}
  if(old){/* keep the huts, the field and the couples that were already there */
    if(s.know.includes('shelter'))s.built.home=Math.min(12,Math.ceil(live.length/2));if(s.know.includes('farming'))s.built.field=1;
    const wed=(a,b)=>{const x=live.find(p=>p.id===a),y=live.find(p=>p.id===b);if(x&&y&&!x.mate&&!y.mate){x.mate=b;y.mate=a}};
    for(const p of live){if(p.preg){const dad=s.people.find(q=>q.id===p.dad);p.line=dad?dad.par:[];wed(p.id,p.dad)}}
    for(const p of s.people)if(p.par.length===2)wed(p.par[0],p.par[1])}
  for(const t of s.towns)set(t,{realm:0,more:0,rail:0});
  {const older=s.kin==null&&(s.day>0||s.people.length>0);repairFortunes(s,older);repairLives(s,older);repairRecovery(s);repairWill(s);repairBonds(s);repairWander(s);repairStrife(s);repairLore(s);repairExpand(s)}
  if(!s.life)catchUp(s);
  findNazareth(s);
  if(!s.when){s.when={};const was=S;S=s;
    /* the journal and the chronicle may still tell when something was discovered */
    for(const l of[...s.log].reverse().concat(s.chron)){const k=KNOW.find(k=>l.t.endsWith(' discovers something new: '+k[1].toLowerCase()+'.'));if(k&&s.when[k[0]]==null)s.when[k[0]]=l.d}
    mark(-1);S=was}
  return s}
/* who goes to the cinema this evening */
const atPictures=p=>S.built.cinema>0&&p.age>6*365&&(p.id+S.day)%6===0;
function doing(p){const h=hourNow();if(p.away)return awayText(p);if(festToday()&&festHours(h)&&p.age>4*365&&!sickOf(p))return'Dancing at '+FESTS[festToday()][2];if(sickOf(p))return'Ill in bed';{const n=S.law.now;if(n&&n.d===S.day&&h>=10&&h<12&&S.built.gate){if(p.id===n.j)return'Hearing a quarrel at the gate';if(p.id===n.a||p.id===n.b)return'At the gate, over '+n.what}}if(asleep(h))return'Asleep';if(MEAL.includes(h))return'Eating';if(h===6&&S.built.shrine&&belief(p)==='Believes')return'Praying at the shrine';if(h>=19&&atPictures(p))return'At the pictures';if(h>=19&&S.feed&&p.id%3===0)return'Looking at a phone';if(h>=19&&S.radio&&S.radio.tv&&p.id%3===1)return'Watching television';if(h>=19)return S.radio&&p.id%2?'Listening to the radio':has('stories')?'Telling stories by the fire':'Sitting with the others';if(!adult(p))return'Playing near the camp';return atWork(p,planOf(p))}
/* the words for each kind of work */
function atWork(p,k){return k==='pray'&&p.job==='keeper'?(has('writing')?'Writing down the stories':'Teaching the old stories'):k==='craft'?{potter:'Shaping clay',weaver:'Weaving cloth',smith:'Working copper'}[p.job]:k==='work'&&workAt(p)?workAt(p)[1]:k==='build'&&S.woe&&S.woe.broke.length&&(p.id%5<3||!S.site)?'Mending '+(typeof S.woe.broke[0]==='number'?'a '+(S.woe.k==='war'?'burnt':S.woe.k==='flood'?'ruined':'empty')+' house':'the '+BUILD[S.woe.broke[0]][0].toLowerCase()):k==='build'&&S.site?'Building: '+BUILD[S.site.k][0].toLowerCase():k==='gather'&&S.built.super?'Shopping for food':DO[k]}
const DO={gather:'Looking for food',fish:'Fishing',hunt:'Hunting',experiment:'Trying things out',explore:'Exploring',build:'Building',rest:'Resting',care:'Caring for the others',farm:'Working the fields',craft:'Making things',trade:'Trading',pray:'Praying',teach:'Teaching the children',guard:'Keeping watch',work:'At work',mine:'Digging for ore'};
