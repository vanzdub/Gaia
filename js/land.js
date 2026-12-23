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
function scatter(geo,m,list,cast=true){const I=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.rotation.set(a.tx||0,a.r||0,0);o.scale.set(a.s,a.s*(a.h||1),a.s);o.updateMatrix();I.setMatrixAt(i,o.matrix);if(a.c)I.setColorAt(i,a.c)});I.frustumCulled=false;Land.world.add(shadow(I,cast,true));return I}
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
  const W=this.world=new THREE.Group();this.scene.add(W);this.folk.clear();this.follow=null;this.key='';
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
  scatter(oak,mat({},'leaf'),spots(170,15,190,(x,y,z,r)=>wood(x,z)>.49&&y<26&&(r>75||view(x,z))).map(o=>({...o,s:1+R()*.9})));
  scatter(pine,mat({},'leaf'),spots(1300,26,400,(x,y,z,r)=>wood(z,x)>.45&&y<74&&(r>75||view(x,z))).map(o=>({...o,s:.9+R()*1.3,h:.9+R()*.4})));
  const rg=new THREE.IcosahedronGeometry(.5,1),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const a=rp.getX(i),b=rp.getY(i),c=rp.getZ(i),k=.75+noise(a*3+9,b*3+9,c*3+9)*.6;rp.setXYZ(i,a*k*1.3,b*k*.8,c*k)}rg.computeVertexNormals();
  scatter(join([[rg,0x8b857a]]),mat({},'rock'),spots(260,7,220,()=>true).map(o=>({...o,s:.4+Math.pow(R(),4)*4})));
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
/* ---- people ---- */
const SKIN=[0xa06a47,0xb07a55,0x8c5a3c,0xba8560];
function lathe(pts,seg=12){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg)}
Land.figure=function(p){const g=new THREE.Group(),b=new THREE.Group(),f=p.sex==='f',sk=SKIN[p.id%4],hair=[0x1d1512,0x2a1a12,0x3a2417][p.id%3],hide=has('clothing')?0x8a6642:0x6f7a3c,m=mat({},'plain'),M=(l)=>shadow(new THREE.Mesh(join(l),m));g.add(b);
  const torso=M([[lathe(f?[[.0,.86],[.155,.88],[.165,.96],[.115,1.12],[.14,1.28],[.15,1.36],[.06,1.44],[.05,1.52]]:[[.0,.86],[.135,.88],[.14,.98],[.135,1.12],[.175,1.3],[.185,1.38],[.07,1.46],[.06,1.54]]).scale(1,1,.72),sk],
    [lathe(f?[[.21,.62],[.2,.72],[.178,.9],[.13,1.12],[.158,1.28],[.162,1.37],[.13,1.40]]:has('clothing')?[[.2,.64],[.19,.74],[.158,.92],[.153,1.12],[.192,1.3],[.196,1.38],[.15,1.42]]:[[.2,.62],[.19,.72],[.158,.9],[.15,1.02]]).scale(1,1,.78),hide,(x,y,z)=>.78+.35*noise(x*20+9,y*9+9,z*20+9)]]);
  const head=M([[new THREE.SphereGeometry(.105,14,12).scale(.88,1.14,.95).translate(0,.1,0),sk],[new THREE.SphereGeometry(.118,14,10,0,6.284,0,1.75).scale(.93,1.1,1).rotateX(-.42).translate(0,.115,-.014),hair],[new THREE.SphereGeometry(.022,6,5).translate(0,.085,.1),sk],[new THREE.SphereGeometry(.011,6,5).translate(.036,.115,.092),0x17100c],[new THREE.SphereGeometry(.011,6,5).translate(-.036,.115,.092),0x17100c],
    ...(f?[[lathe([[.0,-.24],[.07,-.2],[.1,-.05],[.098,.12]]).scale(1,1,.55).translate(0,0,-.062),hair]]:[[new THREE.SphereGeometry(.066,10,8).scale(1,.62,.62).translate(0,-.002,.05),hair]])]);head.position.y=1.54;b.add(torso,head);
  const limb=(r1,r2,l,c)=>[new THREE.CylinderGeometry(r1,r2,l,9).translate(0,-l/2,0),c],ball=(r,y,c,z=0,s=1)=>[new THREE.SphereGeometry(r,9,7).scale(1,1,s).translate(0,y,z),c];
  const mk=(x,y,a,q,c,end)=>{const u=new THREE.Group();u.position.set(x,y,0);u.add(M([limb(a[0],a[1],q,c),ball(a[0],0,c)]));const l=new THREE.Group();l.position.y=-q;l.add(M([limb(a[1],a[2],q*.95,c),ball(a[1],0,c),end]));u.add(l);u.low=l;b.add(u);return u};
  const w=f?.165:.205;g.userData={b,head,arm:[1,-1].map(s=>mk(s*w,1.36,[.046,.036,.026],.29,sk,ball(.036,-.31,sk))),leg:[1,-1].map(s=>mk(s*.075,.88,[.075,.052,.034],.42,sk,ball(.045,-.42,sk,.045,2.1))),x:0,z:0,yaw:0,wait:1+R()*3,ph:R()*6,act:'idle',id:p.id,sex:p.sex,hide:has('clothing')};
  return g};
