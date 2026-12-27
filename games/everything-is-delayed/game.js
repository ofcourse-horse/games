
const $=i=>document.getElementById(i),cv=$('c'),PLUM='#3d2145',CREAM='#fff4dc',FONT='ui-rounded,"SF Pro Rounded",Rubik,system-ui,sans-serif';
let x=cv.getContext('2d');
const COL=['#e8432e','#007f86','#2f62e0','#c23a8e','#d96c00','#5f7d1c','#6f55c9'],DARK=['#a82a1b','#00555b','#1c3f9c','#86215f','#994b00','#3f5510','#4a3694'],STAFF=['#8a4fd3','#f08a1d','#3a9d5d','#e0559b'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---- station layout. Platforms open in this order; each sits beside one track.
const right=(k,n)=>({tx:478+144*k,door:440+144*k,mid:406+144*k,is:n,edge:430+144*k});
const MAPS={
  town:{n:'Old Town',d:'Where it all began. The station grows both ways.',np:7,PL:[{tx:66,door:100,mid:142,is:0,edge:109},{tx:334,door:300,mid:258,is:0,edge:284},{tx:478,door:440,mid:406,is:1,edge:430},{tx:-78,door:-40,mid:-6,is:2,edge:-37},{tx:622,door:584,mid:550,is:3,edge:574},{tx:-222,door:-184,mid:-150,is:4,edge:-181},{tx:766,door:728,mid:694,is:5,edge:718}],ISL:[{a:104,b:296},{a:370,b:442},{a:-42,b:30},{a:514,b:586},{a:-186,b:-114},{a:658,b:730}],VIEW:[[10,340],[0,400],[-8,552],[-150,548],[-150,694],[-294,694],[-294,838]],fan:[0,0,1,1,2,2,3],COLS:[144,256,50,350,444,-44,538,632,-138,-232,726],trk:[96,304,398,4],best:'eidBest7',run:'eidRun8'},
  harbor:{n:'The Harbor',d:'Sea on one side, so it only grows inland. Ferries drop off big crowds.',np:6,need:4,PL:[{tx:66,door:100,mid:142,is:0,edge:109},{tx:334,door:300,mid:258,is:0,edge:284},right(0,1),right(1,2),right(2,3),right(3,4)],ISL:[{a:104,b:296},{a:370,b:442},{a:514,b:586},{a:658,b:730},{a:802,b:874}],VIEW:[[-176,340],[-176,400],[-176,548],[-176,694],[-176,838],[-176,982]],fan:[0,0,1,2,3,4],COLS:[144,256,50,350,444,538,632,726,820,914],trk:[96,304,398,492],best:'eidBestH',run:'eidRunH'}};
let mapId='town',PL,ISL,VIEW,COLS,RANK,routes,STOPS,ENDS;const MAP=()=>MAPS[mapId];
const TOP=-560,FORK=620,HOLD=FORK-12,LEN=192,BUILD=4.2;

// A route is a list of points 4px apart, so a car's place is just a distance along it.
const lay=M=>M.PL.map(({tx:X},n)=>{const o=M.fan[n],p1=150-26*o,p2=120-30*o,raw=[];for(let y=TOP;y<60;y+=2)raw.push([200,y]);
  for(let t=0;t<=1;t+=.005){const u=1-t;raw.push([u*u*u*200+3*u*u*t*200+3*u*t*t*X+t*t*t*X,u*u*u*60+3*u*u*t*p1+3*u*t*t*p2+t*t*t*215])}
  for(let y=217;y<1800;y+=2)raw.push([X,y]);
  const out=[raw[0]];let need=4;for(let i=1;i<raw.length;i++){let a=raw[i-1],b=raw[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(l>=need){const k=need/l;a=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];out.push(a);l-=need;need=4}need-=l}
  return out});
const at=(r,d)=>{const p=routes[r],i=clamp(Math.floor(d/4),0,p.length-2),k=d/4-i,a=p[i],b=p[i+1];return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
function setMap(m){mapId=MAPS[m]?m:'town';const M=MAP();({PL,ISL,VIEW,COLS}=M);RANK=COLS.map(c=>[...COLS].sort((a,b)=>a-b).indexOf(c));M.routes??=lay(M);routes=M.routes;STOPS=routes.map(p=>p.findIndex(q=>q[1]>=460)*4);ENDS=routes.map(p=>p.findIndex(q=>q[1]>=1010)*4)}
setMap('town');

// ---- days, events and upgrades
const DAYS=[null,{gap:8.4,ev:[],grow:8},{gap:7.8,ev:[]},{gap:7.2,ev:['express']},{gap:6.8,ev:['concert','dog']},{gap:6.3,ev:['express','busker','change']},{gap:5.9,ev:['power','concert']}];
const SEA={2:'The first ferry sails in. The number on it is the platform everyone is heading for.'};
const NEWS={2:'Travelers with huge bags are about. Each counts as 3 riders.',3:'Gold express trains start today. They pay double and are late in half the time.',4:'Trains can join up now. Send a second one to a crowded platform. Some older trains jam their doors.',6:'Storms are forecast. Power cuts turn every signal red.'};
const day=n=>DAYS[n]||{gap:Math.max(3.8,5.9-(n-6)*.2),ev:['express','power','concert','busker','change','express','dog'].sort(()=>Math.random()-.5).slice(0,4)},DAYLEN=40;
// ---- things to build, inside the concourse that joins the platforms
const BAL={r0:.62,r1:.09,r2:.07,r3:.02,l0:.3,l1:.055,day:.72,join:2,cheer:.9,c0:.03,c1:.01};
const UPS={
  cafe:['Café','Earns points all by itself. The more people are waiting, the more it makes.'],
  clock:['Station clock','Trains can wait 3 seconds longer before they run late.'],
  garden:['Garden','A pond and some ducks. Patience slowly comes back by itself.'],
  bus:['Bus stop','Takes six people at a time off your most crowded platform.'],
  staff:['Help desk','Two more workers for bags, spills and doors.'],
  shed:['Train shed','Eleven seats on every train, not eight. The last few pay the most.'],
  band:['Bandstand','Full trains win back twice as much patience.'],
  works:['Workshop','Train doors never jam again.'],
  hotel:['Hotel','More travelers with bags, and each counts as 5 riders, not 3.'],
  statue:['Golden statue','Every train pays 20% more. People like shiny things.'],
  box:['Signal box','Trains leave by themselves when they fill up or are about to run late.'],
  walkway:['Moving walkway','Everyone walks much faster, bags and all.']};
const DECK=536,shown=()=>G.plan&&!G.plan.k?G.plan.r+1:G.np;
const deckEnds=()=>{const T=PL.slice(0,shown()).map(p=>p.tx);return[Math.min(...T)-62,Math.max(312,Math.max(...T)+62)]};
// Indoors, out on the street, or up by the tracks: each building has a place that makes sense.
const WALL=704,ZONE={cafe:0,clock:0,staff:0,walkway:0,garden:1,bus:1,band:1,hotel:1,statue:1,shed:2,works:2,box:2},PLACE=['Inside the station','Out on the street','Up by the tracks'];
const bottom=()=>WALL,plot=n=>{const z=Math.floor(n/100),i=n%20;return z===2?{x:MAP().trk[i],y:-14,z}:{x:COLS[i],y:z?822:682,z}};
const taken=()=>[...G.built.map(b=>b.n),...(G.plan?.k?[G.plan.n]:[])];
const plots=z=>{if(z===2){const[a,b]=VIEW[shown()-1];return MAP().trk.map((X,i)=>200+i).filter(n=>plot(n).x-44>=a-4&&plot(n).x+44<=b+4)}const[a,b]=z?VIEW[shown()-1]:deckEnds();return COLS.map((X,i)=>i+z*100).filter(n=>COLS[n%20]-42>=a+3&&COLS[n%20]+42<=b-3)};
const spots=k=>{const t=taken();return plots(ZONE[k]).filter(n=>!t.includes(n))},mid1=(a,b)=>Math.abs(plot(a).x-200)-Math.abs(plot(b).x-200);
function freePlot(k){const f=spots(k).sort(mid1);if(f.length)return f[0];const t=taken(),z=ZONE[k];return(z===2?MAP().trk:COLS).map((_,i)=>z*100+i).filter(n=>!t.includes(n)).sort(mid1)[0]}
const zoneUsed=z=>taken().some(n=>Math.floor(n/100)===z)||G.mode==='place'&&ZONE[G.placing]===z;
// Runs saved before the street existed move their buildings to the right place.
function rezone(){if(G.zv)return;const B=G.built;G.built=[];if(G.plan?.k)G.plan=null;for(const b of B)G.built.push({...b,n:freePlot(b.k)});G.next1n=null;G.zv=1}
// Some buildings are friends. Next to each other, both work better.
const PALS={cafe:['clock','staff'],clock:['cafe','walkway'],walkway:['clock','staff'],staff:['cafe','walkway'],garden:['band','statue','hotel'],band:['garden','statue'],statue:['garden','band'],hotel:['garden','bus'],bus:['hotel'],shed:['works','box'],works:['shed'],box:['shed']};
const PERK={cafe:'earns more',garden:'calms people faster',band:'full trains calm people even more',statue:'trains pay more',clock:'trains can wait longer still',bus:'comes more often',hotel:'bags count for more',staff:'staff move faster',works:'trains come more often',shed:'one more seat',box:'trains pay a little more',walkway:'people walk even faster'};
const beside=(a,b)=>{const z=Math.floor(a/100);if(z!==Math.floor(b/100))return false;const o=(z===2?MAP().trk:COLS).map((X,i)=>[X,i]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);return Math.abs(o.indexOf(a%20)-o.indexOf(b%20))===1};
const palsAt=(k,n)=>G.built.filter(b=>b.n!==n&&PALS[k].includes(b.k)&&beside(b.n,n));
const memo={};function lvl(k){const sz=G.built.length*100+Object.keys(G.up).length;if(memo.g!==G||memo.l!==sz){memo.g=G;memo.l=sz;memo.v={};for(const b of G.built)memo.v[b.k]=Math.min(2,palsAt(b.k,b.n).length)+(G.up[b.k]?1:0)}return memo.v[k]||0}
const spot=k=>plot(G.built.find(b=>b.k===k).n);
let G,dim=null,best=0,ac,muted=false,learned={};try{learned=JSON.parse(horse.storage.eidLearned5||'{}');muted=horse.storage.eidMute==='1'}catch{}
const know=k=>{if(G.demo)return;learned[k]=1;if(G.dev)return;try{horse.storage.eidLearned5=JSON.stringify(learned)}catch{}};
let home='town';try{home=horse.storage.eidMap||'town'}catch{}
const bestOf=m=>{try{return+horse.storage[MAPS[m].best]||0}catch{return 0}};best=bestOf('town')+bestOf('harbor');
function fresh(){return{ver:9,zv:1,bv:null,map:mapId,fy:null,fn:18,ferries:0,roll:0,why:{late:0,wait:0,crowd:0},lates:0,got:[],dog:null,d0:{s:0,r:0},up:{},daily:null,tw:null,won:false,nq:[],outs:[],placing:null,next1n:null,built:[],next1:null,cafe:0,coach:10,mode:'menu',day:1,score:0,riders:0,pat:6,leak:0,clock:DAYLEN,np:1,open:[9],plan:null,grow:8,sw:0,next:.2,trains:[],pax:PL.map((_,s)=>s?[]:[0,1,2,3].map(i=>({id:-1-i,x:184-i%3*20,y:412+(i/3|0)*23,b:false,h:(i*7+3)%24}))),heat:PL.map(()=>1),ht:0,spill:PL.map(()=>0),prog:{},ups:[],offer:[],ev:[],el:0,ban:null,bus:0,dark:false,rush:null,exp:false,lt:9,pt:0,st:20,t:0,id:1,fl:[],bits:[],
  w:[{x:170,y:320,vx:0,vy:0,o:null,f:0,k:0},{x:230,y:320,vx:0,vy:0,o:null,f:0,k:0}]}}
const has=u=>G.built.some(b=>b.k===u),cap=()=>(has('shed')?11+lvl('shed'):8)-(G.tw==='short'?2:0),room=()=>10,bagN=()=>has('hotel')?5+lvl('hotel'):3,worth=n=>n*(n+1)/2,streakX=()=>1+.25*Math.min(4,G.roll),capOf=t=>cap()*(t.j?2:1),load=t=>worth(Math.min(t.n,cap()))+worth(Math.max(0,t.n-cap())),pay=t=>Math.round(load(t)*(t.j&&t.n>cap()?BAL.join:1)*(t.x?2:1)*(has('statue')?1.2+.1*lvl('statue'):1)*(1+.05*lvl('box'))*(t.n>=capOf(t)?streakX():1)),due=t=>(8+(t.j?2:0)+(has('clock')?3+lvl('clock'):0))*(t.x?.5:1);
const docked=s=>G.trains.find(t=>t.r===s&&t.st==='stop'),busy=s=>G.trains.some(t=>t.r===s&&t.st!=='go'),JOINDAY=3,joinable=s=>{const T=G.trains.filter(t=>t.r===s&&t.st!=='go');return G.day>=JOINDAY&&T.length===1&&T[0].st==='stop'&&!T[0].j&&!T[0].jam},free=s=>!busy(s)||joinable(s),leftover=s=>{const t=docked(s);return t?G.pax[s].reduce((a,p)=>a+(p.bag?bagN():1),0)-(cap()-t.n):0},any=()=>Math.floor(Math.random()*G.np);
const first=()=>G.trains.filter(t=>t.r===null).sort((a,b)=>b.d-a.d)[0];
const buzz=n=>{if(!G.demo)try{horse.vibrate(Array.isArray(n)?n[0]:n)}catch{}};
// ---- stamps are kept between runs and unlock new looks
const STAMPS={full1:['Packed in','Send off a full train','shed'],roll5:['On a roll','8 full trains in a row','band'],ex:['Express post','Fill an express train','box'],big:['Jackpot','100 points from one train','statue'],pals:['Good neighbors','Put two friends side by side','cafe'],pal2:['Dream street','Give a building two friends','hotel'],calm:['Right on time','No late trains all day, from day 3','walkway'],duck:['Quack','Say hello to the ducks','garden'],day10:['Regular','Reach day 10','clock'],r500:['People mover','500 riders in one run','bus'],p7:['Grand station','Open every platform','platform'],all12:['Complete set','Build all 12 buildings','works'],dog:['Good dog','Catch the lost puppy','garden'],roll16:['Unstoppable','16 full trains in a row','statue'],day20:['Station legend','Reach day 20','clock'],friends4:['Main street','Have 4 pairs of friends','cafe'],night:['Lights out','Send a full train in a power cut','staff'],sea5:['Shore leave','Meet 5 ferries in one run','bus'],sealong:['All ashore','Fill a long train at the Harbor','shed'],sea10:['Harbor master','Reach day 10 at the Harbor','box'],grand:['Going up','Expand a building','hotel'],daily:['Commuter','Finish a daily station','bus'],long:['Long haul','Fill two trains joined together','shed'],daily3:['Season ticket','Play the daily 3 days in a row','shed']};
const TWISTS={bags:['Holiday getaway','Everyone brought luggage.','hotel'],fast:['Need for speed','Every train is an express: double pay, half the time.','box'],short:['Short trains','Only six seats, but trains come more often.','shed'],boom:['Building boom','Three shops are already open.','cafe'],dogs:['Dog day','Puppies keep getting loose.','garden'],dark:['Blackout','The power keeps failing, but you have extra staff.','staff'],game:['Big game day','Huge crowds, every single day.','band']};
const DAILY=8,pad2=n=>String(n).padStart(2,'0'),today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const twistOf=t=>{const[y,m,d]=t.split('-').map(Number);return Object.keys(TWISTS)[Math.floor(Date.UTC(y,m-1,d)/864e5)%7]};
let dly={};try{dly=JSON.parse(horse.storage.eidDaily||'{}')}catch{}
const run=()=>dly.last===today()||dly.last===today(-1)?dly.run||0:0;
function closeDaily(){const t=today();if(G.daily!==t)return;if(dly.date!==t){dly.date=t;dly.best=0}G.rec=G.score>dly.best;dly.best=Math.max(dly.best,G.score);if(dly.last!==t){dly.run=dly.last===today(-1)?(dly.run||0)+1:1;dly.last=t}award('daily');if(dly.run>=3)award('daily3');try{horse.storage.eidDaily=JSON.stringify(dly)}catch{}}
function newDaily(){setMap('town');G=fresh();G.daily=today();G.tw=twistOf(G.daily);if(G.tw==='boom'){G.np=2;G.open=[9,9];G.grow=0;G.sw=null;const k=Object.keys(UPS).filter(u=>u!=='works').sort(()=>Math.random()-.5).slice(0,3);for(const u of k){G.built.push({k:u,n:freePlot(u),o:9});if(u==='staff')hire()}}if(G.tw==='dark'){G.built.push({k:'staff',n:freePlot('staff'),o:9});hire()}}
function hire(){for(const q of[-14,14])G.w.push({x:200+q,y:545,vx:0,vy:0,o:null,f:0,k:0})}
let stamps={},look='plum';try{stamps=JSON.parse(horse.storage.eidStamps||'{}');look=horse.storage.eidLook||'plum'}catch{}
const LOOKS={plum:{n:'Plum dusk',need:0,g:'#5a3458',f:'#6a2f5c',tie:'#7a4d5e',rail:'#d9c6d4',roof:['#6e4569','#754b63','#664068']},
  snow:{n:'Snow day',need:2,g:'#7f97b8',f:'#8a97c0',tie:'#5f7596',rail:'#eef5fc',roof:['#dfe9f5','#cddbec','#eaf1f9'],bit:'#ffffff'},
  bloom:{n:'Cherry blossom',need:5,g:'#7f9468',f:'#8b9462',tie:'#66573f',rail:'#f1ead8',roof:['#cf8197','#bf6d87','#dc97aa'],bit:'#ffc4d4'},
  night:{n:'Midnight',need:8,g:'#1f2344',f:'#2b2150',tie:'#3a3d66',rail:'#aeb6da',roof:['#2c325c','#342c60','#283d62'],lit:1}};
const count=()=>Object.keys(STAMPS).filter(k=>stamps[k]).length,LK=()=>LOOKS[look]&&count()>=LOOKS[look].need?LOOKS[look]:LOOKS.plum;
function award(k){if(G.demo||G.dev||stamps[k])return;const was=count();stamps[k]=1;horse.unlock(k);G.got.push(k);try{horse.storage.eidStamps=JSON.stringify(stamps)}catch{}G.nq.push({a:'New stamp: '+STAMPS[k][0],b:STAMPS[k][1],t:0,st:1});
  if(was<MAPS.harbor.need&&count()>=MAPS.harbor.need)G.nq.push({a:'New station: The Harbor',b:'Find it on the title screen',t:0,st:1});const l=Object.values(LOOKS).find(l=>l.need>was&&l.need<=count());if(l)G.nq.push({a:'New look unlocked',b:l.n+'. Find it in the pause menu',t:0,st:1});arcHere()}
// ---- arcade-wide stamps: one save shared by every game on the site (arcStamps, arcPlay)
const ARCST={tour:['Day tripper','Finish a day in all three games'],same:['Rush hour','Finish a day in all three games on the same day'],each:['Collector','Earn a stamp in every game'],d5:['Seasoned','Reach day 5 in all three games'],d10:['Nothing runs on time','Reach day 10 in all three games'],s25:['Stamp album','Collect 25 stamps across the arcade'],s50:['Philatelist','Collect 50 stamps across the arcade']};
const arcJ=k=>{try{return JSON.parse(horse.storage[k]||'{}')||{}}catch{return{}}};
function arcDay(g,d,tell){if(!ARCADE)return[];const P=arcJ('arcPlay'),A=arcJ('arcStamps'),t=new Date().toLocaleDateString('en-CA'),put=(k,v)=>{try{horse.storage[k]=JSON.stringify(v)}catch{}};
  if(d){const q=P[g]||{};q.d=Math.max(q.d||0,d);q.on=t;P[g]=q;put('arcPlay',P)}
  const G3=['train','toll','bridge'],st={train:arcJ('eidStamps'),toll:arcJ('necStamps'),bridge:arcJ('biuStamps')},n=o=>Object.values(o).filter(Boolean).length,
    hint={train:{day10:10,day20:20},toll:{day5:5,day10:10,day15:15},bridge:{day5:5,day10:10,day15:15}},
    day=k=>Math.max(P[k]?.d||0,...Object.entries(hint[k]).map(([s,v])=>st[k][s]?v:0)),all=f=>G3.every(f),
    ok={tour:()=>all(k=>day(k)>=2),same:()=>all(k=>P[k]?.on===t),each:()=>all(k=>n(st[k])>0),d5:()=>all(k=>day(k)>=5),d10:()=>all(k=>day(k)>=10),s25:()=>G3.reduce((a,k)=>a+n(st[k]),0)+n(A)>=25,s50:()=>G3.reduce((a,k)=>a+n(st[k]),0)+n(A)>=50},got=[];
  for(const k in ARCST)if(!A[k]&&ok[k]()){A[k]=t;got.push(k)}
  if(got.length){put('arcStamps',A);if(tell)for(const k of got)tell(...ARCST[k])}return got}
const arcTell=(a,b)=>{(G.arcGot??=[]).push(a);G.nq.push({a:'Arcade stamp: '+a,b,t:0,st:1})},arcHere=d=>G.demo||G.dev?[]:arcDay('train',d,arcTell);
function say(s,X,y,c){G.fl.push({s,x:X,y,c,t:0})}
function ban(a,b){G.ban={a,b,t:0};snd('pa')}
const tip=(a,b)=>G.nq.push({a,b,t:0,tip:1});
function puff(X,y,n,cs,v){for(let i=0;i<n;i++)G.bits.push({x:X,y,vx:rnd(-v,v),vy:rnd(-v,v),t:rnd(.4,1),c:cs[i%cs.length],r:rnd(3,8)})}

let out;
function wake(){if(muted)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{} // on iPhone, play even with the silent switch on
  if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.9;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination)}catch{ac=null}
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}
for(const e of['click','touchend','keydown'])addEventListener(e,wake,true);
function tone(f,d,type='triangle',v=.3,to,wait=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
const SCALE=[262,294,330,392,440,523,587,659,784,880,1047];
function snd(k,n){if(!ac||muted)return;({pop:()=>tone(SCALE[Math.min(10,n-1)],.16,'triangle',.4),sw:()=>{tone(200,.07,'square',.2);tone(300,.08,'square',.2,0,.07)},
  bell:()=>{tone(1180,.6,'triangle',.35);tone(1770,.4,'sine',.2);tone(311,.45,'sawtooth',.12,0,.18);tone(370,.45,'sawtooth',.12,0,.18)},mop:()=>tone(420,.18,'sine',.35,950),fix:()=>{tone(180,.09,'square',.2);tone(360,.14,'square',.2,0,.1)},
  late:()=>{tone(440,.14,'square',.16);tone(330,.24,'square',.16,0,.16)},bad:()=>{tone(300,.3,'sawtooth',.25,200);tone(200,.7,'sawtooth',.25,70,.3)},in:()=>{tone(659,.3,'sine',.3);tone(523,.4,'sine',.3,0,.2)},woof:()=>{tone(330,.1,'sawtooth',.25,180);tone(360,.13,'sawtooth',.25,170,.17)},clunk:()=>{tone(150,.12,'square',.3,70);tone(110,.2,'triangle',.5,55,.09);tone(784,.3,'triangle',.25,0,.16)},horn:()=>{tone(139,.9,'sawtooth',.2,134);tone(208,.9,'triangle',.3,202)},quack:()=>{tone(620,.09,'sawtooth',.2,380);tone(560,.13,'sawtooth',.2,300,.12)},pa:()=>[784,988,1175].forEach((f,i)=>tone(f,.45,'sine',.35,0,i*.16)),plop:()=>{tone(170,.22,'sine',.7,60);tone(420,.12,'triangle',.4,900,.1);tone(784,.4,'triangle',.3,0,.24)},win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.35,0,i*.12))})[k]()}



