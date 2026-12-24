/* Everyday life as you see it in the camp: wood, water, food, tools, meals, talk and children, and what happens when something new is found out.
   All of it is for show. What people eat, build and discover is worked out in life.js and does not change by a gram. */
/* how someone looks who is close to finding something out, before they do */
const TRY={fire:['Rubbing sticks together','stir'],tools:['Knocking stones together','knap'],words:['Trying out new sounds','talk'],shelter:['Leaning branches together','hang'],cooking:['Holding food over the fire','stir'],fishing:['Watching how the fish swim','look'],spears:['Sharpening a long stick','knap'],clothing:['Trying on a hide','hang'],herbs:['Tasting a leaf','crouch'],drying:['Hanging food in the wind','hang'],counting:['Laying out stones in rows','crouch'],farming:['Pressing seeds into the soil','crouch'],pottery:['Shaping wet clay','stir'],village:['Pacing out more huts','look'],weaving:['Twisting grass into thread','knap'],herding:['Coaxing a wild goat closer','crouch'],boats:['Floating logs on the lake','look'],trade:['Laying out things to swap','crouch'],brick:['Drying blocks of clay','crouch'],copper:['Heating a green stone','stir'],stories:['Acting out what happened','talk'],prayer:['Sitting quietly at dawn','sit'],roads:['Clearing stones from the path','crouch'],writing:['Pressing marks into clay','knap'],bronze:['Melting two metals together','stir']};
/* what each early discovery changes, told once when it is found */
const GIVES={fire:'Warmth in winter, and light after dark.',tools:'Every hour of work now brings in more.',words:'They can give each other names.',shelter:'They can build huts.',cooking:'Food gives more strength, and fewer fall ill from it.',fishing:'The lake can feed them.',spears:'They can hunt the deer.',clothing:'The cold no longer hurts them.',herbs:'The sick get better more easily.',drying:'Food keeps through the winter.',counting:'They can plan ahead.',farming:'Food grows where they want it.',pottery:'Food stays safe from damp and mice.',village:'They choose a leader and share out the work.',weaving:'Cloth, and a workshop to make it in.',herding:'Goats give milk all year round.',boats:'They can fish far out on the lake.',trade:'What they lack can come from over the hills.',brick:'Houses that stand for generations.',copper:'Better tools than stone.',stories:'What happened is passed on to the children.',prayer:'They give thanks together.',roads:'The way to other towns grows shorter.',writing:'What happens now will be remembered.',bronze:'Harder than copper. Blades keep their edge.'};
const nameOf=p=>p.name.replace(/^The /,'the ');
/* the hour the sky shows. When years rush by, the light still turns slowly, and people live by that. */
Land.seen=function(){return speed<=1440?hourNow():Math.floor((this.tod*24+5.5)%24)};
/* a list of steps, done one after the other: where, what, facing what, and with what in hand */
Land.take=function(u,s){const o=s[4]||{};u.carry=o.carry||'';if(o.say)u.say=o.say;u.hold=(o.hold||0)*(speed===1?1.5:speed>1440?.7:1);return s};
Land.steps=function(u,l){u.queue=l.slice(1);return this.take(u,l[0])};
/* someone is free for a talk or a gathering if they are not hunting or carrying anything */
const idle=u=>!u.prey&&!u.carry&&!(u.queue&&u.queue.length)&&!['sleep','in','film','walk','show','cheer','talk','drop','load'].includes(u.act);
Land.goal=function(p,u){const slow=speed<=1440,h=this.seen();u.queue=null;u.hold=0;u.as='';u.say='';
  const set=slow&&(asleep(h)||this.feastGoal(p)||genna()&&p.word>0&&h<18||h===6&&S.built.shrine&&belief(p)==='Believes'||h>=19&&atPictures(p)),c=set?null:adult(p)?this.chore(p,u,h):this.childhood(p,u,h);
  if(Array.isArray(c))return this.steps(u,c);if(c)u.as=c;const g=this.work(p,u);
  if(!u.say)u.say=u.as?atWork(p,u.as):slow?doing(p):adult(p)?atWork(p,planOf(p)):'Playing';return g};
