/* The way to the other towns, at their true distance. Scene zero stays near the eye: once you are far from a town it moves along with you, because numbers
   far from zero are too rough to draw with. `Org` is where scene zero lies in the real country, in metres east and south of the first valley's fire. */
const EARTHR=6371000,WAIT0=1000;/* metres to the middle of the Earth, and how far a town's own roads and rails are drawn with the town */
const Org={x:0,z:0};
/* every town with its valley, and the ways between them: a wide, gentle pass from the first town to each of the others. Every place has its lake to the north. */
let Places=[{id:0,x:0,z:0}],Ways=[],ringed=false;/* ringed: more than one railway may leave the first town */
const LAKEWARD=Math.atan2(-128,-15),turnOf=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* a way that would run into the lake leaves beside it instead */
const aside=out=>{const d=turnOf(out-LAKEWARD);return Math.abs(d)<1.05?(d<0?-1.05:1.05)-d:0};
Land.setPlaces=function(){const key=everyPlace().map(t=>t.id+':'+t.lat+':'+t.lon).join()+S.home.lat+S.home.lon+S.seed;if(this.placeKey===key)return false;this.placeKey=key;Places=[{id:0,x:0,z:0}];Ways=[];
  for(const t of everyPlace()){const n=t.lat-S.home.lat,e=(t.lon-S.home.lon)*Math.cos(S.home.lat),x=Math.round(e*EARTHR/PIECE)*PIECE,z=Math.round(-n*EARTHR/PIECE)*PIECE,len=Math.hypot(x,z);if(len<4000)continue;const d=[x/len,z/len],out=Math.atan2(d[1],d[0]),A=aside(out),B=t.id===NAZ?0:aside(out+Math.PI);
    Places.push({id:t.id,x,z});/* nobody walks across the sea */if(!t.sea)Ways.push({id:t.id,x,z,len,d,n:[-d[1],d[0]],out,A,B,a:Math.tan(clamp(A*1.12,-1.18,1.18)),b:-Math.tan(clamp(B*1.12,-1.18,1.18))})}ringed=Ways.filter(w=>w.id!==NAZ).length>1;return true};
/* how far a way lies beside the straight line, s metres along it */
const bend=(w,s)=>{const e=w.len-s;return w.a*s*Math.exp(-s/300)+w.b*e*Math.exp(-e/300)+((noise(s/3000+9,w.id*1.7+.5,3.3)-.5)*760+(noise(s/650+5,w.id*2.3+.5,8.1)-.5)*120)*sstep(150,1900,s)*sstep(150,1900,e)};
const alongWay=(w,s)=>{const o=bend(w,s);return[w.d[0]*s+w.n[0]*o,w.d[1]*s+w.n[1]*o]};
/* how far a point is from the middle of the nearest way: 0 on the road, 11 on the railway, less than 0 on the other side */
function wayNear(x,z){let best=1e9;for(const w of Ways){const s=x*w.d[0]+z*w.d[1];if(s<60||s>w.len-60)continue;const l=x*w.n[0]+z*w.n[1];if(Math.abs(l)>1500)continue;const o=bend(w,s);if(Math.abs(l-o)>1100)continue;const e=(l-o)/Math.hypot(1,(bend(w,s+8)-o)/8);if(Math.abs(e-5)<Math.abs(best-5))best=e}return best}
/* the height of the roads, wherever they are: long, easy slopes and never under water */
const level=(x,z)=>2.7+Math.max(0,n2(x+70,z-40,.0018)-.38)*34;
/* Nazareth lies in a hollow of the hills: they rise behind it, and the side where the road comes in is open. It has a spring instead of a lake. */
const hollow=(p,x,z,u,v,r)=>4.4+(f2(x,z,.012,4)-.45)*7*sstep(14,110,r)+(f2(x,z,.09,2)-.5)*.6*sstep(5,20,r)+sstep(-.35,.5,r?(u*p.x+v*p.z)/r/Math.hypot(p.x,p.z):0)*36*sstep(14,190,r);
/* the country itself, everywhere */
function earth(x,z){let p=null;for(const q of Places){const a=x-q.x,b=z-q.z;if(a*a+b*b<6.8e6){p=q;break}}
  const u=p?x-p.x:1e5,v=p?z-p.z:1e5,r=Math.hypot(u,v);let h=2.4+(f2(x,z,.012,4)-.45)*15*sstep(14,110,r)+(f2(x,z,.09,2)-.5)*.7*sstep(5,20,r);
  if(r<420&&p.id===NAZ)h=lerp(hollow(p,x,z,u,v,r),h,sstep(230,420,r));else if(r<420){const a=Math.hypot((u+15)/150,(v+128)/88)+(f2(x,z,.016,3)-.5)*.55;h=lerp(-7,h,sstep(.74,1.12,a))}   // lake
  /* beyond a valley: hills and lakes, and a range of mountains here and there. One range always stands in sight of every town. */
  const q=Math.hypot(u*.92,v+40),m=sstep(195,420,q);if(m<=0&&r<200)return h;
  const e=Ways.length?wayNear(x,z):1e9;let peak=0;if(p){const b=noise(3.3+p.id,1.1,9.9)*12.57,far=Math.hypot(u-Math.cos(b)*980,v-Math.sin(b)*980)/430;peak=.42*Math.exp(-far*far)}
  const M=sstep(.56,.72,f2(x+900,z-300,.0013,2)+peak)*sstep(430,900,q)*sstep(40,430,Math.abs(e)),rg=M>0?1-Math.abs(f2(x,z,.0075,5)*2-1):0;
  h+=m*(f2(x+70,z-40,.0042,3)-.41)*58+M*(25+rg*rg*150)*(.55+.75*n2(x,z,.004));
  /* the pass, and the ring round the first town where the railways part */
  let w=Math.abs(e-5)<90?(1-sstep(18,88,Math.abs(e-5)))*sstep(200,285,r):0;if(p&&!p.id&&ringed&&r<430)w=Math.max(w,1-sstep(9,62,Math.abs(r-RING)));
  return w>0?lerp(h,level(x,z),w):h}
