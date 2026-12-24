/* After the birth of Christ: inventions, money, shops, kingdoms and wars, and the timeline. No drawing.
   Nothing here speaks of Jesus. His life, the cross and the resurrection have a plan of their own. */
/* What is invented, and when. Each line: key, name, what must be known first, the first year it can come, how long it then usually takes in years, and the journal's words. The years follow real history roughly, so each world gets there in its own time. */
const LATER=[
  ['iron','Iron',['copper'],8,20,'{who} makes a fire hot enough for a new metal. It is grey, hard and better than copper. They call it iron.'],
  ['wheel','Wheels and carts',['roads'],25,25,'{who} joins two wheels with a pole. One ox now pulls what ten people carried.'],
  ['coins','Coins',['trade','writing'],70,35,'{who} stamps small round pieces of copper, all the same weight. People begin to pay with them.'],
  ['shops','Shops',['coins'],110,25,'{who} has an idea: a house that is always open, where anyone with coins can buy.'],
  ['crown','Kings and queens',['writing'],170,40,''],
  ['law','Written laws',['crown'],250,50,'The laws are written down and read aloud in the market, by {who}. They are the same for everyone, or should be.'],
  ['school','Schools',['writing'],340,60,'{who} gathers the children each morning and teaches them to read. It is the first school.'],
  ['mill','Water mills',['iron','wheel'],450,70,'{who} lets falling water turn a wheel, and the wheel turn a millstone.'],
  ['stone','Stone building',['iron'],580,80,'{who} cuts stones so well that they stand without clay between them.'],
  ['castle','Castles',['stone','crown'],820,80,'{who} draws a house that no army could enter: towers, thick walls and one gate.'],
  ['paper','Paper',['mill'],980,90,'{who} makes sheets from old rags and water. Writing becomes light and cheap.'],
  ['clock','Clocks',['mill','iron'],1180,80,'{who} builds a machine of iron wheels that counts the hours by itself.'],
  ['compass','The compass',['boats','iron'],1300,80,'{who} floats a thin needle in a bowl of water. It always points the same way.'],
  /* the age of machines: js/firms.js */
  ['print','Printing',['paper','iron'],1435,25,'{who} presses inked letters onto paper, and has a hundred pages before noon. A book no longer takes a year.'],
  ['bank','Banks',['law','shops'],1530,35,'{who} keeps other people’s coins safe behind an iron door, and lends some of them out. It is the first bank.'],
  ['company','Companies',['bank','print'],1595,20,'{who} writes a new kind of promise: many people may own one business together, and it goes on when they die.'],
  ['news','Newspapers',['print','company'],1610,30,'{who} prints a sheet with everything that happened this month, and sells it at the market.'],
  ['farm','Better farming',['iron','law'],1690,25,'{who} changes what each field grows every year, and the ground never tires. One farmer now feeds many more.'],
  ['steam','Steam engines',['iron','clock'],1710,20,'{who} shuts steam in an iron barrel, and it lifts more than ten oxen can.'],
  ['factory','Factories',['steam','company'],1770,15,'{who} puts one engine and a hundred workers under one roof. The bell now says when the day begins.'],
  ['vaccine','Vaccination',['print','herbs'],1795,12,'{who} scratches a little of a mild sickness into an arm, and the worse one never comes.'],
  ['gas','Gaslight',['steam','company'],1810,12,'{who} leads gas through pipes to a lamp in the street. The night is no longer dark.'],
  ['rail','Railways',['steam','company'],1825,10,'{who} sets a steam engine on wheels, and the wheels on iron rails.'],
  ['clean','Clean hands',['vaccine'],1850,12,'{who} asks every doctor to wash their hands, and has clean water led to the houses. Far fewer people die.'],
  /* the age of electricity: js/electric.js */
  ['store','Department stores',['rail'],1855,12,'{who} builds one shop with a hundred counters. You can buy a hat, a kettle and a bed without going outside.'],
  ['steel','Steel',['steam'],1858,10,'{who} blows air through melted iron and gets steel. It bends where iron would break.'],
  ['phone','The telephone',['steel','gas'],1876,8,'{who} speaks into a box, and someone at the other end of a wire answers.'],
  ['power','Electric light',['steam','gas'],1880,8,'{who} makes a thin thread glow inside a glass. It does not smoke, and the wind cannot blow it out.'],
  ['tall','Tall buildings',['steel','power'],1886,10,'{who} draws a house on a frame of steel, with a room that moves up and down on a rope. It can be higher than any tower of the castle.'],
  ['car','Cars',['steel','factory'],1888,10,'{who} drives through the town in a cart that no ox is pulling. The goats run for the hills.'],
  ['xray','X-rays',['power','clean'],1896,8,'{who} takes a picture of the bones inside a living hand.'],
  ['film','Moving pictures',['power'],1897,8,'{who} shows a picture that moves. The people in the front row run from a train made of light.'],
  ['line','Cars for everyone',['car','power'],1910,8,'{who} lets the car come to the workers, one piece at a time. It is built in an hour and a half, and many can now pay for one.'],
  ['radio','Radio',['phone','power'],1918,8,'{who} sends music through the air with no wire at all. Far away somebody hears it, and begins to dance.'],
  ['cold','Cold boxes',['power'],1922,10,'{who} builds a cupboard where it is always winter. Food keeps for weeks.'],
  ['cure','Medicine from mould',['xray'],1930,12,'{who} finds a mould that kills what causes fever. Sicknesses that once took whole families are over in a week.'],
  /* modern times: js/modern.js */
  ['plane','Flying',['car'],1905,8,'{who} runs down a hill with wings of cloth and an engine, and does not come down again until the far side of the field.'],
  ['tv','Television',['radio','film'],1935,10,'{who} sends a moving picture through the air into a box of glass. The whole street comes in to look.'],
  ['super','Supermarkets',['line','cold'],1945,10,'{who} opens a shop where you walk along the shelves and take what you want yourself. You pay at the door.'],
  ['computer','Computers',['radio'],1946,8,'{who} builds a machine that can count. It fills a room, and does the work of a hundred clerks before lunch.'],
  ['air','Journeys by air',['plane','radio'],1948,8,'{who} fills a great aircraft with travellers. They eat supper above the clouds.'],
  ['satellite','Satellites',['air','computer'],1957,6,'{who} throws a small moon so high that it does not fall. At night it can be seen crossing the stars.'],
  ['chip','Very small computers',['computer'],1960,8,'{who} puts a whole computer on a piece of stone no bigger than a fingernail.'],
  ['moon','A walk on the moon',['satellite'],1966,6,'{who} stands on the moon and sees the whole Earth at once. It is blue, and very far away.'],
  ['scan','Seeing inside the body',['xray','chip'],1972,8,'{who} builds a machine that sees inside a living body without a knife. Many are healed in time.'],
  ['sun','Solar power',['chip'],1974,10,'{who} lays a sheet of dark glass in the sun, and a lamp begins to shine.'],
  ['desk','A computer for every home',['chip','tv'],1977,8,'{who} makes a computer small enough for a kitchen table. Nobody knows yet what it is for.'],
  ['wind','Wind power',['sun'],1980,10,'{who} plants a tall white mill on the hill. It grinds no grain. It makes light.'],
  ['net','The internet',['desk','phone'],1990,6,'{who} joins all the computers together. Now everyone who knows something can tell everyone who asks.'],
  ['mobile','Phones in the pocket',['satellite','chip'],1990,8,'{who} walks down the street talking to someone who is not there.'],
  ['smart','A computer in the pocket',['mobile','net'],2006,5,'{who} puts the map, the letters, the music and the camera into one piece of glass.'],
  ['ecar','Electric cars',['sun','line'],2008,8,'{who} drives past, and the only sound is the wheels.'],
  ['mind','Machines that answer',['smart'],2021,4,'{who} asks a machine a question, and it answers in whole sentences.']];
