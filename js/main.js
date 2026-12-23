/* Joins everything: camera, big bang, screen controls and the clock. */
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const App={mode:'intro',t:0,halt:false};let ren,move=null,glide=null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function sizeUp(){const w=innerWidth,h=innerHeight;ren.setSize(w,h);const wide=w>760,open=App.mode!=='intro'&&!Birth.on&&!document.body.classList.contains('folded'),dx=wide&&open?170:0,dy=!wide&&open?h*.2:0;
  for(const c of[Space.cam,Land.cam]){c.aspect=w/h;c.fov=(c===Space.cam?38:42)*(w<h?(c===Space.cam?1.75:1.25):1);c.setViewOffset(w,h,dx,dy,w,h);c.updateProjectionMatrix()}}
function step(dt){App.t+=dt;const t=App.t;
  if(App.mode==='bang'){App.b+=dt;Space.poseIntro(App.b);const c=CAPS.filter(c=>App.b>c[0]).pop(),i=CAPS.indexOf(c),end=i<CAPS.length-1&&c?CAPS[i+1][0]:INTRO_END;if(c&&$('#cap').textContent!==c[1])$('#cap').textContent=c[1];$('#cap').style.opacity=c&&App.b<end-1?1:0;if(App.b>=INTRO_END)endBang()}
  if(move){move.k=Math.min(1,move.k+dt/move.d);move.f(move.k);if(move.k>=1){const e=move.end;move=null;e&&e()}}
  if(glide){if(move)glide=null;else{const g=glide;g.k=Math.min(1,g.k+dt/.42);zoomTo(g.from*Math.pow(g.to/g.from,1-Math.pow(1-g.k,3)),g);if(g.k>=1)glide=null}}
  if(App.mode==='land'){Land.frame(t,Math.min(dt,.1));Birth.frame(t,Math.min(dt,.1));ren.shadowMap.enabled=true;ren.render(Land.scene,Land.cam)}else{if(App.mode==='space'&&!move&&!App.drag&&!glide&&Space.alt>1.1&&performance.now()-(App.touched||-1e9)>15000)Space.lon+=dt*.006;Space.roads();Space.frame(t);ren.render(Space.scene,Space.cam)}
  if(!Birth.on)tags();clock()}
function tags(){const T=$('#tags'),L=[],w=innerWidth,h=innerHeight,P=(v,c,n,on)=>{v.project(c);if(v.z<1)L.push([(v.x+1)*w/2,(1-v.y)*h/2,n,on])};
  if(App.mode==='land'&&!move&&Land.dist<70)for(const[id,g]of Land.folk){const p=S.people.find(q=>q.id===id);if(p&&L.length<14&&(g.visible||Land.follow===id)&&(App.alive<=14||rank(p)>=20||Land.follow===id))P(g.position.clone().add(V3(0,1.95*g.scale.x,0)),Land.cam,p.name,Land.follow===id)}
  if(App.mode==='space'&&!move){const v=vdir(S.home.lat,S.home.lon);if(v.dot(Space.cam.position)>1.05)P(v,Space.cam,'◦ '+(S.place||'They are here'),1);
    /* the other towns show once you are close enough to tell them apart */
    if(Space.alt<1.1)for(const t of S.towns){const q=vdir(t.lat,t.lon);if(q.dot(Space.cam.position)<=1.05)continue;q.project(Space.cam);const x=(q.x+1)*w/2,y=(1-q.y)*h/2;if(!L.some(l=>Math.abs(l[1]-y)<17&&Math.abs(l[0]-x)<100))L.push([x,y,'◦ '+t.name,0])}}
  while(T.children.length<L.length)T.append(el('span'));[...T.children].forEach((e,i)=>{const d=L[i];e.hidden=!d;if(d){e.style.transform=`translate(${d[0].toFixed(1)}px,${d[1].toFixed(1)}px) translate(${App.mode==='space'?'-5px,-50%':'-50%,-100%'})`;if(e.textContent!==d[2])e.textContent=d[2];e.className=d[3]?'on':''}})}
