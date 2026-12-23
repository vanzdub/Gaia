/* How the valley looks in the eras after the birth: stone houses, shops, smithy, school, mill, wall, castle and carts.
   js/land.js calls plotLater(), drawLater() and liveLater(). Every building faces +x, like those in land.js. */
const STONE=0xc4bcab,SLATE=0x4d545c,TIMBER=0x4a3526,PLASTER=0xe2d7bd;
/* the colour of each kind of shop, on its awning and its sign */
const AWNING={bakery:0xd8a441,clothes:0xa83f4d,potter:0xb5673a,tools:0x4b6478,inn:0x4f7a4a,books:0x6b4b85};
const flat=(w,h,x,y,z,c)=>[new THREE.PlaneGeometry(w,h).rotateY(1.571).translate(x,y,z),c],tower=(r,h,x,z,c=STONE)=>[[new THREE.CylinderGeometry(r,r*1.08,h,14,5).translate(x,h/2-.8,z),c,rough(.72,3)],[new THREE.CylinderGeometry(r*1.18,r*1.1,.5,14).translate(x,h-.7,z),c,rough(.78,3)],...[0,1,2,3,4,5,6].map(i=>[box(.42,.5,.42,x+Math.cos(i*.898)*r*1.02,h-.25,z+Math.sin(i*.898)*r*1.02),c])];
const merlons=(l,y,x,along='z')=>[...Array(Math.max(2,Math.round(l/1.1))).keys()].map(i=>{const p=-l/2+.4+i*(l-.8)/Math.max(1,Math.round(l/1.1)-1);return[along==='z'?box(.4,.45,.55,x,y,p):box(.55,.45,.4,p,y,x),STONE]});
Object.assign(SHAPE,{
  stone:()=>join([[new THREE.BoxGeometry(3.3,4.6,4.2,6,8,6).translate(0,1.7,0),0xc9c0ae,rough(.7,3)],[gable(4,2,4.7,3.95),SLATE,rough(.75,2)],[box(.1,1.75,.9,1.64,.85),0x6b3d2a],[box(.16,.18,1.2,1.68,1.82),0xaaa393],...[[1.1,1.35],[1.1,-1.35],[2.95,1.2],[2.95,0],[2.95,-1.2]].flatMap(([y,z])=>[[box(.08,.78,.62,1.65,y,z),0x2a2f36],[box(.14,.1,.8,1.7,y-.44,z),0xaaa393]]),[box(.6,2.2,.6,-.9,5,1.3),0xaaa393,rough(.7,3)]]),
  forge:()=>join([[box(4.6,1.2,5.6,0,-.5),0x9a9283],[box(.4,2.7,5.2,-1.9,1.4),STONE,rough(.65,3)],[box(3.8,2.7,.4,0,1.4,-2.4),STONE,rough(.65,3)],[pole(.13,2.7,1.8,1.4,2.3),TIMBER],[pole(.13,2.7,1.8,1.4,0),TIMBER],[gable(5.2,1.6,6.2,2.7),SLATE,rough(.7,2)],[box(1.4,1.1,1.6,-1,.6,-1.3),0x6e675e,rough(.6,3)],[box(.9,5.4,.9,-1.3,3,-1.4),0x9a9283,rough(.65,3)],[box(.5,.55,.35,.5,.35,.9),TIMBER],[box(.75,.2,.28,.5,.72,.9),0x3a3f45],[new THREE.ConeGeometry(.12,.4,7).rotateZ(1.571).translate(.02,.72,.9),0x3a3f45],[new THREE.CylinderGeometry(.35,.3,.7,10).translate(1,.45,-.4),0x6b5140]]),
  school:()=>join([[box(5.2,1.2,9,0,-.5),0x9c9383],[new THREE.BoxGeometry(4.6,3,8.4,5,5,8).translate(0,1.6,0),PLASTER,rough(.75,2)],[gable(5.6,2.3,9.2,3.05),0x9a4d36,rough(.7,2)],...[-4.1,-1.4,1.4,4.1].map(z=>[box(.12,3,.18,2.3,1.6,z),TIMBER]),[box(.12,.18,8.4,2.31,3,0),TIMBER],[box(.12,2,1.2,2.32,1.1),TIMBER],...[-2.8,2.8].flatMap(z=>[[box(.1,1.2,1.5,2.31,1.75,z),0x2a2f36],[box(.12,1.2,.08,2.33,1.75,z),PLASTER]]),...[-.45,.45].map(z=>[box(.12,1.5,.12,1.2,5.6,z),TIMBER]),[gable(1,.6,1.4,6.3,1.2),0x9a4d36],[new THREE.CylinderGeometry(.12,.3,.45,10).translate(1.2,5.9,0),0xc9a24a]]),
  mill:()=>join([[new THREE.BoxGeometry(4,5.4,4.6,6,8,6).translate(0,1.5,0),STONE,rough(.68,3)],[gable(4.8,2,5.2,4.15),0x7a5038,rough(.7,2)],[box(.1,1.9,1.1,2.02,.95),TIMBER],[box(.1,.7,.6,2.02,2.9,.9),0x2a2f36],[box(.1,.7,.6,2.02,2.9,-.9),0x2a2f36],[new THREE.CylinderGeometry(.14,.14,1.6,8).rotateX(1.571).translate(-.4,.9,-3),TIMBER],...[0,1,2].map(i=>[new THREE.SphereGeometry(.32,8,6).scale(1,1.2,.85).translate(2.6,.3,1.4+i*.55),0xc8b38a])]),
  wheel:()=>join([[new THREE.TorusGeometry(1.9,.1,6,24),0x5e4636],[new THREE.TorusGeometry(1.9,.1,6,24).translate(0,0,.8),0x5e4636],...[...Array(12).keys()].flatMap(i=>[[box(.1,.55,.85,0,1.85,.4).rotateZ(i*.5236),0x7a5b3c],...(i%2?[]:[[box(.1,1.9,.1,0,.95,.4).rotateZ(i*.5236),0x5e4636]])])]),
  castle:()=>join([[box(15,3,15,0,-1.4),0x9d9585,rough(.7,2)],...[[-6.3,-6.3],[6.3,-6.3],[-6.3,6.3],[6.3,6.3]].flatMap(([x,z])=>[...tower(1.7,8.4,x,z),[new THREE.ConeGeometry(2.1,2.6,14).translate(x,9,z),SLATE,rough(.8,2)]]),
    ...[-6.3,6.3].flatMap(z=>[[box(12,5.4,.9,0,2.2,z),STONE,rough(.68,3)],...merlons(11,5.1,z,'x')]),[box(.9,5.4,12,-6.3,2.2),STONE,rough(.68,3)],...merlons(11,5.1,-6.3),
    ...[-3.9,3.9].map(z=>[box(.9,5.4,4.6,6.3,2.2,z),STONE,rough(.68,3)]),[box(1.4,2.3,3.4,6.3,4.6),STONE,rough(.68,3)],...merlons(11,5.1,6.3),[box(.25,3,2.7,6.2,1.7),0x2f2018],...[-.9,-.3,.3,.9].map(z=>[box(.08,3,.08,6.38,1.7,z),0x3a3f45]),
    [new THREE.BoxGeometry(5.6,11,5.6,5,10,5).translate(-1.6,4.8,0),0xcfc7b6,rough(.7,3)],...[-2.6,2.6].flatMap(q=>[...merlons(5.2,10.5,-1.6+q),...merlons(5.2,10.5,q,'x').map(([g,c])=>[g.translate(-1.6,0,0),c])]),...[[4.4,-1.2],[4.4,1.2],[7.6,-1.2],[7.6,1.2]].map(([y,z])=>[box(.08,1,.5,1.22,y,z),0x23272d]),
    [pole(.05,3.4,-1.6,12,0),TIMBER],[box(.04,.9,1.7,-1.6,13.1,.9),0xb03a3a],[box(.05,.24,1.7,-1.6,13.1,.9),0xe8c25a]]),
  gate:()=>join([...tower(1.15,5.6,0,-2.7),...tower(1.15,5.6,0,2.7),[box(1.2,1.5,4.2,0,3.7),STONE,rough(.68,3)],...merlons(4,4.7,.35)]),
  cart:()=>join([[box(1.9,.12,1,0,.72),0x8a6d4c],...[-.5,.5].map(z=>[box(1.9,.4,.07,0,.95,z),0x7a5b3c]),[box(.07,.4,1,-.95,.95),0x7a5b3c],...[-.62,.62].flatMap(z=>[[new THREE.TorusGeometry(.5,.05,6,16).translate(-.1,.5,z),0x3f3027],...[0,1,2].map(i=>[box(.05,.95,.04,0,0,0).rotateZ(i*1.047).translate(-.1,.5,z),0x5e4636])]),...[-.3,.3].map(z=>[box(1.7,.07,.07,1.7,.7,z),0x6b5140]),[new THREE.SphereGeometry(.34,9,7).scale(1.1,1,.9).translate(-.45,1.1,.1),0xc8b38a],[new THREE.SphereGeometry(.3,9,7).scale(1,1.1,.9).translate(.25,1.08,-.15),0xb39a6c],[new THREE.CylinderGeometry(.2,.17,.45,9).translate(.4,1,.28),0x6b5140]]),
  ox:()=>join([[new THREE.SphereGeometry(.42,12,8).scale(1.75,1,.85).translate(0,1,0),0x7d5a40,(x,y)=>.8+.3*sstep(.7,1.3,y)],[new THREE.SphereGeometry(.24,10,7).scale(1.35,1,.85).translate(.88,1.15,0),0x6f4e37],[new THREE.SphereGeometry(.13,8,6).translate(1.16,1.05,0),0xb79c84],...[.14,-.14].map(z=>[new THREE.ConeGeometry(.045,.36,6).rotateX(z*7).translate(.86,1.48,z*1.7),0xe6dcc4]),...[[.45,.2],[.45,-.2],[-.45,.2],[-.45,-.2]].map(([x,z])=>[pole(.075,.85,x,.42,z),0x5f4430]),[pole(.02,.7,-.76,.85,0),0x4a3526]]),
  crown:()=>join([[new THREE.CylinderGeometry(.108,.1,.05,14,1,true),0xf0c24a],...[0,1,2,3,4,5].map(i=>[new THREE.ConeGeometry(.02,.07,5).translate(Math.cos(i*1.047)*.106,.055,Math.sin(i*1.047)*.106),0xf0c24a])]),
  helmet:()=>join([[new THREE.SphereGeometry(.126,12,8,0,6.284,0,1.45).scale(.95,1.15,1.03),0x8b9299],[box(.025,.09,.02,0,.01,.122),0x8b9299]]),
  sword:()=>join([[box(.03,.62,.012,0,.36),0xaab2b8],[box(.16,.03,.035,0,.05),0x8a6a2a],[new THREE.CylinderGeometry(.013,.013,.12,6).translate(0,-.02,0),0x3a281c]])});
