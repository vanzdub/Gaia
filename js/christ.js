/* The life of Christ, the cross and the resurrection, and what the people of this world do with the news. No drawing.
   Every word here was approved by the owner. They are fixed: nothing in the simulation or the AI may add to them.
   Jesus is never given words to speak. He, Mary, the disciples, Herod, Judas and Pilate are never put in S.people. */

/* ---------- the fifteen scenes ----------
   Name, year (counted from the birth), month, day, hour, the words, and a quote where there is one. */
const LIFE=[
  ['Into Egypt',3,5,1,21,'King Herod hears of the child and wants him dead. An angel warns Joseph in a dream, and the family flees by night to Egypt. Herod has many small children killed, but he does not find him.'],
  ['Home again',6,10,15,7,'Herod is dead. After more than three years in Egypt, an angel tells Joseph that it is safe to go home. The child grows up in Nazareth.'],
  ['The Jordan',31,0,19,6,'Jesus is thirty years old. He comes to the river Jordan, and John baptises him. The heavens open, the Holy Spirit comes down like a dove, and the voice of the Father calls him his beloved Son.',
    'And in him dwells the spirit of wisdom,\nAnd the spirit which gives insight,\nAnd the spirit of understanding and of might,\nAnd the spirit of those who have fallen asleep in righteousness.','1 Enoch 49:3, translated by R. H. Charles, 1917'],
  ['The wilderness',31,1,28,12,'He goes alone into the wilderness and eats nothing for forty days. The devil tempts him, and he does not give way.'],
  ['The wedding at Cana',31,2,2,20,'At a wedding in Cana the wine runs out, and his mother tells him. He turns water into wine. It is the first of his wonders.'],
  ['Teaching and healing',31,2,3,9,'He chooses twelve disciples and goes from village to village. He teaches about the Kingdom of God, heals the sick, gives sight to the blind, feeds the hungry and raises the dead.'],
  ['The mountain',33,7,19,10,'He takes Peter, James and John up Mount Tabor. His face shines like the sun and his clothes turn white as light. Moses and Elijah stand beside him, and the voice of the Father comes from a bright cloud.'],
  ['Hosanna',34,2,31,9,'He rides into Jerusalem on a donkey. The people lay their clothes and palm branches on the road before him, and shout Hosanna.'],
  ['The last supper',34,3,4,19,'On the last evening he washes his disciples’ feet. Then he gives them bread and wine, his body and his blood.'],
  ['The garden and the judgement',34,3,4,23,'He prays in a garden while his disciples sleep. Judas, one of the twelve, hands him over. He is beaten and judged, though he has done nothing wrong, and Pilate, the governor, sends him to be crucified.'],
  ['The cross',34,3,5,12,'Jesus is crucified between two thieves. His mother stands by the cross with John. At noon the sun goes dark. At three in the afternoon he dies, for everyone.'],
  ['The tomb',34,3,5,18,'Joseph of Arimathea and Nicodemus wrap his body and lay him in a new tomb, and a great stone closes it. His soul goes down to Sheol, and he sets free Adam and all who were waiting there.',
    'And in those days shall the earth also give back that which has been entrusted to it,\nAnd Sheol also shall give back that which it has received,\nAnd hell shall give back that which it owes.','1 Enoch 51:1, translated by R. H. Charles, 1917'],
  ['The resurrection',34,3,7,5,'On the third day, before sunrise, the women come to the tomb. The stone is rolled away and the tomb is empty. An angel tells them he is not there. Mary Magdalene sees him alive. Christ is risen.',
    'For in those days the Elect One shall arise','1 Enoch 51:5, translated by R. H. Charles, 1917'],
  ['The Mount of Olives',34,4,16,10,'For forty days he comes to his disciples. Thomas, who doubted, sees his wounds and believes. Then, on the Mount of Olives, he blesses them and is taken up to heaven. Two men in white say he will come again in the same way.'],
  ['The Holy Spirit',34,4,26,9,'The disciples are together in one house. A sound like a great wind fills it, and tongues of fire rest on each of them. The Holy Spirit fills them, and they tell the news in every language. That day about three thousand people are baptised.']
].map(([name,y,m,d,h,t,q,by])=>({name,y,m,d,h,t,q,by}));
/* A scene apart from the fifteen: his home, watched from the village of Nazareth. The world does not stop for it. */
const HOMELIFE={t:'Joseph is a carpenter, and the family lives in Nazareth. The child obeys Mary and Joseph. He grows strong and full of wisdom, and the grace of God is on him. Mary keeps all these things in her heart.'};
/* The world stops seven times: the name of each stop, and its first and last scene. */
const STOPS=[['Egypt',0,0],['Home again',1,1],['The Jordan and after',2,5],['The mountain',6,6],['The holy week',7,12],['The Mount of Olives',13,13],['The Holy Spirit',14,14]];
const HOMEAGAIN=1;/* from this scene on, his home in Nazareth can be watched. The village itself is older: it stands in the world from the birth on. */
const homeTold=()=>S.life.at>HOMEAGAIN;
const stopOf=i=>STOPS.findIndex(s=>i>=s[1]&&i<=s[2]);
/* what is never dropped from the chronicle */
const sacred=t=>BIRTH.some(b=>b.t===t)||LIFE.some(l=>l.t===t);
/* a date, with the year counted from the birth, as a day of this world */
const dayOn=(y,m,d)=>Math.round((Date.UTC(dateOf(S.star.born).y+1999+y,m,d)-Date.UTC(2001,2,1))/864e5);
/* each year a stop is held back moves everything after it by a year */
const sceneDay=i=>dayOn(LIFE[i].y+S.life.late,LIFE[i].m,LIFE[i].d);

