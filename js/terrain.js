/* Noise, and the map of the real Earth. The same noise runs here and, in space.js, on the graphics card. */
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let seed=1;
function hash(x,y,z){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1442695041)+Math.imul(seed,97531)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t;
return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),u),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w)}
function fbm(p,s,o){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*noise(p[0]*s,p[1]*s,p[2]*s);n+=a;a*=.52;s*=2.1}return t/n}
const dir=(lat,lon)=>{const phi=lon+Math.PI,th=Math.PI/2-lat;return[-Math.cos(phi)*Math.sin(th),Math.cos(th),Math.sin(phi)*Math.sin(th)]};
/* The real Earth, read from js/earthmap.js. -1 is sea; otherwise g is how green the ground is (0 to 2) and h its height (0 to 19, about 270 m a step). */
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function groundAt(lat,lon){const x=Math.floor((lon/(2*Math.PI)+.5)*720),y=clamp(Math.floor((.5-lat/Math.PI)*360),0,359),v=ABC.indexOf(EARTHMAP[y*720+(x%720+720)%720])-1;return v<0?-1:{g:Math.floor(v/20),h:v%20}}
/* how good a place is to live: 1 is green and low with the sea or a lake near, 0 is any other land, -1 is water */
function goodLand(lat,lon){const a=groundAt(lat,lon);return a===-1?-1:a.g>0&&a.h<8?1:0}
const byWater=(lat,lon)=>[[.03,0],[-.03,0],[0,.03],[0,-.03]].some(d=>groundAt(lat+d[0],lon+d[1])===-1);
/* a green place near water, north of the equator because the seasons are northern ones. `keep` is a list of places [north, east] in radians that must be on land too. */
function findHome(r=R,keep=[]){let best=null,top=-1;for(let i=0;i<4000;i++){const lat=.12+r()*.55,lon=r()*6.283-3.14;if(goodLand(lat,lon)<1||!byWater(lat,lon))continue;
  const n=keep.filter(([a,b])=>groundAt(lat+a,lon+b/Math.cos(lat))!==-1).length;if(n>top){top=n;best={lat,lon}}if(n===keep.length)break}return best||{lat:.2,lon:.65}}
/* worlds begun before the planet was the real Earth: move the valley to a real place, and the other towns with it, each still the same way and the same distance off */
function ontoEarth(s){let a=s.seed|0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},was=s.home,k=Math.cos(was.lat),off=(s.towns||[]).map(t=>[t.lat-was.lat,(t.lon-was.lon)*k]);
  s.home=findHome(r,off);(s.towns||[]).forEach((t,i)=>{t.lat=s.home.lat+off[i][0];t.lon=s.home.lon+off[i][1]/Math.cos(s.home.lat)})}