const RING=345;
/* scene coordinates in, metres above the water out */
function ground(x,z){return earth(x+Org.x,z+Org.z)}

/* ---- which town you are in ---- */
Land.place=0;Land.away=false;
const placeAt=id=>Places.find(p=>p.id===id)||Places[0],townOf=id=>id===NAZ?S.naz:S.towns.find(t=>t.id===id);
/* A town as the valley sees itself: its people, houses and work, made from what the world keeps about it. The world's own record is only read, never changed. */
Land.guest=function(){const t=this.place&&!this.away?townOf(this.place):null;if(!t)return null;if(t.id===NAZ)return this.villagers(t);const key=[t.id,Math.floor(S.day/30),t.folk.length,Math.round(Math.sqrt(t.more||0)),t.road,t.rail,S.know.length,t.woe?[t.woe.k,t.woe.broke,t.woe.stone,Math.floor(t.woe.done/(t.woe.per||1)*4),S.day-t.woe.d<45]+'':'',S.scars.length,S.realms.map(r=>r.id+'-'+r.seat).join(),Object.values(S.built).join('')].join();const c=this.visit;if(c&&c.key===key&&c.from===S)return c.o;
  const n=t.folk.length,more=t.more||0,o=Object.create(S),old=new Map(c&&c.from===S&&c.id===t.id?c.o.people.map(p=>[p.id,p]):[]);
  /* what each of them does all day follows from what the world knows */
  const jobs=['farmer','farmer','fisher','gatherer','builder','healer','trader','potter','weaver','hunter',...(has('copper')||has('iron')?['smith']:[]),...(has('school')?['teacher']:[]),...(has('crown')?['soldier']:[]),...(more>1500?['worker','worker','worker','worker','farmer']:[])];
  o.people=t.folk.map(p=>Object.assign(old.get(p.id)||{w:65,water:90,energy:90,vitc:85,pro:85,health:94,cond:{},plan:'gather',thought:'',kcal:0,deeds:0,mind:0,rise:0,word:0,tales:[],coins:0,firm:0,gran:[],dad:0,preg:0},p,{alive:true,job:p.age>=16*365?jobs[p.id%jobs.length]:''}));
  const b=o.built={};for(const k in S.built)b[k]=0;for(const k in BUILD){const[,,know,people]=BUILD[k];if(!has(know)||n<people)continue;if(k==='rail'||k==='road')b[k]=byLand(t)?t[k]:0;else if(k==='castle'){const r=realmOf(t.realm);b[k]=r&&r.seat===t.id?1:0}else if(k==='shrine')b[k]=t.shrine?1:0;else if(k==='church')b[k]=S.built.church&&t.told?1:0;else if(k==='factory')b[k]=S.built.factory&&more>1500?Math.min(FACTORIES,1+Math.floor(Math.log2(more/1500))):0;
    else if(people<=60&&!['press','bank'].includes(k))b[k]=1;else b[k]=S.built[k]&&more>800?1:0}
  b.home=housesOf(t);b.brick=has('brick')?b.home:0;b.stone=has('stone')?Math.round(b.home*.85):0;b.field=has('farming')?Math.min(8,Math.ceil(n/14)):0;
  const keepers=o.people.filter(p=>p.age>20*365),kinds=Object.keys(AWNING);o.shops=S.shops.map((x,i)=>{const p=keepers[(i*7+t.id)%keepers.length];if(!p)return null;p.job='shopkeeper';return{...x,id:-1-i,slot:i,kind:kinds[(i*5+t.id)%kinds.length],owner:p.id,name:p.name+'’s '+{bakery:'Bakery',clothes:'Clothes',potter:'Pots',tools:'Tools',inn:'Inn',books:'Books'}[kinds[(i*5+t.id)%kinds.length]]}}).filter(Boolean).slice(0,Math.floor(b.home/3));
  Object.assign(o,{guest:t.id,place:t.name,more,leader:t.lead,realm:t.realm,site:null,creed:t.creed,home:{lat:t.lat,lon:t.lon},star:{...S.star,on:0},river:t.river||null,tame:[],hearth:null,quotes:[],flocks:has('herding')?[0,1,2].slice(0,Math.floor(n/25)).map(i=>{const p=o.people.filter(q=>q.age>20*365)[i*5]||o.people[0];return{id:t.id*7+i,who:p.id,goats:3+(t.id+i*3)%6,sheep:has('weaving')?2+(t.id*3+i)%7:0}}):[],fold:null,ruins:[],woe:t.woe,plague:null,caravans:[],spots:{},law:{n:0,fair:0,now:null},realms:S.realms.map(r=>r.seat===t.id?{...r,seat:0}:r.seat===0?{...r,seat:-1}:r),
    towns:[{id:0,name:S.place,lat:S.home.lat,lon:S.home.lon,road:t.road,sea:t.sea,rail:t.rail,more:S.more,folk:S.people,realm:S.realm}]});
  this.visit={key,from:S,id:t.id,o,sum:{}};return o};
