/* The scenes of the birth of Christ. This file is only how they look, after Ethiopian church painting:
   large almond eyes, strong dark outlines, and reds, yellows and blues. The words are fixed in js/life.js.
   Nobody here is one of the simulated people, except the shepherds. */
const Birth={on:false,i:0,k:0,t:0,fade:null,world:null};
const PIG={red:0xb32a22,yellow:0xe8b52c,blue:0x23508f,green:0x3f7048,gold:0xf0c040,white:0xf3ecdc,line:0x1c100a,skin:0x9a6238};
/* ---- painting on cloth ---- */
Birth.paint=function(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
/* a face as the painters draw it: wide almond eyes, brows running into the nose, a small mouth */
function drawFace(x,cx,cy,s,o={}){const L='#1c100a';x.save();x.translate(cx,cy);x.scale(s,s);x.lineCap=x.lineJoin='round';x.strokeStyle=L;
  x.fillStyle='rgba(190,70,40,.28)';for(const k of[-1,1]){x.beginPath();x.arc(k*27,20,10,0,7);x.fill()}
  /* eyes closed, for sleep and for death */if(o.shut){x.lineWidth=4;for(const k of[-1,1]){x.beginPath();x.moveTo(k*5,1);x.quadraticCurveTo(k*20,11,k*37,0);x.stroke();x.lineWidth=3.6;x.beginPath();x.moveTo(k*41,-13);x.quadraticCurveTo(k*20,-25,k*6,-13);x.stroke();x.lineWidth=4}}else
  for(const k of[-1,1]){x.fillStyle='#fbf6e8';x.lineWidth=3.4;x.beginPath();x.moveTo(k*5,1);x.quadraticCurveTo(k*20,-13,k*37,0);x.quadraticCurveTo(k*20,11,k*5,1);x.fill();x.stroke();
    x.fillStyle=L;x.beginPath();x.arc(k*20+(o.look||0),-1,6.6,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(k*20+(o.look||0)+2,-3.4,1.6,0,7);x.fill();
    x.lineWidth=3.6;x.beginPath();x.moveTo(k*41,-13);x.quadraticCurveTo(k*20,-27,k*6,-13);x.stroke()}
  x.lineWidth=2.8;x.beginPath();x.moveTo(-6,-13);x.quadraticCurveTo(-3,6,-6,19);x.quadraticCurveTo(0,25,6,19);x.stroke();
  x.strokeStyle='#8e2a20';x.lineWidth=4.2;x.beginPath();x.moveTo(-9,33);x.quadraticCurveTo(0,37,9,33);x.stroke();
  if(o.beard){x.fillStyle=o.beard;x.beginPath();x.moveTo(-43,8);x.quadraticCurveTo(-40,62,0,72);x.quadraticCurveTo(40,62,43,8);x.quadraticCurveTo(32,30,14,28);x.quadraticCurveTo(0,23,-14,28);x.quadraticCurveTo(-32,30,-43,8);x.fill();x.strokeStyle='#8e2a20';x.lineWidth=4.2;x.beginPath();x.moveTo(-8,35);x.quadraticCurveTo(0,39,8,35);x.stroke()}
  x.restore()}
const hex=n=>'#'+n.toString(16).padStart(6,'0');
Birth.face=function(o){return this.paint(512,256,x=>{x.fillStyle=hex(o.skin||PIG.skin);x.fillRect(0,0,512,256);if(o.hair){x.fillStyle=o.hair;x.fillRect(200,0,312,170);x.fillRect(0,0,56,170);x.beginPath();x.ellipse(128,30,110,42,0,0,7);x.fill()}drawFace(x,128,o.child?130:118,o.child?1.45:1.36,o)})};
/* a head with wings, as on the ceilings of the old churches */
Birth.cherub=function(n){return this.paint(512,256,x=>{const L='#1c100a',c=[['#b32a22','#e8b52c','#23508f'],['#23508f','#f3ecdc','#b32a22'],['#e8b52c','#b32a22','#3f7048']][n%3];x.lineJoin='round';
  for(const k of[-1,1]){x.save();x.translate(256+k*46,150);x.scale(k,1);c.forEach((f,i)=>{const r=1-i*.27;x.fillStyle=f;x.strokeStyle=L;x.lineWidth=5;x.beginPath();x.moveTo(0,-18);x.quadraticCurveTo(80*r,-120*r,196*r,-104*r);x.quadraticCurveTo(168*r,-10,70*r,54*r);x.quadraticCurveTo(20,50,0,26);x.closePath();x.fill();x.stroke()});
    x.lineWidth=2.6;for(let i=1;i<6;i++){x.beginPath();x.moveTo(6+i*7,28-i*4);x.quadraticCurveTo(60+i*14,-6-i*12,96+i*17,-34-i*12);x.stroke()}x.restore()}
  x.fillStyle='#f0c040';x.strokeStyle=L;x.lineWidth=5;x.beginPath();x.arc(256,120,82,0,7);x.fill();x.stroke();x.strokeStyle='#b32a22';x.lineWidth=4;x.beginPath();x.arc(256,120,73,0,7);x.stroke();
  x.fillStyle='#1c100a';x.beginPath();x.arc(256,112,62,0,7);x.fill();x.fillStyle='#a86c40';x.strokeStyle=L;x.lineWidth=4;x.beginPath();x.ellipse(256,130,48,58,0,0,7);x.fill();x.stroke();drawFace(x,256,126,1,{look:n%2?3:-3})})};
/* the star, with a mother and child faintly inside it */
Birth.starMap=function(){return this.paint(1024,1024,x=>{x.translate(512,512);const g=x.createRadialGradient(0,0,0,0,0,500);[[0,'rgba(255,246,214,.55)'],[.16,'rgba(255,226,150,.42)'],[.34,'rgba(255,200,110,.16)'],[1,'rgba(255,180,90,0)']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(-512,-512,1024,1024);
  for(let i=0;i<16;i++){x.save();x.rotate(i*Math.PI/8);const l=i%4===0?500:i%2?230:350,w=i%2?9:17,q=x.createLinearGradient(0,-120,0,-l);q.addColorStop(0,'rgba(255,240,200,.85)');q.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=q;x.beginPath();x.moveTo(-w,-120);x.lineTo(0,-l);x.lineTo(w,-120);x.fill();x.restore()}
  x.strokeStyle='rgba(122,62,20,.75)';x.fillStyle='rgba(255,232,168,.9)';x.lineWidth=5;x.lineJoin=x.lineCap='round';
  x.beginPath();x.arc(0,0,138,0,7);x.fill();x.stroke();x.lineWidth=4;
  /* mother: halo, veil, shoulders */x.beginPath();x.arc(0,-46,46,0,7);x.stroke();x.beginPath();x.moveTo(-82,104);x.quadraticCurveTo(-74,16,-34,-4);x.quadraticCurveTo(-42,-78,0,-80);x.quadraticCurveTo(42,-78,34,-4);x.quadraticCurveTo(74,16,82,104);x.stroke();
  x.beginPath();x.ellipse(0,-42,23,29,0,0,7);x.stroke();
  /* child on her arm */x.beginPath();x.arc(26,34,25,0,7);x.stroke();x.beginPath();x.ellipse(26,36,14,17,0,0,7);x.stroke();x.beginPath();x.moveTo(8,56);x.quadraticCurveTo(2,96,22,108);x.moveTo(44,54);x.quadraticCurveTo(56,86,46,108);x.moveTo(-60,60);x.quadraticCurveTo(-20,100,40,84);x.stroke();
  x.fillStyle='rgba(122,62,20,.85)';const eye=(a,b,r)=>{for(const k of[-1,1]){x.beginPath();x.ellipse(a+k*r*1.5,b,r,r*.55,0,0,7);x.fill()}};eye(0,-44,6);eye(26,34,3.6)})};
/* ---- figures ---- */
/* a dark line round everything: the same shape again, a little larger, seen from the inside */
Birth.ink=function(w=.013){this.inks=this.inks||{};if(this.inks[w])return this.inks[w];const m=new THREE.MeshBasicMaterial({color:PIG.line,side:THREE.BackSide});m.customProgramCacheKey=()=>'ink'+w;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*'+w.toFixed(4)+';')};return this.inks[w]=m};
Birth.mesh=function(list,line=.013,two){const g=new THREE.Group(),q=join(list),m=shadow(new THREE.Mesh(q,two?(this.cloth=this.cloth||new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})):paint('plain')));g.add(m);if(line)g.add(new THREE.Mesh(q,this.ink(line)));return g};
const between=(a,b,r1,r2)=>{const A=V3(...a),B=V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r2,r1,d.length(),9);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize())));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g};
/* a soft shade on the ground under a figure */
Birth.shade=function(rx,rz){this.dusk=this.dusk||this.paint(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.55,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-1.571).scale(rx,1,rz),new THREE.MeshBasicMaterial({map:this.dusk,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.y=.035;return m};
/* folds in the cloth */
const drape=(n,a=.22)=>(x,y,z)=>.9+a*Math.sin(Math.atan2(z,x)*n+y*2);
/* o: robe, mantle, trim, veil, beard, hair, halo, crown, low (kneeling or sitting), hands [[x,y,z],[x,y,z]], wings, size */
Birth.saint=function(o){const g=new THREE.Group(),dy=o.low?-.5:0,skin=o.skin||PIG.skin,b=new THREE.Group();g.add(b);
  const body=o.low?[[0,0],[.42,0],[.44,.1],[.36,.34],[.22,.5],[.17,.66],[.2,.84],[.1,.95],[.06,1]]:[[0,.02],[.31,.02],[.3,.3],[.22,.82],[.18,1.14],[.2,1.34],[.1,1.45],[.06,1.5]];
  b.add(this.mesh([[lathe(body,26).scale(1,1,.8),o.robe,drape(11)],[lathe(body.slice(1,3).map(([r,y])=>[r+.006,y]),26).scale(1,1,.8),o.trim||PIG.gold]]));
  if(o.mantle!=null){const s=body.slice(1).map(([r,y])=>[r+(y>1.4+dy?.02:.045),y+.01]),L=new THREE.LatheGeometry(s.map(p=>new THREE.Vector2(...p)),24,.62,Math.PI*2-1.24).scale(1,1,.86),
      hem=[-1,1].map(k=>{const v=s.map(([r,y])=>V3(Math.sin(k*.62)*r,y,Math.cos(k*.62)*r*.86));return[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),20,.014,5),o.trim||PIG.gold]});b.add(this.mesh([[L,o.mantle,drape(9)]],.012,true),this.mesh(hem,0))}
  const hy=1.62+dy,head=new THREE.Group();head.position.y=hy;b.add(head);g.head=head;
  const sk=new THREE.SphereGeometry(.15,28,20).scale(.86,1.1,.9),face=new THREE.Mesh(sk,new THREE.MeshLambertMaterial({map:this.face({...o,skin,hair:o.veil!=null?null:o.hair||'#1c100a'})}));head.add(shadow(face),new THREE.Mesh(sk,this.ink(.01)));
  if(o.veil!=null){const v=new THREE.SphereGeometry(.19,30,18,Math.PI/2+.95,Math.PI*2-1.9,0,2.3).scale(.92,1.08,1).translate(0,.012,-.022);head.add(this.mesh([[v,o.veil],[new THREE.TorusGeometry(.142,.012,6,30,Math.PI*1.25).rotateZ(-Math.PI*.125).scale(1,1.22,1).translate(0,.0,.075),o.trim||PIG.gold]],.01,true));
    b.add(this.mesh([[lathe([[.24,1.2+dy],[.21,1.33+dy],[.13,1.42+dy],[.1,1.455+dy]],24).scale(1.04,1,.95),o.veil,drape(8,.15)]],.012,true))}
  if(o.halo){const h=new THREE.Group();h.position.set(0,.02,-.12);const disc=(r,c,z)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,44),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.z=z;return m};
    h.add(disc(.32,PIG.gold,-.014),disc(.335,PIG.line,-.008),disc(.32,PIG.gold,-.004),disc(.285,PIG.red,0),disc(.27,PIG.gold,.004));
    /* the cross in the halo belongs to Christ alone */if(o.cross)for(const a of[0,Math.PI/2,-Math.PI/2]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.075,.13),new THREE.MeshBasicMaterial({color:PIG.red}));m.position.set(-Math.sin(a)*.2,Math.cos(a)*.2,.007);m.rotation.z=a;h.add(m)}head.add(h)}
  if(o.crown){const l=[[new THREE.CylinderGeometry(.15,.135,.085,18,1,true).translate(0,.135,0),PIG.gold]];for(let i=0;i<7;i++){const a=i*.898;l.push([new THREE.ConeGeometry(.032,.11,5).translate(Math.sin(a)*.14,.225,Math.cos(a)*.13),PIG.gold],[new THREE.SphereGeometry(.018,7,6).translate(Math.sin(a+.45)*.146,.14,Math.cos(a+.45)*.146),o.crown])}l.push([new THREE.SphereGeometry(.13,16,8,0,6.3,0,1.4).translate(0,.13,0),o.crown]);head.add(this.mesh(l,.008,true))}
  if(o.turban)head.add(this.mesh([[new THREE.TorusGeometry(.105,.062,9,22).rotateX(1.45).translate(0,.115,-.01),o.turban,drape(16,.15)],[new THREE.SphereGeometry(.12,14,8,0,6.3,0,1.5).translate(0,.1,-.01),o.turban]],.01));
  (o.hands||[[.13,1.02+dy,.24],[-.13,1.02+dy,.24]]).forEach((h,i)=>{const k=i?-1:1,s=[k*.18,1.3+dy,.01],e=[(s[0]+h[0])/2+k*.08,(s[1]+h[1])/2-.09,(s[2]+h[2])/2-.02];
    b.add(this.mesh([[between(s,e,.075,.085),o.robe],[new THREE.SphereGeometry(.078,10,8).translate(...s),o.robe],[between(e,h,.085,.062),o.robe],[new THREE.SphereGeometry(.085,10,8).translate(...e),o.robe],[between(...[[e,h]].map(([a,c])=>[a.map((v,j)=>v+(c[j]-v)*.9),c])[0],.066,.064),o.trim||PIG.gold],[new THREE.SphereGeometry(.043,10,8).scale(1,1.25,1).translate(...h),skin]],.009))});
  if(o.wings){g.wings=[-1,1].map(k=>{const w=new THREE.Group();w.position.set(k*.1,1.28+dy,-.16);[[1,o.wings[0],0],[.76,o.wings[1],.014],[.5,o.wings[2],.028]].forEach(([r,c,z])=>{const s=new THREE.Shape();s.moveTo(0,.1);s.quadraticCurveTo(k*.5*r,.75*r,k*1.12*r,.72*r);s.quadraticCurveTo(k*1.1*r,-.1*r,k*.42*r,-.72*r);s.quadraticCurveTo(k*.1,-.4*r,0,-.12);
      const q=new THREE.ShapeGeometry(s,14),m=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide})),e=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.getPoints(14).map(p=>V3(p.x,p.y,0)),true),70,.011,5),new THREE.MeshBasicMaterial({color:PIG.line}));m.position.z=e.position.z=z;w.add(m,e)});b.add(w);return w})}
  if(!o.wings&&!o.child&&!o.high)g.add(this.shade(o.low?.72:.55,o.low?.68:.5));
  if(o.staff)b.add(this.mesh([[between([o.staff,.0,.28],[o.staff,1.72,.26],.02,.016),0x6b4a2c]],.007));
  g.scale.setScalar(o.size||1);return g};