/* a place by the fire, the same one all evening */
Land.seat=function(p){const n=this.folk.size,i=Math.max(0,[...this.folk.keys()].indexOf(p.id)),a=n<9?i/n*6.283+.4:i<7?i*.898:i<18?i*.571+.3:i*.7,r=n<9||i<7?1.8:i<18?3:4.3;return[Math.cos(a)*r,Math.sin(a)*r]};
Land.byLake=function(){const l=this.shore(),q=l[Math.floor(R()*l.length)];return[q[0]+(R()-.5)*3,q[1]+.4]};
/* the old ways last until the first factories. After that people have other ways to get warm, washed and fed. */
Land.chore=function(p,u,h){const b=S.built,old=!b.factory&&!(S.guest===NAZ&&has('factory')),P=this.plots,home=this.homeOf(p),near=(r,a=R()*6.283)=>[Math.cos(a)*r,Math.sin(a)*r],rack=[-4.6,2],late=h>=19||h<5,store=()=>has('drying')?[rack[0]+(R()-.5)*1.6,rack[1]+.75]:home?door(home,.5):near(1.9);
  if(MEAL.includes(h)&&(speed!==1||S.clock%1*24%1<.5)||late){const s=this.seat(p),f=[0,0],i=(p.id*7+Math.floor(S.clock*96))%9;
    if(late&&old&&has('fire')&&i===0)return this.wood(p,u,'Fetching wood for the night');
    if(late&&has('stories')&&!S.radio&&i===1)return[[...near(1.5),'talk',f,{hold:22,say:(x=>x.length?'Telling the story of '+taleName(x[p.id%x.length]):'Telling a story')(S.tales.filter(x=>x.k!=='promise'&&p.tales.includes(x.id)))}]];
    if(!late&&has('cooking')&&old&&i===2)return[[...near(1.05),'stir',f,{hold:14,say:'Serving the food'}]];
    return[[...s,late?'sit':'eat',f,{hold:late?16:11,say:late?S.radio?speed<=1440?doing(p):'Resting after the day':has('stories')?'Listening to a story':has('fire')?'Sitting by the fire':'Resting after the day':'Eating with the others'}]]}
  if(S.fx.storm&&home&&R()<.6)return[[...door(home,.4),'sit',0,{hold:14,say:'Sheltering from the storm'}]];
  const plan=planOf(p),mine=!!p.job||S.hr-(p.mind||-99)<=72,o=[],add=(w,f)=>o.push([w,f]);
  add(mine?plan==='rest'?3:9:0,()=>plan==='gather'&&old?this.pick():plan);
  if(!mine||plan==='gather')add(3,()=>old?this.pick():'gather');
  if(old){if(has('fire'))add(1.6,()=>this.wood(p,u,h<8?'Fetching wood for the morning':'Fetching wood for the fire'));
    if(!b.power)add(1.2,()=>{const s=S.guest===NAZ&&P.well,q=s?this.bySpring():this.byLake(),v=has('pottery')?'pot':has('spears')?'skin':'';return[[...q,'scoop',s?[s.x,s.z]:[q[0],q[1]-20],{hold:5,say:v?'Fetching water':'Drinking at the lake'}],...(v?[[...(home?door(home,.6):near(2)),'drop',0,{carry:v,say:'Carrying water home'}]]:[])]});
    if(has('cooking')&&[6,11,17,18].includes(h))add(3,()=>[[...near(1.1),'stir',[0,0],{hold:16,say:'Cooking'}]]);
    if(has('tools')&&!has('copper'))add(1,()=>[[...near(2.6+R()*2),'knap',0,{hold:16,say:'Shaping stone tools'}]]);
    if(has('clothing')&&!has('weaving'))add(.8,()=>[[rack[0]+(R()-.5),rack[1]-1,'crouch',rack,{hold:12,say:'Scraping a hide'}]]);
    if(has('drying'))add(.6,()=>[[...store(),'hang',rack,{hold:9,say:'Turning the drying food'}]]);
    if(has('herbs'))add(.5,()=>[[...near(12+R()*16,R()*3.14),'crouch',0,{hold:8,say:'Looking for healing herbs'}]]);
    if(!mine){if(has('fishing'))add(2,()=>{const q=this.byLake();return[[...q,'fish',[q[0],q[1]-20],{hold:24,say:'Fishing'}],[...store(),has('drying')?'hang':'drop',has('drying')?rack:0,{carry:'fish',hold:has('drying')?5:0,say:'Bringing home a fish'}]]});
      if(has('spears'))add(2,()=>'hunt');add(.8,()=>'explore')}
    if(S.site&&this.siteAt)add(mine?1:4.5,()=>'build');
    /* the thing they do not know yet, but may soon */
    const open=KNOW.filter(k=>!has(k[0])&&k[2].every(has));if(open.length)add(mine?.6:1.7,()=>{const k=open[Math.floor(R()*open.length)][0],t=TRY[k],q=k==='boats'||k==='fishing'?this.byLake():near(k==='cooking'||k==='copper'?1.1:2.8+R()*3.5);return[[...q,t[1],k==='boats'||k==='fishing'?[q[0],q[1]-20]:k==='cooking'||k==='copper'?[0,0]:0,{hold:17,say:t[0]}]]})}
  add(mine?1.4:1.7,()=>this.meet(p,u));
  add(.6,()=>[[...(home?door(home,.7):near(2.4)),'sit',0,{hold:10,say:'Resting'}]]);
  let k=R()*o.reduce((a,x)=>a+x[0],0);for(const[w,f]of o)if((k-=w)<0)return f()||plan;return plan};