/* years since the birth */
const yearsOn=()=>S.star.born?(S.day-S.star.born)/365.25:-1;
/* a great turn of history: the chronicle never lets go of it */
function turning(t){great(t);const c=S.chron[S.chron.length-1];if(c&&c.t===t)c.k=1}
function invent(live){const y=yearsOn();if(y<0)return;
  for(const[k,,needs,from,usual,words]of LATER){if(y<from||has(k)||!needs.every(has))continue;
    /* the longer it has been possible, the likelier it is */
    if(R()>=2*(y-from+1)/(usual*usual*365)*(k!=='school'&&S.built.school?1.2:1))continue;
    if(k==='crown'){if(!S.leader||!S.towns.length)continue;S.know.push(k);crownDay()}
    else{const a=live.filter(p=>p.alive&&adult(p)&&p.health>40);if(!a.length)return;const p=pickOne(a);if(k==='iron'&&!has('bronze'))S.know.push('bronze');S.know.push(k);p.deeds++;happened(p,'d',[...LATER].find(x=>x[0]===k)[1]);turning(words.replace('{who}',p.name));lastFind={k,id:p.id};S.log[0].fresh=k;if(k==='coins')firstCoins(live);machineAge(k,p);electricAge(k,p);modernAge(k,p)}
    urgent=true;return}}