// ---- chores: staff pick these up by themselves; a tap makes one happen first
function jobs(){const J=[];for(let s=0;s<G.np;s++){const p=PL[s],t=docked(s);
    if(G.spill[s])J.push({id:'mop'+s,k:'mop',s,x:p.mid,y:364,tx:p.mid,ty:340,t:.7,l:'Mop'});
    if(t?.jam)J.push({id:'fix'+s,k:'fix',s,x:clamp(p.door,ISL[p.is].a+20,ISL[p.is].b-20),y:364,tx:p.tx,ty:364,t:1.2,l:'Fix'})}
  G.pax.forEach(P=>P.forEach(p=>{if(p.bag&&!p.help&&p.y<562)J.push({id:'bag'+p.id,k:'bag',p,x:p.x,y:p.y+4,tx:p.x,ty:p.y-32,t:.25,l:'Help'})}));
  if(G.dark)J.push({id:'fuse',k:'fuse',x:200,y:306,tx:200,ty:266,t:1.4,l:'Fuse'});
  return J}
function finish(j){delete G.prog[j.id];if(j.k==='mop'){G.spill[j.s]=0;snd('mop')}else if(j.k==='fix'){const t=docked(j.s);if(t)t.jam=false;snd('fix')}
  else if(j.k==='bag'){j.p.help=1;snd('mop')}else if(j.k==='go')leave(docked(j.s));else{G.dark=false;snd('win')}}
function leave(t){if(!t||t.jam)return;know('go');t.st='go';t.v=20;const p=PL[t.r],pts=pay(t),full=t.n>=capOf(t),run=G.roll;if(G.pax[t.r].some(q=>q.b&&q.bag))say('Missed it!',p.mid,330,'#b3200f');for(const q of G.pax[t.r])q.b=false;
  G.score+=pts;G.riders+=t.n;G.pat=Math.min(6,G.pat+load(t)*.02*(full&&has('band')?2+lvl('band'):1));say(full?(t.j?'Full long train!':'Full!')+` +${pts}`:t.n?`+${pts}`:'Empty',p.tx,430,full?'#176b3a':PLUM);buzz(full?30:12);
  if(full){G.roll+=t.j?2:1;if(t.j)G.pat=Math.min(6,G.pat+BAL.cheer);if(t.j){award('long');if(mapId==='harbor')award('sealong')}if(G.dark)award('night');award('full1');if(G.roll>=8)award('roll5');if(G.roll>=16)award('roll16');if(t.x)award('ex')}else{if(G.roll>1)say('Streak over',p.tx,395,'#b3200f');G.roll=0}if(pts>=100)award('big');if(G.riders>=500)award('r500');if(full){puff(p.tx,400,24,['#ffc93c','#e8432e','#fff4dc'],150);t.glad=1}snd('bell')}

// ---- walking: islands are joined by one footbridge along the bottom
const isl=X=>ISL.findIndex(i=>X>=i.a-8&&X<=i.b+8);
const near=X=>ISL.reduce((b,i,n)=>{const d=q=>Math.max(ISL[q].a-X,X-ISL[q].b);return d(n)<d(b)?n:b},0);
function steer(p,X,y){if(p.y>790&&Math.abs(p.x-200)>9)return[200+(p.x>200?6:-6),p.y];if(p.y>582)return[clamp(p.x,193,207),576];const a=isl(p.x),t=isl(X),b=t<0?near(X):t;if(a===b||a<0&&t<0)return[X,y];const i=ISL[p.y>=546?b:a<0?near(p.x):a];return[clamp(p.y>=546?X:p.x,i.a+16,i.b-16),558]}
const openIsl=i=>PL.some((p,s)=>p.is===i&&s<G.np);
function walk(w,X,y){let b=[w.x,w.y],bd=1e9;const lo=Math.min(...ISL.filter((_,i)=>openIsl(i)).map(i=>i.a)),hi=Math.max(...ISL.filter((_,i)=>openIsl(i)).map(i=>i.b));
  for(const[a,c,e,f]of[...ISL.filter((_,i)=>openIsl(i)).map(i=>[i.a+16,i.b-16,222,558]),[lo+16,hi-16,547,566]]){const u=clamp(X,a,c),v=clamp(y,e,f),d=Math.hypot(u-X,v-y);if(d<bd){bd=d;b=[u,v]}}w.x=b[0];w.y=b[1]}
const trip=(w,j)=>isl(w.x)===isl(j.x)?Math.hypot(w.x-j.x,w.y-j.y):Math.abs(w.x-j.x)+Math.max(0,558-w.y)+Math.max(0,558-j.y);

const EVENTS={
  express(){G.exp=true;ban('Express coming!','Pays double, late in half the time')},
  concert(){const c=any();G.rush={c,n:15,t:2.5};ban('The concert just ended!',`A big crowd is heading for platform ${c+1}`)},
  busker(){G.bus=11;ban('A busker sets up','Patience recovers, but boarding slows down')},
  change(){const a=G.pax.map((p,i)=>[p.length,i]).sort((x,y)=>y[0]-x[0])[0][1],b=(a+1+Math.floor(Math.random()*(G.np-1)))%G.np;for(const p of G.pax[a]){p.b=false;p.run=1}G.pax[b].push(...G.pax[a]);G.pax[a]=[];ban('Platform change!',`Everyone on ${a+1}, run to ${b+1}`)},
  dog(){G.dog={x:200,y:bottom()+16,tx:200,ty:300,t:15,w:0,f:0};ban('A lost puppy!','Tap it and everyone cheers up')},
  power(){G.dark=true;G.bus=0;ban('Power cut!','Signals stay red until the fuse is reset')}};
function nextDay(){if(G.day>2&&!G.lates)award('calm');G.lates=0;G.day++;arcHere(G.day);if(G.day>=10){award('day10');if(mapId==='harbor')award('sea10')}if(G.day>=20)award('day20');G.d0={s:G.score,r:G.riders};const f=day(G.day);G.clock=DAYLEN;G.el=0;G.grow=0;G.pat=Math.min(6,G.pat+1.5);{const e=G.tw==='dogs'?['dog','dog',...f.ev.slice(0,1)]:G.tw==='dark'?['power',...f.ev.filter(k=>k!=='power').slice(0,1),'power']:G.tw==='game'?['concert',...f.ev.filter(k=>k!=='concert').slice(0,1),'concert']:f.ev;G.ev=e.map((k,i)=>({k,at:7+i*(27/e.length)}))}}
function rider(s,o){G.pax[s].push({id:G.id++,x:200+rnd(-165,165),y:834+rnd(-5,7),b:false,h:Math.floor(rnd(0,24)),...o})}

// The game waits the first time a choice comes up.
function lesson(){if(G.demo||G.dev&&!dv.teach)return null;if(!learned.go){const t=G.trains.find(t=>t.st==='stop'&&!t.jam&&t.n>=4&&!G.pax[t.r].some(p=>p.b));if(t)return{k:'go',s:t.r,L:['Tap the train to send it off.','The fuller it is, the more it pays.']}}
  if(!learned.route&&G.np>1&&G.sw===null&&first()?.d>HOLD-150)return{k:'route',L:['Where should this train go?','Tap the platform that needs it most.']};if(!learned.join&&G.day>=JOINDAY&&learned.route&&G.sw===null&&!G.dark&&first()?.d>HOLD-60){const s=PL.findIndex((_,s)=>s<G.np&&joinable(s)&&leftover(s)>=6);if(s>=0)return{k:'join',s,L:['Big crowd! Send this train there too.','The two will join into one long train.']}}return null}

function step(real){const les=lesson();let dt=les?0:real;G.t+=real;G.clock-=dt;G.el+=dt;
  // growth: the view eases out while the track is laid, then the platform lands
  if(G.next1&&G.el>=1.2){const k=G.next1;G.next1=null;if(k.startsWith('up:')){const q=k.slice(3),b=G.built.find(b=>b.k===q),p=plot(b.n);G.up[q]=1;b.o=.03;puff(p.x,p.y-30,30,['#ffc93c','#fff4dc','#f0a315'],180);snd('plop');buzz(35);award('grand');ban(`${UPS[q][0]} expanded`,PERK[q][0].toUpperCase()+PERK[q].slice(1))}else if(k==='platform'){keepU();U.home=true;G.grow=.01}else{keepU();U.home=true;G.plan={k,t:0,n:G.next1n??freePlot(k)};G.next1n=null;snd('fix')}}
  if(G.grow&&G.el>=G.grow){G.grow=0;G.plan={r:G.np,t:0};keepU();U.home=true;snd('fix')}
  if(G.plan?.k&&(G.plan.t+=dt)>=3){const{k,n}=G.plan,p=plot(n);G.plan=null;G.built.push({k,n,o:0});puff(p.x,p.y-20,26,['#fff4dc','#ffc93c','#e8432e'],170);snd('plop');buzz(35);const pl=palsAt(k,n);if(pl.length){ban(`${UPS[k][0]} and ${UPS[pl[0].k][0].toLowerCase()} are friends`,`${UPS[k][0]}: ${PERK[k]}. ${UPS[pl[0].k][0]}: ${PERK[pl[0].k]}`);award('pals');for(const b of pl)b.o=.05;if(G.built.reduce((a,b)=>a+palsAt(b.k,b.n).length,0)>=8)award('friends4');if([...pl,{k}].some(b=>palsAt(b.k,b.n??n).length>1))award('pal2')}else ban(UPS[k][0]+' is open',UPS[k][1].split('. ')[0].replace(/\.$/,''));if(G.built.length>=Object.keys(UPS).length)award('all12');
    if(k==='staff')hire()}
  for(const b of G.built)b.o=Math.min(9,b.o+real);
  if(has('garden'))G.pat=Math.min(6,G.pat+.035*(1+.5*lvl('garden'))*dt);
  if(has('cafe')&&(G.cafe+=dt)>4){G.cafe=0;const n=Math.round((2+Math.floor(G.pax.flat().length/3))*(1+.5*lvl('cafe'))),p=spot('cafe');G.score+=n;say('+'+n,p.x,p.y-78,'#8a4b00')}
  if(has('bus')){const v=G.bv??={x:900,s:0},gone=-(spot('bus').x-view.a)-420;G.coach-=dt;if(v.s===0&&G.coach<4){v.s=1;v.x=Math.max(620,view.b-spot('bus').x+160)}if(v.s===1)v.x=Math.max(0,v.x-Math.max(26,Math.min(330,v.x*1.500))*dt);if(v.s===2&&!G.outs.length){v.v=Math.min(340,(v.v||0)+170*dt);v.x-=v.v*dt;if(v.x<gone){v.s=0;v.v=0}}}
  if(has('bus')&&G.coach<=0&&G.bv.s===1&&G.bv.x<=1){const c=G.pax.map((P,i)=>[P.length,i]).sort((a,b)=>b[0]-a[0])[0][1];if(G.pax[c].length<6)G.coach=2;else{G.coach=17/(1+.3*lvl('bus'));const go=G.pax[c].filter(p=>!p.b&&!p.bag&&p.y<570).slice(-6);G.pax[c]=G.pax[c].filter(p=>!go.includes(p));for(const p of go)G.outs.push({x:p.x,y:p.y,h:p.h,s:c});G.score+=go.length;G.riders+=go.length;if(go.length)say('Bus!',PL[c].mid,400,PLUM);G.bv.s=2}}
  if(G.outs.length){const q=spot('bus');G.outs=G.outs.filter(p=>{const lane=q.y+12,[ax,ay]=p.y<570?steer(p,200,562).map((v,i)=>i&&Math.abs(p.x-200)<12&&p.y>=546?576:v):Math.abs(p.y-lane)>3&&Math.abs(p.x-q.x)>8?[200,lane]:[q.x,lane],l=Math.hypot(ax-p.x,ay-p.y),m=175*dt;p.f=Math.abs(ax-p.x)>Math.abs(ay-p.y)?(ax<p.x?2:3):ay<p.y?1:0;if(l<=m){p.x=ax;p.y=ay}else{p.x+=(ax-p.x)/l*m;p.y+=(ay-p.y)/l*m}return Math.abs(p.x-q.x)>4||Math.abs(p.y-lane)>4})}
  if(G.plan&&!G.plan.k&&(G.plan.t+=dt)>=BUILD){const r=G.plan.r,p=PL[r];G.plan=null;G.np=r+1;G.open[r]=0;if(r===1)G.sw=null;buzz(35);if(G.np>=PL.length)award('p7');puff(p.mid,300,16,['#fff4dc','#e3cfae'],190);puff(p.mid,520,16,['#fff4dc','#e3cfae'],190);snd('plop');ban(`Platform ${r+1} is open`,'People are already on their way');for(let i=0;i<4;i++)rider(r,{run:1})}
  G.open=G.open.map(o=>Math.min(9,o+real));
  if(G.ev.length&&G.el>=G.ev[0].at&&!G.dark&&!G.plan)EVENTS[G.ev.shift().k]();
  if(G.ban&&(G.ban.t+=real)>(G.ban.st?3:4))G.ban=null;if(!G.ban&&G.nq.length&&!G.plan&&!G.rush){G.nq.sort((a,b)=>(b.tip||0)-(a.tip||0));G.ban=G.nq.shift();snd(G.ban.tip?'in':'win')}
  if(G.bus>0){G.bus=Math.max(0,G.bus-dt);G.pat=Math.min(6,G.pat+.1*dt)}
  if(G.rush&&(G.rush.t-=dt)<=0){G.rush.t=.25;rider(G.rush.c,{run:1});if(--G.rush.n<=0)G.rush=null}
  if(G.dog){const q=G.dog;q.t-=dt;const out=q.t<=0||q.ok,[ax,ay]=out?(q.y>570?[200,bottom()+30]:steer(q,200,562).map((v,i)=>i&&Math.abs(q.x-200)<10&&q.y>540?580:v)):steer(q,q.tx,q.ty),l=Math.hypot(ax-q.x,ay-q.y),m=(q.ok?210:135)*dt;
    if((q.w-=dt)<=0){if(l<=m){q.x=ax;q.y=ay;if(!out&&ax===q.tx&&ay===q.ty){q.w=rnd(.3,1.1);const I=ISL[PL[any()].is];q.tx=rnd(I.a+20,I.b-20);q.ty=rnd(240,520)}}else{q.left=ax<q.x;q.x+=(ax-q.x)/l*m;q.y+=(ay-q.y)/l*m;q.f+=dt*16}}
    if(out&&q.y>bottom()+20)G.dog=null}
  if(mapId==='harbor'&&!G.demo||mapId==='harbor'&&G.demo){const y=G.fy;if(!y){if((G.fn-=dt)<=0&&G.day>1&&!G.plan&&G.clock>6){G.fy={t:0,c:any(),n:Math.min(16,7+G.day),up:0};snd('horn');if(!learned.ferry&&!G.demo){know('ferry');ban('A ferry is coming in',`Its sign says platform ${G.fy.c+1}, so get a train ready`)}}}
    else{y.t+=dt;if(y.t>9&&y.n>0&&(y.up-=dt)<=0){y.up=.26;y.n--;rider(y.c,{x:-100+rnd(-8,8),y:558,run:1})}if(y.t>18){G.fy=null;G.fn=rnd(17,25);G.ferries++;if(G.ferries>=5)award('sea5')}}}
  // timetable
  G.next-=dt;if(G.next<=0&&!G.trains.some(t=>t.r===null&&t.d<LEN+12)){if(G.tw==='fast')G.exp=true;G.trains.push({x:G.exp,d:G.t<2?(G.demo?0:480):G.np<3?250:0,r:null,st:'in',v:(92+Math.min(6,G.day)*7)*(G.exp?1.25:1),n:0,jam:false,bt:0,wait:0});G.exp=false;G.next=Math.max(4.6,(G.day<3?7.2:8.6)-.16*G.day)/(.76+.12*G.np)/(1+.08*lvl('works'))*(G.tw==='short'?.74:1);snd('in')}
  // riders: some platforms are busier than others, and it shifts
  if((G.ht-=dt)<=0){G.ht=14;G.heat=PL.map(()=>rnd(.35,1.8))}
  const pick=()=>{let q=Math.random()*G.heat.slice(0,G.np).reduce((a,b)=>a+b,0);for(let s=0;s<G.np;s++)if((q-=G.heat[s])<=0)return s;return 0};
  if((G.pt-=dt)<=0){const s=pick(),n=1+Math.floor(Math.random()*3);G.pt=rnd(1.5,3.6)*(mapId==='harbor'?1.3:1)/(G.day<3&&G.tw!=='short'?1.22:G.tw==='short'?.7:1)/(BAL.r0+BAL.r1*Math.min(4,G.day)+BAL.r2*Math.max(0,G.day-4)+BAL.r3*Math.max(0,G.day-11)**2);for(let i=0;i<n;i++)if(G.pax[s].length<24)rider(s)}
  if((G.day>1||G.tw==='bags')&&(G.lt-=dt)<=0){G.lt=rnd(9,15)*(has('hotel')?.6:1)*(G.tw==='bags'?.38:1);const s=pick();G.pax[s].unshift({id:G.id++,x:200+rnd(-120,120),y:836,b:false,bag:1,h:Math.floor(rnd(0,24))});if(!learned.staff){know('staff');tip('Heavy bags count as 3 riders','Your staff will help carry them')}}
  if((G.st-=dt*1)<=0){G.st=rnd(18,30);if(G.day>1)G.spill[any()]=1}
  // trains
  let leak=0,k0=0,k1=0;const inb=G.trains.filter(t=>t.r===null).sort((a,b)=>b.d-a.d);if(G.np===1)G.sw=0;
  for(const t of G.trains){t.held='';
    if(t.r===null){const i=inb.indexOf(t),front=i===0,go=front&&G.sw!==null&&free(G.sw)&&!G.dark,nd=t.d+t.v*dt;
      if(front&&nd>=HOLD&&go){t.d=nd;if(t.d>=FORK){t.r=G.sw;G.sw=null}}
      else{const lim=front?(t.d>HOLD?FORK-1:HOLD):inb[i-1].d-LEN-8;t.d=Math.max(t.d,Math.min(nd,lim));if(front&&t.d>=HOLD-1){t.held=G.dark?'dark':G.sw===null?'ask':'busy';leak+=.1;k0+=.1}}}
    else if(t.st==='in'){const o=G.trains.find(q=>q!==t&&q.r===t.r&&q.st==='stop'),E=STOPS[t.r]-(o?LEN+6:0);t.d=Math.max(t.d,Math.min(E,t.d+Math.min(t.v*1.25,(E-t.d)*1.8+14)*dt));
      // a second train sent to the same platform couples up behind the first
      if(o){if(t.d>=E-1.5){o.j=1;o.wait=0;o.x=o.x&&t.x;t.gone=1;const q=at(t.r,t.d+3);puff(q.x,q.y,14,['#ffc93c','#fff4dc'],120);say('Joined up!',PL[t.r].tx,330,'#176b3a');snd('clunk');buzz(25)}continue}
      if(t.d>=STOPS[t.r]-1){t.st='stop';t.wait=0;t.jam=!t.x&&G.day>3&&!has('works')&&Math.random()<.25;if(t.jam)say('Door jam!',PL[t.r].mid,300,PLUM)}}
    else if(t.st==='go'){t.v=Math.min(300,t.v+190*dt);t.d+=t.v*dt}
    else{const P=G.pax[t.r],was=t.wait,D=due(t);t.bt-=dt;t.wait+=dt;if(was<D&&t.wait>=D){G.lates++;if(!learned.late&&!G.demo){know('late');tip('That train is running late','Late trains wear out patience until they go')}say('Late',PL[t.r].tx,300,'#b3200f');snd('late')}
      if(t.wait>D){const q=.05+.035*(t.wait-D);leak+=q;k1+=q}
      if(!t.jam&&!G.spill[t.r]&&t.bt<=0&&t.n+P.filter(p=>p.b).length<capOf(t)){const p=P.find(p=>!p.b);if(p){p.b=true;t.bt=(G.bus>0?.9:.28)*(t.j?.6:1)}}
      if(has('box')&&!t.jam&&(t.wait>=D-.1||t.n>=capOf(t)))leave(t)}}
  for(let s=0;s<G.np;s++){const o=G.pax[s].length-room();if(o>0&&!learned.crowd&&!G.demo&&G.np>1){know('crowd');tip(`Platform ${s+1} is crowded`,'Crowds wear out patience fastest. Send a train there')}if(o>0)leak+=BAL.c0+BAL.c1*Math.min(o,8)}
  {const q=(BAL.l0+BAL.l1*G.day)*dt;G.why.wait+=k0*q;G.why.late+=k1*q;G.why.crowd+=(leak-k0-k1)*q}leak*=(BAL.l0+BAL.l1*G.day)*(G.daily?BAL.day:1);G.leak=leak;if(dt&&leak)G.pat=Math.max(0,G.pat-leak*dt);G.trains=G.trains.filter(t=>!t.gone&&(t.r===null||t.d<ENDS[t.r]));
  if(G.dev&&dv.god)G.pat=6;
  if(G.pat<=0){G.mode='over';snd('bad');if(G.daily)closeDaily();else if(!G.dev&&G.score>bestOf(mapId)){G.rec=true;best=Math.max(best,G.score);try{horse.storage[MAP().best]=G.score}catch{}}setTimeout(show,900);return}
  // people
  G.pax.forEach((P,s)=>{const t=docked(s),L=PL[s];G.pax[s]=P.filter((p,i)=>{if(!t)p.b=false;i%=18;const gx=L.is?L.mid+(i%3-1)*19:200+(s?1:-1)*(16+i%3*20),X=p.b?L.door:gx,y=p.b?364:412+Math.floor(i/3)*23,[ax,ay]=steer(p,X,y),dx=ax-p.x,dy=ay-p.y,l=Math.hypot(dx,dy),m=(p.y>582?200:p.bag&&!p.help&&p.y<570?30:p.b||p.run||p.help?170:110)*(has('walkway')?1.6+.3*lvl('walkway'):1)*dt;
    p.mv=l>1.5;if(p.mv)p.f=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?2:3):dy<0?1:0;else p.f=0;
    if(l<=m){p.x=ax;p.y=ay;if(ax===X&&ay===y){p.run=0;if(p.b){t.n=Math.min(capOf(t),t.n+(p.bag?bagN():1));snd('pop',(t.n-1)%cap()+1);if(p.bag)say('+'+bagN(),L.door,370,'#176b3a');return false}}}else{p.x+=dx/l*m;p.y+=dy/l*m}return true})});
  // staff
  dt=real;const J=jobs(),claimed=()=>new Set(G.w.map(w=>w.o?.id).filter(Boolean));
  G.w.forEach((w,i)=>{const K=[['KeyA','KeyD','KeyW','KeyS','KeyF'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']][i],on=k=>K&&keys[K[k]]?1:0;
    let dx=on(1)-on(0),dy=on(3)-on(2),sp=180*(1+.25*lvl('staff')),work=null;const act=on(4);if(dx||dy||act){w.k=2.5;w.o=null}else w.k=Math.max(0,w.k-dt);if(!act)w.lock=false;
    if(!w.o&&!w.k){const c=claimed(),j=J.filter(j=>j.k!=='bus'&&!c.has(j.id)).sort((a,b)=>trip(w,a)-(a.k==='fuse'?900:0)-trip(w,b)+(b.k==='fuse'?900:0))[0];if(j)w.o={id:j.id}}
    if(w.o){const j=w.o.id?J.find(j=>j.id===w.o.id):w.o;if(!j)w.o=null;else{const[sx,sy]=steer(w,j.x,j.y),far=sx!==j.x||sy!==j.y,l=Math.hypot(sx-w.x,sy-w.y);
      if(!far&&l<(j.k==='bag'?20:9)){dx=dy=0;if(w.o.id)work=j;else w.o=null}else{dx=(sx-w.x)/(l||1);dy=(sy-w.y)/(l||1);if(!far)sp=Math.min(sp,l*9+25)}}}
    else if(act&&!w.lock){let bd=44;const goes=PL.slice(0,G.np).map((p,s)=>({id:'go'+s,k:'go',s,x:p.mid,y:364,t:.35})).filter(j=>docked(j.s)&&!docked(j.s).jam);for(const j of[...J,...goes]){const l=Math.hypot(j.x-w.x,j.y-w.y);if(l<bd){bd=l;work=j}}}
    const m=Math.hypot(dx,dy)||1,e=1-Math.exp(-dt*(22));w.vx+=(dx/m*sp-w.vx)*e;w.vy+=(dy/m*sp-w.vy)*e;walk(w,w.x+w.vx*dt,w.y+w.vy*dt);w.f+=Math.hypot(w.vx,w.vy)*dt/9;
    w.work=!!work;if(work){G.prog[work.id]=(G.prog[work.id]||0)+dt/work.t;if(G.prog[work.id]>=1){finish(work);w.lock=true;w.o=null}}});
  G.fl.forEach(f=>f.t+=dt);G.fl=G.fl.filter(f=>f.t<1.3);
  if(G.clock<=0&&!G.plan&&G.daily&&G.day>=DAILY){G.mode='over';G.won=true;closeDaily();snd('win');buzz(40);setTimeout(show,500);return}
  if(G.clock<=0&&!G.plan){G.mode='pick';const l=Object.keys(UPS).filter(u=>!has(u)&&spots(u).length&&!(u==='works'&&G.day<3)).sort(()=>Math.random()-.5);{const e=G.built.filter(b=>!G.up[b.k]).map(b=>'up:'+b.k).sort(()=>Math.random()-.5);G.offer=[...(G.np<PL.length?['platform']:[]),...l].slice(0,3);if(G.day>5&&G.offer.length===3&&e.length&&Math.random()<.55)G.offer[2]=e.pop();while(G.offer.length<3&&e.length)G.offer.push(e.pop());if(!G.daily){if(G.day===1)G.offer=['cafe','garden','platform'];else if(G.day===2&&G.built[0]&&!G.offer.some(u=>PALS[u]?.some(has)))G.offer[G.offer.length-1]=PALS[G.built[0].k].find(k=>!has(k)&&spots(k).length)||G.offer[G.offer.length-1]}}snd('win');show()}
}
function route(s){if(s>=G.np||G.np<2)return;G.sw=s;know('route');if(joinable(s))know('join');else if(lesson()?.k==='join')know('join');snd('sw');buzz(8)}

// ---- camera: fits the station, plus the player's own zoom and pan
const view={a:10,b:340},U={z:1,x:0,y:0,home:false};let S=1,cx=200,cy=300,cw=1,ch=1,floor=772,ceil=0,pt=0,dl=4,dr=312,padT=78,padB=10;
const low=()=>zoneUsed(1)?918:776,high=()=>zoneUsed(2)?-112:0;
// before a build pulls the camera out, remember the player's own zoom and spot so it can ease back afterwards
const keepU=()=>{if(!U.back&&!U.home&&U.z>1.001)U.back={s:S,x:cx,y:cy,w:0}};
function camera(dt){const to=VIEW[(G.plan&&!G.plan.k?G.plan.r+1:G.np)-1],e=calm?1:1-Math.exp(-dt*1.1);view.a+=(to[0]-view.a)*e;view.b+=(to[1]-view.b)*e;floor+=(low()-floor)*e;ceil+=(high()-ceil)*e;pt+=((G.mode==='place'&&ZONE[G.placing]===2?86:0)-pt)*Math.min(1,e*4);if(Math.abs(low()-floor)<.4)floor=low();if(Math.abs(high()-ceil)<.4)ceil=high();if(pt<.4)pt=0;{const[a,b]=deckEnds();dl+=(a-dl)*e*1.4;dr+=(b-dr)*e*1.4;if(Math.abs(a-dl)<.4)dl=a;if(Math.abs(b-dr)<.4)dr=b}if(Math.abs(to[0]-view.a)<.4)view.a=to[0];if(Math.abs(to[1]-view.b)<.4)view.b=to[1];
  if(U.home){const q=1-Math.exp(-dt*1.6);U.z+=(1-U.z)*q;U.x*=1-q;U.y*=1-q;if(U.z<1.01){U.z=1;U.x=U.y=0;U.home=false}}
  const T0=padT+pt,hh=ch-T0-padB,H=floor-ceil,K=Math.min((cw-10)/(view.b-view.a),hh/(H+5)),vh=hh/K,by=vh<=H+155?floor-vh/2:(floor+ceil-155)/2+Math.min(90,(vh-H-155)/6);
  if(U.back&&!U.home){const r=U.back;if(G.plan||G.grow||G.next1||G.mode==='place'||G.mode==='pick')r.w=0;else if((r.w+=dt)>=.8){const z=clamp(r.s/K,1,3.5),s=K*z,ax=Math.max(0,(cw/K-cw/s)/2),ay=(vh-hh/s)/2,tx=clamp(r.x-(view.a+view.b)/2,-ax,ax),ty=clamp(r.y-by-(padB-T0)/2/s,-ay,ay),q=calm?1:1-Math.exp(-dt*1.6);U.z+=(z-U.z)*q;U.x+=(tx-U.x)*q;U.y+=(ty-U.y)*q;if(Math.abs(z-U.z)<.01&&Math.abs(tx-U.x)<.5&&Math.abs(ty-U.y)<.5){U.z=z;U.x=tx;U.y=ty;U.back=null}}}
  S=K*U.z;const mx=Math.max(0,(cw/K-cw/S)/2),my=(vh-hh/S)/2;U.x=clamp(U.x,-mx,mx);U.y=clamp(U.y,-my,my);cx=(view.a+view.b)/2+U.x;
  cy=by+U.y+(padB-T0)/2/S}
const world=(px,py)=>[(px-cw/2)/S+cx,(py-ch/2)/S+cy];
function zoom(f,px=cw/2,py=ch/2){const[a,b]=world(px,py);U.home=false;U.back=null;U.z=clamp(U.z*f,1,3.5);camera(0);const[c,d]=world(px,py);U.x+=a-c;U.y+=b-d;camera(0)}
const ui=()=>clamp(.95/S,.75,1.5);

// ---- input: a tap acts, a drag pans, two fingers zoom
const keys={},pts=new Map();let moved=0,pinch=0;
// the Join pill sits right above a docked train, so a tap anywhere near it joins and never sends the train off
const joinSeen=[],joinHit=(s,X,y,z,pad)=>performance.now()-(joinSeen[s]??-1e9)<400&&G.sw===null&&joinable(s)&&Math.abs(X-PL[s].tx)<40*z+pad&&y>180-27*z-pad&&y<180+101*z+pad;
const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
cv.addEventListener('pointerdown',e=>{if(!pts.size)moved=0;pts.set(e.pointerId,pos(e));if(pts.size>1)moved=99;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=pos(e);if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>12){U.home=false;U.back=null;U.x-=(n[0]-o[0])/S;U.y-=(n[1]-o[1])/S;camera(0)}pts.set(e.pointerId,n);return}
  const other=[...pts].find(([k])=>k!==e.pointerId)[1],mid=q=>[(q[0]+other[0])/2,(q[1]+other[1])/2],a=mid(o),b=mid(n);pts.set(e.pointerId,n);U.x-=(b[0]-a[0])/S;U.y-=(b[1]-a[1])/S;zoom(Math.hypot(n[0]-other[0],n[1]-other[1])/Math.max(20,Math.hypot(o[0]-other[0],o[1]-other[1])),b[0],b[1])});