for(const k in AWNING)SHAPE['shop-'+k]=()=>{const c=AWNING[k];return join([[box(3.8,1.3,4.6,0,-.55),0x9c9383],[new THREE.BoxGeometry(3.2,2.5,4.1,5,5,6).translate(-.1,1.3,0),0xc9c0ae,rough(.7,3)],[new THREE.BoxGeometry(3.6,2,4.5,4,4,6).translate(0,3.5,0),PLASTER,rough(.76,2)],...[-2.2,-.75,.75,2.2].map(z=>[box(.1,2,.14,1.8,3.5,z),TIMBER]),...[2.55,4.45].map(y=>[box(.1,.14,4.5,1.8,y,0),TIMBER]),[gable(4.4,1.9,5,4.45),0x8a4a34,rough(.7,2)],
  [box(.1,1.85,.9,1.52,.98,-1.35),TIMBER],[box(.1,1.2,2,1.52,1.45,.65),0x2a2320],[box(.7,.12,2.1,1.85,.86,.65),0x7a5b3c],...[-1,0,1].map(i=>[k==='inn'||k==='potter'?new THREE.CylinderGeometry(.13,.1,.26,8).translate(1.9,1.05,.65+i*.6):k==='books'||k==='tools'?box(.3,.09,.42,1.9,.97,.65+i*.6):new THREE.SphereGeometry(.17,8,6).scale(1,.7,1.25).translate(1.9,1.02,.65+i*.6),k==='bakery'?0xc98a45:k==='tools'?0x5a6268:c]),
  [box(1.3,.06,2.5,0,0,0).rotateZ(-.38).translate(2.15,2.22,.65),c],[box(1.31,.07,.5,0,0,0).rotateZ(-.38).translate(2.15,2.23,.65),0xf0e8d4],[box(.9,.06,.06,2.2,3.35,-1.7),0x3a3f45],[box(.55,.55,.07,2.3,2.98,-1.7),c],...[-1.25,1.25].map(z=>[box(.08,.85,.75,1.82,3.5,z),0x2a2f36]),[box(.55,1.9,.55,-1,5.8,1.3),0xaaa393,rough(.7,3)]])};
