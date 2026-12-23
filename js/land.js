/* The valley: what you see once you come down through the clouds. Units are metres. */
const Land={scene:null,cam:null,yaw:.5,pitch:.2,dist:15,look:null,tod:.055,folk:new Map(),follow:null,G:{uT:{value:0},uSnow:{value:0},uAut:{value:0},uDry:{value:0}}};
const C=h=>new THREE.Color(h);
const n2=(x,z,s)=>noise(x*s+50,7.3,z*s+50),f2=(x,z,s,o)=>{let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*n2(x,z,s);n+=a;a*=.5;s*=2.07}return t/n};
function ground(x,z){const r=Math.hypot(x,z);let h=2.4+(f2(x,z,.012,4)-.45)*15*sstep(14,110,r)+(f2(x,z,.09,2)-.5)*.7*sstep(5,20,r);
  const a=Math.hypot((x+15)/150,(z+128)/88)+(f2(x,z,.016,3)-.5)*.55;h=lerp(-7,h,sstep(.74,1.12,a));
  const m=sstep(195,420,Math.hypot(x*.92,z+40)),rg=1-Math.abs(f2(x,z,.0075,5)*2-1);return h+m*(25+rg*rg*150)*(.55+.75*n2(x,z,.004))}
/* join shapes into one, each with its own colour */
function join(list){const p=[],n=[],c=[];for(const[g0,col,f]of list){const g=g0.index?g0.toNonIndexed():g0,P=g.attributes.position,N=g.attributes.normal,k=C(col);for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));const s=f?f(P.getX(i),P.getY(i),P.getZ(i)):1;c.push(k.r*s,k.g*s,k.b*s)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
function mat(o={},kind=''){const m=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o));const G=Land.G;
  m.customProgramCacheKey=()=>kind;m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
    s.vertexShader='uniform float uT;varying float vUp;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vUp=normal.y;vec4 w0=vec4(position,1.);
    #ifdef USE_INSTANCING
    w0=instanceMatrix*w0;
    #endif
    vW=(modelMatrix*w0).xyz;
    ${kind==='grass'?'float b=position.y*position.y*2.2;transformed.x+=b*(sin(uT*1.6+vW.x*.35+vW.z*.22)*.35+sin(uT*3.7+vW.x*1.3)*.1);':kind==='leaf'?'transformed.x+=max(position.y-1.5,0.)*.012*sin(uT*1.1+vW.x*.2);':''}`);
    s.fragmentShader='uniform float uSnow,uAut,uDry;varying float vUp;varying vec3 vW;float gh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float green=step(diffuseColor.r,diffuseColor.g);
    ${kind==='ground'?'float dn=gn(vW.xz*.55)*.5+gn(vW.xz*2.7)*.3+gn(vW.xz*11.)*.2;diffuseColor.rgb*=.72+dn*.56;':''}
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(${kind==='leaf'?'2.6,.98,.45':'1.5,1.02,.7'}),green*uAut);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.75,1.2,.72),green*uDry);
    ${kind==='plain'?'':`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.98),uSnow*smoothstep(${kind==='leaf'?'.05,.75':kind==='grass'?'-.2,3.4':'.35,.85'},vUp${kind==='ground'?'+gn(vW.xz*.3)*.4-.2':''})*step(.6,vW.y));`}`);if(kind==='grass')s.fragmentShader=s.fragmentShader.split('gl_FrontFacing').join('true')};return m}