/* the child, wrapped, with his halo. Lying along x, his head at +x. */
Birth.babe=function(){const g=new THREE.Group(),w=[[new THREE.SphereGeometry(.1,18,12).scale(2.35,.82,.95),PIG.white,(x,y)=>.92+.1*Math.sin(x*60+y*20)]];for(let i=0;i<4;i++)w.push([new THREE.TorusGeometry(.088-Math.abs(i-1.4)*.008,.01,6,20).rotateY(1.571+(i%2?.35:-.35)).scale(1,.86,1).translate(-.14+i*.075,0,0),PIG.red]);g.add(this.mesh(w,.007));
  const h=new THREE.Group();h.position.set(.25,.045,0);h.rotation.set(-1.0,0,-.0);const s=new THREE.SphereGeometry(.078,22,16).scale(.92,1.04,.92);h.add(new THREE.Mesh(s,new THREE.MeshLambertMaterial({map:this.face({child:1,hair:'#2a1810'})})),new THREE.Mesh(s,this.ink(.006)));
  const disc=(r,c,z)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,36),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.z=z;h.add(m)};disc(.165,PIG.line,-.056);disc(.157,PIG.gold,-.053);disc(.14,PIG.red,-.05);disc(.132,PIG.gold,-.047);for(const a of[0,1.571,-1.571]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.036,.056),new THREE.MeshBasicMaterial({color:PIG.red}));m.position.set(-Math.sin(a)*.102,Math.cos(a)*.102,-.044);m.rotation.z=a;h.add(m)}
  g.add(h);return g};
