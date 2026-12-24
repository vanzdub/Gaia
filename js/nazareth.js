/* Nazareth: a small village of stone houses with flat roofs on a hillside, with a spring, terraces and olive trees, and the ordinary people who live there.
   Where it lies is worked out in js/christ.js, the shape of its hills in js/travel.js. All of it is for show, and none of it is saved.
   Jesus, Mary and Joseph are never among the people here. Nobody speaks of them, and no house is marked as theirs. */
const VILLAGE=26,SOULS=58;/* houses, and people */
/* ---- how it looks ---- */
const LIMEST=0xefe2c4,ROOFCLAY=0xdcc296,BEAM=0x6b5140,SHADE=0x2a2018;
const stoneWall=(x,y,z)=>.7+.42*noise(x*1.3+50,Math.floor(y*3.2)*1.7+9,z*1.3+50);
/* walls, a flat roof with a low edge, a door and one small window up high. Every house faces +x. */
const flatHouse=(w,h,d,x=0,z=0)=>[[new THREE.BoxGeometry(w,h+2.2,d,5,9,6).translate(x,h/2-1.1,z),LIMEST,stoneWall],[box(w-.3,.06,d-.3,x,h+.02,z),ROOFCLAY,rough(.75,2)],
  [box(.2,.42,d,x+w/2-.1,h+.1,z),LIMEST,stoneWall],[box(.2,.42,d,x-w/2+.1,h+.1,z),LIMEST,stoneWall],[box(w,.42,.2,x,h+.1,z+d/2-.1),LIMEST,stoneWall],[box(w,.42,.2,x,h+.1,z-d/2+.1),LIMEST,stoneWall],
  ...[-.36,-.12,.12,.36].map(k=>[pole(.055,.5,0,0,0).rotateZ(1.571).translate(x+w/2+.1,h-.28,z+d*k),BEAM])];
const doorway=(x,z)=>[[box(.08,1.7,.86,x,.8,z),SHADE],[box(.14,.2,1.2,x,1.72,z),0xdccba8],[box(.5,.16,1.1,x+.2,.02,z),0xb3a37f]];
const peephole=(x,y,z)=>[box(.07,.36,.32,x,y,z),SHADE];
const jar=(x,y,z,s=1,c=0xa8653f)=>[lathe([[0,0],[.12,.02],[.21,.2],[.18,.4],[.09,.5],[.12,.56]],9).scale(s,s,s).translate(x,y,z),c];
/* a stair of stone up the side of a house to its roof */
const stair=(x,z,h)=>[...Array(8).keys()].map(i=>[box(.42,(i+1)*h/8+1.2,.75,x-i*.36,(i+1)*h/16-.6,z),0xe4d5b2,stoneWall]);
const FLAT=['flatA','flatB','flatC'];
Object.assign(SHAPE,{
  flatA:()=>join([...flatHouse(3.3,2.5,3.7),...doorway(1.66,-.5),peephole(1.66,1.95,1.05),...stair(1.35,2.2,2.5),jar(2.05,-.02,.55),jar(2.2,-.02,.95,.8,0xb87a4c)]),
  /* with an upper room on half of the roof */
  flatB:()=>join([...flatHouse(3.4,2.4,4),...flatHouse(2,1.9,1.9,-.55,-.95).map(([g,c,f])=>[g.translate(0,2.45,0),c,f]),[box(.07,1.35,.7,.47,3.15,-.95),SHADE],...doorway(1.71,.6),peephole(1.71,1.9,-1),...stair(1.4,2.35,2.4),jar(.9,2.45,1.2,.9)]),
  /* with a shade of branches on the roof, and a yard with a wall round it */
  flatC:()=>join([...flatHouse(2.8,2.4,3.6,-.35),...doorway(1.06,0),peephole(1.06,1.9,1.1),...[[-.9,-1],[.5,-1],[-.9,1],[.5,1]].map(([x,z])=>[pole(.045,1.6,x,3.1,z),BEAM]),[box(1.9,.09,2.5,-.2,3.92,0),0x8d8a52,rough(.6,7)],
    [box(1.5,1.7,.26,1.75,-.1,1.67),LIMEST,stoneWall],[box(1.5,1.7,.26,1.75,-.1,-1.67),LIMEST,stoneWall],[box(.26,1.7,1,2.4,-.1,1.3),LIMEST,stoneWall],[box(.26,1.7,1,2.4,-.1,-1.3),LIMEST,stoneWall],jar(1.45,0,1.2)]),
  /* water runs from the rock through a stone arch into a long basin */
  spring:()=>join([[box(.8,4.9,5,-1.35,.55,0),LIMEST,stoneWall],[box(1,.24,5.3,-1.3,3.08,0),0xdccba8,rough(.8,2)],[box(.1,1.5,1.5,-.93,1,0),0x3a3026],[new THREE.CylinderGeometry(.8,.8,.1,20).rotateZ(1.571).translate(-.93,1.72,0),0x3a3026],
...[...Array(11).keys()].map(i=>{const a=i/10*3.1416;return[new THREE.BoxGeometry(.2,.32,.31).rotateX(-a).translate(-.82,1.72+Math.sin(a)*.9,Math.cos(a)*.9),0xf0e4c8,rough(.72,3)]}),...[-.9,.9].map(z=>[box(.2,1.3,.32,-.82,1.07,z),0xf0e4c8,stoneWall]),
    [box(1.7,1.6,3.6,-.1,-.32,0),0xe2d2ac,stoneWall],[box(1.3,.05,3.2,-.1,.49,0),0x6fa3a6],[box(.5,.05,.16,-.72,1.02,0),0xb8a784],[box(.05,.55,.12,-.48,.77,0),0xbfe0ea],
    [box(3,1.2,5.6,1.7,-.6,0),0xd9c9a2,stoneWall],jar(1.3,.02,1.5),jar(1.55,.02,1.95,.85,0xb87a4c),jar(1.35,.02,-1.6,1.05,0xb06f45)]),
  /* the round floor where the grain is beaten out, with sheaves beside it */
  threshing:()=>join([[new THREE.CylinderGeometry(3.1,3.3,1.4,26).translate(0,-.62,0),0xd9c9a2,stoneWall],[new THREE.CylinderGeometry(2.8,2.8,.05,26).translate(0,.1,0),0xd8c07a,rough(.75,3)],...[0,1,2,3,4].map(i=>[new THREE.ConeGeometry(.42,1.15,8).translate(Math.cos(i*.42+2.1)*2.5,.62,Math.sin(i*.42+2.1)*2.5),0xd9b65a,rough(.7,8)])]),
  terrace:()=>join([[new THREE.BoxGeometry(.5,1.5,1.95,2,4,5).translate(0,-.2,0),0xe0d0aa,(x,y,z)=>.62+.55*noise(x*2+50,Math.floor(y*4)*1.9+9,z*2.6+50)]]),
  /* olives keep their leaves: with a little more red than green in them, the colours of autumn leave them alone */
  olive:()=>{const ball=(r,x,y,z,c)=>{const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),e=p.getZ(i),k=1+(noise(a*3/r+x*9+30,b*3/r+30,e*3/r+z*9+30)-.5)*.6,l=Math.hypot(a,b,e);p.setXYZ(i,a*k+x,b*k*.72+y,e*k+z);n.setXYZ(i,a/l,b/l+(k-1)*.9,e/l)}return[g,c,(_,q)=>.6+.55*sstep(1.4,3.4,q)]};
    return join([[new THREE.CylinderGeometry(.17,.34,1.5,8,3).rotateZ(.14).translate(-.05,.6,0),0x77685a,rough(.65,5)],[new THREE.CylinderGeometry(.09,.17,1.2,7).rotateZ(-.6).translate(.32,1.6,.05),0x77685a],[new THREE.CylinderGeometry(.09,.17,1.2,7).rotateZ(.7).translate(-.45,1.6,-.1),0x77685a],
      ball(.95,.65,2.4,.1,0x878660),ball(.95,-.75,2.35,-.15,0x7d7c59),ball(.85,0,2.9,.25,0x939269),ball(.7,.1,2.2,.85,0x84835d),ball(.7,-.1,2.25,-.95,0x787755)])}});