/* look at the world as the town you are in would, then give it back as it was */
Land.asHere=function(f){const o=this.guest();if(!o)return f();const world=S,was=sum,v=this.visit;S=o;sum=v.sum;try{return f()}finally{v.sum=sum;S=world;sum=was}};
for(const k of['sync','stride'])Land[k]=(f=>function(...a){return this.asHere(()=>f.apply(this,a))})(Land[k]);
Land.frame=(f=>function(t,dt){const d=speed>0?dt:0;this.whereabouts();this.liveStrips(d,this.skyU.uNight.value);if(this.trip)this.tripFrame(dt);this.layStrips();this.asHere(()=>f.call(this,t,dt))})(Land.frame);
/* move scene zero, and everything that is not part of a town with it */
Land.moveZero=function(x,z){const a=Org.x-x,b=Org.z-z;if(!a&&!b)return;Org.x=x;Org.z=z;for(const v of[this.look,this.free,this.cam.position])if(v){v.x+=a;v.z+=b}for(const p of this.pieces.values()){p.g.position.x+=a;p.g.position.z+=b}
  this.wildAt=this.syncAt=null;if(this.grass){this.grass.position.x+=a;this.grass.position.z+=b;if(this.turfAt)this.turfAt={x:this.turfAt.x+a,z:this.turfAt.z+b}}this.clearStrips()};
/* Come into a town. It is made in steps while you are still two kilometres off, so that the picture never stops. Until it is done you are still out on the open land. */
Land.enter=function(id){const p=placeAt(id);this.place=p.id;this.away=true;this.follow=null;this.solid=this.solidHere=[];this.moveZero(p.x,p.z);this.visit=null;this.stale=true;
  this.job=(function*(){yield*Land.raise(true);yield*Land.raiseTown()})()};