/* donkey, or an ox with the hump and long horns of the highlands. Both face +z. */
Birth.beast=function(ox,lying){const g=new THREE.Group(),c=ox?0x9b4a2a:0x8b8378,d=ox?0x7d3a20:0x6e675e,y=lying?.42:ox?1.02:.88,s=ox?1.12:.92,l=[[new THREE.SphereGeometry(.34*s,16,12).scale(.86,.95,1.75).translate(0,y,0),c,(x,q)=>.82+.25*sstep(y-.3,y+.3,q)],[between([0,y+.1,.42*s],[0,y+.42,.82*s],.2*s,.13*s),c]];
  if(ox)l.push([new THREE.SphereGeometry(.17,12,8).scale(.8,1.1,1.2).translate(0,y+.4,.3),c],[new THREE.SphereGeometry(.06,8,6).scale(.7,2.6,1.6).translate(0,y+.08,.72),d]);else l.push([between([0,y+.3,.4],[0,y+.62,.82],.035,.03),0x4b453e]);
  const H=[0,y+.5,.92*s];l.push([new THREE.SphereGeometry(.14*s,14,10).scale(.85,.95,1.55).translate(...H),c],[new THREE.SphereGeometry(.09*s,12,8).scale(1,.85,1).translate(0,H[1]-.05,H[2]+.19*s),ox?0xd8b9a0:0xe6ddcd]);
  for(const k of[-1,1]){if(ox)l.push([between([k*.08,H[1]+.1,H[2]-.08],[k*.3,H[1]+.3,H[2]-.05],.035,.026),0xe9dcc0],[between([k*.3,H[1]+.3,H[2]-.05],[k*.22,H[1]+.62,H[2]-.02],.026,.008),0xe9dcc0],[new THREE.SphereGeometry(.07,8,6).scale(1.5,.5,.8).translate(k*.2,H[1]+.05,H[2]-.1),d]);else l.push([new THREE.SphereGeometry(.05,8,8).scale(.75,3,.6).rotateZ(-k*.25).translate(k*.09,H[1]+.22,H[2]-.08),c]);
    l.push([new THREE.SphereGeometry(.036,10,8).scale(.5,.85,1.5).translate(k*.112*s,H[1]+.03,H[2]+.05),0xfbf6e8],[new THREE.SphereGeometry(.02,8,6).translate(k*.123*s,H[1]+.03,H[2]+.055),PIG.line])}
  g.add(this.mesh(l,.013));g.legs=[];for(const[x,z]of[[.17,.42],[-.17,.42],[.17,-.42],[-.17,-.42]]){const q=new THREE.Group();q.position.set(x*s,lying?.2:y-.12,z*s);q.add(this.mesh(lying?[[between([0,0,0],[x*.6,-.1,.34],.07,.05),d]]:[[between([0,0,0],[0,-y+.16,0],.075,.045),c],[new THREE.CylinderGeometry(.05,.058,.07,8).translate(0,-y+.155,0),0x2e241d]],.01));g.add(q);g.legs.push(q)}
  g.add(this.mesh([[between([0,y+.12,-.58*s],[0,y-.38,-.68*s],.022,.03),d]],.007),this.shade(.5*s,.95*s));return g};
