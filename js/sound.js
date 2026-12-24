/* The sounds of the world. Everything you hear is worked out here from plain waves and noise; there are no recordings and nobody says a word.
   There are beds, which go on all the time and only get louder and softer (wind, water, crickets), and single sounds (a bird, a hammer, the bell).
   What is near the camera is loud. The scenes of the birth and the life of Christ are kept silent. */
const Sound={ctx:null,beds:{},due:{},voices:0,t:0,steps:0,wind:.5};
const RATE=22050;
/* The mix: how much each sound is turned up or down, so that all of them sit well together. It was set by measuring how loud each one is to the ear (in LUFS, at the usual
   volume, close to the fire): the background lies near -35, people talking near -30, single sounds between -35 and -25, and only thunder and the big bang are louder.
   Beds first, then single sounds. What is not named here is left as it is. */
const MIX={talk:.13,rain:.5,pour:.7,steam:.8,
  wood:1.5,iron:1.5,tap:1.6,sheep:1.4,horn:1.5,dance:1.25,bang:.75};
/* ---- the raw material ---- */
Sound.buffer=function(sec,f,rate=RATE){const b=this.ctx.createBuffer(1,Math.floor(sec*rate),rate);f(b.getChannelData(0),rate);return b};
/* the ends of a loop flow into each other, so that you never hear where it starts again */
const seamless=(d,n)=>{const e=d.length-n;for(let i=0;i<n;i++){const k=i/n;d[i]=d[i]*Math.sqrt(k)+d[e+i]*Math.sqrt(1-k)}return e};
const MADE={
  /* white noise is a hiss, pink is a waterfall, brown is a far rumble */
  white:[4,d=>{for(let i=0;i<d.length;i++)d[i]=R()*2-1}],
  pink:[6,d=>{let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=R()*2-1;a=.997*a+.0296*w;b=.985*b+.0325*w;c=.95*c+.048*w;d[i]=(a+b+c+w*.05)*1.6}}],
  brown:[8,d=>{let a=0;for(let i=0;i<d.length;i++){a=(a+(R()*2-1)*.03)/1.003;d[i]=a*3.2}}],
  /* many crickets, each with its own pitch and pace */
  night:[8,(d,r)=>{for(let k=0;k<9;k++){const f=4100+R()*900,gap=.5+R()*.55,loud=.05+R()*R()*.2,n=3+Math.floor(R()*2);for(let t=R()*gap;t<d.length/r-.3;t+=gap*(.92+R()*.16))for(let p=0;p<n;p++){const a=Math.floor((t+p*.034)*r),m=Math.floor(.021*r);for(let i=0;i<m;i++)d[a+i]+=Math.sin(i/r*6.283*f)*Math.sin(Math.PI*i/m)*loud}}}],
  fire:[7,(d,r)=>{let a=0;for(let i=0;i<d.length;i++){a=(a+(R()*2-1)*.03)/1.004;d[i]=a*.7}for(let k=0;k<110;k++){const s=Math.floor(R()*(d.length-900)),m=40+R()*R()*600,g=Math.pow(R(),3)*.9+.04;for(let i=0;i<m;i++)d[s+i]+=(R()*2-1)*g*Math.exp(-i/m*5)}}],
  /* people talking a little way off: voices that rise and fall in syllables, but no words */
  talk:[11,(d,r)=>{for(let v=0;v<8;v++){const f0=v%2?105+R()*40:185+R()*55,loud=.25+R()*.35;let t=R()*2.5,ph=0,x1=0,x2=0,y1=0,y2=0,ta=0,ton=0;while(t<d.length/r-.6){const words=5+Math.floor(R()*11),tune=.92+R()*.2;for(let s=0;s<words;s++){const len=.1+R()*.13,A=[300,430,560,700][Math.floor(R()*4)],B=[900,1150,1500,2000][Math.floor(R()*4)],n=Math.floor(len*r),at=Math.floor(t*r),pitch=f0*tune*(1.12-.22*s/words)*(.95+R()*.1);
      const ra=.96,ca=2*ra*Math.cos(6.283*A/r),rb=.95,cb=2*rb*Math.cos(6.283*B/r);for(let i=0;i<n&&at+i<d.length;i++){ph+=pitch/r;if(ph>1)ph-=1;const e=Math.sin(Math.PI*i/n),saw=(1-2*ph)*e;const p=saw+ca*x1-ra*ra*x2;x2=x1;x1=p;const q=saw+cb*y1-rb*rb*y2;y2=y1;y1=q;d[at+i]+=(p*.05+q*.022)*loud}t+=len*(R()<.13?1.7:1)}t+=.5+R()*2.6}}}],
  /* what a valley gives back of a loud sound */
  echo:[2.2,(d,r)=>{let a=0;for(let i=0;i<d.length;i++){a+=((R()*2-1)-a)*.35;d[i]=a*Math.exp(-i/r*3.1)*(i/r<.03?i/r/.03:1)}}]};