/* go on with it for so many milliseconds */
Land.goOn=function(ms){const J=this.job;if(!J)return;const t=performance.now();let r;this.away=false;try{this.asHere(()=>{do r=J.next();while(!r.done&&performance.now()-t<ms)})}finally{this.away=true}
  if(r.done){this.job=null;this.stale=false;this.away=false;this.wildAt=null;this.sync(ms<1e6)}};
Land.whereabouts=function(){/* a new town has been founded: the land gets a pass to it */if(this.setPlaces()){if(this.place&&!townOf(this.place))return this.goHome();for(const k of[...this.pieces.keys()])this.dropPiece(k);this.clearStrips();this.visit=null;if(this.away){this.job=null;this.stale=true}else{this.asHere(()=>this.build(true));this.sync()}this.wander(0,true)}const x=this.look.x+Org.x,z=this.look.z+Org.z,near=Places.find(p=>Math.hypot(p.x-x,p.z-z)<2300);
  if(near){if(near.id!==this.place||this.stale&&!this.job)this.enter(near.id);if(this.job)this.goOn(Math.hypot(near.x-x,near.z-z)<900&&!this.trip?1e9:this.trip?25:6);else if(this.away){this.away=false;this.moveZero(near.x,near.z);this.solid=this.solidHere||[];this.wildAt=null;this.sync()}}
  else{this.job=null;const here=placeAt(this.place);if(!this.away&&Math.hypot(here.x-x,here.z-z)>2600){this.away=true;this.follow=null;this.solidHere=this.solid;this.solid=[];this.wildAt=null}
    if(this.away&&Math.hypot(this.look.x,this.look.z)>3000)this.moveZero(Math.round(x/PIECE)*PIECE,Math.round(z/PIECE)*PIECE)}
  this.world.visible=!this.away};
Land.goHome=function(){if(this.trip){setSpeed(Math.min(this.trip.was,1));this.trip=null;if(!Birth.fade)$('#veil').style.opacity=0}this.follow=null;this.free=null;this.pace=[0,0];if(this.place||this.away||Org.x||Org.z){Org.x=Org.z=0;for(const k of[...this.pieces.keys()])this.dropPiece(k);this.clearStrips();this.place=0;this.away=false;this.visit=null;this.look.set(0,3,0);this.build(true);this.sync()}this.look.set(0,ground(0,0)+1.15,0);this.wildAt=this.turfAt=null;this.world.visible=true};
/* where on the globe you are */
Land.latlon=function(){return{lat:S.home.lat-(this.look.z+Org.z)/EARTHR,lon:S.home.lon+(this.look.x+Org.x)/EARTHR/Math.cos(S.home.lat)}};

/* ---- the first kilometre of each way, drawn with the town ---- */
/* the way to a town as seen from here: which one it is, and points along it with s counted from here */
Land.wayFrom=function(t){const w=Ways.find(w=>w.id===(S.guest||t.id));if(!w)return null;const back=!!S.guest;return{w,back,start:back?w.out+Math.PI+w.B:w.out+w.A,at:s=>{const p=alongWay(w,back?w.len-s:s);return[p[0]-Org.x,p[1]-Org.z]}}};
/* from the end of the road through the valley to the pass, and on along it */
Land.onward=function(p,t){const y=this.wayFrom(t),n=p.length,e=p[n-1],b=p[Math.max(0,n-16)],l=Math.hypot(e[0]-b[0],e[1]-b[1])||1,out=[];if(!y)return out;let s=120;while(Math.hypot(...y.at(s))<310&&s<900)s+=8;const q=y.at(s),r=y.at(s+8),k=Math.hypot(q[0]-e[0],q[1]-e[1])*.42,g=Math.hypot(r[0]-q[0],r[1]-q[1])||1,c=[e,[e[0]+(e[0]-b[0])/l*k,e[1]+(e[1]-b[1])/l*k],[q[0]-(r[0]-q[0])/g*k,q[1]-(r[1]-q[1])/g*k],q],N=Math.max(4,Math.round(k*2.6/4));
  for(let i=1;i<N;i++){const u=i/N,v=1-u;out.push([0,1].map(j=>v*v*v*c[0][j]+3*v*v*u*c[1][j]+3*v*u*u*c[2][j]+u*u*u*c[3][j]))}for(;s<=WAIT0+4;s+=4)out.push([...y.at(s),s]);return out};