const up=e=>{const had=pts.delete(e.pointerId);if(had&&e.type==='pointerup'&&moved<=12&&!pts.size)tap(...world(...pos(e)))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0022),...pos(e))},{passive:false});
function hello(b){b.o=.04;const p=plot(b.n);if(b.k==='garden'){award('duck');snd('quack');say('Quack!',p.x,p.y-64,'#176b3a')}else snd('pop',4+b.n%7);puff(p.x,p.y-40,7,['#ffc93c','#fff4dc'],90)}
function tap(X,y){const z=ui(),pad=8/S;
  if(G.mode==='place'){let n=null,bd=60;for(const q of spots(G.placing)){const p=plot(q),l=Math.hypot(p.x-X,(p.y-32)-y);if(l<bd+pad){bd=l;n=q}}if(n!==null){const k=G.placing;G.placing=null;G.next1n=n;G.mode='play';nextDay();G.next1=k;snd('sw');buzz(15);show()}return}
  if(G.mode!=='play')return;
  if(G.dog&&!G.dog.ok&&Math.hypot(G.dog.x-X,G.dog.y-6-y)<26+pad*2){G.dog.ok=1;G.dog.w=.7;G.pat=Math.min(6,G.pat+1);award('dog');snd('woof');buzz(25);say('Good dog!',G.dog.x,G.dog.y-36,'#176b3a');puff(G.dog.x,G.dog.y-14,12,['#e8305a','#fff4dc'],110);return}
  for(let s=0;s<G.np;s++)if(joinHit(s,X,y,z,pad))return route(s);
  // every other target is the box it is drawn in, grown to at least a fingertip (44pt). When boxes overlap, as they do when the
  // view zooms out for many platforms, the tap goes to the box it is nearest, so it never picks a neighbor's train or a chore
  const mn=22/S;let tg=null,td=1e9;const box=(cx,cy,hw,hh,f,m=mn)=>{const dx=Math.max(0,Math.abs(X-cx)-hw),dy=Math.max(0,Math.abs(y-cy)-hh);if(dx>Math.max(pad,m-hw)||dy>Math.max(pad,m-hh))return;const d=Math.hypot(dx,dy);if(d<td){td=d;tg=f}};
  for(let s=0;s<G.np;s++){const t=docked(s),X0=PL[s].tx;if(t&&!t.jam){box(X0,500,46*z,22*z,()=>leave(t));if(t.wait>1)box(X0,371,26,109,()=>leave(t))}box(X0,180+9*z,27*z,36*z,()=>route(s))}
  for(const q of jobs())box(q.tx,q.ty,19.5*z,13.7*z,()=>{const w=G.w.find(w=>w.o?.id===q.id);if(w){w.o.mine=1;return}const v=G.w.filter(w=>!w.o?.mine).sort((a,b)=>trip(a,q)-trip(b,q))[0]||G.w[0];v.o={id:q.id,mine:1}},Math.max(mn,24*z+pad));
  for(const b of G.built){const p=plot(b.n);box(p.x,p.y-34,44,42,()=>hello(b),0)}
  if(tg)return tg();
  if(y<205||y>545)return;for(let s=0;s<G.np;s++){const p=PL[s],I=ISL[p.is];if(Math.abs(X-p.tx)<36||(p.is?X>=I.a&&X<=I.b:s===(X<200?0:1)&&X>=I.a&&X<=I.b))return route(s)}}
addEventListener('keydown',e=>{if(G.mode!=='play'||e.metaKey||e.ctrlKey)return;if(/^Digit[1-7]$/.test(e.code)&&!e.repeat)route(+e.code[5]-1);if(/^(Arrow|Key[WASDF]$|Enter)/.test(e.code)){keys[e.code]=true;if(e.target===document.body||/^Arrow/.test(e.code))e.preventDefault()}if(e.code==='Escape'||e.code==='KeyP')pause();if(e.key==='+'||e.key==='=')zoom(1.3);if(e.key==='-')zoom(1/1.3)});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;pts.clear()});

