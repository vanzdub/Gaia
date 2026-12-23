/* Bodies, food, illness, birth, death and discovery. No drawing in here. */
/* name, kcal/100g, protein g, vitamin C mg, days before spoiling, season growth [spring,summer,autumn,winter], needs */
const FOOD={'Blueberries':[57,.7,10,5,[0,1,.6,0]],'Wild apples':[52,.3,5,40,[0,.2,1,.1]],'Rosehips':[162,1.6,426,40,[0,0,1,.5]],'Nettles':[42,2.7,100,3,[1,.6,.3,0]],'Wild roots':[86,1.6,17,30,[.7,.7,1,.5]],'Hazelnuts':[628,15,6,200,[0,.1,1,0]],'Mushrooms':[22,3.1,2,3,[.3,.3,1,0]],'Eggs':[143,12.6,0,14,[1,.4,0,0]],'Salmon':[208,20,4,2,[.7,.6,1,.2],'fishing'],'Venison':[158,30,0,3,[.7,.8,1,.6],'spears'],'Wild grain':[340,13,0,400,[.1,.8,1,0],'tools'],'Wheat':[340,13,0,600,[.4,1,1,.2],'farming']};
const KNOW=[['fire','Fire',[]],['tools','Stone tools',[]],['words','Spoken words',[]],['shelter','Huts',['tools']],['cooking','Cooking',['fire']],['fishing','Fishing',['tools']],['spears','Spear hunting',['tools']],['clothing','Hide clothing',['spears']],['herbs','Healing herbs',['words']],['drying','Drying food',['cooking']],['counting','Counting',['words']],['farming','Farming',['drying','counting']],['pottery','Pottery',['farming']],['village','First village',['pottery','shelter']]];
const PLANS=['gather','fish','hunt','experiment','explore','build','rest','care'];
const SEASON=['Spring','Summer','Autumn','Winter'];
let S=null,speed=0,dirty=false,urgent=false;
function person(sex,age,name,par){return{id:S.nid++,name,sex,age,par:par||[],w:age<365?3.4:sex==='f'?60:70,water:90,energy:90,vitc:80,pro:80,health:100,cond:{},alive:true,plan:'gather',thought:'',preg:0,kcal:0}}
function newWorld(){seed=1+Math.floor(R()*1e9);home=findHome();S={seed,home,day:0,hr:7,clock:7/24,nid:1,people:[],store:{},know:[],log:[],fx:{},sign:''};
S.people.push(person('f',20*365,'The woman'),person('m',21*365,'The man'));note('Two people open their eyes on an empty Earth. They have no words, no tools and no food.')}
function note(t,ai){S.log.unshift({d:S.day,h:S.hr%24,t,ai:!!ai});S.log.length=Math.min(S.log.length,60);dirty=true}
const has=k=>S.know.includes(k),adult=p=>p.age>=16*365;
function ill(p,k,days){if(!p.cond[k]){p.cond[k]=days;note(p.name+' has '+k+'.');urgent=true}}
function die(p,why){p.alive=false;urgent=true;note(p.name+' has died at age '+Math.floor(p.age/365)+' ('+why+').')}
function kin(a,b){return a.par.includes(b.id)||b.par.includes(a.id)||a.par.some(i=>b.par.includes(i))}
function tick(){S.day++;const season=seasonOf(S.day),fx=S.fx;for(const k in fx)if(--fx[k]<=0)delete fx[k];
const live=S.people.filter(p=>p.alive);if(!live.length){setSpeed(0);return}
for(const n in S.store){const s=S.store[n],life=FOOD[n][3]*(has('drying')?4:1)*(has('pottery')?1.5:1);s.g*=1-1/Math.max(2,life);if(s.g<20)delete S.store[n]}
for(const p of live){if(!adult(p))continue;
let plan=p.plan;const stock=kcalStored(),need=live.length*2200;if(stock<need*2&&!['gather','fish','hunt'].includes(plan))plan='gather';
if(plan==='fish'&&!has('fishing'))plan='gather';if(plan==='hunt'&&!has('spears'))plan='gather';
if(['gather','fish','hunt'].includes(plan)){if(R()<.004)ill(p,R()<.25?'a broken bone':'a deep cut',R()<.25?50:12)}
const odds={experiment:.035,explore:.015,build:.012}[plan]||.004;
if(R()<odds*(fx.sign?2:1)){const open=KNOW.filter(k=>!has(k[0])&&k[2].every(has));if(open.length){const k=open[Math.floor(R()*open.length)];S.know.push(k[0]);urgent=true;note(p.name+' discovers something new: '+k[1].toLowerCase()+'.')}}
if(plan==='explore'&&R()<.02){note(p.name+' comes back with rosehips from a far slope.');(S.store.Rosehips||(S.store.Rosehips={g:0})).g+=900}}
let pool=live.slice().sort((a,b)=>a.age-b.age);
for(const p of pool){p.age++;const need=adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100;const e=p.eat||{k:0,v:0,p:0},got=e.k,vc=e.v,pr=e.p;p.eat={k:0,v:0,p:0};p.kcal=Math.round(got);const adultW=p.sex==='f'?60:70;
if(adult(p))p.w=clamp(p.w+(got-need)/7700+(got>=need*.95?(adultW-p.w)*.01:0),25,95);else p.w=Math.max(2,p.w+(got>=need*.8?.008:-.02));
p.vitc=clamp(p.vitc+(vc>=10?2:-1),0,100);p.pro=clamp(p.pro+(pr>=(adult(p)?50:15)?2:-1.5),0,100);

if(p.vitc<8)ill(p,'scurvy',20);if(R()<.0012)ill(p,'a fever',9);
let dmg=0,cause='';const hurt=(v,c)=>{dmg+=v;cause=c};
if(got<need*.5)hurt(1.5,'hunger');if(adult(p)&&p.w<42)hurt(3,'starvation');if(p.water<30)hurt(6,'thirst');
if(season===3&&!has('clothing'))hurt(has('fire')||has('shelter')?.2:1.4,'cold');
for(const c in p.cond){hurt({'scurvy':1,'a fever':2.5,'a deep cut':.8,'food poisoning':4,'a stomach infection':3,'a broken bone':.5}[c]*(has('herbs')?.5:1),c);
if(c==='a deep cut'&&R()<.02&&!has('herbs'))ill(p,'a fever',10);if(c==='scurvy'){if(p.vitc>30)delete p.cond[c]}else if(--p.cond[c]<=0){delete p.cond[c];note(p.name+' recovers from '+c+'.')}}
p.health=clamp(p.health+(dmg?-dmg:3)+1,0,100);
if(p.health<=0)die(p,cause||'illness');else if(p.age>55*365&&R()<.0002*(p.age/365-54))die(p,'old age')}
for(const m of live){if(!m.alive||m.sex!=='f')continue;
if(m.preg){if(--m.preg===0){const sex=R()<.5?'f':'m',c=person(sex,0,'Child '+(S.nid),[m.id,m.dad]);S.people.push(c);urgent=true;note(m.name+' gives birth to a '+(sex==='f'?'girl':'boy')+'.');if(R()<(has('herbs')?.01:.04))die(m,'childbirth')}continue}
if(m.age<18*365||m.age>42*365||m.health<70||live.length>=60)continue;const dad=live.find(q=>q.alive&&q.sex==='m'&&q.age>=18*365&&q.health>60&&!kin(m,q));
if(dad&&!live.some(c=>c.alive&&c.par[0]===m.id&&c.age<600)&&R()<.006){m.preg=270;m.dad=dad.id}}
if(S.day%365===0){const single=live.find(p=>p.alive&&p.par.length&&p.age>=18*365&&!live.some(q=>q.alive&&q.sex!==p.sex&&q.age>=18*365&&!kin(p,q)));
if(single&&live.length<58){const s=person(single.sex==='f'?'m':'f',19*365+Math.floor(R()*1500),'Stranger '+S.nid);S.people.push(s);urgent=true;note('A stranger walks in from beyond the hills. They were not alone on this Earth.')}}
if(seasonOf(S.day-1)!==season)note(SEASON[season]+' arrives.');
const gone=S.people.filter(p=>!p.alive);if(gone.length>40)S.people=S.people.filter(p=>p.alive||!gone.slice(0,-40).includes(p));dirty=true}
const kcalStored=()=>Object.entries(S.store).reduce((a,[n,s])=>a+s.g*FOOD[n][0]/100,0);