Land.goal=function(p){const u=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],h=hourNow(),slow=speed<=1440;
  if(slow&&asleep(h)){const a=p.id*2.4;return[...u(a,2.1+p.id%3*.5),'sleep']}
  if(slow&&(MEAL.includes(h)||h>=19))return[...u(p.id*2.4+R()*.3,1.7),'sit'];
  const pl=adult(p)?planOf(p):'rest';
  if(pl==='fish')for(let i=0;i<40;i++){const x=(R()-.5)*30,z=-15-i*2;if(ground(x,z)<.7)return[x,z+2.5,'stand']}
  if(pl==='gather'&&this.bushes.length){const b=this.bushes[Math.floor(R()*this.bushes.length)];return[b.x+.9,b.z+.5,'crouch']}
  if(pl==='hunt'||pl==='explore')return[...u(R()*3.1,22+R()*22),'stand'];
  if(pl==='build')return[...u(R()*6.28,7+R()*5),'crouch'];
  return[...u(R()*6.28,1.9+R()*1.5),pl==='experiment'?'crouch':'sit']};
Land.sync=function(){if(!S||!this.world)return;const live=S.people.filter(p=>p.alive);
  for(const[id,g]of this.folk)if(!live.some(p=>p.id===id)||g.userData.hide!==has('clothing')){this.world.remove(g);this.folk.delete(id);if(!live.some(p=>p.id===id)&&this.follow===id)this.follow=null}
  live.forEach((p,i)=>{let g=this.folk.get(p.id);if(!g){g=this.figure(p);const a=i<2?(i?.35:2.6):R()*6.28,r=i<2?1.1:3+R()*3;g.userData.x=Math.cos(a)*r;g.userData.z=Math.sin(a)*r;g.userData.yaw=i<2?(i?-1.1:1.1)+.45:R()*6;this.world.add(g);this.folk.set(p.id,g)}g.scale.setScalar(p.age<18*365?.36+.62*Math.pow(p.age/6570,.75):p.sex==='f'?1:1.06)});
  const huts=has('shelter')?Math.min(12,Math.ceil(live.length/2)):0,key=[huts,has('fire'),has('farming'),has('drying'),has('pottery')].join();if(key===this.key)return;this.key=key;const c=this.camp;while(c.children.length)c.remove(c.children[0]);this.flames=null;const at=(m,x,z,r=0)=>{m.position.set(x,ground(x,z),z);m.rotation.y=r;c.add(shadow(m));return m};
  if(has('fire')){const l=[];for(let i=0;i<9;i++){const a=i*.698;l.push([new THREE.DodecahedronGeometry(.15,0).translate(Math.cos(a)*.55,.05,Math.sin(a)*.55),0x7d776d])}for(let i=0;i<4;i++)l.push([new THREE.CylinderGeometry(.05,.06,.8,6).rotateZ(1.2).rotateY(i*1.57).translate(0,.14,0),0x3b2a1e]);at(new THREE.Mesh(join(l),mat({},'plain')),0,0);
    this.flames=[...Array(12)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Space.dot,color:i%3?0xff7a22:0xffc04d,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.userData.o=i/12;c.add(s);return s})}
  const hut=join([[lathe([[1.9,0],[1.75,.7],[1.2,1.7],[.3,2.7],[0,2.85]],18),0xb3945a,(x,y,z)=>.62+.5*noise(Math.atan2(z,x)*16+50,y*1.5+9,5)],[new THREE.SphereGeometry(.62,12,8).scale(.5,1.25,1).translate(1.62,.35,0),0x2a1f17]]);
  for(let i=0;i<huts;i++){const a=.5+i*.62+(i>4?.3:0),r=9.5+(i%2)*3.2+(i>5?5:0),x=Math.cos(a)*r,z=Math.sin(a)*r;at(new THREE.Mesh(hut,mat({},'rock')),x,z,Math.atan2(z,-x))}
  if(has('drying')){const l=[-1,1].map(s=>[new THREE.CylinderGeometry(.04,.05,1.7,6).translate(s,.85,0),0x6b5140]);l.push([new THREE.CylinderGeometry(.03,.03,2.2,6).rotateZ(1.571).translate(0,1.6,0),0x6b5140]);for(let i=0;i<6;i++)l.push([new THREE.BoxGeometry(.18,.5,.04).translate(-.8+i*.32,1.32,0),0x9c4f3c]);at(new THREE.Mesh(join(l),mat({},'plain')),-4.6,2,.6)}
  if(has('pottery'))for(let i=0;i<4;i++)at(new THREE.Mesh(join([[lathe([[0,0],[.14,.02],[.24,.22],[.2,.42],[.12,.5],[.15,.56]]),0xa85f3c]]),mat({side:THREE.DoubleSide},'plain')),2.6+i*.5,2.6+(i%2)*.4);
  if(has('farming')){const l=[];for(let i=0;i<340;i++)l.push({x:-17+(i%20)*.45+R()*.12,z:6+Math.floor(i/20)*.62,r:R()*6,s:1.25+R()*.3,c:C(0xe0bd55)});const I=new THREE.InstancedMesh(new THREE.ConeGeometry(.045,1,5).translate(0,.5,0),new THREE.MeshLambertMaterial(),l.length),o=new THREE.Object3D();l.forEach((a,i)=>{o.position.set(a.x,ground(a.x,a.z),a.z);o.rotation.set(.1,a.r,.08);o.scale.setScalar(a.s*.8);o.updateMatrix();I.setMatrixAt(i,o.matrix);I.setColorAt(i,a.c)});I.frustumCulled=false;c.add(shadow(I))}};