// ---- drawing
function rr(X,y,w,h,r,c){x.fillStyle=c;x.beginPath();x.roundRect(X,y,w,h,r);x.fill()}
function dot(X,y,r,c){x.fillStyle=c;x.beginPath();x.arc(X,y,r,0,7);x.fill()}
function txt(s,X,y,z,c,w=900){x.font=`${w} ${z}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,X,y)}
const laid={};
function rails(r,f){const key=mapId+r+'|'+f;if(f===1&&laid[key])return laid[key];const p=[new Path2D,new Path2D,new Path2D],n=Math.floor(routes[r].length*f);for(let i=r&&FORK/4-2|0;i<n;i++){const q=at(r,i*4);[0,-14,14].forEach((o,k)=>p[k].lineTo(q.x-Math.sin(q.a)*o,q.y+Math.cos(q.a)*o))}if(f===1)laid[key]=p;return p}
function track(r,f=1){const p=rails(r,f);x.lineCap='butt';x.lineJoin='round';x.strokeStyle='#1a0c2026';x.lineWidth=62;x.stroke(p[0]);x.strokeStyle=mix(LK().g,LK().need===2?.42:-.24);x.lineWidth=56;x.stroke(p[0]);x.strokeStyle=LK().tie;x.lineWidth=46;x.setLineDash([6,10]);x.stroke(p[0]);x.setLineDash([]);x.strokeStyle=LK().rail;x.lineWidth=4;x.stroke(p[1]);x.stroke(p[2])}
// Sprites: small things are painted once at screen resolution and then stamped.
const SP=new Map();let spR=0,tick=0,spPx=0;const SPMAX=11e6,spDrop=k=>{const q=SP.get(k);spPx-=q.c.width*q.c.height;q.c.width=q.c.height=0;SP.delete(k)};
function sprite(key,w,h,ox,oy,paint,every=0){const R=Math.min(6,Math.max(1,Math.ceil(S*(cv.width/cw||1)*4)/4));if(R!==spR){for(const k of[...SP.keys()])spDrop(k);spR=R}
  let q=SP.get(key);const stale=q&&every&&tick-q.p>=every;if(!q||stale){if(!q){q={c:document.createElement('canvas')};q.c.width=Math.ceil(w*R);q.c.height=Math.ceil(h*R);spPx+=q.c.width*q.c.height;for(const k of SP.keys()){if(spPx<=SPMAX||SP.get(k).u===tick)break;spDrop(k)}SP.set(key,q)}q.p=tick;const old=x;x=q.c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,q.c.width,q.c.height);x.setTransform(R,0,0,R,ox*R,oy*R);paint();x=old}
  if(q.u!==tick){q.u=tick;SP.delete(key);SP.set(key,q)}x.drawImage(q.c,-ox,-oy,q.c.width/R,q.c.height/R)}
// Layers: scenery that isn't changing is kept as one picture.
const LAY={};function layer(name,key,paint){const L=LAY[name]??={c:document.createElement('canvas')};if(L.key!==key){if(L.last!==key){L.last=key;return paint()}L.key=key;if(L.c.width!==cv.width||L.c.height!==cv.height){L.c.width=cv.width;L.c.height=cv.height}const old=x,m=x.getTransform();x=L.c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,L.c.width,L.c.height);x.setTransform(m);paint();x=old}
  x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(L.c,0,0);x.restore()}
// ---- drawing helpers. Light always comes from the top left.
const mixMemo={};function mix(c,k){const id=c+k;if(mixMemo[id])return mixMemo[id];const n=parseInt(c.slice(1),16),t=k<0?0:255,a=Math.abs(k),f=v=>Math.round(v+(t-v)*a);return mixMemo[id]='#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
function grad(x0,y0,x1,y1,...cs){const g=x.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g}
function poly(c,...p){x.fillStyle=c;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()}
function oval(X,y,a,b,c){x.fillStyle=c;x.beginPath();x.ellipse(X,y,a,b,0,0,7);x.fill()}
function stroke(c,w,...p){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}

// ---- people. Twenty-four looks from skin, hair, clothes and what they carry.
const SKIN=['#f7d3b3','#ecb98f','#cd9166','#a86d47','#7f4d30','#5f3824'],HAIR=['#2b1b19','#4d2c1e','#7d4727','#c98f3e','#9a979e','#b84a30'],LEGS=['#2f3452','#4c3b34','#5a5e6b','#24464d','#6b4a5e'];
function person0(c,v,k,mv,dir,big){const sk=SKIN[v*5%6],st=big?5:v%12,hr=st===11?HAIR[4]:HAIR[v*7%6===4?0:v*7%6],lg=big?'#262b47':LEGS[v%5],ex=big?-1:v*5%7,sw=mv?[1,0,-1,0][k]:0,coat=big?'#2f3860':c;x.save();x.scale(big?1.28:1.02,big?1.28:1.02);
  oval(1.5,10.5,8.5,3,'#1a0c2038');x.translate(0,mv&&k%2?-1.1:0);
  // legs and shoes
  const leg=(X,dy)=>{rr(X-2.2,3,4.4,7+dy,1.6,lg);rr(X-2.6,8.6+dy,5.4,2.7,1.3,'#1d1524')};if(dir===2){leg(sw*3.2,sw>0?0:-.6);leg(-sw*3.2+.4,sw<0?0:-.6)}else{leg(-2.9,sw>0?-1.8:0);leg(2.9,sw<0?-1.8:0)}
  if(ex===2&&dir!==1)rr(-8,-5,16,11,4,'#7b3f1d');
  // arms behind, body, arms in front
  const arm=(X,a)=>{x.save();x.translate(X,-3.4);x.rotate(a);rr(-1.9,0,3.9,8.4,1.9,mix(coat,-.2));dot(0,8.8,1.75,sk);x.restore()};if(dir===2)arm(.5,-sw*.75);else{arm(-6.3,.16+sw*.42);arm(6.3,-.16+sw*.42)}
  const W=dir===2?9.6:12.8;x.fillStyle=grad(-W/2,-6,W/2,7,mix(coat,.24),coat,mix(coat,-.24));x.beginPath();x.roundRect(-W/2,-5.8,W,13.4,[5.5,5.5,3.2,3.2]);x.fill();
  if(big){rr(-W/2,-4.6,W,10.4,3,c);rr(-W/2,-.6,W,2.2,0,'#fff3b0');if(dir!==2){rr(-4.4,-4.6,1.9,10.4,0,'#fff3b0');rr(2.5,-4.6,1.9,10.4,0,'#fff3b0')}}
  else if(dir!==1){stroke(mix(coat,-.32),.8,dir===2?-3:0,-3.5,dir===2?-3:0,6.6);if(ex===5){poly('#fff',-2.6,-5.6,2.6,-5.6,0,-1.6);poly(mix(coat,-.4),-.9,-4.8,.9,-4.8,0,.6)}}
  if(ex===1){rr(-4.7,-6.6,9.4,3.6,1.8,'#ffc93c');rr(dir===2?0:1.8,-4.4,3,6,1.3,'#f0a818')}
  if(dir===2)arm(-.2,sw*.75);if(ex===2&&dir===1){rr(-5.6,-5,11.2,11.4,3.6,'#a65a2c');rr(-3.6,-.4,7.2,5,1.8,'#7b3f1d')}if(ex===6)rr(6.4,2.6,6,6.6,1.4,'#f4e2c0');
  // head
  rr(-1.9,-8,3.8,3.6,1.4,mix(sk,-.16));if(dir!==1&&(st===4||st===8))oval(st===8&&dir===2?6:0,-8.6,st===8?3.2:7.4,st===8?6:7.6,hr);
  x.fillStyle=grad(-5,-17,5,-6,mix(sk,.16),sk,mix(sk,-.12));x.beginPath();x.ellipse(0,-11.6,6.1,6.4,0,0,7);x.fill();const F=dir===2?-2.3:0;
  if(dir!==1){if(dir===0){dot(-6,-11.2,1.3,sk);dot(6,-11.2,1.3,mix(sk,-.12))}else dot(1.4,-11.2,1.3,mix(sk,-.14));oval(F-2.3,-11.2,.95,1.25,'#2a1626');if(dir===0)oval(2.3,-11.2,.95,1.25,'#2a1626');else oval(F+1.4,-11.2,.85,1.2,'#2a1626');
    x.globalAlpha=.3;dot(F-3.6,-9,1.3,'#e8503a');if(dir===0)dot(3.6,-9,1.3,'#e8503a');x.globalAlpha=1;x.strokeStyle=mix(sk,-.5);x.lineWidth=.8;x.lineCap='round';x.beginPath();x.arc(F,-9.4,1.5,.25*Math.PI,.75*Math.PI);x.stroke();if(ex===3){x.strokeStyle='#2a1626';x.lineWidth=.7;x.beginPath();x.arc(F-2.4,-11.2,1.9,0,7);x.moveTo(F+4.2,-11.2);x.arc(F+2.3,-11.2,1.9,0,7);x.stroke()}
    if(st===7){x.fillStyle=hr;x.beginPath();x.arc(F*.5,-10.4,5.6,.12*Math.PI,.88*Math.PI);x.fill();x.fillStyle=mix(sk,-.35);rr(F-1.3,-8.6,2.6,1,.5,mix(sk,-.45))}}
  hairdo(st,hr,dir,c,big,v);if(ex===4&&st!==5&&st!==9){x.strokeStyle='#24202e';x.lineWidth=1.5;x.beginPath();x.arc(0,-12,7.1,1.1*Math.PI,1.9*Math.PI);x.stroke();rr(-8.2,-13,2.7,4.8,1.3,'#e8432e');rr(5.500,-13,2.7,4.8,1.3,'#e8432e')}x.restore()}
function hairdo(st,h,dir,c,big,v){const top=(a=1.03,b=1.97,r=6.9,y=-12.4)=>{x.fillStyle=h;x.beginPath();x.arc(0,y,r,a*Math.PI,b*Math.PI);x.closePath();x.fill()},cover=(l=0)=>{oval(0,-12,6.9,6.9+l*.4,h);if(l)rr(-6.6,-12,13.2,6+l,4,h)},hi=()=>{x.globalAlpha=.28;stroke('#fff',1.1,-3.8,-16.8,-1.2,-18.2);x.globalAlpha=1},back=dir===1;
  if(st===5){const cc=big?c:['#e8432e','#2f62e0','#3a9d5d'][v%3];if(back)cover();else{x.fillStyle=h;rr(-6.6,-13.4,2,4,1,h);rr(4.6,-13.4,2,4,1,h)}x.fillStyle=grad(-6,-20,6,-12,mix(cc,.25),cc,mix(cc,-.2));x.beginPath();x.arc(0,-13.2,7.1,Math.PI,0);x.fill();if(!back)rr(dir===2?-11:-7,-14.2,dir===2?11:14,2.6,1.3,mix(cc,-.34));if(big)dot(dir===2?-3:0,-16.4,1.5,'#ffd45e');return}
  if(st===6){const b=['#c23a8e','#f0a315','#007f86'][v%3];if(back)cover();x.fillStyle=grad(-6,-20,6,-12,mix(b,.25),b);x.beginPath();x.arc(0,-12.8,7.2,Math.PI,0);x.fill();rr(-7.4,-14.2,14.8,3.4,1.7,mix(b,-.16));dot(0,-20.2,2.3,'#fff4dc');return}
  if(st===9){const s=['#8a4fd3','#e0866a','#4a7fb5'][v%3];x.fillStyle=s;x.beginPath();x.ellipse(0,-11.8,7.500,7.700,0,0,7);if(!back)x.ellipse(dir===2?-2:0,-11,4.7,5.1,0,0,7);x.fill('evenodd');rr(-5.6,-6.600,11.2,4,2,mix(s,-.14));return}
  if(st===10){if(back)cover();else top();oval(0,-14.6,10.4,3.1,'#d9ac5c');x.fillStyle=grad(-5,-20,5,-14,'#f4d596','#dcae5e');x.beginPath();x.ellipse(0,-15.4,5.7,4.9,0,Math.PI,0);x.fill();rr(-5.7,-16.4,11.4,1.8,0,'#a8412c');return}
  if(st===3){for(const[a,b,r]of[[-5.4,-13.4,3.5],[-3.4,-17,3.8],[.6,-18.2,4],[4.4,-16.2,3.7],[5.8,-12.8,3.3]])dot(a,b,r,h);if(back)oval(0,-12.4,7.4,7.2,h);hi();return}
  if(back){cover(st===1?1.5:st===4?5:0);if(st===2)dot(0,-19,3.4,h);if(st===8){oval(0,-6.6,2.9,6,mix(h,-.12))}hi();return}
  if(st===7){if(v%2)top(1.12,1.88,6.5,-12.9);return}
  top();if(st===2){dot(dir===2?3:0,-19.4,3.3,h)}if(st===1){rr(-7.2,-13,3.2,8.4,1.6,h);rr(4,-13,3.2,8.4,1.6,h)}if(st===4){rr(-7.3,-13,2.9,11,1.4,h);rr(4.400,-13,2.9,11,1.4,h)}if(st===0||st===8||st===11)poly(h,-6.6,-13.4,-1,-15,4,-12.6,6.7,-13.6,4,-18,-4,-18);hi()}
function person(X,y,c,f,big,v,dir=0,mv=1){const k=((Math.floor(f/1.57)%4)+4)%4,fl=dir===3;x.save();x.translate(X,y);if(fl)x.scale(-1,1);const d=fl?2:dir;sprite('p'+c+v+(big?1:0)+d+(mv?k:9),40,48,20,32,()=>person0(c,v,mv?k:0,mv,d,big));x.restore()}
const pip=(X,y,c)=>{dot(X,y-4.5,3.7,c);x.fillStyle=c;x.beginPath();x.arc(X,y+6,6,Math.PI,0);x.fill()};

// ---- trains, seen from above
function car0(i,A,B,gold){rr(-28,-19,62,50,11,'#1a0c2033');rr(-30,-21,61,48,11,'#1a0c2038');rr(-36,-3,9,6,2,'#2a1c30');const r=i===0?[9,19,19,9]:[9,9,9,9];x.fillStyle=mix(B,-.25);x.beginPath();x.roundRect(-31,-24,62,48,r);x.fill();
  for(let k=0;k<4;k++)for(const s of[-24,21.500])rr(-25+k*12.500,s,9,2.6,1,'#bfe6f5');
  x.fillStyle=grad(0,-22,0,22,mix(B,-.05),A,mix(A,.26),A,mix(B,-.12));x.beginPath();x.roundRect(-30,-21.4,60,42.8,r);x.fill();
  const s=gold?'#ffc93c':mix(A,.55);x.globalAlpha=gold?1:.75;rr(-30,-16.6,i?60:46,3.2,0,s);rr(-30,13.4,i?60:46,3.2,0,s);x.globalAlpha=.16;for(let k=-24;k<(i?28:14);k+=7)rr(k,-12,1.4,24,0,'#1a0c20');x.globalAlpha=1;
  if(i===1){for(const a of[-19,5]){rr(a+1.5,-6,15,15,3,'#1a0c2033');rr(a,-7.500,15,15,3,mix(A,.42));rr(a+2.5,-5,10,10,2,mix(B,-.1));for(let k=0;k<3;k++)rr(a+3.5,-3.500+k*3,8,1.2,.5,mix(A,.3))}}
  if(i===0){x.fillStyle=grad(16,-14,28,14,'#eafaff','#8fd0ea','#4f93b8');x.beginPath();x.moveTo(17,-15);x.quadraticCurveTo(29,-12,29.500,0);x.quadraticCurveTo(29,12,17,15);x.quadraticCurveTo(20.500,0,17,-15);x.fill();stroke('#ffffffb0',1.6,21,-9,24,-3);for(const a of[-16.500,16.500]){dot(24,a,3.6,'#fff7c455');dot(24,a,2.1,'#fffbe0')}rr(-10,-6,14,12,3,mix(A,.34))}
  if(i===2)for(const a of[-15,15])rr(-30.500,a-2.500,2.4,5,1,'#ff5a40')}

// ---- buildings. Each stands on y=0 and is about 84 wide.
function tri(a,b,c,d,e,f,q){poly(q,a,b,c,d,e,f)}
function wall(X,w,h,c){x.fillStyle=grad(X,0,X+w,0,mix(c,.16),c,mix(c,-.16));x.beginPath();x.roundRect(X,-h,w,h,3);x.fill();rr(X,-4,w,4,1,mix(c,-.32))}
function bricks(X,y,w,h,c){x.globalAlpha=.22;for(let r=0;r<h/5;r++)for(let k=0;k<w/9;k++)if((r*3+k*5)%4)rr(X+k*9+(r%2?4:0),y+r*5,7,3,.6,mix(c,-.35));x.globalAlpha=1}
function win(X,y,w,h,lit){rr(X-1.4,y-1.4,w+2.8,h+2.8,1.6,'#fff6e2');x.fillStyle=lit?grad(X,y,X+w,y+h,'#fff3b8','#ffcf5c'):grad(X,y,X+w,y+h,'#d5f2fb','#6fb6d2');x.beginPath();x.roundRect(X,y,w,h,1);x.fill();x.globalAlpha=.55;poly('#fff',X,y+h*.7,X,y+h*.3,X+w*.5,y,X+w*.8,y);x.globalAlpha=1;rr(X-2,y+h+1,w+4,1.8,.6,'#d9b48a')}
function tree(X,y,q,c='#4d8033'){oval(X+3,y+1,q*.9,q*.32,'#1a0c2030');rr(X-1.8,y-q*.9,3.6,q,1.4,'#6b4a35');for(const[a,b,r]of[[-.5,-1.25,.62],[.5,-1.2,.62],[0,-1.75,.7]])dot(X+a*q,y+b*q,r*q,mix(c,-.2));for(const[a,b,r]of[[-.6,-1.4,.5],[.36,-1.35,.5],[-.1,-1.95,.55]])dot(X+a*q,y+b*q,r*q,c);for(const[a,b,r]of[[-.7,-1.62,.24],[-.28,-2.15,.28],[.22,-1.6,.2]])dot(X+a*q,y+b*q,r*q,mix(c,.26))}
const ART={
  platform(){rr(-32,-62,70,68,9,'#1a0c2030');rr(-36,-66,70,66,9,'#c99f6c');rr(-36,-66,70,61,9,'#ffe9bf');x.globalAlpha=.6;for(let i=0;i<4;i++)stroke('#efcf94',1.2,-34,-54+i*14,30,-54+i*14);x.globalAlpha=1;rr(19,-60,3,50,1,'#fff');rr(24,-60,6,50,3,COL[G.np%7]);dot(-8,-34,17,'#1a0c2020');dot(-9,-36,16,COL[G.np%7]);txt(G.np+1,-9,-35,20,'#fff')},
  // inside the station
  cafe(t){rr(-40,-6,82,9,4,'#1a0c2024');rr(-37,-60,74,40,4,'#5a3326');rr(-34,-57,30,24,2,'#2c3b35');for(let i=0;i<4;i++)rr(-31,-53+i*5,[20,14,22,16][i],1.5,.7,'#e9f2e4');rr(2,-54,31,3,1,'#8a5535');for(let i=0;i<4;i++)rr(5+i*7,-60,4.6,6,1.4,['#e8432e','#ffe9bf','#007f86','#f0a315'][i]);person(12,-30,'#3a6b52',0,0,8,0,0);wall(-40,80,25,'#b9764a');bricks(0,0,0,0,'#b9764a');rr(-42,-29,84,6,2.5,'#f1d3a2');rr(-42,-24.500,84,1.8,0,'#8a5535');
    rr(-34,-42,17,14,2.500,'#d7dde4');rr(-32,-40,13,4,1,'#5b6470');dot(-22,-32,1.7,'#e8432e');rr(-10,-38,17,9,2,'#e6f6fbaa');for(let i=0;i<3;i++)dot(-6+i*5,-31.500,2.5,['#d99a4e','#e8a6b8','#8a5030'][i]);for(let i=0;i<9;i++){const X=-44+i*9.800;x.fillStyle=i%2?'#fffaf0':'#e23d28';x.beginPath();x.moveTo(X+2,-76);x.lineTo(X+11,-76);x.lineTo(X+9.800,-62);x.arc(X+4.900,-62,4.900,0,Math.PI);x.fill()}rr(-43,-79,87,5,2.500,'#b52c1c');rr(-41,-62,2.500,60,1,'#8a5535');rr(39,-62,2.500,60,1,'#8a5535');for(let i=0;i<2;i++){x.globalAlpha=.5*(1-(t*.6+i/2)%1);dot(-26+Math.sin(t*2+i)*2,-45-((t*.6+i/2)%1)*14,2.6,'#fff')}x.globalAlpha=1},
  clock(t){oval(2,0,22,6,'#1a0c2030');rr(-15,-7,30,8,3,'#3f4a45');rr(-10,-13,20,7,2.500,'#55645d');x.fillStyle=grad(-4,0,4,0,'#7f9189','#4a5751');x.fillRect(-3.500,-62,7,50);rr(-6,-34,12,3.500,1.700,'#c9a04a');for(const s of[-1,1]){stroke('#4a5751',2.600,0,-46,s*17,-46,s*17,-51);dot(s*17,-56,6.500,'#fff3b866');dot(s*17,-56,4.600,'#fff6cf')}dot(1.500,-75.500,20,'#1a0c2030');dot(0,-77,19.500,'#3f4a45');dot(0,-77,17,'#c9a04a');dot(0,-77,15.200,'#fffdf3');for(let i=0;i<12;i++){const a=i*Math.PI/6;stroke('#3d2145',i%3?1:2,Math.sin(a)*12.200,-77-Math.cos(a)*12.200,Math.sin(a)*(i%3?13.500:10.500),-77-Math.cos(a)*(i%3?13.500:10.500))}for(const[a,l,w,c]of[[t*.075,7,2.600,'#3d2145'],[t*.9,10.500,1.700,'#3d2145'],[t*3,11,.8,'#e23d28']])stroke(c,w,0,-77,Math.sin(a)*l,-77-Math.cos(a)*l);dot(0,-77,1.800,'#e23d28')},
  staff(t){oval(2,1,42,8,'#1a0c2026');rr(-24,-86,48,16,4,'#2f62e0');rr(-24,-86,48,5,4,'#4d7bef');txt('Help',0,-77.500,11,'#fff');rr(-20,-71,2,14,1,'#55606b');rr(18,-71,2,14,1,'#55606b');person(-14,-26,STAFF[0],0,1,1,0,0);person(15,-26,STAFF[2],0,1,4,0,0);x.fillStyle=grad(-40,0,40,0,'#ffe3b0','#e6b878','#bf8c52');x.beginPath();x.moveTo(-40,-24);x.quadraticCurveTo(0,-13,40,-24);x.lineTo(38,-4);x.quadraticCurveTo(0,7,-38,-4);x.fill();x.fillStyle='#fff6e2';x.beginPath();x.moveTo(-42,-27);x.quadraticCurveTo(0,-16,42,-27);x.lineTo(41,-22);x.quadraticCurveTo(0,-10,-41,-22);x.fill();dot(0,-6,7.500,'#2f62e0');txt('i',0,-5.500,11,'#fff');rr(-31,-31,8,6,1,'#d7dde4');poly('#e8432e',24,-26,27,-34,30,-26)},
  walkway(t){rr(-41,-31,86,34,10,'#1a0c2026');x.fillStyle=grad(0,-36,0,0,'#c4cbd4','#7f8896');x.beginPath();x.roundRect(-43,-36,86,35,10);x.fill();rr(-38,-29,76,20,3,'#2b2433');x.save();x.beginPath();x.roundRect(-38,-29,76,20,3);x.clip();for(let i=-1;i<11;i++){const a=-38+i*8+(t*22)%8;x.fillStyle='#ffffff12';x.fillRect(a,-29,1.500,20)}for(let i=-1;i<4;i++){const a=-34+i*24+(t*22)%24;poly('#ffc93c',a,-24,a+6,-24,a+12,-19,a+6,-14,a,-14,a+6,-19)}x.restore();const a=(t*20)%100-50;if(a>-34&&a<34)person(a,-23,'#d96c00',0,0,7,3,0);rr(-42,-37,84,4.500,2.200,'#3a3344');rr(-42,-8.500,84,4.500,2.200,'#3a3344');rr(-42,-37,84,1.500,.7,'#ffffff40')},
  // out on the street
  garden(t){rr(-38,-58,84,62,18,'#1a0c2026');x.fillStyle=grad(-42,-62,42,0,'#8fbf4d','#6f9f3c','#578530');x.beginPath();x.roundRect(-42,-62,84,62,18);x.fill();for(let i=0;i<14;i++){const a=-36+i*37%72,b=-56+i*23%50;stroke('#a8d267',1,a,b,a+1,b-3)}oval(7,-19,29.500,15.500,'#d9c38a');x.fillStyle=grad(-20,-32,34,-6,'#8fdcec','#4aa9c4');x.beginPath();x.ellipse(7,-20,27,13.500,0,0,7);x.fill();x.globalAlpha=.5;stroke('#fff',1.200,-6,-24,3,-24.500);stroke('#fff',1.200,14,-14,24,-14.500);x.globalAlpha=1;for(let i=0;i<2;i++){const a=t*.5+i*3,X=7+Math.cos(a)*15,Y=-21+Math.sin(a)*6,s=Math.sin(a)>0?-1:1;oval(X,Y+3,7,2,'#ffffff50');oval(X,Y,5.500,3.500,'#fff');poly('#e6edf2',X-s*4,Y-1,X-s*8,Y-3.500,X-s*3,Y+2);dot(X+s*4.500,Y-4,3,'#fff');dot(X+s*5.200,Y-4.500,.7,'#24102b');poly('#f08a1d',X+s*7,Y-4.500,X+s*10,Y-3.500,X+s*7,Y-2.700)}
    tree(-28,-36,13);tree(-8,-46,11,'#5e9440');tree(31,-40,12);tree(-31,-5,9,'#5e9440');for(const[a,b,c]of[[-14,-6,'#ff8fb0'],[-9,-3,'#ffc93c'],[-19,-3,'#fff'],[36,-8,'#ff8fb0'],[32,-4,'#fff'],[12,-39,'#ffc93c']]){dot(a,b,2.200,c);dot(a,b,.8,'#e08a00')}rr(6,-44,16,3,1,'#a5673f');rr(6,-41,16,2,.5,'#7f4b2c')},
  bus(t){rr(-40,-5,82,9,3,'#1a0c2026');rr(-42,-8,84,9,3,'#b9a6ae');rr(-42,-8,84,3,2,'#d8c8ce');rr(-36,-56,2.600,50,1,'#3f4a55');rr(8,-56,2.600,50,1,'#3f4a55');x.fillStyle=grad(-34,-52,8,-10,'#d9f3fbcc','#8cc9deaa');x.fillRect(-34,-50,42,38);x.globalAlpha=.6;poly('#fff',-30,-14,-16,-50,-9,-50,-23,-14);x.globalAlpha=1;rr(-32,-24,32,4,1.500,'#a5673f');rr(-30,-20,3,11,1,'#55606b');rr(-5,-20,3,11,1,'#55606b');rr(-10,-46,15,20,1.500,'#fff');rr(-8,-44,11,8,1,'#e8432e');rr(-8,-34,11,1.500,.5,'#9aa');rr(-8,-31,8,1.500,.5,'#9aa');x.fillStyle=grad(0,-64,0,-54,'#1aa3aa','#00666c');x.beginPath();x.roundRect(-42,-63,58,8,3);x.fill();rr(28,-56,3,50,1,'#3f4a55');dot(29.500,-62,11,'#fff');dot(29.500,-62,9.500,'#007f86');txt('Bus',29.500,-61.500,8.500,'#fff');rr(23,-46,13,14,1.500,'#fff');for(let i=0;i<3;i++)rr(25,-43.500+i*3.600,9,1.300,.5,'#8a93a0')},
  band(t){oval(3,-1,44,12,'#1a0c2028');oval(0,-5,42,12,'#a8814f');oval(0,-9,42,12,'#f3dcae');oval(0,-10,37,9.500,'#e6c78e');for(let i=0;i<7;i++){const a=Math.PI*(i/6);stroke('#fff',1.600,Math.cos(a)*39,-8+Math.sin(a)*10,Math.cos(a)*39,-17+Math.sin(a)*10)}x.strokeStyle='#fff';x.lineWidth=1.800;x.beginPath();x.ellipse(0,-17,39,10,0,0,Math.PI);x.stroke();for(const a of[-24,22])rr(a,-52,3,36,1,'#efe6d6');person(-13,-20,'#c23a8e',t*8,0,3,0,1);person(12,-20,'#2f62e0',t*8+2,0,6,0,1);x.save();x.translate(14,-20);x.rotate(-.5);oval(0,0,4,5,'#b5651d');rr(-1,-13,2,9,.8,'#5b2f1d');x.restore();for(const a of[-37,34])rr(a,-52,3.600,44,1.500,'#fff');
    const n=8;for(let i=0;i<n;i++){const a=-44+i*11;poly(i%2?'#fff6e2':'#00868d',0,-84,a,-53,a+11,-53)}x.fillStyle=grad(-44,0,44,0,'#ffffff30','#ffffff00','#1a0c2040');x.beginPath();x.moveTo(0,-84);x.lineTo(-44,-53);x.lineTo(44,-53);x.fill();for(let i=0;i<8;i++){x.fillStyle=i%2?'#00868d':'#fff6e2';x.beginPath();x.arc(-38.500+i*11,-53,5.500,0,Math.PI);x.fill()}rr(-1,-93,2,10,1,'#c9a04a');dot(0,-93,3,'#ffd45e');const q=(t*.6)%1;x.globalAlpha=1-q;txt('♪',28,-56-q*24,16,'#ffc93c');x.globalAlpha=1},
  hotel(t){rr(-26,-84,64,88,4,'#1a0c2028');wall(-31,62,86,'#c06a92');bricks(-29,-84,58,80,'#c06a92');rr(-34,-90,68,6,2,'#fbe6cc');rr(-34,-85.500,68,2,0,'#8f4468');for(let i=0;i<9;i++){const X=-24+i%3*17.500,Y=-78+(i/3|0)*18;win(X,Y,12,11,(i*7+(t/3|0))%4);if(i%3===1){rr(X-3,Y+10,18,1.600,.5,'#4b2a3c');for(let k=0;k<5;k++)rr(X-2.500+k*4,Y+5,1,6,0,'#4b2a3c')}}rr(-10,-20,20,20,2,'#4b2338');win(-7.500,-17,6,15,1);win(1.500,-17,6,15,1);for(let i=0;i<5;i++)poly(i%2?'#fff6e2':'#e23d28',-15+i*6,-26,-9+i*6,-26,-8+i*5.500,-19,-13.500+i*5.500,-19);rr(-20,-103,40,14,4,PLUM);rr(-20,-103,40,4,4,'#5c3868');txt('Hotel',0,-95.500,10.500,'#ffe27a');for(const s of[-19,19]){rr(s-4,-7,8,7,2,'#b5653a');dot(s,-10,5,'#5e9440')}},
  statue(t){oval(2,0,40,10,'#1a0c2028');oval(0,-3,40,10,'#b9a6ae');oval(0,-5,37,8.500,'#6f9f3c');for(let i=0;i<10;i++){const a=i*.628;dot(Math.cos(a)*31,-5+Math.sin(a)*6.500,2.300,i%2?'#ff8fb0':'#ffc93c')}x.fillStyle=grad(-16,0,16,0,'#d9d0dd','#a598ad','#7c7086');x.fillRect(-17,-14,34,10);x.fillRect(-13,-34,26,20);rr(-16,-37,32,4,1,'#e8e1ea');rr(-8,-29,16,8,1.500,'#c9a04a');
    const g=grad(-12,-90,14,-36,'#fff0a8','#f5b91e','#a86d06');x.fillStyle=g;x.beginPath();x.moveTo(-11,-37);x.quadraticCurveTo(-13,-60,-7,-68);x.lineTo(7,-68);x.quadraticCurveTo(13,-58,11,-37);x.fill();x.beginPath();x.arc(0,-75,7.500,0,7);x.fill();x.lineCap='round';x.strokeStyle=g;x.lineWidth=5.500;x.beginPath();x.moveTo(7,-64);x.lineTo(15,-78);x.lineTo(14,-90);x.moveTo(-8,-64);x.lineTo(-13,-54);x.lineTo(-8,-48);x.stroke();dot(14,-93,4.500,'#fff7d0');stroke('#a86d06',1,-4,-60,-5,-40);stroke('#a86d06',1,3,-60,5,-40);dot(-2.500,-78,2,'#fffbe6');if(Math.sin(t*2.200)>.5)txt('✦',22,-84,14,'#fff')},
  // up by the tracks
  shed(){rr(-38,-40,86,44,4,'#1a0c2028');wall(-43,86,44,'#a5796a');bricks(-41,-42,82,38,'#a5796a');x.fillStyle=grad(-43,-70,43,-40,'#8d99a8','#667280','#454f5c');x.beginPath();x.moveTo(-46,-42);x.quadraticCurveTo(0,-88,46,-42);x.fill();for(let i=0;i<6;i++)stroke('#ffffff28',1.200,-34+i*13,-50+Math.abs(i-2.500)*2,-34+i*13,-43);x.fillStyle='#d5f2fb';x.beginPath();x.arc(0,-49,8,Math.PI,0);x.fill();for(const s of[-20,20]){x.fillStyle='#1d1326';x.beginPath();x.roundRect(s-16,-36,32,36,[16,16,0,0]);x.fill()}for(const[s,A]of[[-20,'#e8432e'],[20,'#007f86']]){x.fillStyle=grad(s-12,-30,s+12,0,mix(A,.3),A,mix(A,-.3));x.beginPath();x.roundRect(s-12,-29,24,29,[9,9,2,2]);x.fill();x.fillStyle=grad(0,-26,0,-14,'#eafaff','#6fb6d2');x.beginPath();x.roundRect(s-8.500,-25,17,10,3);x.fill();dot(s-7,-6,2.400,'#fff3a8');dot(s+7,-6,2.400,'#fff3a8');rr(s-12,-11,24,2,0,'#fff6e2')}rr(-46,-3,92,3,1,'#5a4a54')},
  works(t){rr(-34,-40,76,44,4,'#1a0c2028');wall(-38,76,42,'#d08a5a');bricks(-36,-40,72,36,'#d08a5a');rr(20,-84,12,34,2,'#9a4a34');rr(18,-87,16,5,2,'#7b3626');for(let i=0;i<3;i++){x.fillStyle=grad(0,-60,0,-42,'#6f7c8c','#4a5563');x.beginPath();x.moveTo(-40+i*27,-42);x.lineTo(-40+i*27,-60);x.lineTo(-13+i*27,-42);x.fill();poly('#bfe6f5',-39+i*27,-46,-39+i*27,-57,-33+i*27,-53,-33+i*27,-46)}for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;x.globalAlpha=.4*(1-q);dot(26+Math.sin(t+i*2)*4,-90-q*16,4+q*5,'#fff')}x.globalAlpha=1;rr(-31,-31,34,31,2,'#4b4458');for(let i=0;i<6;i++)rr(-31,-29+i*5,34,1.500,0,'#6d6480');x.save();x.translate(20,-21);x.rotate(t*.8);for(let i=0;i<8;i++){x.rotate(Math.PI/4);rr(-2.600,-14,5.200,28,1.200,'#3a3344')}dot(0,0,10.500,'#3a3344');dot(-1,-1,8.500,'#5d556d');dot(0,0,4,'#d08a5a');x.restore()},
  box(t){oval(2,0,38,8,'#1a0c2028');for(const a of[-26,-4,18])rr(a,-28,6,28,1,'#6b4a35');stroke('#8a6244',2.400,-24,-26,-2,-2);stroke('#8a6244',2.400,20,-26,0,-2);x.save();x.translate(0,-26);wall(-36,72,38,'#f4dcae');for(let i=0;i<4;i++)win(-31+i*16.300,-31,12.500,16,1);rr(-36,-12,72,2.500,0,'#d9b48a');x.restore();x.fillStyle=grad(0,-82,0,-62,'#4d7bef','#234db8');x.beginPath();x.moveTo(-42,-63);x.lineTo(-30,-82);x.lineTo(30,-82);x.lineTo(42,-63);x.fill();for(let i=0;i<7;i++)stroke('#ffffff26',1.200,-27+i*9,-80,-34+i*11.300,-65);rr(-43,-65,86,3.500,1.500,'#1c3f9c');rr(24,-103,2.600,22,1,'#55606b');dot(25.300,-105,6,Math.sin(t*3)>0?'#4fd08a55':'#ff5a4055');dot(25.300,-105,3.800,Math.sin(t*3)>0?'#4fd08a':'#ff5a40')}};

// ---- the city: rooftops, the street out front, and what drives along it
function rooftop(a,b,w,h,i){const c=LK().roof[i%3],lit=LK().lit;rr(a+6,b+8,w,h,6,'#1a0c2030');x.fillStyle=grad(a,b,a+w,b+h,mix(c,.1),c,mix(c,-.12));x.beginPath();x.roundRect(a,b,w,h,6);x.fill();x.strokeStyle=mix(c,.2);x.lineWidth=2.500;x.beginPath();x.roundRect(a+3,b+3,w-6,h-6,4);x.stroke();
  if(lit){for(let k=0;k<4;k++)rr(a+12+k%2*22,b+h*.52+(k>>1)*13,10,7,1.500,(i*7+k*3)%5<2?'#ffd976':'#ffffff12');return}
  const t=i%5;if(t===0){for(let k=0;k<3;k++){rr(a+11+k*17,b+13,13,h-28,2,mix(c,-.22));rr(a+11+k*17,b+13,13,(h-28)/2,2,mix(c,.16))}}else if(t===1){rr(a+14,b+15,22,18,2,'#1a0c2028');rr(a+12,b+12,22,18,2,mix(c,.24));dot(a+23,b+21,6,mix(c,-.2));dot(a+23,b+21,2,mix(c,.3));rr(a+w-24,b+h-24,12,12,2,mix(c,.2))}
  else if(t===2){rr(a+11,b+11,w-22,h-22,5,'#7f9f55');for(let k=0;k<4;k++)dot(a+18+k*(w-36)/3,b+18+k*17%(h-34),6,k%2?'#5e8440':'#6f9649')}else if(t===3){poly(mix(c,.18),a+6,b+h/2,a+w/2,b+6,a+w-6,b+h/2,a+w/2,b+h-6);poly(mix(c,-.12),a+w/2,b+6,a+w-6,b+h/2,a+w/2,b+h-6)}
  else{dot(a+w-21,b+23,12,'#1a0c2028');dot(a+w-23,b+21,11,mix(c,.26));dot(a+w-23,b+21,8,mix(c,.08));rr(a+13,b+h-26,20,12,2,mix(c,-.2))}}
const STREET={plum:['#a98ca0','#8d7086','#42294c'],snow:['#e3ebf5','#bccbde','#64789b'],bloom:['#d8ceb0','#b3a886','#63675a'],night:['#4d5486','#3a4170','#171a33']},ST=()=>STREET[Object.keys(LOOKS).find(k=>LOOKS[k]===LK())];
const CURB=848,ROAD=914;
function streetEdge(Y1){x.beginPath();if(mapId==='harbor'){x.moveTo(shoreX(712)+17,712);for(let y=712;y<=Y1+12;y+=12)x.lineTo(shoreX(y)+17,y)}else{x.moveTo(-3000,712);x.lineTo(-3000,Y1+12)}x.lineTo(3000,Y1+12);x.lineTo(3000,712);x.closePath()}
function street(X0,X1,Y1){const[p,k,r]=ST(),hb=mapId==='harbor';x.save();streetEdge(Y1);x.clip();x.fillStyle=G.dark?'#2a1c36':G.day%7===5?LK().f:LK().g;x.fillRect(X0,712,X1-X0,Y1-712);
  ROOF.forEach(([a,b,w,h],i)=>{if(b>ROAD+22&&b<Y1&&a<X1&&a+w>X0&&!(hb&&a<78))rooftop(a,b,w,h,i)});
  x.fillStyle=grad(0,712,0,CURB,mix(p,-.12),p);x.fillRect(X0,712,X1-X0,CURB-712);x.strokeStyle=k;x.lineWidth=1.200;x.globalAlpha=.5;x.beginPath();for(let X=Math.floor(X0/34)*34;X<X1;X+=34){x.moveTo(X,712);x.lineTo(X,CURB)}for(let y=746;y<CURB;y+=34){x.moveTo(X0,y);x.lineTo(X1,y)}x.stroke();x.globalAlpha=1;
  const path=()=>{x.beginPath();if(hb){x.moveTo(X1,881);x.lineTo(72,881);x.quadraticCurveTo(35,881,35,922);x.lineTo(35,Y1+40)}else{x.moveTo(X0,881);x.lineTo(X1,881)}};x.lineCap='butt';x.lineJoin='round';path();x.strokeStyle=k;x.lineWidth=88;x.stroke();path();x.strokeStyle=mix(p,.2);x.lineWidth=70;x.stroke();path();x.strokeStyle=r;x.lineWidth=65;x.stroke();path();x.strokeStyle='#ffffff70';x.lineWidth=2.400;x.setLineDash([16,14]);x.stroke();x.setLineDash([]);
  for(let i=0;i<7;i++)rr(176+i*7.500,852,4.500,58,1,'#ffffffb0');
  for(let X=Math.ceil(X0/188)*188+6;X<X1;X+=188)if(!(hb&&X<60)&&Math.abs(X-200)>50){tree(X,846,13,LK().need===5?'#e58aa6':LK().need===2?'#dbe7f3':'#5e8f42')}
  for(let X=Math.ceil(X0/188)*188+100;X<X1;X+=188)if(!(hb&&X<60)&&Math.abs(X-200)>40){rr(X-1.500,808,3,38,1,'#2f2838');rr(X-7,806,14,3,1.500,'#2f2838');dot(X-6,811,6,'#fff3b840');dot(X+6,811,6,'#fff3b840');dot(X-6,811,3,'#fff3c4');dot(X+6,811,3,'#fff3c4')}x.restore()}
// Near lane runs right to left, far lane left to right; at the Harbor the road turns down the coast.
function lane(s,far){if(mapId!=='harbor'||s>=72)return far?[s,898,0]:[s,866,Math.PI];const u=72-s,R=far?20:52,L=R*Math.PI/2,h=Math.min(1,u/L)*Math.PI/2,X=72-R*Math.sin(h),y=(far?918:918)-R*Math.cos(h)+Math.max(0,u-L);return[X,y,far?-h:Math.PI-h]}
function vehicle(X,y,a,kind,c){x.save();x.translate(X,y);x.rotate(a);sprite('v'+kind+c,104,44,52,22,()=>{if(kind==='bus'){rr(-43,-11,92,28,6,'#1a0c2038');x.fillStyle=mix(c,-.35);x.beginPath();x.roundRect(-46,-14,92,28,6);x.fill();for(let i=0;i<7;i++)for(const s of[-14,11.500])rr(-38+i*11,s,8.500,2.500,.8,'#bfe6f5');x.fillStyle=grad(0,-12,0,12,mix(c,-.05),mix(c,.24),c,mix(c,-.15));x.beginPath();x.roundRect(-45,-11.800,90,23.600,5);x.fill();rr(-30,-6,17,12,2.500,mix(c,.36));rr(4,-6,17,12,2.500,mix(c,.36));rr(-9,-8,9,16,2,mix(c,-.2));rr(38,-10,6,20,2.500,'#8fd0ea');dot(45,-8.500,2,'#fff7c4');dot(45,8.500,2,'#fff7c4')}
    else{rr(-15,-7,36,18,7,'#1a0c2038');x.fillStyle=grad(0,-9,0,9,mix(c,.2),c,mix(c,-.25));x.beginPath();x.roundRect(-18,-9,36,18,7);x.fill();rr(-9,-7.500,18,15,4,'#2b2433');rr(-5,-7,10,14,3,mix(c,.3));rr(6,-6.500,3,13,1.500,'#bfe6f5');dot(17,-6,1.600,'#fff7c4');dot(17,6,1.600,'#fff7c4')}});x.restore()}
function traffic(X0,X1){const col=['#e6b23c','#5a9bd4','#efe6d6','#c2573e','#6fae7a'],span=X1-X0+500;const bay=has('bus')&&G.bv&&Math.abs(G.bv.x)<500;for(let i=0;i<5;i++){const far=i%2,s=((G.t*(62+i*7)+i*span/5*1.300)%span),X=far?X0-250+s:X1+250-s;const[a,b,h]=lane(X,far);vehicle(a,b+(far?0:6),h,'car',col[i])}
  if(bay){const q=spot('bus'),[a,b,h]=lane(q.x+G.bv.x,0);vehicle(a,b-4,h,'bus','#e23d28')}}

function pill(l,X,y,w,z,bg,c,p=0,sz=18){x.save();x.translate(X,y);x.scale(z,z);rr(-w/2-3,-19,w+6,38,19,'#fff');rr(-w/2,-16,w,32,16,bg);if(p>0){x.save();x.beginPath();x.roundRect(-w/2,-16,w,32,16);x.clip();x.fillStyle='#ffc93c';x.fillRect(-w/2,-16,w*p,32);x.restore()}txt(l,0,1,sz,c);x.restore()}
// ---- platforms
function bench(X,y,up){if(up){rr(X-5,y-15,12,32,2,'#1a0c2026');rr(X-6,y-16,12,30,2,'#8f5a36');for(let i=0;i<3;i++)rr(X-5+i*3.700,y-15,2.700,28,.8,'#b9784a')}else{rr(X-15,y-2,32,10,2,'#1a0c2026');rr(X-16,y-4,32,9,2,'#8f5a36');for(let i=0;i<2;i++)rr(X-15,y-3+i*3.800,30,2.700,.8,'#b9784a')}}
function planter(X,y){rr(X-9,y-4,20,11,3,'#1a0c2026');rr(X-10,y-6,20,11,3,'#b5653a');rr(X-10,y-6,20,3,2,'#d0835a');for(const[a,b,r,c]of[[-5,-9,5,'#4d8033'],[4,-9,5.500,'#4d8033'],[0,-13,5.500,'#5e9440'],[-2,-15,2.200,'#7db356'],[-5,-11,1.800,'#ff8fb0'],[4,-12,1.800,'#ffc93c']])dot(X+a,y+b,r,c)}
function lampOn(X,y){oval(X,y+1,20,8,'#fff3b830');rr(X-1.500,y-32,3,32,1,'#3f3650');oval(X,y,4.500,2,'#3f3650');dot(X,y-34,6.500,'#fff3b850');dot(X,y-34,4,'#fff6cf')}
function island(i){const I=ISL[i],s=PL.findIndex(p=>p.is===i),k=i?pop(G.open[s]):1,m=(I.a+I.b)/2,w=I.b-I.a;x.save();x.translate(m,388);x.scale(k,k);x.translate(-m,-388);
  rr(I.a+7,216,w,372,18,'#1a0c2040');x.fillStyle=grad(0,206,0,240,'#d9b07a','#b98d5a');x.beginPath();x.roundRect(I.a,206,w,372,18);x.fill();x.fillStyle=grad(I.a,206,I.b,560,'#fff0cd','#fbe2b3','#f5d79f');x.beginPath();x.roundRect(I.a,206,w,364,18);x.fill();
  x.save();x.beginPath();x.roundRect(I.a,206,w,364,18);x.clip();for(let y=0;y<10;y++)for(let X=0;X<w/32;X++)if((X*7+y*5+i)%5===0){x.fillStyle='#f0cf9555';x.fillRect(I.a+X*32,214+y*36,32,36)}x.strokeStyle='#ecca8c';x.lineWidth=1.200;x.beginPath();for(let y=214;y<570;y+=36){x.moveTo(I.a,y);x.lineTo(I.b,y)}for(let X=I.a+32;X<I.b;X+=32){x.moveTo(X,206);x.lineTo(X,570)}x.stroke();
  PL.forEach((p,s)=>{if(p.is!==i||s>=G.np)return;const L=p.tx<p.door,e=L?I.a:I.b,d=L?1:-1,h=330*(i?1:pop(G.open[s]));rr(L?e:e-3,388-h/2,3,h,0,'#fff');rr(L?e+5:e-12,388-h/2,7,h,2,'#f3b61f');for(let y=388-h/2+4;y<388+h/2-2;y+=8)dot(e+d*8.500,y,1.500,'#c98a0c');rr(L?e+14:e-18,388-h/2+4,4,h-8,2,COL[s])});x.restore();
  if(!i){planter(128,234);planter(272,234);bench(200,352,1);lampOn(200,236)}else{planter(m,236);lampOn(m+(PL[s].tx<m?14:-14),262)}x.restore()}

// ---- the concourse: a cutaway hall with a front wall, doors and the street outside
function concourse(){const b=WALL,w=dr-dl,mid=200,[X0]=world(0,0),[X1,Y1]=world(cw,ch);layer('deck',[mapId,cw,ch,cv.width,S.toFixed(4),cx.toFixed(2),cy.toFixed(2),G.np,dl.toFixed(1),dr.toFixed(1),look,count()>=LK().need,G.dark,G.day%7===5].join(),()=>{
  street(X0,X1,Math.max(Y1,1000));
  PL.slice(0,G.np).forEach(p=>{x.fillStyle=grad(0,502,0,DECK+2,'#1a0c2000','#1a0c20c0');x.fillRect(p.tx-25,502,50,DECK-500)});
  rr(dl+8,DECK+12,w,b-DECK+30,14,'#1a0c2048');rr(dl-6,DECK-5,w+12,b-DECK+12,14,'#a87848');rr(dl-6,DECK-5,w+12,7,6,'#d3a672');x.fillStyle=grad(dl,DECK,dl,b,'#fff2d2','#fbe3b6');x.fillRect(dl,DECK,w,b-DECK);
  x.save();x.beginPath();x.rect(dl,DECK,w,b-DECK);x.clip();for(let y=0;y<5;y++)for(let X=Math.floor(dl/36);X<dr/36;X++)if((X+y)%2===0){x.fillStyle='#f3d59d66';x.fillRect(X*36+20,DECK+y*36,36,36)}x.fillStyle='#e23d2826';x.fillRect(mid-15,584,30,b-584);x.fillStyle='#e23d2840';x.fillRect(mid-15,584,2.500,b-584);x.fillRect(mid+12.500,584,2.500,b-584);x.fillStyle=grad(0,DECK,0,DECK+20,'#1a0c2030','#1a0c2000');x.fillRect(dl,DECK,w,20);x.fillStyle=grad(dl,0,dl+16,0,'#1a0c2026','#1a0c2000');x.fillRect(dl,DECK,16,b-DECK);x.restore();
  // where people and trains cross
  PL.slice(0,G.np).forEach(p=>{rr(p.tx-32,DECK-7,64,10,3,'#5b4a58');rr(p.tx-32,DECK-7,64,3,2,'#83707f');for(let i=0;i<6;i++)rr(p.tx-29+i*11,DECK-15,3,10,1,'#8f7a86');rr(p.tx-32,DECK-17,64,3,1.500,'#b7a3b0')});ISL.forEach((I,i)=>{if(openIsl(i)){x.fillStyle='#fdebc6';x.fillRect(I.a+3,DECK-10,I.b-I.a-6,16)}});
  for(const X of[dl+14,dr-14])planter(X,DECK+26);
  // ticket machines, seats and a departures board fill whatever indoor spots are still free
  if(!(G.mode==='place'&&ZONE[G.placing]===0)){const t=taken(),free=plots(0).filter(n=>!t.includes(n)&&Math.abs(plot(n).x-mid)>90).map(n=>plot(n).x).sort((p,q)=>Math.abs(p-mid)-Math.abs(q-mid)).slice(0,3);
    free.forEach((X,q)=>{if(q===0)for(let i=0;i<3;i++){const u=X-34+i*24;rr(u+3,650,19,34,2,'#1a0c2024');x.fillStyle=grad(u,0,u+19,0,'#2f86b5','#1c5f87');x.beginPath();x.roundRect(u,646,19,36,3);x.fill();rr(u+3,650,13,10,1.5,'#c9f0d8');rr(u+3,663,6,4,1,'#ffc93c');rr(u+11,663,5,7,1,'#0f3c57');rr(u+4,673,11,2.5,1,'#0f3c57')}
      else if(q===1)for(let k=0;k<2;k++)for(let i=0;i<4;i++){const u=X-33+i*17,Y=634+k*30;rr(u+2,Y+2,14,15,3,'#1a0c2020');rr(u,Y,14,9,3,'#2a9aa0');rr(u,Y+7,14,8,3,'#1b7c83')}
      else{oval(X+4,682,40,4,'#1a0c2028');rr(X-30,650,4,32,0,'#4a3a5a');rr(X+26,650,4,32,0,'#4a3a5a');rr(X-40,630,80,32,4,'#241a30');rr(X-40,630,80,4,2,'#4a3a5a');for(let r=0;r<2;r++)for(let i=0;i<2;i++){rr(X-34+i*38,639+r*11,[22,17,24][(i+r)%3],3.2,1,'#ffc93c');dot(X-4+i*38,640.6+r*11,1.8,(i+r)%2?'#4fd08a':'#ff5a40')}}})}
  // front wall
  x.fillStyle=grad(0,b,0,b+30,'#d59a68','#b97a4c');x.fillRect(dl-6,b,w+12,30);x.save();x.beginPath();x.rect(dl-6,b,w+12,30);x.clip();x.translate(0,b+2);bricks(dl-6,0,w+12,30,'#b97a4c');x.restore();rr(dl-9,b-4,w+18,6,2,'#fbe6cc');rr(dl-9,b+1.500,w+18,2,0,'#8f5a36');rr(dl-6,b+26,w+12,4,1,'#8f5a36');
  for(let X=mid+72;X<dr-20;X+=47){x.save();x.translate(0,b+25);win(X-12,-17,24,14,LK().lit||G.dark);x.restore()}for(let X=mid-72;X>dl+20;X-=47){x.save();x.translate(0,b+25);win(X-12,-17,24,14,LK().lit||G.dark);x.restore()}
  rr(mid-36,b-4,72,35,4,'#8f5a36');rr(mid-31,b-1,62,32,3,'#2b1a30');for(const a of[-30,9]){x.fillStyle=grad(0,b,0,b+30,'#fff3c8','#ffd98a');x.fillRect(mid+a,b+1,21,30)}
  });
  if(G.plan?.k){const p=plot(G.plan.n),q=G.plan.t/3;rr(p.x-41,p.y-72,82,74,4,'#ffffff18');x.strokeStyle='#ffc93c';x.lineWidth=3;x.setLineDash([7,6]);x.lineDashOffset=-G.t*18;x.strokeRect(p.x-41,p.y-72,82,74);x.setLineDash([]);for(let i=0;i<5;i++)if(q>i/6){const h=66*Math.min(1,(q-i/6)*4);rr(p.x-38+i*17,p.y-h,5,h,1,'#c98a4b');rr(p.x-38+i*17,p.y-h,2,h,1,'#e5ad72')}if(q>.4)rr(p.x-41,p.y-38,82,5,1,'#b57a40');if(q>.6)rr(p.x-41,p.y-62,82,5,1,'#b57a40')}
  traffic(X0,X1);
  [...G.built].sort((a,b)=>plot(a.n).y-plot(b.n).y||a.n-b.n).forEach(q=>building(q.k,plot(q.n),q.o,G.up[q.k]));
  G.built.forEach((a,i)=>G.built.slice(i+1).forEach(b=>{if(!PALS[a.k].includes(b.k)||!beside(a.n,b.n)||Math.min(a.o,b.o)<.5)return;const p=plot(a.n),q=plot(b.n);heart((p.x+q.x)/2,p.y-14+Math.sin(G.t*2.400+i)*2.500,7)}));
  if(G.mode==='place'){const k=G.placing;for(const n of spots(k)){const p=plot(n),pl=palsAt(k,n),u=calm?1:1+Math.sin(G.t*4+n)*.03;x.save();x.translate(p.x,p.y-30);x.scale(u,u);rr(-42,-44,84,78,16,pl.length?'#e8486a':'#f0a315');rr(-38,-40,76,70,13,pl.length?'#ffdfe6':'#fff3cf');x.save();x.translate(0,26);x.scale(.62,.62);x.globalAlpha=.75;sprite('g'+k,124,128,62,112,()=>ART[k](1));x.restore();x.globalAlpha=1;x.lineCap='butt';if(pl.length)for(let i=0;i<Math.min(2,pl.length);i++)heart(30-i*20,-38,10);x.restore()}}
  // shoppers stroll between the shops and the doors
  G.built.filter(q=>plot(q.n).z<2).slice(0,8).forEach((q,i)=>{const p=plot(q.n),L=Math.abs(p.x-mid),u=(G.t*(22+i*3)+i*61)%(L*2+90),k=u<L?u:u<L+45?L:u<L*2+45?L*2+45-u:-1,sg=Math.sign(p.x-mid);if(k>=0&&q.o>1)person(mid+sg*k,p.y+(p.z?15:13),COL[(i*3+1)%7],u*.7,0,(i*5+2)%24,k===L?1:(u<L)===(sg>0)?3:2,k===L?0:1)})}

function train(t){const r=t.r??0,A=t.r===null?'#a896ae':COL[r],B=t.r===null?'#75627c':DARK[r];for(let i=t.j?5:2;i>=0;i--){const q=at(r,t.d-30-i*66);x.save();x.translate(q.x,q.y);x.rotate(q.a);sprite('c'+A+i%3+(t.x?1:0),80,68,40,32,()=>car0(i%3,A,B,t.x));x.restore();
    if(i%3===1&&i<3&&t.st==='stop'){const X=PL[r].door>PL[r].tx?q.x+21:q.x-26,o=t.jam?Math.sin(G.t*40)*1.5:0;rr(X,q.y-14,5,28,1,'#2a1430');if(t.jam){rr(X-1,q.y-14+o,7,11,1,'#ffc93c');rr(X-1,q.y+3-o,7,11,1,'#ffc93c')}}}
  if(t.glad&&t.st==='go'&&t.v<290)for(let i=0;i<3;i++){const q=at(r,t.d-30-i*66),u=(G.t*1.3+i*.33)%1;x.globalAlpha=1-u;heart(q.x+Math.sin(i*2+G.t*3)*6,q.y-14-u*30,7);x.globalAlpha=1}
  if(t.st==='stop'){const n=capOf(t);for(let i=0;i<n;i++){const c=i%4,w=Math.floor(i/4);dot(PL[r].tx+(c-1.5)*9,(t.j?276:284)+w*9,3.4,i<t.n?'#ffc93c':'#ffffff50')}}}
const pop=o=>calm||o>.9?1:Math.max(.02,1-Math.exp(-7*o)*Math.cos(15*o));
const ROOF=[];for(let i=0,X=-900;X<1500;X+=128)for(let Y=-900;Y<2100;Y+=132,i++)ROOF.push([X+i*31%26,Y+i*47%30,72+i*37%38,62+i*53%46]);
const SHORE=-30,shoreX=y=>SHORE+Math.sin(y*.011)*9+Math.sin(y*.027+1)*5;
function sea(X0,Y0,X1,Y1){const l=LK(),c=l.lit?['#152a4a','#1b3560','#2b3a55']:l.need===2?['#5d93b5','#6ea4c4','#e6eef5']:['#2b7f9b','#358da9','#ead3a0'];const edge=o=>{x.beginPath();x.moveTo(X0,Y0);for(let y=Y0;y<=Y1+12;y+=12)x.lineTo(shoreX(y)+o,y);x.lineTo(X0,Y1+12);x.fill()};
  x.fillStyle=c[2];edge(16);x.fillStyle=c[1];edge(0);x.fillStyle=c[0];edge(-14);
  // lighthouse on its rock, and a jetty for the ferry
  const L=860;x.fillStyle='#24102b33';x.beginPath();x.ellipse(-98,L+4,46,14,0,0,7);x.fill();x.fillStyle='#8f7a86';x.beginPath();x.ellipse(-102,L,44,14,0,0,7);x.fill();x.fillStyle='#fff4dc';x.beginPath();x.moveTo(-118,L-4);x.lineTo(-86,L-4);x.lineTo(-91,L-84);x.lineTo(-113,L-84);x.fill();for(const k of[14,44]){x.fillStyle='#e8432e';x.beginPath();x.moveTo(-117+k*.063,L-4-k);x.lineTo(-87-k*.063,L-4-k);x.lineTo(-88.200-k*.063,L-20-k);x.lineTo(-115.800+k*.063,L-20-k);x.fill()}rr(-117,L-89,30,6,2,PLUM);rr(-111,L-104,18,16,3,'#ffe27a');tri(-115,L-104,-89,L-104,-102,L-117,'#a82a1b')}
function jetty(){rr(-118,540,126,38,4,'#24102b44');for(let i=0;i<12;i++)rr(-122+i*11,536,10,38,2,i%2?'#b07a4c':'#a06c40');for(const a of[-116,-74,-34])rr(a,570,7,14,2,'#6b4a35')}
function ferry(){const y=G.fy,t=G.t;for(let i=0;i<9;i++){const a=(i*83+t*9)%900-260,b=-150+i*37%92;if(b>shoreX(a)-26)continue;x.strokeStyle='#ffffff40';x.lineWidth=3;x.lineCap='round';x.beginPath();x.arc(b,a,8,.25*Math.PI,.75*Math.PI);x.arc(b+13,a,8,.25*Math.PI,.75*Math.PI);x.stroke()}
  if(!y)return;const e=u=>u*u*(3-2*u),Y=y.t<9?-420+e(clamp(y.t/8.5,0,1))*866:y.t>14?446-e(clamp((y.t-14)/4,0,1))*830:446,X=-104;x.save();x.translate(X,Y+Math.sin(t*2)*1.5);
  if(y.t<8.5||y.t>14){x.globalAlpha=.35;for(let i=0;i<3;i++){const q=(t*1.4+i/3)%1;x.strokeStyle='#fff';x.lineWidth=4*(1-q);x.beginPath();x.moveTo(-30-q*16,-60-q*70);x.lineTo(-38-q*24,-86-q*80);x.moveTo(30+q*16,-60-q*70);x.lineTo(38+q*24,-86-q*80);x.stroke()}x.globalAlpha=1}
  x.fillStyle='#24102b44';hull(5,6,1);x.fillStyle='#a82a1b';hull(0,4,1.04);x.fillStyle='#fffaf0';hull(0,0,1);x.fillStyle='#d9b48a';hull(0,-2,.82);
  rr(-22,-52,44,74,9,'#fff');rr(-22,14,44,9,5,'#cfd9e6');for(let i=0;i<4;i++)for(const a of[-17,7])rr(a,-46+i*14,10,8,2,'#7cc4d6');rr(-9,-88,18,24,5,'#e8432e');rr(-9,-80,18,6,0,'#fff');dot(0,-88,7,PLUM);for(let i=0;i<2;i++){const q=(t*.6+i/2)%1;dot(Math.sin(t+i)*4,-96-q*26,5+q*5,`rgba(255,255,255,${.4*(1-q)})`)}
  if(y.n>0&&y.t<14)for(let i=0;i<Math.min(6,y.n);i++)person(-20+i%3*20,34+(i/3|0)*16,COL[y.c],0,0,(i*5+2)%24,0,0);x.restore();
  if(y.t<14){const z=ui();x.save();x.translate(X,Y-10);x.scale(z,z);rr(-23,-23,46,46,13,'#fff');rr(-19,-19,38,38,10,COL[y.c]);txt(y.c+1,0,1,25,'#fff');x.restore()}}
function hull(a,b,k){x.beginPath();x.moveTo(a,b+86*k);x.quadraticCurveTo(a+42*k,b+50*k,a+38*k,b);x.lineTo(a+34*k,b-84*k);x.quadraticCurveTo(a,b-96*k,a-34*k,b-84*k);x.lineTo(a-38*k,b);x.quadraticCurveTo(a-42*k,b+50*k,a,b+86*k);x.fill()}
function roofs(X0,Y0,X1,Y1){const T=PL.slice(0,shown()).map(p=>p.tx),lo=Math.min(...T,100),hi=Math.max(...T,300);
  ROOF.forEach(([a,b,w,h],i)=>{if(b>690||mapId==='harbor'&&a<4||a>X1||a+w<X0||b+h<Y0||a+w>140&&a<260&&b<220||a+w>lo-46&&a<hi+46&&b+h>0||b+h>-108&&b<60&&a+w>-50&&a<(mapId==='harbor'?545:452))return;
    rooftop(a,b,w,h,i)})}
function building(k,p,o,up){if(o<.95)return building0(k,p,o,up);x.save();x.translate(p.x,p.y);sprite('b'+k+(up?1:0),124,134,62,116,()=>building0(k,{x:0,y:0},9,up),k==='walkway'||k==='works'||k==='garden'?2:5);x.restore()}
function building0(k,p,o,up){const q=pop(o);x.save();x.translate(p.x,p.y);const z=q*({clock:.92,box:.92}[k]||1)*(up?1.08:1);x.scale(z,z);if(up){x.fillStyle='#f0a315';x.beginPath();x.ellipse(0,1,48,11,0,0,7);x.fill();x.fillStyle='#ffd45e';x.beginPath();x.ellipse(0,-1,48,11,0,0,7);x.fill()}ART[k](G.t);if(up){dot(33,-3,9.5,'#fff');dot(33,-3,8,'#e08a00');txt('★',33,-2.500,11,'#fff')}x.restore();x.globalAlpha=1;x.lineCap='butt'}
function heart(X,y,q){for(const[w,c]of[[1.35,'#fff'],[1,'#e8305a']]){const s=q*w;x.fillStyle=c;x.beginPath();x.moveTo(X,y+s);x.bezierCurveTo(X-s*1.7,y-s*.1,X-s*.9,y-s*1.25,X,y-s*.4);x.bezierCurveTo(X+s*.9,y-s*1.25,X+s*1.7,y-s*.1,X,y+s);x.fill()}}
function render(){const d=cv.width/cw||1;x.setTransform(S*d,0,0,S*d,(cw/2-cx*S)*d,(ch/2-cy*S)*d);const[X0,Y0]=world(0,0),[X1,Y1]=world(cw,ch),z=ui(),les=G.mode==='play'?lesson():null;
  tick++;const still=G.plan||G.open.some(o=>o<1)?tick:0,view1=[mapId,cw,ch,cv.width,S.toFixed(4),cx.toFixed(2),cy.toFixed(2),G.np,look,count()>=LK().need,still,mapId==='harbor'?bottom():0].join();
  layer('back',[view1,G.dark,G.day%7===5].join(),()=>{
  x.fillStyle=G.dark?'#2a1c36':G.day%7===5?LK().f:LK().g;x.fillRect(X0,Y0,X1-X0,Y1-Y0);
  roofs(X0,Y0,X1,Y1);if(mapId==='harbor')sea(X0,Y0,X1,Y1);
  x.lineCap='butt';x.strokeStyle='#1a0c2026';x.lineWidth=62;x.beginPath();x.moveTo(200,TOP+2);x.lineTo(200,-1600);x.stroke();x.strokeStyle=mix(LK().g,LK().need===2?.42:-.24);x.lineWidth=56;x.stroke();x.strokeStyle=LK().tie;x.lineWidth=46;x.setLineDash([6,10]);x.beginPath();x.moveTo(200,TOP);x.lineTo(200,-1600);x.stroke();x.setLineDash([]);x.strokeStyle=LK().rail;x.lineWidth=4;x.beginPath();for(const o of[186,214]){x.moveTo(o,TOP+4);x.lineTo(o,-1600)}x.stroke();
  if(G.plan&&!G.plan.k)track(G.plan.r,clamp(FORK/routes[G.plan.r].length/4+G.plan.t/BUILD*.75,0,1));for(let i=G.np-1;i>=0;i--)track(i);ISL.forEach((_,i)=>{if(openIsl(i))island(i)});
  });
  const f=first();if(G.sw!==null&&G.np>1){const p=routes[G.sw];x.strokeStyle=COL[G.sw];x.lineWidth=9;x.lineCap='round';x.beginPath();for(let i=(FORK-10)/4|0;i<(FORK+190)/4;i++)x.lineTo(...p[i]);x.stroke();const e=at(G.sw,FORK+186);x.save();x.translate(e.x,e.y);x.rotate(e.a);x.fillStyle=COL[G.sw];x.beginPath();x.moveTo(20,0);x.lineTo(-4,-17);x.lineTo(-4,17);x.fill();x.restore()}
  // entrance hall and platforms
  for(let s=0;s<G.np;s++)if(G.spill[s]){const p=PL[s];x.fillStyle='#7b4a2a';x.beginPath();x.ellipse(p.mid,374,23,12,.2,0,7);x.ellipse(p.mid+15,383,8,5,0,0,7);x.fill();x.fillStyle='#a9714a';x.beginPath();x.ellipse(p.mid-6,370,9,3,.2,0,7);x.fill()}
  if(G.day>5){rr(184,262,32,30,5,'#7d6084');rr(188,266,24,22,3,'#24102b');dot(200,277,5,G.dark?'#ff5a40':'#4fd08a')}
  for(let s=0;s<G.np;s++)if(!G.demo&&G.pax[s].length>room()){const p=PL[s],I=ISL[p.is],a=p.is?I.a:s?200:I.a,w=p.is?I.b-I.a:96;x.globalAlpha=calm?.16:.13+Math.sin(G.t*5)*.07;rr(a,206,w,330,p.is?20:14,'#e23d28');x.globalAlpha=1}
  // signal
  const red=f?.held;rr(150,2,20,42,8,'#24102b');dot(160,13,6.5,red&&(calm||Math.sin(G.t*9)>-.3)?'#ff5a40':'#5d2a35');dot(160,32,6.5,red?'#27483d':'#4fd08a');
  if(mapId==='harbor'){ferry();jetty()}
  G.trains.forEach(train);
  concourse();
  // people
  const J=jobs(),all=[];G.w.forEach(w=>{const j=w.o?.mine&&(w.o.id?J.find(j=>j.id===w.o.id):w.o);if(!j)return;x.strokeStyle=STAFF[G.w.indexOf(w)];x.lineWidth=3;x.setLineDash([3,8]);x.lineCap='round';x.beginPath();x.moveTo(w.x,w.y+8);const[a,b]=steer(w,j.x,j.y);x.lineTo(a,b+8);x.lineTo(j.x,j.y+8);x.stroke();x.setLineDash([])});
  G.pax.forEach((P,s)=>P.forEach(p=>all.push([p.y,()=>{person(p.x,p.y-(p.b&&!p.bag&&!calm?Math.abs(Math.sin((p.x+p.y)*.16))*5:0),COL[s],(p.x+p.y)*.42,0,p.h%24,p.f||0,p.mv);if(p.bag){oval(p.x+16,p.y+12,10,3,'#1a0c2030');rr(p.x+12,p.y-15,7,7,2,'#4b2410');x.fillStyle=grad(p.x+7,0,p.x+24,0,'#b9683a','#8a4a24','#6a3517');x.beginPath();x.roundRect(p.x+7,p.y-9,17,20,4);x.fill();rr(p.x+7,p.y-4,17,2.6,0,'#ffc93c');rr(p.x+7,p.y+4,17,2.6,0,'#ffc93c');dot(p.x+10,p.y+11.5,1.8,'#24102b');dot(p.x+21,p.y+11.5,1.8,'#24102b')}}])));
  if(G.dog){const q=G.dog;all.push([q.y,()=>{x.save();x.translate(q.x,q.y);x.scale(q.left?-1.25:1.25,1.25);const b=q.w>0?0:Math.sin(q.f)*2.5;x.fillStyle='#3d214533';x.beginPath();x.ellipse(0,8,12,3.5,0,0,7);x.fill();for(const a of[-7,-3,4,8])rr(a-1.5,1+(a%2?b:-b)*.5,3.4,7,1.5,'#b0713a');x.save();x.translate(-10,-3);x.rotate(-.7+Math.sin(G.t*18)*.45);rr(-7,-2,9,4,2,'#d18f4f');x.restore();rr(-10,-6,20,10,5,'#d18f4f');dot(11,-9,7,'#e0a466');rr(3,-15,5,10,2.5,'#8a5527');rr(14,-8,6,4,2,'#f3d3a6');dot(19.5,-7.5,1.6,PLUM);dot(12.5,-10,1.3,PLUM);rr(4,-3,8,2.4,1,'#e23d28');x.restore();if(q.ok)heart(q.x,q.y-30,8)}])}
  all.push([WALL+20,()=>{rr(200-41,WALL+3,82,16,5,PLUM);rr(200-41,WALL+3,82,5,5,'#5c3868');txt('Entrance',200,WALL+11.500,12,'#ffe9bf');}]);
  G.outs.forEach(p=>all.push([p.y,()=>person(p.x,p.y,COL[p.s],(p.x+p.y)*.42,0,p.h%24,p.f||0,1)]));
  G.w.forEach((w,i)=>all.push([w.y,()=>person(w.x,w.y+(w.work?Math.sin(G.t*30)*2:0),STAFF[i%4],w.f*1.3,1,[1,7,13,4][i%4],Math.hypot(w.vx,w.vy)<8?(w.work?1:0):Math.abs(w.vx)>Math.abs(w.vy)?(w.vx<0?2:3):w.vy<0?1:0,Math.hypot(w.vx,w.vy)>8)]));
  if(G.bus>0)all.push([300,()=>{person(200,304,'#d6409f',0,0,2,0,0);x.save();x.translate(204,308);x.rotate(-.5);dot(0,0,9,'#b5651d');rr(5,-2.5,20,5,2,'#5b2f1d');dot(0,0,3,PLUM);x.restore();for(let i=0;i<3;i++){const q=(G.t*.7+i/3)%1;x.globalAlpha=1-q;txt('♪',176+i*24+Math.sin(q*6)*5,284-q*36,22,'#d6409f');x.globalAlpha=1}}]);
  all.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());for(const b of G.bits)dot(b.x,b.y,b.r*Math.min(1,b.t*2),b.c);
  if(G.dark){dim??=document.createElement('canvas');dim.width=cw/4|0;dim.height=ch/4|0;const q=dim.getContext('2d');q.scale(S/4,S/4);q.translate(-X0,-Y0);q.fillStyle='#0d0716d8';q.fillRect(X0,Y0,X1-X0,Y1-Y0);q.globalCompositeOperation='destination-out';
    const lamp=(X,y,r)=>{const g=q.createRadialGradient(X,y,r*.25,X,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(X-r,y-r,2*r,2*r)};G.w.forEach(w=>lamp(w.x,w.y,90));lamp(200,280,60);G.trains.forEach(t=>{const p=at(t.r??0,t.d+24);lamp(p.x,p.y,85)});x.drawImage(dim,X0,Y0,X1-X0,Y1-Y0)}
  // chores: small and quiet, since staff get to them
  if(G.mode!=='menu'&&G.mode!=='place'){for(const j of J){const p=G.prog[j.id]||0,mine=G.w.some(w=>w.o?.id===j.id&&w.o.mine);pill(j.l,j.tx,j.ty,48,z*.72,mine?'#ffc93c':CREAM,PLUM,p)}
  if(les){const go=les.k==='go',jn=les.k==='join',T=PL.slice(0,G.np).map(p=>p.tx),h=go?[PL[les.s].tx-52,250,104,280]:jn?(q=>[Math.min(q.tx-46,q.mid-46),140,Math.abs(q.mid-q.tx)+92,392])(PL[les.s]):[Math.min(...T)-46,140,Math.max(...T)-Math.min(...T)+92,392];x.fillStyle='#24102bb8';x.beginPath();x.rect(X0,Y0,X1-X0,Y1-Y0);x.roundRect(...h,26);x.fill('evenodd');x.strokeStyle='#fff';x.lineWidth=3.5;x.beginPath();x.roundRect(...h,26);x.stroke();
    for(const q of go?[[PL[les.s].tx,372]]:jn?[[PL[les.s].mid,430]]:PL.slice(0,G.np).filter((_,i)=>!busy(i)).map(p=>[p.tx,400])){const u=calm?.5:(G.t*.9)%1;x.globalAlpha=1-u;x.lineWidth=5;x.beginPath();x.arc(...q,16+u*30,0,7);x.stroke();x.globalAlpha=1;dot(...q,13,'#fff');dot(...q,9,'#e23d28')}}
  // platform signs double as the route control
  if(les?.k!=='go'&&G.np>1)for(let s=0;s<G.np;s++){const p=PL[s],n=G.pax[s].length,over=n>room(),ask=G.sw===null&&f&&f.d>HOLD-260,k=z*pop(G.open[s])*(ask&&!calm?1+Math.sin(G.t*6)*.04:1);x.save();x.translate(p.tx,180);x.scale(k,k);
    rr(-27,-27,54,72,14,G.sw===s?'#ffc93c':ask?'#fff':CREAM);rr(-22,-22,44,42,10,COL[s]);txt(s+1,0,0,28,'#fff');if(over)rr(-22,23,44,18,8,calm||Math.sin(G.t*9)>-.2?'#c42613':'#8f1c0f');pip(-9,32,over?'#fff':PLUM);txt(n,9,33,16,over?'#fff':PLUM);x.restore()}
  if(!les&&f&&!G.demo&&G.sw===null&&f.d>HOLD-260&&!G.dark)for(let s=0;s<G.np;s++)if(joinable(s)&&leftover(s)>=3){joinSeen[s]=performance.now();pill('Join',PL[s].tx,180+68*z,64,z,'#fff',PLUM,0,18)}
  // go buttons
  if(les?.k!=='route'&&les?.k!=='join')for(let s=0;s<G.np;s++){const t=docked(s);if(!t||t.jam||les&&les.s!==s)continue;const left=1-t.wait/due(t),late=left<=0;pill(t.n?`Go +${pay(t)}`:'Go',PL[s].tx,500,88,z*(late&&!calm&&!les?1+Math.sin(G.t*9)*.05:1),late?'#c42613':'#e3cfae',late?'#fff':PLUM,Math.max(0,left),pay(t)>99?16:18)}
  if(!les&&f){const q=at(0,Math.min(f.d,HOLD)-20);if(f.held){const l={ask:'Where to?',busy:`${G.sw+1} is busy`,dark:'No signal'}[f.held];pill(l,q.x+72*z,q.y,104,z,'#c42613','#fff')}else if(f.x)pill('Express',q.x+64*z,q.y,84,z,'#ffc93c',PLUM)}
  for(const q of G.fl){x.globalAlpha=Math.min(1,(1.3-q.t)*3);const h=21*z;x.font=`900 ${h}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=6*z;x.lineJoin='round';x.strokeStyle='#fff';x.strokeText(q.s,q.x,q.y-q.t*28);txt(q.s,q.x,q.y-q.t*28,h,q.c);x.globalAlpha=1}}
  // messages and weather sit on the glass, not in the world
  x.setTransform(d,0,0,d,0,0);if(LK().bit&&!calm){x.fillStyle=LK().bit;for(let i=0;i<46;i++){const v=18+i*7%26,Y=(G.t*v+i*137)%(ch+20)-10,X=(i*89+Math.sin(G.t*.7+i)*22)%cw,q=1.6+i%3;x.globalAlpha=.55+i%4*.1;x.beginPath();x.ellipse((X+cw)%cw,Y,q*1.3,LK().need===5?q*.75:q*1.3,G.t+i,0,7);x.fill()}x.globalAlpha=1}const m=Math.min(1,(cw-16)/360);
  if(les){x.save();x.translate(cw/2,Math.min(ch-padB-50,(590-cy)*S+ch/2+20));x.scale(m,m);rr(-178,-36,356,72,26,CREAM);les.L.forEach((a,i)=>txt(a,0,-13+i*27,18,PLUM));x.restore()}
  hud()}

