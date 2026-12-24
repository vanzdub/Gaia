/* The church in the valley and the feasts, as they look up close: the round church, white clothes and coloured umbrellas at the water for Timkat,
   palm branches for Hosanna, black cloth for Siklet, candles for Fasika, whips and bread for Buhe. When each day falls is worked out in js/christ.js. */
const GOLD=0xe6b94e,UMB=[0xb8333f,0x2f6f4f,0xe0a92e,0x4b4a8f];
Object.assign(SHAPE,{
  church:()=>{const ring=(r,n,f)=>[...Array(n).keys()].map(i=>f(Math.cos((i+.5)/n*6.2832)*r,Math.sin((i+.5)/n*6.2832)*r,(i+.5)/n*6.2832)),turned=(g,a,r,y)=>g.translate(r,y,0).rotateY(-a);
    return join([[new THREE.CylinderGeometry(4.6,4.9,1.5,28).translate(0,-.45,0),0x9a9283,rough(.65,3)],[new THREE.CylinderGeometry(4.15,4.25,.3,28).translate(0,.42,0),0xb5ac9a,rough(.75,3)],
      ...[0,1,2].map(i=>[box(.5,.2,2,4.55+i*.42,.32-i*.2),0xa79e8d]),
      /* the wall, painted in bands, with a door on each side */
      [new THREE.CylinderGeometry(2.9,2.9,2.6,28,6).translate(0,1.85,0),0xeee3cb,rough(.86,2)],[new THREE.CylinderGeometry(2.93,2.93,.26,28,1,true).translate(0,2.86,0),0xa8433a],[new THREE.CylinderGeometry(2.94,2.94,.1,28,1,true).translate(0,2.66,0),GOLD],[new THREE.CylinderGeometry(2.93,2.93,.3,28,1,true).translate(0,.78,0),0x4d6b4a],
      ...[0,1,2,3].flatMap(i=>[[turned(box(.16,1.9,1.15,0,0),i*1.5708,2.88,1.5),0x5a3322],[turned(box(.1,1.6,.05,0,0),i*1.5708,2.95,1.5),GOLD],[turned(box(.2,.16,1.45,0,0),i*1.5708,2.9,2.5),0x7a4a2e]]),
      ...[0,1,2,3].flatMap(i=>[[turned(box(.1,.62,.42,0,0),i*1.5708+.785,2.89,1.8),0x2a2f36],[turned(box(.13,.1,.62,0,0),i*1.5708+.785,2.9,1.44),0x4b6b86]]),
      ...ring(3.85,16,(x,z)=>[pole(.085,2.6,x,1.8,z),0x6e4a30]),[new THREE.TorusGeometry(3.85,.09,6,32).rotateX(1.571).translate(0,3.06,0),0x6e4a30],
      /* thatch in two tiers */
      [new THREE.CylinderGeometry(2.1,4.95,1.75,30,4,true).translate(0,3.68,0),0x9b7c47,rough(.62)],[new THREE.CylinderGeometry(4.95,4.75,.16,30).translate(0,2.79,0),0x6f5630,rough(.7)],[new THREE.CylinderGeometry(2.25,2.35,.16,26).translate(0,4.5,0),0x6f5630,rough(.7)],[new THREE.ConeGeometry(2.35,2,26,4).translate(0,5.55,0),0xa3844d,rough(.62)],
      /* the cross on its roof */
      [new THREE.SphereGeometry(.2,12,9).translate(0,6.6,0),GOLD],[box(.1,1.7,.11,0,7.35),GOLD],[box(.1,.12,1.1,0,7.55),GOLD],[new THREE.TorusGeometry(.33,.045,6,20).rotateY(1.571).translate(0,7.55,0),GOLD],...[[0,8.2],[.55,7.55],[-.55,7.55]].map(([z,y])=>[new THREE.SphereGeometry(.1,8,6).translate(0,y,z),GOLD]),
      /* the bell hangs beside it */
      ...[-.6,.6].map(z=>[pole(.07,2.6,3.6,1.1,4.1+z),0x5e4636]),[box(.12,.12,1.6,3.6,2.4,4.1),0x5e4636],[lathe([[0,.42],[.13,.4],[.18,.2],[.27,0],[.24,0]],14).translate(3.6,1.82,4.1),0xb98d3e]])},
  mourning:()=>join([...[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>{const a=i/16*6.2832,g=new THREE.PlaneGeometry(1.5,.62,6,3),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)/.75;if(p.getY(k)<.25)p.setY(k,p.getY(k)+u*u*.3);p.setZ(k,.05*Math.sin(u*7))}g.computeVertexNormals();return[g.scale(1.27,1.25,1).rotateY(1.571).translate(4.7,2.34,0).rotateY(-a),0x17151a]}),
    ...[0,1,2,3].map(i=>[box(.05,1.95,1.2,0,0).translate(3,1.5,0).rotateY(-i*1.5708),0x141217])]),
  palm:()=>join([[pole(.012,.75,0,.3,0),0x7d8b3c],...[...Array(16).keys()].map(i=>{const s=i%2?1:-1,y=.12+i*.045;return[new THREE.ConeGeometry(.03,.4-i*.013,4).scale(1,1,.25).rotateZ(-s*(1.05-i*.04)).translate(s*(.17-i*.006),y+.08,0),i%3?0x5f8a3a:0x7aa348]})]),
  brow:()=>join([[new THREE.TorusGeometry(.112,.012,5,20).rotateX(1.45).scale(.95,1,1.04),0x8fae54],[box(.016,.12,.012,0,.05,.122),0xb9c878],[box(.075,.016,.012,0,.068,.122),0xb9c878]]),
  candle:()=>join([[pole(.013,.3,0,.12,0),0xf2e6c4]]),
  whip:()=>join([[pole(.017,.5,0,.2,0),0x5e4636],[new THREE.TorusGeometry(.42,.009,4,20,2.2).rotateY(1.571).translate(0,.42,.42),0xb79a6b]]),
  bread:()=>join([[new THREE.SphereGeometry(.15,12,8).scale(1,.42,1),0xc08a45,rough(.75,6)]])});