/* ---------- the calendar: real months, real leap years. The first day is 1 March, year 1 ---------- */
const MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dateOf(day){const d=new Date(Date.UTC(2001,2,1)+day*864e5);return{d:d.getUTCDate(),m:d.getUTCMonth(),y:d.getUTCFullYear()-2000}}
function seasonOf(day){return Math.floor(((dateOf(day).m+10)%12)/3)}
const dateText=day=>{const a=dateOf(day);return a.d+' '+MONTH[a.m]+', year '+a.y};
/* ---------- the hours of a day ---------- */
const hourNow=()=>S.hr%24,asleep=h=>h>=21||h<6,MEAL=[7,12,18],WORK=h=>h>=8&&h<18&&h!==12;
function planOf(p){let plan=p.plan;const need=S.people.filter(q=>q.alive).length*2200;if(kcalStored()<need*2&&!['gather','fish','hunt'].includes(plan))plan='gather';if(plan==='fish'&&!has('fishing')||plan==='hunt'&&!has('spears'))plan='gather';return plan}
function forage(p){const fx=S.fx,season=seasonOf(S.day),plan=planOf(p);if(!['gather','fish','hunt'].includes(plan))return;
  const skill=(p.health/100)*(p.cond['a broken bone']?.2:1)*(p.cond['a fever']?.4:1),grow=(fx.drought?.35:1)*(fx.rain?1.3:1)*(fx.storm?.4:1);
  const list=Object.keys(FOOD).filter(n=>{const f=FOOD[n];return f[4][season]>0&&(!f[5]||has(f[5]))&&(plan==='fish'?n==='Salmon':plan==='hunt'?n==='Venison':!['Salmon','Venison','Wheat'].includes(n)||(n==='Wheat'&&has('farming')))});if(!list.length)return;
  const n=has('farming')&&R()<.25&&list.includes('Wheat')?'Wheat':list[Math.floor(R()*list.length)],f=FOOD[n],budget=(has('tools')?9000:7000)*skill*grow*(season===3?.6:1);
  (S.store[n]||(S.store[n]={g:0})).g+=Math.min(budget/9*f[4][season]/f[0]*100*(.5+R()),1800)}