// ---- floating controls
const was={},put=(k,v,f)=>{if(was[k]!==v){was[k]=v;f(v)}};
function hud(){const on=!G.demo&&G.mode!=='over';put('hud',on,v=>$('hud').classList.toggle('off',!v));put('tip',G.mode==='place'?G.placing:'',v=>{if(v){$('tn').textContent=`Where should the ${UPS[v][0].toLowerCase()} go?`;const f=PALS[v].filter(has);$('tb').textContent=PLACE[ZONE[v]]+(f.length?', ideally next to your '+names(f)+'.':'. Tap a spot.')}$('tip').classList.toggle('on',!!v)});put('title',!!G.demo,v=>$('title').classList.toggle('off',!v));if(!on&&!was.note)return;
  {was.sc??=G.score;const d=G.score-was.sc;if(d<0||d>4000||calm)was.sc=G.score;else if(d){was.sc+=Math.max(1,Math.ceil(d*.16));if(was.sc>G.score)was.sc=G.score}if(d>=20&&!was.pump){was.pump=1;const e=$('score');e.classList.remove('pump');void e.offsetWidth;e.classList.add('pump')}if(!d)was.pump=0;put('score',was.sc,v=>$('score').textContent=v)}put('worry',on&&G.mode==='play'?Math.round(clamp((2.2-G.pat)/2.2,0,1)*10)/10:0,v=>$('worry').style.opacity=v);put('day',G.day,v=>$('day').textContent=v);put('ring',Math.round(clamp(G.clock/DAYLEN,0,1)*200)/2,v=>$('ring').style.strokeDashoffset=100-v);
  put('pat',Math.round(G.pat/6*200)/200,v=>$('pat').style.transform=`scaleX(${v})`);put('low',G.leak>.02||G.pat<2,v=>$('mood').classList.toggle('low',v));
  put('roll',G.roll>0?streakX():0,v=>{$('roll').textContent='×'+v;$('roll').hidden=v<=1});put('g',LK().g,v=>{document.body.style.background=v});
  const n=G.mode==='play'&&!lesson()?G.ban:null;put('note',n?n.a+n.b:'',v=>{if(n){$('nt').textContent=n.a;$('nb').textContent=n.b;$('note').classList.toggle('st',!!n.st)}$('note').classList.toggle('on',!!v)})}