const ease=k=>k*k*(3-2*k);
function descend(){if(move||App.mode==='land')return;const a={la:Space.lat,lo:Space.lon,al:Space.alt};let lo=S.home.lon;while(lo-a.lo>Math.PI)lo-=6.2832;while(lo-a.lo<-Math.PI)lo+=6.2832;const hop=Math.max(0,Math.min(1.5,vdir(a.la,a.lo).angleTo(vdir(S.home.lat,lo))*.7)-a.al*.6),veil=$('#veil');
  move={k:0,d:calm?.4:3.6,f:k=>{const e=ease(k);Space.lat=lerp(a.la,S.home.lat,ease(Math.min(1,k*1.3)));Space.lon=lerp(a.lo,lo,ease(Math.min(1,k*1.3)));Space.alt=a.al*Math.pow(.05/a.al,e*e)+hop*Math.sin(Math.PI*Math.min(1,k*1.3));veil.style.opacity=sstep(.72,1,k)},end(){App.mode='land';Land.follow=null;Land.free=null;Land.look.set(0,ground(0,0)+1.15,0);$('#bWhere').innerHTML='<span>See the </span>Earth';
    move={k:0,d:calm?.4:4.6,f:k=>{const e=1-Math.pow(1-k,3);Land.dist=lerp(150,10.5,e);Land.pitch=lerp(1.0,.12,e);Land.yaw=lerp(1.25,.42,e);veil.style.opacity=1-sstep(0,.4,k)}}}}}
function ascend(){if(move||App.mode!=='land')return;const d=Land.dist,p=Land.pitch,veil=$('#veil');move={k:0,d:calm?.3:1.8,f:k=>{Land.dist=lerp(d,190,ease(k));Land.pitch=lerp(p,1.1,ease(k));veil.style.opacity=sstep(.45,1,k)},end(){App.mode='space';Space.lat=S.home.lat;Space.lon=S.home.lon;$('#bWhere').textContent='Find them';
  move={k:0,d:calm?.4:3,f:k=>{Space.alt=.08*Math.pow(2.5/.08,1-Math.pow(1-k,2.5));Space.lat=lerp(S.home.lat,.2,ease(k));veil.style.opacity=1-sstep(0,.45,k)}}}}}
/* the begin screen: shown when the page opens, and again after the world is erased */
function opening(){App.mode='intro';$('#ui').hidden=true;$('#skip').hidden=true;$('#cap').style.opacity=0;$('#line').textContent='Before anything, there was nothing.';const b=$('#begin');b.disabled=true;b.textContent='Preparing the world';$('#intro').classList.remove('gone');sizeUp();Space.poseIntro(0)}
function beginButton(label,fn){const b=$('#begin');b.textContent=label;b.onclick=()=>{b.disabled=true;fn()};b.disabled=false}
function restart(){setSpeed(0);menu('');move=null;$('#veil').style.opacity=0;Birth.stop();newWorld();opening();setTimeout(()=>{prepare();render();writeWorld(true);Space.poseIntro(0);beginButton('Begin',startBang)},60)}
function startBang(){App.mode='bang';App.b=0;$('#ui').hidden=true;$('#skip').hidden=false;$('#intro').classList.add('gone')}
function endBang(){if(App.mode!=='bang')return;Space.poseIntro(INTRO_END);Space.rest();$('#skip').hidden=true;$('#cap').style.opacity=0;arrive()}
function arrive(){App.mode='space';$('#ui').hidden=false;S.begun=1;dirty=true;if(innerWidth<=760)fold(true);sizeUp();render();descend()}
function fold(v){document.body.classList.toggle('folded',v);$('#fold').textContent=v?'Show panel':'Hide panel';$('#fold').setAttribute('aria-expanded',!v);sizeUp()}
/* Zoom works as in Meridian: one notch of the wheel is always 1.6 times nearer or farther, and the camera glides there in 0.42 seconds.
   Over the globe it goes toward the pointer. Past the last step in space it flies down to the people, and past the last step in the valley it rises to space. */
const NOTCH=1.6,NEAR=.15;
function zoomTo(v,g){if(App.mode==='land')Land.dist=v;else{Space.alt=v;if(g.at)Space.hold(g.at,g.x,g.y)}}
function zoom(f,x,y,soft){if(move||Birth.on||App.mode!=='land'&&App.mode!=='space')return;const land=App.mode==='land',cur=land?Land.dist:Space.alt;let to=(soft&&glide?glide.to:cur)*f;
  if(land?to>130&&f>1:to<NEAR&&f<1){glide=null;return land?ascend():descend()}
  to=land?clamp(to,2.6,130):clamp(to,NEAR,6);const same=glide&&glide.x===x&&glide.y===y,g={from:cur,to,k:0,x,y,at:land?null:same?glide.at:Space.under(x,y)};if(soft&&!calm)glide=g;else{glide=null;zoomTo(to,g)}}
