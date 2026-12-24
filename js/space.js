/* Space: the big bang, sun, moon, stars and the planet seen from orbit. */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),vdir=(la,lo)=>V3(...dir(la,lo));
const NOISE=`
uniform int uSeed;
float hash(ivec3 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(p.z)*1442695041u+uint(uSeed)*97531u;h=(h^(h>>13))*1274126177u;return float(h^(h>>16))/4294967296.;}
float noise(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 I=ivec3(i);
return mix(mix(mix(hash(I),hash(I+ivec3(1,0,0)),f.x),mix(hash(I+ivec3(0,1,0)),hash(I+ivec3(1,1,0)),f.x),f.y),mix(mix(hash(I+ivec3(0,0,1)),hash(I+ivec3(1,0,1)),f.x),mix(hash(I+ivec3(0,1,1)),hash(I+ivec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,float s,int o){float a=.5,t=0.,n=0.;for(int i=0;i<o;i++){t+=a*noise(p*s);n+=a;a*=.52;s*=2.1;}return t/n;}`;
const Space={scene:null,cam:null,lat:.2,lon:0,alt:2.4,u:{},intro:null};
/* the pictures of the real Earth, from js/earthpic.js. Called once, before the first bake. */
Space.load=function(){return Promise.all(['colour','form'].map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;ok(t)};i.onerror=()=>no(new Error('The picture of the Earth did not load'));i.src=EARTHPIC[k]}))).then(a=>{this.pic=a})};
Space.bake=function(ren,W){
  const H=W/2,sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{uSeed:{value:S.seed|0},uMode:{value:0},tPic:{value:this.pic[0]},tForm:{value:this.pic[1]}},
  vertexShader:'out vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;precision highp int;in vec2 q;out vec4 o;uniform int uMode;uniform sampler2D tPic,tForm;${NOISE}
  vec3 D(vec2 u){float a=u.x*6.2831853,t=(1.-u.y)*3.14159265;return vec3(-cos(a)*sin(t),cos(t),sin(a)*sin(t));}
  void main(){vec3 p=D(q);
  /* colour, with how much of it is water in the alpha */
  if(uMode==0){vec3 c=pow(texture(tPic,q).rgb,vec3(.80));float w=smoothstep(.3,.7,texture(tForm,q).g);
    vec3 sea=mix(vec3(.010,.045,.13),vec3(.03,.25,.38),smoothstep(.12,.62,c.b));c=mix(c*vec3(.98,1.04,.96),sea,w);o=vec4(c,w);}
  /* slope of the land, and in blue the pattern the lava follows while the planet is young */
  else if(uMode==1){vec2 d=vec2(1./2048.,1./1024.);float c=max(sin((1.-q.y)*3.14159),.15);
    float x=texture(tForm,q+vec2(d.x,0.)).r-texture(tForm,q-vec2(d.x,0.)).r,y=texture(tForm,q+vec2(0.,d.y)).r-texture(tForm,q-vec2(0.,d.y)).r;
    o=vec4(clamp(vec2(x/c,y)*1.1+.5,0.,1.),clamp((fbm(p,1.7,10)-.52)*2.5+.5,0.,1.),1.);}
  else{vec3 w=p+vec3(fbm(p+3.,2.5,4),fbm(p+7.,2.5,4)*.5,fbm(p+11.,2.5,4))*.75;float a=fbm(w*vec3(1,1.9,1),3.2,9),b=fbm(w+20.,11.,6);
    float k=smoothstep(.53,.80,a+(b-.5)*.34);o=vec4(vec3(k),1.);}}`});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;sc.add(q);
  const old=this.tex||[];
  this.tex=[0,1,2].map(m=>{const t=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,wrapS:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8});
    mat.uniforms.uMode.value=m;t.scissorTest=true;const ac=ren.autoClear;ren.autoClear=false;
    for(let i=0;i<16;i++){t.scissor.set(0,H/16*i,W,H/16);ren.setRenderTarget(t);ren.render(sc,cm)}ren.autoClear=ac;return t});
  ren.setRenderTarget(null);old.forEach(t=>t.dispose());mat.dispose();
  const u=this.u;u.tCol.value=this.tex[0].texture;u.tNor.value=this.tex[1].texture;u.tCld.value=this.tex[2].texture;
  this.sun=vdir(.2,S.home.lon+.95);u.uSun.value.copy(this.sun);
  const h=vdir(.2,S.home.lon),e=V3(h.z,0,-h.x).normalize();
  this.moon.position.copy(h).multiplyScalar(-1.6).addScaledVector(e,-1.5).add(V3(0,1.22,0));
  this.glow.position.copy(this.sun).multiplyScalar(40);this.lat=.2;this.lon=S.home.lon;this.alt=2.5};
Space.init=function(){
  const sc=this.scene=new THREE.Scene(),u=this.u={tCol:{value:null},tNor:{value:null},tCld:{value:null},uSun:{value:V3(1,0,0)},uT:{value:0},uLight:{value:1},uMolten:{value:0},uOcean:{value:1},uLife:{value:1},uCloud:{value:1},uNear:{value:0},uSeed:{value:1}};
  this.cam=new THREE.PerspectiveCamera(38,1,.01,200);
  const vs='varying vec3 vN,vP;varying vec2 q;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
  const U='uniform sampler2D tCol,tNor,tCld;uniform vec3 uSun;uniform float uT,uLight,uMolten,uOcean,uLife,uCloud,uNear;varying vec3 vN,vP;varying vec2 q;';
  this.earth=new THREE.Mesh(new THREE.SphereGeometry(1,192,128),new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:U+NOISE+`
  void main(){vec3 N=normalize(vN),E=normalize(vec3(N.z,0.,-N.x)+1e-5),U2=cross(N,E),v=normalize(cameraPosition-vP);
  /* close up the picture runs out of detail, so noise roughens the coasts and the ground */
  vec2 Q=q;float grain=0.;if(uNear>0.){Q+=(vec2(fbm(N,420.,4),fbm(N+5.,420.,4))-.5)*vec2(1./4096.,1./2048.)*5.*uNear;grain=(fbm(N+9.,700.,5)-.5)*uNear;}
  vec4 c=texture2D(tCol,Q);c.a=mix(c.a,smoothstep(.3,.7,c.a),uNear);c.rgb*=1.+grain*.65*(1.1-c.a);vec3 n=texture2D(tNor,q).xyz;float wat=c.a*uOcean;vec2 s=(n.xy-.5)*1.5*(1.-wat);
  vec3 M=normalize(N-E*s.x*1.3-U2*s.y*1.3);float d=dot(M,uSun),g=dot(N,uSun);
  float day=smoothstep(-.10,.22,g)*max(d*.92+.10,0.);
  vec3 rock=mix(vec3(.13,.10,.09),vec3(.36,.29,.25),n.z);vec3 col=mix(rock,c.rgb*1.22,mix(uLife,uOcean,c.a));
  float sh=texture2D(tCld,q+vec2(uT*.0006,0.)+uSun.xy*.002).r*uCloud*(1.-.75*uNear);col*=1.-sh*.45;
  vec3 warm=mix(vec3(1.,.45,.2),vec3(1.),smoothstep(-.02,.35,g));vec3 o=col*day*1.35*warm+col*vec3(.010,.016,.032);
  vec3 h=normalize(uSun+v);o+=wat*(1.-sh)*smoothstep(0.,.2,g)*warm*(pow(max(dot(N,h),0.),180.)*.75+pow(max(dot(N,h),0.),14.)*.10);
  float f=1.-max(dot(N,v),0.);o+=vec3(.22,.48,1.)*(pow(f,2.6)*.85+.055)*smoothstep(-.15,.45,g)*uCloud;
  o*=uLight;float lava=1.-smoothstep(.0,.10+.22*uMolten,abs(n.z-.5+.06*sin(uT*.5+q.x*30.)));
  vec3 hot=mix(vec3(.75,.10,.01),vec3(1.,.72,.25),lava*lava);o+=uMolten*(hot*lava*1.3+vec3(.28,.035,.0)*uMolten)*(.75+.25*max(g,0.))+uMolten*vec3(1.,.35,.08)*pow(f,2.)*.6;
  gl_FragColor=vec4(o,1.);}`}));sc.add(this.earth);
  this.clouds=new THREE.Mesh(new THREE.SphereGeometry(1.009,160,100),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:vs,fragmentShader:U+`
  void main(){vec3 N=normalize(vN);float g=dot(N,uSun);vec2 p=q+vec2(uT*.0006,0.);float a=texture2D(tCld,p).r,b=texture2D(tCld,p+uSun.xy*.0016+vec2(.0014,.0014)).r;
  float l=smoothstep(-.12,.4,g)*(1.-.35*clamp(b-a+.25,0.,1.));vec3 w=mix(vec3(1.,.55,.35),vec3(1.),smoothstep(0.,.35,g));
  gl_FragColor=vec4(w*l*uLight+vec3(.012,.018,.03),a*.94*uCloud*(1.-.75*uNear));}`}));sc.add(this.clouds);
  this.air=new THREE.Mesh(new THREE.SphereGeometry(1.3,64,48),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,vertexShader:vs,fragmentShader:U+`
  void main(){vec3 r=normalize(vP-cameraPosition);vec3 p=cameraPosition-r*dot(cameraPosition,r);float b=length(p);vec3 n=p/b;float g=dot(n,uSun);
  float k=exp(-max(b-1.,0.)/.028)*.95+exp(-max(b-1.,0.)/.09)*.16;k*=smoothstep(1.3,1.12,b);float s=smoothstep(-.35,.35,g);float back=pow(max(dot(r,uSun),0.),24.);
  vec3 c=mix(vec3(1.,.42,.16),vec3(.28,.56,1.),smoothstep(-.1,.4,g));
  gl_FragColor=vec4((c*k*s+vec3(1.,.62,.32)*k*back*1.6)*uLight*max(uCloud,uMolten*.4)+vec3(1.,.3,.07)*k*uMolten*.7,1.);}`}));sc.add(this.air);
  this.moon=new THREE.Mesh(new THREE.SphereGeometry(.27,96,64),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 vN,vL;void main(){vL=normalize(position);vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 uSun;uniform float uLight;varying vec3 vN,vL;
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float cr(vec3 p,float s){p*=s;vec3 i=floor(p);float o=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=i+vec3(x,y,z);float r=.18+.27*h(c+9.);float d=length(p-c-vec3(h(c),h(c+3.),h(c+5.)))/r;o+=smoothstep(1.25,1.,d)*(smoothstep(.75,1.05,d)*1.5-.75);}return o;}
  float H(vec3 p){return cr(p,3.)*.028+cr(p,8.)*.014+n(p*20.)*.008;}
  void main(){vec3 N=normalize(vN),p=vL;float e=.012,a=H(p);vec3 g=vec3(H(p+vec3(e,0,0))-a,H(p+vec3(0,e,0))-a,H(p+vec3(0,0,e))-a)/e;N=normalize(N-g*1.1);
  float m=smoothstep(.42,.62,n(p*2.3+4.)*.7+n(p*5.)*.3);vec3 c=mix(vec3(.72,.70,.67),vec3(.36,.36,.38),m)*(.85+.3*n(p*26.));
  gl_FragColor=vec4(c*(max(dot(N,uSun),0.)*1.25+.012)*uLight,1.);}`}));sc.add(this.moon);
  /* stars and a band of milky light */
  const pos=[],col=[],siz=[];for(let i=0;i<7000;i++){const v=V3(R()-.5,R()-.5,R()-.5);if(i%2)v.addScaledVector(V3(.4,.85,.3).normalize(),-v.dot(V3(.4,.85,.3).normalize())*(.75+R()*.25));v.setLength(100);pos.push(v.x,v.y,v.z);
    const b=Math.pow(R(),5)*.9+.14,t=R();col.push(b*(t>.8?1:.86),b*.9,b*(t<.75?1:.7));siz.push(1+Math.pow(R(),12)*3)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));sg.setAttribute('s',new THREE.Float32BufferAttribute(siz,1));
  this.starU={uA:{value:1},uPx:{value:1}};this.stars=new THREE.Points(sg,new THREE.ShaderMaterial({uniforms:this.starU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 color;attribute float s;uniform float uPx;varying vec3 c;void main(){c=color;gl_PointSize=(s+.8)*uPx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*uA*smoothstep(1.,.1,d)*1.5,1.);}'}));this.stars.frustumCulled=false;sc.add(this.stars);
  const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d'),g=x.createRadialGradient(256,256,0,256,256,256);[[0,'#fff'],[.045,'#fffdf4'],[.07,'rgba(255,232,180,.62)'],[.18,'rgba(255,190,110,.2)'],[.45,'rgba(255,150,80,.05)'],[1,'rgba(255,140,70,0)']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,512,512);
  this.dot=new THREE.CanvasTexture(cv);this.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:this.dot,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));this.glow.scale.setScalar(26);sc.add(this.glow);
  this.flash=new THREE.Sprite(new THREE.SpriteMaterial({map:this.dot,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}));this.flash.visible=false;sc.add(this.flash);
  /* the matter of the big bang */
  const n=26000,P=[],Q=[];for(let i=0;i<n;i++){const v=V3(R()-.5,R()-.5,R()-.5).normalize();P.push(v.x,v.y,v.z);Q.push(R(),R(),R())}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));bg.setAttribute('r',new THREE.Float32BufferAttribute(Q,3));
  this.bangU={t:{value:-1},uPx:{value:1}};this.bang=new THREE.Points(bg,new THREE.ShaderMaterial({uniforms:this.bangU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec3 r;uniform float t,uPx;varying vec3 c;varying float a;
  void main(){float b=max(t-1.4,0.);float w=.35+.65*pow(r.x,.6);w+=.22*sin(position.x*7.+position.y*5.)*sin(position.z*8.);vec3 p=position*w*(1.-exp(-b*.85))*2.5;
  float k=smoothstep(4.6+r.y*1.6,8.6+r.y*2.2,t);float an=atan(position.z,position.x)+t*(.7+1.3*(1.-r.x))+k*3.,ra=mix(.5+2.4*r.x,.12+.8*r.x,smoothstep(7.,11.5,t));
  vec3 d=vec3(cos(an)*ra,(r.z-.5)*.14*ra+sin(an)*ra*.48+cos(an)*ra*.2,sin(an)*ra);p=mix(p,d,k);
  vec3 hot=mix(vec3(.75,.85,1.),vec3(1.,.62,.28),smoothstep(.3,3.2,b+r.z));c=mix(hot,mix(vec3(.95,.32,.12),vec3(.42,.48,.85),r.z*r.z),smoothstep(2.5,6.,b));
  a=smoothstep(1.35,1.6,t)*(1.-smoothstep(10.2,12.6,t+r.y))*(.25+.75*r.y);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*(1.+3.6*r.z*r.z*r.z)*8./max(-m.z,.3);gl_Position=projectionMatrix*m;}`,
  fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*a*pow(max(1.-d,0.),1.6),1.);}'}));this.bang.frustumCulled=false;this.bang.visible=false;sc.add(this.bang)};
const CAPS=[[1.6,'Then, everything at once.'],[7.2,'Dust gathers. A sun ignites.'],[11.6,'An Earth, still burning.'],[16,'A moon to pull the tides.'],[19.2,'Rain falls until there are oceans.'],[23,'And the land turns green.']];
const INTRO_END=27.5;
Space.poseIntro=function(t){const u=this.u,H=S.home.lon,s=(a,b)=>sstep(a,b,t);
  this.bang.visible=t<13.8;this.bangU.t.value=t;this.starU.uA.value=s(4,9);
  u.uLight.value=s(7.4,9.6);this.glow.material.opacity=s(7.2,8.6);this.glow.scale.setScalar(26*(s(7.2,8.4)*1.9-.9*s(8.4,11)));
  const f=t<1.4?.05+.16*s(0,1.4):t<2.1?lerp(.2,30,sstep(1.4,1.75,t)):30;this.flash.visible=t<3.8;this.flash.scale.setScalar(f);this.flash.material.opacity=t<1.4?1:1-s(1.7,3.8);
  const e=s(9.6,13);this.earth.visible=e>0;this.earth.scale.setScalar(Math.max(e,.001));this.clouds.visible=this.air.visible=e>=1;
  u.uMolten.value=1-s(14.5,20);u.uOcean.value=s(18.6,22);u.uLife.value=s(21.5,25.5);u.uCloud.value=s(17.5,22);
  const m=s(15.6,18);this.moon.visible=m>0;this.moon.scale.setScalar(Math.max(m,.001));
  this.lon=lerp(H+.95+Math.PI+.33,H+Math.PI*2,s(12,21.5))-Math.PI*2*(t>=INTRO_END?1:0);this.lat=lerp(-.12,.2,s(12,21.5));this.alt=lerp(3.3,2.5,s(12,25))};
Space.rest=function(){const u=this.u;u.uLight.value=u.uOcean.value=u.uLife.value=u.uCloud.value=this.starU.uA.value=1;u.uMolten.value=0;this.bang.visible=this.flash.visible=false;this.earth.visible=this.clouds.visible=this.air.visible=this.moon.visible=true;this.earth.scale.setScalar(1);this.moon.scale.setScalar(1);this.glow.material.opacity=1;this.glow.scale.setScalar(26)};
Space.aim=function(){const p=vdir(this.lat,this.lon).multiplyScalar(1+this.alt);this.cam.position.copy(p);this.cam.up.set(0,1,0);this.cam.lookAt(0,0,0);this.cam.updateMatrixWorld()};
Space.frame=function(t){this.turnSun(t);this.sats(t);this.u.uT.value=t;this.u.uNear.value=1-sstep(.35,1.1,this.alt);this.aim();this.stars.position.copy(this.cam.position)};
/* the place on the ground under a point of the screen, or null in open sky and at the very edge */
Space.under=function(x,y){this.aim();const o=this.cam.position,d=V3(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(this.cam).sub(o).normalize(),b=o.dot(d),h=b*b-o.lengthSq()+1;if(h<0)return null;
  const p=o.clone().addScaledVector(d,-b-Math.sqrt(h));if(p.dot(o)/o.length()<.35)return null;return{lat:Math.asin(clamp(p.y,-1,1)),lon:Math.atan2(p.z,-p.x)-Math.PI}};
/* turn the globe until that place is back under the same point */
Space.hold=function(g,x,y){for(let i=0;i<4;i++){const u=this.under(x,y);if(!u)return;let d=g.lon-u.lon;d-=Math.round(d/(2*Math.PI))*2*Math.PI;this.lon+=clamp(d,-.3,.3);this.lat=clamp(this.lat+g.lat-u.lat,-1.4,1.4)}};

/* roads between the towns, drawn just above the ground */
Space.roads=function(){const key=everyPlace().map(t=>t.id+'-'+t.road+(t.rail?'r':'')+Math.round(Math.sqrt(t.more||0)/9)).join()+S.seed+'-'+Math.round(Math.sqrt(S.more||0)/9)+'-'+Math.round(homesWith('light')*12)+has('sun');if(this.roadKey===key)return;this.roadKey=key;if(this.roadG){this.scene.remove(this.roadG);this.roadG.traverse(o=>o.geometry&&o.geometry.dispose())}const G=this.roadG=new THREE.Group();this.scene.add(G);const a=vdir(S.home.lat,S.home.lon);
  for(const t of everyPlace()){if(!t.road)continue;const b=vdir(t.lat,t.lon),side=a.clone().cross(b).normalize(),p=[];for(let i=0;i<=24;i++){const k=i/24;p.push(a.clone().lerp(b,k).addScaledVector(side,Math.sin(k*9+t.id)*Math.sin(k*3.14)*.0012).normalize().multiplyScalar(1.0009))}G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineBasicMaterial({color:t.rail?0x2c2a2e:0xf0d9a6,transparent:true,opacity:t.rail?.95:.8})))}
  /* a city is a grey patch that spreads as it grows, thinner toward its edge */
  const patch=this.patch||(this.patch=new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute vec4 color;varying vec4 k;varying vec3 n;void main(){k=color;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 uSun;varying vec4 k;varying vec3 n;void main(){gl_FragColor=vec4(k.rgb*(.05+1.05*smoothstep(-.12,.5,dot(normalize(n),uSun))),k.a);}'})),A=48,B=8,V=(w,q,s)=>{const h=Math.sin(Math.round(Math.cos(w)*q*7)*127.1+Math.round(Math.sin(w)*q*7)*311.7+s)*43758.5453;return h-Math.floor(h)};
  for(const t of[null,...S.towns]){const n=(t||S).more||0;if(n<800)continue;const c=t?vdir(t.lat,t.lon):a,u=new THREE.Vector3(0,1,0).cross(c).normalize(),v=c.clone().cross(u),r=Math.min(.0055,.000028*Math.sqrt(n)),e=t?t.id:0,P=[],K=[],I=[];
    for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const w=i%A/A*6.2832,q=r*j/B*(1+.13*Math.sin(w*2+e)+.1*Math.sin(w*5+e*3)+.07*Math.sin(w*11+e)),p=c.clone().addScaledVector(u,Math.cos(w)*q).addScaledVector(v,Math.sin(w)*q).normalize().multiplyScalar(1.0007),g=.5+.12*V(w,j/B,e);P.push(p);K.push(g,g*.95,g*.9,j===B?0:(1-j/B*.8)*(.62+.38*V(w,j/B,e+9)));if(i&&j){const m=i*(B+1)+j;I.push(m,m-B-2,m-1,m,m-B-1,m-B-2)}}
    const g=new THREE.BufferGeometry().setFromPoints(P);g.setAttribute('color',new THREE.Float32BufferAttribute(K,4));g.setIndex(I);G.add(new THREE.Mesh(g,patch))}
  this.cityLights(G,[null,...S.towns])};