// ---- the run is kept on this device, so leaving the app doesn't lose it
const enter=g=>{setMap(g.map||'town');G=g;rezone();[view.a,view.b]=VIEW[G.np-1];floor=low();ceil=high();[dl,dr]=deckEnds()};
const save=()=>{if(!G||G.demo||G.dev)return;try{const k=G.daily?'eidDay1':MAP().run;if(G.mode==='over')horse.storage.removeItem(k);else horse.storage[k]=JSON.stringify(G)}catch{}};
const grown=g=>g?.ver===9||g?.ver===8?{...fresh(),...g,ver:9,zv:g.zv||0,map:g.map||'town'}:null,savedDaily=()=>{try{const g=JSON.parse(horse.storage.eidDay1);return g?.daily===today()?grown(g):null}catch{return null}},saved=(m=home)=>{try{const g=JSON.parse(horse.storage[MAPS[m].run]);return grown(g)}catch{return null}};
// A little station runs by itself behind the title.
function demo(){if(!openMap(home))home='town';setMap(home);G=fresh();Object.assign(G,{demo:1,np:5,open:[9,9,9,9,9],day:5,clock:1e9,grow:0,next:.5});for(const k of['cafe','clock','garden','band','staff','statue','bus'])G.built.push({k,n:freePlot(k),o:9});[view.a,view.b]=VIEW[4];floor=low();ceil=high();[dl,dr]=deckEnds();for(let i=0;i<900;i++)selfRun(1/30)}
function selfRun(dt){if(G.sw===null||busy(G.sw)){const f=PL.map((_,s)=>s).filter(s=>s<G.np&&!busy(s));if(f.length)G.sw=f.sort((a,b)=>G.pax[b].length-G.pax[a].length)[0]}step(dt);G.pat=6;for(const t of G.trains)if(t.st==='stop'&&!t.jam&&t.wait>6)leave(t)}