function meal(p){const need=(adult(p)?(p.sex==='f'?2100:2500)+(p.preg?300:0):600+p.age/365*100)/3,e=p.eat||(p.eat={k:0,v:0,p:0});
  if(p.age<730&&S.people.some(q=>q.alive&&p.par.includes(q.id))){e.k+=need;e.v+=10;e.p+=7;return}
  let got=0;for(const n of Object.keys(S.store).sort((a,b)=>FOOD[a][3]-FOOD[b][3])){if(got>=need)break;const f=FOOD[n],s=S.store[n],g=Math.min(s.g,(need-got)/f[0]*100,400);if(g<=0)continue;s.g-=g;got+=g*f[0]/100*(has('cooking')?1.15:1);e.p+=g*f[1]/100;e.v+=g*f[2]/100*(has('cooking')?.7:1);
    if(n==='Mushrooms'&&!has('herbs')&&R()<.004)ill(p,'food poisoning',5);if((n==='Venison'||n==='Salmon')&&!has('cooking')&&R()<.0035)ill(p,'a stomach infection',7)}
  e.k+=got}
function hourTick(){S.hr++;const h=S.hr%24;if(h===0)tick();dirty=true;const live=S.people.filter(p=>p.alive),nap=asleep(h);
  if(MEAL.includes(h))for(const p of live.slice().sort((a,b)=>a.age-b.age))meal(p);
  for(const p of live){if(WORK(h)&&adult(p))forage(p);
    p.water=clamp(p.water-(nap?0:3)+(!nap&&h%3===1?(S.fx.drought?8:12):0),0,100);p.energy=clamp(p.energy+(nap?9:p.plan==='rest'?-2:-5),0,100)}}
/* move the world on by a number of days, hour by hour */
function advance(days){S.clock+=days;let n=0;while(S.hr<Math.floor(S.clock*24+1e-7)&&S.people.some(p=>p.alive)){hourTick();n++}return n}
function repair(s){if(s.hr==null){s.hr=s.day*24+7;s.clock=s.hr/24}return s}
function doing(p){const h=hourNow();if(asleep(h))return'Asleep';if(MEAL.includes(h))return'Eating';if(h>=19)return'Sitting with the others';if(!adult(p))return'Playing near the camp';return DO[planOf(p)]}
const DO={gather:'Looking for food',fish:'Fishing',hunt:'Hunting',experiment:'Trying things out',explore:'Exploring',build:'Building',rest:'Resting',care:'Caring for the others'};
