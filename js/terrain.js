/* The shape of the planet. The same maths runs here and, in space.js, on the graphics card. */
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let seed=1;
function hash(x,y,z){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1442695041)+Math.imul(seed,97531)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t;
return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),u),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w)}
function fbm(p,s,o){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*noise(p[0]*s,p[1]*s,p[2]*s);n+=a;a*=.52;s*=2.1}return t/n}
const dir=(lat,lon)=>{const phi=lon+Math.PI,th=Math.PI/2-lat;return[-Math.cos(phi)*Math.sin(th),Math.cos(th),Math.sin(phi)*Math.sin(th)]};
const elev=(p,o)=>fbm(p,1.7,o)-.52;
function findHome(){for(let i=0;i<4000;i++){const lat=.12+R()*.35,lon=R()*6.283-3.14,p=dir(lat,lon),e=elev(p,7),m=fbm([p[0]+9,p[1],p[2]],3,4);
if(e>.015&&e<.07&&m>.47&&[[.03,0],[-.03,0],[0,.03],[0,-.03]].some(d=>elev(dir(lat+d[0],lon+d[1]),7)<0))return{lat,lon}}return{lat:.2,lon:0}}
