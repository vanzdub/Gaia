/* How the blows and the years after them (js/recovery.js) look in the valley and in the other towns: burnt and flooded houses, houses that stand empty,
   the one that is being mended, smoke over the ruins in the first weeks, and the ring of stones for those who died. All of it is for show and never changes the numbers. */

/* what is left of a house: walls broken off at different heights, fallen beams, and ash or mud on the ground. w and d are its size, h how high the walls still stand. */
const shell=(w,d,h,wall,beam,floor)=>{const l=[[new THREE.CylinderGeometry(Math.max(w,d)*.62,Math.max(w,d)*.72,.34,18).translate(0,-.02,0),floor,rough(.62,3)]],bit=(x,z,a,b,i)=>{const t=h*(.12+1.05*noise(x*.75+20+w,z*.75+20,7.7)+.22*noise(i*1.9,d*3.1,2.2));l.push([new THREE.BoxGeometry(a,t+1.2,b,1,4,1).translate(x,t/2-.6,z),wall,(X,y)=>(y<t*.55?.95:.5)*(.75+.4*noise(X*3+50,y*4,z*3+50))])};
  const n=Math.round(d/.3),m=Math.round(w/.3);for(let i=0;i<n;i++){const z=-d/2+(i+.5)*d/n;bit(-w/2,z,.26,d/n+.02,i);if(Math.abs(z-.8)>.5)bit(w/2,z,.26,d/n+.02,i+40)}for(let i=0;i<m;i++){const x=-w/2+(i+.5)*w/m;bit(x,-d/2,w/m+.02,.26,i+80);bit(x,d/2,w/m+.02,.26,i+120)}
  for(let i=0;i<7;i++)l.push([new THREE.BoxGeometry(.17,.17,d*(.55+.12*(i%3))).rotateX(.25*(i%2?1:-1)+.08*i).rotateY(i*1.1).translate((i%3-1)*w*.22,.42+.14*(i%4),(i%2?-.5:.6)*d*.2),beam]);
  for(let i=0;i<9;i++)l.push([new THREE.DodecahedronGeometry(.16+.07*(i%4),0).translate(Math.cos(i*2.3)*w*.68,.16,Math.sin(i*2.3)*d*.62),wall]);return join(l)};
