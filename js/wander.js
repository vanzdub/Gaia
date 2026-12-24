/* What moves over the land by itself: wild animals that wander from town to town and are sometimes tamed, and rivers that leave their beds. No drawing. */

/* ---------- wild herds ----------
   S.herds: {id, k the kind, n how many, at the town they are near (0 is the valley, -1 the open hills), to where they are going (null while they stay), d the day that began, go how many days it takes}.
   S.tame: {id, k, who, d}: animals that belong to someone in the valley. The goats and sheep of the families are in js/fortunes.js and stay as they are. */
const BEAST={dog:['Wild dogs','wild dogs','dog','fire',14,'dogs'],horse:['Wild horses','wild horses','horse','herding',24,'horses'],cow:['Wild cattle','wild cattle','cow','herding',18,'cattle']};
/* the kind, the small name, one of them, what must be known to tame one, how many years they live, and several of them */
const PACKS=4,TAMED=18;
const tameOf=k=>S.tame.filter(a=>a.k===k).length,packsAt=id=>S.herds.filter(h=>h.to==null&&h.at===id);
/* where a herd is on its way, from 0 to 1 */
const packAt=h=>h.to==null?0:clamp((S.clock-h.d)/h.go,0,1);
const spotOfTown=id=>id?S.towns.find(t=>t.id===id):S.home;
function farDays(a,b){if(a<0||b<0)return 6+Math.floor(R()*8);const p=spotOfTown(a),q=spotOfTown(b);if(!p||!q)return 8;return Math.max(3,Math.round(Math.hypot(p.lat-q.lat,(p.lon-q.lon)*Math.cos(S.home.lat))*6371/18))}
/* where a herd that is on its way can be seen on the globe and on the trade map. The hills lie a little outside the town they left, or are going to. */
function packSpot(h){if(h.to==null)return null;const out=id=>{const t=spotOfTown(id);if(!t)return null;const a=hash(h.id,3,41)*6.283;return{lat:t.lat+Math.sin(a)*.02,lon:t.lon+Math.cos(a)*.02/Math.cos(t.lat)}},a=h.at<0?h.to<0?null:out(h.to):spotOfTown(h.at),b=h.to<0?h.at<0?null:out(h.at):spotOfTown(h.to),k=packAt(h);return a&&b?{lat:lerp(a.lat,b.lat,k),lon:lerp(a.lon,b.lon,k)}:null}
function roam(live){const H=S.herds,near=id=>id<0?'the hills':id?(S.towns.find(t=>t.id===id)||{}).name||'the hills':S.place||'the valley';
  if(H.length<Math.min(PACKS,2+S.towns.length)&&R()<.02){const l=Object.keys(BEAST).filter(k=>!H.some(h=>h.k===k)||H.length>2);H.push({id:S.nid++,k:pickOne(l),n:4+Math.floor(R()*5),at:-1,to:null,d:S.day-40,go:1})}
  for(const h of H.slice()){
    /* a town that is gone: they simply go on */
    if(h.at>0&&!spotOfTown(h.at))h.at=-1;if(h.to>0&&!spotOfTown(h.to)){h.to=null;h.at=-1;h.d=S.day}
    if(h.to!=null){if(S.day-h.d<h.go)continue;const from=h.at;h.at=h.to;h.to=null;h.d=S.day;
      if(!h.at&&has('words')&&!S.seen[h.k]){S.seen[h.k]=S.day;note(BEAST[h.k][0]+' come down from the hills. Nobody here has seen them so close before.')}else if(!h.at&&R()<.07)note(BEAST[h.k][0]+' have come to the valley'+(from>0?', from the land around '+near(from):'')+'.');continue}
    const stay=S.day-h.d;if(S.day%30===h.id%30){const m=dateOf(S.day).m;if(m>1&&m<6&&h.n<10&&R()<.3)h.n++;if((S.fx.drought||m===0)&&h.n>3&&R()<.2)h.n--}
    if(stay<45||R()>=(stay>150?.05:.012))continue;const to=[-1,0,...S.towns.map(t=>t.id)].filter(i=>i!==h.at&&!H.some(o=>o!==h&&(o.to??o.at)===i&&i>=0)),i=to.length?pickOne(to):-1;if(i===h.at)continue;h.to=i;h.d=S.day;h.go=farDays(h.at,i)}
  if(S.day%30===12)gentle(live)}