/* from bush to bush, and back to the camp with a full bag */
Land.pick=function(){if(!this.bushes.length)return'gather';const s=seasonOf(S.day),say=['Looking for green shoots','Picking berries','Gathering nuts and berries','Digging for roots'][s],l=[...this.bushes].sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).slice(0,18),a=l[Math.floor(R()*l.length)],b=l.filter(q=>q!==a).sort((x,y)=>Math.hypot(x.x-a.x,x.z-a.z)-Math.hypot(y.x-a.x,y.z-a.z))[Math.floor(R()*3)]||a,at=q=>[q.x+.9,q.z+.5,'crouch',[q.x,q.z],{hold:9,say}];
  return[at(a),at(b),[-3.6+(R()-.5),2.6+(R()-.5),'drop',0,{carry:'sack',say:'Bringing food home'}]]};
/* a branch from the nearest trees */
Land.wood=function(p,u,say){const l=[...this.plants[0][1],...this.plants[1][1]].filter(o=>{const d=Math.hypot(o.x,o.z);return d>9&&d<48}).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).slice(0,12);if(!l.length)return null;const o=l[Math.floor(R()*l.length)],d=Math.hypot(o.x,o.z),k=1-.95/d,a=Math.atan2(o.z,o.x)+(R()-.5)*.6;
  return[[o.x*k,o.z*k,has('tools')?'hammer':'crouch',[o.x,o.z],{hold:9,say}],[Math.cos(a)*1.35,Math.sin(a)*1.35,'drop',[0,0],{carry:'log',say:'Carrying wood to the fire'}],[Math.cos(a)*1.15,Math.sin(a)*1.15,'stir',[0,0],{hold:6,say:'Feeding the fire'}]]};
