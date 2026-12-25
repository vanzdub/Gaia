/* The map that grows on the globe: the land each town and kingdom calls its own, the roads while they are being built, and the first houses of a small town.
   All of it is for show and is worked out from the world as it is (landsNow in js/eras.js). Nothing is saved. */
const MapView={on:true,places:new Map(),ways:new Map(),towns:new Map(),t:0,world:null};
const MAXLANDS=16,NAZFREE=.0065;/* how much ground round Nazareth nobody claims */

/* ---- the land and its borders ----
   Each place spreads out from its middle until it meets another or the sea. The picture card works out whose ground every point is, so borders stay sharp from near and far. */
Space.makeLands=function(){const v=n=>[...Array(MAXLANDS)].map(()=>n());this.landU={uP:{value:v(()=>new THREE.Vector4())},uC:{value:v(()=>new THREE.Color())},uOf:{value:new Array(MAXLANDS).fill(0)},uN:{value:0},uNaz:{value:new THREE.Vector4(0,0,0,0)},uShow:{value:0},uMid:{value:V3(0,1,0)}};
  for(const k of['tCol','uNear','uSeed','uSun'])this.landU[k]=this.u[k];
  this.lands=new THREE.Mesh(new THREE.SphereGeometry(1,192,128),new THREE.ShaderMaterial({uniforms:this.landU,transparent:true,depthWrite:false,vertexShader:'varying vec3 vP,vN;varying vec2 q;void main(){q=uv;vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.0005,1.);}',
    fragmentShader:'uniform sampler2D tCol;uniform float uNear,uShow;uniform vec3 uSun,uMid;uniform vec4 uP['+MAXLANDS+'],uNaz;uniform vec3 uC['+MAXLANDS+'];uniform float uOf['+MAXLANDS+'];uniform int uN;varying vec3 vP,vN;varying vec2 q;'+NOISE+`
  void main(){vec3 p=normalize(vP),N=normalize(vN);if(dot(p,uMid)<.93)discard;
  float w=(fbm(p,170.,4)-.5)*.62,a=9.,b=9.,of=-1.;vec3 c=vec3(1.);
  for(int i=0;i<`+MAXLANDS+`;i++){if(i>=uN)break;if(uP[i].w<.0002)continue;float d=distance(p,uP[i].xyz)/uP[i].w+w;if(d<a){if(uOf[i]!=of)b=a;a=d;of=uOf[i];c=uC[i];}else if(uOf[i]!=of)b=min(b,d);}
  if(uNaz.w>0.)b=min(b,a+(distance(p,uNaz.xyz)/uNaz.w-1.+w*.4));
  float e=min(1.-a,b-a),f=max(fwidth(a),1e-5);if(e<-f*2.)discard;
  /* the coast is the coast of the globe itself, roughened in the same way */
  vec2 Q=q;if(uNear>0.)Q+=(vec2(fbm(N,420.,4),fbm(N+5.,420.,4))-.5)*vec2(1./4096.,1./2048.)*5.*uNear;
  float land=1.-smoothstep(.35,.65,texture2D(tCol,Q).a),line=1.-smoothstep(f*1.1,f*2.3,abs(e-f*1.2)),fill=(.15+.23*exp(-max(e,0.)*7.))*smoothstep(-f,f,e);
  float day=.4+.6*smoothstep(-.12,.35,dot(p,uSun));gl_FragColor=vec4(mix(c,c*1.15+.08,line)*day,max(fill,line*.92)*land*uShow);}`}));this.scene.add(this.lands)};

/* ---- what people know ----
   Everything nobody has seen yet lies in a haze, with a pale line round what is known. It grows with every journey, and is gone once the whole Earth is known. */
Space.makeHaze=function(){this.hazeU={uK:{value:[...Array(KNOWNMAX)].map(()=>new THREE.Vector4())},uN:{value:0},uShow:{value:0},uSun:this.u.uSun};
  this.haze=new THREE.Mesh(new THREE.SphereGeometry(1,192,128),new THREE.ShaderMaterial({uniforms:this.hazeU,transparent:true,depthWrite:false,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.0003,1.);}',
    fragmentShader:'uniform float uShow;uniform vec3 uSun;uniform vec4 uK['+KNOWNMAX+'];uniform int uN;varying vec3 vP;'+NOISE+`
  void main(){vec3 p=normalize(vP);float d=9.;for(int i=0;i<`+KNOWNMAX+`;i++){if(i>=uN)break;d=min(d,distance(p,uK[i].xyz)-uK[i].w);}
  if(d<.02)d+=(fbm(p,140.,3)-.5)*.009;float f=max(fwidth(d),1e-6),out_=smoothstep(0.,.006,d),line=1.-smoothstep(f*.8,f*2.,abs(d));
  float day=.35+.65*smoothstep(-.12,.35,dot(p,uSun));vec3 c=mix(vec3(.60,.63,.66),vec3(.98,.93,.78),line)*day;gl_FragColor=vec4(c,max(out_*.42,line*.6)*uShow);}`}));this.haze.renderOrder=1;this.scene.add(this.haze)};

