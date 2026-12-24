/* The open land. Beyond the valley the country goes on in every direction for as long as you walk: hills, woods, lakes, and now and then a range of mountains.
   It is made in square pieces around the place you look at, and pieces left far behind are taken away again. Nothing here is saved, because the same place always comes out the same. */
const PIECE=160,CORE=320,SEEN=1120;/* one piece, half the width of the ground around the town that is always there, and how far one can see */
/* the colour of the ground: grass, forest, rock, sand and snow */
Land.tint=(()=>{let q=null;return(x,y,z,up)=>{q=q||{k:C(0),a:C(0x5f7f35),b:C(0x86963f),rock:C(0x766d62),sand:C(0xc4ad7c),mud:C(0x5a6a52),snow:C(0xeef3f8),dark:C(0x3c5a2c)};const v=f2(x+Org.x,z+Org.z,.03,3),r=Land.away?99:Math.hypot(x,z);
  q.k.copy(q.a).lerp(q.b,sstep(.35,.65,v)).lerp(q.dark,sstep(12,45,y)*.8).lerp(q.rock,Math.max(sstep(.86,.70,up),sstep(48,78,y+v*20))).lerp(q.snow,sstep(82,112,y+v*34)*sstep(.42,.66,up)).lerp(q.sand,sstep(1.7,.7,y+(v-.5)*.8)).lerp(q.mud,sstep(0,-2.5,y));
  /* the worn place round the fire */if(Land.nazAt)Land.dryLand(q.k,x+Org.x,z+Org.z,v);return r<8?q.k.lerp(q.sand,sstep(3.6,1.6,r+(v-.5)*3)*.45):q.k}})();
/* water lies wherever the ground is lower than the lake. Squares that are all dry land are left out. */
Land.water=function(size,n,x0,z0,h=earth,here=false){const P=[],D=[],I=[],s=size/n;let low=false;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*s,z=z0+j*s,d=-h(x,z);if(d>0)low=true;P.push(i*s,0,j*s);D.push(d)}if(!low)return null;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=j*(n+1)+i;if(Math.max(D[v],D[v+1],D[v+n+1],D[v+n+2])>-1.2)I.push(v,v+n+1,v+1,v+1,v+n+1,v+n+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('dp',new THREE.Float32BufferAttribute(D,1));g.setIndex(I);const m=new THREE.Mesh(g,this.lake);if(here)m.position.set(x0,0,z0);return m};

/* ---- the pieces ---- */
Land.wildStart=function(keep){if(!keep||!this.wildG){if(this.wildG){for(const k of[...this.pieces.keys()])this.dropPiece(k);this.clearStrips();this.scene.remove(this.wildG)}this.wildG=new THREE.Group();this.scene.add(this.wildG);this.pieces=new Map();this.bare=new Set()}this.queue=[];this.wildAt=null;this.soil=this.soil||mat({},'ground');this.leaf=this.leaf||mat({},'leaf');
  /* trees far away need only a few corners */
  Shape.farPine=Shape.farPine||join([[new THREE.ConeGeometry(1.55,3.6,6).translate(0,3,0),0x2c5130],[new THREE.ConeGeometry(1.05,3.4,6).translate(0,5.4,0),0x31592f]]);Shape.farOak=Shape.farOak||join([[new THREE.IcosahedronGeometry(2,1).scale(1,.8,1).translate(0,3.7,0),0x4d782b]]);
  /* the grass under your feet stays while a town is being made */if(!keep||!this.grass||this.grass.parent!==this.wildG)this.turf()};