/* ---------- money ----------
   Coins only change hands. New ones are made by the leader as the town grows, so S.money.made is always what everyone holds together. */
const COIN='dela maru sonu tali veko nira obol lumo'.split(' ').filter(n=>n!=='obol'),PERHEAD=30;
/* what people spend on: how much of it, what it costs in an ordinary year, who makes it, and what must be known */
const WANT={food:['Food for a week',.5,2,['farmer','fisher','hunter','gatherer']],cloth:['Clothes',.15,8,['weaver']],pots:['A pot',.07,3,['potter']],tools:['A good tool',.12,14,['smith']],rest:['A meal at the inn',.16,3,[]],books:['A book',.06,40,['keeper','teacher'],'paper']};
/* the kinds of shop, what each sells, and names people give them */
const SHOP={bakery:['Bakery','food','The Warm Loaf|The Early Oven|Crust and Crumb|The Full Basket'],clothes:['Clothes shop','cloth','The Red Thread|The Good Coat|Needle and Wool|The Blue Sleeve'],potter:['Pottery shop','pots','The Round Jar|Clay and Fire|The Tall Jug'],tools:['Tool shop','tools','The Sharp Edge|Hammer and Nail|The Iron Hand'],inn:['Inn','rest','The Sleeping Goat|The Two Boats|The Long Table|The Lantern'],books:['Bookshop','books','The Open Page|Ink and Paper']};
const hasMoney=()=>!!S.money;
function firstCoins(live){S.money={coin:pickOne(COIN),made:0,chest:0,city:0,price:Object.fromEntries(Object.entries(WANT).map(([k,w])=>[k,w[2]])),was:null};S.money.was={...S.money.price};
  for(const p of live)if(p.alive&&adult(p)){p.coins=20;S.money.made+=20}note('The coins get a name. The people call one a '+S.money.coin+'.')}
const held=()=>S.money.chest+(S.money.city||0)+(S.bank?S.bank.coins:0)+S.firms.reduce((a,f)=>a+f.coins,0)+S.people.reduce((a,p)=>a+p.coins,0)+S.shops.reduce((a,s)=>a+s.coins,0);
/* what someone leaves goes to their partner, then their children, then the common chest */
function inherit(p,mate){if(!S.money){return}const kids=S.people.filter(q=>q.alive&&q.par.includes(p.id));
  if(p.coins){const to=mate&&mate.alive?[mate]:kids;if(to.length)for(const q of to)q.coins+=p.coins/to.length;else S.money.chest+=p.coins;p.coins=0}
  const f=ownFirm(p);if(f)passOn(f,mate,kids);const s=S.shops.find(s=>s.owner===p.id);if(s){const q=mate&&mate.alive&&!shopOf(mate)?mate:kids.filter(k=>adult(k)&&!shopOf(k)&&k.id!==S.leader).sort((a,b)=>b.age-a.age)[0];
    if(q){s.owner=q.id;q.job='shopkeeper';if(S.shops.length<4)note(q.name+' takes over '+s.name+'.')}else shut(s,'closes, because no one is left to run it')}}