/* where the later buildings stand. They are placed after everything older, so nothing older moves. */
function plotLater(P,put,used){
  P.forge=put(-14,-20,4.6);P.school=put(30,22,5.2);
  /* the mill stands at the water's edge, away from the docks */
  let best=null,top=1e9;for(let x=16;x<62;x+=2){let z=-14;while(z>-110&&ground(x,z)>.25)z-=.5;if(z<-108||used.some(u=>Math.hypot(u[0]-x,u[1]-z-3)<u[2]+3.4)||Math.abs(x-z*.45)<9&&z<-16)continue;const v=Math.hypot(x,z)+Math.abs(ground(x+3,z+3)-ground(x-3,z+3))*8;if(v<top){top=v;best={x,z:z+2.2,r:3}}}
  P.mill={...best||put(34,-24,3),turn:0};used.push([P.mill.x,P.mill.z,3.4]);
  /* the castle looks for high ground at the edge of the town */
  let c=null;top=-1e9;for(let i=0;i<900;i++){const a=i*2.4,d=44+i%31,x=Math.cos(a)*d,z=Math.sin(a)*d,r=8.6;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+r)||z<-10&&Math.abs(x-z*.45)<14)continue;const h=[0,1,2,3,4,5,6,7].map(k=>ground(x+Math.cos(k*.785)*r,z+Math.sin(k*.785)*r)),lo=Math.min(...h),v=ground(x,z)*1.1-(Math.max(...h)-lo)*1.6-d*.05;if(lo>1.6&&v>top){top=v;c={x,z,r}}}
  P.castle=c||put(50,40,8.6);used.push([P.castle.x,P.castle.z,8.6]);
  /* the wall goes round all of it, and stops at the water */
  const N=84,far=[...Array(N).keys()].map(i=>{const a=i/N*6.2832;return Math.max(52,...used.map(([x,z,r])=>{const d=Math.hypot(x,z);if(d<1)return 0;let q=Math.atan2(z,x)-a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));return q<Math.asin(Math.min(1,(r+2)/d))+.09?d+r+3:0}))});
  const wide=far.map((_,i)=>Math.max(...[-2,-1,0,1,2].map(k=>far[(i+k+N)%N]))),even=wide.map((_,i)=>[-3,-2,-1,0,1,2,3].reduce((s,k)=>s+wide[(i+k+N)%N],0)/7);
  P.wall=even.map((r,i)=>{const a=i/N*6.2832;return{x:Math.cos(a)*r,z:Math.sin(a)*r,a,r}})}