/* a piece of ground. Its edges hang down a little, so no gap shows beside a piece that is drawn more roughly. */
Land.ground=function(i,j,n){const s=PIECE/n,x0=i*PIECE,z0=j*PIECE,w=n+3,H=new Float32Array(w*w),P=[],N=[],K=[],I=[];for(let b=0;b<w;b++)for(let a=0;a<w;a++)H[b*w+a]=earth(x0+(a-1)*s,z0+(b-1)*s);let low=1e9;
  for(let b=0;b<w;b++)for(let a=0;a<w;a++){const A=clamp(a,1,n+1),B=clamp(b,1,n+1),v=B*w+A,x=x0+(A-1)*s,z=z0+(B-1)*s,y=H[v],nx=(H[v-1]-H[v+1])/(2*s),nz=(H[v-w]-H[v+w])/(2*s),l=1/Math.hypot(nx,1,nz),c=this.tint(x-Org.x,y,z-Org.z,l);low=Math.min(low,y);P.push(x-x0,a===A&&b===B?y:y-3-s*.5,z-z0);N.push(nx*l,l,nz*l);K.push(c.r,c.g,c.b);if(a&&b){const q=b*w+a;I.push(q-w-1,q-1,q-w,q-w,q-1,q)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);const m=new THREE.Mesh(g,this.soil);m.receiveShadow=true;return{m,low}};
/* what grows on it. Always the same trees in the same places. */
Land.grove=function(i,j,near){let a=(i*73856093^j*19349663^(S.seed|0))|0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},L={pine:[],oak:[],rock:[]};
  for(let k=0;k<92;k++){const x=(i+r())*PIECE,z=(j+r())*PIECE,p=r(),q=r(),y=earth(x,z);if(y<1.3||y>74||this.isBare(x-Org.x,z-Org.z))continue;const e=Ways.length?wayNear(x,z):99;if(e>-6&&e<31)continue;
    if(k>84){if(near)L.rock.push({x,y:y-.05,z,r:p*6.3,s:.5+Math.pow(q,3)*4})}else if(k<58?f2(z+400,x,.02,3)>.47:0)L.pine.push({x,y:y-.05,z,r:p*6.3,s:.9+q*1.3,h:.9+p*.4});else if(y<26&&k>40&&f2(x+400,z,.02,3)>.48)L.oak.push({x,y:y-.05,z,r:p*6.3,s:1+q*.9})}
  const o=new THREE.Object3D(),G=[];for(const[k,geo,m]of[['pine',near?this.trees.pine:Shape.farPine,this.leaf],['oak',near?this.trees.oak:Shape.farOak,this.leaf],['rock',this.trees.rock,paint('rock')]]){const l=L[k];if(!l.length)continue;const I=new THREE.InstancedMesh(geo,m,l.length);l.forEach((t,n)=>{o.position.set(t.x-i*PIECE,t.y,t.z-j*PIECE);o.rotation.y=t.r;o.scale.set(t.s,t.s*(t.h||1),t.s);o.updateMatrix();I.setMatrixAt(n,o.matrix)});I.frustumCulled=false;shadow(I,near);G.push(I)}return G};
Land.dropPiece=function(k){const p=this.pieces.get(k);if(!p)return;this.wildG.remove(p.g);p.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose()});this.pieces.delete(k)};
Land.addPiece=function(i,j,lod){const k=i+','+j;this.dropPiece(k);const g=new THREE.Group(),{m,low}=this.ground(i,j,[32,16,8][lod]);g.add(m);if(low<0){const w=this.water(PIECE,[40,20,8][lod],i*PIECE,j*PIECE);if(w)g.add(w)}const trees=lod<2?this.grove(i,j,lod===0):[];if(trees.length)g.add(...trees);g.position.set(i*PIECE-Org.x,0,j*PIECE-Org.z);this.wildG.add(g);
  this.pieces.set(k,{g,trees,lod,y:earth((i+.5)*PIECE,(j+.5)*PIECE)+6,ball:new THREE.Sphere(V3(0,0,0),PIECE*.75+20)})};