/* Every hour. When the next stop is due the world waits, as it did for the star: S.star.on is 3. */
function lifeStops(){const s=S.star,L=S.life;if(!s.born||!s.kings||s.on||L.at>=LIFE.length||S.hr<sceneDay(L.at)*24+LIFE[L.at].h)return;
  if(L.hold){L.late++;return}
  s.on=3;urgent=false;dirty=true;setSpeed(Math.min(speed,1))}
/* a scene has begun. The hours and days before it go by first. Each is told once and in order. */
function tellLife(i){const s=S.star,L=S.life;if(s.on!==3||i!==L.at)return false;
  for(const to=sceneDay(i)*24+LIFE[i].h;S.hr<to;)hourTick();S.clock=S.hr/24;
  L.at++;L.days[i]=S.day;holy(LIFE[i].t);if(i===STOPS[stopOf(i)][2])s.on=0;dirty=true;return true}

/* ---------- Nazareth ----------
   The village where he grew up, a place to walk to, about 150 km from the valley. It is not one of S.towns: it takes no part in kingdoms, wars, trade, the counts or
   the newspaper, and the AI is never told of it. The people seen there are ordinary villagers. He and his family are never among them, and nobody there speaks of them. */
const NAZ=7e6;/* its number, far above any number the world gives out */
/* It is there from the morning after the birth. A saved world that is already past it gets it when it opens. */
function findNazareth(s){if(s.naz||!s.star.born||s.star.at<5)return;const h=s.home,turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),at=s.towns.map(t=>({n:t.lat-h.lat,e:(t.lon-h.lon)*Math.cos(h.lat)}));let best=null,top=-1e9;
  /* dry land, and a way there that does not run along the way to another town. No chance in it, so the same world always has it in the same place. */
  for(let i=0;i<600;i++){const a=i*2.39996,d=.0225+i%7*.0003,n=Math.sin(a)*d,e=Math.cos(a)*d,lat=h.lat+n,lon=h.lon+e/Math.cos(h.lat),g=goodLand(lat,lon),
      v=(g>0?1:g<0?-9:.3)+Math.min(.7,...at.map(t=>turn(Math.atan2(t.n,t.e),a)))+Math.min(.012,...at.map(t=>Math.hypot(t.n-n,t.e-e)))*60;if(v>top){top=v;best={lat,lon}}}
  s.naz={id:NAZ,name:'Nazareth',...best,road:1,rail:0}}
/* every other place one can go to */
const everyPlace=()=>S.naz&&!S.guest?[...S.towns,S.naz]:S.towns;

/* ---------- the news of the resurrection ----------
   It reaches the valley and the other towns by road after Pentecost. A person's own words are one of these lines, never the AI's. */
const RISEN={yes:['They say he is alive. I believe the women.','My family still tells of the star. Now I know why it came.','I was afraid of dying. I am less afraid now.','I went down to the water with my children, and we were baptised.','He died and he is risen. I say it to myself while I work.'],
  no:['I buried my own brother. The dead stay where we put them.','I was not there. How can I know?','I would like it to be true.','Someone moved a stone. That is all I can say.','People need hope. I need rain.']};