/* people who move away leave their coins in the common chest and sell their shop */
function sellUp(p){if(!S.money)return;S.money.chest+=p.coins||0;p.coins=0;const f=ownFirm(p),s=shopOf(p);if(f)passOn(f);if(s)shut(s,'closes, because its owner is moving away')}
const shopOf=p=>S.shops.find(s=>s.owner===p.id);
function shut(s,why){S.money.chest+=s.coins;s.coins=0;S.shops=S.shops.filter(x=>x!==s);const p=byId(s.owner);if(p&&p.job==='shopkeeper')p.job='gatherer';note(s.name+' '+why+'.')}
/* once a month everyone buys what they need, and the coins end up with whoever made or sold it */
function market(live){const m=S.money,n=live.length,a=live.filter(adult);if(!a.length)return;
  /* prices follow what is scarce, a little at a time */
  m.mood=clamp((m.mood||1)+(R()-.5)*.12+(1-(m.mood||1))*.05,.7,1.5);const war=fighting(S.realm)?1.35:feuding(S.realm)>1?1.12:1;
  const days=foodDays(),short={food:clamp(110/Math.max(1,days),.6,6)*m.mood*war,cloth:clamp(1.7-cover('cloth'),.6,2),pots:clamp(1.7-cover('pots'),.6,2),tools:clamp(1.7-toolCover(),.5,2)*war,rest:clamp(110/Math.max(1,days),.7,3)*(2-m.mood),books:has('clock')?.6:1};
  if(dateOf(S.day).m===0)m.was={...m.price};for(const k in WANT)m.price[k]+=(WANT[k][2]*short[k]-m.price[k])*.15;
  /* new coins as the town grows */
  const want=a.length*PERHEAD,here=S.people.reduce((s,p)=>s+p.coins,0)+m.chest+S.shops.reduce((s,x)=>s+x.coins,0);if(here<want){const c=Math.min(want-here,here*.01+5);m.made+=c;m.chest+=c}
  const pool={},open=Object.keys(WANT).filter(k=>!WANT[k][4]||has(WANT[k][4])),sum=open.reduce((s,k)=>s+WANT[k][1],0),dear=m.price.food/2;let tax=0;
  for(const p of a){const pay=Math.min(p.coins,3*dear+p.coins*.12);p.coins-=pay;const t=pay*.14;tax+=t;for(const k of open)pool[k]=(pool[k]||0)+(pay-t)*WANT[k][1]/sum}
  m.chest+=tax;const share=(list,c)=>{const to=list.length?list:a;for(const p of to)p.coins+=c/to.length};
  for(const k of open){let c=pool[k]||0;const shops=S.shops.filter(s=>SHOP[s.kind][1]===k),liked=shops.reduce((x,s)=>x+s.liked,0);
    if(shops.length){const keep=c*.35;for(const s of shops){const part=keep*s.liked/liked;s.coins+=part;s.sales=part/.35;s.liked=clamp(s.liked+(R()-.5)*.2,.3,2)}c-=keep}
    share(a.filter(p=>WANT[k][3].includes(p.job)),c)}
  /* the common chest pays those who work for everyone, and helps the poorest */
  const pay=m.chest*.5;m.chest-=pay;const poor=a.filter(p=>p.coins<3),pub=a.filter(p=>['builder','healer','keeper','teacher','soldier','trader'].includes(p.job)||p.id===S.leader);
  share(pub,poor.length?pay*.75:pay);if(poor.length)share(poor,pay*.25);
  /* shops pay their way, and their owners live from what is left */
  for(const s of S.shops.slice()){const p=byId(s.owner);if(!p||!p.alive){shut(s,'closes its doors');continue}
    const cost=Math.min(s.coins,8+n*.02);s.coins-=cost;m.chest+=cost;s.low=s.coins<2?s.low+1:0;if(s.low>5){shut(s,'has too few customers, and closes');continue}
    if(s.coins>40){const c=(s.coins-40)*.7;s.coins-=c;p.coins+=c}}
  if(has('shops')&&S.shops.length<Math.min(9,Math.floor(n/16))&&R()<.12)openShop(a)}