const SKY=[[-.25,0x04070f,0x0f1a2c,0x000000],[-.06,0x14213f,0x5a4a5e,0xb04a2a],[.06,0x3c6696,0xeeb184,0xff9a4c],[.25,0x3a7cc0,0xc4d8e0,0xffd9a0],[1,0x2467b4,0xb4d3e8,0xfff0d0]];
Land.frame=function(t,dt){const G=this.G,fx=S.fx,se=seasonOf(S.day);G.uT.value=t;const to=(u,v,r=.6)=>u.value+=(v-u.value)*Math.min(1,dt*r);to(G.uSnow,se===3?1:0);to(G.uAut,se===2?1:se===3?.6:0);to(G.uDry,fx.drought?.8:0);to(this.skyU.uGrey,fx.storm?1:fx.rain?.8:0);to(this.skyU.uSign,fx.sign?1:0,1);const grey=this.skyU.uGrey.value;
  if(speed<=1440){let d=((S.clock%1*24-5.5)/24+1)%1-this.tod;d-=Math.round(d);this.tod=(this.tod+d*Math.min(1,dt*(speed>1?6:2.5))+1)%1}else this.tod=(this.tod+dt/260)%1;let th=this.tod<.62?this.tod/.62*Math.PI:Math.PI+(this.tod-.62)/.38*Math.PI;const el=Math.sin(th),sd=this.skyU.uSun.value.set(Math.cos(th)*.95,el*.85,-.55).normalize();
  let i=0;while(i<SKY.length-2&&sd.y>SKY[i+1][0])i++;const k=clamp((sd.y-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),0,1),mix=j=>C(SKY[i][j]).lerp(C(SKY[i+1][j]),k),z=mix(1),h=mix(2),gl=mix(3),day=sstep(-.12,.2,sd.y),gy=C(0x8b97a2).multiplyScalar(.25+.75*day);
  this.skyU.uZen.value.copy(z).lerp(gy,grey*.8);this.skyU.uHor.value.copy(h).lerp(gy,grey*.8);this.skyU.uGlow.value.copy(gl);this.skyU.uNight.value=1-sstep(-.18,.04,sd.y);this.scene.fog.color.copy(this.skyU.uHor.value);this.scene.fog.density=.0021+grey*.004;this.watU.uL.value=.12+.88*day;
  const s=this.sunL,up=sd.y>-.03,ld=up?sd:V3(-.35,.52,-.8).normalize(),f=this.look;s.target.position.copy(f);s.position.copy(f).addScaledVector(ld,180);s.color.set(up?0xffffff:0x8fb0e8);if(up)s.color.lerp(C(0xff9a55),1-sstep(.02,.4,sd.y));s.intensity=(up?1.0*sstep(-.03,.12,sd.y):.32*sstep(-.03,-.14,sd.y))*(1-grey*.7);
  this.hemi.color.copy(this.skyU.uZen.value).lerp(C(0xffffff),.35);this.hemi.groundColor.set(0x7a6f4a);this.hemi.intensity=.25+.38*day;
  /* people */
  const ps=new Map(S.people.map(p=>[p.id,p]));for(const[id,g]of this.folk){const u=g.userData,p=ps.get(id),mv=speed>0;if(!p)continue;
    if(mv){if(u.act==='walk'){const dx=u.tx-u.x,dz=u.tz-u.z,d=Math.hypot(dx,dz),v=(p.health<40?.7:1.5)*g.scale.x*(speed>1?1.6:1)*dt;if(d<.15){u.act=u.next;u.wait=(4+R()*7)*(speed===1?3:1)}else{const nx=u.x+dx/d*v,nz=u.z+dz/d*v;if(ground(nx,nz)<.45){u.act='stand';u.wait=2}else{u.x=nx;u.z=nz}let a=Math.atan2(dx,dz)-u.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));u.yaw+=a*Math.min(1,dt*6)}}
      else if((u.wait-=dt)<0||(u.act==='sleep')!==(speed<=1440&&asleep(hourNow()))){[u.tx,u.tz,u.next]=this.goal(p);u.act='walk'}}
    const w=mv&&u.act==='walk';u.ph+=dt*(w?6.5*(speed>1?1.4:1):1);const sn=Math.sin(u.ph),E=(o,x,v)=>o.rotation[x]+=(v-o.rotation[x])*Math.min(1,dt*9),cr=u.act==='crouch'&&mv,si=u.act==='sit'&&mv;
    [0,1].forEach(j=>{const q=j?-1:1;E(u.leg[j],'x',w?sn*q*.55:cr?-1.5:si?-1.5:0);E(u.leg[j].low,'x',w?Math.max(0,-Math.cos(u.ph)*q)*.8:cr?2.1:si?.9:.02);E(u.arm[j],'x',w?-sn*q*.45:cr?-1.1+sn*.25*q:si?-.65:.04+sn*.03);E(u.arm[j],'z',q*(cr||si?.12:.1));E(u.arm[j].low,'x',w?-.35:cr?-.5:si?-.7:-.12)});
    E(u.b,'x',cr?.35:w?.06:0);const by=cr?-.46:si?-.72:w?Math.abs(Math.cos(u.ph))*.03-.02:0;u.b.position.y+=(by-u.b.position.y)*Math.min(1,dt*8);u.head.rotation.y=w?0:Math.sin(u.ph*.4)*.4;u.head.rotation.x=cr?.2:Math.sin(u.ph*.27)*.08;
    const ly=u.act==='sleep'?1:0;u.lie=(u.lie||0)+(ly-(u.lie||0))*Math.min(1,dt*3);g.position.set(u.x,ground(u.x,u.z)+u.lie*.13,u.z);g.rotation.order='YXZ';g.rotation.y=u.yaw;g.rotation.x=-Math.PI/2*u.lie}
  if(this.flames){const y=ground(0,0);this.flames.forEach(s=>{const o=(s.userData.o+t*.9)%1,a=s.userData.o*40;s.position.set(Math.sin(a+t*2)*.12*(1-o),y+.15+o*1.05,Math.cos(a+t*1.7)*.12*(1-o));s.scale.setScalar((1-o)*1.5+.15);s.material.opacity=(1-o)*.62});this.fireL.position.set(0,y+.9,0);this.fireL.intensity=(1.1+Math.sin(t*11)*.12+Math.sin(t*17)*.1)*(1.9-1.4*day)}else this.fireL.intensity=0;
  this.deer.forEach(m=>{const u=m.userData;u.a+=dt*.004*(speed?1:.2);const x=Math.cos(u.a+Math.PI*1.12)*u.r,zz=Math.sin(u.a+Math.PI*.95)*u.r+14;m.position.set(x,ground(x,zz),zz);m.rotation.y=-u.a+u.t;m.rotation.z=0});
  this.birds.forEach(m=>{const j=m.userData.i,a=t*.05+(j%2?1:-1)*Math.ceil(j/2)*.018,r=95+Math.ceil(j/2)*2.2;m.position.set(Math.cos(a)*r,34+Math.sin(t*.3+j)*1.2,Math.sin(a)*r-60);m.rotation.y=-a;const w=Math.sin(t*7+j*.8)*.28,p=m.geometry.attributes.position;p.setY(2,w);p.setY(5,w);p.needsUpdate=true;m.scale.setScalar(1.7);m.visible=day>.3&&grey<.5});
  this.rain.visible=grey>.3;if(this.rain.visible){this.rain.position.set(this.cam.position.x,this.cam.position.y-15-(t*26%8),this.cam.position.z);this.rain.material.opacity=.3*grey}
  /* camera */
  const fg=this.follow!=null&&this.folk.get(this.follow),tg=fg?fg.position.clone().add(V3(0,1.15,0)):this.free||V3(0,ground(0,0)+1.15,0);this.look.lerp(tg,Math.min(1,dt*3));
  const cp=Math.cos(this.pitch),o=V3(Math.sin(this.yaw)*cp,Math.sin(this.pitch),Math.cos(this.yaw)*cp).multiplyScalar(this.dist).add(this.look);o.y=Math.max(o.y,ground(o.x,o.z)+.7,.8);this.cam.position.copy(o);this.cam.lookAt(this.look.x,this.look.y+this.dist*.09,this.look.z);this.sky.position.copy(o)};
