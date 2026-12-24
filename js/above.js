/* What the owner sees and presses for the things in js/will.js: the gentle powers under "Step in", a dream for one person, how the towns feel on the globe, and the what-ifs. */

/* ---- the gentle powers ---- */
let aim=0; /* the town they go to: 0 is the first one */
function powersPanel(){const t=aim?townById(aim):null;if(aim&&!t)aim=0;const at=t?t.name:S.place||'the valley',b=beliefIn(t),box=$('#powers'),head=el('div','full'),row=el('div','grid'),hard=el('div','grid');
  head.append(el('strong',0,'Step in'),el('p',0,b<0?'Nobody in '+at+' prays yet, so help is free.':'Belief in '+at+' is '+Math.round(b)+' of 100. Help costs some of it: when it comes easily, people pray less for a while.'));
  if(S.towns.length){const l=el('label',0,'Where '),s=el('select');for(const x of[null,...S.towns]){const o=el('option',0,x?x.name:S.place||'The valley');o.value=x?x.id:0;s.append(o)}s.value=t?t.id:0;s.onchange=()=>{aim=+s.value;powersPanel();$('#powers select').focus()};l.append(s);head.append(l)}
  const one=(k,gentle)=>{const[name,,,what]=POWER[k],no=cannot(k,t),c=priceOf(k,t),e=pressed('',()=>{if(!usePower(k,t?t.id:0))return powersPanel();menu('');render();writeWorld()});e.append(el('b',0,name));if(gentle){e.append(el('small',0,no||what),el('em',0,c?'Costs '+c+' belief':'Free'))}e.disabled=!!no;return e};
  row.append(...GENTLE.filter(k=>!t||POWER[k][2]).map(k=>one(k,1)));box.replaceChildren(head,row);
  if(!t){hard.append(...['drought','storm','sick','sign','quarrel','unrest'].map(k=>one(k)));box.append(el('small','full','Free'),hard)}else{hard.append(one('unrest'));box.append(el('small','full','Free'),hard)}
  App.powKey=powKey()}
/* it is drawn again only when something in it has changed, so that nothing moves under the finger */
const powKey=()=>{const t=aim?townById(aim):null;return[aim,!!t,Math.round(beliefIn(t)),S.towns.length,S.star.on,...Object.keys(POWER).map(k=>cannot(k,t))].join('|')};
function powersNow(){if($('#powers').hidden||document.activeElement&&document.activeElement.tagName==='SELECT')return;if(App.powKey!==powKey())powersPanel()}

/* ---- a dream for one person ---- */
function openDream(id){const p=byId(id),no=noDream(p);if(!p)return;const box=el('div','people');if(!no)for(const k of dreamsFor(p)){const e=pressed('',()=>{Sheet.close();if(sendDream(id,k)){render();writeWorld()}});e.append(el('strong',0,DREAM[k][0]),el('small','long','A dream of '+DREAM[k][3]));box.append(e)}
  const past=S.will.dreams.filter(e=>e.id===id&&e.yes!=null).pop();
  Sheet.open('A dream for '+p.name,no?'':'You choose the dream. What '+p.name+' does with it is up to them.',[...(no?[el('p',0,no)]:[el('p',0,listenWord(p)+(p.bel<0?'':' '+(belief(p)==='Believes'?'They pray often.':belief(p)==='Doubts'?'They pray now and then.':'They hardly ever pray.'))+' Within the hour they wake and decide.'),box]),...(past?[el('p','under','Last time: '+DREAM[past.k][0].toLowerCase()+'. '+(past.yes?'They followed it.':'They let it go.'))]:[])])}