/* ---- the places ---- */
/* a level spot on the edge of the valley, facing the fire, worked out from the seed so it never moves */
Birth.place=function(){let best=null,top=1e9;const P=Land.plots,all=[...P.home,...P.field,...['well','market','granary','workshop','hall','pen','shrine','docks'].map(k=>P[k])],road=(Land.roads||[]).flat();
  for(let i=0;i<900;i++){const a=i*2.39996,r=62+(i%30)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r,h=[[0,0],[6,0],[-6,0],[0,6],[0,-6],[4,4],[-4,4]].map(([p,q])=>ground(x+p,z+q)),lo=Math.min(...h);if(lo<1.9)continue;const f=[x*.72,z*.72],n=Math.hypot(x,z);
    /* rising ground behind it, open ground before it, and never where the moon stands */
    let v=(Math.max(...h)-lo)*2.2-clamp(ground(x*1.2,z*1.2)-h[0],-2,7)*.5+Math.max(0,1.6-ground(...f))*6+Math.max(0,Math.abs(ground(...f)-h[0])-2.5)+(z/n<-.35?5:0);if(all.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+10))v+=20;if(road.some(p=>Math.hypot(p[0]-x,p[1]-z)<8))v+=12;if(v<top){top=v;best={x,z}}}
  return best||{x:60,z:30}};