/* the railway keeps to one side of the road. From the station it changes over to that side with a level crossing where it must. */
const railSide=(back,s,side)=>lerp(11*side,back?-11:11,side==null?1:sstep(480,820,s||0));
Land.railBeside=(q,back,side)=>q.map(([x,z,s],i)=>{const a=q[Math.max(0,i-3)],b=q[Math.min(q.length-1,i+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,g=side==null?(back?-11:11):railSide(back,s,side);return[x-(b[1]-a[1])/l*g,z+(b[0]-a[0])/l*g]});
/* the lines to the other towns part from the first one on a ring round the valley */
Land.branches=function(main,used){const J=main.findIndex(p=>Math.hypot(...p)>=RING);if(J<0||S.guest)return[];const out=[],a0=Math.atan2(main[J][1],main[J][0]),first=S.towns.find(t=>t.rail);for(const t of S.towns){if(!t.rail||t===first||!this.wayOn[t.id])continue;const q=this.railBeside(this.wayOn[t.id].filter(p=>p[2]),false),K=q.findIndex(p=>Math.hypot(...p)>=RING);if(K<0)continue;
    const d=turnOf(Math.atan2(q[K][1],q[K][0])-a0),n=Math.max(2,Math.round(Math.abs(d)*RING/4)),arc=[];for(let i=1;i<n;i++){const a=a0+d*i/n;arc.push([Math.cos(a)*RING,Math.sin(a)*RING])}
    let p=[...main.slice(Math.max(0,J-34),Math.max(0,J-8)),...arc.slice(9,-9),...q.slice(K+9)];for(let k=0;k<160;k++)p=p.map((v,i)=>i&&i<p.length-1?[(p[i-1][0]+v[0]*2+p[i+1][0])/4,(p[i-1][1]+v[1]*2+p[i+1][1])/4]:v);out.push({id:t.id,from:Math.max(0,J-34),p})}return out};

/* ---- the long way between ---- */
/* road, rails and whoever travels on them, for three kilometres around you. They are made anew as you go along. */
Land.clearStrips=function(){if(this.strips)for(const s of this.strips){this.wildG.remove(s.g);s.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&o.userData.own)o.geometry.dispose()})}this.strips=[]};
Land.layStrips=function(){const x=this.look.x+Org.x,z=this.look.z+Org.z;this.strips=this.strips||[];
  for(const w of Ways){const t=townOf(w.id),s0=x*w.d[0]+z*w.d[1],l=Math.abs(x*w.n[0]+z*w.n[1]-bend(w,clamp(s0,0,w.len))),on=t&&t.road&&l<1500&&s0>-600&&s0<w.len+600,key=t?[t.road,t.rail,has('line'),has('factory'),has('car'),recent(),has('trade')].join():'';let q=this.strips.find(q=>q.w===w);
    if(q&&(!on||Math.abs(q.s-s0)>320||q.key!==key)){this.wildG.remove(q.g);q.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&o.userData.own)o.geometry.dispose()});this.strips=this.strips.filter(a=>a!==q);const keep=on?q:null;q=null;if(keep)this.kept=keep}
    if(on&&!q){const a=Math.max(WAIT0,s0-1500),b=Math.min(w.len-WAIT0,s0+1500);if(b-a<40)continue;this.strips.push(this.strip(w,t,a,b,s0,key,this.kept));this.kept=null}}};