/* how far one turn of the wheel zooms: mice, trackpads and pinching on a trackpad all report it differently */
const wheelZoom=e=>Math.pow(NOTCH,clamp(e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?600:1)*(e.ctrlKey?2.2:1)/100,-1,1));
function controls(){const v=$('#view'),pts=new Map();let pinch=0,far=0;
  v.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);v.setPointerCapture(e.pointerId);far=0;App.drag=true;glide=null;App.touched=performance.now()};
  v.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);far+=Math.abs(dx)+Math.abs(dy);if(move)return;
    if(pts.size===1){if(App.mode==='land'){Land.yaw-=dx*.005;Land.pitch=clamp(Land.pitch+dy*.004,.02,1.35)}else if(App.mode==='space'){const k=Math.min(Space.alt,2.5)*.0016;Space.lon-=dx*k;Space.lat=clamp(Space.lat+dy*k,-1.4,1.4)}}
    else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}};
  v.onpointerup=v.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0;App.drag=pts.size>0;App.touched=performance.now();if(far<6&&e.type==='pointerup')pick(e.clientX,e.clientY)};
  v.addEventListener('wheel',e=>{e.preventDefault();App.touched=performance.now();zoom(wheelZoom(e),e.clientX,e.clientY,true)},{passive:false})}
function pick(x,y){if(move)return;if(App.mode==='space'){const v=vdir(S.home.lat,S.home.lon),f=v.dot(Space.cam.position)>1;v.project(Space.cam);if(f&&Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)<50)descend();return}
  let b=null,m=45;for(const[id,g]of Land.folk){if(!g.visible)continue;const v=g.position.clone().add(V3(0,1,0)).project(Land.cam),d=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y);if(v.z<1&&d<m){m=d;b=id}}if(b!=null)choose(b)}
function choose(id){glide=null;Land.follow=Land.follow===id?null:id;if(Land.follow!=null&&Land.dist>9)Land.dist=6.5;if(App.mode==='space')descend();tab('people');render()}
/* ---- panel ---- */
function tab(t){for(const b of document.querySelectorAll('[data-t]')){b.classList.toggle('on',b.dataset.t===t);$('#'+b.dataset.t).hidden=b.dataset.t!==t}}
function clock(){if(!S)return;const m=Math.floor(S.clock%1*1440+1e-6),x=dateText(S.day),y=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+', '+SEASON[seasonOf(S.day)].toLowerCase()+', '+(App.alive===1?'1 person alive':App.alive+' people alive');if($('#when').textContent!==x)$('#when').textContent=x;if($('#how').textContent!==y)$('#how').textContent=y}
/* how close the world is to the birth, and afterwards who has heard of it */
function starPanel(){const s=S.star,rows=(id,a)=>$(id).replaceChildren(...a.map(([x,y,ok])=>{const r=el('div','item'+(ok?' yes':''));r.append(el('span',0,x),el('span',0,y));return r}));
  $('#starH').textContent=s.born?'The birth of Christ':'Is the world ready?';$('#pick').hidden=!!s.born||!!s.on;
  if(s.born){const n=[0,0,0];for(const p of[...S.people.filter(p=>p.alive),...S.towns.flatMap(t=>t.folk)])n[p.word>0?0:p.word<0?1:2]++;rows('#signs',[['Believe the news',String(n[0])],['Doubt it',String(n[1])],['Have not heard',String(n[2])]]);$('#pickNote').textContent='Jesus was born on '+dateText(s.born)+'. The news travels by road.';return}
  const ok=ready();rows('#signs',signs().map(([k,y,t])=>[k,y?'Ready':t,y]));for(const b of document.querySelectorAll('[data-p]')){const on=b.dataset.p===s.pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}$('#bCall').disabled=!ok;
  $('#pickNote').textContent=s.on?'The night has come. The world waits for you.':s.pick==='hold'?'You are holding the birth back. The people go on waiting.':ok?'The birth will come on the night before 7 January.':'When all five are ready, the birth comes on the night before the next 7 January.'}