Birth.build=function(){if(Land.place||Land.away||this.world===Land.world)return;this.world=Land.world;this.cast=null;const at=this.at=this.place(),G=this.cave=new THREE.Group(),y=ground(at.x,at.z);G.position.set(at.x,y+.12,at.z);G.rotation.y=Math.atan2(-at.x,-at.z);Land.world.add(G);G.updateMatrixWorld(true);
  Land.clearFor({x:at.x,z:at.z},6.4);for(let i=1;i<6;i++)Land.clearFor({x:at.x*(1-i*.05),z:at.z*(1-i*.05)},4.2);
  const bump=(a,b,c)=>1+sstep(-.1,.4,b)*(noise(a*2.6+31,b*2.6+31,c*2.6+31)-.5)*.42+(noise(a*7+11,b*7+11,c*7+11)-.5)*.13;
  /* one shell of rock seen from outside and one from inside, with an arch left open at the front */
  const shell=(k,inside)=>{const s=new THREE.SphereGeometry(1,72,40,0,Math.PI*2,0,Math.PI*.62).toNonIndexed(),p=s.attributes.position,o=[];for(let i=0;i<p.count;i+=3){let mx=0,my=0,mz=0;const v=[0,1,2].map(j=>{const a=p.getX(i+j),b=p.getY(i+j),c=p.getZ(i+j),q=bump(a,b,c)*k;mx+=a/3;my+=b/3;mz+=c/3;return[a*4.7*q,b*3.7*q,c*4.4*q]});if(mz>.2&&Math.abs(mx)<.47&&my<.66-mx*mx*1.5)continue;o.push(...v.flat())}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o,3));g.computeVertexNormals();return g};
  const rock=join([[shell(1.13),0x7d7265,(a,b,c)=>.62+.6*noise(a*1.3+40,b*1.3+40,c*1.3+40)]]),inner=join([[shell(1),0x8a6a4c,(a,b,c)=>.6+.6*noise(a*1.6+20,b*1.6+20,c*1.6+20)]]);G.add(shadow(new THREE.Mesh(rock,mat({},'rock'))));
  this.inside=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.BackSide});G.add(new THREE.Mesh(inner,this.inside));
  /* boulders round the mouth, and grass on top */
  const st=[];for(let i=0;i<17;i++){const a=-.35+i*(Math.PI+.7)/16,s=.62+.42*noise(i*1.7+3,5,9),g=new THREE.IcosahedronGeometry(s,2),p=g.attributes.position;for(let j=0;j<p.count;j++){const k=.78+noise(p.getX(j)*2+i*3+30,p.getY(j)*2+30,p.getZ(j)*2+30)*.5;p.setXYZ(j,p.getX(j)*k*1.15,p.getY(j)*k,p.getZ(j)*k)}g.computeVertexNormals();st.push([g.translate(Math.cos(a)*2.62,Math.max(.05,Math.sin(a)*3.15+.2),4.15-Math.max(0,Math.sin(a))*.95),0x857a6c,(q,b,c)=>.65+.5*noise(q*2+9,b*2+9,c*2+9)])}
  G.add(shadow(new THREE.Mesh(join(st),mat({},'rock'))));
  const fl=new THREE.CylinderGeometry(5.1,5.4,1.6,40,1).translate(0,-.8,0);G.add(shadow(new THREE.Mesh(join([[fl,0x8f7350,(a,b,c)=>.7+.5*noise(a*2+40,3,c*2+40)]]),paint('plain')),false));
  /* straw on the floor, and the manger */
  const straw=[];for(let i=0;i<240;i++){const a=i*2.4,r=Math.sqrt(i/240)*2.7;straw.push([new THREE.BoxGeometry(.018,.012,.42).rotateY(i*1.9).translate(Math.cos(a)*r,.02+(i%5)*.006,Math.sin(a)*r-.3),i%3?0xd9b65c:0xc49a42])}G.add(new THREE.Mesh(join(straw),paint('plain')));
  const mg=[[box(1.1,.07,.5,0,.42,0),0x7a5533],[box(1.16,.24,.06,0,.54,.25).rotateX(.12),0x8a623c],[box(1.16,.24,.06,0,.54,-.25).rotateX(-.12),0x8a623c],[box(.06,.26,.56,.56,.53,0),0x7a5533],[box(.06,.26,.56,-.56,.53,0),0x7a5533]];for(const x of[-.42,.42])mg.push([between([x,0,.28],[x,.48,-.2],.035,.035),0x5e4128],[between([x,0,-.28],[x,.48,.2],.035,.035),0x5e4128]);for(let i=0;i<70;i++)mg.push([new THREE.BoxGeometry(.014,.012,.4).rotateY(i*2.1).rotateZ(Math.sin(i*5)*.3).translate(Math.sin(i*7.3)*.42,.58+(i%6)*.012,Math.cos(i*3.1)*.12),i%3?0xe6c56a:0xd0a748]);
  this.manger=this.mesh(mg,.009);this.manger.position.set(0,0,-.1);this.manger.add(this.shade(.85,.5));G.add(this.manger);
  /* how high the hills stand behind the cave, so that the star is always clear of them */let sky=0;const l=Math.hypot(at.x,at.z);for(let q=60;q<620;q+=6)for(const w of[-.16,-.08,0,.08,.16]){const a=Math.atan2(at.z,at.x)+w;sky=Math.max(sky,(ground(Math.cos(a)*q,Math.sin(a)*q)-ground(0,0)-6)/(q+15))}this.high=Math.max(.46,sky+.24)};
