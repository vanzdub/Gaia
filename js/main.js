/* Joins everything: camera, big bang, screen controls and the clock. */
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const App={mode:'intro',t:0,halt:false};let ren,move=null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function sizeUp(){const w=innerWidth,h=innerHeight;ren.setSize(w,h);const wide=w>760,open=App.mode!=='intro'&&!document.body.classList.contains('folded'),dx=wide&&open?170:0,dy=!wide&&open?h*.2:0;
  for(const c of[Space.cam,Land.cam]){c.aspect=w/h;c.fov=(c===Space.cam?38:42)*(w<h?(c===Space.cam?1.75:1.25):1);c.setViewOffset(w,h,dx,dy,w,h);c.updateProjectionMatrix()}}
function step(dt){App.t+=dt;const t=App.t;
  if(App.mode==='bang'){App.b+=dt;Space.poseIntro(App.b);const c=CAPS.filter(c=>App.b>c[0]).pop(),i=CAPS.indexOf(c),end=i<CAPS.length-1&&c?CAPS[i+1][0]:INTRO_END;if(c&&$('#cap').textContent!==c[1])$('#cap').textContent=c[1];$('#cap').style.opacity=c&&App.b<end-1?1:0;if(App.b>=INTRO_END)endBang()}
  if(move){move.k=Math.min(1,move.k+dt/move.d);move.f(move.k);if(move.k>=1){const e=move.end;move=null;e&&e()}}
  if(App.mode==='land'){Land.frame(t,Math.min(dt,.1));ren.shadowMap.enabled=true;ren.render(Land.scene,Land.cam)}else{if(App.mode==='space'&&!move&&!App.drag)Space.lon+=dt*.006;Space.frame(t);ren.render(Space.scene,Space.cam)}
  tags();clock()}
function tags(){const T=$('#tags'),L=[],w=innerWidth,h=innerHeight,P=(v,c,n,on)=>{v.project(c);if(v.z<1)L.push([(v.x+1)*w/2,(1-v.y)*h/2,n,on])};
  if(App.mode==='land'&&!move&&Land.dist<70)for(const[id,g]of Land.folk){const p=S.people.find(q=>q.id===id);if(p&&L.length<14&&(g.visible||Land.follow===id)&&(App.alive<=14||rank(p)>=20||Land.follow===id))P(g.position.clone().add(V3(0,1.95*g.scale.x,0)),Land.cam,p.name,Land.follow===id)}
  if(App.mode==='space'&&!move){const v=vdir(S.home.lat,S.home.lon);if(v.dot(Space.cam.position)>1.05)P(v,Space.cam,'◦ They are here',1)}
  while(T.children.length<L.length)T.append(el('span'));[...T.children].forEach((e,i)=>{const d=L[i];e.hidden=!d;if(d){e.style.transform=`translate(${d[0].toFixed(1)}px,${d[1].toFixed(1)}px) translate(${App.mode==='space'?'-5px,-50%':'-50%,-100%'})`;if(e.textContent!==d[2])e.textContent=d[2];e.className=d[3]?'on':''}})}
const ease=k=>k*k*(3-2*k);
function descend(){if(move||App.mode==='land')return;const a={la:Space.lat,lo:Space.lon,al:Space.alt};let lo=S.home.lon;while(lo-a.lo>Math.PI)lo-=6.2832;while(lo-a.lo<-Math.PI)lo+=6.2832;const veil=$('#veil');
  move={k:0,d:calm?.4:3.6,f:k=>{const e=ease(k);Space.lat=lerp(a.la,S.home.lat,ease(Math.min(1,k*1.3)));Space.lon=lerp(a.lo,lo,ease(Math.min(1,k*1.3)));Space.alt=a.al*Math.pow(.05/a.al,e*e);veil.style.opacity=sstep(.72,1,k)},end(){App.mode='land';Land.follow=null;Land.free=null;Land.look.set(0,ground(0,0)+1.15,0);$('#bWhere').innerHTML='<span>See the </span>Earth';
    move={k:0,d:calm?.4:4.6,f:k=>{const e=1-Math.pow(1-k,3);Land.dist=lerp(150,10.5,e);Land.pitch=lerp(1.0,.12,e);Land.yaw=lerp(1.25,.42,e);veil.style.opacity=1-sstep(0,.4,k)}}}}}