Land.strip=function(w,t,a,b,s0,key,was){const g=new THREE.Group(),P=[],N=[],K=[],I=[],k=C(has('line')?0x4d4e52:has('factory')?0x98907f:0xb79a6c),wide=has('line')?1.5:1,q=[];for(let s=a;s<b+3.9;s+=4)q.push(Math.min(s,b));
  const pts=q.map(s=>alongWay(w,s)),ox=pts[0][0],oz=pts[0][1];g.position.set(ox-Org.x,0,oz-Org.z);
  pts.forEach(([x,z],i)=>{const A=pts[Math.max(0,i-1)],B=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/l,nz=(B[0]-A[0])/l;[-1.35,-.7,0,.7,1.35].forEach((e,j)=>{e*=wide;const X=x+nx*e,Z=z+nz*e,s=(j===0||j===4?.72:j===2?1.06:.92)*(.92+n2(X,Z,.9)*.2);P.push(X-ox,level(X,Z)+(j%4?.14:.04),Z-oz);N.push(0,1,0);K.push(k.r*s,k.g*s,k.b*s);if(i&&j){const v=i*5+j;I.push(v-6,v-5,v-1,v-5,v,v-1)}})});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3));geo.setIndex(I);
  const r=new THREE.Mesh(geo,Paint.road||(Paint.road=mat({polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},'road')));r.userData.own=1;r.receiveShadow=true;g.add(r);this.wildG.add(g);
  const o={w,g,a,b,s:s0,key,ox,oz,at:s=>{const p=alongWay(w,s);return[p[0]-ox,level(...p)+.14,p[1]-oz]}};
  if(t.rail){const T=[];for(let s=a;s<=b;s+=1){const p=alongWay(w,s),m=alongWay(w,s+3),n=alongWay(w,s-3),l=Math.hypot(m[0]-n[0],m[1]-n[1])||1,X=p[0]-(m[1]-n[1])/l*11,Z=p[1]+(m[0]-n[0])/l*11;T.push([X-ox,level(X,Z)+.32,Z-oz])}
    this.layRails(T,g);o.T=T;o.train=this.makeTrain(g);Object.assign(o.train,{T,s:was&&was.train?was.train.s:s0+(R()<.5?-1:1)*900,way:was&&was.train?was.train.way:1,wait:was&&was.train?was.train.wait:R()*12});if(was&&was.train){o.train.v=was.train.v;o.train.held=was.train.held;if(this.trip&&this.trip.train===was.train)this.trip.train=o.train}}
  /* carts, and later cars */
  const car=has('line'),kinds=!has('wheel')?[]:car?(recent()?['car2','suv','truck','car2','coach']:['auto','lorry','auto','bus']):has('car')?['auto','cart','cart']:['cart','cart'];o.riders=[];for(let i=0;i<(car?12:3)&&kinds.length;i++){const kind=kinds[i%kinds.length],m=new THREE.Group();m.add(shadow(new THREE.Mesh(shape(kind),paint(kind==='cart'?'rock':'plain'))));if(kind==='cart'){const x=shadow(new THREE.Mesh(shape('ox'),paint('plain')));x.position.x=2.5;m.add(x)}m.rotation.order='YZX';g.add(m);
    const e=was&&was.riders&&was.riders[i];o.riders.push({m,s:e?e.s:lerp(a,b,(i+R())/(car?12:3)),way:e?e.way:i%2?1:-1,v:kinds.includes('cart')?1.3:i%2?14:13,e:kind==='cart'?0:.95})}
  return o};
Land.liveStrips=function(dt,night){for(const q of this.strips||[]){for(const r of q.riders){r.s+=r.way*r.v*dt;const lo=Math.max(q.a,q.s-1400),hi=Math.min(q.b,q.s+1400);if(r.s>hi)r.s=lo;if(r.s<lo)r.s=hi;const p=q.at(r.s),f=q.at(r.s+r.way*2),l=Math.hypot(f[0]-p[0],f[2]-p[2])||1,sx=-(f[2]-p[2])/l*r.e,sz=(f[0]-p[0])/l*r.e;r.m.position.set(p[0]+sx,p[1]-.02,p[2]+sz);r.m.rotation.y=-Math.atan2(f[2]-p[2],f[0]-p[0]);r.m.rotation.z=Math.atan2(f[1]-p[1],l)}
    const t=q.train;if(!t)continue;/* the train runs through, and after a while one comes the other way */const n=t.T.length;if(t.wait>0){t.wait-=dt;t.at=-99;this.setCars(t,dt,night);continue}const want=t.fast?46:22;t.v=t.v==null?want:t.v+clamp(want-t.v,-dt*4,dt*2.2);t.s+=t.way*t.v*dt;t.at=t.s-q.a;
    if(!t.held&&Math.abs(t.s-q.s)>1450){t.way=t.s>q.s?-1:1;t.wait=18+R()*25;t.s=q.s+(t.way>0?-1:1)*1400}this.setCars(t,dt,night,t.way)}};

