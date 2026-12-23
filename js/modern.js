/* Modern times: what the homes have now, what people share, and the work of our own time. No drawing.
   The inventions are in LATER (js/eras.js), the companies in js/firms.js, and the monthly count of homes in js/electric.js. */

/* the same table as in js/electric.js, for the things of this age */
Object.assign(HOMEHAS,{tv:['A television',()=>has('tv'),.3,()=>.95],desk:['A computer',()=>has('desk'),.2,()=>.85],net:['The internet',()=>has('net'),.42,()=>.93],mobile:['A phone in the pocket',()=>has('mobile'),.55,()=>.96],sun:['Solar panels',()=>has('sun'),.32,()=>has('smart')?.6:.12],ecar:['An electric car',()=>has('ecar'),.3,()=>.4]});
Object.assign(HALF,{tv:'Every second home has a television. In the evening the windows flicker blue.',desk:'Every second home has a computer. The children explain it to their parents.',net:'Every second home is on the internet. A question no longer has to wait for morning.',mobile:'Every second person carries a telephone in a pocket. Nobody is ever quite alone, or quite here.',sun:'Every second roof makes its own light from the sun.'});
Object.assign(WORKAT,{super:['Shop assistant','Filling the shelves'],air:['Flight attendant','Getting ready to fly'],computer:['Computer builder','Building computers'],soft:['Programmer','Writing programs'],net:['Internet engineer','Keeping everyone connected'],sun:['Solar engineer','Putting up solar panels']});
const modernTimes=()=>has('chip');

/* ---------- what people share ----------
   Short notes from people of the valley once they are on the internet. Each is made from what is true of that person. Never from the AI, and nothing holy. */
function posting(){const live=S.people.filter(p=>p.alive&&p.age>14*365),done=new Set(),posts=[],say=(p,t)=>{if(p&&!done.has(p.id)&&posts.length<4){done.add(p.id);posts.push({n:p.name,a:Math.floor(p.age/365),t})}},some=f=>pickOne(live.filter(f));if(live.length<8)return;
  const baby=pickOne(S.people.filter(p=>p.alive&&p.age<60&&byId(p.par[0])&&byId(p.par[0]).alive));if(baby)say(byId(baby.par[0]),(baby.sex==='f'?'She':'He')+' is here. '+(baby.sex==='f'?'Her':'His')+' name is '+baby.name+'.');
  const old=some(p=>p.age>78*365);if(old&&R()<.4)say(old,Math.floor(old.age/365)+' years old, and my grandchildren still beat me at every game.');
  const f=pickOne(S.firms||[]),o=f&&byId(f.owner);if(o&&o.alive&&R()<.4)say(o,Math.round(f.size).toLocaleString('en')+' people work at '+f.name+' now. Thank you, all of you.');
  const T=[[p=>p.mate&&byId(p.mate),p=>byId(p.mate).name+' cooked tonight. I am a lucky '+(p.sex==='f'?'woman':'man')+'.'],[p=>p.job==='teacher',()=>'My class asked me who lived in this valley first. I told them about the two who woke by the lake.'],[p=>p.job==='farmer',()=>'The field was here before the city. It still smells the same after rain.'],[p=>p.job==='fisher',()=>'Up before the sun. The lake does not care what year it is.'],[p=>p.job==='healer',()=>'Everyone I saw today went home again. A good day.'],[p=>p.job==='shopkeeper'&&shopOf(p),p=>shopOf(p).name+' is open. Come and say hello.'],[p=>p.age<25*365,()=>'Walked the old town wall with friends. You can see every light in the city from there.'],[()=>homesWith('sun')>.05,()=>'The roof made more light than we used today.'],[()=>true,()=>['The hills are green again.','The lake was warm enough to swim.','Leaves all over the street this morning.','Snow on the hills. Who is coming up with me?'][seasonOf(S.day)]]];
  for(let i=0;i<20&&posts.length<4;i++){const[ok,text]=pickOne(T),p=some(p=>!done.has(p.id)&&ok(p));if(p&&!posts.some(x=>x.t===text(p)))say(p,text(p))}
  S.feed={d:S.day,posts}}
/* once a month, after the count of homes */
function modern(){if(homesWith('net')>.1)posting();if(!S.arrived&&yearNow()>=THISYEAR){S.arrived=1;great('It is the year '+yearNow()+'. The valley has come all the way to our own time. What happens next has not been written anywhere.')}}

/* what a new invention of this age sets in motion */
function modernAge(k,p){if(k==='moon')note('The whole city stands outside tonight and looks up. '+p.name+' is up there.');if(k==='net')urgent=true}