/* ---- the beds ---- */
/* a loop through one or two filters */
Sound.bed=function(name,made,filters,rate=1){const x=this.ctx,s=x.createBufferSource(),g=x.createGain(),p=x.createStereoPanner(),d=this.raw(made);s.buffer=d;s.loop=true;s.loopEnd=d.loopEnd;s.playbackRate.value=rate;g.gain.value=0;let n=s;const F=filters.map(([type,f,q=.5])=>{const b=x.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;n.connect(b);n=b;return b});n.connect(g);g.connect(p);p.connect(this.out);s.start(0,R()*d.loopEnd);return this.beds[name]={s,g,p,F,last:n}};
Sound.raw=function(k){const c=this.bank=this.bank||{};if(!c[k]){const[sec,f]=MADE[k];c[k]=this.buffer(sec,f,k==='echo'?this.ctx.sampleRate:RATE);if(k!=='echo')c[k].loopEnd=seamless(c[k].getChannelData(0),Math.floor(.35*RATE))/RATE}return c[k]};
Sound.level=function(name,v,pan=0,soft=.45){const b=this.beds[name];if(!b)return;const t=this.ctx.currentTime;b.g.gain.setTargetAtTime(Math.max(0,v*(MIX[name]||1)),t,soft);b.p.pan.setTargetAtTime(clamp(pan,-.8,.8),t,.2)};
/* begins with the first press of a button, because a page may not make a sound before that */
Sound.start=function(ctx){if(this.ctx){this.wake();return}const A=window.AudioContext||window.webkitAudioContext;if(!ctx&&!A)return;let x;try{x=this.ctx=ctx||new A()}catch(e){return}
  this.all=x.createGain();this.all.gain.value=0;const c=x.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.004;c.release.value=.3;this.out=x.createGain();this.out.connect(c);c.connect(this.all);
  /* nothing may ever crackle, also with the volume all the way up */const lim=x.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=3;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;this.all.connect(lim);lim.connect(x.destination);
  /* a dark valley echo for everything that carries far */this.far=x.createGain();const e=x.createConvolver(),w=x.createGain();e.buffer=this.raw('echo');w.gain.value=.5;this.far.connect(e);e.connect(w);w.connect(this.out);
  this.bed('wind','pink',[['bandpass',420,.7],['highpass',130]]);this.bed('leaves','pink',[['bandpass',2600,.6]]);this.bed('water','pink',[['bandpass',680,.6]],.9);this.bed('rain','white',[['highpass',900],['lowpass',6500]]);this.bed('pour','pink',[['lowpass',480]]);this.bed('night','night',[['highpass',2500]]);this.bed('fire','fire',[['highpass',70]]);this.bed('talk','talk',[['highpass',330],['lowpass',2100]],1.04);
  this.bed('road','brown',[['bandpass',300,.45]],1.5);this.bed('works','brown',[['bandpass',170,1.2],['highpass',95]]);
  /* the train: the puffs of steam are noise that swells and fades once for every stroke */
  const tr=this.bed('steam','pink',[['bandpass',900,.6]]),puffs=x.createGain(),beat=x.createOscillator(),deep=x.createGain();puffs.gain.value=.5;beat.type='sawtooth';beat.frequency.value=2;deep.gain.value=-.5;beat.connect(deep);deep.connect(puffs.gain);tr.last.disconnect();tr.last.connect(puffs);puffs.connect(tr.g);beat.start();tr.beat=beat;
  this.bed('rails','pink',[['bandpass',1500,.5]]);const h=this.hum=x.createOscillator(),hf=x.createBiquadFilter();h.type='sawtooth';h.frequency.value=90;hf.type='lowpass';hf.frequency.value=420;const hg=x.createGain();hg.gain.value=.12;h.connect(hf);hf.connect(hg);hg.connect(this.beds.rails.g);h.start();
  /* space has no sound of its own. This is only a slow, deep breath. */
  const d=this.beds.space={g:x.createGain(),p:x.createStereoPanner()};d.g.gain.value=0;d.g.connect(d.p);d.p.connect(this.out);for(const[f,v,s]of[[55,.5,.031],[82.6,.3,.047],[110.4,.22,.023],[164.7,.1,.061]]){const o=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),lg=x.createGain();o.frequency.value=f;g.gain.value=v*.6;l.frequency.value=s;lg.gain.value=v*.4;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(d.g);o.start();l.start()}
  this.bed('deep','brown',[['lowpass',170],['highpass',38]]);this.volume()};