const BLACK=0x2b2623,ASHES=0x4b4641,MUD=0x6d573c,WET=0x5a4634;
Object.assign(SHAPE,{
  /* a hut is posts and straw: only the posts are left */
  burnthome:()=>join([[new THREE.CylinderGeometry(2,2.25,.3,18).translate(0,-.02,0),ASHES,rough(.6,3)],...[...Array(13).keys()].filter(i=>i%5!==4).map(i=>{const a=i/13*6.283+.25,t=.5+noise(i*2.1,3,8)*1.7;return[new THREE.CylinderGeometry(.07,.1,t+.6,6).rotateZ((i%3-1)*.16).translate(Math.cos(a)*1.7,t/2-.2,Math.sin(a)*1.7),BLACK]}),...[0,1,2,3,4,5].map(i=>[new THREE.CylinderGeometry(.06,.08,2.6,6).rotateX(1.35+.1*i).rotateY(i*1.05).translate((i%3-1)*.4,.35+.08*i,(i%2-.5)*.5),i%2?BLACK:0x3b332d])]),
  burntbrick:()=>shell(3.1,3.8,1.7,0x8d5a45,BLACK,ASHES),burntstone:()=>shell(3.3,4.2,3,0x9b9284,BLACK,ASHES),
  floodhome:()=>join([[new THREE.CylinderGeometry(2.1,2.5,.36,18).translate(0,-.02,0),MUD,rough(.7,3)],[lathe([[1.85,-.6],[1.85,0],[1.6,.55],[1.15,.95],[.4,1.15],[0,1.2]],14).rotateZ(.2),0x7f6a42,rough(.55,5)],...[0,1,2,3].map(i=>[new THREE.CylinderGeometry(.06,.08,2.2,6).rotateX(1.4).rotateY(i*1.5).translate(Math.cos(i*1.7)*1.9,.25,Math.sin(i*1.7)*1.9),0x6b5140])]),
  floodbrick:()=>shell(3.1,3.8,2,0x96664c,WET,MUD),floodstone:()=>shell(3.3,4.2,3.2,0xa39a86,WET,MUD),
  /* nobody lives here now: boards over the door, weeds round the wall, a hole in the roof */
  shut:()=>join([...[.45,.95,1.45].map((y,i)=>[box(.07,.17,1.35,1.78,y,.85).rotateX((i-1)*.05),0x7d6a50]),...[...Array(30).keys()].map(i=>{const a=i*2.4;return[new THREE.ConeGeometry(.06,.5+i%4*.17,4).rotateZ((i%5-2)*.12).translate(Math.cos(a)*(2.05+i%3*.2),.22,Math.sin(a)*(2.3+i%3*.2)),i%3?0x7f9a45:0x9a9a55]})]),
  hole:()=>join([[new THREE.CircleGeometry(.62,7).rotateX(-1.571),0x1d1714],...[0,1,2].map(i=>[box(1.3,.06,.08,0,.03,-.3+i*.3),0x4a3a2c])]),
  /* poles and planks round what is being mended */
  scaffold:()=>join([...[-1,1].flatMap(x=>[-1,0,1].map(z=>[pole(.06,4.4,x*2.3,1.9,z*2.6),0x8a7050])),...[1.5,3].flatMap(y=>[...[-1,1].flatMap(k=>[[box(.6,.07,5.4,k*2.15,y),0xa0855c],[box(4.6,.07,.07,0,y+.6,k*2.6),0x8a7050],[box(.07,.07,5.2,k*2.3,y+.6),0x8a7050]])]),[box(.07,3.4,.07,2.75,1.4,1.2).rotateZ(.16),0x7d6248],[box(.07,3.4,.07,2.75,1.4,1.7).rotateZ(.16),0x7d6248],...[0,1,2,3,4].map(i=>[box(.05,.05,.5,2.95-i*.1,.5+i*.6,1.45),0x7d6248])]),
  rafters:()=>join([[box(.12,.12,4.6,0,1.9),0xc79f63],...[-2,-1.2,-.4,.4,1.2,2].flatMap(z=>[-1,1].map(k=>[box(.1,2.5,.1,0,0,0).rotateZ(k*.87).translate(k*.95,1.1,z),0xc79f63])),...[-1,1].map(k=>[box(.12,.12,4.4,k*1.85,.3),0xb58c52])]),
  /* a ring of low stones on trodden ground. The tall ones are put in one by one. */
  ring:()=>join([[new THREE.CylinderGeometry(4.3,4.5,.3,28).translate(0,-.07,0),0x9c8f73,rough(.78,3)],...[...Array(22).keys()].filter(i=>i>1&&i<21).map(i=>{const a=i/22*6.283;return[new THREE.DodecahedronGeometry(.3+.07*(i%3),0).scale(1,.7,1).translate(Math.cos(a)*4.2,.13,Math.sin(a)*4.2),i%2?0x8f897b:0x9d978a]})]),
  /* one tall stone with lines cut into it and flowers at its foot */
  tallstone:()=>join([[new THREE.BoxGeometry(.4,2.9,.95,3,8,4).translate(0,1.05,0),0xa8a294,(x,y,z)=>rough(.72,4)(x,y,z)*(y>2.25?.96:1)],[new THREE.CylinderGeometry(.47,.47,.4,14,1,false,0,3.1416).rotateZ(1.571).rotateX(0).translate(0,2.48,0),0xa8a294,rough(.72,4)],...[1.95,1.68,1.41,1.14,.87].map((y,i)=>[box(.03,.06,.62-(i%3)*.12,.205,y,(i%2-.5)*.06),0x6b665b]),...[...Array(9).keys()].map(i=>[new THREE.SphereGeometry(.075,6,5).translate(.42+(i%3)*.13,.2+(i%2)*.05,-.4+i*.1),[0xe87f68,0xf0c64a,0xf6f1e4][i%3]]),...[...Array(8).keys()].map(i=>[new THREE.ConeGeometry(.04,.28,4).translate(.4+(i%3)*.14,.12,-.37+i*.1),0x6f8f42])])});