/* lamplight in the doors after dark */
const flatGlow=()=>Shape.flatGlow||(Shape.flatGlow=join([[new THREE.PlaneGeometry(.3,.34).rotateY(1.571).translate(1.72,1.94,1.08),0xffffff]]));

/* ---- where it all stands ---- */
/* the direction in which the hill rises: away from the road and the first valley */
const uphill=()=>{const p=placeAt(NAZ);return Math.atan2(p.z,p.x)};
/* the houses climb the hillside round an open place */
function hillHomes(put){const up=uphill(),l=[];for(let i=0;i<VILLAGE;i++){const k=(i*.618034)%1*2-1,a=up+k*1.95,r=12+Math.sqrt(i)*6.4;l.push(put(Math.cos(a)*r,Math.sin(a)*r,2.75))}return l}
function plotNazareth(P,put){const up=uphill(),at=(a,r,s)=>put(Math.cos(up+a)*r,Math.sin(up+a)*r,s);P.well=at(1.05,14,3.4);P.threshing=at(-2.2,27,3.6);
  /* dry stone walls along the slope, with olive trees on the level ground above each */
  P.terraces=[];P.olives=[];const taken=[...P.home,P.well,P.threshing,P.pen,...P.field.slice(0,4)],free=(x,z,r)=>!taken.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+r);
  for(let k=0;k<12;k++){const r=36+k*9.5;for(let a=-1.45;a<1.45;a+=1.9/r){const w=r+(noise(a*3+20,k*2.7+.5,7.1)-.5)*7,x=Math.cos(up+a)*w,z=Math.sin(up+a)*w;if(noise(a*5+40,k*3.1+.5,2.2)<.36||!free(x,z,1.6))continue;P.terraces.push({x,z,turn:-(up+a)})}
    for(let a=-1.4+(k%2)*3/r;a<1.4;a+=6.6/r){const w=r+4.6+(R()-.5)*2,x=Math.cos(up+a)*w,z=Math.sin(up+a)*w;if(R()<.13||!free(x,z,2.2))continue;P.olives.push({x,z,r:R()*6.28,s:.85+R()*.5})}}
  for(let i=0;i<60;i++){const a=R()*6.283,r=22+R()*130,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z,2.6)&&!P.olives.some(o=>Math.hypot(o.x-x,o.z-z)<4))P.olives.push({x,z,r:R()*6.28,s:.9+R()*.5})}}