/* the way the wall runs: is a point inside it, and where is the nearest gate */
Land.inside=function(x,z,more=0){const W=this.plots.wall,i=Math.round(((Math.atan2(z,x)/6.2832)%1+1)%1*W.length)%W.length;return Math.hypot(x,z)<W[i].r+more};
/* the camera is never left inside a house or behind one: close by it comes nearer, further off it looks over the roofs */
Land.clearView=function(o,dt){const L=this.look,far=sstep(11,16,this.dist),dx=o.x-L.x,dz=o.z-L.z,H=Math.hypot(dx,dz)||1,top=S.shops.length||S.built.stone?7:4;let near=1,up=0;
  for(const[x,z,r,tall]of this.solid||[]){if(r<1||r>6&&!tall)continue;const s=((x-L.x)*dx+(z-L.z)*dz)/H,off=Math.abs((x-L.x)*dz-(z-L.z)*dx)/H;if(s<r+2.4||s>H+r+.8||off>r+1.2)continue;
    const k=1-sstep(r*.8,r+1.2,off),h=ground(x,z)+(tall||top);if(L.y+(o.y-L.y)*s/H>h)continue;near=Math.min(near,lerp(1,(s-r-.7)/H,k>.3?1:0));if(r>1.5)up=Math.max(up,(h+.8-L.y)/(s-r*.4)*k)}
  const a=Math.min(1,dt*7);this.pull=this.pull==null?near:this.pull+(near-this.pull)*a;this.lift=this.lift==null?up:this.lift+(up-this.lift)*a;
  o.lerpVectors(L,o,lerp(Math.min(1,this.pull),1,far));const y=L.y+H*this.lift;if(y>o.y)o.y=lerp(o.y,y,far)};
