/* Keeping the world. In the artifact it is one database document.
   To run elsewhere, replace readWorld() and writeWorld() (Firebase, a file, anything). */
let db=null,canSave=false,saving=false,saveMsg='';
/* outside the artifact: this browser's own storage, until a real database is chosen */
const localBox={doc:()=>({set:async v=>localStorage.setItem('gaia',v.json)})};
/* The artifact's database refuses a document over 256 KB, and a world with five towns comes close to that. So there it is squeezed first (to about a fifth). Older saves, kept as plain text in `json`, still open. */
async function squeeze(j){if(typeof CompressionStream==='undefined')return{json:j};
  const b=new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return{gz:btoa(t)}}
async function unsqueeze(d){if(!d.gz)return d.json;return new Response(new Blob([Uint8Array.from(atob(d.gz),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
async function readWorld(){
  if(!window.claude){try{db=localBox;canSave=true;const j=localStorage.getItem('gaia');return j?JSON.parse(j):null}catch(e){db=null;canSave=false;saveMsg='This browser will not keep the world.';return null}}
  try{db=window.claude?await Promise.race([window.claude.use('db'),new Promise(r=>setTimeout(()=>r(null),8000))]):null;
    if(!db){saveMsg='Saving is unavailable in this view.';return null}
    const s=await db.doc('world/main').get();canSave=!(s.metadata&&s.metadata.fromCache&&!s.exists);
    return s.exists?JSON.parse(await unsqueeze(s.data())):null}
  catch(e){saveMsg='The saved world could not be read, so this visit will not save.';canSave=false;return null}}
/* The copies a what-if goes back to (js/will.js): twelve places, used again and again, each a document of its own beside the world. They are written after the world, one by one,
   and only the newest for each place. A copy that could not be kept is simply missing: the page says so, and the world itself is never at risk. */
const Past={new:new Map(),have:new Map(),busy:false,name:i=>'world/past'+i};
keepPast=(slot,name,text)=>{Past.have.delete(slot);Past.new.set(slot,{name,text})};
async function writePast(){if(Past.busy||!db||!canSave||!Past.new.size)return;Past.busy=true;
  for(const[i,p]of[...Past.new]){try{const v={name:p.name,...await squeeze(p.text)};if(db===localBox)localStorage.setItem('gaia-past'+i,JSON.stringify(v));else await db.doc(Past.name(i)).set(v)}catch(e){}
    if(Past.new.get(i)===p){Past.new.delete(i);Past.have.set(i,p)}}
  /* a few stay in memory, so that the last ones open at once */while(Past.have.size>3)Past.have.delete(Past.have.keys().next().value);Past.busy=false}
async function readPast(slot,name){const p=Past.new.get(slot)||Past.have.get(slot);if(p&&p.name===name)return p.text;if(!db)return null;
  try{let v;if(db===localBox)v=JSON.parse(localStorage.getItem('gaia-past'+slot)||'null');else{const s=await db.doc(Past.name(slot)).get();v=s.exists?s.data():null}return v&&v.name===name?await unsqueeze(v):null}catch(e){return null}}
async function writeWorld(force){
  if(!db||!S||saving||!canSave||(!dirty&&!force))return;saving=true;dirty=false;S.last=Date.now();S.live=speed>0;
  try{const j=JSON.stringify(S);await db.doc('world/main').set(db===localBox?{json:j}:await squeeze(j));saveMsg='World saved.'}
  catch(e){dirty=true;saveMsg='Could not save just now. It will try again.'}
  saving=false}