/* how far the edge of a piece is from where you look */
const reach=(i,j,L)=>Math.hypot(Math.max(i*PIECE-L.x,0,L.x-(i+1)*PIECE),Math.max(j*PIECE-L.z,0,L.z-(j+1)*PIECE));
Land.wander=function(dt,all){const L=this.look,T={x:L.x+Org.x,z:L.z+Org.z},at=this.wildAt,fast=!this.trip&&Math.hypot(...this.pace)>140;if(all||!at||Math.hypot(at.x-T.x,at.z-T.z)>24||at.fast!==fast){this.wildAt={...T,fast};const Q=[],c=CORE/PIECE,h=placeAt(this.place),hi=h.x/PIECE,hj=h.z/PIECE,core=(i,j)=>!this.away&&i>=hi-c&&i<hi+c&&j>=hj-c&&j<hj+c;for(const k of[...this.pieces.keys()]){const[i,j]=k.split(',').map(Number);if(core(i,j)||reach(i,j,T)>SEEN+140)this.dropPiece(k)}
    for(let i=Math.floor((T.x-SEEN)/PIECE);i*PIECE<T.x+SEEN;i++)for(let j=Math.floor((T.z-SEEN)/PIECE);j*PIECE<T.z+SEEN;j++){if(core(i,j))continue;const d=reach(i,j,T);if(d>SEEN)continue;const p=this.pieces.get(i+','+j),lod=fast?p&&p.lod>=0?p.lod:2:d<(p&&p.lod===0?290:240)?0:d<(p&&p.lod<2?640:590)?1:2;if(!p||p.lod!==lod)Q.push([d+(p?300:0),i,j,lod])}
    this.queue=Q.sort((a,b)=>a[0]-b[0])}
  /* a few at a time, so walking stays smooth */const t=performance.now();while(this.queue.length&&(all||performance.now()-t<(Math.hypot(...this.pace)>140?8:5))){const[,i,j,l]=this.queue.shift();this.addPiece(i,j,l)}
  /* trees outside the picture are left out */this.cone=this.cone||new THREE.Frustum();this.cam.updateMatrixWorld();this.cone.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse));for(const p of this.pieces.values())if(p.trees.length){p.ball.center.set(p.g.position.x+PIECE/2,p.y,p.g.position.z+PIECE/2);const v=p.ball.center.distanceTo(L)<150||this.cone.intersectsSphere(p.ball);for(const m of p.trees)m.visible=v}
  this.moveTurf()};

/* ---- bare places ---- */
/* where a house, a road or a street lies, nothing may grow */
const bareKey=(x,z)=>Math.floor((x+Org.x)/2)*1e6+Math.floor((z+Org.z)/2);
Land.isBare=function(x,z){return this.bare.has(bareKey(x,z))};
Land.setBare=function(x,z,r){for(let a=-r;a<=r+1.9;a+=2)for(let b=-r;b<=r+1.9;b+=2)if(Math.hypot(a,b)<=r+1){const X=x+a,Z=z+b,k=bareKey(X,Z);if(this.bare.has(k))continue;this.bare.add(k);const i=Math.floor((X+Org.x)/PIECE),j=Math.floor((Z+Org.z)/PIECE),p=this.pieces&&this.pieces.get(i+','+j);if(p&&p.trees.length){p.lod=-1;this.wildAt=null}}if(Math.hypot(x-this.look.x,z-this.look.z)<TURF+r)this.turfAt=null};

/* ---- grass under your feet ---- */
/* the same blades are used again and again: those left behind are set down ahead of you */
const TURF=84;
Land.turf=function(){const n=innerWidth<700?6000:21000,I=this.grass=new THREE.InstancedMesh(this.trees.blade,this.trees.bladePaint,n);I.frustumCulled=false;I.receiveShadow=true;I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.blades=[...Array(n)].map(()=>({u:R()*TURF,v:R()*TURF,r:R()*6.28,s:.55+R()*.75,q:R(),x:null}));
  const c=C(0);this.blades.forEach((b,i)=>I.setColorAt(i,c.set(0x7f9f45).lerp(C(0xb0b257),b.q*.6)));if(this.turfWas)this.wildG.remove(this.turfWas);this.turfWas=I;this.wildG.add(I);this.turfAt=null};
Land.moveTurf=function(){const I=this.grass,L=this.look,far=this.dist<70&&(this.away||Math.hypot(L.x,L.z)>18);I.visible=far;if(!far)return;/* the grass is moved along as a whole with scene zero, until that is too far for exact numbers */const O=I.position;if(Math.abs(O.x)+Math.abs(O.z)>8000){O.x=O.z=0;this.turfAt=null}
  const at=this.turfAt;if(at&&Math.hypot(at.x-L.x,at.z-L.z)<1.5)return;const again=!at;this.turfAt={x:L.x,z:L.z};const o=this.turfO||(this.turfO=new THREE.Object3D()),wrap=(u,l)=>u+Math.ceil((l-TURF/2-u)/TURF)*TURF;let some=false;
  this.blades.forEach((b,i)=>{let x=wrap(b.u,L.x-O.x),z=wrap(b.v,L.z-O.z);if(!again&&b.x===x&&b.z===z)return;b.x=x;b.z=z;some=true;x+=O.x;z+=O.z;const r=this.away?99:Math.hypot(x,z),y=!this.away&&Math.max(Math.abs(x),Math.abs(z))<CORE?ground(x,z):drawn(x,z),e=Ways.length?wayNear(x+Org.x,z+Org.z):99,ok=r>60&&y>1.35&&y<60&&!this.isBare(x,z)&&!(Math.abs(e)<2.6||Math.abs(e-11)<3.4);o.position.set(b.x,y-.03,b.z);o.rotation.y=b.r;o.scale.setScalar(ok?b.s*(r<66?(r-60)/6:1):0);o.updateMatrix();I.setMatrixAt(i,o.matrix)});if(some)I.instanceMatrix.needsUpdate=true};