for(let i=0;i<UMB.length;i++)SHAPE['umbrella'+i]=()=>{const c=UMB[i],l=[[pole(.018,1.7,0,.7,0),0x6e4a30],[new THREE.SphereGeometry(.62,16,6,0,6.284,0,1.25).scale(1,.62,1).translate(0,1.2,0),c],[new THREE.SphereGeometry(.61,16,6,0,6.284,0,1.25).scale(-1,.62,1).translate(0,1.2,0),0x8a7a5a],[new THREE.SphereGeometry(.05,8,6).translate(0,1.62,0),GOLD]];for(let k=0;k<16;k++)l.push([box(.02,.13,.17,0,0).translate(.585,1.33,0).rotateY(k*.3927),k%2?GOLD:c]);return join(l)};

/* where the church stands: near the shrine, on open ground, clear of every house and of the ways out of the valley. Nothing older moves for it. */
Land.churchAt=function(){const P=this.plots;if(P.church)return P.church;
  const f=this.wayOut.f||(this.wayOut.f=this.plotRoads()),ways=[...Array(16).keys()].flatMap(i=>f(i*.3927)).filter(p=>Math.hypot(...p)<75),W=P.wall,rim=(x,z)=>W[Math.round(((Math.atan2(z,x)/6.2832)%1+1)%1*W.length)%W.length].r;
  const used=[[0,0,8],...P.home.map(a=>[a.x,a.z,2.8]),...P.field.map(a=>[a.x,a.z,a.r]),...['well','market','granary','workshop','hall','pen','shrine','forge','school','mill','castle'].map(k=>[P[k].x,P[k].z,P[k].r]),[P.docks.x,P.docks.z,6]];
  const q=S.star.born&&!S.guest&&typeof Birth!=='undefined'?Birth.place():null;if(q)used.push([q.x,q.z,11]);for(const k in S.spots)used.push([...S.spots[k],3.6]);used.push(...this.riverRound(4));
  let best=null,top=1e9;for(let i=0;i<2600;i++){const a=i*2.4,d=Math.sqrt(i)*1.5,x=P.shrine.x*.8+Math.cos(a)*d,z=P.shrine.z*.8+Math.sin(a)*d,r=5.6;/* further out it can only be worse */if(d>=top)break;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+r))continue;const h=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>ground(x+a,z+b)),lo=Math.min(...h);if(lo<1.5)continue;
    const v=d+(Math.max(...h)-lo)*9+(ways.some(p=>Math.hypot(p[0]-x,p[1]-z)<r+1.6)?45:0)+(Math.hypot(x,z)>rim(x,z)-r-2?30:0);if(v<top){top=v;best={x,z,r:4.9}}}
  return P.church=best||{x:P.shrine.x,z:P.shrine.z-12,r:4.9}};
Land.drawChurch=function(c,k){this.feastKey=null;this.feastG=null;if(!S.built.church)return;const a=this.churchAt();k.one('church',a);this.solid[this.solid.length-1][2]=3.6;
  Shape.churchGlow=Shape.churchGlow||join([0,1,2,3].map(i=>[new THREE.PlaneGeometry(.36,.56).rotateY(1.571).translate(2.96,1.8,0).rotateY(-i*1.5708-.785),0xffffff]));k.many(Shape.churchGlow,[a],this.glow)};