/* two people stop to talk, or a parent shows a child how something is done */
Land.meet=function(p,u){const l=[...this.folk.values()].map(g=>g.userData).filter(v=>v!==u&&idle(v)&&Math.hypot(v.x-u.x,v.z-u.z)<34).map(v=>[v,byId(v.id)]).filter(([,q])=>q&&q.alive&&q.age>5*365);if(!l.length)return null;
  const own=l.filter(([,q])=>q.par.includes(p.id)&&!adult(q)),[v,q]=(own.length&&R()<.7?own:l)[Math.floor(R()*(own.length&&R()<.7?own.length:l.length))]||l[0],kid=!adult(q),d=Math.hypot(v.x-u.x,v.z-u.z)||1,at=[v.x+(u.x-v.x)/d*1.15,v.z+(u.z-v.z)/d*1.15],
    skill=['words','tools','fishing','counting','herbs','weaving','writing'].filter(has),how={words:'new words',tools:'to make tools',fishing:'to fish',counting:'to count',herbs:'which plants heal',weaving:'to weave',writing:'to read'},k=skill[Math.floor(R()*skill.length)],say=kid&&k?'Teaching '+q.name+' '+how[k]:has('words')?'Talking with '+nameOf(q):'Sitting with '+nameOf(q),act=has('words')?'talk':'sit',hold=13+R()*8;
  if(ground(...at)<.7)return null;v.act='stand';v.wait=d/1.5;v.face=null;v.queue=[[v.x,v.z,kid?'stand':act,at,{hold,say:kid&&k?'Learning '+how[k]:has('words')?'Talking with '+nameOf(p):'Sitting with '+nameOf(p)}]];return[[...at,act,[v.x,v.z],{hold,say}]]};
/* small children stay close to their mother, older ones play, and help a little */
Land.childhood=function(p,u,h){if(MEAL.includes(h)&&(speed!==1||S.clock%1*24%1<.5)||h>=20||h<5)return[[...this.seat(p),h>=20||h<5?'sit':'eat',[0,0],{hold:11,say:MEAL.includes(h)?'Eating with the others':S.radio?speed<=1440?doing(p):'Resting after the day':has('stories')?'Listening to a story':'Sitting by the fire'}]];
  const par=p.par.map(i=>[this.folk.get(i),byId(i)]).filter(([g,q])=>g&&g.visible&&q&&q.alive&&!['sleep','in'].includes(g.userData.act)&&!g.userData.prey&&Math.hypot(g.userData.x,g.userData.z)<30),m=par[0];
  if(m&&R()<(p.age<5*365?.7:.3)){const v=m[0].userData,a=R()*6.283,q=[v.x+Math.cos(a)*1.1,v.z+Math.sin(a)*1.1];if(ground(...q)>.7)return[[...q,p.age<5*365?'sit':['crouch','stir','knap'].includes(v.act)?'crouch':'stand',[v.x,v.z],{hold:8,say:(p.age<5*365?'Staying close to ':'Helping ')+nameOf(m[1])}]]}
  return null};
/* babies are carried on their mother's back until they walk */
Land.carried=function(p,g,t){if(p.age>=430)return false;const m=this.folk.get(p.par[0]),q=byId(p.par[0]);if(!m||!q||!q.alive)return false;const v=m.userData,u=g.userData,lie=v.act==='sleep',s=lie?[.42,0]:[0,-.2],c=Math.cos(v.yaw),n=Math.sin(v.yaw);
  u.x=v.x;u.z=v.z;u.yaw=v.yaw;u.act=lie?'sleep':'sit';u.wait=5;u.queue=null;u.carry='';u.say=lie?'Asleep':'Carried by '+nameOf(q);g.visible=m.visible;u.lie=lie?v.lie:0;
  g.position.set(v.x+c*s[0]+n*s[1],m.position.y+(lie?0:.74*m.scale.x+v.b.position.y),v.z-n*s[0]+c*s[1]);g.rotation.order='YXZ';g.rotation.y=v.yaw;g.rotation.x=-Math.PI/2*u.lie;if(!lie)for(const l of u.leg){l.rotation.x=-1.2;l.low.rotation.x=.9}return true};