/* ---- roads ----
   A road grows out of the first town as it is built. Where there is none yet, a row of dots shows the way people walk, and the way ships sail to a town across the sea. */
Space.makeWay=function(t){const a=vdir(S.home.lat,S.home.lon),b=vdir(t.lat,t.lon),side=a.clone().cross(b).normalize(),n=t.sea?240:72,p=[],P=[],I=[],half=t.rail?.00016:.00021;
  for(let i=0;i<=n;i++){const k=i/n;p.push(a.clone().lerp(b,k).addScaledVector(side,Math.sin(k*9+t.id)*Math.sin(k*Math.PI)*.0012).normalize().multiplyScalar(1.0009))}
  p.forEach((q,i)=>{const l=p[Math.min(n,i+1)].clone().sub(p[Math.max(0,i-1)]).cross(q).setLength(half);P.push(q.clone().add(l),q.clone().sub(l));if(i){const m=i*2;I.push(m-2,m-1,m,m-1,m+1,m)}});
  const colour=t.rail?0x2c2a2e:0xf7e2b0,line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineBasicMaterial({color:colour,transparent:true,opacity:.9})),band=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints(P),new THREE.MeshBasicMaterial({color:colour,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false})),
    path=new THREE.Points(new THREE.BufferGeometry().setFromPoints(p.filter((_,i)=>i%3===0)),new THREE.PointsMaterial({color:t.sea?0xcfe6f2:0xf7e2b0,size:2.4,sizeAttenuation:false,transparent:true,opacity:.6,depthWrite:false})),g=new THREE.Group();
  band.geometry.setIndex(I);g.add(line,band,path);this.mapG.add(g);return{g,line,band,path,n,k:null,rail:t.rail}};
const wayDone=t=>t.sea?0:t.road?1:S.site&&S.site.k==='road'&&S.towns.find(x=>!x.road)===t?clamp(S.site.done/S.site.need,0,.98):0;

/* ---- the houses of a small town ----
   One spot of light brown for every few people. A city has its grey patch instead (Space.roads). */
const housesSeen=(t,n)=>clamp(Math.ceil(n/7),1,90);
Space.makeHouses=function(p,id){const c=vdir(p.lat,p.lon),u=V3(0,1,0).cross(c).normalize(),v=c.clone().cross(u),l=[];for(let i=0;i<90;i++){const a=i*2.39996+id,r=.00019*Math.sqrt(i+.3)*(1+.25*Math.sin(i*7.1+id));l.push(c.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r).normalize().multiplyScalar(1.0011))}
  const m=new THREE.Points(new THREE.BufferGeometry().setFromPoints(l),new THREE.PointsMaterial({color:0xfff0cf,size:2.6,sizeAttenuation:false,transparent:true,depthWrite:false}));this.mapG.add(m);return m};
/* a ring that opens once over a town that has just begun */
Space.newRing=function(p){const c=vdir(p.lat,p.lon),m=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(c).multiplyScalar(1.0016);m.lookAt(c.clone().multiplyScalar(3));m.scale.setScalar(.0001);this.mapG.add(m);return m};
const dropped=o=>o.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)x.material.dispose()});

let dotPic=null;const roundDot=()=>{if(dotPic)return dotPic;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(16,16,14,0,7);g.fill();return dotPic=new THREE.CanvasTexture(c)};