function render(){if(!S)return;starPanel();$('#wait').hidden=!S.star.on||Birth.on;$('#wait p').textContent=S.star.on===2?'The star has returned. The world is waiting for you.':'A new star has risen. The world is waiting for you.';const live=S.people.filter(p=>p.alive);App.alive=live.length;clock();$('#over').hidden=!!live.length;$('#over p').textContent='No one is left'+(S.towns.length?' in the valley':'')+'. This world ended on '+dateText(S.day)+'.';
  const f=byId(Land.follow),shown=[...new Set([...(f&&f.alive?[f]:[]),...keyPeople(24)])].slice(0,24);
  $('#people').replaceChildren(...shown.map(p=>{const c=el('div','who'+(Land.follow===p.id?' on':''));c.dataset.id=p.id;const h=el('h3',0,p.name);h.append(el('small',0,(p.sex==='f'?'Female':'Male')+', '+Math.floor(p.age/365)));c.append(h);const m=byId(p.mate),what=[p.id===S.leader?'Leader':'',p.job&&adult(p)?JOB[p.job][0].toLowerCase():'',m?'partner of '+m.name:''].filter(Boolean).join(', ');if(what)c.append(el('div',p.id===S.leader?'lead':0,what[0].toUpperCase()+what.slice(1)));if(p.thought){const q=el('q',0,p.thought);c.append(q)}
    c.append(el('div',0,doing(p)+(p.preg?', expecting a baby':'')),el('div',0,p.w.toFixed(1)+' kg, ate '+Math.round(p.eat?p.eat.k:0).toLocaleString()+' kcal today'));const b0=belief(p);if(b0)c.append(el('div',0,b0+(b0==='Believes'?' in ':b0==='Doubts'?' ':'')+(b0==='Does not care'?' for prayer':CREED[S.creed][0].toLowerCase())));if(p.word)c.append(el('div',0,(p.word>0?'Believes the news: “':'Doubts the news: “')+saidOf(p)+'”'));const ill=Object.keys(p.cond);if(ill.length)c.append(el('div',0,'Suffering from '+ill.join(', ')));
    const b=el('div','bars');for(const[l,v]of[['Health',p.health],['Water',p.water],['Energy',p.energy],['Vit. C',p.vitc],['Protein',p.pro]]){const s=el('span'),i=el('i'),f=el('b',v<35?'low':'');f.style.width=v+'%';i.append(f);s.append(i,l);b.append(s)}c.append(b);return c}));
  if(live.length>shown.length)$('#people').append(el('p','more','And '+(live.length-shown.length)+' more people, living on ordinary habits. The valley shows the nearest and most important '+Land.folk.size+'.'));
  if(!live.length)$('#people').append(el('p',0,'No one is left. The Earth is quiet again. The journal tells how it happened.'));
  $('#journal').replaceChildren(...S.log.slice(0,40).map(l=>{const e=el('div','entry'+(l.ai?' ai':''));e.append(el('small',0,dateText(l.d)+(l.h==null?'':', '+String(l.h).padStart(2,'0')+':00')),l.t);return e}));
  const list=(id,a,none)=>$(id).replaceChildren(...(a.length?a.map(([x,y])=>{const r=el('div','item');r.append(el('span',0,x),el('span',0,y));return r}):[el('p',0,none)]));
  const b=S.built,l=byId(S.leader),kids=live.filter(p=>!adult(p)).length;$('#place').textContent=S.place||(S.town?'The town':has('village')?'The village':'The camp');
  list('#town',[['People',live.length+(kids?' ('+kids+' children)':'')],...(l?[['Leader',l.name],['Trust in the leader',S.trust>75?'Strong':S.trust>45?'Steady':S.trust>20?'Shaky':'Nearly gone']]:[]),...(S.rule?[['What matters most',RULE[S.rule]]]:[]),...(b.home?[['Beds',beds()+' for '+live.length]]:[]),...Object.keys(BUILD).filter(k=>b[k]).map(k=>k==='home'?['Huts',String(b.home-b.brick)]:k==='brick'?['Brick houses',String(b.brick)]:k==='field'?['Fields',String(b.field)]:k==='road'?['Roads',String(b.road)]:[BUILD[k][0],'Built']).filter(r=>r[1]!=='0')],'');
  const s=S.site;$('#site').hidden=!s;if(s){const k=Math.min(99,Math.floor(s.done/s.need*100));$('#site p').textContent='Being built: '+BUILD[s.k][0].toLowerCase()+', '+k+'% done';$('#site b').style.width=k+'%'}
  const J=tally().jobs,jobs=Object.keys(JOB).filter(k=>J[k]).map(k=>[JOB[k][0]+(J[k]>1?'s':''),String(J[k])]);$('#jobsH').hidden=$('#jobs').hidden=!jobs.length;list('#jobs',jobs,'');
  const goods=Object.keys(GOODS).filter(k=>S.goods[k]>=1).map(k=>[GOODS[k],String(Math.floor(S.goods[k]))]);$('#goodsH').hidden=$('#goods').hidden=!goods.length;list('#goods',goods,'');
  list('#food',Object.entries(S.store).map(([n,v])=>[n,(v.g/1000).toFixed(1)+' kg']),'Nothing yet.');list('#know',KNOW.filter(k=>has(k[0])).map(k=>[k[1],'']),'Nothing yet. They have to find everything out.');
  /* other towns, belief, stories and the chronicle */
  const part=(h,id,show)=>{$(h).hidden=$(id).hidden=!show;return show};
  if(part('#townsH','#towns',S.towns.length))list('#towns',[['Everyone, in all towns',worldPop().toLocaleString()],...S.towns.map(t=>{const l=t.folk.find(p=>p.id===t.lead);return[t.name+', '+walk(t)+' days’ walk '+heading(t)+(t.road?' by road':', no road yet')+(l?'. Led by '+l.name:'')+(t.creed&&t.creed!==S.creed?'. They pray to '+CREED[t.creed][0].toLowerCase():''),String(t.folk.length)]})],'');
  if(part('#creedH','#creed',!!S.creed)){const n={};for(const p of live){const k=belief(p);if(k)n[k]=(n[k]||0)+1}list('#creed',['Believes','Doubts','Does not care'].filter(k=>n[k]).map(k=>[k,String(n[k])]),'');$('#creed').prepend(el('p',0,CREED[S.creed][1]));
    if(S.promise)$('#creed').append(el('q','promise',PROMISE),el('p',0,'Spoken by '+S.promise.who+' on '+dateText(S.promise.d)+'. '+(S.promise.gen?S.promise.gen+(S.promise.gen===1?' generation has':' generations have')+' waited.':'The people have begun to wait.')))}
  if(part('#talesH','#tales',S.tales.some(x=>x.k!=='promise')))$('#tales').replaceChildren(...S.tales.filter(x=>x.k!=='promise').slice().reverse().map(x=>{const e=el('div','entry');e.append(el('small',0,has('writing')?'Written down':(k=>k>live.length*.5?'Most people know it':k>3?'Some people know it':'Almost forgotten')(live.filter(p=>p.tales.includes(x.id)).length)),x.t);return e}));
  if(part('#chronH','#chron',S.chron.length))$('#chron').replaceChildren(...S.chron.slice(-60).reverse().map(c=>{const e=el('div','entry');e.append(el('small',0,dateText(c.d)),c.t);return e}));
  $('#aiStat').textContent=!ask?'Claude is not available in this view, so they live on instinct.':aiMsg||(useAI?calls+' thoughts this visit. They think at most once every 45 seconds, using your Claude plan.':'Living on instinct. This uses none of your plan.');$('#bAI').textContent=useAI?'Turn minds off':'Turn minds on';$('#saveStat').textContent=saveMsg;Land.sync()}