/* the height of the ground as it is drawn: flat pieces between points five metres apart */
const drawn=(x,z,s=5)=>{const i=Math.floor(x/s),j=Math.floor(z/s),u=x/s-i,v=z/s-j,g=(a,b)=>ground((i+a)*s,(j+b)*s),b=g(1,0),c=g(0,1);return u+v<1?(a=>a+(b-a)*u+(c-a)*v)(g(0,0)):(d=>d+(c-d)*(1-u)+(b-d)*(1-v))(g(1,1))};
Land.onGround=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<CORE?ground(x,z):Math.max(drawn(x,z),drawn(x,z,10)-.25)+.06;

/* ---- walking ---- */
/* W, A, S and D, or the arrow keys. Shift goes faster. From higher up the same keys cover more ground. */
const STEPKEYS={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
Land.keys=new Set();Land.pace=[0,0];
/* On a touch screen the round pad does the same: `stick` is how far the thumb is from its middle, from 0 to 1 each way. Near the edge you go faster, as with Shift. */
Land.stick=[0,0];
const gait=m=>m<=0?0:m<.75?.25+m:1+sstep(.75,.98,m)*1.6;
Land.stride=function(dt){let r=0,f=0;for(const k of this.keys)if(STEPKEYS[k]){r+=STEPKEYS[k][0];f+=STEPKEYS[k][1]}const T=this.stick,m=Math.min(1,Math.hypot(...T));if(!r&&!f&&m){r=T[0]/m;f=T[1]/m}r=clamp(r,-1,1);f=clamp(f,-1,1);const l=(Math.hypot(r,f)||1)/(m?gait(m):1),v=Math.min(1500,Math.max(5,Math.min(this.dist,130)*.8)*(this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')?2.6:1)*this.haste())/l,s=Math.sin(this.yaw),c=Math.cos(this.yaw),P=this.pace,k=Math.min(1,dt*8);
  P[0]+=((-s*f+c*r)*v-P[0])*k;P[1]+=((-c*f-s*r)*v-P[1])*k;if(!r&&!f&&Math.hypot(...P)<.05){P[0]=P[1]=0;return}
  if((r||f)&&this.follow!=null){this.follow=null;dirty=true}this.shift(P[0]*dt,P[1]*dt,dt)};
/* time skip: away from the towns, walking keeps up with the clock. It slows down again before the next town. */
Land.haste=function(){if(speed<=1)return 1;const x=this.look.x+Org.x,z=this.look.z+Org.z,d=Math.min(...Places.map(p=>Math.hypot(p.x-x,p.z-z)));return 1+(Math.min(speed,1440)-1)*Math.pow(sstep(260,3200,d),2)};
/* move the place you look at. Close to the ground you go round houses, not through them. */
Land.shift=function(dx,dz,dt){const L=this.look;let x=L.x+dx,z=L.z+dz;if(this.dist<18)for(let n=0;n<2;n++)for(const[a,b,r]of this.solid||[]){if(r<.8)continue;const q=Math.hypot(x-a,z-b),w=r+.7;if(q<w){if(q<.01)x+=w;else{x=a+(x-a)/q*w;z=b+(z-b)/q*w}}}
  L.x=x;L.z=z;const near=this.syncAt;if(!near||Math.hypot(near[0]-x,near[1]-z)>20){this.syncAt=[x,z];this.sync()}L.y=lerp(L.y,Math.max(ground(x,z),-.1)+1.15,Math.min(1,dt*7));this.free=L.clone();this.free.y=Math.max(ground(x,z),-.1)+1.15};
const farFromHome=()=>Math.hypot(Land.look.x+Org.x,Land.look.z+Org.z);