Sound.wake=function(){if(this.ctx&&this.ctx.state==='suspended'&&this.ctx.resume&&!this.test&&!document.hidden&&this.loud())this.ctx.resume().catch(()=>{})};
/* ---- how loud, kept with the world ---- */
Sound.loud=()=>S&&!S.mute?S.sound:0;
Sound.volume=function(){const v=this.loud();if(this.all){this.all.gain.setTargetAtTime(v*v*1.6,this.ctx.currentTime,.12);if(v)this.wake();else if(!this.test)setTimeout(()=>{if(!this.loud()&&this.ctx.state==='running')this.ctx.suspend().catch(()=>{})},700)}const b=$('#bSound');b.setAttribute('aria-pressed',!!v);b.title=v?'Turn sound off (M)':'Turn sound on (M)';b.setAttribute('aria-label','Sound');b.classList.toggle('off',!v);$('#vol').value=Math.round((S?S.sound:0)*100)};
Sound.toggle=function(){if(!S)return;S.mute=S.mute?0:1;if(!S.mute&&!S.sound)S.sound=.7;dirty=true;this.start();this.volume()};
Sound.set=function(v){if(!S)return;S.sound=v;S.mute=v?0:1;dirty=true;this.start();this.volume()};
/* ---- single sounds ---- */
/* the way out for one sound: how loud, on which side, and how much the valley answers */
Sound.voice=function(loud,pan=0,echo=.3,sec=2){if(this.voices>22)return null;const x=this.ctx,g=x.createGain(),p=x.createStereoPanner(),e=x.createGain();g.gain.value=loud;p.pan.value=clamp(pan,-.9,.9);e.gain.value=echo;g.connect(p);p.connect(this.out);p.connect(e);e.connect(this.far);this.voices++;const end=()=>{this.voices--;g.disconnect();p.disconnect();e.disconnect()},o=x.createOscillator();/* a silent clock that tidies up when the sound is over */o.connect(x.createGain());o.onended=end;o.start();o.stop(x.currentTime+sec);return g};
/* one tone that swells and fades. f is the pitch, or the pitches it glides through. */
Sound.tone=function(to,f,at,len,loud,type='sine',swell=.2){const x=this.ctx,t=x.currentTime+at,o=x.createOscillator(),g=x.createGain(),F=[].concat(f);o.type=type;o.frequency.setValueAtTime(F[0],t);F.slice(1).forEach((v,i)=>o.frequency.linearRampToValueAtTime(v,t+len*(i+1)/(F.length-1)));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+len*swell);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02);return o};
/* a struck thing: it is loudest at once and dies away */
Sound.struck=function(to,f,at,len,loud,type='sine'){const x=this.ctx,t=x.currentTime+at,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+.003);g.gain.exponentialRampToValueAtTime(loud*.001,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02)};
Sound.puff=function(to,at,len,loud,type,f,q=.8,f2){const x=this.ctx,t=x.currentTime+at,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain(),d=this.raw('white');s.buffer=d;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+Math.min(.004,len*.1));g.gain.exponentialRampToValueAtTime(loud*.001,t+len);s.connect(b);b.connect(g);g.connect(to);s.start(t,R()*3);s.stop(t+len+.02)};
const CALL={
  /* five kinds of birds */
  bird(o,k=Math.floor(R()*5)){const T=(...a)=>Sound.tone(o,...a);if(k===0){const n=3+Math.floor(R()*4),f=4200+R()*900;for(let i=0;i<n;i++)T([f*1.15,f*.8],i*.13,.085,.5)}
    else if(k===1){const f=2700+R()*500;let t=0;for(let i=0;i<7+R()*5;i++){const l=.06+R()*.08;T([f*(1+R()*.35),f*(1+R()*.35),f*(1+R()*.35)],t,l,.4);t+=l+.02+R()*.03}}
    else if(k===2){for(let i=0;i<2+Math.floor(R()*2);i++){T(655,i*1.15,.24,.55,'sine',.12);T(540,i*1.15+.36,.32,.5,'sine',.12)}}
    else if(k===3){const f=3300+R()*700;T([f,f*1.25,f*.95],0,.2,.45);T([f*.95,f*1.12],.27,.13,.4)}
    else{const f=5200+R()*600;for(let i=0;i<9;i++)T([f,f*1.06],i*.055,.036,.3)}},
  owl(o){const T=(at,l)=>Sound.tone(o,[372,392,360],at,l,.55,'sine',.25);T(0,.42);T(.95,.16);T(1.17,.55)},
  sheep(o){const x=Sound.ctx,t=x.currentTime,len=.55+R()*.4,f=310+R()*140,s=x.createOscillator(),g=x.createGain(),v=x.createOscillator(),vg=x.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f*1.05,t);s.frequency.linearRampToValueAtTime(f*.86,t+len);v.frequency.value=9+R()*3;vg.gain.value=.14;v.connect(vg);vg.connect(g.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26,t+.06);g.gain.setValueAtTime(.26,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);vg.gain.setValueAtTime(.1,t+len*.7);vg.gain.linearRampToValueAtTime(0,t+len);s.connect(g);for(const[F,q,a]of[[820,5,1.3],[1500,6,.9]]){const b=x.createBiquadFilter(),h=x.createGain();b.type='bandpass';b.frequency.value=F;b.Q.value=q;h.gain.value=a;g.connect(b);b.connect(h);h.connect(o)}s.start(t);v.start(t);s.stop(t+len+.05);v.stop(t+len+.05)},
  /* a mallet on wood, and a hammer on iron */
  wood(o){Sound.puff(o,0,.05,.7,'bandpass',1500+R()*500,1.2);Sound.struck(o,210+R()*50,0,.09,.6)},
  iron(o){Sound.puff(o,0,.03,.4,'highpass',2500);[1870,2950,4310,5560].forEach((f,i)=>Sound.struck(o,f*(1+R()*.01),0,.5/(1+i*.4),.22/(1+i*.6)))},
  /* a bell is many tones at once, and the low ones last longest */
  bell(o,at=0,f=330){[[.5,.4,6],[1,.6,4.6],[1.19,.36,3.4],[1.5,.2,2.8],[2,.34,2.4],[2.74,.16,1.5],[3.76,.1,.9],[5.2,.06,.5]].forEach(([k,a,l])=>Sound.struck(o,f*k*1.0006,at,l,a*.5));Sound.puff(o,at,.04,.12,'bandpass',2400)},
  thunder(o,near=.5){const n=near>.7?3:1;for(let i=0;i<n;i++)Sound.puff(o,i*.07,.25+i*.1,.8,'lowpass',2600,.4,300);Sound.puff(o,.05,3.4+R()*2,2.2,'lowpass',240,.5,50);Sound.puff(o,.7+R()*.7,2.6,1.5,'lowpass',170,.5,45)},
  whistle(o){for(const f of[329,392,494,587]){const n=Sound.tone(o,[f*.93,f,f,f*.95],0,.5,.16,'triangle',.12);Sound.tone(o,[f*.94,f,f,f,f*.9],.66,1.3,.17,'triangle',.06)}Sound.puff(o,0,1.7,.1,'bandpass',2300)},
  horn(o){for(const f of[311,370,466])Sound.tone(o,[f*.98,f,f,f],0,.8,.13,'sawtooth',.06)},
  step(o,snow,sand){if(snow){Sound.puff(o,0,.13,.5,'bandpass',1900,.8,900);Sound.puff(o,.05,.09,.35,'bandpass',2700)}else if(sand)Sound.puff(o,0,.14,.5,'bandpass',900,.6,500);else{Sound.puff(o,0,.09,.38,'bandpass',750+R()*200,.7,380);Sound.puff(o,.02,.1,.12,'highpass',3200)}Sound.struck(o,75+R()*15,0,.07,.45)},
  /* a new thing is found out */
  found(o){[523.3,659.3,784,1046.5].forEach((f,i)=>{Sound.struck(o,f,i*.11,1.5,.22);Sound.struck(o,f*2,i*.11,.7,.05)})},
  /* Four bars of a dance: drums, and a flute that goes up and down five notes. It is never the same twice. It begins `on` seconds from now, so that one part runs into the next
     without missing a beat. The flute leads, because the small speaker of a phone cannot play a low drum. */
  dance(o,on=0){const beat=.4,f=[523.3,587.3,659.3,784,880,1046.5];let n=2;for(let b=0;b<4;b++){for(const[at,p,l]of[[0,92,.9],[1.5,132,.45],[2,92,.7],[3,132,.6],[3.5,132,.4]]){const t=on+(b*4+at)*beat;Sound.struck(o,p,t,.3,l*.5);Sound.puff(o,t,.06,l*.55,'bandpass',p*6,.8)}
    for(let i=0;i<4;){const l=b===3&&i>=2?2:R()<.35?2:R()<.5?.5:1;n=clamp(n+Math.floor(R()*5)-2,0,5);if(b===3&&i>=2)n=0;const q=Math.min(l,4-i),t=on+(b*4+i)*beat;Sound.tone(o,[f[n]*.985,f[n],f[n]],t,q*beat*.94,.36,'triangle',.12);Sound.tone(o,f[n]*2,t,q*beat*.8,.08,'sine',.2);i+=q}}},
  tap(o){Sound.struck(o,620,0,.05,.35);Sound.puff(o,0,.015,.2,'bandpass',2500)},
  bang(o){Sound.puff(o,0,7,2.4,'lowpass',900,.4,38);Sound.puff(o,0,1.4,1.1,'lowpass',4500,.3,200);Sound.tone(o,[74,31],0,5.5,1.1,'sine',.01)}};