/* the herds live outside the wall */
Land.herdsOut=function(){if(!S.built.wall||!this.deer)return;const wide=this.edge||3,out=o=>{if(!this.inside(o.x,o.z,wide))return;const a0=Math.atan2(o.z,o.x);for(let i=0;i<24;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*.26,r=104+wide-3+i%3*6,x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y>1.6&&y<26&&!this.inside(x,z,wide+5)){o.x=x+(o.g?(R()-.5)*14:0);o.z=z+(o.g?(R()-.5)*14:0);o.tx=null;return}}};this.herds.forEach(out);this.deer.forEach(out)};
/* the wall, a piece at a time. `part` is how much of it is built. */
function drawWall(L,c,part){const W=L.plots.wall,N=W.length,list=[],towers=[],gates=[];L.gates=[];
  const paths=(L.roads||[]).map(q=>q.find(([x,z])=>!L.inside(x,z))).filter(Boolean);
  const near=(a,b)=>paths.some(([x,z])=>Math.hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z)<3.6);
  /* with no road there must still be a way out */
  for(let i=0;i<Math.ceil(N*part);i++){const a=W[i],b=W[(i+1)%N],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(Math.min(ground(a.x,a.z),ground(b.x,b.z))<.9)continue;
    /* the way to the boats stays open */if(Math.hypot(mx-L.plots.docks.x,mz-L.plots.docks.z)<10){if(!L.gates.some(g=>g[2]))L.gates.push([L.plots.docks.x,L.plots.docks.z,1]);continue}
    if(near(a,b)&&!L.gates.some(g=>Math.hypot(g[0]-mx,g[1]-mz)<9)||!paths.length&&i%21===8){gates.push({x:mx,z:mz,turn:-Math.atan2(mz,mx)});L.gates.push([mx,mz]);L.clearFor({x:mx,z:mz},3.4);continue}
    if(L.gates.some(g=>Math.hypot(g[0]-mx,g[1]-mz)<3.4))continue;
    const len=Math.hypot(b.x-a.x,b.z-a.z);list.push([a,b,len]);if(i%6===0)towers.push({x:a.x,z:a.z,turn:0});L.clearFor({x:mx,z:mz},3)}
  const g=[];for(const[a,b,len]of list){const ya=ground(a.x,a.z),yb=ground(b.x,b.z),n=Math.max(2,Math.round(len/2.2)),dir=Math.atan2(b.x-a.x,b.z-a.z);
    for(let k=0;k<n;k++){const t=(k+.5)/n,x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t),y=Math.max(Math.min(ground(x,z),lerp(ya,yb,t)+1),.6);g.push([box(.95,4.6,len/n+.4,0,1.3).rotateY(dir).translate(x,y,z),STONE,rough(.66,.9)],[box(.35,.5,len/n*.5,.3,3.85).rotateY(dir).translate(x,y,z),STONE])}}
  if(g.length){const m=new THREE.Mesh(join(g),paint('rock'));m.userData.own=1;c.add(shadow(m))}
  return{towers,gates}}