/* ---- how the towns feel, seen from above ---- */
const Mood={on:true,key:'',list:[],when:0};
/* worked out at most twice a second */
Mood.now=function(){const n=performance.now();if(this.world!==S||n-this.when>500){this.world=S;this.when=n;this.list=feelings()}return this.list};
Mood.at=function(id){if(!this.on)return null;const f=this.now().find(f=>f.id===id);return f&&{colour:f.colour,text:f.word+(f.bel<0?'':', belief '+f.bel+' of 100')}};
Mood.draw=function(){const box=$('#moods'),show=this.on&&App.mode==='space'&&!over()&&!S.star.on&&$('#fast').hidden&&$('#powers').hidden;box.hidden=!show;if(!show){this.key='';return}
  const L=S.will.last,l=this.now(),k=JSON.stringify([l.map(f=>[f.name,f.word,f.why,f.bel]),L&&L.d]);if(k===this.key)return;this.key=k;
  const rows=l.map(f=>{const r=el('div','feel'),i=el('i'),a=el('div'),b=el('div','bar'),w=el('b');i.style.background=f.colour;w.style.width=Math.max(0,f.bel)+'%';b.append(w);
    a.append(el('strong',0,f.name),el('span',0,f.word+(f.why.length?': '+f.why.join(', '):'')));if(f.bel>=0)a.append(b,el('small',0,'Belief '+f.bel+' of 100'));else a.append(el('small',0,'Nobody prays yet'));
    const was=L&&L.was[f.id];if(was){const m=Math.round(f.v)-was[0],d=was[1]<0?0:f.bel-was[1],say=[Math.abs(m)>2?'mood '+(m>0?'▲ ':'▼ ')+Math.abs(m):'',Math.abs(d)>0&&f.bel>=0?'belief '+(d>0?'▲ ':'▼ ')+Math.abs(d):''].filter(Boolean).join(', ');if(say)a.append(el('small','since',say))}r.append(i,a);return r});
  const days=L&&S.day-L.d;box.replaceChildren(el('h2',0,'How the towns feel'),...rows,...(L?[el('small',0,'▲ and ▼ count from just before you sent '+POWER[L.k][0].toLowerCase()+' to '+(L.id?placeOf(L.id)||'a town':S.place||'the valley')+(days<1?', today':days<60?', '+days+(days===1?' day':' days')+' ago':days<730?', '+Math.round(days/30.4)+' months ago':', '+Math.floor(days/365)+' years ago')+'.')]:[]))};
/* a soft light over every town in the colour of its mood, wider where belief is stronger */
Space.halos=function(){const l=Mood.on&&!over()?Mood.now():[],k=l.map(f=>f.id+f.colour+Math.round(f.bel/5)).join()+S.seed;if(this.haloKey===k)return;this.haloKey=k;if(this.haloG){this.scene.remove(this.haloG);this.haloG.children.forEach(s=>s.material.dispose())}
  const G=this.haloG=new THREE.Group();this.scene.add(G);if(!this.soft){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(const a of[[0,'rgba(255,255,255,.75)'],[.3,'rgba(255,255,255,.34)'],[.72,'rgba(255,255,255,.2)'],[.8,'rgba(255,255,255,.5)'],[.88,'rgba(255,255,255,.04)'],[1,'rgba(255,255,255,0)']])g.addColorStop(...a);x.fillStyle=g;x.fillRect(0,0,128,128);this.soft=new THREE.CanvasTexture(c)}
  for(const f of l){const p=f.id?townById(f.id):S.home,m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:this.soft,color:f.colour,transparent:true,depthWrite:false,side:THREE.DoubleSide})),v=vdir(p.lat,p.lon);m.scale.setScalar(.009+.011*Math.max(0,f.bel)/100);m.position.copy(v).multiplyScalar(1.0014);m.lookAt(v.clone().multiplyScalar(3));G.add(m)}};

/* ---- what if ---- */
const ago=d=>{const n=S.day-d;return n<1?'Today':n<60?n+(n===1?' day ago':' days ago'):n<730?Math.round(n/30.4)+' months ago':Math.floor(n/365).toLocaleString('en')+' years ago'};
function openTurns(){showTime(false);const l=S.will.turns.slice().reverse(),box=el('div');for(const q of l){const r=el('div','place'),n=el('div'),g=el('div','go'),near=holyAfter(q.d)-q.d<200;n.append(el('strong',0,q.t),el('small',0,dateText(q.d)+'. '+ago(q.d)+'.'));
    if(near)g.append(el('small',0,'Too close to the birth or the life of Christ. Those days are never part of a what-if.'));else for(const[k,t]of q.o)g.append(pressed('What if '+whatIfName(t)+'?',()=>playWhatIf(q,k,t)));r.append(n,g);box.append(r)}
  Sheet.open('What if','Go back to a moment and try another outcome. It is played on a copy. Your world does not change.',[l.length?box:el('p',0,'There is nothing to go back to yet. From now on Gaia remembers the turning points: when you step in, send a dream, when a leader is chosen, a town begun, or a war, a dry summer or a sickness comes.')])}
