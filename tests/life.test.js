// Runs the life rules with no graphics. Usage: node tests/life.test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const box = { Math, Date, console, setSpeed() {} };
vm.createContext(box);
const r = vm.runInContext(read('terrain.js') + read('life.js') + `
let home=null; const WORLDS=20, YEARS=20; let survived=0; const ends=[];
for(let k=0;k<WORLDS;k++){ newWorld();
  for(let d=0;d<365*YEARS&&S.people.some(p=>p.alive);d++) advance(1);
  const n=S.people.filter(p=>p.alive).length; if(n) survived++; ends.push(n); }
({WORLDS,YEARS,survived,ends,dates:[0,30,31,306,1401,1402].map(dateText)})`, box);
console.log(r.survived + ' of ' + r.WORLDS + ' worlds still had people after ' + r.YEARS + ' years. People alive:', r.ends.join(', '));
const want = ['1 March, year 1','31 March, year 1','1 April, year 1','1 January, year 2','31 December, year 4','1 January, year 5'];
let bad = 0;
want.forEach((w, i) => { if (r.dates[i] !== w) { bad++; console.error('Calendar: expected', w, 'got', r.dates[i]); } });
if (r.survived < r.WORLDS / 2) { bad++; console.error('Too many worlds die out.'); }
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
