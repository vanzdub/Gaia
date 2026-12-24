/* The age of machines: companies, the bank, the newspaper. And, from long before that, the part of each town that is counted in numbers. No drawing.
   The people in S.people and in each town's folk are still known one by one. S.more and each town's t.more count everyone else who lives there. */
const everyoneElse=()=>S.more+S.towns.reduce((a,t)=>a+t.more,0);
const souls=()=>worldPop()+everyoneElse();
const cityOf=t=>t?t.folk.length+t.more:S.people.filter(p=>p.alive).length+S.more;

/* ---------- the growing city ---------- */
/* how many a place could feed and house, beyond those we know by name: first what the early inventions make room for, then the machines */
const ROOMFOR={iron:500,wheel:300,coins:300,shops:200,law:200,mill:400,stone:300,paper:200,compass:200};
function room(t){const pull=t?.18+(t.id*37%50)/100:1,rail=t?t.rail:S.towns.some(x=>x.rail);
  return(Object.keys(ROOMFOR).reduce((n,k)=>n+(has(k)?ROOMFOR[k]:0),0)+(has('farm')?500:0)+(has('factory')?4400:0)+(rail?16000:0)+(has('gas')?4000:0)+(S.built.power?38000:0)+(has('tall')?26000:0)+(has('line')?40000:0)+(has('super')?20000:0)+(has('chip')?40000:0)+(has('net')?60000:0))*(has('vaccine')?1.3:1)*(has('clean')?1.6:1)*pull}
const MARKS=[500,1e3,5e3,1e4,25e3,5e4,1e5,2e5,3e5,5e5];
/* when the old houses are full, a young family leaves them. From then on they are counted, no longer known one by one. */
function moveOutside(){const live=S.people.filter(p=>p.alive);if(!S.more||live.length<=CROWD+25)return;const busy=p=>p.id===S.leader||shopOf(p)||ownFirm(p)||(S.flocks||[]).some(f=>f.who===p.id);
  for(const w of live.filter(p=>p.sex==='f'&&p.mate&&p.age>19*365&&p.age<38*365).sort(()=>R()-.5)){const go=household(w,live),m=byId(w.mate);if(!m||go.length>7||go.some(busy))continue;
    for(const p of go){sellUp(p);tie(p).at=-1;happened(p,'v','the new houses')}const gone=new Set(go);S.people=S.people.filter(p=>!gone.has(p));sum={};S.more+=go.length;S.month.left+=go.length;S.census.out+=go.length;
    note(w.name+' and '+m.name+(go.length>2?' and their '+(go.length===3?'child':'children'):'')+' build a house beyond the old ones, and move in.');return}}
/* once a month */
function cities(){moveOutside();if(!has('farm')&&!(S.star.born&&has('iron')&&has('village')))return;for(const t of[null,...S.towns]){const o=t||S,n=o.more,most=room(t);
    if(!n){if((t?t.folk.length:S.people.filter(p=>p.alive).length)<(t&&t.far?55:t||has('farm')?110:180))continue;o.more=6;
      if(!t)turning('The valley is full, and still more children are born. Young families build new houses beyond the old ones. Those who live there are counted now, no longer known one by one.');continue}
    /* the families in the old houses have more children than there is room for: a few go to live in the new ones every year. In the valley more of them are seen leaving, in moveOutside() */const spill=(t?8:4)*(t?.18+(t.id*37%50)/100:1)/12*Math.max(0,1-n/most);
    const rate=(has('factory')?.058:has('farm')?.03:.012)-(has('factory')&&!has('clean')?.006:0),was=n;
    o.more=Math.max(6,Math.floor(n*(1+rate/12*(1-n/most))+spill+(R()-.5)*Math.sqrt(n)*(has('farm')?.3:.12)+R()));
    for(const k of MARKS)if(was<k&&o.more>=k&&!(o.top>=k)){o.top=k;const text=(t?t.name:S.place||'The city')+' now has more than '+k.toLocaleString('en')+' people.';
      if(!t)turning(text+({1e3:' Most of them live in rows of new houses.',1e4:' On some streets nobody knows their neighbours.',1e5:' At night its lights can be seen from the far side of the lake.'}[k]||''));else if(k>=5e3)great(text)}}
  /* a town whose old families have died out still has its streets: some who live there are now known by name */
  for(const t of S.towns)if(t.folk.length<12&&t.more>60){for(let i=0;i<5;i++){const w=person('f',(20+R()*8)*365|0,nameNew('f')),m=person('m',w.age+R()*900|0,nameNew('m'));pair(w,m);for(const p of[w,m])t.folk.push({id:p.id,name:p.name,sex:p.sex,age:p.age,par:[],gran:[],mate:p.mate,preg:0,bel:-1,word:0})}t.more-=10;S.census.came+=10}}