function openShop(a){const kinds=Object.keys(SHOP).filter(k=>S.money.price[SHOP[k][1]]&&(k!=='books'||has('paper'))),count=k=>S.shops.filter(s=>s.kind===k).length;
  const kind=kinds.sort((x,y)=>count(x)*2-WANT[SHOP[x][1]][1]*4-(count(y)*2-WANT[SHOP[y][1]][1]*4)+(R()-.5))[0],p=pickOne(a.filter(p=>p.coins>=25&&p.id!==S.leader&&!shopOf(p)&&!ownFirm(p)&&p.age<55*365&&p.job!=='soldier')||[]);if(!p)return;
  const free=SHOP[kind][2].split('|').filter(x=>!S.shops.some(s=>s.name===x)),name=free.length&&R()<.7?pickOne(free):p.name+'’s '+SHOP[kind][0].toLowerCase(),first=!S.when.shop;
  p.coins-=20;p.job='shopkeeper';p.deeds++;let slot=0;while(S.shops.some(s=>s.slot===slot))slot++;S.shops.push({id:S.nid++,name,kind,slot,owner:p.id,coins:20,d:S.day,low:0,liked:1,sales:0});
  if(first)turning('The first shop opens. It is '+(name.startsWith(p.name)?'':p.name+'’s ')+(name.startsWith(p.name)?name:SHOP[kind][0].toLowerCase()+', '+name)+'.');else note(p.name+' opens '+(name.startsWith(p.name)?'a '+SHOP[kind][0].toLowerCase():name+', a new '+SHOP[kind][0].toLowerCase())+'.')}

/* ---------- kingdoms ----------
   A realm has a seat, 0 for the valley or a town's id, and is ruled by whoever leads there. S.realm and each town's t.realm say who belongs to which. */
const realmOf=id=>S.realms.find(r=>r.id===id),placeOf=id=>id?(S.towns.find(t=>t.id===id)||{}).name:S.place||'the valley';
const realmName=r=>(r.emp?'the empire of ':'the kingdom of ')+r.name;
/* true when the valley's own leader wears a crown */
const crowned=()=>{const r=realmOf(S.realm);return!!r&&r.seat===0};
const rulerOf=r=>r.seat?(S.towns.find(t=>t.id===r.seat)||{folk:[]}).folk.find(p=>p.id===S.towns.find(t=>t.id===r.seat).lead):byId(S.leader);
const titled=p=>{if(!p)return'the crown';const e=S.realms.some(r=>r.emp&&rulerOf(r)===p);return(p.sex==='f'?e?'Empress ':'Queen ':e?'Emperor ':'King ')+p.name};
const lands=r=>[...(S.realm===r.id?[0]:[]),...S.towns.filter(t=>t.realm===r.id).map(t=>t.id)];
/* a place that is taken by another kingdom remembers it (held), until it rules itself again */
const give=(place,id)=>{const o=place?S.towns.find(t=>t.id===place):S,was=realmOf(o.realm),r=realmOf(id);if(r&&r.seat===place)o.held=null;else if(was&&was!==r)o.held={by:id,d:S.day,was:o.held?o.held.was:was.name};o.realm=id};
const adultsIn=place=>(place?S.towns.find(t=>t.id===place).folk:S.people.filter(p=>p.alive)).filter(adult);
const fighting=id=>!!S.war&&(S.war.a===id||S.war.b===id);
function newRealm(seat){const r={id:S.nid++,name:placeOf(seat),seat,d:S.day};S.realms.push(r);give(seat,r.id);return r}
/* ---------- the land each place calls its own ----------
   Worked out from what is there, never stored: how far it reaches, in radians on the globe. It widens with the years, with the people and with a road. t is null for the valley. */
