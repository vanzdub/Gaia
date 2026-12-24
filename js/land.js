/* The valley: what you see once you come down through the clouds. Units are metres. */
const Land={scene:null,cam:null,yaw:.5,pitch:.2,dist:15,look:null,tod:.055,folk:new Map(),follow:null,G:{uT:{value:0},uSnow:{value:0},uAut:{value:0},uSpr:{value:0},uSum:{value:0},uDry:{value:0},uClear:{value:0},uLook:{value:new THREE.Vector3()},uRise:{value:99}}};
const C=h=>new THREE.Color(h);
const n2=(x,z,s)=>noise(x*s+50,7.3,z*s+50),f2=(x,z,s,o)=>{let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*n2(x,z,s);n+=a;a*=.5;s*=2.07}return t/n};
/* join shapes into one, each with its own colour */
function join(list){const p=[],n=[],c=[];for(const[g0,col,f]of list){const g=g0.index?g0.toNonIndexed():g0,P=g.attributes.position,N=g.attributes.normal,k=C(col);for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));const s=f?f(P.getX(i),P.getY(i),P.getZ(i)):1;c.push(k.r*s,k.g*s,k.b*s)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
function mat(o={},kind=''){const m=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o));const G=Land.G;
  m.customProgramCacheKey=()=>kind;m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
    s.vertexShader='uniform float uT,uClear;uniform vec3 uLook;varying float vUp,vKeep;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vUp=normal.y;vec4 w0=vec4(position,1.);
    #ifdef USE_INSTANCING
    w0=instanceMatrix*w0;
    #endif
    vW=(modelMatrix*w0).xyz;
    ${kind==='grass'?'float b=position.y*position.y*2.2;transformed.x+=b*(sin(uT*1.6+vW.x*.35+vW.z*.22)*.35+sin(uT*3.7+vW.x*1.3)*.1);':kind==='leaf'?`transformed.x+=max(position.y-1.5,0.)*.012*sin(uT*1.1+vW.x*.2);
    /* a tree that stands between the eye and what it looks at melts away as a whole */
    vec4 o0=vec4(0.,0.,0.,1.);
    #ifdef USE_INSTANCING
    o0=instanceMatrix*o0;
    #endif
    o0=modelMatrix*o0;vec2 eye=o0.xz-cameraPosition.xz,way=normalize(uLook.xz-cameraPosition.xz+vec2(1e-4));float far=length(eye),off=abs(eye.x*way.y-eye.y*way.x);
    vKeep=uClear<=0.?1.:min(max(max(smoothstep(.75,1.,far/uClear),smoothstep(5.,8.,off)),smoothstep(10.,16.,cameraPosition.y-o0.y)),smoothstep(3.,5.5,far+max(0.,cameraPosition.y-o0.y-6.)));vKeep=smoothstep(.42,.58,vKeep);`:''}`);
    s.fragmentShader=`uniform float uSnow,uAut,uSpr,uSum,uDry,uRise;varying float vUp;varying vec3 vW;${kind==='leaf'?'varying float vKeep;':''}float gh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    ${kind==='rise'?'if(vW.y>uRise)discard;':''}${kind==='leaf'?'if(vKeep<gh(floor(gl_FragCoord.xy)))discard;':''}float green=step(diffuseColor.r,diffuseColor.g);/* pines are bluer than the other trees, and stay as they are */float turns=${kind==='leaf'?'mix(.18,1.,step(diffuseColor.b*1.25,diffuseColor.r))':'1.'};
    ${kind==='ground'||kind==='road'?'float dn=gn(vW.xz*.55)*.5+gn(vW.xz*2.7)*.3+gn(vW.xz*11.)*.2;diffuseColor.rgb*=.72+dn*.56;':''}
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*${kind==='leaf'?'mix(mix(vec3(2.9,.72,.5),vec3(2.7,1.08,.42),smoothstep(.3,.5,gn(vW.xz*.13))),vec3(2.75,1.3,.35),smoothstep(.55,.72,gn(vW.xz*.13)))':'vec3(1.5,1.02,.7)'},green*turns*uAut);
    diffuseColor.rgb*=mix(vec3(1.),${kind==='leaf'?'vec3(1.08,1.12,.95)':'vec3(.86,1.03,.84)'},green*turns*uSpr);diffuseColor.rgb*=mix(vec3(1.),${kind==='leaf'?'vec3(.98,.95,.85)':'vec3(1.13,.97,.76)'},green*turns*uSum);${kind==='leaf'?'diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.98,.84,.88),vec3(.95,.66,.75),gn(vW.xz*.4+9.)),green*step(.5,turns)*uSpr*smoothstep(.5,.6,gn(vW.xz*.11+31.))*(.35+.5*smoothstep(.3,.7,gn(vW.xz*6.3+vW.y*vec2(5.1,-4.3)))));':''}diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.75,1.2,.72),green*uDry);
    ${kind==='plain'||kind==='road'?'':`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.98),uSnow*smoothstep(${kind==='leaf'?'.05,.75':kind==='grass'?'-.2,3.4':'.35,.85'},vUp${kind==='ground'?'+gn(vW.xz*.3)*.4-.2':''})*step(.6,vW.y));`}`);if(kind==='grass')s.fragmentShader=s.fragmentShader.split('gl_FrontFacing').join('true')};return m}
const shadow=(m,a=true,b=true)=>{m.castShadow=a;m.receiveShadow=b;return m};
/* pad is how far a plant must stand from a new building before it is cleared away */
function scatter(geo,m,list,cast=true,pad=.3){const I=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.rotation.set(a.tx||0,a.r||0,0);o.scale.set(a.s,a.s*(a.h||1),a.s);o.updateMatrix();I.setMatrixAt(i,o.matrix);if(a.c)I.setColorAt(i,a.c)});I.frustumCulled=false;Land.plants.push([I,list,pad]);Land.world.add(shadow(I,cast,true));return I}
const Vert={};
Land.init=function(){const sc=this.scene=new THREE.Scene();sc.fog=new THREE.FogExp2(0xbcd0dc,.0017);this.cam=new THREE.PerspectiveCamera(42,1,.2,2500);this.look=V3(0,3.2,0);
  this.hemi=new THREE.HemisphereLight(0xbfd8ff,0x6a6a3c,.6);sc.add(this.hemi);const s=this.sunL=new THREE.DirectionalLight(0xffffff,1);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:400});s.shadow.bias=-.0006;s.shadow.normalBias=.06;sc.add(s,s.target);
  this.skyU={uSun:{value:V3(0,1,0)},uZen:{value:C(0)},uHor:{value:C(0)},uGlow:{value:C(0)},uNight:{value:0},uT:this.G.uT,uGrey:{value:0},uSign:{value:0}};
  this.sky=new THREE.Mesh(new THREE.SphereGeometry(1800,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:this.skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 uSun,uZen,uHor,uGlow;uniform float uNight,uT,uGrey,uSign;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,t=0.;for(int i=0;i<6;i++){t+=a*n(p);p=p*2.03+7.;a*=.5;}return t;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,uSun),0.);vec3 c=mix(uHor,uZen,pow(y,.48));c+=uGlow*(pow(s,6.)*.32+pow(s,48.)*.45)*(1.-uGrey);c+=vec3(1.,.93,.78)*smoothstep(.99955,.9998,dot(v,uSun))*(1.-uGrey);
  vec3 g=floor(v*240.);float st=step(.9972,h(g.xy+g.z*1.7));c+=st*uNight*(.4+.6*h(g.yz))*smoothstep(.02,.25,v.y)*(1.-uGrey);
  vec3 mo=normalize(vec3(-.35,.52,-.8));float m=dot(v,mo);c+=uNight*(vec3(.95,.95,.88)*smoothstep(.99935,.9995,m)+vec3(.3,.35,.5)*pow(max(m,0.),180.)*.5);
  if(v.y>.01){vec2 q=v.xz/(v.y+.12);float k=fb(q*1.15+uT*.004),k2=fb(q*1.15+uT*.004+uSun.xz*.09);float a=smoothstep(.50-uGrey*.35,.78,k)*smoothstep(.01,.16,v.y);vec3 cc=mix(uHor*1.02+uGlow*.22,uZen*.75+uHor*.25,clamp((k2-k)*3.+.35,0.,1.));cc=mix(cc,vec3(dot(cc,vec3(.33)))*.72,uGrey);c=mix(c,cc,a*(.88-.55*uNight));}
  if(uSign>0.){vec2 q=vec2(v.x-.12+(v.y-.38)*.9,v.y-.38);float hd=exp(-length(vec2(v.x-.12,v.y-.38))*70.);float tl=exp(-abs(q.x)*(26.-clamp(q.y,0.,.4)*40.))*smoothstep(0.,.03,q.y)*exp(-q.y*5.);c+=uSign*step(v.z,0.)*(vec3(.95,1.,1.)*hd*2.+vec3(.55,.8,1.)*tl*.9);}
  gl_FragColor=vec4(c,1.);}`}));this.sky.frustumCulled=false;sc.add(this.sky);
  this.fireL=new THREE.PointLight(0xff8a3c,0,26,1.6);sc.add(this.fireL);
  /* rain */const rp=[];for(let i=0;i<5000;i++){const x=(R()-.5)*60,y=R()*30,z=(R()-.5)*60;rp.push(x,y,z,x+.03,y+.7,z)}const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));this.rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xcfe0ee,transparent:true,opacity:.28,fog:false}));this.rain.frustumCulled=false;this.rain.visible=false;sc.add(this.rain)};
/* A town takes a while to make: half a second and more. So it is made in steps. Each `yield` is a place to stop until the next picture has been drawn.
   build() takes all steps at once; js/travel.js takes a few at a time when you come near a town. */