/* ---------- companies ----------
   Each has an owner from the valley, workers, something it makes, and coins of its own. Coins only change hands here too:
   S.money.city is what the people of the streets hold between them, all towns together. */
/* what it is, what it sells, the word in its name, what must be known, how much of it people want, how many such companies there may be */
const WARE={trade:['Trading company','salt, cloth and spices from far away','Trading','company',1,2],print:['Printing house','books and newspapers','Press','print',.6,2],cloth:['Cloth works','cloth','Cloth','company',1.5,3],iron:['Iron works','iron and tools','Iron','company',1.2,2],pots:['Pottery works','cups and plates','Pottery','company',.8,2],
  food:['Food works','flour, bread and tinned fish','Foods','factory',1.6,3],engine:['Engine works','steam engines','Engines','factory',1.1,2],gas:['Gas company','light for streets and houses','Gas','gas',.8,1],soap:['Soap works','soap','Soap','clean',.6,2],rail:['Railway company','journeys by train','Railway','rail',1.7,1],
  store:['Department store','everything under one roof','Store','store',1.5,2],phone:['Telephone company','calls from house to house','Telephone','phone',.9,1],power:['Power company','electric light','Electric','power',1.6,1],car:['Car works','cars','Motors','car',1.8,3],film:['Picture company','moving pictures','Pictures','film',.7,2],radio:['Radio works','radios and lamps','Radio','radio',.9,2],
  super:['Supermarkets','food, soap and everything else','Market','super',1.7,2],air:['Airline','journeys by air','Airways','air',1.1,2],computer:['Computer company','computers and phones','Computers','computer',1.4,2],soft:['Software company','programs and games','Software','desk',1.3,2],net:['Internet company','the internet','Net','net',1.4,2],sun:['Solar company','light from the sun','Solar','sun',.9,1]};
/* how much people want it now: gaslight goes out as electric light comes in, and few can buy a car until many are made */
const FADES={gas:()=>1-homesWith('light')*.9,car:()=>has('line')?1:.35,film:()=>1-homesWith('tv')*.5,print:()=>1-homesWith('net')*.5,engine:()=>has('chip')?.4:1,phone:()=>1+homesWith('mobile'),radio:()=>1+homesWith('tv')*.6,store:()=>has('super')?.6:1,computer:()=>.3+homesWith('desk')+homesWith('mobile')*.5,sun:()=>.3+homesWith('sun')};
const wanted=k=>WARE[k][4]*(FADES[k]?FADES[k]():1);
/* names the people give them. Nothing here is a real company. */
const TITLE='Three Hills|Old Lake|Tall Pine|Long Road|Stone Bridge|Early Bell|Far Shore|Quiet Water|High Field|First Fire|Copper Moon|Two Rivers|Wide Valley|Open Gate'.split('|');
const firmOf=p=>S.firms.find(f=>f.id===p.firm),ownFirm=p=>S.firms.find(f=>f.owner===p.id);
const wage=()=>has('line')?10:has('factory')?8:5.5,output=()=>has('line')?17.5:has('factory')?14:9;
const MACHINE=['cloth','iron','pots','food','engine','soap','car','radio','computer'];
/* is it a company with chimneys? */
const smokes=f=>has('factory')&&MACHINE.includes(f.kind);
function firmName(kind,p){const word=WARE[kind][2],taken=new Set(S.firms.map(f=>f.name)),kids=S.people.filter(q=>q.alive&&q.par.includes(p.id)),k=R(),list=TITLE.map(t=>t+' '+word).filter(n=>!taken.has(n));
  const own=p.name+(k<.12&&kids.length>1?' and '+(kids.every(q=>q.sex==='f')?'Daughters':kids.every(q=>q.sex==='m')?'Sons':'Family'):' '+word);return kind==='rail'?(S.place||'Valley')+' Railway':k<.5&&!taken.has(own)||!list.length?own:pickOne(list)}