/* the scars of the place you are in, and whether its newest blow already has a stone */
const hereScars=()=>S.guest===NAZ?[]:S.scars.filter(x=>x.p===(S.guest||0)&&x.dead);
const stonesHere=()=>Math.min(8,hereScars().length+(S.woe&&S.woe.stone?1:0));
Land.stonesAt=function(){return this.nook('stones',4.8,{x:-26,z:18,min:26,max:120,steep:.35})};
const mendStage=()=>{const w=S.woe;return w&&w.broke.length?Math.min(3,Math.floor(w.done/(w.per||1)*4)):0};
/* where something broken stands */
Land.brokenAt=function(k){return typeof k==='number'?this.plots.home[k]:this.plots[k]};
Land.cityKey=(f=>function(){const w=S.woe;return f.call(this)+[w?w.k+w.broke.join('.')+mendStage()+(S.day-w.d<45?'s':''):'',stonesHere()].join('/')})(Land.cityKey);
Land.drawLater=(f=>function(c,k){f.call(this,c,k);const b=S.built,w=S.woe,put=(s,x,z,r=0,y=0,m='plain')=>{const q=shadow(new THREE.Mesh(shape(s),paint(m)));q.position.set(x,ground(x,z)+y,z);q.rotation.y=r;c.add(q);return q};this.mendAt=null;
  if(w&&S.guest!==NAZ){const lists={},shops=new Set(S.shops.map(x=>x.slot)),add=(s,a)=>(lists[s]=lists[s]||[]).push(a),left=w.k==='sickness'||w.k==='hunger',how=w.k==='war'?'burnt':'flood';
    w.broke.forEach((q,i)=>{const a=this.brokenAt(q);if(!a||typeof q==='number'&&(q>=b.home||shops.has(q)))return;const kind=typeof q!=='number'?'stone':q<b.stone?'stone':q<b.brick?'brick':'home',r=Math.atan2(a.z,-a.x);if(typeof q!=='number'){this.clearFor(a,a.r);this.solid.push([a.x,a.z,a.r*.7])}
      if(left)add(kind,a),add('shut',a);else if(typeof q!=='number'){const m=put(how+(has('brick')?'brick':'home'),a.x,a.z,r);m.scale.set(a.r/3,1.1,a.r/2.7)}else add(how+kind,a);
      if(left&&i%2===0){const h=put('hole',a.x,a.z,r,kind==='home'?1.6:0);if(kind==='home'){h.rotation.order='YZX';h.position.x+=Math.cos(r)*1.25;h.position.z-=Math.sin(r)*1.25;h.rotation.z=-.95}else{h.rotation.order='YZX';const s=kind==='stone'?[1.02,5.03,-.785]:[1.02,3.05,-.643];h.position.set(a.x+Math.cos(r)*s[0],ground(a.x,a.z)+s[1],a.z-Math.sin(r)*s[0]);h.rotation.z=s[2]}}
      /* smoke over the ruins in the first weeks */
      if(w.k==='war'&&S.day-w.d<45&&i<7)for(let j=0;j<4;j++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puff(),color:0x3a3634,transparent:true,depthWrite:false,opacity:0}));m.userData={x:a.x,z:a.z,y:ground(a.x,a.z)+.8,o:j/4+i*.17,k:2.05};c.add(m);this.smoke.push(m)}});
    for(const s in lists)k.many(s,lists[s]);
    /* the first of them is the one they are working on */
    const a=w.broke.length&&!w.ill&&!S.plague&&S.day-w.d>=14?this.brokenAt(w.broke[0]):null;if(a){const r=Math.atan2(a.z,-a.x),st=mendStage(),m=put('scaffold',a.x,a.z,r);if(typeof w.broke[0]!=='number')m.scale.set(a.r/2.7,1.15,a.r/2.7);this.mendAt=a;const d=Math.hypot(a.x,a.z)||1,q=1-(a.r+1.3)/d;this.mendLogs=[a.x*q-a.z/d*2,a.z*q+a.x/d*2];put('logs',...this.mendLogs,r+.5);if(st>1&&!left)put('rafters',a.x,a.z,r,typeof w.broke[0]==='number'&&w.broke[0]<b.stone?3.7:w.broke[0]<b.brick?2:1.2)}}
  const n=stonesHere();if(n){const a=this.stonesAt();this.clearFor(a,4.8);put('ring',a.x,a.z,Math.atan2(a.z,-a.x),0,'rock');for(let i=0;i<n;i++){const t=Math.atan2(a.z,-a.x)+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.42,x=a.x+Math.cos(t)*3,z=a.z-Math.sin(t)*3,m=put('tallstone',x,z,t+Math.PI,.05);m.scale.setScalar(.86+.09*(i*7%4));this.solid.push([x,z,.6])}}})(Land.drawLater);
/* a family whose house is broken sleeps with neighbours */
Land.homeOf=(f=>function(p){const a=f.call(this,p),w=S.woe;if(!a||!w||!w.broke.length)return a;const n=S.built.home,i=this.plots.home.indexOf(a);for(let j=0;j<n;j++)if(!broken((i+j)%n))return this.plots.home[(i+j)%n];return a})(Land.homeOf);
/* builders mend what is broken, and now and then someone stands by the stones for a while */
Land.workMore=(f=>function(p,me,pl){const m=this.mendAt;if(pl==='build'&&m&&(p.id%5<3||!this.siteAt)){if(me&&me.kit.log&&R()<.35){const q=this.mendLogs;return[q[0]+(R()-.5)*1.6,q[1]+(R()-.5)*1.6,'load',q]}const t=Math.atan2(-m.z,-m.x)+(R()-.5)*3.6,r=m.r+.5;return[m.x+Math.cos(t)*r,m.z+Math.sin(t)*r,'hammer',[m.x,m.z]]}return f.call(this,p,me,pl)})(Land.workMore);
Land.chore=(f=>function(p,u,h){if(!sickOf(p)&&h>=7&&h<19&&!MEAL.includes(h)&&R()<(S.woe&&S.woe.stone?.05:.012)&&stonesHere()){const a=this.stonesAt(),t=R()*6.283,x=a.x+Math.cos(t)*1.2,z=a.z+Math.sin(t)*1.2;return[[x,z,'stand',[a.x+Math.cos(t)*3,a.z+Math.sin(t)*3],{hold:16,say:'Remembering those who died'}]]}
  if(this.mendAt&&adult(p)&&!p.nurse&&h>=8&&h<18&&!MEAL.includes(h)&&!p.job&&R()<.2)return'build';return f.call(this,p,u,h)})(Land.chore);