Land.build=function(keep){this.job=null;this.stale=false;for(const _ of this.raise(keep));};
Land.raise=function*(keep){if(!keep){Org.x=Org.z=0;this.place=0;this.away=false;this.trip=null;this.placeKey='';this.visit=null;this.setPlaces()}if(this.world){this.scene.remove(this.world);this.world.traverse(o=>o.geometry&&o.geometry.dispose())}
  const W=this.world=new THREE.Group();this.scene.add(W);this.folk.clear();this.follow=null;this.key='';this.ballAt=null;this.ball=null;this.plants=[];this.cleared=new Set();this.world.visible=!this.job;this.plots=plotTown();yield;
  /* terrain: finer near the camp */
  const N=innerWidth<700?220:300,g=new THREE.PlaneGeometry(2,2,N,N);g.rotateX(-Math.PI/2);const P=g.attributes.position,col=[],w=t=>Math.sign(t)*(Math.abs(t)*140+Math.pow(Math.abs(t),3)*(CORE-140));
  for(let i=0;i<P.count;i++){const x=w(P.getX(i)),z=w(P.getZ(i));P.setXYZ(i,x,ground(x,z),z);if(i%4e3===3999)yield}g.computeVertexNormals();yield;
  for(let i=0;i<P.count;i++){const k=this.tint(P.getX(i),P.getY(i),P.getZ(i),g.attributes.normal.getY(i));col.push(k.r,k.g,k.b);if(i%9e3===8999)yield}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));this.soilMesh=shadow(new THREE.Mesh(g,mat({},'ground')),false,true);W.add(this.soilMesh);
  /* lake */
  const sk=this.skyU;this.watU={uT:this.G.uT,uSun:sk.uSun,uHor:sk.uHor,uZen:sk.uZen,uGlow:sk.uGlow,uFog:{value:this.scene.fog.color},uL:{value:1},uSnow:this.G.uSnow,uFlood:{value:0}};
  this.lake=new THREE.ShaderMaterial({transparent:true,uniforms:this.watU,vertexShader:'attribute float dp;uniform float uFlood;varying float d;varying vec3 w;void main(){d=dp+uFlood;w=(modelMatrix*vec4(position,1.)).xyz;w.y+=uFlood;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying float d;varying vec3 w;uniform float uT,uL,uSnow;uniform vec3 uSun,uHor,uZen,uGlow,uFog;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float H(vec2 p){return n(p*.35+uT*vec2(.22,.3))*.6+n(p*1.1-uT*vec2(.4,.25))*.26+n(p*3.1+uT*vec2(.6,-.5))*.1;}
  void main(){if(d<-.05)discard;vec3 v=cameraPosition-w;float L=length(v);v/=L;float e=.12,q=H(w.xz),fd=1./(1.+L*.03);vec3 N=normalize(vec3((q-H(w.xz+vec2(e,0)))/e*.30*fd,1.,(q-H(w.xz+vec2(0,e)))/e*.30*fd));
  float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);vec3 r=reflect(-v,N);vec3 sky=mix(uHor,uZen,pow(max(r.y,0.),.5))+uGlow*pow(max(dot(r,uSun),0.),8.)*.35;
  vec3 c=mix(mix(vec3(.10,.36,.36),vec3(.02,.13,.19),smoothstep(0.,5.,d))*uL,sky,clamp(f+.08,0.,1.));c+=uGlow*pow(max(dot(r,uSun),0.),260.)*2.2*step(0.,uSun.y);
  float foam=smoothstep(.32,.0,d+.16*sin(uT*.9+w.x*.25+n(w.xz)*5.))*.55*n(w.xz*3.);c=mix(c,vec3(.95)*uL,foam);c=mix(c,vec3(.78,.86,.92)*uL,uSnow*.45*smoothstep(3.,.5,d));
  c=mix(c,uFog,1.-exp(-L*L*.0017*.0017));gl_FragColor=vec4(c,clamp(.30+d*.55+f,0.,.97));}`});{const n=170,s=CORE*2/n,H=new Float32Array((n+1)*(n+1));for(let j=0;j<=n;j++){for(let i=0;i<=n;i++)H[j*(n+1)+i]=ground(-CORE+i*s,-CORE+j*s);if(j%24===23)yield}
    const m=this.water(CORE*2,n,-CORE,-CORE,(x,z)=>H[Math.round((z+CORE)/s)*(n+1)+Math.round((x+CORE)/s)],true);if(m)W.add(m);yield}
  /* plants */
  const blob=(r,x,y,z,s=1)=>{const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+(noise(a*2.2/r+x*9+30,b*2.2/r+30,c*2.2/r+z*9+30)-.5)*.55;p.setXYZ(i,a*k+x,b*k*s+y,c*k+z);const l=Math.hypot(a,b,c),w=(k-1)*.9;g.attributes.normal.setXYZ(i,a/l,b/l+w,c/l)}return g};
  const shade=(lo,hi)=>(x,y)=>.55+.6*sstep(lo,hi,y),trunk=(a,b,h,y)=>new THREE.CylinderGeometry(a,b,h,7).translate(0,y,0);
  const oak=join([[trunk(.13,.3,3,1.4),0x6b5140],[blob(1.5,0,4.1,0,.85),0x4f7a2c,shade(2.6,5.6)],[blob(1.15,1.2,3.4,.3,.8),0x4a7429,shade(2.4,4.6)],[blob(1.1,-1.1,3.5,-.4,.8),0x557f30,shade(2.4,4.7)],[blob(1,.1,3.3,1.15,.8),0x5a8433,shade(2.3,4.4)],[blob(1,-.2,3.4,-1.2,.8),0x466f28,shade(2.3,4.5)]]);
  const pine=join([[trunk(.1,.24,2.2,1),0x5e4636],...[0,1,2,3,4,5].map(i=>{const g=new THREE.ConeGeometry(1.75-i*.27,1.9-i*.12,11,2);const p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<-.6){const a=Math.atan2(p.getZ(j),p.getX(j)),q=1+.16*Math.sin(a*5+i);p.setXYZ(j,p.getX(j)*q,p.getY(j)-.18*Math.sin(a*5+i),p.getZ(j)*q)}g.translate(0,2+i*.92,0);g.computeVertexNormals();return[g,[0x2c5130,0x31592f,0x2a4d30][i%3],(x,y,z)=>.5+.75*sstep(1.6-i*.27,.2,Math.hypot(x,z))*.35+.3*sstep(1,7,y)]})]);
  yield;
  const spots=(n,rmin,rmax,ok)=>{const o=[];for(let i=0;i<n*8&&o.length<n;i++){const a=R()*6.283,r=rmin+(rmax-rmin)*Math.sqrt(R()),x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y>1.3&&ok(x,y,z,r))o.push({x,y:y-.05,z,r:R()*6.28,s:1})}return o};
  const wood=(x,z)=>f2(x+400,z,.02,3);
  const view=(x,z)=>!(z<0&&Math.abs(x)<9-z*.35)&&!(z>0&&z<40&&Math.abs(x-z*.5)<9);
  const naz=S.guest===NAZ;scatter(naz?SHAPE.olive():oak,mat({},'leaf'),naz?this.plots.olives.map(o=>({...o,y:ground(o.x,o.z)-.05})):spots(170,15,190,(x,y,z,r)=>wood(x,z)>.49&&y<26&&(r>75||view(x,z))).map(o=>({...o,s:1+R()*.9})),true,2.4);yield;
  scatter(pine,mat({},'leaf'),spots(naz?260:900,naz?150:26,430,(x,y,z,r)=>Math.max(Math.abs(x),Math.abs(z))<CORE&&wood(z,x)>.45&&y<74&&(r>75||view(x,z))).map(o=>({...o,s:.9+R()*1.3,h:.9+R()*.4})),true,2);yield;
  const rg=new THREE.IcosahedronGeometry(.5,1),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const a=rp.getX(i),b=rp.getY(i),c=rp.getZ(i),k=.75+noise(a*3+9,b*3+9,c*3+9)*.6;rp.setXYZ(i,a*k*1.3,b*k*.8,c*k)}rg.computeVertexNormals();
  const stone=join([[rg,0x8b857a]]);scatter(stone,mat({},'rock'),spots(260,7,220,()=>true).map(o=>({...o,s:.4+Math.pow(R(),4)*4})),true,1.6);yield;
  const berry=[];for(let i=0;i<22;i++){const a=i*2.4,r=.62;berry.push([new THREE.SphereGeometry(.055,6,5).translate(Math.cos(a)*r*Math.cos(i*.13-.4),.55+Math.sin(i*.6)*.35,Math.sin(a)*r),0x3d4b9a])}
  this.bushes=spots(34,9,48,(x,y,z)=>true);scatter(join([[blob(.62,0,.45,0,.85),0x3f6a2c,shade(0,1)],[blob(.42,.45,.35,.2,.85),0x4a7631,shade(0,.8)],...berry]),mat({},'leaf'),this.bushes.map(o=>({...o,s:.8+R()*.6})));
  yield;
  /* grass */
  const bl=[],bn=[],bc=[];for(let j=0;j<3;j++){const a=j*2.1,cx=Math.cos(a),sx=Math.sin(a),L=j*.12,q=[[-.022,0],[.022,0],[-.014,.26],[.022,0],[.014,.26],[-.014,.26],[-.014,.26],[.014,.26],[.03,.52-L]];for(const[x,y]of q){bl.push(x*cx+cx*j*.05,y,x*sx+sx*.08+y*y*.35*sx);bn.push(0,1,0);const s=.5+y*1.25;bc.push(s,s,s*.92)}}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bl,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(bn,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));
  const gn=innerWidth<700?14000:42000,gl=[];for(let i=0;i<gn;i++){if(i%7e3===6999)yield;const a=R()*6.283,r=1.8+Math.pow(R(),.72)*62,x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y<1.35||naz&&R()<.45)continue;const v=f2(x,z,.03,3),t=sstep(2,4.5,r+(v-.5)*3);if(R()>t)continue;gl.push({x,y:y-.03,z,r:R()*6.28,s:.55+R()*.75+v*.4,c:C(naz?0x9aa055:0x7f9f45).lerp(C(naz?0xc9b674:0xb0b257),sstep(.35,.65,v)*.8+R()*.2)})}
  const bp=mat({side:THREE.DoubleSide},'grass');scatter(bg,bp,gl,false);yield;this.trees={oak,pine,rock:stone,blade:bg,bladePaint:bp};
  const pet=join([[new THREE.OctahedronGeometry(.055,0).translate(0,.36,0),0xffffff],[new THREE.CylinderGeometry(.006,.008,.36,3).translate(0,.18,0),0x66803a]]);
  const fc=[0xf6f1e4,0xf0c64a,0xc98bd0,0xe87f68].map(C);this.flowers=scatter(pet,mat({},'plain'),spots(900,4,55,(x,y,z)=>f2(x+90,z,.05,2)>.52).map(o=>({...o,s:.8+R()*.7,c:fc[Math.floor(n2(o.x,o.z,.08)*3.99)]})),false);
  yield;this.wake(W);yield;
  const bw=new THREE.BufferGeometry();bw.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.12,0,0,-.12,.55,0,-.05,0,0,-.12,0,0,.12,-.55,0,-.05],3));this.birds=[...Array(11)].map((_,i)=>{const m=new THREE.Mesh(bw.clone(),new THREE.MeshBasicMaterial({color:0x2c2f36,side:THREE.DoubleSide}));m.userData.i=i;W.add(m);return m});
  this.camp=new THREE.Group();W.add(this.camp);this.wildStart(keep)};
/* ---- the town ---- */
const Paint={};const paint=k=>Paint[k]||(Paint[k]=mat({},k));
/* where everything will stand. Worked out from the seed alone, so nothing moves when you come back. */
function plotTown(){const used=[[0,0,6.5]],lane=(x,z,r)=>z<-16&&Math.abs(x-z*.45)<4+r;
  const fits=(x,z,r,steep)=>{const h=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>ground(x+a,z+b)),lo=Math.min(...h);return lo>1.3&&Math.max(...h)-lo<r*steep&&!lane(x,z,r)&&!used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+r)};
  const put=(x,z,r)=>{for(const steep of[.35,.6,1.2])for(let i=0;i<500;i++){const a=i*2.4,d=Math.sqrt(i)*1.7,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(fits(X,Z,r,steep)){used.push([X,Z,r]);return{x:X,z:Z,r}}}return{x,z,r}};
  const home=[],field=[{x:-12.7,z:11,r:6}];
  /* the first twelve huts and the first field keep the places they have always had */
  const naz=S.guest===NAZ;for(let i=0;i<12&&!naz;i++){const a=.5+i*.62+(i>4?.3:0),r=9.5+(i%2)*3.2+(i>5?5:0),x=Math.cos(a)*r,z=Math.sin(a)*r;home.push({x,z,r:2.6});used.push([x,z,2.6])}used.push([-12.7,11,6]);
  const P={home,field,well:put(7.5,-3,1.7),market:put(-17,-7,4.6),granary:put(16,-14,2.8),workshop:put(-24,0,4.4),hall:put(22,10,6.6),pen:put(-14,24,4)};
  for(let i=1;i<8;i++)field.push(put(-28-(i%3)*12,14+Math.floor(i/3)*13,5.6));
  if(naz)home.push(...hillHomes(put));else for(let i=12;i<HOMES;i++){const a=i*2.4,r=19+Math.sqrt(i-11)*5;home.push(put(Math.cos(a)*r,Math.sin(a)*r,2.9))}
  let z=-15;while(z>-95&&ground(-24,z)>.35)z-=.5;P.docks={x:-24,z:z+1.5,r:2,turn:0};
  /* newer buildings take what ground is left, so nothing older moves */
  P.shrine={...put(-30,-14,5.5),r:3.2};plotLater(P,put,used);P.lean=put(-4,-6,1.7);if(S.guest===NAZ)plotNazareth(P,put);return P}
const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),pole=(r,h,x,y,z)=>new THREE.CylinderGeometry(r,r*1.15,h,6).translate(x,y,z);
/* a pitched roof with its ridge along z */
function gable(w,h,d,y,x=0){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(x,y,-d/2)}
const rough=(k,s=4)=>(x,y,z)=>k+.4*noise(x*s+50,y*s+50,z*s+50);
/* every building faces +x, and is turned to face the fire */
const SHAPE={
  /* two forked poles, a branch across, and more branches with leaves leaning on it */
  lean:()=>join([...[-1.25,1.25].map(z=>[pole(.05,1.7,.75,.7,z),0x6b5140]),[new THREE.CylinderGeometry(.05,.05,2.9,6).rotateX(1.571).translate(.75,1.5,0),0x7a6148],...[...Array(13).keys()].map(i=>[new THREE.CylinderGeometry(.035,.05,2.9,5).rotateZ(-.92+(i%3)*.03).translate(-.32,.64,-1.2+i*.2),i%2?0x7d6248:0x6a5138]),...[...Array(26).keys()].map(i=>{const k=(i%5)/4.6+.06;return[new THREE.SphereGeometry(.38,6,4).scale(1.15,.3,.95).rotateZ(.65).translate(-1.2+k*1.88,.02+k*1.45,-1.15+((i*7)%13)*.19),[0x5a7a34,0x6f8a3c,0x7f7a3a][i%3]]})]),
  home:()=>join([[lathe([[1.9,-.6],[1.9,0],[1.75,.7],[1.2,1.7],[.3,2.7],[0,2.85]],18),0xb3945a,(x,y,z)=>.62+.5*noise(Math.atan2(z,x)*16+50,y*1.5+9,5)],[new THREE.SphereGeometry(.62,12,8).scale(.5,1.25,1).translate(1.62,.35,0),0x2a1f17]]),
  brick:()=>join([[box(3.5,1.4,4.2,0,-.55),0x857c70],[new THREE.BoxGeometry(3.1,2.2,3.8,6,6,6).translate(0,1.2,0),0xb0694a,rough(.72)],[gable(4,1.5,4.4,2.25),0x7a5038,rough(.7,2)],[box(.1,1.65,.85,1.55,.95),0x3a281c],[box(.08,.6,.6,1.56,1.45,1.25),0x2a2320],[box(.08,.6,.6,1.56,1.45,-1.25),0x2a2320],[box(.5,1.5,.5,-.8,3.1,1.1),0x8f5a43]]),
  well:()=>join([[new THREE.CylinderGeometry(.95,1.05,1.5,14,1,true).translate(0,.1,0),0x8b857a,rough(.7)],[new THREE.TorusGeometry(.95,.13,6,16).rotateX(1.571).translate(0,.86,0),0x9a9488],[new THREE.CircleGeometry(.9,14).rotateX(-1.571).translate(0,.55,0),0x16303a],[pole(.06,2.2,0,1.2,.95),0x6b5140],[pole(.06,2.2,0,1.2,-.95),0x6b5140],[gable(1.5,.6,2.5,2.2),0x9a7c48],[new THREE.CylinderGeometry(.07,.07,1.9,6).rotateX(1.571).translate(0,1.75,0),0x5e4636],[new THREE.CylinderGeometry(.16,.12,.28,8).translate(0,1.2,.1),0x7a5b3c]]),
  granary:()=>join([...[0,1,2,3,4,5].map(i=>[pole(.13,1.9,Math.cos(i*1.047)*1.4,.1,Math.sin(i*1.047)*1.4),0x5e4636]),[new THREE.CylinderGeometry(1.95,1.95,.16,18).translate(0,1.05,0),0x6b5140],[new THREE.CylinderGeometry(1.85,1.7,2,18,4).translate(0,2.1,0),0xc1a06a,rough(.72)],[new THREE.ConeGeometry(2.5,1.7,18,3).translate(0,3.9,0),0xa98a4c,rough(.65)],[box(.1,1,.7,1.8,2,0),0x3a281c],[box(.07,2,.07,2.3,.75,.28).rotateZ(.12),0x6b5140],[box(.07,2,.07,2.3,.75,-.28).rotateZ(.12),0x6b5140]]),
  workshop:()=>join([[box(4.4,1.2,7,0,-.5),0x857c70],[box(.25,2.4,6.6,-1.9,1.3),0xa98b63,rough(.7)],...[-3.1,0,3.1].map(z=>[pole(.12,2.4,1.9,1.3,z),0x5e4636]),[gable(5,1.5,7.4,2.45),0x8a6d3c,rough(.65,2)],[box(.9,.12,2.4,.6,.95,1.4),0x7a5b3c],[box(.1,.8,.1,.3,.5,.4),0x5e4636],[box(.1,.8,.1,.9,.5,2.4),0x5e4636],[new THREE.SphereGeometry(.85,12,8,0,6.284,0,1.571).translate(-.4,.1,-1.9),0xa2603f],[new THREE.SphereGeometry(.3,8,6).translate(.35,.35,-1.9),0x1c1310],[lathe([[0,0],[.14,.02],[.24,.22],[.12,.5],[.15,.56]]).translate(.6,1.0,.8),0xa85f3c],[lathe([[0,0],[.14,.02],[.24,.22],[.12,.5],[.15,.56]]).translate(.6,1.0,1.7),0xb9744c]]),
  market:()=>join([[0,-2.6,0xc25b42],[2.4,1.6,0xd8b04a],[-2.6,.6,0x4f7f8c],[0,3.2,0xe6dcc4]].flatMap(([x,z,c])=>[...[[-.9,-.8],[.9,-.8],[-.9,.8],[.9,.8]].map(([a,b])=>[pole(.05,2.5,x+a,.95,z+b),0x6b5140]),[box(2.2,.07,2,0,0,0).rotateZ(-.16).translate(x,2.2,z),c],[box(1.6,.1,.7,x,.85,z),0x7a5b3c],[box(.1,1.1,.6,x-.6,.3,z),0x5e4636],[box(.1,1.1,.6,x+.6,.3,z),0x5e4636],[new THREE.SphereGeometry(.17,7,5).translate(x-.3,1,z),0xb8452f],[new THREE.SphereGeometry(.2,7,5).translate(x+.3,1,z),0xc79a3c]])),
  hall:()=>join([[box(6.6,1.6,11.4,0,-.5),0x857c70],[new THREE.BoxGeometry(5.8,2.8,10.6,8,5,12).translate(0,1.6,0),0x8a6848,rough(.7)],[gable(7.6,3.3,12,2.9),0x8f7040,rough(.65,2)],[box(.14,2.2,1.7,2.95,1.35),0x2f2018],...[-4.6,-2.6,2.6,4.6].map(z=>[pole(.16,3,3.3,1.5,z),0x5e4636]),...[-3.6,3.6].map(z=>[box(.08,.7,.8,2.92,1.8,z),0x2a2320])]),
  docks:()=>join([[box(2,.12,15,0,.62,-6.5),0x8a6d4c,rough(.75,2)],...[0,1,2,3,4].flatMap(i=>[-.95,.95].map(x=>[pole(.1,5,x,-1.4,-.5-i*3.1),0x5e4636]))]),
  pen:()=>join([...Array(14).keys()].flatMap(i=>{const a=i*.449,b=a+.449,x=Math.cos(a)*3.4,z=Math.sin(a)*3.4,m=Math.cos(.2245)*3.4;return[[pole(.06,1.5,x,.35,z),0x6b5140],...(i===3?[]:[.45,.85].map(y=>[box(.06,.07,1.54,0,0,0).rotateY(-(a+b)/2).translate(Math.cos((a+b)/2)*m,y,Math.sin((a+b)/2)*m),0x7d6248]))]})),
  goat:()=>join([[new THREE.SphereGeometry(.24,10,7).scale(1.6,.95,.85).translate(0,.62,0),0xe4dccb],[new THREE.SphereGeometry(.11,8,6).scale(1.5,.95,.8).translate(.5,.86,0),0xd2c6b0],...[[.22,.1],[.22,-.1],[-.22,.1],[-.22,-.1]].map(([x,z])=>[pole(.03,.5,x,.25,z),0x8d8271]),...[.05,-.05].map(z=>[new THREE.ConeGeometry(.025,.18,5).rotateZ(.5).translate(.42,1.02,z),0x5b5146])]),
  boat:()=>join([[new THREE.SphereGeometry(1,14,6,0,6.284,1.571,1.571).scale(.5,.45,1.7),0x7a5636,rough(.75,3)],[box(.85,.05,.25,0,-.06,.5),0x5e4636],[box(.85,.05,.25,0,-.06,-.5),0x5e4636]]),
  shrine:()=>join([[new THREE.CylinderGeometry(2.7,2.9,1.3,20).translate(0,-.35,0),0x9a9488,rough(.7)],[new THREE.CylinderGeometry(2.2,2.3,.3,20).translate(0,.42,0),0xaaa498,rough(.75)],...[0,1,2,3,4,5,6,7].filter(i=>i).map(i=>[pole(.1,2.3,Math.cos(i*.785)*1.85,1.7,Math.sin(i*.785)*1.85),0xe0d6c0]),[new THREE.CylinderGeometry(2.15,2.15,.14,20).translate(0,2.85,0),0xb0563c],[new THREE.ConeGeometry(2.7,1.7,20,3).translate(0,3.75,0),0x9a7c48,rough(.65)],[new THREE.CylinderGeometry(.32,.45,.8,9).translate(0,.95,0),0x8b857a,rough(.7)],[lathe([[0,0],[.3,.03],[.42,.2],[.36,.2]]).translate(0,1.35,0),0xa85f3c]]),
  post:()=>join([[pole(.07,2.2,0,.9,0),0x5e4636],[box(1.1,.24,.06,.4,1.75,0),0x9a7c52],[box(.9,.22,.06,-.3,1.42,0).rotateY(.5),0x8a6d44]]),
  genna:()=>join([[new THREE.CylinderGeometry(.018,.022,.95,6).rotateX(2.2).translate(0,-.28,.38),0x8a5f38],[new THREE.CylinderGeometry(.022,.03,.26,6).rotateX(1.25).translate(0,-.53,.86),0x7a5230]]),
  mallet:()=>join([[new THREE.CylinderGeometry(.016,.02,.42,6).rotateX(1.571).translate(0,0,.16),0x7a5b3c],[box(.09,.17,.09,0,0,.36),0x8b857a]]),
  spear:()=>join([[new THREE.CylinderGeometry(.013,.016,1.8,6),0x7a5b3c],[new THREE.ConeGeometry(.035,.2,5).translate(0,.98,0),0x6f7378]]),
  rod:()=>join([[new THREE.CylinderGeometry(.007,.017,2.5,5).translate(0,1.1,0),0x8a6d44]]),
  log:()=>join([[new THREE.CylinderGeometry(.09,.1,1.9,8).rotateX(1.571),0x7a5a3e]]),
  meat:()=>join([[new THREE.SphereGeometry(.1,9,7).scale(.95,.9,1.9),0x9a4a3a],[new THREE.CylinderGeometry(.018,.022,.24,6).rotateX(1.571).translate(0,0,.27),0xe8dfcc]]),
  sack:()=>join([[new THREE.SphereGeometry(.2,9,7).scale(1,1.25,.85),0xb39a6c,rough(.75,6)]]),
  pot:()=>join([[lathe([[0,0],[.1,.015],[.17,.13],[.14,.26],[.08,.31],[.11,.35]]),0xa85f3c]]),
  skin:()=>join([[new THREE.SphereGeometry(.13,9,7).scale(1,1.45,.8),0x7a5636,rough(.8,6)],[new THREE.CylinderGeometry(.03,.045,.1,6).translate(0,.2,0),0x5a3d26]]),
  fish:()=>join([[new THREE.SphereGeometry(.07,9,7).scale(.55,2.5,1),0x8fa3a8],[new THREE.ConeGeometry(.07,.12,4).scale(.4,1,1).translate(0,-.2,0),0x75898f]]),
  frame:()=>join([...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>[pole(.035,1.3,x,.5,z),0x7a6148]),...[-1,1].flatMap(k=>[[box(2,.05,.05,0,1.05,k),0x8a7050],[box(.05,.05,2,k,1.05,0),0x8a7050]])]),
  logs:()=>join([0,1,2,3,4,5].map(i=>[new THREE.CylinderGeometry(.13,.13,2.2,7).rotateX(1.571).translate((i%3)*.28+(i>2?.14:0),.13+(i>2?.23:0),0),0x7a5a3e]))};
const Shape={};const shape=k=>Shape[k]||(Shape[k]=SHAPE[k]());
/* the plants by the square of ground they stand on, so that clearing a spot looks only at what grows there and not at all fifty thousand of them */
const BED=6,BEDS=150;
function plantGrid(list){const first=new Int32Array(BEDS*BEDS).fill(-1),next=new Int32Array(list.length),at=v=>clamp(Math.floor(v/BED)+BEDS/2,0,BEDS-1);list.forEach((o,i)=>{const k=at(o.x)*BEDS+at(o.z);next[i]=first[k];first[k]=i});return{first,next}}
/* fell the trees and cut the grass where something is about to stand */
Land.clearFor=function(a,r){const k=a.x.toFixed(1)+a.z.toFixed(1);if(this.cleared.has(k))return;this.cleared.add(k);this.setBare(a.x,a.z,r);if(Math.max(Math.abs(a.x),Math.abs(a.z))>CORE+20)return;const none=new THREE.Matrix4().makeScale(0,0,0);
  for(const p of this.plants){const[I,list,pad]=p,g=p.grid||(p.grid=plantGrid(list)),w=r+pad,lo=v=>clamp(Math.floor((v-w)/BED)+BEDS/2,0,BEDS-1),hi=v=>clamp(Math.floor((v+w)/BED)+BEDS/2,0,BEDS-1);let hit=false;
    for(let u=lo(a.x);u<=hi(a.x);u++)for(let v=lo(a.z);v<=hi(a.z);v++)for(let i=g.first[u*BEDS+v];i>=0;i=g.next[i])if(Math.hypot(list[i].x-a.x,list[i].z-a.z)<w){I.setMatrixAt(i,none);hit=true}if(hit)I.instanceMatrix.needsUpdate=true}
  this.bushes=this.bushes.filter(o=>Math.hypot(o.x-a.x,o.z-a.z)>r+.4)};
Land.drawTown=function(){for(const _ of this.raiseTown());};
Land.raiseTown=function*(){const b=S.built,s=S.site,stage=s?Math.min(3,Math.floor(s.done/s.need*4)):0,far=s&&s.k==='road'?Math.min(11,Math.floor(s.done/s.need*12)):0,key=[...Object.values(b),far,S.towns.map(t=>t.id+'-'+t.road).join('/'),s&&s.k,stage,has('fire'),has('drying'),has('pottery'),has('herding'),has('wheel'),S.shops.map(x=>x.slot+x.kind).join('/'),this.cityKey()].join();if(key===this.key)return;this.key=key;
  const c=this.camp,P=this.plots;for(const m of[...c.children]){c.remove(m);if(m.isInstancedMesh)m.dispose();else if(m.userData.own)m.geometry.dispose();if(m.isSprite)m.material.dispose()}this.flames=null;this.smoke=[];this.rising=null;this.boats=[];this.goats=[];this.solid=has('fire')?[[0,0,.85]]:[];
  const turn=a=>a.turn!=null?a.turn:Math.atan2(a.z,-a.x),at=(m,x,z,r=0)=>{m.position.set(x,ground(x,z),z);m.rotation.y=r;c.add(shadow(m));return m},own=l=>{const m=new THREE.Mesh(join(l),paint('plain'));m.userData.own=1;return m};
  const many=(k,list,m=paint('rock'))=>{if(!list.length)return;const I=new THREE.InstancedMesh(k.isBufferGeometry?k:shape(k),m,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a.x,ground(a.x,a.z),a.z);o.rotation.y=turn(a);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;c.add(m===this.glow?I:shadow(I))};
  const one=(k,a)=>{this.clearFor(a,a.r);if(a.r>2)this.solid.push([a.x,a.z,a.r*.82]);const m=at(new THREE.Mesh(shape(k),paint('rock')),a.x,a.z,turn(a));return m};
  if(has('fire')){const l=[];for(let i=0;i<9;i++){const a=i*.698;l.push([new THREE.DodecahedronGeometry(.15,0).translate(Math.cos(a)*.55,.05,Math.sin(a)*.55),0x7d776d])}for(let i=0;i<4;i++)l.push([new THREE.CylinderGeometry(.05,.06,.8,6).rotateZ(1.2).rotateY(i*1.57).translate(0,.14,0),0x3b2a1e]);at(own(l),0,0);
    this.flames=[...Array(12)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:i%3?0xff7a22:0xffc04d,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.userData.o=i/12;c.add(s);return s})}
  if(has('drying')){const l=[-1,1].map(s=>[new THREE.CylinderGeometry(.04,.05,1.7,6).translate(s,.85,0),0x6b5140]);l.push([new THREE.CylinderGeometry(.03,.03,2.2,6).rotateZ(1.571).translate(0,1.6,0),0x6b5140]);for(let i=0;i<6;i++)l.push([box(.18,.5,.04,-.8+i*.32,1.32,0),0x9c4f3c]);at(own(l),-4.6,2,.6)}
  if(has('pottery'))for(let i=0;i<4;i++)at(own([[lathe([[0,0],[.14,.02],[.24,.22],[.2,.42],[.12,.5],[.15,.56]]),0xa85f3c]]),2.6+i*.5,2.6+(i%2)*.4);
  /* homes: brick houses take the place of the oldest huts */
  const homes=P.home.slice(0,b.home),busy=s&&stage&&(s.k==='brick'||s.k==='stone')?b[s.k]:-1,shops=S.shops.filter(x=>x.slot<b.home),taken=new Set(shops.map(x=>x.slot)),of=(from,to)=>homes.filter((_,i)=>i>=from&&i<to&&i!==busy&&!taken.has(i)&&!broken(i));
  const stones=of(0,b.stone),bricks=of(b.stone,b.brick),huts=of(b.brick,b.home);homes.forEach(a=>{this.clearFor(a,2.6);this.solid.push([a.x,a.z,2.2])});if(S.guest===NAZ)FLAT.forEach((k,i)=>many(k,huts.filter((_,j)=>j%FLAT.length===i)));else many('home',huts);many('brick',bricks);many('stone',stones);
  for(const k in AWNING)many('shop-'+k,shops.filter(x=>x.kind===k).map(x=>homes[x.slot]));
  this.glow=this.glow||new THREE.MeshBasicMaterial({color:0xff9238,transparent:true,opacity:0});
  const face=(w,h,x,y,z)=>[new THREE.PlaneGeometry(w,h).rotateY(1.571).translate(x,y,z),0xffffff];Shape.hutGlow=Shape.hutGlow||join([[new THREE.SphereGeometry(.625,12,8).scale(.5,1.25,1).translate(1.62,.35,0),0xffffff]]);Shape.houseGlow=Shape.houseGlow||join([face(.5,.5,1.62,1.45,1.25),face(.5,.5,1.62,1.45,-1.25)]);
  many(S.guest===NAZ?flatGlow():Shape.hutGlow,huts,this.glow);many(Shape.houseGlow,bricks,this.glow);Shape.tallGlow=Shape.tallGlow||join([[1.1,1.35],[1.1,-1.35],[2.95,1.2],[2.95,0],[2.95,-1.2]].map(([y,z])=>face(.5,.66,1.71,y,z)));many(Shape.tallGlow,stones,this.glow);Shape.shopGlow=Shape.shopGlow||join([face(1.8,1,1.59,1.45,.65),face(.6,.7,1.88,3.5,1.25),face(.6,.7,1.88,3.5,-1.25)]);many(Shape.shopGlow,shops.map(x=>homes[x.slot]),this.glow);
  if(has('fire'))homes.filter((_,i)=>i%4===0&&!broken(i)).slice(0,8).forEach((a,i)=>{for(let j=0;j<4;j++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:0xd4d6d8,transparent:true,depthWrite:false,opacity:0}));m.userData={x:a.x,z:a.z,y:ground(a.x,a.z)+2.9,o:j/4+i*.13};c.add(m);this.smoke.push(m)}});
  if(b.lean&&!b.home)one('lean',P.lean);
  yield;for(const k of['well','granary','workshop','market','hall','docks','shrine'])if(b[k]&&!broken(k)){const m=one(k==='well'&&S.guest===NAZ?'spring':k,P[k]);if(k==='docks')m.position.y=0}
  if(b.docks)for(const[x,z,r]of[[1.8,-9,.1],[-1.9,-12,-.15]]){const m=shadow(new THREE.Mesh(shape('boat'),paint('plain')));m.position.set(P.docks.x+x,.22,P.docks.z+z);m.rotation.y=r;c.add(m);this.boats.push(m)}
  if(has('herding')){one('pen',P.pen);this.solid.pop();for(let i=0;i<6;i++){const m=shadow(new THREE.Mesh(shape('goat'),paint('plain')));m.userData={a:i*1.05,r:.8+(i%3)*.8};c.add(m);this.goats.push(m)}}
  /* where everything lies is worked out piece by piece. What is found is kept, so drawing it afterwards is quick. */
  yield;if(!this.wayOut)this.wayOut={};if(everyPlace().some(t=>t.road)&&!this.wayOut.f)this.wayOut.f=this.plotRoads();yield;this.drawRoads(c,s&&s.k==='road'?(far+1)/12:0);
  if(b.church)this.churchAt();if(this.grownCity()){yield;yield*this.planCity();yield;yield*this.planLate(this.city)}if(b.gate){yield;this.gateAt()}if(b.mine){yield;this.mineAt()}
  yield;this.drawLater(c,{one,many});yield;if(S.guest===NAZ)this.drawNazareth(c,{one,many});
  /* fields */
  const wheat=[];P.field.slice(0,b.field).forEach((a,k)=>{this.clearFor(a,a.r);for(let i=0;i<340;i++){const x=a.x-4.4+(i%20)*.45+R()*.12,z=a.z-5+Math.floor(i/20)*.62;if(ground(x,z)>1&&!homes.some(h=>Math.hypot(h.x-x,h.z-z)<2.4))wheat.push([x,z])}});
  if(wheat.length){const m=Paint.wheat||(Paint.wheat=new THREE.MeshLambertMaterial({color:0xe0bd55}));Shape.stalk=Shape.stalk||new THREE.ConeGeometry(.045,1,5).translate(0,.5,0);const I=new THREE.InstancedMesh(Shape.stalk,m,wheat.length),o=new THREE.Object3D();wheat.forEach(([x,z],i)=>{o.position.set(x,ground(x,z),z);o.rotation.set(.1,R()*6,.08);o.scale.setScalar(1+R()*.24);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;c.add(shadow(I))}
  /* whatever is going up now: a frame of poles, timber beside it, and the building rising inside */
  this.siteAt=null;if(s){const a=s.k==='home'?P.home[b.home]:s.k==='brick'?P.home[b.brick]:s.k==='stone'?P.home[b.stone]:s.k==='field'?P.field[b.field]:s.k==='road'?this.roadEnd:s.k==='church'?this.churchAt():P[s.k]||this.citySite(s.k);if(a){this.siteAt=a;this.clearFor(a,a.r);const r=turn(a),w=s.k==='docks'?1.4:a.r*.8;this.logsAt=[a.x*(1-(a.r+.8)/Math.hypot(a.x,a.z)),a.z*(1-(a.r+.8)/Math.hypot(a.x,a.z))];if(s.k!=='road'&&s.k!=='lean'){const f=at(new THREE.Mesh(shape('frame'),paint('plain')),a.x,a.z,r);f.scale.set(w,s.k==='field'?.6:1.4+stage*.55,w)}
    at(new THREE.Mesh(shape('logs'),paint('plain')),...this.logsAt,r+.6);
    /* the walls rise bit by bit: everything above a moving line is left out */
    if(SHAPE[s.k]&&(s.k!=='brick'&&s.k!=='stone'||stage)){Paint.rise=Paint.rise||mat({side:THREE.DoubleSide},'rise');const m=at(new THREE.Mesh(shape(s.k),Paint.rise),a.x,a.z,r);if(s.k==='docks')m.position.y=0;m.castShadow=false;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const y=m.position.y;this.rising=[y-.1,y+g.boundingBox.max.y+.05];this.G.uRise.value=lerp(...this.rising,s.done/s.need)}}}};
/* ---- people ---- */
const DRAWN=()=>Math.round((innerWidth<760?16:34)*(S.quality==='low'?.55:1)); /* the most people drawn at once; the rest live on in the numbers */
const dress=p=>whiteDay(p)?3:has('weaving')?2:has('clothing')?1:0; /* white for Genna */
/* the same, with a crown (10) or a soldier's helmet (20) */
const look=p=>dress(p)+(crowned()&&p.id===S.leader?10:p.job==='soldier'&&adult(p)?20:0)+(has('shops')?.5:0)+(has('factory')?.25:0)+(p.job==='owner'?.1:0)+(has('line')?.005:0)+(has('chip')?.001:0)+(has('mobile')?.0005:0)+feastMark();
const SKIN=[0xa06a47,0xb07a55,0x8c5a3c,0xba8560];
function lathe(pts,seg=12){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg)}
Land.figure=function(p){const g=new THREE.Group(),b=new THREE.Group(),f=p.sex==='f',sk=SKIN[p.id%4],hair=[0x1d1512,0x2a1a12,0x3a2417][p.id%3],hide=dress(p)===3?0xf3efe4:look(p)>=20?0x7c2f35:has('shops')?[0x7a3b4a,0x35566b,0x8a6a2f,0x4d6b45,0x5d4a72,0xb09468][p.id%6]:has('weaving')?[0xb9a27c,0x7d6a86,0x5f7f88,0xa8664a][p.id%4]:has('clothing')?0x8a6642:0x6f7a3c,m=paint('plain'),town=has('factory')&&hide!==0xf3efe4,modern=town&&has('line'),now=town&&has('chip'),slim=now&&(!f||p.id%5>1),suit=town&&look(p)<10?(now?[0xe4e2da,0x2b3340,0x3f7f9c,0xd0583f,0xe0b040,0x6d8f5a,0x8a5a9a,0xb8c4cc,0xc97a8a]:modern?f?[0x3f7f88,0xb5533c,0xd9b45a,0x7a4a86,0x5d8a57,0xc97a8a,0x35566b]:[0x6a6f78,0x8a7458,0x2f3a4c,0x5a5148,0x7c7f74,0x3c3f46,0x9a8a6c]:[0x2f3640,0x4a3b32,0x39463a,0x5a3038,0x3a4560,0x6b5a45,0x54506a])[p.id%(now?9:7)]:hide,arm=now?(p.id%3?sk:suit):town&&!(modern&&f)?suit:sk,leg=slim?[0x2f4663,0x24303f,0x4a4a4c,0x7a6a52][p.id%4]:town&&!f?0x2b2a2c:sk,M=(l)=>shadow(new THREE.Mesh(join(l),m));g.add(b);
  const torso=M([[lathe(f?[[.0,.86],[.155,.88],[.165,.96],[.115,1.12],[.14,1.28],[.15,1.36],[.06,1.44],[.05,1.52]]:[[.0,.86],[.135,.88],[.14,.98],[.135,1.12],[.175,1.3],[.185,1.38],[.07,1.46],[.06,1.54]]).scale(1,1,.72),sk],
    [lathe(slim?f?[[.17,.82],[.168,.92],[.142,1.1],[.16,1.28],[.162,1.37],[.11,1.42]]:[[.17,.84],[.168,.94],[.165,1.1],[.198,1.3],[.2,1.38],[.12,1.45]]:town?f?modern?[[.2,.5],[.19,.62],[.172,.82],[.165,.95],[.15,1.12],[.16,1.28],[.162,1.37],[.11,1.42]]:[[.29,.1],[.27,.4],[.21,.72],[.178,.9],[.128,1.12],[.158,1.28],[.162,1.37],[.1,1.43]]:[[.22,.52],[.2,.72],[.165,.92],[.158,1.12],[.195,1.3],[.198,1.38],[.12,1.45]]:f?[[.21,.62],[.2,.72],[.178,.9],[.13,1.12],[.158,1.28],[.162,1.37],[.13,1.40]]:has('clothing')?[[.2,.64],[.19,.74],[.158,.92],[.153,1.12],[.192,1.3],[.196,1.38],[.15,1.42]]:[[.2,.62],[.19,.72],[.158,.9],[.15,1.02]]).scale(1,1,.78),suit,(x,y,z)=>.78+.35*noise(x*20+9,y*9+9,z*20+9)]]);
  const head=M([[new THREE.SphereGeometry(.105,14,12).scale(.88,1.14,.95).translate(0,.1,0),sk],[new THREE.SphereGeometry(.118,14,10,0,6.284,0,1.75).scale(.93,1.1,1).rotateX(-.42).translate(0,.115,-.014),hair],[new THREE.SphereGeometry(.022,6,5).translate(0,.085,.1),sk],[new THREE.SphereGeometry(.011,6,5).translate(.036,.115,.092),0x17100c],[new THREE.SphereGeometry(.011,6,5).translate(-.036,.115,.092),0x17100c],
    ...(f?[[lathe([[.0,-.24],[.07,-.2],[.1,-.05],[.098,.12]]).scale(1,1,.55).translate(0,0,-.062),hair]]:[[new THREE.SphereGeometry(.066,10,8).scale(1,.62,.62).translate(0,-.002,.05),hair]])]);head.position.y=1.54;b.add(torso,head);
  const limb=(r1,r2,l,c)=>[new THREE.CylinderGeometry(r1,r2,l,9).translate(0,-l/2,0),c],ball=(r,y,c,z=0,s=1)=>[new THREE.SphereGeometry(r,9,7).scale(1,1,s).translate(0,y,z),c];
  const mk=(x,y,a,q,c,end)=>{const u=new THREE.Group();u.position.set(x,y,0);u.add(M([limb(a[0],a[1],q,c),ball(a[0],0,c)]));const l=new THREE.Group();l.position.y=-q;l.add(M([limb(a[1],a[2],q*.95,c),ball(a[1],0,c),end]));u.add(l);u.low=l;b.add(u);return u};
  const w=f?.165:.205;g.userData={b,head,arm:[1,-1].map(s=>mk(s*w,1.36,[.046,.036,.026],.29,arm,ball(.036,-.31,sk))),leg:[1,-1].map(s=>mk(s*.075,.88,[.075,.052,.034],.42,leg,ball(.045,-.42,now&&p.id%3?0xe9e6df:town?0x1c1815:sk,.045,2.1))),x:0,z:0,yaw:0,wait:1+R()*3,ph:R()*6,act:'idle',carry:'',id:p.id,sex:p.sex,hide:look(p)};
  if(look(p)%20>=10||look(p)>=20){const c=shadow(new THREE.Mesh(shape(look(p)%20>=10?'crown':'helmet'),m));c.position.y=look(p)%20>=10?.215:.1;head.add(c)}
  else if(now){if(!f&&p.id%7===2){const c=shadow(new THREE.Mesh(shape('capNew'),m));c.position.set(0,.135,0);head.add(c)}}
  else if(town){const c=shadow(new THREE.Mesh(shape(f?modern?'cloche':'bonnet':p.job==='owner'?modern?'fedora':'tophat':modern&&p.job!=='worker'?'fedora':'cap'),m));c.position.set(0,f?.12:p.job==='owner'?.2:.17+(modern&&p.job!=='worker'?.02:0),f?-.012:0);if(!f||p.id%3)head.add(c)}
  /* what they may have in their hands. Hidden until it is needed. */
  const kit=g.userData.kit={},hold=(k,to,x,y,z,rx=0)=>{const q=kit[k]=shadow(new THREE.Mesh(shape(k),m));q.position.set(x,y,z);q.rotation.x=rx;q.visible=false;to.add(q)};
  if(p.age>14*365){hold('mallet',g.userData.arm[1].low,0,-.3,.02);hold('genna',g.userData.arm[1].low,0,-.3,.02);hold('spear',b,-.27,1,.12);hold('rod',b,-.12,1.12,.34,.85);hold('log',b,-.2,1.53,0);hold('meat',b,-.2,1.52,0);hold('sack',b,0,1.2,-.2);hold('pot',b,0,1.7,0);hold('skin',b,-.2,1.05,-.12);hold('fish',g.userData.arm[1].low,0,-.42,.03);if(has('mobile')){hold('cell',b,-.09,1.28,.3,.5);kit.sheet=kit.cell;delete kit.cell}else if(has('news'))hold('sheet',b,0,1.22,.36,.45)}
  this.feastKit(p,g.userData,hold,head);
  return g};
/* a point just outside a building's door, on the side that faces the fire */
const door=(a,out=.6)=>{const d=Math.hypot(a.x,a.z)||1,k=1-(a.r+out)/d;return[a.x*k,a.z*k]};
Land.homeOf=function(p){const n=S.built.home;if(!n)return null;const key=!adult(p)&&p.par[0]?p.par[0]:p.sex==='m'&&p.mate?p.mate:p.id;return this.plots.home[key%n]};
/* where their own work takes them. js/days.js decides when they do it, and what they do besides. */
Land.work=function(p,me){const u=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],h=hourNow(),slow=speed<=1440,P=this.plots,b=S.built,near=(a,r,act)=>{const d=door(a);return[d[0]+(R()-.5)*r,d[1]+(R()-.5)*r,act]},big=(App.alive||0)>14&&b.home>4;
  const held=slow&&this.feastGoal(p);if(held)return held;
  if(slow&&asleep(h)){if(big)return[...door(this.homeOf(p),-.2),'in'];const a=p.id*2.4,l=b.lean&&!b.home&&P.lean,i=l?[...this.folk.keys()].indexOf(p.id):9;if(i<3){const d=Math.hypot(l.x,l.z),x=l.x/d,z=l.z/d,k=(i-1)*.75;return[l.x-x*.5-z*k,l.z-z*.5+x*k,'sleep',[0,0]]}return[...u(a,2.1+p.id%3*.5),'sleep']}
  if(slow&&h===6&&b.shrine&&belief(p)==='Believes'){const s=P.shrine,a=Math.atan2(-s.z,-s.x)+(R()-.5)*2.6,r=3.6+R()*2.4;return[s.x+Math.cos(a)*r,s.z+Math.sin(a)*r,'pray',[s.x,s.z]]}
  if(slow&&h>=19&&atPictures(p)&&this.city&&this.city.late)return[...door(this.city.late.cinema,-.2),'film'];
  if(slow&&(MEAL.includes(h)||h>=19)){const i=Math.max(0,[...this.folk.keys()].indexOf(p.id));return big?i<7?[...u(i*.898,1.8),'sit']:i<18?[...u(i*.571+.3,3),'sit']:[...u(i*.7,4.3),'sit']:[...u(p.id*2.4+R()*.3,1.7),'sit']}
  /* Genna: those who believe gather in white by the shrine in the morning, and play with sticks and a ball in the afternoon */
  if(slow&&genna()&&p.word>0&&h<18){const s=b.shrine?P.shrine:{x:0,z:0},q=this.green();if(h<12){const a=Math.atan2(-s.z,-s.x)+(R()-.5)*3,r=3.7+R()*3.2;return[s.x+Math.cos(a)*r,s.z+Math.sin(a)*r,'pray',[s.x,s.z]]}
    if(p.age>8*365&&p.age<50*365)return[q.x+(R()-.5)*13,q.z+(R()-.5)*9,'game',q];return[q.x+(R()-.5)*14,q.z+(R()<.5?-1:1)*(6+R()*2),'stand',q]}
  /* children chase each other */
  if(!adult(p)&&p.age>4*365&&R()<.94){const o=[...this.folk.values()].filter(g=>g.userData.id!==p.id&&g.scale.x<.95&&g.visible);if(o.length){const g=o[Math.floor(R()*o.length)].userData;if(Math.hypot(g.x,g.z)<30)return[g.x+(R()-.5)*3,g.z+(R()-.5)*3,'play']}return[...u(R()*6.28,4+R()*9),'play']}
  if(!adult(p))return big?[...u(R()*6.28,4+R()*8),R()<.4?'sit':'stand']:[...u(R()*6.28,1.9+R()*1.5),'sit'];
  const pl=me&&me.as||planOf(p),shop=p.job==='shopkeeper'&&shopOf(p);
  if(shop&&shop.slot<b.home&&R()<.85)return near(P.home[shop.slot],1.6,'stand');
  if(pl==='work'&&this.city&&this.city.late){const f=S.firms.find(f=>f.id===p.firm),k=f&&{store:'store',film:'cinema',power:'power',radio:'mast'}[f.kind];if(k&&b[k])return near(this.city.late[k],3,'stand')}
  if(pl==='work'&&this.city&&b.factory){const f=this.city.factory[p.id%b.factory];if(f&&R()<.9)return near(f,5,R()<.5?'stand':'crouch')}
  if(pl==='care'&&b.hospital&&this.city&&R()<.6)return near(this.city.hospital,3,'stand');
  if(pl==='teach'&&b.school)return near(P.school,3,'stand');
  if(pl==='guard'){return b.castle?near(P.castle,4,'stand'):near(b.hall?P.hall:P.home[0],3,'stand')}
  {const g=this.workMore(p,me,pl);if(g)return g}
  if(pl==='fish'){if(b.docks)return[P.docks.x+(R()-.5)*7,P.docks.z+1+R()*2,'fish',[P.docks.x,-130]];for(let i=0;i<40;i++){const x=(R()-.5)*30,z=-15-i*2;if(ground(x,z)<.7)return[x,z+2.5,'fish',[x,z-20]]}}
  if(pl==='farm'){const a=has('herding')&&R()<.2?P.pen:P.field[Math.floor(R()*Math.max(1,b.field))];return[a.x+(R()-.5)*7,a.z+(R()-.5)*8,'crouch']}
  if(pl==='gather'&&this.bushes.length){const b=this.bushes[Math.floor(R()*this.bushes.length)];return[b.x+.9,b.z+.5,'crouch']}
  if(pl==='hunt'&&me&&me.kit.spear){const d=this.deer.filter(d=>d.mode==='graze'&&!d.by).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))[0];if(d){d.by=p.id;me.prey=d;me.chase=0;return[d.x,d.z,'aim',d]}}
  if(pl==='pray'){const s=b.shrine?P.shrine:null;if(s){const a=Math.atan2(-s.z,-s.x)+(R()-.5)*2.6;return[s.x+Math.cos(a)*3.8,s.z+Math.sin(a)*3.8,'pray',[s.x,s.z]]}return[...u(R()*6.28,2.4),'pray',[0,0]]}
  if(pl==='trade'&&this.roads&&this.roads.length&&me&&R()<.5){const q=this.roads[Math.floor(R()*this.roads.length)],i=Math.min(q.length-1,Math.floor(20+R()*30));me.carry='sack';return[q[i][0]+(R()-.5),q[i][1]+(R()-.5),'stand']}
  if(pl==='hunt'||pl==='explore')return[...u(R()*3.1,(big?40:22)+R()*22),'stand'];
  if(pl==='build')return this.siteAt?(me&&me.kit.log&&R()<.45?[this.logsAt[0]+(R()-.5)*1.6,this.logsAt[1]+(R()-.5)*1.6,'load',this.logsAt]:this.atSite()):[...u(R()*6.28,7+R()*5),'crouch'];
  if(pl==='craft')return near(p.job==='smith'&&b.forge?P.forge:b.workshop?P.workshop:this.homeOf(p)||P.well,3,'crouch');
  if(pl==='trade'&&b.market)return[P.market.x+(R()-.5)*5,P.market.z+(R()-.5)*5,'stand'];
  if(pl==='care'&&b.home)return near(P.home[Math.floor(R()*b.home)],1.5,'stand');
  return[...u(R()*6.28,1.9+R()*1.5),pl==='experiment'?'crouch':'sit']};
/* a spot beside whatever is going up, facing it */
Land.atSite=function(act='hammer'){const a=this.siteAt,t=Math.atan2(-a.z,-a.x)+(R()-.5)*3.6,r=a.r+.35;return[a.x+Math.cos(t)*r,a.z+Math.sin(t)*r,act,[a.x,a.z]]};
/* work that comes in steps: fetch a log, then bring it; throw the spear, then carry the meat home. Nothing here changes the food count, which js/life.js keeps. */
/* the level ground where Genna is played, and the ball */
Land.green=function(){if(this.ballAt)return this.ballAt;let best=null,top=1e9;for(let i=0;i<300;i++){const a=i*2.4,r=8+Math.sqrt(i)*2.2,x=Math.cos(a)*r,z=Math.sin(a)*r,h=[[0,0],[6,0],[-6,0],[0,5],[0,-5]].map(([a,b])=>ground(x+a,z+b)),lo=Math.min(...h);if(lo<1.4)continue;
    const near=[...this.solid||[],...[this.plots.pen,...this.plots.field.slice(0,S.built.field)].map(a=>[a.x,a.z,a.r+1])].filter(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+7).length+/* the oaks and pines */[...this.plants[0][1],...this.plants[1][1]].filter(o=>Math.hypot(o.x-x,o.z-z)<9).length,v=(Math.max(...h)-lo)*3+near*8+r*.05;if(v<top){top=v;best={x,z}}}return this.ballAt=best||{x:9,z:9}};
const WAIT={film:50,bow:9,candle:9,crack:3,pass:.01,game:.7,aim:1.3,throw:1.4,butcher:7,load:1.6,drop:1.2,play:.6};
Land.then=function(u){const d=u.prey;if(u.act==='pass'&&u.after){const a=u.after;u.after=null;return a}if(u.queue&&u.queue.length)return this.take(u,u.queue.shift());
  if(u.act==='load'&&this.siteAt){u.carry='log';return this.atSite('drop')}
  if(u.act==='drop'){u.carry='';return this.siteAt&&(u.as||planOf(byId(u.id)))==='build'?this.atSite():null}
  if(d){if(u.act==='aim'&&d.mode==='graze'&&Math.hypot(d.x-u.x,d.z-u.z)<15){this.cast(u,d);return[u.x,u.z,'throw',d]}
    if(u.act==='throw'&&d.mode==='dead')return[d.x+.5,d.z+.4,'butcher',d];
    if(u.act==='butcher'){d.mode='gone';d.wait=50+R()*40;d.by=0;u.prey=null;u.carry='meat';return[-4.6+(R()-.5),2.9+R()*.6,'drop',[-4.6,2]]}
    if(d.by===u.id)d.by=0;u.prey=null}
  u.carry='';return null};
Land.sync=function(few){if(!S||!this.world||this.away)return;const live=S.people.filter(p=>p.alive),ids=new Map(live.map(p=>[p.id,p])),drop=id=>{const g=this.folk.get(id);this.world.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());this.folk.delete(id)};
  App.alive=live.length;if(this.follow!=null&&!ids.has(this.follow))this.follow=null;this.drawTown();
  /* choose who is drawn: whoever you follow, the most important, then the nearest to where you look */
  let show=live.filter(p=>!p.away);const most=DRAWN();if(show.length>most){const key=new Set(keyPeople(8).map(p=>p.id)),busy=new Set(['hunt','guard',S.site?'build':'']),far=new Map(live.map(p=>{const g=this.folk.get(p.id),a=g?[g.userData.x,g.userData.z]:this.homeOf(p)?door(this.homeOf(p)):[9,0];return[p.id,Math.hypot(a[0]-this.look.x,a[1]-this.look.z)-(g?g.userData.prey||g.userData.carry?90:8:0)-(key.has(p.id)?1e3:0)-(busy.has(todo(p))?28:0)-(p.id===this.follow?1e6:0)-(feastMark()&&this.feastGoal(p)?34:0)]}));show=show.slice().sort((a,b)=>far.get(a.id)-far.get(b.id)).slice(0,most)}
  const want=new Set(show.map(p=>p.id));for(const[id,g]of[...this.folk])if(!want.has(id)||g.userData.hide!==look(ids.get(id)))drop(id);
  let fresh=this.folk.size||few===true?5:99;const crowd=live.length>14;
  show.forEach((p,i)=>{let g=this.folk.get(p.id);if(!g){if(fresh--<=0)return;g=this.figure(p);const h=crowd&&this.homeOf(p),a=i<2?(i?.35:2.6):R()*6.28,r=i<2?1.1:3+R()*3,at=h?door(h):[Math.cos(a)*r,Math.sin(a)*r];g.userData.x=at[0];g.userData.z=at[1];g.userData.yaw=i<2?(i?-1.1:1.1)+.45:R()*6;if(crowd)g.userData.wait=R();this.world.add(g);this.folk.set(p.id,g)}g.scale.setScalar(p.age<18*365?.36+.62*Math.pow(p.age/6570,.75):p.sex==='f'?1:1.06)})};
/* how much of each season is in the air: they run into each other over a few weeks */
const seasonWeights=()=>{const a=dateOf(S.day),k=((a.m+10)%12+a.d/31)/3;return[.5,1.5,2.5,3.5].map(c=>{const d=Math.abs(k-c);return sstep(.85,.35,Math.min(d,4-d))})};
const SKY=[[-.25,0x04070f,0x0f1a2c,0x000000],[-.06,0x14213f,0x5a4a5e,0xb04a2a],[.06,0x3c6696,0xeeb184,0xff9a4c],[.25,0x3a7cc0,0xc4d8e0,0xffd9a0],[1,0x2467b4,0xb4d3e8,0xfff0d0]];
Land.frame=function(t,dt){const G=this.G,fx=S.fx,se=seasonOf(S.day);G.uT.value=t;const to=(u,v,r=.6)=>u.value+=(v-u.value)*Math.min(1,dt*r);const W4=seasonWeights();to(G.uSnow,se===3?1:0);to(G.uAut,Math.max(W4[2],W4[3]*.6));to(G.uSpr,W4[0]);to(G.uSum,W4[1]);if(this.flowers)this.flowers.visible=se<2;to(G.uDry,fx.drought?.8:0);to(this.skyU.uGrey,fx.storm?1:fx.rain?.8:fx.shower?.55:0);to(this.skyU.uSign,fx.sign?1:fx.comet?.1+.6*this.skyU.uNight.value:0,1);const grey=this.skyU.uGrey.value;
  if(this.hour!=null)this.tod=((this.hour-5.5)/24+1)%1;else if(speed<=1440){let d=((S.clock%1*24-5.5)/24+1)%1-this.tod;d-=Math.round(d);this.tod=(this.tod+d*Math.min(1,dt*(speed>1?6:2.5))+1)%1}else this.tod=(this.tod+dt/260)%1;let th=this.tod<.62?this.tod/.62*Math.PI:Math.PI+(this.tod-.62)/.38*Math.PI;const el=Math.sin(th),sd=this.skyU.uSun.value.set(Math.cos(th)*.95,el*(el>0&&!Birth.on&&!Gospel.on?.72+.3*W4[1]+.12*(W4[0]+W4[2]):.85),-.55).normalize();
  let i=0;while(i<SKY.length-2&&sd.y>SKY[i+1][0])i++;const k=clamp((sd.y-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),0,1),mix=j=>C(SKY[i][j]).lerp(C(SKY[i+1][j]),k),z=mix(1),h=mix(2),gl=mix(3),day=sstep(-.12,.2,sd.y),gy=C(0x8b97a2).multiplyScalar(.25+.75*day);
  this.skyU.uZen.value.copy(z).lerp(gy,grey*.8);this.skyU.uHor.value.copy(h).lerp(gy,grey*.8);this.skyU.uGlow.value.copy(gl);this.skyU.uNight.value=1-sstep(-.18,.04,sd.y);this.scene.fog.color.copy(this.skyU.uHor.value);this.scene.fog.density=.0017+grey*.004;this.watU.uL.value=.12+.88*day;
  const s=this.sunL,up=sd.y>-.03,ld=up?sd:V3(-.35,.52,-.8).normalize(),f=this.look;s.target.position.copy(f);s.position.copy(f).addScaledVector(ld,180);s.color.set(up?0xffffff:0x8fb0e8);if(up)s.color.lerp(C(0xff9a55),1-sstep(.02,.4,sd.y));s.intensity=(up?1.0*sstep(-.03,.12,sd.y):.32*sstep(-.03,-.14,sd.y))*(1-grey*.7);
  this.hemi.color.copy(this.skyU.uZen.value).lerp(C(0xffffff),.35);this.hemi.groundColor.set(0x7a6f4a);this.hemi.intensity=.25+.38*day;
  /* people */
  const ps=new Map(S.people.map(p=>[p.id,p]));for(const[id,g]of this.away?[]:this.folk){const u=g.userData,p=ps.get(id),mv=speed>0;if(!p)continue;
    if(mv&&u.act==='walk'&&u.prey&&u.next==='aim'){const d=u.prey,q=Math.hypot(u.x-d.x,u.z-d.z)||1;u.chase+=dt;if(d.mode==='gone'||d.mode==='dead'||u.chase>90){if(d.by===u.id)d.by=0;u.prey=null;u.act='stand';u.wait=1}else{const k=Math.min(1,10.5/q);u.tx=d.x+(u.x-d.x)*k;u.tz=d.z+(u.z-d.z)*k}}
    if(mv){if(u.act==='walk'){const dx=u.tx-u.x,dz=u.tz-u.z,d=Math.hypot(dx,dz),v=(p.health<40?.7:u.next==='play'||u.next==='game'?3.4:u.next==='aim'?(Math.hypot(dx,dz)>14?2.6:1.1):1.5)*g.scale.x*(speed>1?1.6:1)*dt;if(d<Math.max(.15,v)){u.act=u.next;u.wait=u.hold||WAIT[u.act]||(4+R()*7)*(speed===1?3:1)}else{let nx=u.x+dx/d*v,nz=u.z+dz/d*v;/* walk round buildings, not through them */for(const[sx,sz,r]of this.solid||[]){const ex=nx-sx,ez=nz-sz,q=Math.hypot(ex,ez)||.01;if(q<r&&Math.hypot(u.tx-sx,u.tz-sz)>r){nx=sx+ex/q*r-ez/q*v*.8;nz=sz+ez/q*r+ex/q*v*.8}}if(ground(nx,nz)<.45){u.act='stand';u.wait=2}else{u.x=nx;u.z=nz}let a=Math.atan2(dx,dz)-u.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));u.yaw+=a*Math.min(1,dt*6)}}
      else{const abed=u.act==='sleep'||u.act==='in',late=speed<=1440&&asleep(hourNow())&&!this.vigil(p);u.wait-=dt;if(abed!==late||!late&&u.wait<0){if(late){if(u.prey&&u.prey.by===u.id)u.prey.by=0;u.prey=null;u.carry='';u.queue=null}let to=!late&&this.then(u)||this.goal(p,u);[u.tx,u.tz,u.next,u.face]=to;u.act='walk'}
        else if(u.face){const f=u.face.x!=null?[u.face.x,u.face.z]:u.face;let a=Math.atan2(f[0]-u.x,f[1]-u.z)-u.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));u.yaw+=a*Math.min(1,dt*5)}}}g.visible=u.act!=='in'&&u.act!=='film';
    const w=mv&&u.act==='walk';u.ph+=dt*(w?6.5*(speed>1?1.4:1):1);const sn=Math.sin(u.ph),E=(o,x,v)=>o.rotation[x]+=(v-o.rotation[x])*Math.min(1,dt*9),bo=u.act==='bow'&&mv&&Math.sin(t*.7+id)>0,cr=bo||(u.act==='crouch'||u.act==='butcher'||u.act==='load'||u.act==='stir'||u.act==='scoop')&&mv,hm=u.act==='hammer'&&mv,am=u.act==='aim',th=u.act==='throw',fi=u.act==='fish',pr=u.act==='pray'||u.act==='bow',ld=u.carry==='log'||u.carry==='meat',creep=w&&u.next==='aim'&&u.prey&&Math.hypot(u.prey.x-u.x,u.prey.z-u.z)<22,si=(u.act==='sit'||u.act==='knap'||u.act==='eat')&&mv;
    [0,1].forEach(j=>{const q=j?-1:1;E(u.leg[j],'x',w?sn*q*.55:cr?-1.5:si?-1.5:0);E(u.leg[j].low,'x',w?Math.max(0,-Math.cos(u.ph)*q)*.8:cr?2.1:si?.9:.02);E(u.arm[j],'x',w?-sn*q*.45:cr?-1.1+sn*.25*q:si?-.65:.04+sn*.03);E(u.arm[j],'z',q*(cr||si?.12:.1));E(u.arm[j].low,'x',w?-.35:cr?-.5:si?-.7:-.12)});
    /* work done with the arms */
    const A=(j,x,low,k=14)=>{for(const[o,v]of[[u.arm[j],x],[u.arm[j].low,low]])o.rotation.x+=(v-o.rotation.x)*Math.min(1,dt*k)};
    if(hm)A(1,-1.25+Math.sin(t*6.5+id)*.75,-.55,22);if(am){A(1,-2.7,-.9);A(0,-1.4,-.1)}if(th)A(1,-1,-.05,26);if(fi){A(0,-.85,-.5);A(1,-.75,-.6)}if(u.act==='game')A(1,-.5+Math.sin(t*7+id)*.9,-.2,22);if(pr&&!bo){A(0,-.75,-1.5);A(1,-.75,-1.5)}if(ld||u.carry==='pot')A(1,-2.3,-1.1);if(mv&&!w)this.gesture(u,id,t,A);
    /* the feasts: a palm, a candle, an umbrella or a whip in the hand */{const q=u.kit;if(q.palm)A(1,-2.1+Math.sin(t*2+id)*.22,-.5);if(q.candle){q.candle.visible=this.vigil(p);if(q.candle.visible){A(1,-.95,-.75);q.candle.children[0].material.opacity=.75+Math.sin(t*13+id)*.15}}const m=q['umbrella'+(id>>2)%4];if(m){m.visible=hourNow()>=6&&hourNow()<18;if(m.visible)A(1,-1.25,-.5)}if(q.whip){q.whip.visible=q.bread.visible=hourNow()>=14&&hourNow()<21;if(u.act==='crack')A(1,-1.7+Math.sin(t*5+id)*1,-.3,22)}}
    /* some read the newspaper, later many look at a phone */if(u.kit.sheet){const rd=id%(has('mobile')?2:4)===0&&mv&&(u.act==='stand'||si);u.kit.sheet.visible=rd;if(rd){A(0,-.75,-.75);A(1,-.75,-.75)}}
    const K=u.kit;if(K.spear){const pl=has('spears')&&(u.prey||u.next==='aim')&&!u.carry;K.mallet.visible=hm&&has('tools');K.genna.visible=u.act==='game'||u.next==='game';K.rod.visible=fi;K.log.visible=u.carry==='log';K.meat.visible=u.carry==='meat';K.sack.visible=u.carry==='sack';K.pot.visible=u.carry==='pot';K.skin.visible=u.carry==='skin';K.fish.visible=u.carry==='fish';K.spear.visible=!!pl&&!th;if(am){K.spear.position.set(-.24,1.66,.1);K.spear.rotation.x=1.5}else{K.spear.position.set(-.27,1,.12);K.spear.rotation.x=.12}}
    E(u.b,'x',bo?.62:cr?.35:creep?.42:hm?.16+Math.sin(t*6.5+id)*.06:pr?.22+Math.sin(t*.8+id)*.08:th?.25:w?.06:0);const by=cr?-.46:creep?-.1:si?-.72:w?Math.abs(Math.cos(u.ph))*.03-.02:u.act==='cheer'&&mv?Math.abs(Math.sin(t*5+id))*.13:0;u.b.position.y+=(by-u.b.position.y)*Math.min(1,dt*8);u.head.rotation.y=w?0:Math.sin(u.ph*.4)*.4;u.head.rotation.x=cr?.2:Math.sin(u.ph*.27)*.08;
    const ly=u.act==='sleep'||u.act==='ill'?1:0;u.lie=(u.lie||0)+(ly-(u.lie||0))*Math.min(1,dt*3);g.position.set(u.x,ground(u.x,u.z)+u.lie*.13,u.z);g.rotation.order='YXZ';g.rotation.y=u.yaw;g.rotation.x=-Math.PI/2*u.lie}
  /* babies last, once their mothers have moved */for(const[id,g]of this.away?[]:this.folk){const p=ps.get(id);if(p&&p.age<430)this.carried(p,g,t)}
  this.moments();
  if(this.flames&&!this.away){const y=ground(0,0);this.flames.forEach(s=>{const o=(s.userData.o+t*.9)%1,a=s.userData.o*40;s.position.set(Math.sin(a+t*2)*.12*(1-o),y+.15+o*1.05,Math.cos(a+t*1.7)*.12*(1-o));s.scale.setScalar((1-o)*1.5+.15);s.material.opacity=(1-o)*.62});this.fireL.position.set(0,y+.9,0);this.fireL.intensity=(1.1+Math.sin(t*11)*.12+Math.sin(t*17)*.1)*(1.9-1.4*day)}else this.fireL.intensity=0;
  /* light in the doors and windows after dark, low once people sleep */
  if(this.glow){const h=hourNow(),v=this.skyU.uNight.value*(speed<=1440&&(h>=22||h<5)?.45:.95);this.glow.opacity=v;this.glow.visible=v>.02}
  (this.boats||[]).forEach((m,i)=>{m.position.y=.2+Math.sin(t*1.1+i*2)*.05;m.rotation.z=Math.sin(t*.9+i)*.05});
  (this.goats||[]).forEach((m,i)=>{const u=m.userData,a=u.a+t*.03*(i%2?1:-1),x=this.plots.pen.x+Math.cos(a)*u.r,z=this.plots.pen.z+Math.sin(a)*u.r;m.position.set(x,ground(x,z),z);m.rotation.y=-a+(i%2?-1.57:1.57)});
  if(!this.away){this.live(t,speed>0?dt:0,day,se);this.liveLater(t,speed>0?dt:0)}if(this.rising&&S.site)to(G.uRise,lerp(...this.rising,S.site.done/S.site.need),1.5);
  (this.smoke||[]).forEach(m=>{const u=m.userData,o=(u.o+t*.07)%1;const k=u.k||1;m.position.set(u.x+(Math.sin(o*5+u.o*9)*.35+o*1.6)*k,u.y+o*4.5*k,u.z);m.scale.setScalar((.6+o*2.2)*k);m.material.opacity=Math.sin(o*3.14)*(k>2?.75:k>1?.3:.2)*(.25+.75*day)});
  this.birds.forEach(m=>{const j=m.userData.i,a=t*.05+(j%2?1:-1)*Math.ceil(j/2)*.018,r=95+Math.ceil(j/2)*2.2;m.position.set(Math.cos(a)*r,34+Math.sin(t*.3+j)*1.2,Math.sin(a)*r-60);m.rotation.y=-a;const w=Math.sin(t*7+j*.8)*.28,p=m.geometry.attributes.position;p.setY(2,w);p.setY(5,w);p.needsUpdate=true;m.scale.setScalar(1.7);m.visible=day>.3&&grey<.5});
  if(!this.away&&genna()&&hourNow()>=12&&hourNow()<18){if(!this.ball){this.ball=shadow(new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshLambertMaterial({color:0xb8452f})));this.world.add(this.ball)}const q=this.green(),x=q.x+Math.sin(t*.9)*5+Math.sin(t*2.3)*1.2,z=q.z+Math.cos(t*1.27)*3.4;this.ball.position.set(x,ground(x,z)+.09+Math.abs(Math.sin(t*3.1))*.25,z);this.ball.visible=true}else if(this.ball)this.ball.visible=false;
  this.rain.visible=grey>.3;if(this.rain.visible){this.rain.position.set(this.cam.position.x,this.cam.position.y-15-(t*26%8),this.cam.position.z);this.rain.material.opacity=.3*grey}
  /* camera */
  this.wander(dt);G.uClear.value=Birth.on?0:clamp(this.dist*.9,2.5,42);G.uLook.value.copy(this.look);
  const fg=this.follow!=null&&this.folk.get(this.follow),tg=fg?fg.position.clone().add(V3(0,1.15,0)):this.free||V3(0,ground(0,0)+1.15,0);this.look.lerp(tg,Math.min(1,dt*3));
  const from=p=>{const c=Math.cos(p);return V3(Math.sin(this.yaw)*c,Math.sin(p),Math.cos(this.yaw)*c).multiplyScalar(this.dist).add(this.look)},raise=this.clearView(from(this.pitch))-this.pitch;this.tilt=this.tilt==null?raise:this.tilt+(raise-this.tilt)*Math.min(1,(dt||.05)*4);
  const o=from(this.pitch+Math.max(0,this.tilt));o.y=Math.max(o.y,ground(o.x,o.z)+.7,.8);this.cam.position.copy(o);this.cam.lookAt(this.look.x,this.look.y+this.dist*.09,this.look.z);this.sky.position.copy(o)};

/* ---- roads ---- */
/* the easiest way out of the valley in every direction, worked out once: round the lake, past the houses, along gentle ground */
Land.plotRoads=function(){const N=97,C2=4,o=(N-1)/2,at=i=>[(i%N-o)*C2,(Math.floor(i/N)-o)*C2],plots=[...this.plots.home,...this.plots.field,...['well','market','granary','workshop','hall','pen','shrine','forge','school','mill'].map(k=>this.plots[k]),{...this.plots.castle,r:11}],
  H=new Float32Array(N*N),K=new Float32Array(N*N),D=new Float32Array(N*N).fill(1e9),done=new Float64Array(N*N).fill(-1),from=new Int32Array(N*N).fill(-1);
  for(let i=0;i<N*N;i++){const[x,z]=at(i);H[i]=ground(x,z);K[i]=H[i]<1.5?400:plots.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+1.3)?25:0}
  const s=o*N+o,heap=[[0,s]];D[s]=0;
  while(heap.length){const[d,i]=heap[0],e=heap.pop();if(heap.length){let k=0;heap[0]=e;for(;;){let c=k*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[k][0])break;[heap[c],heap[k]]=[heap[k],heap[c]];k=c}}
    /* D is rounded, so the same way can come up again and again: once is enough */if(d>D[i]||d===done[i])continue;done[i]=d;const X=i%N,Y=Math.floor(i/N);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=X+a,y=Y+b;if(!a&&!b||x<0||y<0||x>=N||y>=N)continue;const j=y*N+x,v=d+Math.hypot(a,b)*C2+Math.abs(H[j]-H[i])*7+K[j];if(v<D[j]){D[j]=v;from[j]=i;let k=heap.push([v,j])-1;while(k){const q=(k-1)>>1;if(heap[q][0]<=heap[k][0])break;[heap[q],heap[k]]=[heap[k],heap[q]];k=q}}}}
  return bearing=>{let best=s,top=1e9;for(let i=0;i<N*N;i++){const[x,z]=at(i),r=Math.hypot(x,z);if(r<172||r>184)continue;let a=Math.atan2(z,x)-bearing;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));const v=D[i]+a*160;if(v<top){top=v;best=i}}
    let p=[];for(let i=best;i>=0;i=from[i])p.push(at(i));p.reverse();p=p.filter(q=>Math.hypot(...q)>5);
    for(let k=0;k<3;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p[p.length-1]);p=q}return p}};
Land.drawRoads=function(c,part){this.roads=[];this.long=[];this.wayOn=this.wayOn||{};this.roadEnd=null;const list=everyPlace().filter(t=>t.road),next=part&&S.towns.find(t=>!t.road);if(next)list.push(next);if(!list.length)return;
  this.wayOut=this.wayOut||{};const m=Paint.road||(Paint.road=mat({polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},'road'));
  for(const t of list){if(!this.wayOut[t.id]){const f=this.wayOut.f||(this.wayOut.f=this.plotRoads()),w=this.wayFrom(t),q=wayTo(t);this.wayOut[t.id]=f(w?w.start:Math.atan2(-q.n,q.e))}
    const all=this.wayOut[t.id],base=t===next?all.slice(0,Math.max(4,Math.ceil(all.length*part))):all,q=t===next?base:[...all,...(this.wayOn[t.id]=this.wayOn[t.id]||this.onward(all,t))],P=[],N=[],C1=[],I=[],k=C(has('line')?0x4d4e52:has('factory')?0x98907f:0xb79a6c),wide=has('line')?1.5:1;if(t.road){this.roads.push(base);this.long.push(q)}
    q.forEach(([x,z],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,up=.05+Math.min(190,Math.hypot(x,z))*.0016;
      [-1.35,-.7,0,.7,1.35].forEach((e,j)=>{e*=wide;const X=x+nx*e,Z=z+nz*e,s=(j===0||j===4?.72:j===2?1.06:.92)*(.92+n2(X,Z,.9)*.2);P.push(X,this.onGround(X,Z)+(j%4?up:up*.4),Z);N.push(0,1,0);C1.push(k.r*s,k.g*s,k.b*s);if(i&&j){const v=i*5+j;I.push(v-6,v-5,v-1,v-5,v,v-1)}});if(i%2===0)this.clearFor({x,z},1.3*wide)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C1,3));g.setIndex(I);
    const r=new THREE.Mesh(g,m);r.userData.own=1;r.receiveShadow=true;c.add(r);
    if(t===next){const e=q.filter(p=>Math.hypot(...p)<62).pop()||q[0];this.roadEnd={x:e[0],z:e[1],r:1.6}}
    else{const e=q.find(p=>Math.hypot(...p)>30)||q[q.length-1],o=new THREE.Mesh(shape('post'),paint('plain'));o.position.set(e[0]+1.6,ground(e[0]+1.6,e[1]+1.2),e[1]+1.2);c.add(shadow(o))}}};
/* ---- animals ---- */
/* deer are made of parts, so they can walk, run, graze and fall */
function deerBody(stag){const g=new THREE.Group(),m=paint('plain'),M=l=>shadow(new THREE.Mesh(join(l),m)),fur=stag?0x86592f:0x9a6d45,neck=new THREE.Group(),legs=[];
  g.add(M([[new THREE.SphereGeometry(.34,12,8).scale(1.75,.95,.85).translate(0,1,0),fur,(x,y)=>.8+.35*sstep(.7,1.2,y)],[new THREE.SphereGeometry(.09,7,5).translate(-.6,1.1,0),0xe9dfcf]]));
  neck.position.set(.45,1.12,0);neck.add(M([[new THREE.CylinderGeometry(.1,.17,.75,8).rotateZ(-.55).translate(.2,.3,0),fur],[new THREE.SphereGeometry(.14,8,6).scale(1.7,.9,.85).translate(.5,.6,0),0x8d633e],[new THREE.SphereGeometry(.05,6,5).translate(.72,.57,0),0x2a1d15],...[.1,-.1].map(z=>[new THREE.ConeGeometry(.05,.18,5).translate(.38,.79,z),0x8d633e]),
    ...(stag?[1,-1].flatMap(k=>[[new THREE.CylinderGeometry(.015,.025,.6,5).rotateX(k*.5).translate(.36,1.03,k*.2),0xd2c2a0],[new THREE.CylinderGeometry(.01,.016,.32,5).rotateZ(-.9).translate(.48,1.1,k*.24),0xd2c2a0],[new THREE.CylinderGeometry(.01,.016,.28,5).rotateZ(.8).translate(.26,1.24,k*.3),0xd2c2a0]]):[])]));g.add(neck);
  for(const[x,z]of[[.4,.15],[.4,-.15],[-.4,.15],[-.4,-.15]]){const l=new THREE.Group();l.position.set(x,.82,z);l.add(M([[new THREE.CylinderGeometry(.06,.03,.84,5).translate(0,-.4,0),0x7d5a3c]]));g.add(l);legs.push(l)}
  return{g,neck,legs}}
const SMALL={rabbit:()=>join([[new THREE.SphereGeometry(.12,8,6).scale(1.35,1,.9).translate(0,.13,0),0x9b8465],[new THREE.SphereGeometry(.075,7,5).translate(.17,.22,0),0x9b8465],...[.03,-.03].map(z=>[new THREE.ConeGeometry(.02,.15,4).rotateZ(.3).translate(.13,.35,z),0xb09a7a]),[new THREE.SphereGeometry(.04,6,4).translate(-.17,.16,0),0xf2ece0]]),
  duck:()=>join([[new THREE.SphereGeometry(.17,9,6).scale(1.6,.75,.95).translate(0,.06,0),0x8a7560],[new THREE.CylinderGeometry(.045,.055,.17,6).translate(.2,.2,0),0x2f6b4a],[new THREE.SphereGeometry(.075,7,5).translate(.22,.31,0),0x2f6b4a],[new THREE.ConeGeometry(.03,.11,5).rotateZ(-1.571).translate(.33,.3,0),0xe0a63c]]),
  fish:()=>join([[new THREE.SphereGeometry(.14,8,6).scale(2,.75,.45),0xb9c4cc],[new THREE.ConeGeometry(.11,.18,4).rotateZ(-1.571).scale(1,1,.3).translate(-.33,0,0),0xa5b1ba]])};
Land.wake=function(W){this.wayOut=this.wayOn=null;const phone=innerWidth<760,few=phone?.6:1;this.darts=[];
  const spot=(r0,r1)=>{for(let i=0;i<200;i++){const a=R()*6.283,r=r0+R()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y>1.6&&y<24)return{x,z}}return{x:r0,z:r0}};this.spot=spot;
  const wild=Math.min(34,S.built.home*1.6);this.herds=[0,1].map(()=>spot(30+wild,48+wild));
  this.deer=[...Array(Math.round(9*few))].map((_,i)=>{const b=deerBody(i%4===0),h=this.herds[i%2];W.add(b.g);b.g.rotation.order='YXZ';b.g.scale.setScalar(i%4===3?.68:.9+R()*.15);return{...b,herd:i%2,x:h.x+(R()-.5)*12,z:h.z+(R()-.5)*12,a:R()*6.28,mode:'graze',wait:R()*8,tx:null,tz:0,by:0,ph:R()*6,lie:0,y:0}});
  const flock=(k,n)=>{const I=new THREE.InstancedMesh(Shape[k]||(Shape[k]=SMALL[k]()),paint('plain'),n);I.frustumCulled=false;W.add(shadow(I));return I};
  this.rabbits=flock('rabbit',Math.round(14*few));this.rabbits.userData.l=[...Array(this.rabbits.count)].map(()=>{const p=spot(12,46);return{...p,y:ground(p.x,p.z),a:R()*6.28,wait:R()*6,k:1}});
  this.ducks=flock('duck',Math.round(12*few));this.ducks.userData.l=[...Array(this.ducks.count)].map((_,i)=>({a:i*.7+R()*.4,g:i%3}));
  this.pond=[0,1,2].map(i=>{for(let k=0;k<200;k++){const x=-15+(R()-.5)*90,z=-60-R()*50;if([[0,0],[5,0],[-5,0],[0,5],[0,-5]].every(([a,b])=>ground(x+a,z+b)<-.6))return[x,z]}return[-15,-128]});
  this.fish=shadow(new THREE.Mesh(Shape.fish||(Shape.fish=SMALL.fish()),paint('plain')));this.fish.userData={t:3,k:9,x:0,z:0};this.fish.visible=false;W.add(this.fish);
  this.ring=new THREE.Mesh(new THREE.RingGeometry(.75,.9,28).rotateX(-1.571),new THREE.MeshBasicMaterial({color:0xe8f2f6,transparent:true,opacity:0,depthWrite:false}));W.add(this.ring);
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.05,0,0,-.05,.09,0,.06,0,0,-.05,.09,0,-.06,.09,0,.06],3));bg.computeVertexNormals();
  this.flies=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),Math.round(26*few)*2);this.flies.frustumCulled=false;const fc=[0xf4c542,0xf2f0e6,0xe07b3a,0x7fa8dc].map(C);this.flies.userData.l=[...Array(this.flies.count/2)].map((_,i)=>{const p=spot(4,26);this.flies.setColorAt(i*2,fc[i%4]);this.flies.setColorAt(i*2+1,fc[i%4]);return{...p,y:ground(p.x,p.z),o:R()*99}});W.add(this.flies)};
/* a spear in the air. Most throws miss, as they do. */
Land.cast=function(u,d){const m=shadow(new THREE.Mesh(shape('spear'),paint('plain')));m.rotation.order='YXZ';this.world.add(m);const hit=R()<.45;this.darts.push({m,k:0,a:[u.x,ground(u.x,u.z)+1.7,u.z],d,b:hit?null:[d.x+(R()-.5)*3,0,d.z+(R()-.5)*3],hit,by:u.id})};
Land.scare=function(x,z){const h=Math.atan2(z,x)+(R()-.5)*1.6;for(const d of this.deer)if(d.mode==='graze'&&Math.hypot(d.x-x,d.z-z)<26){d.mode='flee';d.wait=5+R()*2;let a=h+(R()-.5)*.5;const wild=Math.min(34,S.built.home*1.6);/* turn back towards the middle before the hills */if(Math.hypot(d.x,d.z)>78+wild)a+=Math.PI*.7;d.want=a}};
const T3={o:null};
Land.live=function(t,dt,day,season){const o=T3.o||(T3.o=new THREE.Object3D()),folk=[...this.folk.values()].filter(g=>g.visible).map(g=>g.userData),turn=(d,a,k)=>{let q=a-d.a;q=Math.atan2(Math.sin(q),Math.cos(q));d.a+=q*Math.min(1,dt*k)};
  /* spears */
  for(const s of this.darts){s.k+=dt*1.9;const e=s.b||[s.d.x,0,s.d.z],y=ground(e[0],e[2])+(s.hit?.9:.25),k=Math.min(1,s.k),at=k=>[lerp(s.a[0],e[0],k),lerp(s.a[1],y,k)+Math.sin(k*3.14)*1.3,lerp(s.a[2],e[2],k)],p=at(k),q=at(k+.03);s.m.position.set(...p);
    if(s.k<1){const f=Math.hypot(q[0]-p[0],q[2]-p[2]);s.m.rotation.y=Math.atan2(q[0]-p[0],q[2]-p[2]);s.m.rotation.x=Math.PI/2-Math.atan2(q[1]-p[1],f)}
    else if(!s.done){s.done=1;if(s.hit&&s.d.mode==='graze'){s.d.mode='dead';s.d.wait=60}this.scare(e[0],e[2])}}
  this.darts=this.darts.filter(s=>{if(s.k<8)return true;this.world.remove(s.m);return false});
  /* deer */
  for(const d of this.deer){d.wait-=dt;let v=0;
    if(d.mode==='gone'||d.mode==='dead'&&d.wait<0){if(d.mode==='dead'){d.mode='gone';d.wait=20;d.by=0}if(d.wait<0){const h=this.herds[d.herd];d.x=h.x+(R()-.5)*14;d.z=h.z+(R()-.5)*14;d.mode='graze';d.lie=0;d.by=0;d.tx=null}}
    else if(d.mode==='flee'){v=7.5;turn(d,d.want,5);if(d.wait<0){d.mode='graze';d.tx=null;d.wait=4;if(!d.settled)this.herds[d.herd]={x:d.x,z:d.z}}}
    else if(d.mode==='graze'){if(dt&&folk.some(u=>Math.abs(u.x-d.x)<8&&Math.hypot(u.x-d.x,u.z-d.z)<(u.prey?5.5:8)))this.scare(d.x,d.z);
      if(d.tx!=null){const q=Math.hypot(d.tx-d.x,d.tz-d.z);if(q<.4||d.wait<-20){d.tx=null;d.wait=5+R()*10}else{v=.8;turn(d,Math.atan2(d.tz-d.z,d.tx-d.x),2)}}
      else if(d.wait<0){const h=this.herds[d.herd];d.tx=h.x+(R()-.5)*20;d.tz=h.z+(R()-.5)*20;d.wait=0}}
    if(v&&dt){const x=d.x+Math.cos(d.a)*v*dt,z=d.z+Math.sin(d.a)*v*dt,y=ground(x,z);if(y<1.2||y>34||this.grown()&&this.inside(x,z,3)&&!this.inside(d.x,d.z,3)){d.want=(d.want||d.a)+1.3;d.a+=dt*4;d.tx=null}else{d.x=x;d.z=z}}
    d.ph+=dt*(v>2?13:v?5:0);const g=d.g;g.visible=d.mode!=='gone';if(!g.visible)continue;d.lie+=((d.mode==='dead'?1:0)-d.lie)*Math.min(1,dt*5);const run=v>2;
    g.position.set(d.x,ground(d.x,d.z)+(run?Math.abs(Math.sin(d.ph*.5))*.28:0)+d.lie*.24-d.lie*.05,d.z);g.rotation.y=-d.a;g.rotation.x=d.lie*1.45;
    d.legs.forEach((l,i)=>l.rotation.z=v?Math.sin(d.ph+(run?i<2?0:2.4:[0,3.14,3.14,0][i]))*(run?.85:.4):0);
    const down=d.mode==='graze'&&!v&&Math.sin(t*.35+d.herd*2+g.id)>-.45?-1.75:run?-.3:0;d.neck.rotation.z+=(down-d.neck.rotation.z)*Math.min(1,dt*2.5||.02)}
  /* rabbits hop, and bolt when someone comes close */
  this.rabbits.userData.l.forEach((r,i)=>{r.wait-=dt;if(dt&&r.k>=1){const f=folk.find(u=>Math.abs(u.x-r.x)<4&&Math.hypot(u.x-r.x,u.z-r.z)<4);if(f||r.wait<0){if(f)r.a=Math.atan2(r.z-f.z,r.x-f.x)+(R()-.5);else if(R()<.5)r.a+=(R()-.5)*2.5;const L=f?1.5:.55,x=r.x+Math.cos(r.a)*L,z=r.z+Math.sin(r.a)*L,y=ground(x,z);if(y>1.4&&Math.hypot(x,z)>7&&Math.hypot(x,z)<60&&!(this.solid||[]).some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+.3)){r.fx=r.x;r.fz=r.z;r.fy=r.y;r.x=x;r.z=z;r.y=y;r.k=0;r.big=f?1:0}else r.a+=2;r.wait=f?0:R()<.6?.25:2+R()*7}}
    r.k=Math.min(1,r.k+dt*(r.big?4:3));const k=r.k,has0=r.fx!=null;o.position.set(has0?lerp(r.fx,r.x,k):r.x,(has0?lerp(r.fy,r.y,k):r.y)+Math.sin(k*3.14)*(r.big?.35:.17),has0?lerp(r.fz,r.z,k):r.z);o.rotation.set(0,-r.a,0);o.scale.setScalar(1.15);o.updateMatrix();this.rabbits.setMatrixAt(i,o.matrix)});this.rabbits.instanceMatrix.needsUpdate=true;
  /* ducks, away in winter */
  this.ducks.visible=season!==3;this.ducks.userData.l.forEach((d,i)=>{const p=this.pond[d.g],a=d.a+t*.05*(d.g%2?1:-1),r=1.5+(i%4)*.9;o.position.set(p[0]+Math.cos(a)*r,.02+Math.sin(t*1.3+i)*.03,p[1]+Math.sin(a)*r);o.rotation.set(0,-a-(d.g%2?1.571:-1.571),0);o.scale.setScalar(1.25);o.updateMatrix();this.ducks.setMatrixAt(i,o.matrix)});this.ducks.instanceMatrix.needsUpdate=true;
  /* a fish jumps now and then */
  const f=this.fish,F=f.userData;F.t-=dt;if(F.t<0){F.t=3+R()*6;for(let i=0;i<30;i++){const x=-15+(R()-.5)*70,z=-38-R()*50;if(ground(x,z)<-.8){F.x=x;F.z=z;F.k=0;F.a=R()*6.28;break}}}F.k+=dt*1.25;f.visible=F.k<1&&season!==3;if(f.visible){f.position.set(F.x+Math.cos(F.a)*(F.k-.5)*1.4,Math.sin(F.k*3.14)*.9-.1,F.z+Math.sin(F.a)*(F.k-.5)*1.4);f.rotation.set(0,-F.a,Math.cos(F.k*3.14)*1.1);f.scale.setScalar(1.5)}
  this.ring.visible=F.k>.8&&F.k<2.6&&season!==3;if(this.ring.visible){const k=(F.k-.8)/1.8;this.ring.position.set(F.x+Math.cos(F.a)*.7,.06,F.z+Math.sin(F.a)*.7);this.ring.scale.setScalar(.3+k*2.4);this.ring.material.opacity=(1-k)*.55*(.2+.8*day)}
  /* butterflies on dry days in the warm half of the year */
  this.flies.visible=season<2&&day>.5&&this.skyU.uGrey.value<.3;if(this.flies.visible){this.flies.userData.l.forEach((b,i)=>{const q=t*.5+b.o,x=b.x+Math.sin(q)*1.6+Math.sin(q*2.7)*.5,z=b.z+Math.cos(q*.8)*1.6,y=b.y+.75+Math.sin(q*3.1)*.3,w=Math.abs(Math.sin(t*13+b.o))*1.25;for(const k of[0,1]){o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.set(0,q+(k?Math.PI:0),w);o.scale.setScalar(1);o.updateMatrix();this.flies.setMatrixAt(i*2+k,o.matrix)}});o.rotation.order='XYZ';this.flies.instanceMatrix.needsUpdate=true}};