function openFirm(live,only){const n=k=>S.firms.filter(f=>f.kind===k).length,kinds=Object.keys(WARE).filter(k=>!(k==='gas'&&homesWith('light')>.1)&&(only?k===only:k!=='rail')&&has(WARE[k][3])&&n(k)<WARE[k][5]);if(!kinds.length)return null;
  const kind=kinds.sort((a,b)=>n(a)*2-wanted(a)-(n(b)*2-wanted(b))+(R()-.5))[0],able=live.filter(p=>p.alive&&adult(p)&&p.age<60*365&&p.id!==S.leader&&!shopOf(p)&&!ownFirm(p)&&p.job!=='soldier');
  const p=able.filter(p=>p.coins>=40).length?pickOne(able.filter(p=>p.coins>=40)):only&&able.length?pickOne(able):null;if(!p)return null;
  const put=Math.min(p.coins,40),f={id:S.nid++,name:firmName(kind,p),kind,owner:p.id,d:S.day,coins:put,debt:0,size:6,towns:[0],liked:1,sales:0,low:0};p.coins-=put;S.firms.push(f);p.job='owner';p.deeds++;lend(f,120);
  if(kind==='rail')f.towns.push(...S.towns.filter(t=>t.rail).map(t=>t.id));
  const say=p.name+' begins a company, '+f.name+'. It sells '+WARE[kind][1]+'.';(S.when.firm==null?turning:note)(S.when.firm==null?'The first company. '+say+' It can own things, owe money, and outlive the one who began it.':say);if(S.when.firm==null)S.when.firm=S.day;return f}
/* an owner has died or moved away: the partner or a child follows, or the workers choose someone */
function passOn(f,mate,kids){const free=q=>q&&q.alive&&adult(q)&&!ownFirm(q)&&!shopOf(q)&&q.id!==S.leader,own=[mate,...(kids||[]).slice().sort((a,b)=>b.age-a.age)].find(free),q=own||pickOne(S.people.filter(p=>free(p)&&p.id!==f.owner));
  if(!q)return closeFirm(f,'closes, because no one will run it');f.owner=q.id;/* not every heir is good at it */f.liked=clamp(f.liked*(.55+R()*.75),.15,2.2);q.job='owner';if(f.size>80||S.firms.length<4)note(q.name+(own?' takes over ':' is chosen to run ')+f.name+'.')}
function closeFirm(f,why){S.firms=S.firms.filter(x=>x!==f);const b=S.bank,p=byId(f.owner);/* what it still has goes to the bank first */if(b&&f.debt){const c=Math.min(f.coins,f.debt);f.coins-=c;f.debt-=c;b.coins+=c;b.lent=Math.max(0,b.lent-c)}S.money.city+=f.coins;f.coins=0;if(b&&f.debt){b.lent=Math.max(0,b.lent-f.debt);b.lost+=f.debt}
  for(const q of S.people)if(q.firm===f.id)q.firm=0;if(p&&p.job==='owner')p.job='gatherer';
  (f.size>300?great:note)(f.name+' '+why+'. '+(f.size>1?Math.round(f.size).toLocaleString('en')+' people lose their work':'')+(b&&f.debt>20?', and '+b.name+' loses '+Math.round(f.debt).toLocaleString('en')+' '+S.money.coin+'s':'')+'.')}

/* ---------- the bank ---------- */
function openBank(p){S.bank={name:(S.place||'Valley')+' Bank',d:S.day,by:p.name,coins:0,lent:0,lost:0,shut:0,runs:0}}
const bankOpen=()=>!!S.bank&&S.day>=S.bank.shut;
function lend(f,want){if(!bankOpen())return 0;const c=Math.min(want,S.bank.coins*.3);if(c<1)return 0;S.bank.coins-=c;S.bank.lent+=c;f.coins+=c;f.debt+=c;return c}
function banking(){const b=S.bank,m=S.money;if(!b)return;
  /* people leave part of their coins with the bank, and take them back when they need them */
  const c=bankOpen()?clamp((m.city*.22-b.coins)*.12,-b.coins*.1,m.city*.03):-b.coins*.12;m.city-=c;b.coins+=c;b.lost*=.96;
  if(bankOpen()&&b.lost>30&&b.lost>(b.coins+b.lent)*.3){b.shut=S.day+240;b.lost=0;b.runs++;m.trade=Math.min(m.trade||1,.65);urgent=true;(b.runs===1?turning:great)('Too many loans have gone bad. People stand all day outside '+b.name+' to ask for their coins, and it closes its doors for a while.')}}