// ---- developer menu: start anywhere, set anything off. Tap the title five times,
// or open the page at #dev, or straight into a run with #dev-harbor-12, #dev-town-6-all, #dev-town-3-dark
let dv={map:'town',day:6,np:0,b:'auto',tw:'',god:false,teach:false},devOn=false;try{devOn=horse.storage.eidDevOn==='1';dv={...dv,...JSON.parse(horse.storage.eidDev||'{}')}}catch{}
const showDev=on=>{devOn=on;try{horse.storage.eidDevOn=on?'1':'0'}catch{}},relearn=()=>{try{learned=JSON.parse(horse.storage.eidLearned5||'{}')}catch{learned={}}};
const autoNp=()=>dv.np||Math.min(MAPS[dv.map].np,dv.day<2?1:2+Math.floor(dv.day/3));
function launch(){try{horse.storage.eidDev=JSON.stringify(dv)}catch{}setMap(dv.map);if(dv.teach)learned={};G=fresh();const np=Math.min(PL.length,autoNp());Object.assign(G,{dev:1,tw:dv.tw||null,np,open:Array(np).fill(9),grow:np>1?0:8,sw:np>1?null:0,t:5});
  const all=Object.keys(UPS),n=dv.b==='all'?12:dv.b==='none'?0:clamp(dv.day-1-Math.max(0,np-2),0,12);for(const k of all.sort(()=>Math.random()-.5).slice(0,n)){G.built.push({k,n:freePlot(k),o:9});if(k==='staff')hire()}if(dv.b==='all'&&dv.day>12)for(const k of all)G.up[k]=1;
  if(dv.day>1){G.day=dv.day-1;nextDay()}G.nq=[];G.pat=6;for(let s=0;s<np;s++)for(let i=0;i<3+s%3;i++)rider(s,{x:PL[s].mid+rnd(-14,14),y:430+i*12});
  U.z=1;U.x=U.y=0;U.back=null;[view.a,view.b]=VIEW[np-1];floor=low();ceil=high();[dl,dr]=deckEnds();page=null;G.mode='play';show()}