function ascend(){if(move||App.mode!=='land')return;const d=Land.dist,p=Land.pitch,veil=$('#veil');move={k:0,d:calm?.3:1.8,f:k=>{Land.dist=lerp(d,190,ease(k));Land.pitch=lerp(p,1.1,ease(k));veil.style.opacity=sstep(.45,1,k)},end(){App.mode='space';Space.lat=S.home.lat;Space.lon=S.home.lon;$('#bWhere').textContent='Find them';
  move={k:0,d:calm?.4:3,f:k=>{Space.alt=.08*Math.pow(2.5/.08,1-Math.pow(1-k,2.5));Space.lat=lerp(S.home.lat,.2,ease(k));veil.style.opacity=1-sstep(0,.45,k)}}}}}
function startBang(){App.mode='bang';App.b=0;$('#ui').hidden=true;$('#skip').hidden=false;$('#intro').classList.add('gone')}
function endBang(){if(App.mode!=='bang')return;Space.poseIntro(INTRO_END);Space.rest();$('#skip').hidden=true;$('#cap').style.opacity=0;arrive()}
function arrive(){App.mode='space';$('#ui').hidden=false;S.begun=1;dirty=true;if(innerWidth<=760)fold(true);sizeUp();render();descend()}
function fold(v){document.body.classList.toggle('folded',v);$('#fold').textContent=v?'Show panel':'Hide panel';$('#fold').setAttribute('aria-expanded',!v);sizeUp()}
function controls(){const v=$('#view'),pts=new Map();let pinch=0,far=0;
  const zoom=f=>{if(move)return;if(App.mode==='land'){if(Land.dist*f>130&&f>1)return ascend();Land.dist=clamp(Land.dist*f,2.6,130)}else if(App.mode==='space'){if(Space.alt*f<.32&&f<1)return descend();Space.alt=clamp(Space.alt*f,.3,6)}};
  v.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);v.setPointerCapture(e.pointerId);far=0;App.drag=true};
  v.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);far+=Math.abs(dx)+Math.abs(dy);if(move)return;
    if(pts.size===1){if(App.mode==='land'){Land.yaw-=dx*.005;Land.pitch=clamp(Land.pitch+dy*.004,.02,1.35)}else if(App.mode==='space'){const k=Math.min(Space.alt,2.5)*.0016;Space.lon-=dx*k;Space.lat=clamp(Space.lat+dy*k,-1.4,1.4)}}
    else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d}};
  v.onpointerup=v.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0;App.drag=pts.size>0;if(far<6&&e.type==='pointerup')pick(e.clientX,e.clientY)};
  v.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0014))},{passive:false})}
function pick(x,y){if(move)return;if(App.mode==='space'){const v=vdir(S.home.lat,S.home.lon),f=v.dot(Space.cam.position)>1;v.project(Space.cam);if(f&&Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)<50)descend();return}
  let b=null,m=45;for(const[id,g]of Land.folk){if(!g.visible)continue;const v=g.position.clone().add(V3(0,1,0)).project(Land.cam),d=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y);if(v.z<1&&d<m){m=d;b=id}}if(b!=null)choose(b)}