/* names keep their capital */
const whatIfName=t=>S.people.some(p=>t.startsWith(p.name+' '))||Object.values(S.kin).some(r=>t.startsWith(r.n+' '))?t:t[0].toLowerCase()+t.slice(1);
async function playWhatIf(q,k,t){const bar=el('div','bars one'),i=el('i'),b=el('b'),say=el('p',0,'Going back to '+dateText(q.d)+' …');b.style.width='0%';i.append(b);bar.append(i);const box=el('div');box.append(say,bar);
  Sheet.open('What if '+whatIfName(t)+'?','A what-if, not your world.',[box]);const world=S,here=()=>box.isConnected&&S===world,text=await readPast(q.slot,pastName(q));if(!here())return;
  const back=()=>pressed('Other moments',openTurns);if(!text){box.replaceChildren(el('p',0,'The copy of that day was not kept, so this one cannot be played.'),back());return}
  await new Promise(r=>setTimeout(r,30));let W;try{W=whatIf(text,q,k);while(here()&&W.step(24)){b.style.width=Math.round(W.share()*100)+'%';say.textContent='Living through '+dateText(W.day)+' …';await new Promise(r=>setTimeout(r,document.hidden?200:8))}}catch(e){console.error(e);if(here())box.replaceChildren(el('p',0,'This what-if could not be played to the end. Your world is as it was.'),back());return}
  if(!here())return;showWhatIf(box,q,k,t,W,back)}
function showWhatIf(box,q,k,t,W,back){const real=q.real,A=W.marks,n=Math.min(real.length,A.length)-1,last=A.length-1,when=i=>dateText(Math.round(q.d+i*HALFYEAR)),num=v=>v.toLocaleString('en'),years=W.day-q.d<300?Math.round((W.day-q.d)/30.4)+' months':(y=>y===1?'1 year':y+' years')(Math.round((W.day-q.d)/365)),
    ends=W.why==='over'?'In this what-if nobody in the valley lived on. It ended after '+years+'.':W.why==='holy'?'It was played for '+years+', and stops there. The birth and the life of Christ are never part of a what-if.':'It was played for '+years+'.';
  const at=n>0?n:last,line=(name,j,f=num)=>[name,n>0?f(real[n][j]):'Not known yet',f(A[at][j])],mood=v=>moodWord(v)[1],died=m=>m[6]-real[0][6],
    rows=[line('People in '+(S.place||'the valley'),1),line('People in all towns',0),['Have died since',n>0?num(died(real[n])):'Not known yet',num(A[at][6]-A[0][6])],line('How they feel',2,mood),line('Belief, of 100',3),line('Discoveries',4),line('Other towns',5)];
  const table=el('table'),row=(c,h)=>{const r=el('tr');c.forEach((x,i)=>{const e=el(h||!i?'th':'td',0,x);e.scope=h?'col':'row';if(!h&&i)e.removeAttribute('scope');r.append(e)});return r};table.append(row(['On '+when(at),'What happened','What if'],1),...rows.map(r=>row(r)));
  const told=el('ol','story');for(const[d,x]of W.told.slice(0,14)){const e=el('li');e.append(el('small',0,dateText(d)),el('span',0,x));told.append(e)}
  const all=el('details'),full=el('table');all.append(el('summary',0,'All the numbers of the chart'));full.append(row(['Date','What happened','What if'],1),...A.map((m,i)=>row([when(i),real[i]?num(real[i][1]):'',num(m[1])])));all.append(full);
  const row2=el('div','row');row2.append(pressed('Play it again',()=>playWhatIf(q,k,t)),back());
  box.replaceChildren(el('p',0,'What happened: '+q.t+'. '+ends),...(A.length>1?[whatIfChart(real,A,when)]:[]),table,el('p','under','Chance plays its part too, so this is one way it could have gone. Play it again and it may go another way.'),...(W.told.length?[el('h3',0,'What they would have told'),told]:[]),all,row2);Sheet.draw=()=>{const c=box.querySelector('.chart');if(c)c.replaceWith(whatIfChart(real,A,when))}}