function setSpeed(v){if(S&&S.star.on&&v>1)v=1;if(S&&over())v=0;speed=v;dirty=true;let fast='';document.querySelectorAll('[data-s]').forEach(b=>{const on=+b.dataset.s===v;b.classList.toggle('on',on);if(on&&v>1)fast=b.dataset.n});$('#bFast').classList.toggle('on',!!fast);$('#bFast').textContent=fast||'Fast forward'}
function wire(){document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{setSpeed(+b.dataset.s);menu('');think()});document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tab(b.dataset.t));
  $('#people').addEventListener('pointerdown',e=>{const c=e.target.closest('.who');if(c)App.press=[+c.dataset.id,e.clientY]});$('#people').addEventListener('pointerup',e=>{if(App.press&&Math.abs(App.press[1]-e.clientY)<8)choose(App.press[0]);App.press=null});
  $('#fold').onclick=()=>fold(!document.body.classList.contains('folded'));$('#bWhere').onclick=()=>App.mode==='land'?ascend():descend();$('#skip').onclick=endBang;$('#bAI').onclick=()=>{useAI=!useAI;aiMsg='';render()};
  menu=n=>{for(const[b,m]of[['#bPow','powers'],['#bFast','fast']]){$('#'+m).hidden=m!==n;$(b).setAttribute('aria-expanded',m===n)}};$('#bPow').onclick=()=>menu($('#powers').hidden?'powers':'');$('#bFast').onclick=()=>menu($('#fast').hidden?'fast':'');
  for(const[label,fn]of[['Rain',()=>{S.fx={rain:30};return'Long, soft rain begins to fall.'}],['Drought',()=>{S.fx={drought:25};return'The sky turns hard and the streams shrink.'}],['Storm',()=>{S.fx={storm:6};return'A violent storm tears across the land.'}],['Gift of food',()=>{(S.store.Venison||(S.store.Venison={g:0})).g+=15000;return'A fallen deer is found beside the camp.'}],['Sickness',()=>{S.people.filter(p=>p.alive&&R()<.7).forEach(p=>ill(p,'a fever',9));return'A sickness spreads through the camp.'}],['Sign in the sky',()=>{S.fx.sign=30;return'A great light hangs in the sky.'}]]){const b=el('button',0,label);b.onclick=()=>{const t=fn();S.sign=t;note(t);tale({Rain:'rain',Drought:'drought',Storm:'storm','Gift of food':'gift',Sickness:'sickness','Sign in the sky':'sign'}[label]);urgent=true;menu('');render();writeWorld()};$('#powers').append(b)}
  $('#bCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));$('#bCopy').textContent='Copied'}catch(e){$('#bCopy').textContent='Copying was blocked'}setTimeout(()=>$('#bCopy').textContent='Copy world save',2500)};
  document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{S.star.pick=b.dataset.p;dirty=true;render()});
  $('#bCall').onclick=()=>{$('#bCall').textContent='The year goes by…';$('#bCall').disabled=true;setTimeout(()=>{callBirth();$('#bCall').textContent='Call it now';render();writeWorld()},50)};
  $('#bWatch').onclick=()=>Birth.watch();$('#bNext').onclick=()=>Birth.next();
  let armed=0;const nw=$('#bNew');nw.onclick=()=>{if(Date.now()-armed>4000){armed=Date.now();nw.textContent='Press again to erase this world';setTimeout(()=>nw.textContent='Start a new world',4000);return}armed=0;nw.textContent='Start a new world';restart()};
  $('#bOver').onclick=restart;$('#bWhy').onclick=()=>{tab('journal');fold(false)};
  addEventListener('resize',sizeUp)}