function choose(id){Land.follow=Land.follow===id?null:id;if(Land.follow!=null&&Land.dist>9)Land.dist=6.5;if(App.mode==='space')descend();tab('people');render()}
/* ---- panel ---- */
function tab(t){for(const b of document.querySelectorAll('[data-t]')){b.classList.toggle('on',b.dataset.t===t);$('#'+b.dataset.t).hidden=b.dataset.t!==t}}
function clock(){if(!S)return;const m=Math.floor(S.clock%1*1440+1e-6),x=dateText(S.day),y=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+', '+SEASON[seasonOf(S.day)].toLowerCase()+', '+(App.alive===1?'1 person alive':App.alive+' people alive');if($('#when').textContent!==x)$('#when').textContent=x;if($('#how').textContent!==y)$('#how').textContent=y}
function render(){if(!S)return;const live=S.people.filter(p=>p.alive);App.alive=live.length;clock();
  const f=byId(Land.follow),shown=[...new Set([...(f&&f.alive?[f]:[]),...keyPeople(24)])].slice(0,24);
  $('#people').replaceChildren(...shown.map(p=>{const c=el('div','who'+(Land.follow===p.id?' on':''));c.dataset.id=p.id;const h=el('h3',0,p.name);h.append(el('small',0,(p.sex==='f'?'Female':'Male')+', '+Math.floor(p.age/365)));c.append(h);const m=byId(p.mate),what=[p.id===S.leader?'Leader':'',p.job&&adult(p)?JOB[p.job][0].toLowerCase():'',m?'partner of '+m.name:''].filter(Boolean).join(', ');if(what)c.append(el('div',p.id===S.leader?'lead':0,what[0].toUpperCase()+what.slice(1)));if(p.thought){const q=el('q',0,p.thought);c.append(q)}
    c.append(el('div',0,doing(p)+(p.preg?', expecting a baby':'')),el('div',0,p.w.toFixed(1)+' kg, ate '+Math.round(p.eat?p.eat.k:0).toLocaleString()+' kcal today'));const ill=Object.keys(p.cond);if(ill.length)c.append(el('div',0,'Suffering from '+ill.join(', ')));
    const b=el('div','bars');for(const[l,v]of[['Health',p.health],['Water',p.water],['Energy',p.energy],['Vit. C',p.vitc],['Protein',p.pro]]){const s=el('span'),i=el('i'),f=el('b',v<35?'low':'');f.style.width=v+'%';i.append(f);s.append(i,l);b.append(s)}c.append(b);return c}));
  if(live.length>shown.length)$('#people').append(el('p','more','And '+(live.length-shown.length)+' more people, living on ordinary habits. The valley shows the nearest and most important '+Land.folk.size+'.'));
  if(!live.length)$('#people').append(el('p',0,'No one is left. The Earth is quiet again. You can start a new world from the World tab.'));
  $('#journal').replaceChildren(...S.log.slice(0,40).map(l=>{const e=el('div','entry'+(l.ai?' ai':''));e.append(el('small',0,dateText(l.d)+(l.h==null?'':', '+String(l.h).padStart(2,'0')+':00')),l.t);return e}));
  const list=(id,a,none)=>$(id).replaceChildren(...(a.length?a.map(([x,y])=>{const r=el('div','item');r.append(el('span',0,x),el('span',0,y));return r}):[el('p',0,none)]));
  const b=S.built,l=byId(S.leader),kids=live.filter(p=>!adult(p)).length;$('#place').textContent=S.town?'The town':has('village')?'The village':'The camp';
  list('#town',[['People',live.length+(kids?' ('+kids+' children)':'')],...(l?[['Leader',l.name],['Trust in the leader',S.trust>75?'Strong':S.trust>45?'Steady':S.trust>20?'Shaky':'Nearly gone']]:[]),...(S.rule?[['What matters most',RULE[S.rule]]]:[]),...(b.home?[['Beds',beds()+' for '+live.length]]:[]),...Object.keys(BUILD).filter(k=>b[k]).map(k=>k==='home'?['Huts',String(b.home-b.brick)]:k==='brick'?['Brick houses',String(b.brick)]:k==='field'?['Fields',String(b.field)]:[BUILD[k][0],'Built']).filter(r=>r[1]!=='0')],'');
  const s=S.site;$('#site').hidden=!s;if(s){const k=Math.min(99,Math.floor(s.done/s.need*100));$('#site p').textContent='Being built: '+BUILD[s.k][0].toLowerCase()+', '+k+'% done';$('#site b').style.width=k+'%'}
  const J=tally().jobs,jobs=Object.keys(JOB).filter(k=>J[k]).map(k=>[JOB[k][0]+(J[k]>1?'s':''),String(J[k])]);$('#jobsH').hidden=$('#jobs').hidden=!jobs.length;list('#jobs',jobs,'');
  const goods=Object.keys(GOODS).filter(k=>S.goods[k]>=1).map(k=>[GOODS[k],String(Math.floor(S.goods[k]))]);$('#goodsH').hidden=$('#goods').hidden=!goods.length;list('#goods',goods,'');
  list('#food',Object.entries(S.store).map(([n,v])=>[n,(v.g/1000).toFixed(1)+' kg']),'Nothing yet.');list('#know',KNOW.filter(k=>has(k[0])).map(k=>[k[1],'']),'Nothing yet. They have to find everything out.');
  $('#aiStat').textContent=!ask?'Claude is not available in this view, so they live on instinct.':aiMsg||(useAI?calls+' thoughts this visit. They think at most once every 45 seconds, using your Claude plan.':'Living on instinct. This uses none of your plan.');$('#bAI').textContent=useAI?'Turn minds off':'Turn minds on';$('#saveStat').textContent=saveMsg;Land.sync()}