/* people in the valley, year by year: what happened and what if */
function whatIfChart(real,A,when){const NS='http://www.w3.org/2000/svg',w=Math.max(280,Math.min(980,($('#sheetB').clientWidth||600))),h=230,box=el('div','chart'),key=el('div','key'),svg=document.createElementNS(NS,'svg'),tip=el('div','tip'),s=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;svg.append(e);return e};
  const L=46,R=w-16,T=12,B=h-28,m=Math.max(real.length,A.length)-1,R0=real.slice(0,A.length),all=[...R0,...A].map(q=>q[1]),hi=Math.max(...all),lo=Math.min(...all),span=Math.max(4,hi-lo),unit=[1,2,5,10,20,50,100,200,500,1e3,2e3,5e3,1e4,2e4,5e4,1e5,2e5].find(u=>span/u<=4)||5e5,y0=Math.max(0,Math.floor(lo/unit)*unit),y1=Math.ceil((hi+.01)/unit)*unit,n=A.length-1,X=i=>L+(R-L)*i/Math.max(1,n),Y=v=>B-(B-T)*(v-y0)/(y1-y0);
  svg.setAttribute('width',w);svg.setAttribute('height',h);svg.setAttribute('role','img');svg.setAttribute('aria-label','People in the valley: '+A[n][1]+' in the what-if'+(R0.length>n?', '+R0[n][1]+' in the real world':'')+' at the end. All the numbers are in the table below.');
  for(let v=y0;v<=y1;v+=unit){s('line',{x1:L,x2:R,y1:Y(v),y2:Y(v),class:'grid'});s('text',{x:L-8,y:Y(v)+4,'text-anchor':'end'},v.toLocaleString('en'))}
  const year=i=>when(i).split(', ')[1].replace(' before the birth','');for(const i of n>7&&w>420?[0,Math.round(n/2),n]:[0,n])s('text',{x:X(i),y:h-7,'text-anchor':i===0?'start':i===n?'end':'middle'},year(i)[0].toUpperCase()+year(i).slice(1));
  const path=(a,c)=>{if(a.length>1)s('path',{d:a.map((q,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(q[1]).toFixed(1)).join(''),class:c});s('circle',{cx:X(a.length-1),cy:Y(a[a.length-1][1]),r:4,class:c+' end'})};path(R0,'real');path(A,'other');
  const hair=s('line',{y1:T,y2:B,class:'hair',visibility:'hidden'}),show=i=>{i=clamp(i,0,n);hair.setAttribute('x1',X(i));hair.setAttribute('x2',X(i));hair.setAttribute('visibility','visible');tip.hidden=false;const l=(c,v,t)=>{const e=el('div',c);e.append(el('i'),el('b',0,v.toLocaleString('en')),t);return e};tip.replaceChildren(el('small',0,when(i)),...(R0[i]?[l('real',R0[i][1],' what happened')]:[]),l('other',A[i][1],' what if'));tip.style.left=clamp(X(i)+12,0,w-180)+'px';box.dataset.i=i},hide=()=>{tip.hidden=true;hair.setAttribute('visibility','hidden')};tip.hidden=true;
  svg.onpointermove=svg.onpointerdown=e=>show(Math.round((e.clientX-svg.getBoundingClientRect().left-L)/(R-L)*n));svg.onpointerleave=hide;svg.setAttribute('tabindex','0');svg.onfocus=()=>show(n);svg.onblur=hide;svg.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();show(+box.dataset.i+d)}};
  for(const[c,t]of[['real','What happened'],['other','What if']]){const e=el('span',c);e.append(el('i'),t);key.append(e)}box.append(el('h3',0,'People in '+(S.place||'the valley')),key,svg,tip);return box}

function wireAbove(){$('#bWhatIf').onclick=openTurns;$('#bMood').onclick=()=>{Mood.on=!Mood.on;$('#bMood').textContent=Mood.on?'Hide moods':'Show moods';$('#bMood').setAttribute('aria-pressed',Mood.on);Mood.draw()};
  setInterval(()=>{if(S&&App.ready&&!$('#ui').hidden)Mood.draw()},500)}