/* ---- every frame seen from space ---- */
MapView.frame=function(t){const dt=clamp(t-this.t,0,.1);this.t=t;if(!S||!S.home||App.mode!=='space')return;if(!Space.lands)Space.makeLands();
  const place=JSON.stringify([S.seed,S.home]);let fresh=false;if(this.world!==place){this.world=place;fresh=true;if(Space.mapG){Space.scene.remove(Space.mapG);dropped(Space.mapG)}Space.scene.add(Space.mapG=new THREE.Group());this.places.clear();this.ways.clear();this.towns.clear();this.rings=[]}
  /* the land eases toward what it should be, so that borders are seen to move. It is worked out anew twice a second. */
  if(fresh||!this.want||t-this.asked>.5){this.want=landsNow();this.asked=t}const U=Space.landU,L=this.want,ease=1-Math.exp(-dt*1.6);
  for(const l of L){let q=this.places.get(l.id);if(!q){q={r:fresh?l.r:0,c:new THREE.Color(l.hue)};this.places.set(l.id,q);if(!fresh)this.rings.push({m:Space.newRing(l),k:0})}q.r+=(l.r-q.r)*ease;q.c.lerp(new THREE.Color(l.hue),ease)}
  for(const id of[...this.places.keys()])if(!L.some(l=>l.id===id))this.places.delete(id);
  const names=[...new Set(L.map(l=>l.of))];U.uN.value=Math.min(MAXLANDS,L.length);L.slice(0,MAXLANDS).forEach((l,i)=>{const q=this.places.get(l.id),v=vdir(l.lat,l.lon);U.uP.value[i].set(v.x,v.y,v.z,q.r);U.uC.value[i].copy(q.c);U.uOf.value[i]=names.indexOf(l.of)});
  U.uMid.value.copy(vdir(S.home.lat,S.home.lon));if(S.naz){const v=vdir(S.naz.lat,S.naz.lon);U.uNaz.value.set(v.x,v.y,v.z,NAZFREE)}else U.uNaz.value.w=0;
  const show=this.on&&has('village')&&!S.star.on&&!over()?1:0;U.uShow.value=fresh?show:U.uShow.value+(show-U.uShow.value)*(1-Math.exp(-dt*5));Space.lands.visible=U.uShow.value>.01;
  /* what people know. The newest piece opens slowly */
  if(!Space.haze)Space.makeHaze();const H=Space.hazeU,K=S.seek.known;K.slice(0,KNOWNMAX).forEach((k,i)=>{const v=vdir(k[0],k[1]),u=H.uK.value[i],same=!fresh&&i<H.uN.value&&Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z)<.002;u.set(v.x,v.y,v.z,fresh?k[2]:same?u.w+(k[2]-u.w)*ease:0)});H.uN.value=Math.min(K.length,KNOWNMAX);
  /* from far away the Earth is seen as it is */const dim=this.on&&K.length&&!S.seek.all&&!S.star.on&&!over()?1-.8*sstep(1,2.6,Space.alt):0;H.uShow.value=fresh?dim:H.uShow.value+(dim-H.uShow.value)*(1-Math.exp(-dt*(S.seek.all?.6:5)));Space.haze.visible=H.uShow.value>.01;
  /* good places that explorers found, where nobody lives yet */
  const spots=S.seek.sites.map(s=>s.id).join();if(fresh||spots!==this.spots){this.spots=spots;if(this.sites){Space.mapG.remove(this.sites);dropped(this.sites);this.sites=null}if(spots){this.sites=new THREE.Points(new THREE.BufferGeometry().setFromPoints(S.seek.sites.map(s=>vdir(s.lat,s.lon).multiplyScalar(1.0012))),new THREE.PointsMaterial({color:0x9be08a,map:roundDot(),alphaTest:.4,size:7*ren.getPixelRatio(),sizeAttenuation:false,transparent:true,opacity:.85,depthWrite:false}));Space.mapG.add(this.sites)}}if(this.sites)this.sites.visible=this.on&&Space.alt<1.2;
  /* roads */
  const all=everyPlace();for(const p of all){let w=this.ways.get(p.id);if(w&&w.rail!==p.rail){Space.mapG.remove(w.g);dropped(w.g);const k=w.k;w=Space.makeWay(p);w.k=k;this.ways.set(p.id,w)}if(!w){w=Space.makeWay(p);this.ways.set(p.id,w)}
    const to=wayDone(p);w.k=w.k==null?to:w.k+clamp(to-w.k,-1,dt*.45);const n=Math.floor(w.k*w.n+1e-6);w.line.geometry.setDrawRange(0,n?n+1:0);w.band.geometry.setDrawRange(0,n*6);w.path.geometry.setDrawRange(Math.ceil(n/3),99);w.path.visible=n<w.n&&p.id!==NAZ}
  for(const[id,w]of[...this.ways])if(!all.some(p=>p.id===id)){Space.mapG.remove(w.g);dropped(w.g);this.ways.delete(id)}
  /* small towns */
  for(const p of[null,...S.towns]){const id=p?p.id:0,o=p||S,n=(p?p.folk.length:cityOf(null))+(p?p.more:0);let m=this.towns.get(id);if(!m){m=Space.makeHouses(p||S.home,id);this.towns.set(id,m)}m.visible=(o.more||0)<800&&Space.alt<1.3;m.geometry.setDrawRange(0,housesSeen(p,n));m.material.size=clamp(3.4-Space.alt*2,1.5,3.2)*ren.getPixelRatio()}
  for(const[id,m]of[...this.towns])if(id&&!townById(id)){Space.mapG.remove(m);dropped(m);this.towns.delete(id)}
  for(const r of this.rings.slice()){r.k+=dt/3.5;r.m.scale.setScalar(.001+.017*Math.sqrt(r.k));r.m.material.opacity=1-r.k;if(r.k>=1){Space.mapG.remove(r.m);dropped(r.m);this.rings=this.rings.filter(x=>x!==r)}}};
Space.frame=(f=>function(t){f.call(this,t);MapView.frame(t)})(Space.frame);
/* the words under a town's name say whose it is, when it does not rule itself */
Mood.at=(f=>function(id){const m=f.call(this,id),t=id?townById(id):null,r=realmOf(id?t&&t.realm:S.realm);return m&&r&&r.seat!==id&&id!==NAZ?{...m,text:m.text+', ruled from '+r.name}:m})(Mood.at);
wireAbove=(f=>function(){f();const b=$('#bMap');b.onclick=()=>{MapView.on=!MapView.on;b.textContent=MapView.on?'Hide borders':'Show borders';b.setAttribute('aria-pressed',MapView.on)}})(wireAbove);