/* ---- journeys ---- */
/* whether there is only the sea between here and there. A town across the sea has no way of its own: you go on board, and get off at the other end. */
const nearPlace=()=>{const x=Land.look.x+Org.x,z=Land.look.z+Org.z;return Places.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a).id};
const bySea=id=>{const from=App.mode==='land'?townOf(nearPlace()):null,to=townOf(id);return!!(from&&from.sea||to&&to.sea)};
/* On foot or by train to another town. The world's own time passes while you travel, as long as the journey really takes. You see the start, some places on
   the way, and the end. Between them the screen goes white and the hours or days go by. Whoever goes on foot rests at night, so those places are seen by day. */
const SIGHT=4.6;/* seconds for each place on the way */
Land.travel=function(id,how){if(this.trip||Birth.on||Gospel.on||App.mode==='bang')return;if(move){setTimeout(()=>this.travel(id,how),250);return}if(App.mode==='space'){App.mode='land';Land.goHome();$('#bWhere').innerHTML='<span>See the </span>Earth';sizeUp()}this.whereabouts();const x=this.look.x+Org.x,z=this.look.z+Org.z,legs=[],at=id=>Ways.find(w=>w.id===id);let days=0;const set=()=>{menu('');if(innerWidth<761)fold(true);this.follow=null;this.keys.clear();this.pace=[0,0];App.walked=true;this.trip={id,how,legs,days,i:-1,k:0,phase:'out',was:speed,c0:S.clock,name:id?townOf(id).name:S.place||'the valley'};render()};
  if(bySea(id)){const from=nearPlace();if(from===id){this.standIn(id);return}how='ship';days=farBy(from,id,how);return set()}
  const add=(w,a,b)=>{const t=townOf(w.id),part=Math.abs(b-a)/w.len,way=b>a?1:-1,rail=how==='train'&&!!t.rail,took=part*(rail?hoursOf(w)/24:w.len/1000/(t.road?35:25)),n=part>.6?4:part>.3?3:2;for(let i=0;i<n;i++)legs.push({w,way,rail,s:lerp(a,b,i/(n-1)),d:days+took*i/(n-1),last:i===n-1});days+=took};
  const on=this.away?Ways.map(w=>{const s=clamp(x*w.d[0]+z*w.d[1],0,w.len),p=alongWay(w,s);return{w,s,off:Math.hypot(p[0]-x,p[1]-z)}}).sort((a,b)=>a.off-b.off)[0]:this.place?{w:at(this.place),s:at(this.place).len}:null,to=id?at(id):null;
  if(on&&to&&on.w===to)add(to,on.s,to.len);else{if(on)add(on.w,on.s,0);if(to)add(to,0,to.len)}if(!legs.length)return;set()};
const hoursOf=w=>Math.max(1,Math.round(w.len/38000));
const setTrip=v=>{if(speed!==v){setSpeed(v);speed=S.star.on?speed:v}};
/* go to the next place on the way */
Land.nextLeg=function(){const T=this.trip,L=T.legs[++T.i];if(!L)return this.arrive();T.k=0;T.phase='show';T.yaw=null;setTrip(L.rail?600:1440);const len=L.w.len,run=(L.rail?recent()?46:22:6)*SIGHT;let s=clamp(L.s,WAIT0+20,len-WAIT0-20);if(L.last)s-=L.way*run;
  const p=alongWay(L.w,s);this.free=null;this.look.set(p[0]-Org.x,0,p[1]-Org.z);this.whereabouts();this.look.y=ground(this.look.x,this.look.z)+1.15;this.free=this.look.clone();T.s=s;
  this.wander(0,true);this.layStrips();this.tilt=null;const q=this.strips.find(q=>q.w===L.w);T.train=L.rail&&q&&q.train?q.train:null;if(T.train)Object.assign(T.train,{s,way:L.way,wait:0,held:true,v:null});this.dist=clamp(this.dist,T.train?16:5,60);this.pitch=T.train?.17:.13;this.tod=((S.clock%1*24-5.5)/24+1)%1};