/* once a month: everyone buys, the companies pay their workers and debts, and what is left makes them grow */
function business(live){const m=S.money;if(!m)return;const people=everyoneElse(),a=live.filter(adult);m.city=m.city||0;
  const kept=()=>m.city+(S.bank?S.bank.coins:0)+S.firms.reduce((s,f)=>s+f.coins,0),short=people*12-kept();
  if(short>0){const c=Math.min(short,kept()*.02+people*.03+2);m.made+=c;m.city+=c}
  banking();if(!has('company'))return;
  /* good years and bad years */
  m.trade=clamp((m.trade||1)+(R()-.5)*.07+(1-(m.trade||1))*.04,.5,1.4);if(S.firms.length>3&&m.trade>.8&&R()<.0016){m.trade=.52;great('Trade stands still. The shops are full and nobody buys. It will be a hard year for every company.')}
  /* the well-off spend in the city, and everyone in the valley buys something there */
  let pool=m.city*.27*m.trade;m.city-=pool;for(const p of a){const c=Math.max(0,p.coins-10)*.03+Math.max(0,p.coins-300)*.06;p.coins-=c;pool+=c}
  const kinds=Object.keys(WARE).filter(k=>has(WARE[k][3])),all=kinds.reduce((s,k)=>s+wanted(k),0),workers=S.firms.reduce((s,f)=>s+f.size,0),hands=people*.42+20,pull=f=>f.liked*Math.sqrt(f.size)*(.7+.3*f.towns.length),pay=wage(),make=output();
  const mine=new Map();for(const p of a)if(p.job==='worker'){let f=firmOf(p);if(!f&&S.firms.length){f=S.firms.slice().sort((x,y)=>(smokes(y)?1:0)-(smokes(x)?1:0)+(has('power')?(R()-.5)*3:0)||R()-.5)[0];p.firm=f.id}if(f)mine.set(f.id,[...(mine.get(f.id)||[]),p])}else if(p.firm)p.firm=0;
  for(const f of S.firms.slice()){const same=S.firms.filter(x=>x.kind===f.kind),want=pool*wanted(f.kind)/all*pull(f)/same.reduce((s,x)=>s+pull(x),0);
    f.want=want;}
  const same=f=>S.firms.filter(x=>x.kind===f.kind).length;
  for(const f of S.firms.slice()){const got=Math.min(f.want,f.size*make);pool-=got;f.coins+=got;f.sales=got;
    const staff=mine.get(f.id)||[],due=f.size*pay+got*.15+f.towns.length*8;if(f.coins<due)lend(f,Math.min(due*2,Math.max(0,f.size*pay*8+160-f.debt)));
    const paid=Math.min(due,f.coins);f.coins-=paid;f.low=paid<due*.98?f.low+1:Math.max(0,f.low-1);const each=Math.min(pay*1.2,paid/Math.max(1,f.size));for(const p of staff)p.coins+=each;m.city+=paid-each*staff.length;
    if(f.low>4){closeFirm(f,'goes bankrupt');continue}
    if(f.debt&&f.coins>due){const c=Math.min(f.debt*1.004,f.debt*.034,f.coins-due),back=f.debt-c*.88<.5?f.debt:c*.88;f.coins-=c;f.debt=Math.max(0,f.debt-back);if(S.bank){S.bank.coins+=c;S.bank.lent=Math.max(0,S.bank.lent-back)}else m.city+=c}
    /* the weakest of several alike, or anyone in a bad year, may not last */if(f.low||f.size<12&&same(f)>1&&S.day-f.d>6*365?R()<.05:m.trade<.75&&f.liked<.8&&f.debt>0&&R()<.03||f.liked<.4&&f.kind!=='rail'&&R()<.01){closeFirm(f,f.debt>f.coins||f.low?'goes bankrupt':'closes its doors');continue}
    /* hire when there is more to sell, let people go when there is not */
    const need=f.want/make*1.08,free=Math.max(0,hands-workers);f.size=Math.max(4,f.size+clamp((need-f.size)*.25,-f.size*.09-.5,Math.min(f.size*.1+1,free*.3)));f.liked=clamp(f.liked+(R()-.5)*.26+(1-f.liked)*.012,.15,2.2);
    /* borrow to grow */if(need>f.size*1.3&&!f.low&&f.debt<f.size*pay*2)lend(f,f.size*pay*.5);
    /* bad luck: a fire, a lost ship, goods nobody wants */if(R()<.0022){const c=f.coins*.85;f.coins-=c;m.city+=c;f.liked*=.45;f.size*=.8;(f.size>120?great:note)(pickOne(['A fire burns down the storehouse of '+f.name+'.','A year of work is lost: nobody wants what '+f.name+' has made.','A ship full of goods from '+f.name+' does not come back.']))}
    delete f.want;
    const rest=f.size*pay*4+60,p=byId(f.owner);if(!p||!p.alive){passOn(f);continue}
    if(f.coins>rest){const c=(f.coins-rest)*.2;f.coins-=c;p.coins+=c;const t=pickOne(S.towns.filter(t=>t.road&&!f.towns.includes(t.id)&&(f.kind!=='rail'||t.rail))||[]);
      if(t&&f.size>20&&R()<(t.rail?.03:.012)){const c=f.coins*.25;f.coins-=c;m.city+=c;f.towns.push(t.id);note(f.name+' opens in '+t.name+(f.towns.length>2?'. It now works in '+f.towns.length+' towns':'')+'.')}}
    if(!(f.top>=1000)&&f.size>=1000){f.top=1000;great(f.name+' now has a thousand workers. '+(p.name)+' has not met most of them.')}}
  /* what nobody was there to sell stays in people's purses */
  m.city+=pool;
  if(has('rail')&&S.towns.some(t=>t.rail)&&!S.firms.some(f=>f.kind==='rail'))openFirm(a,'rail');
  const most=has('factory')?Math.min(has('chip')?25:has('power')?20:14,5+Math.floor(Math.log2(1+people/250)*1.4)):3;if(S.firms.length<most&&R()<(S.firms.length?.05:.2)*m.trade)openFirm(a)}