Land.drawNazareth=function(c,k){const P=this.plots,ways=this.roads.flat(),clear=a=>!ways.some(p=>Math.abs(p[0]-a.x)<3&&Math.hypot(p[0]-a.x,p[1]-a.z)<3);k.many('terrace',P.terraces.filter(clear));k.one('threshing',P.threshing);this.solid.pop()};
/* a place at the basin to fill a jar */
Land.bySpring=function(){const s=this.plots.well,a=Math.atan2(-s.z,-s.x)+(R()-.5)*1.3;return[s.x+Math.cos(a)*1.75,s.z+Math.sin(a)*1.75]};
/* drier, paler ground than in the first valley */
Land.dryLand=(()=>{let q=null;return(k,x,z,v)=>{const d=Math.hypot(x-Land.nazAt.x,z-Land.nazAt.z);if(d>430)return;q=q||[C(0xb5a566),C(0xd6c496)];const n=1-sstep(250,430,d);k.lerp(q[0],n*.7).lerp(q[1],n*sstep(.42,.66,v)*.6)}})();
Land.setPlaces=(f=>function(){const r=f.call(this);this.nazAt=Places.find(p=>p.id===NAZ)||null;return r})(Land.setPlaces);

/* ---- who lives there ---- */
/* ordinary villagers. When one dies of old age a child is born in the same place, worked out from the day alone, so there is nothing to save. */
Land.villageFolk=function(){const l=[],used=new Set(),h=(i,k)=>noise(i*3.7+.5,k*5.3+.5,11.5);for(let i=0;i<SOULS;i++){const life=Math.round((44+h(i,1)*36)*365),t=S.day+Math.floor((i*.618034%1)*life),k=Math.floor(t/life),sex=(i+k)%2?'m':'f',list=NAMES[sex];let n=(i*7+k*13)%list.length;while(used.has(list[n]))n=(n+1)%list.length;used.add(list[n]);l.push({id:NAZ+100+k*SOULS+i,name:list[n],sex,age:t%life,par:[],gran:[],mate:0,line:[],bel:-1,word:0,rise:0})}
  const grown=l.filter(p=>p.age>=18*365).sort((a,b)=>a.age-b.age);for(const w of grown)if(w.sex==='f'){const m=grown.find(p=>p.sex==='m'&&!p.mate&&Math.abs(p.age-w.age)<9*365);if(m){w.mate=m.id;m.mate=w.id}}
  for(const c of l)if(c.age<18*365){const a=grown.filter(w=>w.sex==='f'&&w.age-c.age>17*365&&w.age-c.age<42*365),w=a[c.id%(a.length||1)];if(w){c.par=[w.id];if(w.mate)c.par.push(w.mate)}}return l};
/* the village as js/travel.js shows every town: something that stands in for the world while you are there */
Land.villagers=function(t){const key=[NAZ,Math.floor(S.day/30),S.know.length].join(),c=this.visit;if(c&&c.key===key&&c.from===S)return c.o;const o=Object.create(S),old=new Map(c&&c.from===S&&c.id===NAZ?c.o.people.map(p=>[p.id,p]):[]),jobs=['farmer','farmer','gatherer','builder','potter','weaver','healer','trader','farmer'];
  o.people=this.villageFolk().map(p=>Object.assign(old.get(p.id)||{w:65,water:90,energy:90,vitc:85,pro:85,health:94,cond:{},plan:'gather',thought:'',kcal:0,deeds:0,mind:0,tales:[],coins:0,firm:0,dad:0,preg:0},p,{alive:true,job:p.age>=16*365?jobs[p.id%jobs.length]:''}));
  const b=o.built={};for(const k in S.built)b[k]=0;b.home=VILLAGE;b.well=1;b.field=has('farming')?4:0;
  Object.assign(o,{guest:NAZ,place:t.name,more:0,leader:0,realm:0,site:null,creed:'',promise:null,shops:[],firms:[],home:{lat:t.lat,lon:t.lon},star:{...S.star,on:0},life:{...S.life,news:0},realms:[],war:null,flocks:has('herding')&&o.people[0]?[{id:NAZ,who:o.people[0].id,goats:4,sheep:5}]:[],fold:null,ruins:[],woe:null,plague:null,caravans:[],spots:{},law:{n:0,fair:0,now:null},
    towns:[{id:0,name:S.place||'The valley',lat:S.home.lat,lon:S.home.lon,road:1,rail:0,more:S.more,folk:S.people,realm:0}]});
  this.visit={key,from:S,id:NAZ,o,sum:{}};return o};