const shadow=(m,a=true,b=true)=>{m.castShadow=a;m.receiveShadow=b;return m};
/* pad is how far a plant must stand from a new building before it is cleared away */
function scatter(geo,m,list,cast=true,pad=.3){const I=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.rotation.set(a.tx||0,a.r||0,0);o.scale.set(a.s,a.s*(a.h||1),a.s);o.updateMatrix();I.setMatrixAt(i,o.matrix);if(a.c)I.setColorAt(i,a.c)});I.frustumCulled=false;Land.plants.push([I,list,pad]);Land.world.add(shadow(I,cast,true));return I}
const Vert={};
Land.init=function(){const sc=this.scene=new THREE.Scene();sc.fog=new THREE.FogExp2(0xbcd0dc,.0021);this.cam=new THREE.PerspectiveCamera(42,1,.2,2500);this.look=V3(0,3.2,0);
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
Land.build=function(){if(this.world){this.scene.remove(this.world);this.world.traverse(o=>o.geometry&&o.geometry.dispose())}
  const W=this.world=new THREE.Group();this.scene.add(W);this.folk.clear();this.follow=null;this.key='';this.plants=[];this.cleared=new Set();this.plots=plotTown();
  /* terrain: finer near the camp */
  const N=innerWidth<700?220:300,g=new THREE.PlaneGeometry(2,2,N,N);g.rotateX(-Math.PI/2);const P=g.attributes.position,col=[],w=t=>Math.sign(t)*(Math.abs(t)*140+Math.pow(Math.abs(t),3)*560);
  for(let i=0;i<P.count;i++){const x=w(P.getX(i)),z=w(P.getZ(i));P.setXYZ(i,x,ground(x,z),z)}g.computeVertexNormals();
  const a=C(0x5f7f35),b=C(0x86963f),rock=C(0x766d62),sand=C(0xc4ad7c),mud=C(0x5a6a52),snow=C(0xeef3f8),dark=C(0x3c5a2c),k=C(0);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),up=g.attributes.normal.getY(i),v=f2(x,z,.03,3);k.copy(a).lerp(b,sstep(.35,.65,v)).lerp(dark,sstep(12,45,y)*.8).lerp(rock,Math.max(sstep(.86,.70,up),sstep(48,78,y+v*20))).lerp(snow,sstep(82,112,y+v*34)*sstep(.42,.66,up)).lerp(sand,sstep(1.7,.7,y+(v-.5)*.8)).lerp(mud,sstep(0,-2.5,y));
    const path=sstep(3.6,1.6,Math.hypot(x,z)+(v-.5)*3);k.lerp(sand,path*.45);col.push(k.r,k.g,k.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));W.add(shadow(new THREE.Mesh(g,mat({},'ground')),false,true));
  /* lake */
  const wg=new THREE.PlaneGeometry(420,300,140,100);wg.rotateX(-Math.PI/2);wg.translate(-15,0,-130);const dp=[];for(let i=0;i<wg.attributes.position.count;i++)dp.push(-ground(wg.attributes.position.getX(i),wg.attributes.position.getZ(i)));wg.setAttribute('dp',new THREE.Float32BufferAttribute(dp,1));
  const sk=this.skyU;this.watU={uT:this.G.uT,uSun:sk.uSun,uHor:sk.uHor,uZen:sk.uZen,uGlow:sk.uGlow,uFog:{value:this.scene.fog.color},uL:{value:1},uSnow:this.G.uSnow};
  W.add(new THREE.Mesh(wg,new THREE.ShaderMaterial({transparent:true,uniforms:this.watU,vertexShader:'attribute float dp;varying float d;varying vec3 w;void main(){d=dp;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying float d;varying vec3 w;uniform float uT,uL,uSnow;uniform vec3 uSun,uHor,uZen,uGlow,uFog;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float H(vec2 p){return n(p*.35+uT*vec2(.22,.3))*.6+n(p*1.1-uT*vec2(.4,.25))*.26+n(p*3.1+uT*vec2(.6,-.5))*.1;}
  void main(){if(d<-.05)discard;vec3 v=cameraPosition-w;float L=length(v);v/=L;float e=.12,q=H(w.xz),fd=1./(1.+L*.03);vec3 N=normalize(vec3((q-H(w.xz+vec2(e,0)))/e*.30*fd,1.,(q-H(w.xz+vec2(0,e)))/e*.30*fd));
  float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);vec3 r=reflect(-v,N);vec3 sky=mix(uHor,uZen,pow(max(r.y,0.),.5))+uGlow*pow(max(dot(r,uSun),0.),8.)*.35;
  vec3 c=mix(mix(vec3(.10,.36,.36),vec3(.02,.13,.19),smoothstep(0.,5.,d))*uL,sky,clamp(f+.08,0.,1.));c+=uGlow*pow(max(dot(r,uSun),0.),260.)*2.2*step(0.,uSun.y);
  float foam=smoothstep(.32,.0,d+.16*sin(uT*.9+w.x*.25+n(w.xz)*5.))*.55*n(w.xz*3.);c=mix(c,vec3(.95)*uL,foam);c=mix(c,vec3(.78,.86,.92)*uL,uSnow*.45*smoothstep(3.,.5,d));
  c=mix(c,uFog,1.-exp(-L*L*.0021*.0021));gl_FragColor=vec4(c,clamp(.30+d*.55+f,0.,.97));}`})));
  /* plants */
  const blob=(r,x,y,z,s=1)=>{const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+(noise(a*2.2/r+x*9+30,b*2.2/r+30,c*2.2/r+z*9+30)-.5)*.55;p.setXYZ(i,a*k+x,b*k*s+y,c*k+z);const l=Math.hypot(a,b,c),w=(k-1)*.9;g.attributes.normal.setXYZ(i,a/l,b/l+w,c/l)}return g};
  const shade=(lo,hi)=>(x,y)=>.55+.6*sstep(lo,hi,y),trunk=(a,b,h,y)=>new THREE.CylinderGeometry(a,b,h,7).translate(0,y,0);
  const oak=join([[trunk(.13,.3,3,1.4),0x6b5140],[blob(1.5,0,4.1,0,.85),0x4f7a2c,shade(2.6,5.6)],[blob(1.15,1.2,3.4,.3,.8),0x4a7429,shade(2.4,4.6)],[blob(1.1,-1.1,3.5,-.4,.8),0x557f30,shade(2.4,4.7)],[blob(1,.1,3.3,1.15,.8),0x5a8433,shade(2.3,4.4)],[blob(1,-.2,3.4,-1.2,.8),0x466f28,shade(2.3,4.5)]]);
  const pine=join([[trunk(.1,.24,2.2,1),0x5e4636],...[0,1,2,3,4,5].map(i=>{const g=new THREE.ConeGeometry(1.75-i*.27,1.9-i*.12,11,2);const p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<-.6){const a=Math.atan2(p.getZ(j),p.getX(j)),q=1+.16*Math.sin(a*5+i);p.setXYZ(j,p.getX(j)*q,p.getY(j)-.18*Math.sin(a*5+i),p.getZ(j)*q)}g.translate(0,2+i*.92,0);g.computeVertexNormals();return[g,[0x2c5130,0x31592f,0x2a4d30][i%3],(x,y,z)=>.5+.75*sstep(1.6-i*.27,.2,Math.hypot(x,z))*.35+.3*sstep(1,7,y)]})]);
  const spots=(n,rmin,rmax,ok)=>{const o=[];for(let i=0;i<n*8&&o.length<n;i++){const a=R()*6.283,r=rmin+(rmax-rmin)*Math.sqrt(R()),x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y>1.3&&ok(x,y,z,r))o.push({x,y:y-.05,z,r:R()*6.28,s:1})}return o};
  const wood=(x,z)=>f2(x+400,z,.02,3);
  const view=(x,z)=>!(z<0&&Math.abs(x)<9-z*.35)&&!(z>0&&z<40&&Math.abs(x-z*.5)<9);
  scatter(oak,mat({},'leaf'),spots(170,15,190,(x,y,z,r)=>wood(x,z)>.49&&y<26&&(r>75||view(x,z))).map(o=>({...o,s:1+R()*.9})),true,2.4);
  scatter(pine,mat({},'leaf'),spots(1300,26,400,(x,y,z,r)=>wood(z,x)>.45&&y<74&&(r>75||view(x,z))).map(o=>({...o,s:.9+R()*1.3,h:.9+R()*.4})),true,2);
  const rg=new THREE.IcosahedronGeometry(.5,1),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const a=rp.getX(i),b=rp.getY(i),c=rp.getZ(i),k=.75+noise(a*3+9,b*3+9,c*3+9)*.6;rp.setXYZ(i,a*k*1.3,b*k*.8,c*k)}rg.computeVertexNormals();
  scatter(join([[rg,0x8b857a]]),mat({},'rock'),spots(260,7,220,()=>true).map(o=>({...o,s:.4+Math.pow(R(),4)*4})),true,1.6);
  const berry=[];for(let i=0;i<22;i++){const a=i*2.4,r=.62;berry.push([new THREE.SphereGeometry(.055,6,5).translate(Math.cos(a)*r*Math.cos(i*.13-.4),.55+Math.sin(i*.6)*.35,Math.sin(a)*r),0x3d4b9a])}
  this.bushes=spots(34,9,48,(x,y,z)=>true);scatter(join([[blob(.62,0,.45,0,.85),0x3f6a2c,shade(0,1)],[blob(.42,.45,.35,.2,.85),0x4a7631,shade(0,.8)],...berry]),mat({},'leaf'),this.bushes.map(o=>({...o,s:.8+R()*.6})));
  /* grass */
  const bl=[],bn=[],bc=[];for(let j=0;j<3;j++){const a=j*2.1,cx=Math.cos(a),sx=Math.sin(a),L=j*.12,q=[[-.022,0],[.022,0],[-.014,.26],[.022,0],[.014,.26],[-.014,.26],[-.014,.26],[.014,.26],[.03,.52-L]];for(const[x,y]of q){bl.push(x*cx+cx*j*.05,y,x*sx+sx*.08+y*y*.35*sx);bn.push(0,1,0);const s=.5+y*1.25;bc.push(s,s,s*.92)}}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bl,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(bn,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));
  const gn=innerWidth<700?14000:42000,gl=[];for(let i=0;i<gn;i++){const a=R()*6.283,r=1.8+Math.pow(R(),.72)*62,x=Math.cos(a)*r,z=Math.sin(a)*r,y=ground(x,z);if(y<1.35)continue;const v=f2(x,z,.03,3),t=sstep(2,4.5,r+(v-.5)*3);if(R()>t)continue;gl.push({x,y:y-.03,z,r:R()*6.28,s:.55+R()*.75+v*.4,c:C(0x7f9f45).lerp(C(0xb0b257),sstep(.35,.65,v)*.8+R()*.2)})}
  scatter(bg,mat({side:THREE.DoubleSide},'grass'),gl,false);
  const pet=join([[new THREE.OctahedronGeometry(.055,0).translate(0,.36,0),0xffffff],[new THREE.CylinderGeometry(.006,.008,.36,3).translate(0,.18,0),0x66803a]]);
  const fc=[0xf6f1e4,0xf0c64a,0xc98bd0,0xe87f68].map(C);scatter(pet,mat({},'plain'),spots(900,4,55,(x,y,z)=>f2(x+90,z,.05,2)>.52).map(o=>({...o,s:.8+R()*.7,c:fc[Math.floor(n2(o.x,o.z,.08)*3.99)]})),false);
  /* deer and birds */
  const L=(x,z)=>[new THREE.CylinderGeometry(.045,.03,.8,5).translate(x,.4,z),0x7d5a3c];
  const deer=join([[new THREE.SphereGeometry(.34,12,8).scale(1.75,.95,.85).translate(0,1,0),0x9a6d45,(x,y)=>.8+.35*sstep(.7,1.2,y)],[new THREE.CylinderGeometry(.1,.17,.75,8).rotateZ(-.55).translate(.68,1.42,0),0x9a6d45],[new THREE.SphereGeometry(.14,8,6).scale(1.7,.9,.85).translate(.98,1.72,0),0x8d633e],L(.4,.15),L(.4,-.15),L(-.4,.15),L(-.4,-.15),[new THREE.ConeGeometry(.05,.18,5).translate(.86,1.92,.1),0x8d633e],[new THREE.ConeGeometry(.05,.18,5).translate(.86,1.92,-.1),0x8d633e]]);
  this.deer=[0,1,2,3].map(i=>{const m=shadow(new THREE.Mesh(deer,mat({},'plain')));m.userData={a:.35+i*.1,r:34+i*2.6,t:i*3};W.add(m);return m});
  const bw=new THREE.BufferGeometry();bw.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.12,0,0,-.12,.55,0,-.05,0,0,-.12,0,0,.12,-.55,0,-.05],3));this.birds=[...Array(11)].map((_,i)=>{const m=new THREE.Mesh(bw.clone(),new THREE.MeshBasicMaterial({color:0x2c2f36,side:THREE.DoubleSide}));m.userData.i=i;W.add(m);return m});
  this.camp=new THREE.Group();W.add(this.camp)};
/* ---- the town ---- */
const Paint={};const paint=k=>Paint[k]||(Paint[k]=mat({},k));
/* where everything will stand. Worked out from the seed alone, so nothing moves when you come back. */
function plotTown(){const used=[[0,0,6.5]],lane=(x,z,r)=>z<-16&&Math.abs(x-z*.45)<4+r;
  const fits=(x,z,r,steep)=>{const h=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>ground(x+a,z+b)),lo=Math.min(...h);return lo>1.3&&Math.max(...h)-lo<r*steep&&!lane(x,z,r)&&!used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+r)};
  const put=(x,z,r)=>{for(const steep of[.35,.6,1.2])for(let i=0;i<500;i++){const a=i*2.4,d=Math.sqrt(i)*1.7,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(fits(X,Z,r,steep)){used.push([X,Z,r]);return{x:X,z:Z,r}}}return{x,z,r}};
  const home=[],field=[{x:-12.7,z:11,r:6}];
  /* the first twelve huts and the first field keep the places they have always had */
  for(let i=0;i<12;i++){const a=.5+i*.62+(i>4?.3:0),r=9.5+(i%2)*3.2+(i>5?5:0),x=Math.cos(a)*r,z=Math.sin(a)*r;home.push({x,z,r:2.6});used.push([x,z,2.6])}used.push([-12.7,11,6]);
  const P={home,field,well:put(7.5,-3,1.7),market:put(-17,-7,4.6),granary:put(16,-14,2.8),workshop:put(-24,0,4.4),hall:put(22,10,6.6),pen:put(-14,24,4)};
  for(let i=1;i<8;i++)field.push(put(-28-(i%3)*12,14+Math.floor(i/3)*13,5.6));
  for(let i=12;i<HOMES;i++){const a=i*2.4,r=19+Math.sqrt(i-11)*5;home.push(put(Math.cos(a)*r,Math.sin(a)*r,2.9))}
  let z=-15;while(z>-95&&ground(-24,z)>.35)z-=.5;P.docks={x:-24,z:z+1.5,r:2,turn:0};return P}
const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),pole=(r,h,x,y,z)=>new THREE.CylinderGeometry(r,r*1.15,h,6).translate(x,y,z);
/* a pitched roof with its ridge along z */
function gable(w,h,d,y,x=0){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(x,y,-d/2)}
const rough=(k,s=4)=>(x,y,z)=>k+.4*noise(x*s+50,y*s+50,z*s+50);
/* every building faces +x, and is turned to face the fire */
const SHAPE={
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
  frame:()=>join([...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>[pole(.035,1.3,x,.5,z),0x7a6148]),...[-1,1].flatMap(k=>[[box(2,.05,.05,0,1.05,k),0x8a7050],[box(.05,.05,2,k,1.05,0),0x8a7050]])]),
  logs:()=>join([0,1,2,3,4,5].map(i=>[new THREE.CylinderGeometry(.13,.13,2.2,7).rotateX(1.571).translate((i%3)*.28+(i>2?.14:0),.13+(i>2?.23:0),0),0x7a5a3e]))};
const Shape={};const shape=k=>Shape[k]||(Shape[k]=SHAPE[k]());
/* fell the trees and cut the grass where something is about to stand */
Land.clearFor=function(a,r){const k=a.x.toFixed(1)+a.z.toFixed(1);if(this.cleared.has(k))return;this.cleared.add(k);const none=new THREE.Matrix4().makeScale(0,0,0);
  for(const[I,list,pad]of this.plants){let hit=false;list.forEach((o,i)=>{if(Math.abs(o.x-a.x)<r+pad&&Math.hypot(o.x-a.x,o.z-a.z)<r+pad){I.setMatrixAt(i,none);hit=true}});if(hit)I.instanceMatrix.needsUpdate=true}
  this.bushes=this.bushes.filter(o=>Math.hypot(o.x-a.x,o.z-a.z)>r+.4)};
Land.drawTown=function(){const b=S.built,s=S.site,stage=s?Math.min(3,Math.floor(s.done/s.need*4)):0,key=[...Object.values(b),s&&s.k,stage,has('fire'),has('drying'),has('pottery'),has('herding')].join();if(key===this.key)return;this.key=key;
  const c=this.camp,P=this.plots;for(const m of[...c.children]){c.remove(m);if(m.isInstancedMesh)m.dispose();else if(m.userData.own)m.geometry.dispose();if(m.isSprite)m.material.dispose()}this.flames=null;this.boats=[];this.goats=[];this.solid=[];
  const turn=a=>a.turn!=null?a.turn:Math.atan2(a.z,-a.x),at=(m,x,z,r=0)=>{m.position.set(x,ground(x,z),z);m.rotation.y=r;c.add(shadow(m));return m},own=l=>{const m=new THREE.Mesh(join(l),paint('plain'));m.userData.own=1;return m};
  const many=(k,list,m=paint('rock'))=>{if(!list.length)return;const I=new THREE.InstancedMesh(k.isBufferGeometry?k:shape(k),m,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a.x,ground(a.x,a.z),a.z);o.rotation.y=turn(a);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;c.add(m===this.glow?I:shadow(I))};
  const one=(k,a)=>{this.clearFor(a,a.r);if(a.r>2)this.solid.push([a.x,a.z,a.r*.82]);const m=at(new THREE.Mesh(shape(k),paint('rock')),a.x,a.z,turn(a));return m};
  if(has('fire')){const l=[];for(let i=0;i<9;i++){const a=i*.698;l.push([new THREE.DodecahedronGeometry(.15,0).translate(Math.cos(a)*.55,.05,Math.sin(a)*.55),0x7d776d])}for(let i=0;i<4;i++)l.push([new THREE.CylinderGeometry(.05,.06,.8,6).rotateZ(1.2).rotateY(i*1.57).translate(0,.14,0),0x3b2a1e]);at(own(l),0,0);
    this.flames=[...Array(12)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:i%3?0xff7a22:0xffc04d,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.userData.o=i/12;c.add(s);return s})}
  if(has('drying')){const l=[-1,1].map(s=>[new THREE.CylinderGeometry(.04,.05,1.7,6).translate(s,.85,0),0x6b5140]);l.push([new THREE.CylinderGeometry(.03,.03,2.2,6).rotateZ(1.571).translate(0,1.6,0),0x6b5140]);for(let i=0;i<6;i++)l.push([box(.18,.5,.04,-.8+i*.32,1.32,0),0x9c4f3c]);at(own(l),-4.6,2,.6)}
  if(has('pottery'))for(let i=0;i<4;i++)at(own([[lathe([[0,0],[.14,.02],[.24,.22],[.2,.42],[.12,.5],[.15,.56]]),0xa85f3c]]),2.6+i*.5,2.6+(i%2)*.4);
  /* homes: brick houses take the place of the oldest huts */
  const homes=P.home.slice(0,b.home);homes.forEach(a=>{this.clearFor(a,2.6);this.solid.push([a.x,a.z,2.2])});many('home',homes.slice(b.brick));many('brick',homes.slice(0,b.brick));
  this.glow=this.glow||new THREE.MeshBasicMaterial({color:0xff9238,transparent:true,opacity:0});
  const face=(w,h,x,y,z)=>[new THREE.PlaneGeometry(w,h).rotateY(1.571).translate(x,y,z),0xffffff];Shape.hutGlow=Shape.hutGlow||join([[new THREE.SphereGeometry(.625,12,8).scale(.5,1.25,1).translate(1.62,.35,0),0xffffff]]);Shape.houseGlow=Shape.houseGlow||join([face(.5,.5,1.62,1.45,1.25),face(.5,.5,1.62,1.45,-1.25)]);
  many(Shape.hutGlow,homes.slice(b.brick),this.glow);many(Shape.houseGlow,homes.slice(0,b.brick),this.glow);
  for(const k of['well','granary','workshop','market','hall','docks'])if(b[k]){const m=one(k,P[k]);if(k==='docks')m.position.y=0}
  if(b.docks)for(const[x,z,r]of[[1.8,-9,.1],[-1.9,-12,-.15]]){const m=shadow(new THREE.Mesh(shape('boat'),paint('plain')));m.position.set(P.docks.x+x,.22,P.docks.z+z);m.rotation.y=r;c.add(m);this.boats.push(m)}
  if(has('herding')){one('pen',P.pen);this.solid.pop();for(let i=0;i<6;i++){const m=shadow(new THREE.Mesh(shape('goat'),paint('plain')));m.userData={a:i*1.05,r:.8+(i%3)*.8};c.add(m);this.goats.push(m)}}
  /* fields */
  const wheat=[];P.field.slice(0,b.field).forEach((a,k)=>{this.clearFor(a,a.r);for(let i=0;i<340;i++){const x=a.x-4.4+(i%20)*.45+R()*.12,z=a.z-5+Math.floor(i/20)*.62;if(ground(x,z)>1&&!homes.some(h=>Math.hypot(h.x-x,h.z-z)<2.4))wheat.push([x,z])}});
  if(wheat.length){const m=Paint.wheat||(Paint.wheat=new THREE.MeshLambertMaterial({color:0xe0bd55}));Shape.stalk=Shape.stalk||new THREE.ConeGeometry(.045,1,5).translate(0,.5,0);const I=new THREE.InstancedMesh(Shape.stalk,m,wheat.length),o=new THREE.Object3D();wheat.forEach(([x,z],i)=>{o.position.set(x,ground(x,z),z);o.rotation.set(.1,R()*6,.08);o.scale.setScalar(1+R()*.24);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;c.add(shadow(I))}
  /* whatever is going up now: a frame of poles, timber beside it, and the building rising inside */
  this.siteAt=null;if(s){const a=s.k==='home'?P.home[b.home]:s.k==='brick'?P.home[b.brick]:s.k==='field'?P.field[b.field]:P[s.k];if(a){this.siteAt=a;this.clearFor(a,a.r);const r=turn(a),w=s.k==='docks'?1.4:a.r*.8,f=at(new THREE.Mesh(shape('frame'),paint('plain')),a.x,a.z,r);f.scale.set(w,s.k==='field'?.6:1.4+stage*.55,w);
    at(new THREE.Mesh(shape('logs'),paint('plain')),a.x*(1-(a.r+.8)/Math.hypot(a.x,a.z)),a.z*(1-(a.r+.8)/Math.hypot(a.x,a.z)),r+.6);
    if(stage&&!['field','brick','docks'].includes(s.k)){const m=at(new THREE.Mesh(shape(s.k),paint('rock')),a.x,a.z,r);m.scale.y=stage*.27}}}};
/* ---- people ---- */
const DRAWN=()=>innerWidth<760?14:26; /* the most people drawn at once; the rest live on in the numbers */
const dress=()=>has('weaving')?2:has('clothing')?1:0;
const SKIN=[0xa06a47,0xb07a55,0x8c5a3c,0xba8560];
function lathe(pts,seg=12){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg)}
Land.figure=function(p){const g=new THREE.Group(),b=new THREE.Group(),f=p.sex==='f',sk=SKIN[p.id%4],hair=[0x1d1512,0x2a1a12,0x3a2417][p.id%3],hide=has('weaving')?[0xb9a27c,0x7d6a86,0x5f7f88,0xa8664a][p.id%4]:has('clothing')?0x8a6642:0x6f7a3c,m=paint('plain'),M=(l)=>shadow(new THREE.Mesh(join(l),m));g.add(b);
  const torso=M([[lathe(f?[[.0,.86],[.155,.88],[.165,.96],[.115,1.12],[.14,1.28],[.15,1.36],[.06,1.44],[.05,1.52]]:[[.0,.86],[.135,.88],[.14,.98],[.135,1.12],[.175,1.3],[.185,1.38],[.07,1.46],[.06,1.54]]).scale(1,1,.72),sk],
    [lathe(f?[[.21,.62],[.2,.72],[.178,.9],[.13,1.12],[.158,1.28],[.162,1.37],[.13,1.40]]:has('clothing')?[[.2,.64],[.19,.74],[.158,.92],[.153,1.12],[.192,1.3],[.196,1.38],[.15,1.42]]:[[.2,.62],[.19,.72],[.158,.9],[.15,1.02]]).scale(1,1,.78),hide,(x,y,z)=>.78+.35*noise(x*20+9,y*9+9,z*20+9)]]);
  const head=M([[new THREE.SphereGeometry(.105,14,12).scale(.88,1.14,.95).translate(0,.1,0),sk],[new THREE.SphereGeometry(.118,14,10,0,6.284,0,1.75).scale(.93,1.1,1).rotateX(-.42).translate(0,.115,-.014),hair],[new THREE.SphereGeometry(.022,6,5).translate(0,.085,.1),sk],[new THREE.SphereGeometry(.011,6,5).translate(.036,.115,.092),0x17100c],[new THREE.SphereGeometry(.011,6,5).translate(-.036,.115,.092),0x17100c],
    ...(f?[[lathe([[.0,-.24],[.07,-.2],[.1,-.05],[.098,.12]]).scale(1,1,.55).translate(0,0,-.062),hair]]:[[new THREE.SphereGeometry(.066,10,8).scale(1,.62,.62).translate(0,-.002,.05),hair]])]);head.position.y=1.54;b.add(torso,head);
  const limb=(r1,r2,l,c)=>[new THREE.CylinderGeometry(r1,r2,l,9).translate(0,-l/2,0),c],ball=(r,y,c,z=0,s=1)=>[new THREE.SphereGeometry(r,9,7).scale(1,1,s).translate(0,y,z),c];
  const mk=(x,y,a,q,c,end)=>{const u=new THREE.Group();u.position.set(x,y,0);u.add(M([limb(a[0],a[1],q,c),ball(a[0],0,c)]));const l=new THREE.Group();l.position.y=-q;l.add(M([limb(a[1],a[2],q*.95,c),ball(a[1],0,c),end]));u.add(l);u.low=l;b.add(u);return u};
  const w=f?.165:.205;g.userData={b,head,arm:[1,-1].map(s=>mk(s*w,1.36,[.046,.036,.026],.29,sk,ball(.036,-.31,sk))),leg:[1,-1].map(s=>mk(s*.075,.88,[.075,.052,.034],.42,sk,ball(.045,-.42,sk,.045,2.1))),x:0,z:0,yaw:0,wait:1+R()*3,ph:R()*6,act:'idle',id:p.id,sex:p.sex,hide:dress()};
  return g};
/* a point just outside a building's door, on the side that faces the fire */
const door=(a,out=.6)=>{const d=Math.hypot(a.x,a.z)||1,k=1-(a.r+out)/d;return[a.x*k,a.z*k]};
Land.homeOf=function(p){const n=S.built.home;if(!n)return null;const key=!adult(p)&&p.par[0]?p.par[0]:p.sex==='m'&&p.mate?p.mate:p.id;return this.plots.home[key%n]};
Land.goal=function(p){const u=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],h=hourNow(),slow=speed<=1440,P=this.plots,b=S.built,near=(a,r,act)=>{const d=door(a);return[d[0]+(R()-.5)*r,d[1]+(R()-.5)*r,act]},big=(App.alive||0)>14&&b.home>4;
  if(slow&&asleep(h)){if(big)return[...door(this.homeOf(p),-.2),'in'];const a=p.id*2.4;return[...u(a,2.1+p.id%3*.5),'sleep']}
  if(slow&&(MEAL.includes(h)||h>=19)){const i=Math.max(0,[...this.folk.keys()].indexOf(p.id));return big?i<7?[...u(i*.898,1.8),'sit']:i<18?[...u(i*.571+.3,3),'sit']:[...u(i*.7,4.3),'sit']:[...u(p.id*2.4+R()*.3,1.7),'sit']}
  if(!adult(p))return big?[...u(R()*6.28,4+R()*8),R()<.4?'sit':'stand']:[...u(R()*6.28,1.9+R()*1.5),'sit'];
  const pl=planOf(p);
  if(pl==='fish'){if(b.docks)return[P.docks.x+(R()-.5)*7,P.docks.z+1+R()*2,'stand'];for(let i=0;i<40;i++){const x=(R()-.5)*30,z=-15-i*2;if(ground(x,z)<.7)return[x,z+2.5,'stand']}}
  if(pl==='farm'){const a=has('herding')&&R()<.2?P.pen:P.field[Math.floor(R()*Math.max(1,b.field))];return[a.x+(R()-.5)*7,a.z+(R()-.5)*8,'crouch']}
  if(pl==='gather'&&this.bushes.length){const b=this.bushes[Math.floor(R()*this.bushes.length)];return[b.x+.9,b.z+.5,'crouch']}
  if(pl==='hunt'||pl==='explore')return[...u(R()*3.1,(big?40:22)+R()*22),'stand'];
  if(pl==='build')return this.siteAt?near(this.siteAt,3,R()<.5?'crouch':'stand'):[...u(R()*6.28,7+R()*5),'crouch'];
  if(pl==='craft')return near(b.workshop?P.workshop:this.homeOf(p)||P.well,3,'crouch');
  if(pl==='trade'&&b.market)return[P.market.x+(R()-.5)*5,P.market.z+(R()-.5)*5,'stand'];
  if(pl==='care'&&b.home)return near(P.home[Math.floor(R()*b.home)],1.5,'stand');
  return[...u(R()*6.28,1.9+R()*1.5),pl==='experiment'?'crouch':'sit']};
Land.sync=function(){if(!S||!this.world)return;const live=S.people.filter(p=>p.alive),ids=new Map(live.map(p=>[p.id,p])),drop=id=>{const g=this.folk.get(id);this.world.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());this.folk.delete(id)};
  App.alive=live.length;if(this.follow!=null&&!ids.has(this.follow))this.follow=null;this.drawTown();
  /* choose who is drawn: whoever you follow, the most important, then the nearest to where you look */
  let show=live;const most=DRAWN();if(live.length>most){const key=new Set(keyPeople(8).map(p=>p.id)),far=new Map(live.map(p=>{const g=this.folk.get(p.id),a=g?[g.userData.x,g.userData.z]:this.homeOf(p)?door(this.homeOf(p)):[9,0];return[p.id,Math.hypot(a[0]-this.look.x,a[1]-this.look.z)-(g?8:0)-(key.has(p.id)?1e3:0)-(p.id===this.follow?1e6:0)]}));show=live.slice().sort((a,b)=>far.get(a.id)-far.get(b.id)).slice(0,most)}
  const want=new Set(show.map(p=>p.id));for(const[id,g]of[...this.folk])if(!want.has(id)||g.userData.hide!==dress())drop(id);
  let fresh=this.folk.size?5:99;const crowd=live.length>14;
  show.forEach((p,i)=>{let g=this.folk.get(p.id);if(!g){if(fresh--<=0)return;g=this.figure(p);const h=crowd&&this.homeOf(p),a=i<2?(i?.35:2.6):R()*6.28,r=i<2?1.1:3+R()*3,at=h?door(h):[Math.cos(a)*r,Math.sin(a)*r];g.userData.x=at[0];g.userData.z=at[1];g.userData.yaw=i<2?(i?-1.1:1.1)+.45:R()*6;if(crowd)g.userData.wait=R();this.world.add(g);this.folk.set(p.id,g)}g.scale.setScalar(p.age<18*365?.36+.62*Math.pow(p.age/6570,.75):p.sex==='f'?1:1.06)})};
const SKY=[[-.25,0x04070f,0x0f1a2c,0x000000],[-.06,0x14213f,0x5a4a5e,0xb04a2a],[.06,0x3c6696,0xeeb184,0xff9a4c],[.25,0x3a7cc0,0xc4d8e0,0xffd9a0],[1,0x2467b4,0xb4d3e8,0xfff0d0]];
Land.frame=function(t,dt){const G=this.G,fx=S.fx,se=seasonOf(S.day);G.uT.value=t;const to=(u,v,r=.6)=>u.value+=(v-u.value)*Math.min(1,dt*r);to(G.uSnow,se===3?1:0);to(G.uAut,se===2?1:se===3?.6:0);to(G.uDry,fx.drought?.8:0);to(this.skyU.uGrey,fx.storm?1:fx.rain?.8:0);to(this.skyU.uSign,fx.sign?1:0,1);const grey=this.skyU.uGrey.value;
  if(speed<=1440){let d=((S.clock%1*24-5.5)/24+1)%1-this.tod;d-=Math.round(d);this.tod=(this.tod+d*Math.min(1,dt*(speed>1?6:2.5))+1)%1}else this.tod=(this.tod+dt/260)%1;let th=this.tod<.62?this.tod/.62*Math.PI:Math.PI+(this.tod-.62)/.38*Math.PI;const el=Math.sin(th),sd=this.skyU.uSun.value.set(Math.cos(th)*.95,el*.85,-.55).normalize();
  let i=0;while(i<SKY.length-2&&sd.y>SKY[i+1][0])i++;const k=clamp((sd.y-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),0,1),mix=j=>C(SKY[i][j]).lerp(C(SKY[i+1][j]),k),z=mix(1),h=mix(2),gl=mix(3),day=sstep(-.12,.2,sd.y),gy=C(0x8b97a2).multiplyScalar(.25+.75*day);
  this.skyU.uZen.value.copy(z).lerp(gy,grey*.8);this.skyU.uHor.value.copy(h).lerp(gy,grey*.8);this.skyU.uGlow.value.copy(gl);this.skyU.uNight.value=1-sstep(-.18,.04,sd.y);this.scene.fog.color.copy(this.skyU.uHor.value);this.scene.fog.density=.0021+grey*.004;this.watU.uL.value=.12+.88*day;
  const s=this.sunL,up=sd.y>-.03,ld=up?sd:V3(-.35,.52,-.8).normalize(),f=this.look;s.target.position.copy(f);s.position.copy(f).addScaledVector(ld,180);s.color.set(up?0xffffff:0x8fb0e8);if(up)s.color.lerp(C(0xff9a55),1-sstep(.02,.4,sd.y));s.intensity=(up?1.0*sstep(-.03,.12,sd.y):.32*sstep(-.03,-.14,sd.y))*(1-grey*.7);
  this.hemi.color.copy(this.skyU.uZen.value).lerp(C(0xffffff),.35);this.hemi.groundColor.set(0x7a6f4a);this.hemi.intensity=.25+.38*day;
  /* people */
  const ps=new Map(S.people.map(p=>[p.id,p]));for(const[id,g]of this.folk){const u=g.userData,p=ps.get(id),mv=speed>0;if(!p)continue;
    if(mv){if(u.act==='walk'){const dx=u.tx-u.x,dz=u.tz-u.z,d=Math.hypot(dx,dz),v=(p.health<40?.7:1.5)*g.scale.x*(speed>1?1.6:1)*dt;if(d<.15){u.act=u.next;u.wait=(4+R()*7)*(speed===1?3:1)}else{let nx=u.x+dx/d*v,nz=u.z+dz/d*v;/* walk round buildings, not through them */for(const[sx,sz,r]of this.solid||[]){const ex=nx-sx,ez=nz-sz,q=Math.hypot(ex,ez)||.01;if(q<r&&Math.hypot(u.tx-sx,u.tz-sz)>r){nx=sx+ex/q*r-ez/q*v*.8;nz=sz+ez/q*r+ex/q*v*.8}}if(ground(nx,nz)<.45){u.act='stand';u.wait=2}else{u.x=nx;u.z=nz}let a=Math.atan2(dx,dz)-u.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));u.yaw+=a*Math.min(1,dt*6)}}
      else{const abed=u.act==='sleep'||u.act==='in',late=speed<=1440&&asleep(hourNow());u.wait-=dt;if(abed!==late||!late&&u.wait<0){[u.tx,u.tz,u.next]=this.goal(p);u.act='walk'}}}g.visible=u.act!=='in';
    const w=mv&&u.act==='walk';u.ph+=dt*(w?6.5*(speed>1?1.4:1):1);const sn=Math.sin(u.ph),E=(o,x,v)=>o.rotation[x]+=(v-o.rotation[x])*Math.min(1,dt*9),cr=u.act==='crouch'&&mv,si=u.act==='sit'&&mv;
    [0,1].forEach(j=>{const q=j?-1:1;E(u.leg[j],'x',w?sn*q*.55:cr?-1.5:si?-1.5:0);E(u.leg[j].low,'x',w?Math.max(0,-Math.cos(u.ph)*q)*.8:cr?2.1:si?.9:.02);E(u.arm[j],'x',w?-sn*q*.45:cr?-1.1+sn*.25*q:si?-.65:.04+sn*.03);E(u.arm[j],'z',q*(cr||si?.12:.1));E(u.arm[j].low,'x',w?-.35:cr?-.5:si?-.7:-.12)});
    E(u.b,'x',cr?.35:w?.06:0);const by=cr?-.46:si?-.72:w?Math.abs(Math.cos(u.ph))*.03-.02:0;u.b.position.y+=(by-u.b.position.y)*Math.min(1,dt*8);u.head.rotation.y=w?0:Math.sin(u.ph*.4)*.4;u.head.rotation.x=cr?.2:Math.sin(u.ph*.27)*.08;
    const ly=u.act==='sleep'?1:0;u.lie=(u.lie||0)+(ly-(u.lie||0))*Math.min(1,dt*3);g.position.set(u.x,ground(u.x,u.z)+u.lie*.13,u.z);g.rotation.order='YXZ';g.rotation.y=u.yaw;g.rotation.x=-Math.PI/2*u.lie}
  if(this.flames){const y=ground(0,0);this.flames.forEach(s=>{const o=(s.userData.o+t*.9)%1,a=s.userData.o*40;s.position.set(Math.sin(a+t*2)*.12*(1-o),y+.15+o*1.05,Math.cos(a+t*1.7)*.12*(1-o));s.scale.setScalar((1-o)*1.5+.15);s.material.opacity=(1-o)*.62});this.fireL.position.set(0,y+.9,0);this.fireL.intensity=(1.1+Math.sin(t*11)*.12+Math.sin(t*17)*.1)*(1.9-1.4*day)}else this.fireL.intensity=0;
  /* light in the doors and windows after dark, low once people sleep */
  if(this.glow){const h=hourNow(),v=this.skyU.uNight.value*(speed<=1440&&(h>=22||h<5)?.45:.95);this.glow.opacity=v;this.glow.visible=v>.02}
  (this.boats||[]).forEach((m,i)=>{m.position.y=.2+Math.sin(t*1.1+i*2)*.05;m.rotation.z=Math.sin(t*.9+i)*.05});
  (this.goats||[]).forEach((m,i)=>{const u=m.userData,a=u.a+t*.03*(i%2?1:-1),x=this.plots.pen.x+Math.cos(a)*u.r,z=this.plots.pen.z+Math.sin(a)*u.r;m.position.set(x,ground(x,z),z);m.rotation.y=-a+(i%2?-1.57:1.57)});
  const wild=Math.min(34,S.built.home*1.6); /* deer keep their distance from a growing town */
  this.deer.forEach(m=>{const u=m.userData;u.a+=dt*.004*(speed?1:.2);const x=Math.cos(u.a+Math.PI*1.12)*(u.r+wild),zz=Math.sin(u.a+Math.PI*.95)*(u.r+wild)+14;m.position.set(x,ground(x,zz),zz);m.rotation.y=-u.a+u.t;m.rotation.z=0});
  this.birds.forEach(m=>{const j=m.userData.i,a=t*.05+(j%2?1:-1)*Math.ceil(j/2)*.018,r=95+Math.ceil(j/2)*2.2;m.position.set(Math.cos(a)*r,34+Math.sin(t*.3+j)*1.2,Math.sin(a)*r-60);m.rotation.y=-a;const w=Math.sin(t*7+j*.8)*.28,p=m.geometry.attributes.position;p.setY(2,w);p.setY(5,w);p.needsUpdate=true;m.scale.setScalar(1.7);m.visible=day>.3&&grey<.5});
  this.rain.visible=grey>.3;if(this.rain.visible){this.rain.position.set(this.cam.position.x,this.cam.position.y-15-(t*26%8),this.cam.position.z);this.rain.material.opacity=.3*grey}
  /* camera */
  const fg=this.follow!=null&&this.folk.get(this.follow),tg=fg?fg.position.clone().add(V3(0,1.15,0)):this.free||V3(0,ground(0,0)+1.15,0);this.look.lerp(tg,Math.min(1,dt*3));
  const cp=Math.cos(this.pitch),o=V3(Math.sin(this.yaw)*cp,Math.sin(this.pitch),Math.cos(this.yaw)*cp).multiplyScalar(this.dist).add(this.look);o.y=Math.max(o.y,ground(o.x,o.z)+.7,.8);this.cam.position.copy(o);this.cam.lookAt(this.look.x,this.look.y+this.dist*.09,this.look.z);this.sky.position.copy(o)};