/* ---------- the newspaper ----------
   It prints what really happened. Its lines come from the journal, never from the AI, and nothing holy is ever in it. */
const PAPERS='Lantern|Messenger|Morning Bell|Town Crier|Lake Post|Window'.split('|');
function firstPaper(){S.paper={name:'The '+(S.place?S.place+' ':'')+pickOne(PAPERS),n:0,d:S.day,lines:[],price:''}}
/* what the journal says happened this month, the great things first. Nothing from the AI, and nothing holy. */
function headlines(most,long=150){const first=t=>t.split(/(?<=[.!?”]) /)[0],dull=/^(The past month|Spring|Summer|Autumn|Winter|Word from|While you were away|News of|It is Genna|One year has)/,fresh=S.log.filter(l=>l.d>S.day-31&&!l.ai&&!l.holy&&!dull.test(l.t)&&!NOTYET.test(l.t)),big=new Set(S.chron.filter(c=>c.d>S.day-31).map(c=>c.t));
  const seen=[],lines=[];for(const l of fresh.sort((x,y)=>big.has(y.t)-big.has(x.t))){const t=first(l.t);if(!seen.includes(t)&&t.length<long){seen.push(t);lines.push(t)}if(lines.length>=most)break}return lines}
function printPaper(){const q=S.paper,m=S.money;if(!q||!m)return;const lines=headlines(3);
  if(!lines.length)lines.push(pickOne(['A quiet month. Nobody complained.','The lake is calm, and so are we.','Lost: one brown goat. She answers to no name.','A reader asks when the road will be mended.']));
  const up=m.price.food/m.was.food-1;q.n++;q.d=S.day;q.lines=lines;q.price='Food for a week costs '+m.price.food.toFixed(1)+' '+m.coin+'s'+(up>.08?', more than last winter':up<-.08?', less than last winter':'')+'.'}

/* every day once machines are near */
function industry(live){const d=S.day%30;if(d===12)cities();if(d===21&&(has('farm')||has('bank')))business(S.people.filter(p=>p.alive));if(d===1&&has('news'))printPaper();if(d===16&&has('power'))electric()}
/* what a new invention of this age sets in motion */
function machineAge(k,p){if(k==='bank')openBank(p);if(k==='news')firstPaper()}
/* a railway to the next town is finished */
function railDone(){const t=S.towns.find(t=>byLand(t)&&!t.rail);if(!t)return;const first=!S.towns.some(t=>t.rail);t.rail=1;(first?turning:great)((first?'The first train leaves. ':'')+'The railway to '+t.name+' is finished. The journey that took '+walk(t)+' days on foot now takes '+hours(t)+'.')}
const hours=t=>{const h=Math.max(1,Math.round(wayTo(t).far*6371/38));return h===1?'an hour':h+' hours'};