/* everyone who appears. Made the first time a scene needs them, and hidden outside the scenes. */
Birth.actors=function(){if(this.cast)return this.cast;const c=this.cast={},W=Land.world,G=this.cave,add=(k,o,to=G)=>{o.visible=false;to.add(o);c[k]=o;return o},M={robe:PIG.red,mantle:PIG.blue,veil:PIG.blue,halo:1},J={robe:PIG.yellow,mantle:PIG.green,trim:PIG.red,beard:'#8d857a',hair:'#8d857a',halo:1};
  add('mary',this.saint({...M,low:1,hands:[[.13,.7,.36],[-.13,.7,.36]]})).position.set(-1.05,0,-.35);c.mary.rotation.y=1.0;
  add('joseph',this.saint({...J,staff:-.3,hands:[[.12,1.05,.26],[-.28,1.12,.27]]})).position.set(1.45,0,-.75);c.joseph.rotation.y=-.75;
  add('salome',this.saint({robe:PIG.green,mantle:PIG.yellow,veil:PIG.white,trim:PIG.red,hands:[[.08,1.15,.28],[-.08,1.15,.28]]})).position.set(-1.85,0,-1.35);c.salome.rotation.y=.75;
  add('babe',this.babe()).position.set(0,.71,-.1);
  add('ox',this.beast(true)).position.set(.75,0,-2.55);c.ox.rotation.y=-.2;add('donkey',this.beast(false)).position.set(-.65,0,-2.6);c.donkey.rotation.y=.22;
  /* on the road */
  const r=add('road',new THREE.Group(),W),d=this.beast(false);r.add(d);r.donkey=d;const rm=this.saint({...M,low:1,high:1,hands:[[.1,.74,.26],[-.02,.62,.27]]});rm.position.set(0,.98,-.08);rm.rotation.y=.35;r.add(rm);d.add(this.mesh([[new THREE.SphereGeometry(.36,14,8,0,6.3,0,1.5).scale(.93,.95,1).translate(0,.9,-.08),PIG.red]],.01));
  const rj=r.joseph=this.saint({...J,staff:.32,hands:[[.3,1.12,.27],[-.24,1.08,.1]]});rj.position.set(.85,0,.95);r.add(rj);
  /* the sky */
  const s=this.star=this.star||new THREE.Sprite(new THREE.SpriteMaterial({map:this.starMap(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));
  add('angel',this.saint({robe:PIG.white,mantle:PIG.red,trim:PIG.gold,halo:1,wings:[PIG.red,PIG.yellow,PIG.blue],hands:[[.5,1.52,.2],[-.22,1.1,.28]],size:1.5}),W);
  const h=add('host',new THREE.Group(),W),maps=[0,1,2].map(i=>this.cherub(i));for(let i=0;i<46;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:maps[i%3],transparent:true,depthWrite:false,fog:false}));const ring=i<9?0:i<24?1:2,jit=noise(i*3.7+2,4.1,8.3)-.5,n=[9,15,22][ring],j=i-[0,9,24][ring];q.userData={a:(j+.5+jit*.7)/n*2-1,e:ring,o:i*1.7,up:(noise(i*5.3+9,2.2,6.1)-.5)*5.5+(ring<2&&Math.abs((j+.5+jit*.7)/n*2-1)<.24?5.5:0),s:.8+noise(i*2.9,7.7,1.3)*.55};h.add(q)}
  /* the shepherds are three of the people of the valley */
  const f=S.star.first.map(byId).filter(Boolean),keep=f.length?f:S.people.filter(p=>p.alive&&adult(p)).slice(0,3);add('field',new THREE.Group(),W);add('visit',new THREE.Group());
  keep.forEach((p,i)=>{const a=Land.figure(p),b=Land.figure(p);a.position.set([-1.5,.2,1.7][i],0,[.3,-.5,.5][i]);a.rotation.y=Math.PI+[.25,0,-.3][i];a.add(this.shade(.42,.42));b.add(this.shade(.5,.6));c.field.add(a);b.position.set([-1.75,1.25,2.15][i],0,[1.75,1.95,.95][i]);b.rotation.y=Math.PI+[-.65,.5,.95][i];c.visit.add(b)});
  for(let i=0;i<7;i++){const m=shadow(new THREE.Mesh(shape('goat'),paint('plain'))),a=i*1.3+.6;m.position.set(Math.cos(a)*(2.7+i%3),0,Math.sin(a)*(1.9+i%2)+.3);m.rotation.y=i*2.2;c.field.add(m)}
  /* the three kings, and the child on his mother's knee */
  add('seated',this.saint({...M,low:1,high:1,hands:[[.2,.72,.3],[-.02,.6,.34]]})).position.set(-.35,.42,-.75);const seat=this.mesh([[box(.95,.44,.8,0,-.2,-.02),0x7a5533,rough(.7)],[box(1,.05,.86,0,.03,-.02),PIG.red]],.011),sh=this.shade(.85,.75);sh.position.y=-.385;c.seated.add(seat,sh);
  const kid=this.saint({robe:PIG.yellow,mantle:PIG.red,child:1,hair:'#2a1810',halo:1,cross:1,low:1,hands:[[.24,1.02,.3],[-.12,.66,.3]],size:.46});kid.position.set(.17,.4,.3);c.seated.add(kid);
  add('kings',new THREE.Group());const pot=(h,l)=>{const m=this.mesh(l.map(([g,k])=>[g.translate(...h),k]),.007);return m},K=[[{robe:PIG.blue,mantle:PIG.red,crown:PIG.red,beard:'#e4ddd0',hair:'#e4ddd0',low:1,skin:0x8a5530},[1.0,0,.95],-1.85,[[new THREE.BoxGeometry(.24,.15,.17),PIG.gold],[new THREE.CylinderGeometry(.085,.085,.24,12,1,false,0,Math.PI).rotateZ(1.571).translate(0,.075,0),0xd9a21e]]],
    [{robe:PIG.yellow,mantle:PIG.green,crown:PIG.green,trim:PIG.red,beard:'#2a1a12',skin:0x6e4226},[1.95,0,.45],-1.4,[[lathe([[0,0],[.09,.01],[.05,.06],[.11,.13],[.1,.19],[.03,.25],[0,.3]]).translate(0,-.1,0),0xc98f2a]]],
    [{robe:PIG.white,mantle:PIG.blue,crown:PIG.blue,trim:PIG.red,beard:'#5a4a3c',skin:0xa06a40},[1.25,0,-.4],-.9,[[lathe([[0,0],[.08,.01],[.11,.12],[.05,.2],[.07,.24]]).translate(0,-.08,0),PIG.white],[new THREE.SphereGeometry(.05,10,6).translate(0,.17,0),PIG.red]]]];
  for(const[o,p,a,gift]of K){const y=(o.low?.72:1.16),k=this.saint({...o,hands:[[.1,y,.36],[-.1,y,.36]]});k.position.set(...p);k.rotation.y=a;k.add(pot([0,y+.1,.38],gift));c.kings.add(k)}
  this.lamp=new THREE.PointLight(0xffc070,0,13,1.5);G.add(this.lamp);this.fill=new THREE.PointLight(0xffe2b0,0,12,1.4);G.add(this.fill);return c};
/* ---- the six scenes ----
   Each is one or more shots: the hour in the sky, where the camera starts and ends, what it looks at, and who is there.
   `L` turns a place in front of the cave into a place in the world. */
