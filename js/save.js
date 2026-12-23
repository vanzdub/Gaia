/* Keeping the world. In the artifact it is one database document.
   To run elsewhere, replace readWorld() and writeWorld() (Firebase, a file, anything). */
let db=null,canSave=false,saving=false,saveMsg='';
/* outside the artifact: this browser's own storage, until a real database is chosen */
const localBox={doc:()=>({set:async v=>localStorage.setItem('gaia',v.json)})};
async function readWorld(){
  if(!window.claude){try{db=localBox;canSave=true;const j=localStorage.getItem('gaia');return j?JSON.parse(j):null}catch(e){db=null;canSave=false;saveMsg='This browser will not keep the world.';return null}}
  try{db=window.claude?await Promise.race([window.claude.use('db'),new Promise(r=>setTimeout(()=>r(null),8000))]):null;
    if(!db){saveMsg='Saving is unavailable in this view.';return null}
    const s=await db.doc('world/main').get();canSave=!(s.metadata&&s.metadata.fromCache&&!s.exists);
    return s.exists?JSON.parse(s.data().json):null}
  catch(e){saveMsg='The saved world could not be read, so this visit will not save.';canSave=false;return null}}
async function writeWorld(force){
  if(!db||!S||saving||!canSave||(!dirty&&!force))return;saving=true;dirty=false;S.last=Date.now();S.live=speed>0;
  try{await db.doc('world/main').set({json:JSON.stringify(S)});saveMsg='World saved.'}
  catch(e){dirty=true;saveMsg='Could not save just now. It will try again.'}
  saving=false}