/* call the people nearest to a place, to stand round it */
Land.gather=function(x,z,most,first,then,skip){const l=[...this.folk.values()].map(g=>g.userData).filter(u=>{const p=byId(u.id);return u!==skip&&p&&p.age>3*365&&!u.prey&&!['sleep','in','film'].includes(u.act)}).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,most);
  l.forEach((u,i)=>{const n=Math.min(l.length,9),a=(i%9)/n*6.283+.5+(i>8?.3:0),r=i>8?3.5:2.3,q=[x+Math.cos(a)*r,z+Math.sin(a)*r];if(ground(...q)<.6)return;u.act='stand';u.wait=R()*.8;u.queue=[[...q,'stand',[x,z],{hold:11,say:first}],[...q,'cheer',[x,z],{hold:3.5,say:then}]]})};
/* something new is found out, or a building is finished: they stop what they are doing and come to see */
Land.moments=function(){const n=Object.entries(S.built).reduce((a,[k,v])=>a+(+v||0)*(k==='lean'?.5:1),0);if(this.seenWorld!==S||this.seenKnow>S.know.length){this.seenWorld=S;this.seenKnow=S.know.length;this.seenBuilt=n;lastFind=null;return}
  if(speed>86400||this.away||S.star.on||feastNow()){if(!this.away){lastFind=null;this.seenBuilt=n;this.seenKnow=S.know.length}return}
  const h=this.seen();if(!speed||speed<=1440&&(h<8||h>=19))return;
  if(lastFind){const{k,id}=lastFind,g=this.folk.get(id),t=[...KNOW,...LATER].find(x=>x[0]===k);lastFind=null;this.seenKnow=S.know.length;if(!g||!t)return;const u=g.userData,what=t[1].toLowerCase(),q=has('fire')?[2.1,1.9]:[1.2,1];if(u.prey){u.prey.by=0;u.prey=null}u.act='stand';u.wait=0;u.carry='';u.queue=[[...q,'show',[q[0]*2,q[1]*2+.6],{hold:19,say:'Showing the others: '+what}]];this.gather(...q,14,'Coming to see something new','Learning about '+what,u);return}
  if(n!==this.seenBuilt){const more=n>this.seenBuilt;this.seenBuilt=n;const a=more&&this.lastSite;if(a){const d=door(a,2.6);this.gather(d[0],d[1],9,'Looking at what they built','Glad that it is finished')}}
  if(this.siteAt)this.lastSite=this.siteAt};
/* what someone is seen doing right now, or what their day says if they are out of sight */
Land.saying=p=>{const g=!Land.away&&speed<=86400&&Land.folk.get(p.id);return g&&g.userData.say||doing(p)};
/* the arms and legs of all this. Returns nothing; called for everyone who is not walking. */
Land.gesture=function(u,id,t,A){const s=Math.sin,a=u.act;
  if(a==='knap'){A(0,-1,-.95);A(1,-1.15+s(t*6+id)*.35,-.75,20)}
  if(a==='stir'){A(1,-1.25+s(t*2.1+id)*.22,-.25);A(0,-.8,-.6)}
  if(a==='scoop'){A(0,-1.3+s(t*1.6)*.25,-.1);A(1,-1.3+s(t*1.6)*.25,-.1)}
  if(a==='eat'){const k=Math.max(0,s(t*1.2+id*2));A(1,-.7-k*.75,-1-k*.95);A(0,-.75,-.9)}
  if(a==='talk'){A(1,-.45-Math.max(0,s(t*1.1+id))*.75,-.9+s(t*2.7+id)*.35);A(0,-.2-Math.max(0,s(t*.8+id*3))*.5,-.7+s(t*2.2+id)*.25)}
  if(a==='hang'){A(0,-2.35+s(t*1.4+id)*.25,-.35);A(1,-2.35+s(t*1.4+id+1.4)*.25,-.35)}
  if(a==='look')A(1,-1.95,-1.75);
  if(a==='show'){A(1,-2.5+s(t*1.7)*.2,-.25);A(0,-1+s(t*1.3)*.25,-.8)}
  if(a==='cheer'){A(0,-2.75+s(t*8+id)*.25,-.15,20);A(1,-2.75+s(t*8+id+1)*.25,-.15,20)}};