function prepare(){Space.bake(ren,App.bake||(innerWidth<760?2048:4096));Land.build();Land.sync();Land.tod=.055}
async function boot(){try{ren=new THREE.WebGLRenderer({antialias:true})}catch(e){$('#line').textContent='This world needs WebGL, which this browser has turned off.';return}
  ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;$('#view').append(ren.domElement);
  Space.init();Land.init();Space.starU.uPx.value=Space.bangU.uPx.value=ren.getPixelRatio();wire();controls();sizeUp();
  const s=await readWorld();if(s){S=repair(s);seed=S.seed;home=S.home}else newWorld();
  try{await Space.load()}catch(e){$('#line').textContent=e.message+'. Please open the page again.';return}
  await new Promise(r=>setTimeout(r,30));prepare();const old=S.day>0||S.log.length>1||!!S.begun;
  if(old){Space.rest();$('#line').textContent='Your world is waiting, on '+dateText(S.day)+'.';Space.frame(0)}else Space.poseIntro(0);
  beginButton(old?'Return':'Begin',()=>{if(old){$('#intro').classList.add('gone');arrive();if(S.live&&S.last){let d=(Date.now()-S.last)/864e5;const from=S.clock,gone=d>0?advance(d):0;d=S.clock-from;if(gone>0)note('While you were away, '+(d<1?Math.max(1,Math.round(d*24))+' hours':(Math.round(d*10)/10)+' days')+' went by.');setSpeed(1);render();think()}}else startBang()});
  connectMinds().then(render).catch(()=>{});let last=performance.now();(function loop(n){requestAnimationFrame(loop);if(App.halt)return;const dt=Math.min((n-last)/1000,.1);last=n;if(!document.hidden)step(Math.max(dt,0))})(last);
  let was=Date.now(),wrote=was;setInterval(()=>{const now=Date.now(),gap=(now-was)/1000;was=now;if(!speed||App.halt||App.mode==='bang'||App.mode==='intro')return;
    /* fast forward only while watched; a hidden or sleeping page keeps real time */
    const n=advance(gap*(document.hidden||gap>5?1:speed)/86400);if(n&&over()){setSpeed(0);writeWorld(true)}if(n)render();if(n&&(urgent||S.hr-(S.think??-99)>=3))think();
    if(now-wrote>60000){wrote=now;dirty=true}},200);setInterval(()=>writeWorld(),6000);document.addEventListener('visibilitychange',()=>{dirty=true;writeWorld()});App.ready=true}
let home=null,menu;boot();