/* k is a call, loud from 0 to 1. Nothing plays twice within `gap` seconds. */
Sound.play=function(k,loud,pan=0,{echo=.3,gap=0,sec=2.5,args=[]}={}){if(!this.ctx||loud<.004||!this.loud()||this.ctx.state==='suspended'&&!this.test)return;const t=this.ctx.currentTime;if(gap&&t<(this.due[k]||0))return;this.due[k]=t+gap;const o=this.voice(loud*(MIX[k]||1),pan,echo,sec);if(o)CALL[k](o,...args)};
/* ---- listening ---- */
/* how loud something at a place is, from 0 to 1, and from which side it comes. `size` is how far off it is still half as loud. */
Sound.ear=function(x,y,z,size){const c=Land.cam.position,dx=x-c.x,dy=y-c.y,dz=z-c.z,d=Math.hypot(dx,dy,dz)||1,e=Land.cam.matrixWorld.elements;return{v:1/(1+(d/size)*(d/size)),pan:(dx*e[0]+dy*e[1]+dz*e[2])/d*.8,d}};
/* where the nearest shore is, looked up twice a second */
Sound.shore=function(){const L=Land.look;let best=null,d=1e9;for(const r of[6,14,26,42,62])if(!best)for(let i=0;i<12;i++){const a=i/12*6.283+r,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r;if(ground(x,z)<0){const q=this.ear(x,0,z,22);if(q.d<d){d=q.d;best=[x,0,z]}}}this.shoreAt=best};
Sound.frame=function(dt){if(!this.ctx||!this.loud()||!S)return;this.t+=dt;if(this.t<.1)return;dt=this.t;this.t=0;if(this.ctx.state==='suspended')this.wake();
  const quiet=Birth.on||Gospel.on||S.star.on>0,m=App.mode,land=m==='land'&&!quiet,L=(...a)=>this.level(...a);
  if(m==='bang'){const b=App.b;if(b>1.5&&!this.banged){this.banged=true;this.play('bang',.55,0,{echo:.6,sec:8})}L('space',.12+.1*sstep(5,12,b),0,1.5);L('deep',.3*sstep(1.5,2.2,b)*(1-sstep(6,15,b))+.18*sstep(11,13,b)*(1-sstep(17,20,b)));L('rain',.17*sstep(18.6,20,b)*(1-sstep(22,24,b)));L('wind',.14*sstep(21,25,b))}
  else{this.banged=false;L('space',quiet?0:m==='space'?.2*sstep(.05,.8,Space.alt)+.05:m==='intro'?.1:0,0,1);L('deep',m==='intro'?.12:0,0,1)}
  if(!land){for(const k in this.beds)if(!['space','deep',...(m==='bang'?['rain','wind']:[])].includes(k))L(k,k==='wind'&&m==='space'&&!quiet?.1*(1-sstep(.05,.5,Space.alt)):0,0,.6);this.knew=S.know.length;return}
  const G=Land.G,cam=Land.cam.position,up=Math.max(0,cam.y-Math.max(0,ground(cam.x,cam.z))),low=1/(1+Math.pow(up/70,2)),night=Land.skyU.uNight.value,warm=1-G.uSnow.value,fx=S.fx,go=speed>0,day=speed<=1440,near=day?1:.0,wet=(Land.skyU.uGrey.value>.3)&&(fx.rain||fx.shower||fx.storm)?1:0,storm=fx.storm?1:0,cloud=move?1:0;
  /* the wind wanders. It is stronger high up, in winter and in a storm. */
  this.wind=clamp(this.wind+(R()-.5)*dt*.9+(.5-this.wind)*dt*.12,.1,1);const w=(.16+.2*sstep(15,200,up)+.09*G.uSnow.value+.5*storm+.12*wet+.35*cloud)*(.55+this.wind*.9);L('wind',w*.42,(this.wind-.5)*.5,.6);this.beds.wind.F[0].frequency.setTargetAtTime(280+420*this.wind+260*storm,this.ctx.currentTime,.6);
  this.fest=go&&day&&!!festToday()&&festHours(hourNow())&&!Land.away&&Land.place!==NAZ&&Land.folk.size>5;/* they hush a little while the music plays */
  const town=Land.away?0:this.ear(0,1,0,45).v;L('leaves',(.02+.05*this.wind+.07*storm)*low*warm*(1-town*.6));
  if((this.look=(this.look||0)-dt)<0){this.look=.5;this.shore()}const sh=this.shoreAt?this.ear(...this.shoreAt,20):{v:0,pan:0};this.lap=(this.lap||0)+dt;L('water',sh.v*.3*(.62+.38*Math.sin(this.lap*1.15)*Math.sin(this.lap*.37+1)),sh.pan);
  L('rain',wet*(.13+.15*storm)*(.4+.6*low));L('pour',wet*.09);L('night',go||night?.55*Math.pow(night,2)*warm*low*near*(1-wet)*(1-town*.4)*(has('car')?1-.6*town:1):0);
  const fire=!Land.away&&Land.flames?this.ear(0,.6,0,7):{v:0,pan:0};L('fire',fire.v*1.1*(1-wet*.6),fire.pan);
  /* the people: louder where many stand together, and hushed at night */
  let folk=0,px=0,busy=[];if(!Land.away&&go)for(const[,g]of Land.folk){if(!g.visible)continue;const e=this.ear(g.position.x,g.position.y+1.5,g.position.z,11),u=g.userData;if(u.act!=='sleep'){folk+=e.v;px+=e.v*e.pan}if(u.act==='hammer'&&e.v>.02)busy.push([e,g])}
  L('talk',near*(this.fest?.6:1)*Math.min(.3,folk*.045+town*Math.min(.05,(S.more||0)/4e6+Land.folk.size*.0006))*(1-.75*night),folk?px/folk:0);
  const cars=Land.away?0:Land.carsNow()/60,rid=(Land.strips||[]).reduce((b,q)=>{for(const r of q.riders||[]){if(r.v<5)continue;const p=r.m.position,e=this.ear(p.x+q.g.position.x,p.y,p.z+q.g.position.z,16);if(e.v>b.v)b=e}return b},{v:0,pan:0});
  L('road',go?Math.min(.3,cars*.5*this.ear(0,1,0,90).v*(1-.5*night)+rid.v*.4):0,rid.v>.1?rid.pan:0);
  const fac=(Land.city&&Land.city.factory||[]).slice(0,Land.away?0:S.built.factory||0).map(a=>this.ear(a.x,4,a.z,28)).sort((a,b)=>b.v-a.v)[0]||{v:0,pan:0};L('works',go?fac.v*.5:0,fac.pan);
  this.trains(go,near);
  if(!go||!day){this.knew=S.know.length;return}
  const some=(k,every)=>R()<dt/every;
  /* birds sing most in the morning and in spring, and keep quiet in the rain. An owl calls at night. */
  const h=hourNow(),se=seasonOf(S.day),dawn=h>=5&&h<9?2.2:1,side=()=>(R()-.5)*1.6;if(night<.35&&!wet&&some('bird',(se===3?14:se===0?2.2:3.6)/dawn*(speed>60?1.6:1)))this.play('bird',(.05+R()*.12)*low,side(),{echo:.55,args:[R()<.06&&se<2?2:[0,1,3,4][Math.floor(R()*4)]]});
  if(night>.7&&!wet&&some('owl',26))this.play('owl',(.06+R()*.06)*low,side(),{echo:.9,gap:9,sec:3});
  if(!Land.away&&Land.goats&&Land.goats.length&&night<.7&&some('sheep',7)){const g=Land.goats[Math.floor(R()*Land.goats.length)].position,e=this.ear(g.x,g.y+.6,g.z,13);this.play('sheep',e.v*.4,e.pan)}
  /* music by the fire on the evenings of the four festivals */
  if(this.fest){const e=this.ear(0,1,0,24),now=this.ctx.currentTime,at=Math.max(now+.05,this.nextTune||0);if(at-now<.35){this.nextTune=at+6.4;this.play('dance',e.v*.42,e.pan,{echo:.35,sec:8.5,args:[at-now]})}}
  if(storm&&some('thunder',9)){const n=R();this.play('thunder',.25+n*.45,side()*.6,{echo:.7,gap:3.5,sec:7,args:[n]})}
  /* a stroke for every stroke of the arm */
  busy.sort((a,b)=>b[0].v-a[0].v);for(const[e,g]of busy.slice(0,3)){const u=g.userData,n=Math.floor((App.t*6.5+u.id-1.57)/6.283);if(u.struck!==n){u.struck=n;const p=byId(u.id)||{};this.play(p.job==='smith'&&has('iron')?'iron':'wood',e.v*(p.job==='smith'?.3:.5),e.pan,{echo:.35,sec:1})}}
  /* the bell of the church, morning, noon and evening. On the day of the cross it is silent. */
  if(this.hour!=null&&S.hr!==this.hour&&S.hr-this.hour<3&&S.built.church&&!Land.away&&(Land.place===0)&&feast()!=='siklet'&&[6,12,18].includes(h)){const a=Land.churchAt(),e=this.ear(a.x,6,a.z,70);for(let i=0;i<3;i++)this.play('bell',e.v*.5,e.pan,{echo:.6,sec:9,args:[i*1.9]})}this.hour=S.hr;
  if(this.knew!=null&&S.know.length>this.knew)this.play('found',.35,0,{echo:.5,gap:6});this.knew=S.know.length;
  /* your own steps */
  const T=Land.trip,v=T?T.train||T.phase!=='show'?0:6:Math.hypot(...Land.pace);if(v>.5&&Land.dist<45){this.steps+=dt*clamp(v/2.6,1.6,3.4);if(this.steps>=1){this.steps%=1;const y=ground(Land.look.x,Land.look.z);this.left=!this.left;this.play('step',.5/(1+Math.pow(Land.dist/22,2)),this.left?-.12:.12,{echo:.05,sec:.5,args:[G.uSnow.value>.5,y<1.4]})}}else this.steps=.8};