const SETOFF={ferry:['Ferry',()=>{G.fy=null;G.fn=0;if(G.day<2)G.day=2}],express:['Express'],concert:['Concert'],busker:['Busker'],change:['Platform change'],dog:['Lost puppy'],power:['Power cut'],spill:['Spill',()=>{G.spill[any()]=1}],jam:['Door jam',()=>{const t=G.trains.find(t=>t.st==='stop');if(t)t.jam=true}],join:['Crowd to join',()=>{const s=Math.max(0,PL.findIndex((_,s)=>s<G.np&&docked(s)));for(let i=0;i<14;i++)rider(s,{x:PL[s].mid,y:470,run:1});if(G.day<3)G.day=3}],low:['Low patience',()=>{G.pat=1}],end:['End the day',()=>{G.clock=.01}]};
function fromHash(){const m=/^#dev(?:-(town|harbor))?(?:-(\d{1,2}))?(?:-([a-z]+))?$/.exec(location.hash);if(!m)return false;showDev(true);if(m[1]||m[2])dv={map:'town',day:6,np:0,b:'auto',tw:'',god:false,teach:false};if(m[1])dv.map=m[1];if(m[2])dv.day=clamp(+m[2],1,40);if(m[3]){if(/^(all|none|auto)$/.test(m[3]))dv.b=m[3];else if(TWISTS[m[3]])dv.tw=m[3]}if(m[1]||m[2]){launch();return true}page='dev';return false}

// ---- sheets
const I={arcade:'<svg viewBox="0 0 24 24"><path d="M4 9.5h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM7.5 14.5h3M9 13v3M15 13.5v.1M17 15.5v.1M8 9.5 12 5l4 4.5"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M12 3.500v11M8 7.500l4-4 4 4M8.500 10.500H6v10h12v-10h-2.500"/></svg>',dev:'<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4.500l-4 15"/></svg>',pin:'<svg viewBox="0 0 24 24"><path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/></svg>',look:'<svg viewBox="0 0 24 24"><path d="M12 3.500s6.500 6.300 6.500 11a6.500 6.500 0 0 1-13 0c0-4.700 6.500-11 6.500-11z"/></svg>',tick:'<svg viewBox="0 0 18 16" style="width:18px;color:var(--ok);stroke-width:2.800"><path d="m2 8.500 4.500 4.500L16 3"/></svg>',go:'<svg viewBox="0 0 9 16"><path d="M1.500 1.500 7.500 8l-6 6.500"/></svg>',fork:'<svg viewBox="0 0 24 24"><path d="M12 21v-8M12 13C12 9 6 9 6 4M12 13c0-4 6-4 6-9M3.500 6.500 6 4l2.500 2.500M15.500 6.500 18 4l2.500 2.500"/></svg>',time:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>',build:'<svg viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10zM10 20v-6h4v6"/></svg>',snd:'<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM17 9a4.500 4.500 0 0 1 0 6"/></svg>'};
const ico=(c,k)=>`<span class="ico" style="background:${c};flex:none">${I[k]}</span>`;
function thumbs(sel,ks){const old=x;document.querySelectorAll(sel).forEach((q,i)=>{q.width=q.height=168;x=q.getContext('2d');if(ks[i]==='hotel'){x.scale(1.42,1.42);x.translate(59,108)}else{x.scale(1.62,1.62);x.translate(52,96)}ART[ks[i]](ks[i]==='bus'?-1:1)});x=old}
const names=(l,w='and')=>{const a=l.map(k=>UPS[k][0].toLowerCase());return a.length>1?a.slice(0,-1).join(', ')+' '+w+' '+a.at(-1):(w==='or'?'a ':'')+a[0]};
const dailyRow=()=>{const t=TWISTS[twistOf(today())],d=dly.date===today()?dly.best:0,n=run();return`<div class="list"><button class="row today" data-a="daily"><canvas></canvas><span><b>${t[0]}</b>${savedDaily()?'Carry on with today’s station':d?`Today’s best: ${d}`:'Today’s station. '+t[1]}${n>1?`<em>${n} days in a row</em>`:''}</span>${I.go}</button></div>`};
let page=null,fast=false;try{fast=horse.storage.eidFast==='1'}catch{}
const ARCADE=null,arcRow=()=>ARCADE?`<div class="list" style="margin-top:14px"><a class="row" href="${ARCADE}?book" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>Arcade stamp book</b>Stamps from every game, together</span><i class="val">${Object.keys(arcJ('arcStamps')).length} of ${Object.keys(ARCST).length}</i>${I.go}</a></div>`:'';
const openMap=m=>!MAPS[m].need||count()>=MAPS[m].need;
const links=()=>`<div class="list">${G.demo?`<button class="row" data-a="where">${ico('#2c8f4e','pin')}<span><b>Station</b></span><i class="val">${MAPS[home].n}</i>${I.go}</button>`:''}<button class="row" data-a="stamps">${ico('#c23a8e','star')}<span><b>Stamps</b></span><i class="val">${count()} of ${Object.keys(STAMPS).length}</i>${I.go}</button><button class="row" data-a="look">${ico('#6f55c9','look')}<span><b>Station look</b></span><i class="val">${LK().n}</i>${I.go}</button>${devOn?`<button class="row" data-a="dev">${ico('#5b5f6b','dev')}<span><b>Developer</b></span>${I.go}</button>`:''}${ARCADE&&G.demo?`<a class="row" href="${ARCADE}" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>More games</b></span><i class="val">Arcade</i>${I.go}</a>`:''}</div>`;
const head=(h,p)=>`<div class="bar"><button data-a="back" aria-label="Back"><svg viewBox="0 0 9 16"><path d="M7.5 1.5 1.5 8l6 6.500"/></svg></button><h2>${h}</h2></div><p>${p}</p>`;
function postcards(){const old=x;document.querySelectorAll('.map canvas').forEach((q,i)=>{q.width=660;q.height=270;x=q.getContext('2d');x.scale(1.5,1.5);const hb=i===1,l=LK();x.fillStyle=l.g;x.fillRect(0,0,440,180);for(let k=0;k<9;k++){const a=(k*97+20)%430+(hb?60:0),b=k*53%150;rr(a,b,44,38,6,l.roof[k%3])}
    for(const t of hb?[190,262,334,406]:[60,132,204,276,348]){x.fillStyle=l.tie;for(let y=0;y<180;y+=9)x.fillRect(t-14,y,28,4);x.fillStyle=l.rail;x.fillRect(t-9,0,2.5,180);x.fillRect(t+6.500,0,2.5,180)}
    if(hb){x.fillStyle='#ead3a0';x.fillRect(0,0,128,180);x.fillStyle='#2b7f9b';x.beginPath();x.moveTo(0,0);for(let y=0;y<=180;y+=10)x.lineTo(112+Math.sin(y*.05)*7,y);x.lineTo(0,180);x.fill();x.save();x.translate(56,66);x.scale(.62,.62);x.fillStyle='#a82a1b';hull(0,4,1.04);x.fillStyle='#fffaf0';hull(0,0,1);rr(-22,-52,44,74,9,'#fff');for(let k=0;k<4;k++)for(const a of[-17,7])rr(a,-46+k*14,10,8,2,'#7cc4d6');rr(-9,-88,18,24,5,'#e8432e');x.restore()}
    const L=hb?122:14;rr(L,126,440-L-14,80,14,'#c99f6c');rr(L,126,440-L-14,72,14,'#ffe9bf');['cafe','garden','clock','hotel','band'].slice(0,hb?4:5).forEach((k,n)=>{x.save();x.translate(L+42+n*78,176);x.scale(.72,.72);ART[k](1);x.restore();x.globalAlpha=1});
    const T=hb?[262,1]:[132,0];for(let k=0;k<2;k++){rr(T[0]-19,20+k*46,38,42,7,DARK[T[1]]);rr(T[0]-19,20+k*46,34,42,7,COL[T[1]])}});x=old}
function show(){const o=$('ov'),c=$('card'),m=G.mode;save();o.classList.toggle('on',m!=='play'&&m!=='place');o.classList.toggle('clear',m==='menu');c.inert=m==='play'||m==='place';if(c.inert)return;c.scrollTop=0;c.style.transform='';const grab='<div class="grab"></div>';
  if(page==='dev'){const step=(k,n,v,d='')=>`<div class="row"><span><b>${n}</b>${d}</span><button class="stp" data-d="${k}:-1" aria-label="Less">−</button><b class="num">${v}</b><button class="stp" data-d="${k}:1" aria-label="More">+</button></div>`,pick=(k,n,v)=>`<button class="row" data-d="${k}:1"><span><b>${n}</b></span><i class="val">${v}</i>${I.go}</button>`,sw=(k,n,d)=>`<button class="row" data-d="${k}:1" role="switch" aria-checked="${dv[k]}"><span><b>${n}</b>${d}</span><i class="sw"></i></button>`;
    c.innerHTML=head('Developer','Test runs never touch your saves, bests or stamps.')+`<div class="list dev">${pick('map','Station',MAPS[dv.map].n)}${step('day','Day',dv.day)}${step('np','Platforms',dv.np||'Auto',dv.np?'':`${autoNp()} for this day`)}${pick('b','Buildings',{auto:'Right for the day',none:'None',all:'All of them'}[dv.b])}${pick('tw','Twist',dv.tw?TWISTS[dv.tw][0]:'None')}</div><div class="list dev">${sw('god','Endless patience','')}${sw('teach','Replay the lessons','')}</div><button class="go" data-a="launch">Launch</button><button class="sub" data-a="devoff">Hide this menu</button>`;return}
  if(page==='stamps'){c.innerHTML=head('Stamps','Collect them to unlock new looks.')+`<div class="grid">${Object.entries(STAMPS).map(([k,[n,d]])=>`<div class="stamp${stamps[k]?'':' no'}"><canvas></canvas><b>${n}</b>${d}</div>`).join('')}</div>${arcRow()}`;return thumbs('.stamp canvas',Object.values(STAMPS).map(q=>q[2]))}
  if(page==='where'){c.innerHTML=head('Station','Each one has its own run and its own best score.')+Object.entries(MAPS).map(([k,M])=>{const ok=openMap(k),g=saved(k),b=bestOf(k);return`<button class="map${home===k?' on':''}" data-m="${k}" ${ok?'':'disabled'}><canvas></canvas><span><b>${M.n}</b>${ok?M.d:`Unlocks at ${M.need} stamps. You have ${count()}.`}${ok&&(g||b)?`<em>${[g?`Day ${g.day} in progress`:'',b?`Best ${b}`:''].filter(Boolean).join(' · ')}</em>`:''}</span></button>`}).join('');postcards();return}
  if(page==='look'){const n=count();c.innerHTML=head('Station look','Every look plays the same.')+`<div class="list" role="radiogroup">${Object.entries(LOOKS).map(([k,l])=>`<button class="row" role="radio" aria-checked="${LK()===l}" data-l="${k}" ${n<l.need?'disabled':''}><i class="sq" style="background:linear-gradient(135deg,${l.g} 50%,${l.roof[0]} 50%)"></i><span><b>${l.n}</b>${n<l.need?`Unlocks at ${l.need} stamps`:''}</span>${LK()===l?I.tick:''}</button>`).join('')}</div>`;return}
  if(m==='menu'){const g=saved();c.innerHTML=(best||g?'<div style="height:6px"></div>':`<div class="list" style="margin-top:6px"><div class="row">${ico('#2f62e0','fork')}<span><b>Send each train somewhere</b>Pick the platform that needs it most.</span></div><div class="row">${ico('#e08a00','time')}<span><b>Choose when it leaves</b>More riders pay more, but don't run late.</span></div><div class="row">${ico('#2c8f4e','build')}<span><b>Grow your station</b>Build something new after every day.</span></div></div>`)+`${g?`<button class="go" data-a="resume">Continue day ${g.day}</button><button class="sub" data-a="new">New station</button>`:'<button class="go" data-a="new">Play</button>'}${best||count()?'<div style="height:14px"></div>'+dailyRow()+links():''}${bestOf(home)?`<p class="foot" style="text-align:center">Best score${bestOf('harbor')?` at ${MAPS[home].n}`:''}: <b>${bestOf(home)}</b></p>`:''}<p class="foot kb">Keyboard: 1 to 7 picks a platform. Two players can take over the staff with W A S D and F, or the arrows and Enter.</p>`}
  if(m==='menu'&&(best||count()))thumbs('.today canvas',[TWISTS[twistOf(today())][2]]);
  if(m==='paused')c.innerHTML=`${grab}<h2>Paused</h2><p>${G.daily?`${TWISTS[G.tw][0]}, day ${G.day} of ${DAILY}. ${TWISTS[G.tw][1]}`:'The trains have agreed to wait.'}</p><div class="list"><button class="row" data-a="sound" role="switch" aria-checked="${!muted}">${ico('#e23d28','snd')}<span><b>Sound</b></span><i class="sw"></i></button><button class="row" data-a="fast" role="switch" aria-checked="${fast}">${ico('#e08a00','time')}<span><b>Double speed</b></span><i class="sw"></i></button></div>${G.dev?`<div class="list"><button class="row" data-a="dev">${ico('#5b5f6b','dev')}<span><b>Developer</b></span>${I.go}</button></div>`:links()}${G.dev?`<div class="chips">${Object.entries(SETOFF).filter(([k])=>k!=='ferry'||mapId==='harbor').map(([k,[n]])=>`<button data-e="${k}">${n}</button>`).join('')}</div>`:''}<button class="go" data-a="play">Resume</button><button class="sub" data-a="home">${G.dev?'End test run':'Save and go to title'}</button>`;
  const likes=u=>{const f=!PALS[u]?[]:PALS[u].filter(has);return f.length?`<em>Good next to your ${names(f)}</em>`:''};
  if(m==='pick'){const n=G.day+1,ex=u=>u.startsWith('up:')?u.slice(3):'',name=u=>u==='platform'?`Platform ${G.np+1}`:ex(u)?`Bigger ${UPS[ex(u)][0].toLowerCase()}`:UPS[u][0],why=u=>u==='platform'?'Another place to send trains, and more trains to send.':ex(u)?`Expand it: ${PERK[ex(u)]}.`:UPS[u][1];
    c.innerHTML=`<h2 style="margin-top:12px">Day ${G.day}${G.daily?` of ${DAILY}`:''} done</h2><p>+${G.score-G.d0.s} points from ${G.riders-G.d0.r} riders. ${G.offer.length?'What should we build next?':'Everything is built. Enjoy it.'}</p>`+(G.offer.length?`<div class="list pick">${G.offer.map(u=>`<button class="row" data-u="${u}"><canvas></canvas><span><b>${name(u)}</b>${why(u)}${likes(u)}</span>${I.go}</button>`).join('')}</div>`:'<button class="go" data-u="">Start the day</button>')+(NEWS[n]&&!(G.tw==='dark'&&n===6)?`<p class="foot"><b>Tomorrow:</b> ${mapId==='harbor'&&SEA[n]||NEWS[n]}</p>`:'');thumbs('.pick canvas',G.offer.map(u=>u.replace('up:','')))}
  if(m==='over'){const W=[['Late trains',G.why.late],['Trains stuck at the signal',G.why.wait],['Crowded platforms',G.why.crowd]],T=W.reduce((a,b)=>a+b[1],0)||1;c.innerHTML=`<h2 style="margin-top:12px">${G.won?'You made it!':G.rec&&!G.daily?'New best!':'Station closed'}</h2><p>${G.won?`${TWISTS[G.tw][0]} is done.`:'The passengers ran out of patience.'}${G.daily?G.rec?' That is today’s best.':` Today’s best is ${dly.best}.`:G.rec?'':` Your best here is ${bestOf(mapId)}.`}${G.daily&&run()>1?` ${run()} days in a row.`:''}${G.got.length?` New stamps: ${G.got.map(k=>STAMPS[k][0]).join(', ')}.`:''}${G.arcGot?.length?` Arcade stamps: ${G.arcGot.join(', ')}.`:''}</p><div class="list three"${(n=>n>8?' style="--n:18px"':n>7?' style="--n:20px"':n>6?' style="--n:22px"':'')(Math.max(...[G.score,G.riders,G.day].map(v=>String(v).length)))}><div><b>${G.score}</b><span>points</span></div><div><b>${G.riders}</b><span>riders</span></div><div><b>${G.day}</b><span>${G.day>1?'days':'day'}</span></div></div>${G.won?'':`<div class="list why"><b>What wore them out</b>${W.sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div><span>${n}</span><i><u style="width:${Math.round(v/T*100)}%"></u></i></div>`).join('')}</div>`}${G.built.length?`<div class="list shelf">${G.built.map(b=>`<canvas role="img" aria-label="${UPS[b.k][0]}"></canvas>`).join('')}</div>`:''}${G.daily?`<button class="go shr" data-a="share">${I.share}<span>Share result</span></button><button class="sub" data-a="again">Try again</button>`:`<button class="go" data-a="new">Play again</button><button class="sub shr" data-a="share">${I.share}<span>Share score</span></button>`}<button class="sub" data-a="home">Title screen</button>`;thumbs('.shelf canvas',G.built.map(b=>b.k));scorecard()}}
// sharing a finished run: a short brag with the link, plus a picture of the score card where the phone can take one
const SITE='https://ofcourse.horse/?game=everything-is-delayed',fmt=n=>(+n).toLocaleString('en-US');let shot=null;
function brag(){const d=G.day,days=`${d} ${d>1?'days':'day'}`,when=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}),tw=G.daily&&TWISTS[G.tw][0],pl=(n,w)=>`${fmt(n)} ${w}${n===1?'':'s'}`,pr=`${pl(G.score,'point')} and ${pl(G.riders,'rider')}`,
  got=G.got.map(k=>STAMPS[k][0]),st=got.length?` New stamps: ${got.slice(0,3).join(', ')}${got.length>3?` and ${got.length-3} more`:''}.`:'';
  let t=G.daily?G.won?`I made it through today’s Everything is delayed (${tw}, ${when}) with ${pr}.`:`I kept today’s Everything is delayed station (${tw}, ${when}) going for ${days}: ${pr}.`:`I kept ${MAPS[mapId].n} running for ${days} in Everything is delayed: ${pr}.${G.rec?' A new best!':''}`;
  if(G.daily&&run()>1)t+=` That’s ${run()} days in a row.`;return t+st+' Can you beat it?'}
function rrc(c,X,Y,w,h,r){c.beginPath();c.roundRect?c.roundRect(X,Y,w,h,r):c.rect(X,Y,w,h)}
function scorecard(){shot=null;const g=G,go=()=>{if(G!==g||G.mode!=='over')return;try{const W=1080,H=1350,q=document.createElement('canvas');q.width=W;q.height=H;const c=q.getContext('2d'),F=(w,z)=>`${w} ${z}px ${FONT}`,mid=(t,y,f,col)=>{c.font=f;c.fillStyle=col;c.fillText(t,W/2,y)};
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#6b3d68');bg.addColorStop(1,'#2b1433');c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='alphabetic';
  // little track along the top
  c.fillStyle='#ffffff18';for(let i=0;i<14;i++)c.fillRect(30+i*78,70,44,14);c.fillStyle='#ffffff30';c.fillRect(0,96,W,6);c.fillRect(0,118,W,6);
  {let z=92;c.font=F(900,z);while(z>60&&c.measureText('Everything is delayed').width>W-90)c.font=F(900,z-=4);mid('Everything is delayed',230,F(900,z),CREAM)}
  mid(G.daily?`${TWISTS[G.tw][0]} · ${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric'})}`:MAPS[mapId].n,300,F(500,42),'#d9c6dc');
  mid(G.won?'You made it!':G.rec&&!G.daily?'New best!':'Station closed',420,F(800,64),'#ffc93c');
  c.fillStyle='#ffffff14';rrc(c,70,480,W-140,260,48);c.fill();
  {const T=[[G.score,'points'],[G.riders,'riders'],[G.day,G.day>1?'days':'day']].map(([v,l])=>[fmt(v),l]),P=W-140,gap=48,dig=t=>t.replace(/\D/g,'').length,wide=(t,z)=>{c.font=F(800,z);return Math.max(c.measureText(t).width,z*(dig(t)*.66+(t.length-dig(t))*.34))};c.font=F(500,38);const lw=T.map(([,l])=>c.measureText(l).width+8);
  let z=96;const ws=z=>T.map(([t],i)=>Math.max(wide(t,z),lw[i])),sum=a=>a.reduce((p,q)=>p+q,0);while(z>30&&sum(ws(z))+gap*4>P)z-=2;
  const w=ws(z),ex=(P-gap*4-sum(w))/3,ch=.72*z,top=480+(260-(ch+24+36))/2,nb=top+ch,lb=nb+52;let X0=70+gap;
  T.forEach(([t,l],i)=>{const X=X0+(w[i]+ex)/2;X0+=w[i]+ex+gap;c.font=F(800,z);c.fillStyle=CREAM;c.fillText(t,X,nb);c.font=F(500,38);c.fillStyle='#c4b3c9';c.fillText(l,X,lb)})}
  let y=800;const pics=[...document.querySelectorAll('.shelf canvas')].slice(0,14);if(pics.length){const n=Math.min(7,pics.length),s=104,gap=16,rows=Math.ceil(pics.length/7);pics.forEach((p,i)=>{const r=Math.floor(i/7),k=r<rows-1?7:pics.length-r*7,x0=(W-(k*s+(k-1)*gap))/2,X=x0+(i%7)*(s+gap),Y=y+r*(s+gap);c.fillStyle='#6a5566';rrc(c,X,Y,s,s,26);c.fill();c.save();rrc(c,X,Y,s,s,26);c.clip();c.drawImage(p,X,Y,s,s);c.restore()});y+=rows*(s+gap)+30}
  if(G.got.length)mid(`★ ${G.got.length} new ${G.got.length>1?'stamps':'stamp'}`,y+40,F(700,44),'#ff8fa8'),y+=80;
  mid('Can you beat it?',Math.min(y+70,1220),F(700,50),CREAM);mid(SITE.replace('https://','').replace(/\/$/,''),1292,F(500,34),'#c4b3c9');
  q.toBlob(b=>{if(G===g&&b)shot=new File([b],'everything-is-delayed.png',{type:'image/png'})},'image/png')}catch{}};
  try{document.fonts.load(F0(900,92)).then(go,go)}catch{go()}}
const F0=(w,z)=>`${w} ${z}px ${FONT}`;
function share(){horse.share(brag())}
function start1(){U.z=1;U.x=U.y=0;U.back=null;U.home=false;[dl,dr]=deckEnds()}
function act(a){if(a==='daily'){const g=savedDaily();if(g){enter(g);if(G.mode!=='play'&&G.mode!=='paused')return show();G.mode='play';return show()}a='again'}
  if(a==='again'){newDaily();start1();G.mode='play';ban(TWISTS[G.tw][0],TWISTS[G.tw][1]);return show()}
  if(a==='share'||a==='copy')return share();
  if(a==='fast'){fast=!fast;try{horse.storage.eidFast=fast?'1':'0'}catch{}snd('sw');document.querySelector('[data-a=fast]')?.setAttribute('aria-checked',fast);return}if(a==='stamps'||a==='look'||a==='where'||a==='dev'){page=a;return show()}if(a==='back'){page=null;return show()}
  if(a==='repick'){G.mode='pick';G.placing=null;return show()}
  if(a==='sound'){muted=!muted;try{horse.storage.eidMute=muted?'1':'0'}catch{}wake();snd('in');document.querySelector('[data-a=sound]')?.setAttribute('aria-checked',!muted);return}
  if(a==='launch')return launch();if(a==='devoff'){showDev(false);page=null;return show()}
  if(a==='home'){save();relearn();demo();U.z=1;U.x=U.y=0;U.back=null;return show()}
  if(a==='new'&&G.dev)return launch();
  if(a==='new'){if(!G.demo&&!G.daily)home=mapId;setMap(home);G=fresh();U.z=1;U.x=U.y=0;U.back=null;U.home=false}
  if(a==='resume'){enter(saved()||fresh());if(G.mode!=='play'&&G.mode!=='paused')return show()}
  G.mode='play';show()}
let armed=0;
$('card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||performance.now()<armed)return;wake();const u=b.dataset.u;
  if(b.dataset.e){const k=b.dataset.e;G.mode='play';page=null;show();(SETOFF[k][1]||EVENTS[k])();return}
  if(b.dataset.d){const[k,n]=b.dataset.d.split(':'),d=+n,cyc=(l,v)=>l[(l.indexOf(v)+1)%l.length],y=$('card').scrollTop;if(k==='map'){dv.map=cyc(Object.keys(MAPS),dv.map);dv.np=Math.min(dv.np,MAPS[dv.map].np)}else if(k==='b')dv.b=cyc(['auto','none','all'],dv.b);else if(k==='tw')dv.tw=cyc(['',...Object.keys(TWISTS)],dv.tw);else if(k==='day')dv.day=clamp(dv.day+d,1,40);else if(k==='np')dv.np=clamp(dv.np+d,0,MAPS[dv.map].np);else dv[k]=!dv[k];show();$('card').scrollTop=y;return}
  if(b.dataset.m){home=b.dataset.m;try{horse.storage.eidMap=home}catch{}snd('sw');page=null;demo();U.z=1;U.x=U.y=0;U.back=null;fit();show()}else if(b.dataset.l){look=b.dataset.l;try{horse.storage.eidLook=look}catch{}snd('sw');show()}else if(u&&PALS[u]){G.placing=u;G.mode='place';keepU();U.home=true;snd('sw');show()}else if(u!==undefined){nextDay();G.next1=u||null;G.mode='play';show()}else act(b.dataset.a)});
let knocks=[];$('ov').addEventListener('click',e=>{if(e.target===$('ov')&&G.demo){const n=performance.now();knocks=[...knocks.filter(t=>n-t<2500),n];if(knocks.length>=5){knocks=[];showDev(true);snd('win');page='dev';show()}return}if(e.target===$('ov')&&G.mode==='paused'){page=null;act('play')}});
// drag the pause sheet down to carry on
{let y0=null,dy=0;const c=$('card');c.addEventListener('pointerdown',e=>{if(G.mode==='paused'&&!page){y0=e.clientY;dy=0}});addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);if(dy>6){c.style.transition='none';c.style.transform=`translateY(${dy}px)`}});
  const end=()=>{if(y0===null)return;y0=null;c.style.transition='';c.style.transform='';if(dy>6)armed=performance.now()+80;if(dy>90){page=null;act('play')}};addEventListener('pointerup',end);addEventListener('pointercancel',end)}
function pause(){if(G.mode==='play'){G.mode='paused';show()}}
$('pause').onclick=pause;$('repick').onclick=()=>act('repick');horse.on('pause',()=>{pause();save()});horse.on('close',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}});addEventListener('pagehide',save);
$('zi').onclick=e=>{zoom(1.4);e.currentTarget.blur()};$('zo').onclick=e=>{zoom(1/1.4);e.currentTarget.blur()};$('zf').onclick=e=>{U.home=true;U.back=null;e.currentTarget.blur()};
let Q=2.5,slow=0,sinceQ=0;
function pace(ms){if(ms>200||document.hidden)return;slow=slow*.97+ms*.03;if(++sinceQ>150&&slow>27&&Q>1.25){Q=Q>2?2:Q>1.5?1.5:1.25;sinceQ=0;slow=16;fit()}}
function fit(){const s=$('stage'),d=Math.min(devicePixelRatio||1,Q);cw=s.clientWidth;ch=s.clientHeight;const h=$('hud');padT=h.offsetTop+h.offsetHeight+8;padB=8+$('safe').offsetHeight;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);if(G){camera(0);render()}}
addEventListener('hashchange',()=>{if(/^#dev/.test(location.hash)&&!fromHash()){if(!G.demo){save();demo()}show()}});
const ro=new ResizeObserver(fit);let last=0;
function frame(n){if(last)pace(n-last);const dt=Math.min(.05,(n-last)/1000||0);last=n;if(G.mode==='play'){step(dt);if(fast&&G.mode==='play'&&!lesson())step(dt)}else if(G.demo)selfRun(dt);if(G.demo||G.mode==='play'||G.mode==='over'){for(const b of G.bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt}G.bits=G.bits.filter(b=>b.t>0)}camera(G.mode==='paused'||G.mode==='pick'?0:dt);render();requestAnimationFrame(frame)}
function start(d){const g=d&&!d.demo?grown(d):null;if(g){enter(g);if(G.mode==='play')G.mode='paused'}else demo();fit();if(fromHash())fit();show();ro.observe($('stage'));requestAnimationFrame(frame)}
const hot=null;hot?.ready?hot.ready(start):start(hot?.data);