const REACH=.0275;
function reachOf(t){const o=t||S,years=Math.max(0,S.day-(t?t.d||0:0))/365,n=(t?t.folk.length:S.people.reduce((a,p)=>a+(p.alive?1:0),0))+(o.more||0);
  return n?Math.min(REACH,(.003+.011*(1-Math.exp(-years/140))+.0035*Math.log10(1+n/25))*(t&&!t.road?.8:1)):0}
/* each kingdom has a colour of its own, and no two share one while there are enough */
const REALMHUE=['#f0b440','#4fa8f0','#c583f5','#5ccf86','#ff7f66','#45d3cf','#e6e25a','#f08cc4','#9db2ff','#c9a27a','#a5dc4e','#ff9fa8'],NOREALM='#efe3c4';
function realmHues(){const h={},free=REALMHUE.map((_,i)=>i);for(const r of S.realms.slice().sort((a,b)=>a.id-b.id)){if(!free.length)free.push(...REALMHUE.keys());let k=r.id%REALMHUE.length;while(!free.includes(k))k=(k+1)%REALMHUE.length;free.splice(free.indexOf(k),1);h[r.id]=REALMHUE[k]}return h}
/* every place with its land. Before there are crowns each place stands alone. Nazareth has none: it belongs to nobody. */
function landsNow(){const h=realmHues();return[null,...S.towns].map(t=>{const o=t||S,p=t||S.home,id=t?t.id:0,r=realmOf(o.realm);return{id,lat:p.lat,lon:p.lon,r:reachOf(t),of:r?'r'+r.id:'p'+id,hue:r?h[r.id]:NOREALM}})}

/* the first crowns: the valley's leader, and the leaders of towns that would rather rule themselves */
function crownDay(){const r=newRealm(0),l=byId(S.leader),join=[],own=[];for(const t of S.towns){if(t.road&&R()<.55){t.realm=r.id;join.push(t.name)}else{newRealm(t.id);own.push(t.name)}}
  l.deeds+=2;turning(l.name+' puts on a crown of gold, and is the first '+(l.sex==='f'?'queen':'king')+' of '+realmName(r)+'.'+(join.length?' '+listed(join)+' '+(join.length>1?'belong':'belongs')+' to it.':'')+(own.length?' '+listed(own)+' '+(own.length>1?'crown rulers of their own.':'crowns a ruler of its own.'):''))}
const listed=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
/* a seat can fall empty, and new towns are founded: keep every place in a realm that exists */
function tidyRealms(){for(const r of S.realms.slice())if(!lands(r).includes(r.seat)){const l=lands(r);if(l.length)r.seat=l[0],r.name=placeOf(l[0]);else{S.realms=S.realms.filter(x=>x!==r);if(fighting(r.id))S.war=null}}
  if(!realmOf(S.realm))newRealm(0);for(const t of S.towns)if(!realmOf(t.realm))t.realm=S.realm}