const REACHED=name=>'News reaches '+name+' by road: Jesus was crucified, and he is risen.';
const CHURCH='Those who believe build a church. It is round, with a cross on its roof.';
function hearRisen(p,kids){if(R()<clamp((p.bel<0?45:p.bel)*.006+(p.word>0?.3:0)+.12,0,.96)){let k=Math.floor(R()*5);if(k===3&&!kids)k=4;p.rise=k+1;if(!(p.word>0))p.word=1+Math.floor(R()*HEARD.yes.length)}else p.rise=-1-Math.floor(R()*5)}
const believers=()=>S.people.filter(p=>p.alive&&p.rise>0);
function risen(){const L=S.life;if(L.at<LIFE.length)return;const from=L.days[LIFE.length-1];
  if(L.news)feasts();if(S.day%30!==4)return;const odds=S.day-from<8*365?.1:.03;
  /* the more of the others believe, the sooner someone who doubts thinks again, most of all where there is a church */
  const round=a=>{const by=new Map(a.map(p=>[p.id,p])),mums=new Set(a.flatMap(p=>p.par)),old=a.filter(p=>p.age>=8*365),again=.008+.02*old.filter(p=>p.rise>0).length/(old.length||1)*(S.built.church?1:.5);for(const p of a){if(p.age<8*365)continue;
    if(!p.rise){if(R()<odds+(p.par.some(i=>(by.get(i)||{}).rise>0)?.2:0))hearRisen(p,mums.has(p.id))}else if(R()<(p.rise<0?again:.002)){const was=p.rise;hearRisen(p,mums.has(p.id));if(was>0===p.rise>0)p.rise=was}}};
  if(!L.due)L.due=S.day+45+Math.floor(R()*60);
  if(!L.news){if(S.day<L.due)return;L.news=S.day;holy(REACHED(S.place||'the valley'))}round(S.people.filter(p=>p.alive));
  for(const t of S.towns){if(!t.risen){if(!t.road&&!t.folk.some(p=>p.rise))continue;t.risen=S.day+walk(t)+Math.floor(R()*200)}if(S.day<t.risen)continue;if(!t.heard){t.heard=1;holy(REACHED(t.name))}round(t.folk)}
  baptise()}
function baptise(){const L=S.life,a=believers().filter(p=>!p.bap);if(a.length<(L.bap?8:4)||L.bap&&S.day-L.bap<365)return;const p=a.slice().sort((x,y)=>y.age-x.age)[0];for(const q of a)q.bap=1;
  holy(p.name+' and '+(a.length-1)+' others go down to the water and are baptised.',!L.bap);L.bap=S.day}
/* they build a church when enough of them believe */
const churchWanted=()=>{if(!S.life.news)return false;const n=believers().length;return n>=20&&n>=S.people.filter(p=>p.alive).length*.25};

/* ---------- the feasts ---------- */
const FEASTS={timkat:'It is Timkat. The people go down to the water in white and remember his baptism.',hosanna:'It is Hosanna. The people carry palm branches and tie palm crosses on their heads.',
  siklet:'It is Siklet, the day of the cross. The church is hung with black, and the people bow down and fast until evening.',fasika:'It is Fasika. The people pray through the night with candles, and at cockcrow the bells ring out. Christ is risen.',
  buhe:'It is Buhe. Young people crack whips and sing from house to house, and the people give them bread.'};
/* Fasika by the old reckoning of the Ethiopian Church, thirteen days behind this calendar, as Genna is */
function fasika(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,n=d+e+114;return dayOn(y,Math.floor(n/31)-1,n%31+1+13)}
/* the feast on a day, or '' */
function feast(day=S.day){if(!S.life.news||day<=S.life.news)return'';const a=dateOf(day),k=a.m*100+a.d;if(k===19)return'timkat';if(k===719)return'buhe';if(a.m<2||a.m>4)return'';
  const n=fasika(a.y-dateOf(S.star.born).y+1)-day;return n===7?'hosanna':n===2&&S.built.church?'siklet':n===0&&S.built.church?'fasika':''}
function feasts(){const k=feast();if(!k||!believers().length)return;const L=S.life,first=!L.feasts[k];L.feasts[k]=S.day;holy(FEASTS[k],first)}

/* ---------- worlds that were already past these days ----------
   What is already behind them goes into the chronicle under its true date, and can be watched from the timeline. */
function catchUp(s){const was=S;S=s;const L=s.life={at:0,late:0,hold:0,days:[],news:0,due:0,bap:0,feasts:{}};
  if(s.star.born&&s.star.kings){for(const[,a,b]of STOPS){if(sceneDay(b)>=s.day)break;for(let i=a;i<=b;i++){L.days[i]=sceneDay(i);L.at=i+1;s.chron.push({d:L.days[i],t:LIFE[i].t})}}
    const end=L.days[LIFE.length-1];if(end&&s.day-end>3*365){L.news=L.due=end+80;s.chron.push({d:L.news,t:REACHED(s.place||'the valley')});
      for(const t of s.towns){t.risen=end+120;t.heard=1}for(const p of[...s.people.filter(p=>p.alive),...s.towns.flatMap(t=>t.folk)])if(p.age>=8*365&&R()<.9){hearRisen(p,p.age>30*365);if(p.rise>0)p.bap=1}L.bap=L.news}
    if(L.at)s.chron.sort((x,y)=>x.d-y.d)}
  S=was}