Land.tripFrame=function(dt){const T=this.trip,L=T.legs[T.i],veil=$('#veil');T.k+=dt;
  if(L&&T.phase!=='jump')this.tripLook(dt,T,L);
  /* the town at the end of the way is still being made: the screen stays white a little longer */if(this.job&&T.phase==='show')T.k=0;
  if(T.phase==='show'){veil.style.opacity=1-Math.min(1,T.k/.45);if(T.k>=SIGHT){T.phase='out';T.k=0}}
  else if(T.phase==='out'){veil.style.opacity=Math.min(1,T.k/.45);if(T.k>=.45){T.phase='jump';T.k=0;const n=T.legs[T.i+1];let to=T.c0+(n?n.d:T.days);if(onFoot(n||L)){const h=to%1*24;if(h<8)to+=(8-h)/24;else if(h>16.5)to+=(32-h)/24}T.to=Math.max(S.clock,to);const gap=T.to-S.clock;if(gap>.01)setTrip(gap*86400/.8);else this.nextLeg()}}
  else if(S.clock>=T.to||speed<=1||T.k>5)this.nextLeg()};
const onFoot=L=>!!L&&!L.rail;
Land.tripLook=function(dt,T,L){const side=L.way*3.1;let p,f;if(T.train){const q=this.strips.find(q=>q.train===T.train);if(!q){T.train=null;return}T.s=T.train.s;const a=T.train.cars[1].position,b=T.train.cars[0].position;p=[a.x+q.g.position.x,a.z+q.g.position.z];f=[b.x+q.g.position.x,b.z+q.g.position.z]}
  else{T.s+=L.way*6*dt;[p,f]=[T.s,T.s+L.way*6].map(s=>{const a=alongWay(L.w,s);return[a[0]-Org.x-L.w.n[0]*Math.abs(side),a[1]-Org.z-L.w.n[1]*Math.abs(side)]})}
  /* behind you on foot, and beside the train on the side where the road is */
  const face=Math.atan2(-(f[0]-p[0]),-(f[1]-p[1]))+(T.train?L.way*.62:0);if(!App.drag)this.yaw=T.yaw==null?face:this.yaw+turnOf(face-T.yaw);T.yaw=face;this.look.set(p[0],ground(...p)+(T.train?2.2:1.5),p[1]);this.free=this.look.clone()};
Land.endTrip=function(){const T=this.trip;if(!T)return;this.trip=null;$('#veil').style.opacity=0;for(const q of this.strips||[])if(q.train)q.train.held=false;setSpeed(Math.min(T.was,1));this.whereabouts();dirty=true;render()};
/* the road comes into the town: you stand where the houses begin */
Land.arrive=function(){const T=this.trip,p=placeAt(T.id||0);this.endTrip();this.standIn(p.id,.5);/* whoever comes over the sea stands at the water first */if(T.how==='ship')this.asHere(()=>{if(!S.built.docks)return;const d=this.plots.docks;this.look.set(d.x+4,ground(d.x+4,d.z+7)+1.15,d.z+7);this.free=this.look.clone();this.yaw=2.7});move={k:0,d:.7,f:k=>{$('#veil').style.opacity=1-k}};note(T.id?'You have come to '+T.name+' '+(T.how==='train'?'by train':T.how==='ship'?'by ship':'on foot')+', after '+tripTime(T.days)+'.':'You are back in '+T.name+'.');/* kept out of the news on the screen and away from the AI */if(T.id===NAZ)S.log[0].holy=1;render()};
Land.standIn=function(id){const p=placeAt(id);this.follow=null;this.free=null;this.look.set(p.x-Org.x,0,p.z-Org.z);this.whereabouts();this.goOn(1e9);this.asHere(()=>{const q=Object.values(this.wayOut||{}).find(Array.isArray),i=q?q.findIndex(a=>Math.hypot(...a)>32):-1,a=i>0?q[i]:[6,10];this.look.set(a[0],ground(...a)+1.15,a[1]);this.free=this.look.clone();this.yaw=Math.atan2(a[0],a[1]);this.pitch=.3;this.tilt=null});this.wander(0,true);this.sync()};
const tripTime=d=>{const h=Math.max(1,Math.round(d*24));return h<20?h===1?'an hour':h+' hours':Math.max(1,Math.round(d))===1?'a day':Math.round(d)+' days'};