Birth.shots=function(i){const L=(x,y,z)=>this.cave.localToWorld(V3(x,y,z)),at=this.at,n=Math.hypot(at.x,at.z),out=[at.x/n,at.z/n],hill=(x,z,y)=>V3(x,ground(x,z)+y,z),fam=['mary','joseph','salome','babe','ox','donkey'];
  if(i===0){const s=[-out[0]*15,-out[1]*15],up=k=>V3(out[0]*30,ground(...s)+7+45*k,out[1]*30);return[{hour:20.95,sec:14,a:hill(...s,7),b:hill(s[0]*.8,s[1]*.8,6.4),la:up(this.high-.13),lb:up(this.high-.07),show:[],star:1}]}
  if(i===1){const q=(Land.roads&&Land.roads[0])||[...Array(80)].map((_,j)=>[8+j,8+j]);let e=q.findIndex(p=>Math.hypot(...p)>58);if(e<14)e=q.length-1;const p=q[e],o=q[Math.max(0,e-8)],l=Math.hypot(o[0]-p[0],o[1]-p[1])||1,d=[(o[0]-p[0])/l,(o[1]-p[1])/l];
    /* the side of the road the camera stands on: the one with open, higher ground */let sd=[-d[1],d[0]];if(ground(p[0]+sd[0]*6,p[1]+sd[1]*6)<ground(p[0]-sd[0]*6,p[1]-sd[1]*6)-1.5)sd=[-sd[0],-sd[1]];this.way={p,d};
    for(let j=0;j<8;j++)Land.clearFor({x:p[0]+sd[0]*j*.8+d[0]*(1.5+j*.9),z:p[1]+sd[1]*j*.8+d[1]*(1.5+j*.9)},2.4);
    const c=k=>hill(p[0]+sd[0]*(3.9-k*.5)+d[0]*(4.9+k*2.2),p[1]+sd[1]*(3.9-k*.5)+d[1]*(4.9+k*2.2),1.65),f=k=>hill(p[0]+d[0]*(.6+k*2.2),p[1]+d[1]*(.6+k*2.2),1.25);return[{hour:20.25,sec:14,a:c(0),b:c(1),la:f(0),lb:f(1),show:['road']}]}
  if(i===2)return[{hour:0,sec:16,a:L(.5,2.0,8.6),b:L(.25,1.75,5.3),la:L(0,1.15,-.6),lb:L(0,.98,-.6),show:fam,star:1}];
  if(i===3){const f=this.meadow=[at.x*.74+out[1]*13,at.z*.74-out[0]*13];Land.clearFor({x:f[0],z:f[1]},5.5);for(let j=1;j<6;j++)Land.clearFor({x:f[0]-out[0]*j*2.4,z:f[1]-out[1]*j*2.4},3.4);/* and open sky behind the angel */for(let j=1;j<7;j++)Land.clearFor({x:f[0]+out[0]*j*4.5,z:f[1]+out[1]*j*4.5},4+j*1.9);
    const h=(k,y)=>hill(f[0]-out[0]*k,f[1]-out[1]*k,y);return[{hour:.6,sec:11,a:h(10,2.1),b:h(8.6,1.9),la:h(-3,2.5),lb:h(-3,2.9),show:['field','angel','host']},{hour:1,sec:12,a:L(-.25,2.4,6.9),b:L(0,2.05,5.2),la:L(0,1.0,0),lb:L(0,1.0,0),show:[...fam,'visit'],star:1}]}
  if(i===4){const up=k=>V3(at.x*(1.02+k*.22),ground(at.x,at.z)+5+k*24,at.z*(1.02+k*.22));return[{hour:6.4,sec:20,a:L(3.2,2.6,8.5),b:up(1),la:L(0,1.5,0),lb:hill(0,0,1),show:fam,rise:1}]}
  return[{hour:20.8,sec:16,a:L(-.2,2.05,6.5),b:L(.1,1.9,5.3),la:L(.3,1.1,0),lb:L(.35,1.0,-.2),show:['seated','joseph','kings','ox','donkey'],star:1}]};
/* ---- playing them ---- */
const curtain=()=>$('#veil');
Birth.watch=function(){if(S.star.on===3)return Gospel.watch();if(this.on||!S.star.on)return;if(move)move=null;menu('');this.on=true;this.i=S.star.at;document.body.classList.add('scene');$('#wait').hidden=true;$('#scene').hidden=false;$('#scene').style.opacity=0;Land.follow=null;this.dim(()=>{App.mode='land';Land.goHome();sizeUp();this.start()})};
/* close the eyes, change what is there, and open them again */
Birth.dim=function(f){this.fade={k:0,f}};
Birth.start=function(){const b=BIRTH[this.i];tellScene(this.i);this.build();this.actors();Land.sync();this.list=this.shots(this.i);this.n=0;this.cut();$('#sceneT').textContent=b.t;$('#sceneQ').hidden=!b.q;if(b.q){$('#sceneQ span').textContent='“'+b.q+'”';$('#sceneQ cite').textContent=b.by}
  $('#bNext').textContent=this.i===4||this.i===5?'Return to the world':'Continue';$('#scene').style.opacity=1;writeWorld(true)};
Birth.cut=function(){const s=this.shot=this.list[this.n];this.k=0;for(const k in this.cast)this.cast[k].visible=s.show.includes(k);
  /* when the kings come, two years on, the manger stands aside */const later=s.show.includes('seated');this.manger.position.set(...(later?[-2.3,0,.1]:[0,0,-.1]));this.manger.rotation.y=later?1.2:0;this.cast.joseph.position.set(...(later?[-1.45,0,-1.05]:[1.45,0,-.75]));this.cast.joseph.rotation.y=later?.55:-.75;
  if(!this.star.parent||this.star.parent!==Land.scene)Land.scene.add(this.star);this.star.visible=!!s.star;Land.hour=s.hour;this.dark(!s.rise&&this.i>0)};