/* the feast to show now. When time runs too fast to see a day there is nothing to show. */
const feastNow=()=>speed<=1440?feast():'';
const keeps=p=>p.rise>0;
/* white for Genna and for the feasts of the church */
const whiteDay=p=>genna()&&p.word>0||keeps(p)&&['timkat','hosanna','fasika'].includes(feastNow());
const feastMark=()=>({timkat:.01,hosanna:.02,siklet:.03,fasika:.04,buhe:.05})[feastNow()]||0;
const young=p=>p.age>7*365&&p.age<22*365;
/* what they carry on the day */
Land.feastKit=function(p,u,hold,head){const f=feastNow();if(!f||!keeps(p))return;const hand=u.arm[1].low;
  if(f==='timkat'&&p.id%4===1&&adult(p))hold('umbrella'+(p.id>>2)%4,hand,0,-.3,.03,1.7);
  if(f==='hosanna'){hold('palm',hand,0,-.3,.03,2.45);u.kit.palm.visible=true;const b=shadow(new THREE.Mesh(shape('brow'),paint('plain')));b.position.y=.15;head.add(b)}
  if(f==='fasika'){hold('candle',hand,0,-.3,.04,1.6);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:0xffc060,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.position.set(0,.32,0);s.scale.setScalar(.42);u.kit.candle.add(s)}
  if(f==='buhe'&&young(p)){hold('whip',hand,0,-.3,.03,1.9);hold('bread',u.arm[0].low,0,-.36,.06)}};
/* up all night: Fasika is kept from midnight until cockcrow */
Land.vigil=p=>feastNow()==='fasika'&&hourNow()<6&&keeps(p)&&p.age>6*365;
/* the edge of the lake, where the ground is dry but the water is close */
Land.shore=function(){if(this.plots.shore)return this.plots.shore;let l=[];for(let x=-60;x<=60;x+=1.6){let z=-11;while(z>-95&&ground(x,z)>1)z-=.4;l.push([x,z+.7])}
  /* the most open stretch, not too far out */const free=([x,z])=>Math.min(9,...[...this.plots.home,this.plots.mill,this.plots.docks].map(h=>Math.hypot(h.x-x,h.z-z-1.5)-h.r)),far=([x,z])=>Math.hypot(x,z)*.08+(z<-88?99:0);
  const v=l.map((q,i)=>{const a=l.slice(Math.max(0,i-3),i+4);return a.reduce((s,q)=>s+free(q)-far(q),0)/a.length-(Math.max(...a.map(q=>q[1]))-Math.min(...a.map(q=>q[1])))*.6}),i=clamp(v.indexOf(Math.max(...v)),3,l.length-4);return this.plots.shore=l.slice(i-3,i+4)};
Land.feastGoal=function(p){const f=feastNow(),h=hourNow();if(!f)return null;const C1=S.built.church?this.churchAt():S.built.shrine?this.plots.shrine:{x:0,z:0},R1=S.built.church?5.6:3.9;
  const by=(act,lo=0,hi=4,wide=2.4)=>{const a=Math.atan2(-C1.z,-C1.x)+(R()-.5)*wide,r=R1+lo+R()*(hi-lo);return[C1.x+Math.cos(a)*r,C1.z+Math.sin(a)*r,act,[C1.x,C1.z]]};
  if(f==='buhe'){if(h<14||h>=21||!young(p)||!keeps(p))return null;const n=Math.max(1,Math.min(S.built.home,30)),a=this.plots.home[Math.floor(R()*n)],d=door(a,1.2);return[d[0]+(R()-.5)*2.4,d[1]+(R()-.5)*2.4,'crack',[a.x,a.z]]}
  if(!keeps(p)||p.age<4*365)return null;
  if(f==='timkat'){if(h<6||h>=17)return null;if(h>=13)return by('stand',0,5);const s=this.shore(),q=s[Math.floor(R()*s.length)];return[q[0]+(R()-.5)*1.4,q[1]+R()*3.2,'pray',[q[0],q[1]-30]]}
  if(f==='hosanna')return h<6||h>=13?null:by('stand',0,4,6.2);
  if(f==='siklet')return h<6||h>=18?null:by('bow',0,5,2.7);
  if(f==='fasika')return this.vigil(p)?by('candle',0,5,2.7):null;return null};
/* the black cloth of Siklet and the light of the candles */
Land.liveFeast=function(){const f=feastNow(),key=f==='siklet'&&S.built.church?f:'';if(key!==(this.feastKey||'')){this.feastKey=key;if(this.feastG){this.camp.remove(this.feastG);this.feastG=null}
    if(key){const a=this.churchAt(),m=this.feastG=shadow(new THREE.Mesh(shape('mourning'),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));m.position.set(a.x,ground(a.x,a.z),a.z);m.rotation.y=Math.atan2(a.z,-a.x);this.camp.add(m)}}
  if(!this.candleL||this.candleL.parent!==this.world){this.candleL=new THREE.PointLight(0xffb45a,0,19,1.3);this.world.add(this.candleL)}
  const on=f==='fasika'&&S.built.church&&hourNow()<6;if(on){const a=this.churchAt(),d=door(a,1.4);this.candleL.position.set(d[0],ground(d[0],d[1])+2.2,d[1])}this.candleL.intensity=on?1.7:0};