/* now and then someone wins the trust of one of them */
function gentle(live){const T=S.tame,a=live.filter(p=>p.alive&&p.age>9*365&&!p.away),year=S.day/365;
  for(const x of T.slice()){const p=byId(x.who),old=(S.day-x.d)/365;if(!p||!p.alive){const r=S.kin[x.who]||{m:[]},q=a.find(q=>r.m.includes(q.id)||q.par.includes(x.who));if(q)x.who=q.id;else{S.tame=S.tame.filter(y=>y!==x);continue}}
    if(old>BEAST[x.k][4]*.7&&R()<.012){S.tame=S.tame.filter(y=>y!==x);if(p&&p.alive&&x.first)tell(p,'The old '+BEAST[x.k][2]+' of '+p.name+' does not wake up one morning.')}
    else if(old>2&&S.tame.length<TAMED&&tameOf(x.k)>1&&R()<.012&&a.length)S.tame.push({id:S.nid++,k:x.k,who:pickOne(a.filter(adult).length?a.filter(adult):a).id,d:S.day})}
  for(const h of packsAt(0)){const B=BEAST[h.k];if(!has(B[3])||S.tame.length>=TAMED||h.n<3||tameOf(h.k)>=Math.max(1,Math.floor(live.length/8))||has('car')&&h.k!=='dog'||R()>=.1)continue;
    const free=a.filter(p=>!S.tame.some(x=>x.who===p.id&&x.k===h.k)),p=pickOne(free.filter(p=>['calm','kind','brave'].some(n=>isLike(p,n))).length?free.filter(p=>['calm','kind','brave'].some(n=>isLike(p,n))):free);if(!p)continue;
    const first=!S.seen['tame'+h.k];h.n--;S.tame.push({id:S.nid++,k:h.k,who:p.id,d:S.day,first:1});happened(p,'s',B[2]);
    if(first){S.seen['tame'+h.k]=S.day;today('fresh','The first tame '+B[2]);great({dog:p.name+' has thrown bones to a wild dog all winter. Today it follows '+p.name+' home, and stays.',horse:p.name+' sits on a wild horse for as long as it takes to count to ten. The next day it is longer.',cow:p.name+' leads a wild cow into the village on a rope. It only looks angry.'}[h.k])}
    else tell(p,p.name+' has tamed '+(h.k==='horse'?'a wild horse':h.k==='dog'?'a wild dog':'a wild cow')+'.')}}
/* what they are good for: dogs keep the wolves away, horses shorten the road, cows give milk */
const guarded=()=>tameOf('dog')?.4:1,onHorse=days=>tameOf('horse')>1&&!has('car')?Math.max(1,Math.ceil(days*.75)):days;
function milk(){const n=tameOf('cow');if(n&&!S.built.super)(S.store['Goat milk']||(S.store['Goat milk']={g:0})).g+=n*1500*(seasonOf(S.day)===3?.4:1)}

/* ---------- rivers ----------
   S.river and t.river are {n which bed it is in, d since when, next the day it may move, was the beds it has left as [n, the day it left]}. js/meadow.js finds where each bed runs and keeps that in p. */
const newRiver=(day,id)=>({n:0,d:day,next:day+Math.floor((14+hash(id|0,7,31)*20)*365),was:[],p:null});
function rivers(){if(S.star.on)return;for(const t of[null,...S.towns]){const o=t||S;if(!o.river)o.river=newRiver(S.day,t?t.id:0);const r=o.river;if(S.day<r.next)continue;
    /* it takes high water to move a river: a long rain, a flood, or simply the spring */
    const m=dateOf(S.day).m;if(!(!t&&(S.fx.flood||S.fx.rain))&&(m!==3||R()>=.04))continue;
    r.was.push([r.n,S.day,r.p]);if(r.was.length>2)r.was.shift();r.n++;r.d=S.day;r.p=null;r.next=S.day+Math.floor((20+R()*24)*365);
    if(!t){S.sky.soil=clamp(S.sky.soil+.12,0,1);const x='The river has left its bed'+(S.fx.flood||S.fx.rain?' after the long rain':' with the melting snow')+' and found a new way to the lake. Where it ran before there are only stones, and good dark soil.';if(!S.turned){S.turned=1;great(x)}else note(x)}
    else if(t.road&&R()<.4)note('Word from '+t.name+': the river there has moved. An old bridge now stands on dry land.')}}

function dailyWander(live){roam(live);milk();rivers()}
function repairWander(s){const set=(k,v)=>{if(s[k]===undefined)s[k]=v};set('herds',[]);set('tame',[]);set('seen',{});set('turned',0);const was=seed;seed=s.seed;if(s.river===undefined)s.river=newRiver(s.day,0);for(const t of s.towns)if(t.river===undefined)t.river=newRiver(s.day,t.id);seed=was;
  /* an older world gets its first herd at once, so that there is something to see */
  if(!s.herds.length)s.herds.push({id:s.nid++,k:s.know.includes('herding')?'horse':'dog',n:6,at:0,to:null,d:s.day,go:1})}