const QUARREL=['the price of salt','a toll on the road','a field that both call their own','a wedding that was called off','an old insult','who may fish in the lake','a stolen herd of goats'];
/* twice a year */
function crowns(){if(!S.realms.length||quietAt(null))return;tidyRealms();const w=S.war;
  if(w){const a=realmOf(w.a),b=realmOf(w.b);if(!a||!b){S.war=null;return}battle(a,b,w);if(S.day>=w.end)peace(a,b,w);return}
  /* a town far from its king may break away. One that was taken in a war rises instead (js/expand.js) */
  for(const r of S.realms.slice()){const l=lands(r).filter(p=>p!==r.seat&&!heldAt(p));if(l.length&&R()<.0022*l.length){const p=pickOne(l),n=newRealm(p);great((p?placeOf(p):'The valley')+' will no longer obey '+titled(rulerOf(r))+'. '+titled(rulerOf(n))+' now rules there.');return}}
  /* two kingdoms fall out. What comes of it, step by step, is in js/strife.js. A war comes of it about once in two generations */
  if(conquest()||S.realms.length<2||quarrel()||putOff('war')||R()>=.032)return;whoFallsOut()}
/* those who fall are real people of these towns. The one who wears the crown, and women expecting a child, stay at home. */
function fall(r,part){let n=0,name='';for(const place of lands(r)){const a=adultsIn(place).filter(p=>p.age<45*365&&!(p.preg>0)&&p.id!==(place?S.towns.find(t=>t.id===place).lead:S.leader)),k=Math.min(a.length,Math.round(a.length*part*(.5+R())*(place?1:S.built.castle?.5:S.built.wall?.7:1)));
    a.sort((x,y)=>(y.job==='soldier')-(x.job==='soldier')||(y.sex==='m')-(x.sex==='m')||R()-.5);for(const p of a.slice(0,k)){n++;if(!place){name=name||p.name;die(p,'the war')}else{const t=S.towns.find(t=>t.id===place);t.folk=t.folk.filter(q=>q!==p);S.census.died++;const m=t.folk.find(q=>q.id===p.mate);if(m)m.mate=0}}}
  sum={};S.war.lost+=n;S.war.name=S.war.name||name;return n}
function battle(a,b,w){const might=r=>lands(r).reduce((s,p)=>s+adultsIn(p).length*(p===0&&S.built.castle?1.3:1)*(p===0&&S.built.mine?1.08:1),0)*(isConqueror(r.id)?1.25:1)*(.6+R()*.8),win=might(a)>might(b),x=win?a:b,y=win?b:a,n=fall(x,.012)+fall(y,.03);w.won+=win?1:-1;remember(x,y,n);
  note(x.name+' and '+y.name+' meet in battle, and '+x.name+' wins. '+(n?n+(n===1?' person does':' people do')+' not come home.':'Everyone comes home.'));raid(y,x,w)}
function peace(a,b,w){S.war=null;urgent=true;const x=w.won>=0?a:b,y=x===a?b:a,l=lands(y).filter(p=>p!==y.seat),yrs=Math.max(1,Math.round((S.day-w.d)/365));let end='';
  if(Math.abs(w.won)<2)end='Nobody has won.';
  else if(end=spoils(x,y));
  else if(l.length){const p=pickOne(l);give(p,x.id);end=(p?placeOf(p):'The valley')+' now belongs to '+x.name+'.'}
  else if(R()<.5){const loser=titled(rulerOf(y));for(const p of lands(y))give(p,x.id);S.realms=S.realms.filter(r=>r!==y);end=loser+' gives up the crown, and '+y.name+' now belongs to '+x.name+'.'}
  else end=y.name+' pays '+x.name+' in grain, and keeps its crown.';
  great('Peace. The war over '+w.why+' lasted '+(yrs===1?'a year':yrs+' years')+', and '+w.lost+(w.lost===1?' person':' people')+' died in it. '+end);if(w.name)tale('war',w.name);speak('peace',witness())}

/* every day of the years after the birth */
function history(live){invent(live);if(S.money&&S.day%30===9)market(S.people.filter(p=>p.alive));if(S.day%182===20)crowns();industry(live)}