function setSpeed(v){speed=v;dirty=true;let fast='';document.querySelectorAll('[data-s]').forEach(b=>{const on=+b.dataset.s===v;b.classList.toggle('on',on);if(on&&v>1)fast=b.dataset.n});$('#bFast').classList.toggle('on',!!fast);$('#bFast').textContent=fast||'Fast forward'}
function wire(){document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{setSpeed(+b.dataset.s);menu('');think()});document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>tab(b.dataset.t));
  $('#people').addEventListener('pointerdown',e=>{const c=e.target.closest('.who');if(c)App.press=[+c.dataset.id,e.clientY]});$('#people').addEventListener('pointerup',e=>{if(App.press&&Math.abs(App.press[1]-e.clientY)<8)choose(App.press[0]);App.press=null});
  $('#fold').onclick=()=>fold(!document.body.classList.contains('folded'));$('#bWhere').onclick=()=>App.mode==='land'?ascend():descend();$('#skip').onclick=endBang;$('#bAI').onclick=()=>{useAI=!useAI;aiMsg='';render()};
  menu=n=>{for(const[b,m]of[['#bPow','powers'],['#bFast','fast']]){$('#'+m).hidden=m!==n;$(b).setAttribute('aria-expanded',m===n)}};$('#bPow').onclick=()=>menu($('#powers').hidden?'powers':'');$('#bFast').onclick=()=>menu($('#fast').hidden?'fast':'');
  for(const[label,fn]of[['Rain',()=>{S.fx={rain:30};return'Long, soft rain begins to fall.'}],['Drought',()=>{S.fx={drought:25};return'The sky turns hard and the streams shrink.'}],['Storm',()=>{S.fx={storm:6};return'A violent storm tears across the land.'}],['Gift of food',()=>{(S.store.Venison||(S.store.Venison={g:0})).g+=15000;return'A fallen deer is found beside the camp.'}],['Sickness',()=>{S.people.filter(p=>p.alive&&R()<.7).forEach(p=>ill(p,'a fever',9));return'A sickness spreads through the camp.'}],['Sign in the sky',()=>{S.fx.sign=30;return'A great light hangs in the sky.'}]]){const b=el('button',0,label);b.onclick=()=>{const t=fn();S.sign=t;note(t);urgent=true;menu('');render();writeWorld()};$('#powers').append(b)}
  $('#bCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));$('#bCopy').textContent='Copied'}catch(e){$('#bCopy').textContent='Copying was blocked'}setTimeout(()=>$('#bCopy').textContent='Copy world save',2500)};
  let armed=0;const nw=$('#bNew');nw.onclick=()=>{if(Date.now()-armed>4000){armed=Date.now();nw.textContent='Press again to erase this world';setTimeout(()=>nw.textContent='Start a new world',4000);return}armed=0;nw.textContent='Start a new world';setSpeed(0);move=null;$('#veil').style.opacity=0;newWorld();prepare();render();writeWorld(true);App.mode='intro';Space.poseIntro(0);startBang()};
  addEventListener('resize',sizeUp)}
function prepare(){Space.bake(ren,App.bake||(innerWidth<760?2048:4096));Land.build();Land.sync();Land.tod=.055}
async function boot(){try{ren=new THREE.WebGLRenderer({antialias:true})}catch(e){$('#line').textContent='This world needs WebGL, which this browser has turned off.';return}
  ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;$('#view').append(ren.domElement);
  Space.init();Land.init();Space.starU.uPx.value=Space.bangU.uPx.value=ren.getPixelRatio();wire();controls();sizeUp();
  const s=await readWorld();if(s){S=repair(s);seed=S.seed;home=S.home}else newWorld();
  await new Promise(r=>setTimeout(r,30));prepare();const old=S.day>0||S.log.length>1||!!S.begun,b=$('#begin');
  if(old){Space.rest();$('#line').textContent='Your world is waiting, on '+dateText(S.day)+'.';Space.frame(0)}else Space.poseIntro(0);
  b.disabled=false;b.textContent=old?'Return':'Begin';b.onclick=()=>{b.disabled=true;if(old){$('#intro').classList.add('gone');arrive();if(S.live&&S.last){const d=(Date.now()-S.last)/864e5;if(d>0&&advance(d)>0)note('While you were away, '+(d<1?Math.max(1,Math.round(d*24))+' hours':(Math.round(d*10)/10)+' days')+' went by.');setSpeed(1);render();think()}}else startBang()};
  connectMinds().then(render).catch(()=>{});let last=performance.now();(function loop(n){requestAnimationFrame(loop);if(App.halt)return;const dt=Math.min((n-last)/1000,.1);last=n;if(!document.hidden)step(Math.max(dt,0))})(last);
  let was=Date.now(),wrote=was;setInterval(()=>{const now=Date.now(),gap=(now-was)/1000;was=now;if(!speed||App.halt||App.mode==='bang'||App.mode==='intro')return;
    /* fast forward only while watched; a hidden or sleeping page keeps real time */
    const n=advance(gap*(document.hidden||gap>5?1:speed)/86400);if(n)render();if(n&&(urgent||S.hr-(S.think??-99)>=3))think();
    if(now-wrote>60000){wrote=now;dirty=true}},200);setInterval(()=>writeWorld(),6000);document.addEventListener('visibilitychange',()=>{dirty=true;writeWorld()});App.ready=true}
let home=null,menu;boot();
