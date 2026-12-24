/* The age of electricity: what the homes have, the radio, and the new things to buy. No drawing.
   The inventions themselves are in LATER (js/eras.js), the companies in js/firms.js. */

/* what a home can have: the name shown, what must be there first, how fast it spreads, and the most homes that will ever have it.
   S.homes keeps the share of homes that have each one, from 0 to 1. */
const HOMEHAS={light:['Electric light',()=>S.built.power>0,.2,()=>.97],phone:['A telephone',()=>has('phone')&&S.built.power>0,.13,()=>.7-homesWith('mobile')*.55],car:['A car',()=>has('car'),.15,()=>has('line')?.6:.03],radio:['A radio',()=>has('radio'),.38,()=>.9-homesWith('mobile')*.4],cold:['A cold box',()=>has('cold')&&S.built.power>0,.24,()=>.85]};
const HALF={light:'Half of all homes now have electric light. From the hills the city looks like stars.',phone:'Every second home has a telephone. Nobody has to walk across the city to ask a question.',car:'Every second home has a car. The oxen stay in the fields now.',radio:'Every second home has a radio. In the evening the same song comes from every window.',cold:'Every second home has a cold box. Milk no longer turns sour by evening.'};
const homesWith=k=>S.homes[k]||0;
/* once a month */
function electric(){const h=S.homes;for(const k in HOMEHAS){const[,ready,fast,most]=HOMEHAS[k];if(!ready())continue;const was=homesWith(k),top=most();h[k]=clamp(was+(was+.012)*Math.max(0,top-was)*fast/12*(.8+R()*.4)-/* what is no longer needed goes slowly */Math.max(0,was-top)*.012,0,1);
    if(was<.5&&h[k]>=.5)great(HALF[k])}
  if(has('radio')&&S.built.mast)broadcast();modern()}

/* ---------- the radio ----------
   Like the newspaper it only tells what really happened. Its words never come from the AI, and it never carries anything holy. */
function broadcast(){const r=S.radio||(S.radio={name:'Radio '+(S.place||'Valley'),d:S.day,lines:[]}),m=S.money,s=seasonOf(S.day),wet=S.fx.storm?'A storm is over the lake. Stay inside.':S.fx.rain?'Rain is on its way.':S.fx.drought?'Still no rain. Please use water with care.':['Mild, with a light wind from the lake.','A clear, warm day.','Cool, with leaves in the air.','Cold. There may be snow in the hills.'][s];
  r.d=S.day;/* later the same news comes on television */r.tv=homesWith('tv')>.5;r.lines=[r.tv?'Good evening. This is the news from '+(S.place||'the valley')+'.':'This is '+r.name+'. Good evening.',...headlines(2,110),'The weather: '+wet];
  if(m&&m.trade<.65)r.lines.splice(r.lines.length-1,0,'Many are looking for work this winter. If you have some to give, tell your neighbours.')}

/* the work of this age: what someone in each kind of company is called, and what they are doing */
const WORKAT={store:['Shop assistant','Serving in the department store'],phone:['Telephone operator','Putting calls through'],power:['Electrician','Looking after the wires'],car:['Car builder','Building cars'],film:['Projectionist','Getting the film ready'],radio:['Radio builder','Building radios'],rail:['Railway worker','Working on the railway'],print:['Printer','Printing'],trade:['Clerk','Writing letters for the company']};
const workAt=p=>{if(p.job!=='worker'||!has('power'))return null;const f=(S.firms||[]).find(f=>f.id===p.firm);return f&&WORKAT[f.kind]||null};
const jobName=p=>roleOf(p)||(p.job==='gatherer'&&S.built.super?'Looking after the home':(workAt(p)||JOB[p.job])[0]);

/* what a new invention of this age sets in motion */
function electricAge(k,p){if(k!=='phone')return;const t=pickOne(S.towns.filter(t=>t.road))||S.towns[0],q=t&&pickOne(t.folk.filter(adult));if(q)note('The first call to another town goes to '+q.name+' in '+t.name+'. Both of them shout, to be sure.')}