Land.drawLater=function(c,k){const b=S.built,s=S.site,P=this.plots;this.wheel=null;this.carts=[];
  for(const n of['forge','school','mill','castle'])if(b[n])k.one(n,P[n]);
  const lit=(name,make)=>Shape[name]||(Shape[name]=join(make())),W=0xffffff;
  if(b.forge)k.many(lit('forgeGlow',()=>[flat(1.3,.7,-.28,.85,-1.3,W)]),[P.forge],this.glow);
  if(b.school)k.many(lit('schoolGlow',()=>[-2.8,2.8].map(z=>flat(1.3,1,2.38,1.75,z,W))),[P.school],this.glow);
  if(b.castle)k.many(lit('castleGlow',()=>[[4.4,-1.2],[4.4,1.2],[7.6,-1.2],[7.6,1.2]].map(([y,z])=>flat(.4,.9,1.28,y,z,W))),[P.castle],this.glow);
  if(b.forge)for(let j=0;j<5;j++){const a=P.forge,m=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:0x8d8f92,transparent:true,depthWrite:false,opacity:0}));m.userData={x:a.x,z:a.z,y:ground(a.x,a.z)+5.8,o:j/5};c.add(m);this.smoke.push(m)}
  if(b.mill){const m=shadow(new THREE.Mesh(shape('wheel'),paint('plain'))),a=P.mill;/* the wheel hangs on the side of the water */m.position.set(a.x-.4,Math.max(ground(a.x,a.z),0)+.9,a.z-3.4);c.add(m);this.wheel=m}
  const part=b.wall?1:s&&s.k==='wall'?s.done/s.need:0;this.gates=[];if(part>.02){const w=drawWall(this,c,part);Shape.tower=Shape.tower||join(tower(1.3,6,0,0));k.many(Shape.tower,w.towers);k.many('gate',w.gates)}
  if(has('wheel')&&!has('line')&&this.roads.length)for(let i=0;i<Math.min(has('car')?2:4,1+this.roads.length);i++){const g=new THREE.Group(),A=shadow(new THREE.Mesh(shape('cart'),paint('plain'))),B=shadow(new THREE.Mesh(shape('ox'),paint('plain')));B.position.x=2.5;g.add(A,B);g.userData={road:i%this.roads.length,at:.12+.2*i,way:i%2?1:-1};c.add(g);this.carts.push(g)}
  this.drawChurch(c,k);this.drawCity(c,k)};
/* what moves: carts on the roads and the mill wheel */
Land.liveLater=function(t,dt){this.herdsOut();this.liveCity(t,dt);this.liveFeast();if(this.wheel)this.wheel.rotation.z+=dt*.7;
  for(const g of this.carts||[]){const u=g.userData,q=this.roads[u.road];if(!q)continue;const L=q.length-1;u.at+=u.way*dt*1.15/(L*1.1);if(u.at>.98){u.at=.98;u.way=-1}if(u.at<.05){u.at=.05;u.way=1}
    const f=u.at*L,i=Math.min(L-1,Math.floor(f)),k=f-i,x=lerp(q[i][0],q[i+1][0],k),z=lerp(q[i][1],q[i+1][1],k),dx=(q[i+1][0]-q[i][0])*u.way,dz=(q[i+1][1]-q[i][1])*u.way,l=Math.hypot(dx,dz)||1,y=ground(x,z)+.08,y2=ground(x+dx/l*2.4,z+dz/l*2.4)+.08;
    const want=-Math.atan2(dz,dx);let a=want-g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));g.rotation.order='YZX';g.rotation.y+=u.set?a*Math.min(1,dt*3):a;u.set=1;g.rotation.z=Math.atan2(y2-y,2.4);g.position.set(x,y,z)}};