/* the nearest train, with its whistle when it sets off or comes in */
Sound.trains=function(go,near){let best=null;const add=(q,ox,oz)=>{if(!q)return;const c=q.cars&&q.cars.find(c=>c.visible);if(!c)return;const e=this.ear(c.position.x+ox,c.position.y+2,c.position.z+oz,30);if(!best||e.v>best.e.v)best={q,e}};if(!Land.away)add(Land.train,0,0);for(const s of Land.strips||[])add(s.train,s.g.position.x,s.g.position.z);
  const b=best&&go&&near?best:null,v=b?Math.abs(b.q.v||0):0,run=Math.min(1,v/12),t=this.ctx.currentTime;this.level('steam',b&&!b.q.fast?b.e.v*(.35+1.5*run):0,b?b.e.pan:0,.25);this.level('rails',b?b.e.v*run*(b.q.fast?.6:.3):0,b?b.e.pan:0,.25);
  if(!b)return;this.beds.steam.beat.frequency.setTargetAtTime(clamp(v*.36,.7,7.5),t,.3);this.hum.frequency.setTargetAtTime(70+v*(b.q.fast?4.5:1),t,.3);
  const on=v>.6;if(b.q.sounded!=null&&b.q.sounded!==on&&b.e.v>.03)this.play(b.q.fast?'horn':'whistle',Math.min(.5,.12+b.e.v*.6),b.e.pan,{echo:.8,gap:9,sec:4});b.q.sounded=on};