/* Shadows of the moon would also put out the lamplight, so they are left out of the lamplit scenes. */
Birth.dark=function(v){const c=Land.sunL.shadow.camera;c.far=v?1.01:400;c.updateProjectionMatrix()};
Birth.next=function(){if(Gospel.on)return Gospel.next();if(!this.on||this.fade)return;$('#scene').style.opacity=0;this.dim(()=>{if(S.star.on){this.i=S.star.at;this.start()}else this.end()})};
Birth.end=function(){this.on=false;document.body.classList.remove('scene');$('#scene').hidden=true;for(const k in this.cast)this.cast[k].visible=false;this.star.visible=false;this.lamp.intensity=this.fill.intensity=0;this.dark(false);Land.hour=null;Land.look.set(0,ground(0,0)+1.15,0);Land.free=null;Land.dist=26;Land.pitch=.3;sizeUp();render();writeWorld(true)};
/* a new world was begun while a scene was open */
Birth.stop=function(){Gospel.stop();this.on=false;this.fade=null;this.cast=null;this.world=null;document.body.classList.remove('scene');$('#scene').hidden=true;if(this.star)this.star.visible=false;this.dark(false);Land.hour=null};
const kneel=(g,t,hands)=>{const u=g.userData;u.b.position.y=-.46;u.b.rotation.x=.2;u.leg.forEach(l=>{l.rotation.x=-1.35;l.low.rotation.x=2.2});u.arm.forEach((a,j)=>{a.rotation.x=-.8;a.rotation.z=(j?-1:1)*-.12;a.low.rotation.x=hands?-1.35:-.7});u.head.rotation.x=.12+Math.sin(t*.7+u.ph)*.03};
Birth.frame=function(t,dt){
  /* while the world waits, and after nightfall, the star hangs over the cave */
  if(!this.on&&S.star.on&&S.star.on<3&&App.mode==='land'&&!Land.place&&!Land.away){this.build();this.actors();if(this.star.parent!==Land.scene)Land.scene.add(this.star);this.star.visible=true;this.hang(t,Land.cam)}else if(!this.on&&this.star&&(!S.star.on||S.star.on===3||Land.place||Land.away))this.star.visible=false;
  if(!this.on&&S.star.born&&this.world!==Land.world)this.build();
  if(this.fade){const f=this.fade;f.k+=dt/(calm?.2:.9);curtain().style.background='#000';curtain().style.opacity=f.k<1?f.k:Math.max(0,2-f.k);if(f.k>=1&&f.f){const g=f.f;f.f=null;g()}if(f.k>=2){this.fade=null;curtain().style.opacity=0;curtain().style.background=''}}
  if(!this.on||!this.shot)return;const s=this.shot,c=this.cast;this.k+=dt;const k=calm?1:ease(Math.min(1,this.k/s.sec)),far=innerWidth<innerHeight?(s.show.includes('mary')||s.show.includes('seated')?1.7:1.25):1;
  if(this.n<this.list.length-1&&this.k>s.sec&&!this.fade)this.dim(()=>{this.n++;this.cut()});
  const L=s.la.clone().lerp(s.lb,k),P=s.a.clone().lerp(s.b,k);if(s.rise)P.y=lerp(s.a.y,s.b.y,k*k);P.sub(L).multiplyScalar(far).add(L);P.y=Math.max(P.y,ground(P.x,P.z)+.6);
  const cam=Land.cam;cam.position.copy(P);/* leave room for the words at the foot of the screen */cam.lookAt(L.x,L.y-P.distanceTo(L)*.075,L.z);Land.sky.position.copy(P);Land.look.copy(L);Land.free=L;
  /* light from the manger, which flickers a little like a lamp */
  const lit=s.show.includes('babe')||s.show.includes('seated')||s.show.includes('visit');this.lamp.position.set(s.show.includes('seated')?0:.05,s.show.includes('seated')?1.75:1.15,s.show.includes('seated')?.7:.3);this.lamp.intensity=lit?(s.rise?.5:1.15)+Math.sin(t*7)*.03+Math.sin(t*11.3)*.03:0;this.fill.position.set(.6,2.3,3.4);this.fill.intensity=lit&&!s.rise?.62:0;
  if(this.star.visible)this.hang(t,cam);
  for(const q of['mary','joseph','salome','seated'])if(c[q].visible)c[q].head.rotation.x=.16+Math.sin(t*.6+q.length)*.025;
  if(c.road.visible){const w=this.way,z=Math.min(this.k,s.sec*1.6)*.2-1.2,x=w.p[0]+w.d[0]*z,y=w.p[1]+w.d[1]*z,r=c.road,ph=t*2.6;r.position.set(x,ground(x,y)+.07,y);r.rotation.y=Math.atan2(w.d[0],w.d[1]);r.donkey.legs.forEach((l,j)=>l.rotation.x=Math.sin(ph+(j%3?Math.PI:0))*.26);r.children.forEach((o,j)=>{if(j)o.position.y=(j===1?.98:0)+Math.abs(Math.sin(ph+j))*.02});this.lamp.intensity=0}
  if(c.field.visible){const f=this.meadow,o=this.at,n=Math.hypot(o.x,o.z),d=[o.x/n,o.z/n],y=ground(...f),rot=Math.atan2(-d[0],-d[1]);c.field.position.set(f[0],0,f[1]);c.field.rotation.y=rot;
    c.field.children.forEach((g,i)=>{const v=g.getWorldPosition(V3());g.position.y=ground(v.x,v.z);if(g.userData.b){const u=g.userData;u.head.rotation.x=-.5;if(i===1)kneel(g,t,true),u.head.rotation.x=-.6;else{const a=u.arm[i?0:1];a.rotation.x=-2.3+Math.sin(t*.9+i)*.05;a.low.rotation.x=-.75;u.b.rotation.x=-.08}}});
    const A=c.angel;A.position.set(f[0]+d[0]*5.2,y+3.1+Math.sin(t*.9)*.12,f[1]+d[1]*5.2);A.rotation.y=rot;A.wings.forEach((w,j)=>w.rotation.y=(j?-1:1)*(.18+Math.sin(t*1.7)*.16));
    c.host.position.set(f[0],y,f[1]);c.host.rotation.y=rot;for(const q of c.host.children){const u=q.userData,R1=[15,21,28][u.e],a=u.a*[.8,.95,1.05][u.e],r=Math.min(1,Math.max(0,(this.k-1.2-u.e*.9-Math.abs(u.a)*1.1)/1.6));q.position.set(Math.sin(a)*R1,[8.2,12.6,18.5][u.e]-Math.abs(u.a)*[2.6,3.2,4][u.e]+u.up+Math.sin(t*.8+u.o)*.25,-Math.cos(a)*R1);q.scale.set((3.9+u.e*.6)*u.s,(1.95+u.e*.3)*u.s,1);q.material.opacity=calm?1:r}
    /* light from the angel falls on the field */this.cave.worldToLocal(this.lamp.position.set(A.position.x-d[0]*1.6,A.position.y+.6,A.position.z-d[1]*1.6));this.lamp.intensity=1.5}
  /* a soft light on the travellers and the shepherds, from where you stand */if(c.road.visible||c.field.visible){const f=c.road.visible?c.road.position:c.field.position;const e=V3(P.x-f.x,0,P.z-f.z).setLength(c.road.visible?4.2:6.5);this.cave.worldToLocal(this.fill.position.set(f.x+e.x,ground(f.x,f.z)+2.9,f.z+e.z));this.fill.intensity=c.road.visible?1.25:.8}
  if(c.visit.visible)c.visit.children.forEach(g=>kneel(g,t,true))};
/* the star stands over the cave, far off, wherever you look from */
Birth.hang=function(t,cam){const a=this.at,n=Math.hypot(a.x,a.z),e=this.high,near=Math.hypot(cam.position.x-a.x,cam.position.z-a.z);const d=near<26?V3(a.x-cam.position.x,0,a.z-cam.position.z).normalize():V3(a.x/n,0,a.z/n);d.y=near<26?Math.max(.75,e):e;d.normalize();this.star.position.copy(cam.position).addScaledVector(d,900);const s=300*(1+Math.sin(t*1.3)*.02);this.star.scale.set(s,s,1);this.star.material.opacity=this.on?1:.35+.65*Land.skyU.uNight.value};