/* ---------- the timeline ---------- */
/* The road from two people to modern times: each era, and its moments as [key, name, done?, how far along]. Eras without moments are not built yet. */
const found=k=>[k,[...KNOW,...LATER].find(x=>x[0]===k)[1],()=>has(k)];
const ERAS=[
  ['First people',[['wake','Two people wake in the valley',()=>true],found('tools'),found('fire'),found('words')]],
  ['Settling down',[found('shelter'),found('farming'),found('village')]],
  ['Town builders',[found('trade'),found('copper'),['town','The village becomes a town',()=>S.town>0,()=>Math.min(80,S.people.filter(p=>p.alive).length)+' of 80 people']]],
  ['Towns and writing',[found('writing'),found('bronze'),['second','A second town',()=>S.towns.length>0,()=>S.people.filter(p=>p.alive).length+' of 130 people'],['road','The first road between towns',()=>S.towns.some(t=>t.road)]]],
  ['The birth of Christ',[['promise','The promise is spoken',()=>!!S.promise],['birth','Jesus is born',()=>S.star.born>0,()=>signs().filter(s=>s[1]).length+' of 5 signs ready']]],
  ['His life, the cross and the resurrection',LIFE.map((l,i)=>['life'+i,l.name,()=>S.life.at>i])],
  ['Iron and coins',[...['iron','wheel','coins','shops'].map(found),['shop','The first shop opens',()=>S.shops.length>0]]],
  ['Kingdoms and castles',[found('crown'),found('law'),['war','The first war',()=>S.wars>0],found('school'),['wise','A wise one with herbs and charms',()=>S.lore.first>0],...['mill','stone','castle','paper'].map(found),['stars','The first star reader',()=>S.lore.read>0],...['clock','compass'].map(found)]],
  ['Machines and factories',[found('print'),['witchlaw','Witchcraft becomes a crime',()=>S.lore.law>0],...['bank','company'].map(found),['firm','The first company opens',()=>S.firms.length>0||S.when.firm!=null],...['news','farm'].map(found),['witchend','The witch trials end',()=>S.lore.end>0],...['steam','factory','vaccine','gas','rail'].map(found),['train','The first train leaves',()=>S.towns.some(t=>t.rail)],found('clean'),['city','A city of 10,000 people',()=>cityOf()>=1e4,()=>cityOf().toLocaleString('en')+' of 10,000 people']]],
  ['Electricity and cities',[...['store','steel','phone','power'].map(found),['lit','The streets are lit by electricity',()=>S.built.power>0],...['tall','car','xray','film','line','radio','cold','cure'].map(found),['metro','A city of 100,000 people',()=>cityOf()>=1e5,()=>cityOf().toLocaleString('en')+' of 100,000 people']]],
  ['Computers and modern times',[...['plane','tv','super','computer','air','satellite','chip','moon','scan','sun','desk','wind','net','mobile','smart','ecar','mind'].map(found),['today','They reach our own year',()=>yearNow()>=THISYEAR,()=>'Year '+yearNow()+' of '+THISYEAR]]]];
/* the year as the calendar writes it */
const yearNow=()=>S.star.born?dateOf(S.day).y-dateOf(S.star.born).y+1:0,THISYEAR=new Date().getFullYear();
/* the day of a moment, where the world itself already keeps it */
const known={wake:()=>0,town:()=>S.town,promise:()=>S.promise.d,birth:()=>S.star.born,...Object.fromEntries(LIFE.map((l,i)=>['life'+i,()=>S.life.days[i]]))};
/* S.when keeps the day each moment first came. -1 means it came before the world kept such dates. */
function mark(day){for(const[,m]of ERAS)for(const[k,,done]of m||[])if(S.when[k]==null&&done())S.when[k]=known[k]?known[k]():day}
/* the first era with something still to come: this is how far the people are */
const eraNow=()=>{const last=ERAS.reduce((a,e,i)=>e[1]?i:a,0),i=ERAS.findIndex(([,m],i)=>m?m.some(([k])=>S.when[k]==null):i>last);return i<0||i>last?last:i};
