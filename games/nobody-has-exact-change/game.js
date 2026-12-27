
{
const $=i=>document.getElementById(i),cv=$('c');let K=cv.getContext('2d');
const PLUM='#3d2145',FONT='ui-rounded,"SF Pro Rounded",Rubik,system-ui,sans-serif';
const COL=['#e8432e','#007f86','#2f62e0','#c23a8e','#d96c00','#5f7d1c','#6f55c9','#e0559b','#3a9d5d'],CN=['red','teal','blue','pink','orange','olive','purple','rose','green'],bname=l=>`The ${CN[l.i]} booth`;
const CARC=['#e8432e','#2f62e0','#f0a315','#efe6d6','#3a9d5d','#c23a8e','#5a9bd4','#8a4fd3','#d96c00','#2a5560','#f4f1ec','#3b3446','#9a2f3a','#6fae7a'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
const mixMemo={};function mix(c,k){const id=c+k;if(mixMemo[id])return mixMemo[id];const n=parseInt(c.slice(1,7),16),t=k<0?0:255,a=Math.abs(k),f=v=>Math.round(v+(t-v)*a);return mixMemo[id]='#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}

// ---- the plaza. Booths open from the middle outwards. Every lane is one long path from the highway above,
// through its booth, to the highway below. Cars wait at a yield line before they squeeze back into the highway lanes.
const SP=64,BX=[-32,32,96,-96,160,-160,224,-224,288],NB=9,STOP=-16,APRON=-560,TAPER=-1000,YIELD=232,MERGE=430,RAMPY=610,EXX=-350,HWIN=[-44,0,44];
const LOTS=[[424,196],[424,72],[424,-52],[424,-176],[424,-300],[424,-424]];
const DAYLEN=66,CAP=10,GAP=9,HEAD=.42,WAGE=.09,BUILDT=2.6,SPAWNY=TAPER-520;
// ---- flow: every car that gets through without a long wait adds to a streak, and the streak multiplies every toll
const FLOWT=[0,12,30,60,110,180],FLOWM=[1,1.2,1.4,1.6,1.8,2],FLOWOK=6.5,LVM=[1,1,.86,.76,.68,.62,.57],LVC=[0,40,90,170,290,460],LVMAX=6,BOOTHC=[0,0,30,60,100,160,240,340,460];
const flowLv=()=>{let i=0;while(i<FLOWT.length-1&&G.flow>=FLOWT[i+1])i++;return i},flowX=()=>FLOWM[flowLv()],boothCost=()=>BOOTHC[G.nb]||0;
// ---- the toll price: cheaper brings more drivers who keep their cool, pricier sends some to the free road
const PRICES={1:['More cars','Cheaper draws more drivers, and they keep their cool',1.3,.8],2:['Usual','The usual toll',1,1],3:['Fewer cars','Some drivers take the free road instead, and the rest get grumpy faster',.72,1.35]};
function P(x0,y0){const r=[[x0,y0]],o={l(X,Y){r.push([X,Y]);return o},c(a,b,c,d,X,Y){const[p,q]=r[r.length-1];for(let i=1;i<=48;i++){const t=i/48,u=1-t;r.push([u*u*u*p+3*u*u*t*a+3*u*t*t*c+t*t*t*X,u*u*u*q+3*u*u*t*b+3*u*t*t*d+t*t*t*Y])}return o},end(){return samp(r)}};return o}
function samp(raw){const out=[raw[0]];let need=4;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=need){const k=need/l;a=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];out.push(a);l-=need;need=4}need-=l}return out}
const at=(p,d)=>{const i=clamp(Math.floor(d/4),0,p.length-2),k=clamp(d/4-i,0,1),a=p[i],b=p[i+1];return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
const dAtY=(p,Y)=>{const i=p.findIndex(q=>q[1]>=Y);return(i<0?p.length-1:i)*4};
const outs=()=>G.h3?[-44,0,44]:[-22,22],exOut=()=>outs()[0]-44;
const near=(xs,v)=>xs.reduce((b,h)=>Math.abs(h-v)<Math.abs(b-v)?h:b);
const pack=(p,hx,ox,o)=>({p,hx,ox,stop:dAtY(p,STOP),apron:dAtY(p,APRON),yield:dAtY(p,YIELD),len:(p.length-1)*4,...o});
function lanePath(i){const bx=BX[i],hx=near(HWIN,bx*.3),O=outs(),ox=near(O,bx*.22);return pack(P(hx,SPAWNY).l(hx,TAPER).c(hx,TAPER+250,bx,APRON-250,bx,APRON).l(bx,96).c(bx,96+210,ox,MERGE-190,ox,MERGE).l(ox,1900).end(),hx,ox)}
function exPath(){const o=exOut();const p=P(-44,SPAWNY).l(-44,TAPER).c(-44,TAPER+250,EXX,APRON-250,EXX,APRON).l(EXX,96).c(EXX,96+240,o,MERGE-190,o,MERGE).l(o,1900).end();return pack(p,-44,o,{stop:dAtY(p,0),yield:0})}
function rampPath(){const O=outs(),o=O[O.length-1],p=P(840,300).c(650,330,o+170,RAMPY-190,o,RAMPY).l(o,1900).end();return pack(p,999,o,{stop:0,apron:0,yield:dAtY(p,RAMPY-64)})}

// ---- traffic through the day: a morning rush of commuters, a quiet middle full of trucks and tourists, a bigger evening rush
const gauss=(h,m,s)=>{const q=(h-m)/s;return Math.exp(-.5*q*q)},curve=h=>.17+.9*gauss(h,8.1,1)+gauss(h,17.4,1.15);
const peak=d=>(d===1?.92:.85+.36*(d-1))*(G.tw==='weekend'?1.2:1);
function mixAt(h,d){let tag=d<2?0:Math.min(.6,.15+.07*(d-2)),ex=.26,tr=d<3?0:.07;if(G.tw==='holiday'){tag*=.4;ex=.1}if(G.tw==='trucks')tr=Math.max(tr,.12)*2;if(G.tw==='tags')tag=Math.max(tag,.55);if(h>=7&&h<9.6){tag*=1.4;tr*=.4;ex*=1.15}else if(h>=10&&h<15.6){tag*=.7;tr*=2.3;ex*=.75}else if(h>=18.6)tr*=1.7;return{tag:Math.min(tag,.75),ex,tr}}
const hour=()=>6+14*(1-clamp(G.clock/DAYLEN,0,1));
const fmt=h=>{const m=Math.floor(h*60)%(24*60),H=Math.floor(m/60),M=m%60;return`${H%12||12}:${String(Math.floor(M/5)*5).padStart(2,'0')} ${H<12?'AM':'PM'}`};
const phase=h=>h<7?'Early':h<9.6?'Morning rush':h<15.6?'Quiet':h<19?'Evening rush':'Late';

// ---- what each booth can take
const MODES={open:['Staffed','$','#30b158'],tag:['Tag only','TAG','#00838a'],coins:['Exact','¢','#d68a00'],closed:['Closed','✕','#c42613']};
const takes=(l,c)=>l.mode==='open'||l.mode==='tag'&&c.type==='tag'||l.mode==='coins'&&c.type==='exact';
const modesNow=()=>['open',...(G.built.tags?['tag']:[]),...(G.built.baskets?['coins']:[]),'closed'];

// ---- things to build
const UPS={
  booth:['Another booth','One more lane to pay at. The plaza grows wider.'],
  baskets:['Coin baskets','Make a booth Exact change. Drivers with the right coins toss them in and go, and nobody has to work it.'],
  tags:['Tag readers','Make a booth Tag only. Tagged cars roll right through, and nobody has to work it.'],
  express:['Express lane','A lane around the plaza for tagged cars, with its own lane onto the highway.'],
  coffee:['Coffee stand','Everyone in the booths works a third faster.'],
  changer:['Change machine','Nobody waits for change at the staffed booths any more.'],
  gantry:['Sign gantry','Big signs show which line is shortest, so drivers spread out.'],
  meter:['Ramp meter','On-ramp cars wait for a green light and merge in turns.'],
  widen:['Third lane','The highway after the plaza gets a third lane, so cars squeeze back in faster.'],
  scale:['Truck scale','Trucks pay twice as much.'],
  radio:['Traffic radio','Drivers hear about the line before they reach it. Backups wear out patience half as fast.'],
  manager:['Shift office','A manager opens and closes staffed booths by itself as traffic comes and goes.'],
  snacks:['Snack stand','Someone walks the line selling pretzels. Long lines get grumpy more slowly.'],
  raise:['Toll raise','Every car pays 20% more. Nobody is happy about it.'],
  grant:['Road grant','The state sends money for the plaza.']};
const grantAmt=()=>25+15*G.day;
const LOTK=['coffee','changer','radio','manager','scale','snacks'];
const can=k=>{const d=G.day,b=G.built;if(k==='booth')return G.nb<NB;if(k==='raise')return false;if(k==='grant')return true;if(b[k])return false;
  return{baskets:true,tags:d>=2,express:d>=3&&b.tags,coffee:true,changer:true,gantry:true,meter:G.ramp,widen:d>=3,scale:d>=3,radio:d>=2,manager:d>=3,snacks:d>=2}[k]};
const tollOf=c=>Math.round((c.type==='truck'?3*G.price*(G.built.scale?2:1):G.price)*(1+.2*G.raise)*10)/10;

let G,best=0,ac,out,muted=false,learned={},fast=false,devOn=false,stamps={},look='plum',dly={};
const LS=(k,d)=>{try{const v=horse.storage[k];return v===undefined?d:JSON.parse(v)}catch{return d}},put=(k,v)=>{try{horse.storage[k]=JSON.stringify(v)}catch{}};
best=LS('necBest',0);muted=LS('necMute',0)===1;learned=LS('necLearned',{});fast=LS('necFast',0)===1;devOn=LS('necDevOn',0)===1;stamps=LS('necStamps',{});look=LS('necLook','plum');dly=LS('necDaily',{});
const know=k=>{if(G.demo||G.dev&&!dv.teach)return;learned[k]=1;put('necLearned',learned)};
// ---- stamps are kept between runs and unlock new looks
const STAMPS={day5:['Regular','Reach day 5','manager'],day10:['Lifer','Reach day 10','radio'],day15:['Toll legend','Reach day 15','scale'],cars100:['Busy day','100 cars in one day','booth'],nine:['Wall to wall','Open all nine booths','booth'],
  change:['Keep the change','Help count change 20 times in one run','changer'],geese:['Goose whisperer','Shoo the geese along','meter'],express:['Fast lane','Build the express lane','express'],calm:['Smooth sailing','No backups all day, from day 3','widen'],
  trucks:['Big rigs','50 trucks in one run','scale'],free:['Hands free','Three booths nobody has to work, at once','tags'],rich:['Jackpot','Earn $1,000 in one run','raise'],thrift:['Penny pincher','Keep wages under a tenth of tolls for a day, from day 3','baskets'],
  zone:['In the zone','Reach ×3 flow','tags'],goals:['Go-getter','Finish 5 daily goals in one run','manager'],pro:['Old hand','Train a collector all the way','coffee'],
  daily:['Commuter','Finish a daily plaza','coffee'],daily3:['Season pass','Play the daily 3 days in a row','snacks'],all:['Complete set','Build everything there is','gantry']};
const LOOKS={plum:{n:'Plum dusk',need:0,g:'#5a3458',f:['#6a3f62','#673b5c','#6f4566'],t:['#4d8033','#5e9440','#3f6f2c']},
  snow:{n:'Snow day',need:2,g:'#8496b8',f:['#9aa9c8','#93a3c4','#a3b1cf'],t:['#e6eef7','#d3deec','#c3d1e4'],bit:'#ffffff'},
  fall:{n:'Autumn',need:5,g:'#6b3f3a',f:['#7d4b3c','#80503a','#764638'],t:['#d9822b','#c25a26','#e8b23c'],bit:'#e08a2c'},
  night:{n:'Midnight',need:8,g:'#1f2344',f:['#282c52','#2a2f58','#25294d'],t:['#2f5a4a','#3a6b58','#264c3e'],lit:1}};
const count=()=>Object.keys(STAMPS).filter(k=>stamps[k]).length,LK=()=>LOOKS[look]&&count()>=LOOKS[look].need?LOOKS[look]:LOOKS.plum;
function award(k){if(G.demo||G.dev||stamps[k])return;const was=count();stamps[k]=1;horse.unlock(k);G.got.push(k);put('necStamps',stamps);G.nq.push({a:'New stamp: '+STAMPS[k][0],b:STAMPS[k][1],k:'st'});
  const l=Object.values(LOOKS).find(l=>l.need>was&&l.need<=count());if(l)G.nq.push({a:'New look unlocked',b:l.n+'. Find it in the pause menu',k:'st'});arcHere()}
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
const arcTell=(a,b)=>{(G.arcGot??=[]).push(a);G.nq.push({a:'Arcade stamp: '+a,b,k:'st'})},arcHere=d=>G.demo||G.dev?[]:arcDay('toll',d,arcTell);
// ---- a daily plaza: the same twist for everyone on the same date, eight days long
const TWISTS={holiday:['Holiday getaway','Everyone is a tourist, and nobody has exact change.','changer'],trucks:['Truck day','Trucks all day long, and the scale is already built.','scale'],tags:['Tag rally','Nearly everyone has a toll tag, and tag readers are in.','tags'],
  geese:['Goose season','The geese keep coming back.','meter'],game:['Game day','A big crowd after every game.','snacks'],grand:['Grand opening','Five booths from the start.','booth']};
const DAILY=8,pad2=n=>String(n).padStart(2,'0'),today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const twistOf=t=>{const[y,m,d]=t.split('-').map(Number);return Object.keys(TWISTS)[Math.floor(Date.UTC(y,m-1,d)/864e5)%6]};
const run=()=>dly.last===today()||dly.last===today(-1)?dly.run||0:0;
function closeDaily(){const t=today();if(G.daily!==t)return;if(dly.date!==t){dly.date=t;dly.best=0}G.rec=G.score>dly.best;dly.best=Math.max(dly.best,Math.floor(G.score));if(dly.last!==t){dly.run=dly.last===today(-1)?(dly.run||0)+1:1;dly.last=t}award('daily');if(dly.run>=3)award('daily3');put('necDaily',dly)}
function fresh(demo){return{demo,mode:'play',day:1,clock:DAYLEN,t:0,rt:0,score:0,cars:0,pat:1,nb:2,lanes:[],built:{},cs:[],backlog:[],ramp:false,h3:false,raise:0,lots:[],build:null,
  led:{toll:0,wage:0,cars:0,bl:0,tr:0,tg:0,fl:0,free:0},fl:[],bits:[],ban:null,nq:[],acc:0,racc:0,rush:0,convoy:0,sh:0,mt:0,mfree:{},ev:[],geese:null,tw:null,daily:null,id:1,honk:0,hwFree:{},cart:0,pop:null,
  why:{wait:0,back:0,merge:0},got:[],helped:0,trucks:0,cash:0,flow:0,fmax:0,lostT:-9,price:2,goal:null,goals:0,free:0,lastToll:0}}
function addLane(i,mode){G.lanes[i]={i,mode,lv:1,o:G.demo||G.dev?9:0,arm:0,n:0,idle:0,pennies:0,tour:0,L:lanePath(i)}}
// When the highway widens, cars still above the plaza switch to the new exits (their paths match until then).
function rebuildPaths(){for(const l of G.lanes)l.L=lanePath(l.i);G.EX=exPath();G.RP=rampPath();for(const c of G.cs||[])if(c.fy<80&&!c.merged){if(typeof c.key==='number')c.L=G.lanes[c.key].L;else if(c.key==='x')c.L=G.EX}}
function newRun(demo,o={}){G=fresh(demo);Object.assign(G,{dev:o.dev||0,daily:o.daily||null,tw:o.tw||null});addLane(0,'open');addLane(1,demo||o.dev||o.tw==='grand'?'open':'closed');G.EX=exPath();G.RP=rampPath();
  if(demo){for(let i=0;i<4;i++)applyBuild('booth',1);G.built={manager:1,gantry:1,tags:1,baskets:1,coffee:1};G.lots.push({k:'coffee',n:0,o:9},{k:'manager',n:1,o:9});G.day=4;G.lanes[4].mode='tag';G.lanes[5].mode='coins'}
  if(G.tw==='grand')for(let i=0;i<3;i++){applyBuild('booth',1)}if(G.tw==='trucks')give('scale');if(G.tw==='tags')G.built.tags=1;
  dayPlan()}
const give=k=>{G.built[k]=1;if(LOTK.includes(k)&&!G.lots.some(l=>l.k===k))G.lots.push({k,n:G.lots.length,o:9});if(k==='widen'){G.h3=true;rebuildPaths()}if(k==='ramp')G.ramp=true};
// ---- the run is kept on this device, so leaving the app doesn't lose it
const RUNK=()=>G.daily?'necDay1':'necRun3';
function freeze(){return JSON.stringify(G,(k,v)=>k==='L'||k==='EX'||k==='RP'||k==='pop'||k==='lim'?undefined:v)}
function unpack(t){try{const g=JSON.parse(t);if(!g||g.v!==3||!Array.isArray(g.lanes))return null;return g}catch{return null}}
function enter(g){G=g;G.pop=null;G.cash??=G.score;G.flow??=0;G.fmax??=0;G.lostT=-9;G.price??=2;G.goals??=0;G.free??=0;G.lastToll??=0;for(const k of['tr','tg','fl','free'])G.led[k]??=0;for(const l of G.lanes)l.lv??=1;if(G.goal===undefined)G.goal=null;G.EX=exPath();G.RP=rampPath();for(const l of G.lanes)l.L=lanePath(l.i);for(const c of G.cs)c.L=typeof c.key==='number'?G.lanes[c.key].L:c.key==='x'?G.EX:G.RP;if(G.mode==='play')G.mode='paused';view.a=bounds()[0];view.b=bounds()[1]}
function save(){if(!G||G.demo||G.dev)return;try{if(G.mode==='over'){horse.storage.removeItem(RUNK());return}G.v=3;horse.storage[RUNK()]=freeze()}catch{}}
const savedRun=()=>{try{return unpack(horse.storage.necRun3)}catch{return null}},savedDaily=()=>{let g=null;try{g=unpack(horse.storage.necDay1)}catch{}return g?.daily===today()?g:null};
// ---- what happens on each day
const EVENTS={
  concert(){G.rush+=18;ban('The big game just ended','A wave of cars is heading your way')},
  pennies(){const l=pickLane();if(!l)return;l.pennies=1;ban('Someone is paying in pennies',`${bname(l)} is about to get slow`)},
  tourist(){const l=pickLane();if(!l)return;l.tour=1;ban('A lost tourist is coming',`They'll ask for directions at the ${CN[l.i]} booth`)},
  convoy(){G.convoy+=6;ban('A truck convoy','Six big rigs, and each pays like three cars')},
  geese(){G.geese={x:EXX-70,y:-300,vx:46,ok:0,f:0};ban('Geese on the road!','Tap them to shoo them along')}};
const pickLane=()=>pick(G.lanes.filter(l=>l.mode==='open'&&l.o>=1))||null;
function dayPlan(){const d=G.day;let e=d===1?[]:d===2?['geese']:d===3?['concert']:d===4?['pennies','convoy']:['concert','pennies','convoy','geese','tourist','concert'].sort(()=>Math.random()-.5).slice(0,Math.min(4,2+Math.floor(d/5)));
  if(G.tw==='geese')e=['geese','geese',...e.filter(k=>k!=='geese').slice(0,1)];if(G.tw==='game')e=['concert','concert',...e.filter(k=>k!=='concert').slice(0,1)];
  if(!G.demo)newGoal();const hrs=[8.3,12.2,16.8,10.4];G.ev=e.map((k,i)=>({k,h:hrs[i%4]})).sort((a,b)=>a.h-b.h);if(!G.daily)G.tw=d>=6&&d%4===2?'weekend':null;
  if(!G.demo&&!G.dev){if(d===2)G.nq.push({a:'Some cars have toll tags now',b:'The ones with a teal dot. They love a Tag only lane',k:'tip'},{a:'You set the toll now',b:'Tap the price on the clock. Cheaper brings more cars, pricier keeps lines short',k:'tip'});if(d===3)G.nq.push({a:'Trucks are on the road',b:'Slow to pay, but each pays like three cars. Most come midday',k:'tip'});if(G.tw==='weekend')G.nq.push({a:'Long weekend!',b:'Expect 20% more traffic all day',k:'tip'});
    if(d===4&&!G.ramp){G.pendRamp=1;G.nq.push({a:'The town built an on-ramp',b:'Its cars squeeze in right after the plaza',k:'tip'})}}}
function applyBuild(k,quiet){if(k==='booth'){const i=G.nb++;addLane(i,'open');if(quiet)G.lanes[i].o=9}
  else if(k==='raise')G.raise++;else if(k==='grant'){const a=grantAmt();G.cash+=a;G.grant=a}else if(k==='ramp')G.ramp=true;else{G.built[k]=1;if(k==='widen'){G.h3=true;rebuildPaths()}
    if(LOTK.includes(k)&&!G.lots.some(l=>l.k===k))G.lots.push({k,n:G.lots.length,o:0})}
  if(k==='express')award('express');if(G.nb>=NB&&Object.keys(UPS).every(u=>u==='booth'||u==='raise'||u==='grant'||G.built[u]))award('all');if(quiet)return;showBuild();if(back)back.t=1.6;snd('plop');buzz(35);const[a,b]=focus(k);puff(a,b,26,['#fff4dc','#ffc93c','#e8432e'],170);
  if(k==='ramp')return;ban(k==='booth'?`${bname(G.lanes[G.nb-1])} is open`:k==='grant'?`$${G.grant} from the state`:UPS[k][0]+(k==='raise'?' is in':' is ready'),k==='booth'?'Drivers are already heading for it':k==='grant'?'Spend it on booths and faster collectors':UPS[k][1].split('. ')[0].replace(/\.$/,''),'good');
  if((k==='tags'||k==='baskets')&&!learned.modes){know('modes');G.nq.push({a:'Tap a booth to choose what it takes',b:'Watch the dots on the cars: teal for tags, gold for exact change',k:'tip'})}}
function focus(k){if(k==='booth')return[BX[G.nb-1],-10];if(k==='express')return[EXX,-60];if(k==='ramp')return[300,420];if(k==='gantry')return[0,-330];if(k==='widen'||k==='meter')return[60,MERGE+80];if(k==='raise'||k==='grant')return[Math.max(...BX.slice(0,G.nb))+150,-740];const l=G.lots.find(l=>l.k===k);return l?[LOTS[l.n][0],LOTS[l.n][1]-40]:[0,0]}

// ---- sound and touch feedback
function wake(){if(muted)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.85;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination)}catch{ac=null}
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}
for(const e of['click','touchend','keydown'])addEventListener(e,wake,true);
function tone(f,d,type='triangle',v=.3,to,wait=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
function snd(k,n=0){if(!ac||muted||G?.demo&&k!=='ui')return;({coin:()=>{const f=[1319,1480,1568,1760][n%4];tone(f,.12,'sine',.16);tone(f*1.5,.22,'sine',.1,0,.06)},toss:()=>{for(let i=0;i<3;i++)tone(1900+i*240,.07,'sine',.09,0,i*.06)},honk:()=>{tone(392,.16,'square',.07,370);tone(494,.16,'square',.05,470)},
  arm:()=>tone(240,.06,'square',.05),sw:()=>{tone(300,.07,'square',.16);tone(450,.09,'square',.16,0,.07)},off:()=>{tone(420,.08,'square',.14);tone(250,.12,'square',.14,0,.08)},
  plop:()=>{tone(170,.22,'sine',.6,60);tone(420,.12,'triangle',.35,900,.1);tone(784,.4,'triangle',.25,0,.24)},pa:()=>[784,988,1175].forEach((f,i)=>tone(f,.4,'sine',.26,0,i*.15)),
  goose:()=>{tone(700,.09,'sawtooth',.16,420);tone(640,.12,'sawtooth',.16,360,.13)},win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.3,0,i*.12)),
  bad:()=>{tone(300,.3,'sawtooth',.22,200);tone(200,.7,'sawtooth',.22,70,.3)},help:()=>tone(520,.16,'sine',.3,1040),flow:()=>[660,880,1100,1320].slice(0,Math.min(4,n+1)).forEach((f,i)=>tone(f,.18,'triangle',.2,0,i*.07)),ui:()=>tone(660,.05,'sine',.12)})[k]?.()}
const buzz=n=>{if(!G.demo)try{horse.vibrate(Array.isArray(n)?n[0]:n)}catch{}};
function say(s,X,y,c,big){G.fl.push({s,x:X,y,c,t:0,big})}
function ban(a,b,k=''){G.nq.push({a,b,k})}
function puff(X,y,n,cs,v){if(G.demo)return;for(let i=0;i<n;i++)G.bits.push({x:X,y,vx:rnd(-v,v),vy:rnd(-v,v),t:rnd(.4,1),c:cs[i%cs.length],r:rnd(3,8)})}

// ---- cars
const MODELS=[['sedan',40],['sedan',40],['hatch',34],['suv',43],['van',46],['pickup',46]],RIGS=[['semi',88],['semi',88],['box',64]];
function newCar(type){const h=hour(),m=mixAt(h,G.day),r=Math.random();let t=type;if(!t)t=r<m.tr?'truck':r<m.tr+m.tag?'tag':Math.random()<m.ex?'exact':'cash';
  const[mo,len]=t==='truck'?pick(RIGS):pick(MODELS);return{id:G.id++,type:t,model:mo,len,d:0,v:250,st:'in',wait:0,col:t==='truck'?pick(['#e8432e','#2f62e0','#3a9d5d','#f0a315','#6f55c9','#efe6d6']):pick(CARC),svc:0,stall:0,why:'',merged:false,beep:0,fy:SPAWNY,ex:0}}
const weight=c=>c.type==='truck'?2:1;
const svcOf=(c,l)=>(l.mode==='coins'?.75:c.type==='truck'?3.4:c.type==='tag'?(l.mode==='tag'?.5:.9):c.type==='exact'?1.3:2.2)*(l.mode==='open'&&G.built.coffee?.72:1)*(l.mode==='open'?LVM[l.lv||1]:1);
function choose(c){const ok=G.lanes.filter(l=>l.o>=1&&takes(l,c)&&l.n+weight(c)<=CAP);
  const smart=G.built.gantry,est=l=>G.cs.filter(q=>q.key===l.i&&q.st!=='out').reduce((a,q)=>a+(q.st==='pay'?q.svc+q.stall:svcOf(q,l)+(q.type==='cash'&&!G.built.changer?.85:0)),0),hx=HWIN[Math.floor(Math.random()*3)];
  const r=ok.map(l=>[l.i,(smart?est(l):l.n*2.1+rnd(0,4.5))+Math.abs(BX[l.i]-hx)/(smart?400:110)+(l.mode!=='open'?-2.5:0)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(a=>a[0]);
  return c.type==='tag'&&G.built.express?['x',...r]:r}
// Drivers wait on the highway until there's room. Anyone who can go, goes, so one full lane never holds up the rest.
function place(){let n=0;for(let j=0;j<G.backlog.length&&j<12&&n<4;j++){const c=G.backlog[j];for(const k of choose(c)){const L=k==='x'?G.EX:G.lanes[k].L;if((G.hwFree[L.hx]||0)>G.t)continue;
      if(G.cs.some(q=>(q.L.hx===L.hx&&q.st==='in'||q.key===k)&&q.fy-q.len<SPAWNY+c.len+GAP+24))continue;
      G.hwFree[L.hx]=G.t+.24;G.backlog.splice(j--,1);c.key=k;c.L=L;c.d=0;c.fy=SPAWNY;if(k!=='x')G.lanes[k].n+=weight(c);G.cs.push(c);n++;break}}}
function pay(c,X){const v=Math.round(tollOf(c)*flowX()*10)/10;G.score+=v;G.cash+=v;G.led.toll+=v;if(c.type==='truck')G.led.tr++;if(c.type==='tag')G.led.tg++;if(G.wt)G.wt.push(c.wait);if(c.wait<FLOWOK)flowUp();else flowLost('Someone waited too long');G.cars++;G.led.cars++;if(c.type==='truck'&&++G.trucks>=50)award('trucks');if(G.score>=1000)award('rich');if(G.led.cars>=100)award('cars100');say('+$'+(v%1?v.toFixed(1):v),X,-74,'#176b3a');snd('coin',G.cars);
  if(c.wait<5)G.pat=Math.min(1,G.pat+.005)}
function flowUp(){const a=flowLv();G.flow++;G.fmax=Math.max(G.fmax,G.flow);const b=flowLv();G.led.fl=Math.max(G.led.fl,b);if(b>a&&!G.demo){const xs=BX.slice(0,G.nb);say('Flow ×'+FLOWM[b]+'!',(Math.min(...xs)+Math.max(...xs))/2,-230,'#c97a00',1);snd('flow',b);buzz(25);if(b>=5)award('zone')}}
function flowLost(why){if(G.flow>=FLOWT[1]&&!G.demo){const xs=BX.slice(0,G.nb);say('Flow lost',(Math.min(...xs)+Math.max(...xs))/2,-230,'#c42613',1);snd('off');G.lostT=G.rt;G.lostWhy=why;if(!learned.lost){know('lost');G.nq.unshift({a:'The flow broke',b:why+'. Keep lines short to build it back up',k:'tip'})}}G.flow=0}
// ---- spending: a new booth goes in the dashed spot beside the plaza, and collectors can be trained to work faster
function buyBooth(){if(G.nb>=NB||G.demo)return;const X=BX[G.nb],p=boothCost();if(G.build){say('Builders are busy',X,-150,'#8a2a1a');snd('off');return}
  if(G.cash<p){say('Need $'+p,X,-150,'#8a2a1a');snd('off');buzz([10,40,10]);return}G.cash-=p;G.build={k:'booth',t:0};closePop();snd('sw');buzz(15);know('buy')}
function upgrade(l){if(l.lv>=LVMAX)return;const p=LVC[l.lv];if(G.cash<p){say('Need $'+p,BX[l.i],-150,'#8a2a1a');snd('off');buzz([10,40,10]);return}
  G.cash-=p;l.lv++;know('train');snd('plop');buzz(20);puff(BX[l.i],-40,14,['#ffc93c','#fff4dc'],120);say('Faster!',BX[l.i],-150,'#176b3a');if(l.lv>=LVMAX)award('pro')}
function setPrice(p){if(p===G.price)return;G.price=p;know('price');snd('sw');buzz(10);const xs=BX.slice(0,G.nb);say('Toll $'+p,(Math.min(...xs)+Math.max(...xs))/2,-230,p===3?'#8a2a1a':p===1?'#176b3a':'#2b1631',1)}
// ---- one goal each day, paid in cash
const GOALK={
  flow:{ok:()=>true,mk:d=>({n:clamp(1+Math.floor(d/2),1,5)}),txt:g=>`Reach ×${FLOWM[g.n]} flow`,s:g=>`flow ×${FLOWM[g.n]}`,val:()=>G.led.fl},
  earn:{ok:d=>d>=2,mk:()=>({n:Math.max(40,Math.ceil(G.lastToll*1.12/10)*10)}),txt:g=>`Take in $${g.n} today`,s:(g,v)=>`$${v} of $${g.n}`,val:()=>G.led.toll},
  trucks:{ok:d=>d>=3,mk:d=>({n:Math.max(4,Math.round(d*1.4))}),txt:g=>`Get ${g.n} trucks through`,s:(g,v)=>`${v} of ${g.n} trucks`,val:()=>G.led.tr},
  tags:{ok:()=>G.built.tags||G.built.express,mk:d=>({n:Math.round(10+d*3)}),txt:g=>`Roll ${g.n} tagged cars through`,s:(g,v)=>`${v} of ${g.n} tag cars`,val:()=>G.led.tg},
  calm:{ok:d=>d>=2,mk:()=>({n:1}),txt:()=>'Keep the line off the highway',s:()=>'no backups',val:()=>0}};
function newGoal(){const d=G.day,ks=Object.keys(GOALK).filter(k=>GOALK[k].ok(d)&&k!==G.goal?.k),k=d===1?'flow':pick(ks);G.goal={k,...GOALK[k].mk(d),r:15+10*d,done:0,miss:0}}
function goalCheck(){const g=G.goal;if(!g||g.done||g.miss||G.demo)return;if(g.k==='calm'){if(G.backlog.length>=5){g.miss=1;snd('off')}return}if(GOALK[g.k].val()>=g.n)goalDone()}
function goalDone(){const g=G.goal;g.done=1;G.cash+=g.r;G.goals++;ban('Goal done!',`${GOALK[g.k].txt(g)}: +$${g.r}`,'good');snd('win');buzz(30);if(G.goals>=5)award('goals')}
// Cars keep their distance by what's physically ahead of them: on their own path, on the shared highway lane above
// the plaza, and on the highway lane below once they've merged.
function follow(){const byPath={},byHx={},byOx={};for(const c of G.cs){c.fy=at(c.L.p,c.d).y;(byPath[c.key]??=[]).push(c);if(c.merged)(byOx[c.L.ox]??=[]).push(c);else if(c.st==='in'&&c.fy<TAPER+220)(byHx[c.L.hx]??=[]).push(c)}
  for(const g of Object.values(byPath))g.sort((a,b)=>b.d-a.d);for(const g of[...Object.values(byHx),...Object.values(byOx)])g.sort((a,b)=>b.fy-a.fy);
  for(const c of G.cs){let lim=c.L.len+300;{const g=byPath[c.key],i=g.indexOf(c);if(i>0){const a=g[i-1];lim=a.d-a.len-GAP}}if(c.merged){const g=byOx[c.L.ox],i=g.indexOf(c);if(i>0){const a=g[i-1];lim=Math.min(lim,c.d+(a.fy-a.len-GAP-c.fy))}}
    else{if(c.st==='in'&&c.fy<TAPER+80){const h=byHx[c.L.hx]||[],j=h.indexOf(c);if(j>0){const a=h[j-1];lim=Math.min(lim,c.d+(a.fy-a.len-GAP-c.fy))}}}
    c.lim=lim}
  return byOx}
const room=(g,y0,y1)=>!(g||[]).some(q=>q.fy>y0&&q.fy-q.len<y1);

function step(dt){const real=dt,les=lesson();if(les)dt=0;G.t+=dt;G.rt+=real;if(!G.build&&G.pendRamp){G.pendRamp=0;G.build={k:'ramp',t:0}}G.clock-=dt;const h=hour();
  if(G.build&&(G.build.t+=dt)>=BUILDT){const k=G.build.k;G.build=null;applyBuild(k)}
  for(const l of G.lanes)l.o=Math.min(9,l.o+dt);for(const l of G.lots)l.o=Math.min(9,l.o+dt);
  if(G.ev.length&&h>=G.ev[0].h&&!G.build)EVENTS[G.ev.shift().k]();
  if(G.ban&&!G.ban.les&&(G.ban.t+=real)>3.6)G.ban=null;if(!G.ban&&G.nq.length&&!G.build){G.ban={...G.nq.shift(),t:0};snd('pa')}
  if(!G.ban&&les)G.ban={a:les.a,b:les.b,k:'tip',t:0,les:1};if(G.ban?.les&&!les)G.ban=null;
  // arrivals
  {const a=peak(G.day)*curve(h)*dt*(G.clock>0?1:.2),pr=PRICES[G.price][2];G.acc+=a*pr;if(pr<1)G.led.free+=a*(1-pr)}while(G.acc>=1){G.acc--;G.backlog.push(newCar())}
  if(G.rush>0&&(G.sh-=dt)<=0){G.sh=.42;G.rush--;G.backlog.push(newCar())}
  if(G.convoy>0&&(G.sh-=dt)<=0){G.sh=.9;G.convoy--;G.backlog.push(newCar('truck'))}
  if(G.ramp&&!G.build){G.racc+=(.2+.045*Math.max(0,G.day-4))*curve(h)/1.05*dt;if(G.racc>=1){G.racc--;const rq=G.cs.filter(q=>q.key==='r');if(rq.filter(q=>!q.merged).length<9&&!rq.some(q=>q.d-q.len<60)){const c=newCar('cash');c.key='r';c.L=G.RP;c.st='out';c.v=200;G.cs.push(c)}}}
  place();if(G.backlog.length>=5&&G.flow)flowLost('The line backed onto the highway');goalCheck();
  if(!learned.buy&&!G.demo&&!G.dev&&G.nb<NB&&G.cash>=boothCost()&&!G.cashTip){G.cashTip=1;G.nq.push({a:'You can afford another booth',b:'Tap the dashed spot beside the plaza to build it',k:'tip'})}
  if(!learned.train&&!G.demo&&!G.dev&&G.day>=2&&G.cash>=LVC[1]+boothCost()&&!G.trainTip){G.trainTip=1;G.nq.push({a:'Train your collectors',b:'Tap a booth, then Faster. Trained collectors keep the flow going',k:'tip'})}
  // drive
  const byOx=follow(),O=outs();
  for(const c of G.cs){const L=c.L,lane=typeof c.key==='number'?G.lanes[c.key]:null;let lim=c.lim;
    const roll=c.key==='x'||lane&&c.type==='tag'&&lane.mode==='tag';
    if(c.st==='in'&&lane&&!roll)lim=Math.min(lim,L.stop);if(c.st==='pay')lim=c.d;
    if(c.st==='out'&&!c.merged)lim=Math.min(lim,L.yield);
    if(G.geese&&c.st==='in'&&Math.abs((lane?BX[c.key]:c.key==='x'?EXX:999)-G.geese.x)<44){const gy=dAtY(L.p,G.geese.y-26);if(c.d<gy+2)lim=Math.min(lim,gy)}
    const nearStop=c.st==='in'&&c.d>L.stop-90,vmax=c.merged?(c.fy<MERGE+60?220:320):c.key==='r'?190:c.st==='in'?(roll&&nearStop&&c.key!=='x'?100:c.d>L.apron-80?(c.key==='x'?230:180):260):170;
    const v0=c.mv??c.v,d0=c.d;c.v=Math.max(0,Math.min(c.v+420*dt,vmax,(lim-c.d)*5+18));c.d=Math.max(c.d,Math.min(c.d+c.v*dt,lim));c.mv=dt?(c.d-d0)/dt:c.mv;if(v0<5&&c.mv>40&&dt)c.ex=.5;c.ex-=dt;
    if(c.mv<8&&!c.merged&&c.key!=='r'&&dt){c.wait+=dt;if(c.wait>10&&G.honk<=0&&Math.random()<dt*.5){G.honk=.7;c.beep=.9;snd('honk')}}else if(c.mv>40)c.wait=Math.max(0,c.wait-dt*2);c.beep-=dt;
    if(c.st==='in'&&c.d>=L.stop-.6){if(roll){c.st='out';pay(c,c.key==='x'?EXX:BX[c.key]);if(lane)lane.n-=weight(c);if(c.key==='x')c.merged=true}
      else if(lane){c.st='pay';c.svc=svcOf(c,lane);if(lane.mode==='coins'){c.toss=.6}
        else if(c.type==='cash'||c.type==='exact'){if(lane.pennies){lane.pennies=0;c.stall=G.built.changer?3:7;c.why='Pennies!'}else if(lane.tour){lane.tour=0;c.stall=5;c.why='Directions?'}
          else if(c.type==='cash'&&!G.built.changer&&Math.random()<(G.tw==='holiday'?.55:.34)){c.stall=2.6;c.why='Change?';if(!learned.stall&&!G.demo){know('stall');G.nq.unshift({a:'Nobody has exact change',b:'Tap the coin bubble to help count it out',k:'tip'})}}}}}
    if(c.st==='pay'){if(c.toss>0)c.toss-=dt;if(c.stall>0)c.stall-=dt;else if((c.svc-=dt)<=0){c.st='out';lane.n-=weight(c);lane.arm=1;pay(c,BX[c.key]);if(lane.mode==='coins')snd('toss');else snd('arm')}}
    if(c.st==='out'&&!c.merged&&c.d>=L.yield-.6){const g=byOx[L.ox],k=L.ox;
      if(c.key==='r'){const plazaWaits=G.cs.some(q=>q.key!=='r'&&q.L.ox===L.ox&&!q.merged&&q.st==='out'&&q.d>q.L.yield-80),clear=room(g,RAMPY-200,RAMPY+90);
        if(G.built.meter?clear&&!plazaWaits&&(G.mfree[k]||0)<=G.t:clear){c.merged=true;(byOx[k]??=[]).push(c);G.mfree[k]=G.t+HEAD*(G.built.meter?1:1.6)}}
      else if((G.mfree[k]||0)<=G.t&&room(g,c.fy-20,c.fy+c.len+70)){c.merged=true;(byOx[k]??=[]).push(c);G.mfree[k]=G.t+HEAD}}}
  G.cs=G.cs.filter(c=>c.d<c.L.len-4);G.honk-=dt;
  for(const l of G.lanes){if(l.n<=0){l.n=0;l.idle+=dt}else l.idle=0;const busy=G.cs.some(c=>c.key===l.i&&c.st==='out'&&c.d<c.L.stop+60);l.arm+=((l.mode==='tag'?1:busy?1:0)-l.arm)*Math.min(1,dt*9)}
  // wages for every booth with someone inside
  const w=G.lanes.reduce((a,l)=>a+(l.mode==='open'&&l.o>=1?1+.4*(l.lv-1):0),0)*WAGE*dt;G.cash=Math.max(0,G.cash-w);G.led.wage+=w;
  // patience
  let drain=0,dm=0;for(const c of G.cs)if(c.wait>9){drain+=.0013;if(c.st==='out')dm+=.0013}const bl=Math.max(0,G.backlog.length-2),db=bl*.004*(G.built.radio?.5:1);drain+=db;G.led.bl=Math.max(G.led.bl,G.backlog.length);
  if(bl>3&&!learned.backup&&!G.demo){know('backup');G.nq.unshift({a:'The line is backing up onto the highway',b:'Open more booths. Backups wear out patience fastest',k:'tip'})}
  if(G.built.snacks&&G.lanes.some(l=>l.n>3)){drain*=.6;G.cart+=dt}
  const raw=drain||1;G.drain=drain=Math.min(drain,.016)*(1+.03*(G.day-1))*(G.daily?.85:1)*PRICES[G.price][3];if(!G.demo&&dt){G.pat=Math.max(0,G.pat-drain*dt);const k=drain*dt/raw;G.why.back+=db*k;G.why.merge+=dm*k;G.why.wait+=(raw-db-dm)*k}if(G.demo||G.dev&&G.god)G.pat=Math.max(G.demo?.6:1,G.pat);
  if(G.lanes.filter(l=>l.o>=1&&(l.mode==='tag'||l.mode==='coins')).length>=3)award('free');if(G.nb>=NB&&G.lanes.every(l=>l.o>=1&&l.mode!=='closed'))award('nine');
  if(G.pat<.3&&!G.lowWarn&&!G.demo){G.lowWarn=1;G.nq.unshift({a:'Drivers are running out of patience',b:'Open every booth you can. When patience runs out, it\'s gridlock'})}if(G.pat>.5)G.lowWarn=0;
  if(!learned.close&&!G.demo&&G.day===1&&h>10.3&&h<15&&G.lanes.filter(l=>l.mode==='open').length>1&&G.cs.filter(c=>c.st==='in').length<2){know('close');G.nq.push({a:'Quiet for now',b:'Every staffed booth pays a wage. Tap one to close it, and open it again before the evening rush',k:'tip'})}
  // the shift office opens and closes staffed booths by itself
  if((G.built.manager||G.demo)&&(G.mt-=dt)<=0){G.mt=1.1;const op=G.lanes.filter(l=>l.mode==='open'&&l.o>=1),cl=G.lanes.filter(l=>l.mode==='closed'&&l.o>=1),q=op.reduce((a,l)=>a+l.n,0)/Math.max(1,op.length);
    if((q>2.6||G.backlog.length>2)&&cl.length){const l=cl.sort((a,b)=>Math.abs(BX[a.i])-Math.abs(BX[b.i]))[0];l.mode='open';say('Opened',BX[l.i],-130,'#176b3a')}
    else if(q<.5&&op.length>1){const l=op.filter(l=>l.idle>5).sort((a,b)=>Math.abs(BX[b.i])-Math.abs(BX[a.i]))[0];if(l){l.mode='closed';say('Closed',BX[l.i],-130,'#8a2a1a')}}}
  // geese
  if(G.geese){const q=G.geese;q.x+=(q.ok?260:q.vx)*dt;q.f+=dt*(q.ok?20:8);const[,b]=bounds();if(q.x>b+120)G.geese=null}
  G.fl.forEach(f=>f.t+=real);G.fl=G.fl.filter(f=>f.t<1.3);
  if(G.pat<=0){G.mode='over';closePop();snd('bad');if(G.daily)closeDaily();else if(!G.dev&&G.score>best){G.rec=true;best=Math.floor(G.score);put('necBest',best)}save();setTimeout(show,900);return}
  if(G.clock<=0&&!G.build&&!G.demo&&G.daily&&G.day>=DAILY){G.mode='over';G.won=true;closePop();closeDaily();save();snd('win');buzz(40);setTimeout(show,500);return}
  if(G.clock<=0&&!G.build&&!G.demo)endDay();
  if(G.demo&&G.clock<=0){G.clock=DAYLEN;dayPlan()}}
function endDay(){G.mode='pick';closePop();G.pat=Math.min(1,G.pat+.25);arcHere(G.day+1);if(G.day>=3&&G.led.bl<=2)award('calm');if(G.day>=3&&G.led.wage<G.led.toll*.1)award('thrift');if(G.day+1>=5)award('day5');if(G.day+1>=10)award('day10');if(G.day+1>=15)award('day15');if(G.goal?.k==='calm'&&!G.goal.miss&&!G.goal.done)goalDone();G.lastToll=G.led.toll;G.free+=G.led.free;const pool=Object.keys(UPS).filter(k=>k!=='booth'&&k!=='raise'&&can(k)).sort(()=>Math.random()-.5);
  let o=pool;if(G.day===1)o=['coffee','baskets','gantry'];else if(G.day===2&&!G.built.tags)o=['tags',...pool.filter(k=>k!=='tags')];
  o=o.slice(0,3);while(o.length<3)o.push('grant');G.offer=o.slice(0,3);snd('win');save();show()}
function nextDay(k){G.day++;G.clock=DAYLEN;G.led={toll:0,wage:0,cars:0,bl:0,tr:0,tg:0,fl:0,free:0};G.mode='play';G.build={k,t:0};showBuild();dayPlan();save()}

// The game waits the first time a booth needs opening.
function lesson(){if(G.demo||G.mode!=='play'||G.dev&&!dv.teach)return null;if(!learned.open&&G.day===1&&hour()>6.85){const l=G.lanes.find(l=>l.mode==='closed');if(l)return{k:'open',l,a:'Rush hour is coming',b:'Tap the closed booth to open it'};know('open')}return null}

// ---- camera: it widens as the plaza grows, and two fingers (or the wheel) zoom in for a closer look
const view={a:-120,b:120},U={z:1,x:0,y:0,home:false,to:null};
// when the camera pulls back to show a build, it remembers where the player was looking and returns there afterwards
let back=null;function showBuild(){if(!back&&(U.z>1.01||Math.abs(U.x)>1||Math.abs(U.y)>1))back={S,x:cx,y:cy,t:-1};U.to=null;U.home=true}
const leave=()=>{back=null;U.to=null};let cw=1,ch=1,padT=80,padB=60,S=1,K0=1,cx=0,cy=0,spanY=700;
function bounds(){const n=G.demo?G.nb:Math.min(NB,G.nb+1);let a=Math.min(...BX.slice(0,n))-72,b=Math.max(...BX.slice(0,n))+72;if(G.built.express||G.build?.k==='express')a=Math.min(a,EXX-58);
  if(G.lots.length||G.build&&LOTK.includes(G.build.k))b=Math.max(b,534);
  if(G.ramp||G.build?.k==='ramp')b=Math.max(b,470);return[a,b]}
function camera(dt){const[a,b]=bounds(),e=calm?1:1-Math.exp(-dt*1.4);view.a+=(a-view.a)*e;view.b+=(b-view.b)*e;if(Math.abs(a-view.a)<.3)view.a=a;if(Math.abs(b-view.b)<.3)view.b=b;
  const W=view.b-view.a,hh=ch-padT-padB;spanY=clamp(W*1.8,640,1260);K0=Math.min(cw/(W+8),hh/spanY);
  if(U.home){const q=calm?1:1-Math.exp(-dt*2.2);U.z+=(1-U.z)*q;U.x*=1-q;U.y*=1-q;if(U.z<1.01&&Math.abs(U.x)<1&&Math.abs(U.y)<1){U.z=1;U.x=U.y=0;U.home=false}}
  if(back&&back.t>=0&&!U.home&&dt&&(back.t-=dt)<=0){U.to={S:back.S,x:back.x,y:back.y};back=null}
  if(U.to&&dt){const t=U.to,q=calm?1:1-Math.exp(-dt*2.6),bx=(view.a+view.b)/2,by=-.07*spanY+(hh/K0-spanY)*.02,z=clamp(t.S/K0,1,6);U.z+=(z-U.z)*q;U.x+=(t.x-bx-U.x)*q;U.y+=(t.y-by-U.y)*q;if(Math.abs(z-U.z)<.005&&Math.abs(t.x-bx-U.x)<.5&&Math.abs(t.y-by-U.y)<.5){U.z=z;U.x=t.x-bx;U.y=t.y-by;U.to=null}}
  S=K0*U.z;const mx=Math.max(0,(cw/K0-cw/S)/2),my=Math.max(0,(hh/K0-hh/S)/2);U.x=clamp(U.x,-mx,mx);U.y=clamp(U.y,-my,my);cx=(view.a+view.b)/2+U.x;cy=-.07*spanY+(hh/K0-spanY)*.02+U.y}
const world=(px,py)=>[(px-cw/2)/S+cx,(py-padT-(ch-padT-padB)/2)/S+cy];
const scr=(X,Y)=>[(X-cx)*S+cw/2,(Y-cy)*S+padT+(ch-padT-padB)/2];
function zoom(f,px=cw/2,py=padT+(ch-padT-padB)/2){const[a,b]=world(px,py);U.home=false;leave();U.z=clamp(U.z*f,1,Math.max(4,U.z));camera(0);const[c,d]=world(px,py);U.x+=a-c;U.y+=b-d;camera(0);if(G.pop)placePop()}

// ---- input: a tap acts, a drag pans when zoomed in, two fingers zoom
const popEl=$('pop');
function closePop(){if(G)G.pop=null;popEl.className=''}
function openPop(l,quiet){G.pop=l;const ms=modesNow(),last=l.mode==='open'&&!G.lanes.some(q=>q!==l&&q.mode==='open'&&q.o>=1),p=LVC[l.lv];
  popEl.innerHTML=ms.map(m=>`<button data-m="${m}" class="${l.mode===m?'cur':''}" ${last&&m!=='open'?'disabled':''} role="menuitem"><i style="background:${MODES[m][2]}">${MODES[m][1]}</i>${MODES[m][0]}</button>`).join('')+
    `<span class="sep"></span><button data-u="1" class="up${l.lv<LVMAX&&G.cash<p?' poor':''}" ${l.lv>=LVMAX?'disabled':''} role="menuitem" aria-label="Train the collector"><i style="background:#f0a315">★${l.lv}</i>${l.lv<LVMAX?`Faster $${p}`:'Fastest'}</button>`;
  popEl.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.u){upgrade(l);openPop(l,1);return}setMode(l,b.dataset.m);closePop()});placePop();popEl.className='on';if(!quiet)snd('ui')}
function pricePop(){if(G.pop==='price'){closePop();return}G.pop='price';popEl.innerHTML=[1,2,3].map(p=>`<button data-p="${p}" class="${G.price===p?'cur':''}" role="menuitem" title="${PRICES[p][1]}"><i style="background:${p===1?'#30b158':p===2?'#2b1631':'#c42613'}">$${p}</i>${PRICES[p][0]}</button>`).join('');
  popEl.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();setPrice(+b.dataset.p);closePop()});placePop();popEl.className='on';snd('ui')}
function placePop(){const l=G.pop;if(!l)return;if(l==='price'){const r=$('price').getBoundingClientRect(),b=cv.getBoundingClientRect(),w=popEl.offsetWidth||200,cx0=r.left-b.left+r.width/2,X=clamp(cx0,w/2+8,cw-w/2-8);popEl.style.left=X+'px';popEl.style.top=(r.top-b.top-12)+'px';popEl.style.setProperty('--ax',clamp(cx0-X,-w/2+24,w/2-24)+'px');return}const[sx,sy]=scr(BX[l.i],-86),w=popEl.offsetWidth||260,X=clamp(sx,w/2+8,cw-w/2-8);popEl.style.left=X+'px';popEl.style.top=clamp(sy,padT+90,ch-padB-20)+'px';popEl.style.setProperty('--ax',clamp(sx-X,-w/2+24,w/2-24)+'px')}
const pts=new Map();let moved=0;const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
cv.addEventListener('pointerdown',e=>{if(!pts.size)moved=0;pts.set(e.pointerId,pos(e));if(pts.size>1)moved=99;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o||G.demo)return;const n=pos(e);if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>12&&U.z>1){U.home=false;leave();U.x-=(n[0]-o[0])/S;U.y-=(n[1]-o[1])/S;camera(0);if(G.pop)placePop()}pts.set(e.pointerId,n);return}
  const other=[...pts].find(([k])=>k!==e.pointerId)[1],mid=q=>[(q[0]+other[0])/2,(q[1]+other[1])/2],a=mid(o),b=mid(n);pts.set(e.pointerId,n);U.x-=(b[0]-a[0])/S;U.y-=(b[1]-a[1])/S;zoom(Math.hypot(n[0]-other[0],n[1]-other[1])/Math.max(20,Math.hypot(o[0]-other[0],o[1]-other[1])),b[0],b[1])});
const up=e=>{const had=pts.delete(e.pointerId);if(had&&e.type==='pointerup'&&moved<=12&&!pts.size&&G.mode==='play'&&!G.demo)tap(...world(...pos(e)))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();if(!G.demo)zoom(Math.exp(-e.deltaY*.0022),...pos(e))},{passive:false});
function tap(X,y){const pad=22/S;
  if(G.geese&&!G.geese.ok&&Math.abs(X-G.geese.x+30)<70+pad&&Math.abs(y-G.geese.y)<34+pad){G.geese.ok=1;award('geese');G.pat=Math.min(1,G.pat+.08);snd('goose');buzz(20);say('Honk honk!',G.geese.x,G.geese.y-40,'#176b3a');return}
  for(const c of G.cs)if(c.st==='pay'&&c.stall>.2){const bx=BX[c.key];if(Math.hypot(X-bx,y+116)<28+pad){c.stall=.12;if(++G.helped>=20)award('change');snd('help');buzz(12);say('Thanks!',bx,-156,'#176b3a');return}}
  if(!G.demo&&G.nb<NB&&G.build?.k!=='booth'&&Math.abs(X-BX[G.nb])<32+pad&&y>-110-pad&&y<60+pad){buyBooth();return}
  let hit=null;if(y>-150-pad&&y<70+pad){let bd=32+Math.max(0,pad-32)*.6;for(const l of G.lanes){if(l.o<1)continue;const d=Math.abs(X-BX[l.i]);if(d<bd){bd=d;hit=l}}}
  if(!hit){closePop();return}if(G.pop===hit){closePop();return}
  if(hit.mode==='closed'&&modesNow().length===2){closePop();setMode(hit,'open')}else openPop(hit)}
function setMode(l,m){if(m===l.mode)return;if(l.mode==='open'&&m!=='open'&&!G.lanes.some(q=>q!==l&&q.mode==='open'&&q.o>=1)){say('Keep one staffed',BX[l.i],-136,'#8a2a1a');snd('off');buzz([10,40,10]);return}
  l.mode=m;know('open');if(m==='closed')know('close');snd(m==='closed'?'off':'sw');buzz(10);say(MODES[m][0],BX[l.i],-136,m==='closed'?'#8a2a1a':m==='tag'?'#00636a':m==='coins'?'#8a5a00':'#176b3a')}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='Escape'||e.code==='KeyP'){if(G.pop){closePop();return}if(G.mode==='play'&&!G.demo)pause();else if(G.mode==='paused'&&!page)resume();return}
  if(G.mode!=='play'||G.demo)return;if(/^Digit[1-9]$/.test(e.code)&&!e.repeat){const l=G.lanes.filter(l=>l.o>=1).sort((a,b)=>BX[a.i]-BX[b.i])[+e.code[5]-1];if(l){const ms=modesNow();setMode(l,ms[(ms.indexOf(l.mode)+1)%ms.length])}}
  if(e.key==='+'||e.key==='=')zoom(1.3);if(e.key==='-'||e.key==='_')zoom(1/1.3);if(e.key==='0'){leave();U.home=true}});

// ---- drawing helpers. Light always comes from the top left.
function rr(X,y,w,h,r,c){K.fillStyle=c;K.beginPath();K.roundRect(X,y,w,h,r);K.fill()}
function dot(X,y,r,c){K.fillStyle=c;K.beginPath();K.arc(X,y,Math.max(.1,r),0,7);K.fill()}
function oval(X,y,a,b,c){K.fillStyle=c;K.beginPath();K.ellipse(X,y,a,b,0,0,7);K.fill()}
function txt(s,X,y,z,c,w=900){K.font=`${w} ${z}px ${FONT}`;K.textAlign='center';K.textBaseline='middle';K.fillStyle=c;K.fillText(s,X,y)}
function grad(x0,y0,x1,y1,...cs){const g=K.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g}
function poly(c,...p){K.fillStyle=c;K.beginPath();for(let i=0;i<p.length;i+=2)K.lineTo(p[i],p[i+1]);K.closePath();K.fill()}
function line(c,w,...p){K.strokeStyle=c;K.lineWidth=w;K.lineCap='round';K.lineJoin='round';K.beginPath();for(let i=0;i<p.length;i+=2)K.lineTo(p[i],p[i+1]);K.stroke()}
function stroke(p,w,c,dash){K.strokeStyle=c;K.lineWidth=w;K.lineCap='butt';K.lineJoin='round';if(dash)K.setLineDash(dash);K.beginPath();for(const q of p)K.lineTo(q[0],q[1]);K.stroke();K.setLineDash([])}
const pop=o=>calm||o>.9?1:Math.max(.02,1-Math.exp(-7*o)*Math.cos(15*o));
function tree(X,y,q,c='#4d8033'){oval(X+3,y+1,q*.9,q*.32,'#1a0c2030');rr(X-1.8,y-q*.9,3.6,q,1.4,'#6b4a35');for(const[a,b,r]of[[-.5,-1.25,.62],[.5,-1.2,.62],[0,-1.75,.7]])dot(X+a*q,y+b*q,r*q,mix(c,-.2));for(const[a,b,r]of[[-.6,-1.4,.5],[.36,-1.35,.5],[-.1,-1.95,.55]])dot(X+a*q,y+b*q,r*q,c);for(const[a,b,r]of[[-.7,-1.62,.24],[-.28,-2.15,.28],[.22,-1.6,.2]])dot(X+a*q,y+b*q,r*q,mix(c,.26))}
function bush(X,y,q,c){oval(X+2,y+2,q*1.3,q*.5,'#1a0c2028');for(const[a,b,r]of[[-.6,0,.6],[.6,0,.6],[0,-.4,.75]])dot(X+a*q,y+b*q,r*q,c);dot(X-.2*q,y-.7*q,.3*q,mix(c,.22))}
function wall(X,w,h,c){K.fillStyle=grad(X,0,X+w,0,mix(c,.16),c,mix(c,-.16));K.beginPath();K.roundRect(X,-h,w,h,3);K.fill();rr(X,-4,w,4,1,mix(c,-.32))}
function win(X,y,w,h,lit){rr(X-1.4,y-1.4,w+2.8,h+2.8,1.6,'#fff6e2');K.fillStyle=lit?grad(X,y,X+w,y+h,'#fff3b8','#ffcf5c'):grad(X,y,X+w,y+h,'#d5f2fb','#6fb6d2');K.beginPath();K.roundRect(X,y,w,h,1);K.fill();K.globalAlpha=.5;poly('#fff',X,y+h*.7,X,y+h*.3,X+w*.5,y,X+w*.8,y);K.globalAlpha=1}
function head(X,y,s,h='#2b1b19'){dot(X,y,4.2,s);K.fillStyle=h;K.beginPath();K.arc(X,y-.6,4.4,Math.PI,0);K.fill()}
// Sprites: small things are painted once at screen resolution and then stamped.
const SPR=new Map();let sprR=0;
function sprite(key,w,h,ox,oy,paint){const R=clamp(Math.ceil(S*(cv.width/cw||1)*4)/4,.5,5);if(R!==sprR){SPR.clear();sprR=R}let q=SPR.get(key);
  if(!q){if(SPR.size>500)SPR.clear();const c=document.createElement('canvas');c.width=Math.ceil(w*R);c.height=Math.ceil(h*R);const old=K;K=c.getContext('2d');K.setTransform(R,0,0,R,ox*R,oy*R);paint();K=old;q=c;SPR.set(key,q)}K.drawImage(q,-ox,-oy,q.width/R,q.height/R)}

// ---- buildings in the service yard beside the plaza, each standing on y=0, about 84 wide
const ART={
  coffee(t){oval(2,1,42,7,'#1a0c2026');wall(-34,68,44,'#8a5236');rr(-29,-38,58,20,3,'#2c3b35');for(let i=0;i<3;i++)dot(-16+i*15,-24,3.2,['#d99a4e','#e8a6b8','#8a5030'][i]);head(10,-30,'#cd9166');rr(-37,-20,74,6,2.5,'#f1d3a2');
    for(let i=0;i<8;i++){const X=-40+i*10;K.fillStyle=i%2?'#fffaf0':'#e23d28';K.beginPath();K.moveTo(X,-62);K.lineTo(X+10,-62);K.lineTo(X+10,-50);K.arc(X+5,-50,5,0,Math.PI);K.fill()}rr(-41,-65,82,5,2.5,'#b52c1c');
    dot(0,-80,12,'#fff');rr(-6,-86,12,11,2,'#e23d28');line('#e23d28',2,6,-83,9,-80,6,-77);for(let i=0;i<2;i++){const q=(t*.6+i/2)%1;K.globalAlpha=.55*(1-q);dot(-1+Math.sin(t*2+i)*2,-94-q*14,2.6,'#fff')}K.globalAlpha=1},
  changer(t){oval(2,1,42,7,'#1a0c2026');wall(-36,72,40,'#d9c7b0');for(const a of[-26,-10,6,22])rr(a,-36,6,32,1.5,'#f4ecdf');poly('#b9a48c',-42,-40,0,-66,42,-40);poly('#efe3cf',-34,-42,0,-60,34,-42);
    dot(0,-50,8,'#f0a315');txt('¢',0,-49.5,11,'#7a4a00');rr(-10,-22,20,22,2,'#5a3a2a');for(let i=0;i<4;i++){rr(32,-6-i*5,12,4,2,'#f5b91e');rr(32,-6-i*5,12,1.4,1,'#fff0a8')}if(Math.sin(t*2)>.6)txt('✦',40,-34,10,'#fff')},
  radio(t){oval(4,1,34,7,'#1a0c2026');rr(-30,-26,34,26,3,'#e8e1d6');rr(-30,-30,34,6,2,'#b52c1c');win(-24,-20,10,9,0);rr(-8,-18,8,18,1.5,'#7a4a3a');
    line('#8f9aa8',2.2,14,0,26,-104,38,0);for(let i=0;i<6;i++){const y=-14-i*16,w=12-i*1.8;line('#8f9aa8',1.4,26-w,y,26+w,y-12)}dot(26,-108,6,Math.sin(t*4)>0?'#ff5a4066':'#ff5a4022');dot(26,-108,3,'#ff5a40');
    K.strokeStyle='#ffffff90';K.lineWidth=1.6;for(let i=0;i<2;i++){const q=(t*.7+i/2)%1;K.globalAlpha=1-q;K.beginPath();K.arc(26,-108,8+q*18,-1,-.2);K.stroke();K.beginPath();K.arc(26,-108,8+q*18,Math.PI+.2,Math.PI+1);K.stroke()}K.globalAlpha=1},
  manager(){oval(2,1,44,8,'#1a0c2026');wall(-38,76,74,'#6f8fb5');for(let r=0;r<2;r++)for(let i=0;i<4;i++)win(-31+i*17,-66+r*22,11,13,hour()>17.8||(i+r)%3===0);rr(-9,-22,18,22,2,'#2f3f5a');rr(-42,-80,84,7,2.5,'#efe6d6');
    rr(-20,-96,40,14,4,PLUM);txt('Office',0,-88.5,10,'#ffe27a')},
  scale(t){oval(2,1,46,8,'#1a0c2026');rr(-44,-14,64,14,3,'#8f99a6');for(let i=0;i<6;i++)rr(-40+i*10.5,-12,6,10,1,'#6f7884');rr(-44,-15,64,3,1.5,'#c9d0d8');
    wall(24,22,32,'#e8b84a');dot(35,-40,9,'#fff');dot(35,-40,7.5,'#f5f0ea');line('#e23d28',1.6,35,-40,35+Math.sin(t*.8)*5,-45);rr(26,-58,18,8,2,PLUM);txt('Scale',35,-54,6.5,'#fff')},
  snacks(){oval(2,1,34,7,'#1a0c2026');rr(-28,-30,56,30,4,'#2f62e0');rr(-28,-30,56,8,3,'#4d7bef');rr(-24,-20,48,6,2,'#f1d3a2');for(let i=0;i<4;i++){K.strokeStyle='#c98a3c';K.lineWidth=3;K.beginPath();K.arc(-15+i*10,-25,3.4,0,6.3);K.stroke()}
    line('#55606b',2.2,0,-30,0,-58);for(let i=0;i<6;i++)poly(i%2?'#fff6e2':'#e8432e',0,-74,-36+i*12,-56,-24+i*12,-56)}};

// ---- vehicles, seen from above, front pointing along +x
function body(L,W,r,c){K.fillStyle=grad(0,-W/2,0,W/2,mix(c,.28),c,mix(c,-.06),mix(c,-.3));K.beginPath();K.roundRect(-L/2,-W/2,L,W,r);K.fill()}
function glass(X,y,w,h,r){K.fillStyle=grad(X,y,X+w,y+h,'#e9f8ff','#8fc8e0');K.beginPath();K.roundRect(X,y,w,h,r);K.fill()}
function vehicle0(m,c,badge){const L={sedan:40,hatch:34,suv:43,van:46,pickup:46,semi:88,box:64}[m];rr(-L/2+3,-9,L,22,7,'#1a0c2036');
  if(m==='semi'||m==='box'){const tl=m==='semi'?60:44,cab=L-tl-4;K.fillStyle=grad(0,-13,0,13,'#fffdf8','#ece5da','#c9c0b4');K.beginPath();K.roundRect(-L/2,-13,tl,26,3);K.fill();
      if(m==='semi'){rr(-L/2,-13,tl,4,1,c);rr(-L/2,9,tl,4,1,c);for(let i=1;i<5;i++)rr(-L/2+i*12,-9,1.2,18,0,'#00000012')}else{rr(-L/2+4,-4,tl-8,8,3,mix(c,.1));txt('PARCELS',-L/2+tl/2,.5,6,'#fff',900)}
      const cx0=L/2-cab;rr(cx0-3,-4,4,8,1,'#3b3446');K.save();K.translate(cx0+cab/2,0);body(cab,23,6,c);glass(cab/2-8,-9,5,18,2.5);rr(-cab/2+3,-8,cab-14,16,3,mix(c,-.12));K.restore();dot(L/2-1,-8,1.9,'#fff7c4');dot(L/2-1,8,1.9,'#fff7c4');dot(cx0+cab/2-4,-12.5,1.6,'#2b2433');dot(cx0+cab/2-4,12.5,1.6,'#2b2433');return}
  const W=m==='suv'||m==='van'?24:22;body(L,W,m==='van'?6:m==='suv'?6:8,c);
  if(m==='sedan'){rr(L/2-12,-8,9,16,3,mix(c,.12));glass(L/2-17,-8,5,16,2.5);rr(-6,-8.5,13,17,4,mix(c,-.1));glass(-L/2+5,-7,4,14,2)}
  else if(m==='hatch'){glass(L/2-14,-8,5,16,2.5);rr(-9,-8.5,14,17,4,mix(c,-.1));glass(-L/2+3,-7,3,14,1.5)}
  else if(m==='suv'){glass(L/2-15,-9,5,18,2.5);rr(-12,-9.5,22,19,4,mix(c,-.12));line(mix(c,-.35),1.4,-9,-6,6,-6);line(mix(c,-.35),1.4,-9,6,6,6);glass(-L/2+3,-8,3,16,1.5)}
  else if(m==='van'){glass(L/2-9,-9,5,18,2.5);rr(-L/2+3,-10,L-14,20,4,mix(c,.14));for(let i=0;i<3;i++)rr(-L/2+8+i*9,-9.5,6,2,1,'#8fc8e0')}
  else if(m==='pickup'){glass(L/2-15,-8,5,16,2.5);rr(-2,-8.5,10,17,3,mix(c,-.1));rr(-L/2+2,-8,L/2-4,16,2,mix(c,-.32));rr(-L/2+4,-6,L/2-8,12,1.5,mix(c,-.45))}
  dot(L/2-16,-W/2-.6,1.7,mix(c,-.3));dot(L/2-16,W/2+.6,1.7,mix(c,-.3));dot(L/2-1.2,-W/2+3.5,1.7,'#fff7c4');dot(L/2-1.2,W/2-3.5,1.7,'#fff7c4');
  if(badge==='tag'){dot(m==='van'?-4:0,0,5.4,'#fff');dot(m==='van'?-4:0,0,3.9,'#00a3ab')}else if(badge==='exact'){dot(m==='van'?-4:0,0,5.4,'#fff');dot(m==='van'?-4:0,0,3.9,'#f0a315');dot(m==='van'?-5:-1,-1,1.2,'#fff3b0')}}
function vehicle(c){const q=at(c.L.p,c.d-c.len/2);K.save();K.translate(q.x,q.y);K.rotate(q.a);sprite('v'+c.model+c.col+c.type,c.len+12,34,c.len/2+6,17,()=>vehicle0(c.model,c.col,c.type));
  const L=c.len/2;if((c.mv??c.v)<30&&!c.merged||c.st==='pay'){dot(-L+.5,-7,2.4,'#ff3b2a');dot(-L+.5,7,2.4,'#ff3b2a');dot(-L-1,-7,4.5,'#ff3b2a40');dot(-L-1,7,4.5,'#ff3b2a40')}
  if(c.st==='in'&&c.fy>TAPER-60&&c.fy<APRON+40&&Math.abs(q.a-Math.PI/2)>.06&&G.t%.6<.3){const s=q.a<Math.PI/2?1:-1;dot(L-2,s*9,2,'#ffb020');dot(-L+2,s*9,2,'#ffb020')}
  K.restore();if(c.ex>0){K.globalAlpha=c.ex*1.4;const b=at(c.L.p,c.d-c.len-6-(.5-c.ex)*20);dot(b.x,b.y,4+(.5-c.ex)*10,'#d9cfdc');K.globalAlpha=1}
  if(c.beep>0){K.globalAlpha=clamp(c.beep*2,0,1);rr(q.x-17,q.y-34,34,16,8,'#fff');txt('Beep!',q.x,q.y-25.5,9,'#c42613');K.globalAlpha=1}
  if(c.toss>0){const lane=G.lanes[c.key],X=BX[c.key]-26,k=1-c.toss/.6;for(let i=0;i<3;i++){const u=clamp(k*1.4-i*.18,0,1);if(u>0&&u<1)dot(q.x+(X-q.x)*u,q.y-10+(-4-q.y+10)*u-Math.sin(u*Math.PI)*26,3,'#ffc93c')}}}
function goose(X,y,f){K.save();K.translate(X,y);oval(2,6,10,3,'#1a0c2030');const b=Math.sin(f)*1.5;oval(0,b*.3,9,6,'#f5f0ea');oval(-3,b*.3,6,4,'#d9d2c8');line('#2b2433',3,5,-2,9,-10+b*.5);dot(9.5,-11+b*.5,3,'#2b2433');dot(10.5,-11.5+b*.5,.9,'#fff');poly('#f08a1d',12,-11,16,-10,12,-9);
  line('#f08a1d',1.6,-2,5,-2+Math.sin(f)*2,9);line('#f08a1d',1.6,2,5,2-Math.sin(f)*2,9);K.restore()}
function bubble(X,y,s,p){rr(X-35,y-15,72,30,15,'#1a0c2030');rr(X-37,y-17,72,30,15,'#fff');poly('#fff',X-7,y+11,X+5,y+11,X-1,y+20);dot(X-23,y-2,9,'#f0a315');txt('¢',X-23,y-1.5,11,'#7a4a00');txt(s,X+8,y-2,9,'#2b1631',800);rr(X-26,y+7,52,3,1.5,'#e6dcd9');rr(X-26,y+7,52*clamp(p,0,1),3,1.5,'#30b158')}

// ---- the land around the plaza
const night=()=>{const h=hour();return LK().lit?Math.max(.75,h>18.6?clamp((h-18.6)/1.2,0,1):0):h>18.6?clamp((h-18.6)/1.2,0,1):h<6.6?clamp((6.6-h)/.6,0,1):0};
const TREES=[];{let s=7;const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<900;i++){const X=-1300+r()*2600,Y=-1800+r()*3300,q=9+r()*9;TREES.push([X,Y,q,i%3,i%5===0])}}
const HOUSES=[];{let s=11;const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<26;i++)HOUSES.push([900+i%5*96+r()*20,420+Math.floor(i/5)*92+r()*16,i])}
const FIELDS=[[-980,-620,300,190,0],[-900,-360,240,210,1],[-1000,260,320,240,2],[640,-980,280,200,1],[700,-700,220,170,0],[-700,820,300,200,2],[560,900,320,220,0]];
// trees keep clear of every road, so the plaza clears its own ground as it grows
function clearZone(){const n=G.demo?G.nb:Math.min(NB,G.nb+1),xs=BX.slice(0,n),lo=Math.min(...xs)-30,hi=Math.max(...xs)+30,O=outs(),ol=Math.min(O[0],G.built.express?exOut():O[0])-22,orr=O[O.length-1]+22,pts=[];
  const add=(p,r)=>{for(let i=0;i<p.length;i+=6)pts.push([p[i][0],p[i][1],r])};if(G.built.express||G.build?.k==='express')add(G.EX.p,50);if(G.ramp||G.build?.k==='ramp')add(G.RP.p,46);
  if(G.lots.length||G.build&&LOTK.includes(G.build.k)){const n=G.lots.length+1,top=LOTS[Math.min(5,n-1)][1]-130;for(let y=top;y<LOTS[0][1]+40;y+=40)for(let X=380;X<530;X+=40)pts.push([X,y,34])}
  const sx=Math.max(...xs)+150;return(X,Y)=>{if(Y<TAPER&&Math.abs(X)<110)return true;if(Y>=TAPER&&Y<APRON){const k=(Y-TAPER)/(APRON-TAPER),a=-66+(lo+66)*k-40,b=66+(hi-66)*k+40;if(X>a&&X<b)return true}
    if(Y>=APRON-10&&Y<70&&X>lo-48&&X<hi+48)return true;if(Y>=48&&Y<MERGE+20){const k=(Y-48)/(MERGE-48),a=lo+(ol-lo)*k-36,b=hi+(orr-hi)*k+36;if(X>a&&X<b)return true}
    if(Y>=MERGE&&X>ol-36&&X<orr+36)return true;if(Math.abs(X-sx)<56&&Y>-800&&Y<-660)return true;for(const[a,b,r]of pts)if(Math.abs(X-a)<r&&Math.abs(Y-b)<r)return true;return false}}
function field(X,Y,w,h,k){const c=LK().f[k];rr(X+6,Y+6,w,h,22,'#1a0c2024');rr(X,Y,w,h,22,c);K.save();K.beginPath();K.roundRect(X,Y,w,h,22);K.clip();K.strokeStyle=mix(c,-.12);K.lineWidth=5;for(let i=-h;i<w;i+=16){K.beginPath();K.moveTo(X+i,Y);K.lineTo(X+i+(k===1?h*.4:0),Y+h);K.stroke()}K.restore()}
function barn(X,Y){rr(X-46,Y-4,96,12,6,'#1a0c2028');rr(X-44,Y-60,88,60,4,'#b5452f');poly('#8a2f20',X-50,Y-58,X,Y-92,X+50,Y-58);rr(X-14,Y-36,28,36,2,'#fff4dc');line('#b5452f',2.4,X-12,Y-34,X+12,Y-2);line('#b5452f',2.4,X+12,Y-34,X-12,Y-2);rr(X+56,Y-96,26,96,12,'#d9d2c8');oval(X+69,Y-96,13,6,'#b9b0a8')}
function house(X,Y,i){const c=['#e8b84a','#7fa7c9','#e98f7a','#efe6d6','#9cc48a'][i%5],r=['#a8412c','#3f4a66','#6e4569'][i%3];rr(X-24,Y-6,52,12,5,'#1a0c2028');rr(X-24,Y-30,48,30,3,c);poly(r,X-28,Y-28,X,Y-50,X+28,Y-28);win(X-16,Y-22,9,9,night()>.3);win(X+7,Y-22,9,9,night()>.5);rr(X-4,Y-16,8,16,1.5,mix(c,-.4));if(i%3===0)tree(X+36,Y+2,10)}
function ground(X0,Y0,X1,Y1){const lk=LK();K.fillStyle=lk.g;K.fillRect(X0,Y0,X1-X0,Y1-Y0);const z=clearZone(),vis=(X,Y,m=80)=>X>X0-m&&X<X1+m&&Y>Y0-m&&Y<Y1+m;
  for(const[X,Y,w,h,k]of FIELDS)if(vis(X+w/2,Y+h/2,w))field(X,Y,w,h,k);if(vis(-640,-300,140))barn(-640,-300);for(const[X,Y,i]of HOUSES)if(vis(X,Y)&&!z(X,Y))house(X,Y,i);
  // fences along the highway
  K.strokeStyle='#8f7a86';K.lineWidth=1.6;for(const s of[-1,1]){const X=s*96;if(X<X0||X>X1)continue;K.beginPath();K.moveTo(X,Math.max(Y0,-2400));K.lineTo(X,Math.min(Y1,TAPER-30));K.stroke();for(let y=Math.max(Y0,-2400)-Math.max(Y0,-2400)%40;y<Math.min(Y1,TAPER-30);y+=40)rr(X-2,y-2,4,4,1,'#8f7a86')}
  for(const[X,Y,q,k,b]of TREES)if(vis(X,Y,30)&&!z(X,Y)&&!FIELDS.some(([a,c,w,h])=>X>a-8&&X<a+w+8&&Y>c-8&&Y<c+h+12)){if(b)bush(X,Y,q*.6,LK().t[k]);else tree(X,Y,q,LK().t[k])}}
const ASP='#41304a',ASP2='#473552',EDGE='#7a6470';
function roads(){const n=G.nb,xs=BX.slice(0,n),lo=Math.min(...xs),hi=Math.max(...xs),O=outs(),ex=G.built.express,ol=Math.min(O[0],ex?exOut():O[0])-22,orr=O[O.length-1]+22;
  // highway above, the taper and the wide apron
  rr(-74,-2400,148,2400+TAPER+4,0,'#1a0c2030');rr(-70,-2400,140,2400+TAPER+4,0,EDGE);rr(-66,-2400,132,2400+TAPER+4,0,ASP);
  const tp=[[-66,TAPER],[66,TAPER],[hi+30,APRON],[hi+30,48],[lo-30,48],[lo-30,APRON]];K.fillStyle=EDGE;K.beginPath();tp.forEach(([a,b],i)=>K.lineTo(a+(i===1||i===2||i===3?4:-4),b));K.fill();
  K.fillStyle=ASP;K.beginPath();tp.forEach(([a,b])=>K.lineTo(a,b));K.fill();K.fillStyle=ASP2;K.fillRect(lo-30,APRON,hi-lo+60,48-APRON);
  // below the plaza: lanes squeeze back into the highway
  const bp=[[lo-30,48],[hi+30,48],[orr,MERGE],[orr,1900],[ol,1900],[ol,MERGE]];K.fillStyle=EDGE;K.beginPath();bp.forEach(([a,b],i)=>K.lineTo(a+(i>0&&i<4?4:-4),b));K.fill();K.fillStyle=ASP;K.beginPath();bp.forEach(([a,b])=>K.lineTo(a,b));K.fill();
  if(ex||G.build?.k==='express'){const q=G.build?.k==='express'?clamp(G.build.t/BUILDT,0,1):1;const p=G.EX.p.slice(0,Math.floor(G.EX.p.length*q));stroke(p,52,EDGE);stroke(p,46,ASP);if(q===1){rr(EXX+32,APRON+40,9,600,4,'#cfc6cc');rr(EXX+32,APRON+40,9,3,2,'#fff');stroke(p,2,'#fff4dc60',[16,18])}}
  if(G.ramp||G.build?.k==='ramp'){const q=G.build?.k==='ramp'?clamp(G.build.t/BUILDT,0,1):1,p=G.RP.p.slice(0,Math.floor(G.RP.p.length*q));stroke(p,48,EDGE);stroke(p,42,ASP);stroke(p.slice(0,Math.floor(G.RP.yield/4)),2,'#fff4dc90',[12,12]);if(q===1){const s=at(G.RP.p,G.RP.yield+6);rr(s.x-16,s.y-2,30,4,1,'#fff4dc')}}
  // speckle
  K.fillStyle='#ffffff0a';for(let i=0;i<500;i++){const X=lo-30+(i*137.5%(hi-lo+60)),Y=APRON+(i*71.3%608);K.fillRect(X,Y,2,2)}
  // paint
  for(const X of[-22,22])stroke([[X,-2400],[X,TAPER]],2.4,'#fff4dc90',[18,16]);stroke([[-62,-2400],[-62,TAPER]],2.4,'#f0c24a');stroke([[62,-2400],[62,TAPER]],2.4,'#fff4dcb0');
  for(let i=0;i<xs.length;i++)if(xs.includes(xs[i]+SP))stroke([[xs[i]+32,APRON+20],[xs[i]+32,-70]],2.4,'#fff4dc90',[18,16]);
  stroke([[lo-26,APRON],[lo-26,40]],2.4,'#f0c24a');stroke([[hi+26,APRON],[hi+26,40]],2.4,'#fff4dcb0');
  for(const l of G.lanes){const X=BX[l.i];stroke([[X-18,STOP+1],[X+18,STOP+1]],3,'#fff4dc');K.globalAlpha=.7;rr(X-15,-128,30,7,3.5,COL[l.i]);K.globalAlpha=1;for(let k=0;k<2;k++)poly('#fff4dc50',X-7,-220+k*24,X+7,-220+k*24,X,-210+k*24)}
  for(let i=1;i<O.length;i++)stroke([[(O[i]+O[i-1])/2,MERGE+20],[(O[i]+O[i-1])/2,1900]],2.4,'#fff4dc90',[18,16]);if(ex)stroke([[O[0]-22,MERGE+10],[O[0]-22,1900]],2.4,'#fff4dcb0');
  stroke([[ol+4,MERGE],[ol+4,1900]],2.4,'#f0c24a');for(const l of G.lanes){const p=l.L.p,s=at(p,l.L.yield);rr(s.x-13,s.y-1,26,3,1,'#fff4dcb0')}
  txt('TOLL',0,APRON-120,22,'#fff4dc70');if(ex)txt('EXPRESS',EXX,APRON-90,13,'#fff4dc80');
  // street lights along the apron
  for(const X of[lo-46,hi+46])for(let y=-500;y<0;y+=150){rr(X-2,y-2,4,4,1,'#3f3650');line('#3f3650',2,X,y,X+(X<0?14:-14),y)}}
function islands(){const n=G.nb,xs=new Set();for(let i=0;i<n;i++){xs.add(BX[i]-32);xs.add(BX[i]+32)}const lit=night();
  for(const X of xs){const owner=G.lanes.find(l=>BX[l.i]-32===X),edge=G.lanes.find(l=>BX[l.i]+32===X),k=owner?pop(owner.o):edge?pop(edge.o):1;K.save();K.translate(X,0);K.scale(k,k);
    rr(-10,-52,22,108,11,'#1a0c2038');rr(-11,-56,22,108,11,'#d8c3a4');rr(-11,-56,22,102,11,'#fff0cd');for(const y of[-50,40]){dot(0,y,6,'#f3b61f');dot(0,y,2.4,'#c98a0c')}
    if(owner){const c=COL[owner.i],m=owner.mode;rr(-8,-20,18,38,4,'#1a0c2030');K.fillStyle=grad(-9,0,9,0,mix(c,.2),c,mix(c,-.2));K.beginPath();K.roundRect(-9,-23,18,38,4);K.fill();rr(-9,-23,18,6,3,mix(c,-.25));rr(3,-14,4,20,1.5,lit?'#ffe9a0':'#cdeefa');
      if(m==='open')head(-1,-4,['#f7d3b3','#cd9166','#a86d47','#7f4d30'][owner.i%4],['#2b1b19','#7d4727','#c98f3e'][owner.i%3]);else if(m==='tag'){rr(-6,-12,10,10,2,'#2b2433');dot(-1,-7,3,'#35bcc0')}
      else if(m==='coins'){K.fillStyle='#d68a00';K.beginPath();K.moveTo(-7,-12);K.lineTo(9,-12);K.lineTo(5,2);K.lineTo(-3,2);K.fill();dot(1,-9,2.4,'#ffc93c');dot(4,-11,2,'#ffe27a')}
      else rr(-6,-8,10,4,2,'#00000040');if(lit)dot(5,-6,12,'#fff3b822')}
    K.restore()}}
function arms(){for(const l of G.lanes){if(l.o<1)continue;const X=BX[l.i]-21,a=-l.arm*1.35;K.save();K.translate(X,18);K.rotate(a);rr(-2,-3,42,6,3,'#fff');for(let i=0;i<4;i++)rr(6+i*9,-3,5,6,0,'#e23d28');K.restore();dot(X,18,3.5,'#3f3650')}}
function canopy(){const n=G.nb,xs=BX.slice(0,n),lo=Math.min(...xs)-44,hi=Math.max(...xs)+44,lit=night();rr(lo+5,-60,hi-lo,20,7,'#1a0c2048');K.fillStyle=grad(0,-68,0,-48,'#fffaf0','#ece2d3','#d8cbb8');K.beginPath();K.roundRect(lo,-68,hi-lo,20,7);K.fill();
  for(let X=lo+16;X<hi-8;X+=16)rr(X,-66,1.4,16,0,'#c9b9a440');rr(lo,-52,hi-lo,4,2,'#b8a690');
  for(const l of G.lanes){const X=BX[l.i],k=pop(l.o),m=l.mode,closing=(m==='closed'||m!=='open'&&l.n>0&&G.cs.some(c=>c.key===l.i&&c.st!=='out'&&!takes(l,c)))&&l.n>0,[,ic,cc]=MODES[m],c=closing?(Math.sin(G.rt*8)>0?'#f0a315':'#c97a00'):cc;
    K.save();K.translate(X,-58);K.scale(k,k);rr(-18,-11,36,22,7,'#2b1631');rr(-16,-9,32,18,6,c);if(lit)dot(0,0,20,c+'40');txt(ic,0,.5,m==='tag'?9.5:12,'#fff');if(l.lv>1){dot(18,-10,8,'#2b1631');dot(18,-10,6.5,'#ffc93c');txt(String(l.lv),18,-9.5,8.5,'#2b1631')}K.restore()}
  if(G.built.gantry){const y=-340;rr(lo+4,y-6,hi-lo,12,5,'#1a0c2040');rr(lo,y-8,hi-lo,10,4,'#8f99a6');for(const X of[lo+6,hi-6])rr(X-5,y-12,10,18,3,'#6f7884');let mn=1e9;for(const l of G.lanes)if(l.mode!=='closed'&&l.o>=1)mn=Math.min(mn,l.n);
    for(const l of G.lanes){if(l.o<1)continue;const X=BX[l.i],sh=l.mode!=='closed'&&l.n===mn;rr(X-15,y-12,30,20,4,'#0f5e3a');txt(l.mode==='closed'?'✕':sh?'↓':String(l.n),X,y-1.5,sh?14:11,sh?'#ffe27a':'#fff')}}
  if(G.built.express){const y=-2;rr(EXX-34,y-8,68,12,5,'#8f99a6');rr(EXX-30,y-22,60,20,5,'#0f5e3a');txt('Express',EXX,y-12,10,'#fff');dot(EXX+22,y+2,3,G.rt%1<.5?'#4fd08a':'#2a6d4a')}
  if(G.ramp&&!(G.build?.k==='ramp')){const q=at(G.RP.p,G.RP.yield-4),on=G.built.meter,g=G.cs.some(c=>c.key==='r'&&c.merged&&c.fy<RAMPY+20);rr(q.x-4,q.y-48,16,34,5,'#24102b');dot(q.x+4,q.y-39,5,on?(g?'#3a2228':'#ff5a40'):'#3a2228');dot(q.x+4,q.y-24,5,on?(g?'#4fd08a':'#27483d'):(G.rt%1<.5?'#f0a315':'#5a4020'))}
  const sx=Math.max(...xs)+150,sy=-720;rr(sx-3,sy,6,46,2,'#55606b');rr(sx-46,sy-44,92,48,7,'#0f5e3a');rr(sx-43,sy-41,86,42,5,'#14774a');txt('Toll plaza',sx,sy-31,10,'#fff',800);txt('Cars $'+tollOf({type:'cash'}).toFixed(G.raise?2:0),sx,sy-17,10,'#ffe27a',800);txt('Trucks $'+tollOf({type:'truck'}).toFixed(G.raise?2:0),sx,sy-6,9,'#fff',700)}
function lots(){if(G.lots.length||G.build&&LOTK.includes(G.build.k)){const n=Math.max(G.lots.length,G.build&&LOTK.includes(G.build.k)?G.lots.length+1:0),top=LOTS[n-1][1]-120,bot=LOTS[0][1]+26;rr(370,top+6,152,bot-top,18,'#1a0c2030');rr(366,top,152,bot-top,18,'#8a7484');rr(370,top+4,144,bot-top-8,15,'#4d3b55');for(let y=top+24;y<bot-16;y+=28)rr(478,y,32,2,1,'#fff4dc60');for(let k=0;k<Math.min(n,4);k++){K.save();K.translate(494,top+44+k*56);K.rotate(Math.PI);sprite('vpark'+k,52,34,26,17,()=>vehicle0(['sedan','hatch','suv','van'][k],['#efe6d6','#5a9bd4','#3a9d5d','#f0a315'][k],''));K.restore()}rr(330,bot-30,44,22,6,'#4d3b55')}
  for(const l of G.lots){const[X,Y]=LOTS[l.n],q=pop(l.o);K.save();K.translate(X,Y);K.scale(q,q);ART[l.k](G.t);K.restore()}
  if(G.build&&LOTK.includes(G.build.k)){const[X,Y]=LOTS[G.lots.length],q=G.build.t/BUILDT;K.strokeStyle='#ffc93c';K.lineWidth=3;K.setLineDash([7,6]);K.lineDashOffset=-G.rt*18;K.strokeRect(X-44,Y-96,88,98);K.setLineDash([]);for(let i=0;i<5;i++)if(q>i/6){const h=88*Math.min(1,(q-i/6)*4);rr(X-38+i*17,Y-h,5,h,1,'#c98a4b')}}
  if(G.build?.k==='booth'){const X=BX[G.nb],q=G.build.t/BUILDT;K.strokeStyle='#ffc93c';K.lineWidth=3;K.setLineDash([7,6]);K.lineDashOffset=-G.rt*18;K.strokeRect(X-30,-100,60,150);K.setLineDash([]);for(let i=0;i<4;i++){const y=-80+i*36;poly('#f08a1d',X-6,y+10,X+6,y+10,X,y-6);rr(X-7,y+8,14,3,1,'#fff')}rr(X-26,46,52*q,5,2,'#ffc93c')}}

// ---- layers: scenery that isn't changing is kept as one picture
// the dashed spot where the next booth goes, with its price
function spot(){if(G.demo||G.nb>=NB||G.build?.k==='booth'||G.mode==='title')return;const X=BX[G.nb],p=boothCost(),ok=G.cash>=p&&!G.build,k=ok?.6+.4*Math.abs(Math.sin(G.rt*2.4)):.5;
  K.globalAlpha=k;K.strokeStyle=ok?'#ffc93c':'#fff4dc';K.lineWidth=3;K.setLineDash([8,6]);K.beginPath();K.roundRect(X-24,-96,48,140,12);K.stroke();K.setLineDash([]);K.globalAlpha=1;
  dot(X,-34,15,ok?'#ffc93c':'#fff4dc50');txt('+',X,-35,20,ok?'#2b1631':'#fff4dc',900);rr(X-23,-4,46,20,10,ok?'#30b158':'#2b1631b0');txt('$'+p,X,6.5,11,'#fff',800)}
const LAY={};function layer(name,key,paint){const L=LAY[name]??={c:document.createElement('canvas')};if(L.key!==key){if(L.last!==key){L.last=key;return paint()}L.key=key;if(L.c.width!==cv.width||L.c.height!==cv.height){L.c.width=cv.width;L.c.height=cv.height}const old=K,m=K.getTransform();K=L.c.getContext('2d');K.setTransform(1,0,0,1,0,0);K.clearRect(0,0,L.c.width,L.c.height);K.setTransform(m);paint();K=old}
  K.save();K.setTransform(1,0,0,1,0,0);K.drawImage(L.c,0,0);K.restore()}
function render(){const d=cv.width/cw||1;K.setTransform(1,0,0,1,0,0);K.fillStyle=LK().g;K.fillRect(0,0,cv.width,cv.height);
  K.setTransform(S*d,0,0,S*d,(cw/2-cx*S)*d,(padT+(ch-padT-padB)/2-cy*S)*d);const[X0,Y0]=world(0,0),[X1,Y1]=world(cw,ch),lit=night();
  const still=G.build||G.lanes.some(l=>l.o<1)||G.lots.some(l=>l.o<1)?G.rt:0;
  layer('back',[cw,ch,cv.width,S.toFixed(4),cx.toFixed(2),cy.toFixed(2),G.nb,G.h3,G.ramp,G.built.express,G.lanes.map(l=>l.mode[0]).join(''),still,lit?Math.ceil(lit*8):0,LK().n].join(),()=>{ground(X0,Y0,X1,Y1);roads();islands()});
  lots();spot();
  for(const c of G.cs)vehicle(c);
  arms();canopy();
  if(G.built.snacks){const ls=G.lanes.filter(l=>l.n>3);if(ls.length){const l=ls[Math.floor(G.cart/7)%ls.length],X=BX[l.i]+30,y=-140-Math.abs(Math.sin(G.cart*.4))*200;rr(X-6,y-4,12,10,3,'#2f62e0');head(X,y-9,'#a86d47')}}
  if(G.geese){const q=G.geese;for(let i=0;i<4;i++)goose(q.x-i*20,q.y+(i%2)*8,q.f+i)}
  // a night sky settles over the plaza after the evening rush, and the lights come on
  if(lit){K.save();K.setTransform(1,0,0,1,0,0);K.fillStyle=`rgba(24,18,60,${.4*lit})`;K.fillRect(0,0,cv.width,cv.height);K.restore();K.globalCompositeOperation='lighter';
    const xs=BX.slice(0,G.nb),lo=Math.min(...xs)-46,hi=Math.max(...xs)+46;for(const X of[lo,hi])for(let y=-500;y<0;y+=150){oval(X+(X<0?14:-14),y+30,36,46,`rgba(255,210,120,${.16*lit})`);dot(X+(X<0?14:-14),y,3,`rgba(255,240,190,${lit})`)}
    for(const l of G.lanes)if(l.o>=1)oval(BX[l.i],-20,40,60,`rgba(255,210,120,${.1*lit})`);
    for(const c of G.cs){const q=at(c.L.p,c.d+30);K.save();K.translate(q.x,q.y);K.rotate(q.a);K.fillStyle=`rgba(255,236,170,${.07*lit})`;K.beginPath();K.moveTo(-30,-6);K.lineTo(26,-15);K.quadraticCurveTo(34,0,26,15);K.lineTo(-30,6);K.fill();K.restore()}K.globalCompositeOperation='source-over'}
  const h=hour();if(h<7.2&&!lit||h>16.6&&h<18.6){K.save();K.setTransform(1,0,0,1,0,0);K.fillStyle=h<12?`rgba(255,150,170,${.12*(1-(h-6)/1.2)})`:`rgba(255,160,60,${.14*clamp((h-16.6)/1.4,0,1)})`;K.fillRect(0,0,cv.width,cv.height);K.restore()}
  for(const c of G.cs)if(c.st==='pay'&&c.stall>.15){const X=BX[c.key];bubble(X,-116,c.why,1-c.stall/(c.why==='Pennies!'?7:c.why==='Directions?'?5:2.6))}
  for(const b of G.bits)dot(b.x,b.y,b.r*b.t,b.c);
  for(const f of G.fl){const k=f.t/1.3;K.globalAlpha=1-k*k;txt(f.s,f.x,f.y-k*34,f.big?20:14,'#fff',900);K.globalAlpha=(1-k*k)*.95;txt(f.s,f.x,f.y-k*34,f.big?18:12.5,f.c,900);K.globalAlpha=1}
  const les=lesson();if(les?.k==='open'){const X=BX[les.l.i],r=44+Math.sin(G.rt*5)*4;K.strokeStyle='#ffc93c';K.lineWidth=5;K.beginPath();K.arc(X,-20,r,0,7);K.stroke();poly('#ffc93c',X,-20-r-4,X-12,-20-r-22,X+12,-20-r-22)}
  if(G.pop&&G.pop!=='price'){const X=BX[G.pop.i];K.strokeStyle='#fff';K.lineWidth=3;K.setLineDash([6,5]);K.strokeRect(X-29,-80,58,124);K.setLineDash([])}
  // what the camera can't see: lines above the top of the screen
  K.setTransform(d,0,0,d,0,0);const lk=LK();if(lk.bit&&!calm){K.fillStyle=lk.bit;for(let i=0;i<40;i++){const v=18+i*7%26,Y=(G.rt*v+i*137)%(ch+20)-10,X=(i*89+Math.sin(G.rt*.7+i)*22)%cw,q=1.6+i%3;K.globalAlpha=.55+i%4*.1;K.beginPath();K.ellipse((X+cw)%cw,Y,q*1.3,lk===LOOKS.fall?q*.7:q*1.3,G.rt+i,0,7);K.fill()}K.globalAlpha=1}
  const top=world(0,padT+6)[1];
  for(const l of G.lanes){const n=G.cs.filter(c=>c.key===l.i&&c.st==='in'&&c.fy<top&&(c.mv??c.v)<60).length;if(n){const[sx]=scr(BX[l.i],0);rr(sx-20,padT+8,40,24,12,'#fffaf0ee');txt('↑'+n,sx,padT+20.5,13,'#c42613')}}
  if(G.backlog.length>2){const p=(Math.sin(G.rt*5)+1)/2,s=`${G.backlog.length} cars backed up`;K.font=`800 15px ${FONT}`;const w=K.measureText(s).width+30;rr(cw/2-w/2,padT+40,w,32,16,`rgba(226,61,40,${.85+p*.15})`);txt(s,cw/2,padT+56.5,15,'#fff',800)}}

// ---- the HUD and sheets
let lastMix='',shown=0;const was={},putd=(k,v,f)=>{if(was[k]!==v){was[k]=v;f(v)}};
function hud(){const on=!G.demo&&G.mode!=='over';putd('hud',on,v=>$('hud').classList.toggle('off',!v));putd('clk',on&&G.mode==='play',v=>$('clk').classList.toggle('off',!v));putd('title',!!G.demo,v=>$('title').classList.toggle('off',!v));putd('g',LK().g,v=>{document.body.style.background=v});if(!on)return;
  // the score counts up rather than jumping
  {const d=G.cash-shown;if(d<0||d>3000||calm)shown=G.cash;else if(d>0){shown+=Math.max(.2,d*.16);if(shown>G.cash)shown=G.cash}if(d>=10&&!was.pump){was.pump=1;const e=$('score');e.classList.remove('pump');void e.offsetWidth;e.classList.add('pump')}if(d<1)was.pump=0;putd('score','$'+Math.floor(shown).toLocaleString('en-US'),v=>$('score').textContent=v)}
  putd('day',G.day,v=>$('day').textContent=v);putd('ring',Math.round(clamp(G.clock/DAYLEN,0,1)*200)/2,v=>$('ring').style.strokeDashoffset=100-(100-v));putd('pat',Math.round(G.pat*200)/200,v=>$('pat').style.transform=`scaleX(${v})`);putd('low',G.pat<.3,v=>$('mood').classList.toggle('low',v));
  const h=hour();putd('time',fmt(h),v=>$('time').textContent=v);putd('phase',phase(h),v=>$('phase').textContent=v);putd('worry',G.mode==='play'?Math.round((clamp((G.backlog.length-3)/10,0,.8)+(G.pat<.25?.3:0))*10)/10:0,v=>$('worry').style.opacity=v);
  const m=mixAt(h,G.day),rest=1-m.tr-m.tag,sh=[rest*(1-m.ex),rest*m.ex,m.tag,m.tr].map(v=>Math.round(v*100)).join();if(sh!==lastMix){lastMix=sh;$('mix').querySelectorAll('i').forEach((e,i)=>e.style.width=sh.split(',')[i]+'%')}
  const sp=$('spark'),q=sp.getContext('2d'),W=sp.width,H=sp.height,mx=Math.round((h-6)/14*W);putd('spark',mx,()=>{q.clearRect(0,0,W,H);const yv=hh=>H-4-curve(hh)/1.25*(H-10);q.beginPath();for(let i=0;i<=48;i++)q.lineTo(i/48*W,yv(6+14*i/48));q.lineTo(W,H);q.lineTo(0,H);q.fillStyle='#e23d2830';q.fill();q.beginPath();for(let i=0;i<=48;i++)q.lineTo(i/48*W,yv(6+14*i/48));q.strokeStyle='#e23d28';q.lineWidth=3;q.stroke();q.fillStyle='#2b1631';q.fillRect(mx-2,0,4,H);q.beginPath();q.arc(mx,yv(h),6,0,7);q.fill()});
  const b=G.mode==='play'?G.ban:null;putd('note',b?b.a+b.b:'',()=>{if(b){$('nt').textContent=b.a;$('nb').textContent=b.b}$('note').className=b?'on '+(b.k||''):''});
  putd('row',on&&(G.mode==='play'||G.mode==='paused'),v=>$('row').classList.toggle('off',!v));
  {const L=flowLv(),a=FLOWT[L],b=FLOWT[L+1],p=b?(G.flow-a)/(b-a):1;putd('fx','×'+FLOWM[L],v=>{$('fx').textContent=v;const e=$('flow');e.classList.remove('pump');void e.offsetWidth;e.classList.add('pump')});putd('fb',Math.round(p*40)/40,v=>$('fb').style.transform=`scaleX(${v})`);putd('fhot',L>0,v=>$('flow').classList.toggle('hot',v));putd('flost',G.rt-G.lostT<1.4,v=>$('flow').classList.toggle('lost',v))}
  {const g=G.goal,s=g?'Goal: '+GOALK[g.k].s(g,Math.min(g.n,Math.floor(GOALK[g.k].val()))):'',st=g?g.done?'done':g.miss?'miss':'':'';putd('gt',s,v=>$('gt').textContent=v);putd('gr',g?g.done?'✓ $'+g.r:g.miss?'Missed':'$'+g.r:'',v=>$('gr').textContent=v);putd('gs',st+(g?'':' none'),v=>$('goal').className='pill '+v)}
  putd('price',G.day>=2||G.dev?'$'+G.price:'',v=>{const e=$('price');e.textContent=v;e.hidden=!v;e.className='p'+G.price});
  if(G.pop)placePop()}
const card=$('card'),ov=$('ov');
const I={arcade:'<svg viewBox="0 0 24 24"><path d="M4 9.5h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM7.5 14.5h3M9 13v3M15 13.5v.1M17 15.5v.1M8 9.5 12 5l4 4.5"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M12 3.5v11M8 7.5l4-4 4 4M8.5 10.5H6v10h12v-10h-2.5"/></svg>',dev:'<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/></svg>',
  look:'<svg viewBox="0 0 24 24"><path d="M12 3.5s6.5 6.3 6.5 11a6.5 6.5 0 0 1-13 0c0-4.7 6.5-11 6.5-11z"/></svg>',tick:'<svg viewBox="0 0 18 16" style="width:18px;color:var(--ok);stroke-width:2.8"><path d="m2 8.5 4.5 4.5L16 3"/></svg>',go:'<svg viewBox="0 0 9 16"><path d="M1.5 1.5 7.5 8l-6 6.5"/></svg>',
  time:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',snd:'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5zM17 9a4.5 4.5 0 0 1 0 6"/></svg>',help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.3a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7M12 16.5v.2"/></svg>',
  booth:'<svg viewBox="0 0 24 24"><path d="M5 20V9h6v11M4 9h8M14 14h6"/></svg>',car:'<svg viewBox="0 0 24 24"><path d="M5 16V11l2-5h10l2 5v5zM5 16v2M19 16v2M5 11h14"/></svg>',build:'<svg viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10zM10 20v-6h4v6"/></svg>'};
const ico=(c,k)=>`<span class="ico" style="background:${c};flex:none">${I[k]}</span>`;
function icon(k){const c=document.createElement('canvas');c.width=c.height=132;const old=K;K=c.getContext('2d');K.translate(66,104);K.scale(1.15,1.15);(ART[k]||ICON[k])(G.t);K=old;return c}
const ICON={booth(){rr(-40,-90,80,96,10,ASP);rr(-34,-90,2,96,0,'#fff4dc80');rr(-4,-56,22,74,11,'#fff0cd');rr(-2,-40,18,32,4,'#e8432e');rr(10,-34,4,16,1.5,'#cdeefa');head(6,-24,'#cd9166');K.save();K.translate(16,-6);rr(0,-3,30,6,3,'#fff');for(let i=0;i<3;i++)rr(5+i*9,-3,5,6,0,'#e23d28');K.restore();rr(-30,-84,26,16,5,'#30b158');txt('$',-17,-75.5,12,'#fff')},
  baskets(){rr(-40,-90,80,96,10,ASP);K.fillStyle='#d68a00';K.beginPath();K.moveTo(-24,-52);K.lineTo(24,-52);K.lineTo(12,-14);K.lineTo(-12,-14);K.fill();rr(-26,-56,52,6,3,'#f0a315');for(const[a,b]of[[-8,-66],[6,-74],[16,-62]]){dot(a,b,6,'#ffc93c');dot(a-1.5,b-1.5,2,'#fff3b0')}rr(-14,-84,28,14,5,'#d68a00');txt('¢',0,-76.5,11,'#fff')},
  tags(){rr(-40,-90,80,96,10,ASP);K.save();K.translate(0,-36);K.rotate(Math.PI/2);vehicle0('sedan','#2f62e0','tag');K.restore();K.strokeStyle='#35bcc0';K.lineWidth=3;for(let i=1;i<3;i++){K.beginPath();K.arc(0,-36,10+i*9,-2.4,-.7);K.stroke()}rr(-14,-84,28,14,5,'#00838a');txt('TAG',0,-76.5,8,'#fff')},
  express(){rr(-40,-90,80,96,10,ASP);rr(-34,-90,3,96,0,'#f0c24a');rr(31,-90,3,96,0,'#fff4dcb0');rr(-30,-72,60,22,5,'#0f5e3a');txt('Express',0,-61,11,'#fff');poly('#fff4dc',0,-8,-12,-30,12,-30)},
  gantry(){rr(-40,-90,80,96,10,ASP);rr(-40,-64,80,10,4,'#8f99a6');for(let i=0;i<3;i++){rr(-34+i*24,-74,20,22,4,'#0f5e3a');txt(i===1?'↓':String(3+i),-24+i*24,-62.5,12,i===1?'#ffe27a':'#fff')}},
  meter(){rr(-12,-80,24,58,6,'#24102b');dot(0,-66,7,'#ff5a40');dot(0,-46,7,'#27483d');rr(-2,-22,4,22,1,'#55606b');tree(-30,0,10);tree(30,0,9,'#5e9440')},
  widen(){rr(-44,-90,88,96,10,ASP);for(const X of[-14,14])rr(X-1.2,-86,2.4,88,0,'#fff4dc90');for(const X of[-28,0,28])poly('#fff4dc',X,-20,X-8,-36,X+8,-36)},
  grant(){for(let i=0;i<3;i++){rr(-34+i*4,-40-i*14,64,30,6,'#1f7a46');rr(-30+i*4,-36-i*14,56,22,4,'#30b158');dot(-2+i*4,-25-i*14,8,'#1f7a46');txt('$',-2+i*4,-24.5-i*14,10,'#fff')}},
  raise(){rr(-3,-40,6,40,2,'#55606b');rr(-40,-84,80,46,7,'#0f5e3a');rr(-37,-81,74,40,5,'#14774a');txt('$'+tollOf({type:'cash'}).toFixed(2),-6,-61,15,'#ffe27a');poly('#ffe27a',26,-72,18,-58,34,-58)}};
const NEWS={2:'Cars with toll tags start showing up, and you get to set the toll.',3:'Trucks hit the road. Most of them come midday.',4:'The town opens an on-ramp right after the plaza.',6:'Long weekends bring 20% more traffic.'};
let page=null,armed=0;
const hdr=(h,p)=>`<div class="bar"><button data-a="back" aria-label="Back"><svg viewBox="0 0 9 16"><path d="M7.5 1.5 1.5 8l6 6.5"/></svg></button><h2>${h}</h2></div><p>${p}</p>`;
const ARCADE=null,arcRow=()=>ARCADE?`<div class="list" style="margin-top:14px"><a class="row" href="${ARCADE}?book" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>Arcade stamp book</b>Stamps from every game, together</span><i class="val">${Object.keys(arcJ('arcStamps')).length} of ${Object.keys(ARCST).length}</i>${I.go}</a></div>`:'';
const links=()=>`<div class="list"><button class="row" data-a="stamps">${ico('#c23a8e','star')}<span><b>Stamps</b></span><i class="val">${count()} of ${Object.keys(STAMPS).length}</i>${I.go}</button><button class="row" data-a="look">${ico('#6f55c9','look')}<span><b>Plaza look</b></span><i class="val">${LK().n}</i>${I.go}</button>${devOn||G.dev?`<button class="row" data-a="dev">${ico('#5b5f6b','dev')}<span><b>Developer</b></span>${I.go}</button>`:''}${ARCADE&&G.mode==='title'?`<a class="row" href="${ARCADE}" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>More games</b></span><i class="val">Arcade</i>${I.go}</a>`:''}</div>`;
const dailyRow=()=>{const t=TWISTS[twistOf(today())],d=dly.date===today()?dly.best:0,n=run();return`<div class="list"><button class="row today" data-a="daily"><canvas></canvas><span><b>Today: ${t[0]}</b>${savedDaily()?'Carry on with today’s plaza':d?`Today’s best: $${d.toLocaleString('en-US')}`:t[1]+` ${DAILY} days.`}${n>1?`<em>${n} days in a row</em>`:''}</span>${I.go}</button></div>`};
function fill(sel,ks){card.querySelectorAll(sel).forEach((q,i)=>q.replaceWith(Object.assign(icon(ks[i]),{className:q.className})))}
let dv={day:6,nb:0,b:'auto',tw:'',god:false,teach:false};dv={...dv,...LS('necDev',{})};
const SETOFF={concert:['Big crowd',()=>EVENTS.concert()],pennies:['Pennies',()=>EVENTS.pennies()],tourist:['Lost tourist',()=>EVENTS.tourist()],convoy:['Truck convoy',()=>EVENTS.convoy()],geese:['Geese',()=>EVENTS.geese()],ramp:['Open the on-ramp',()=>{if(!G.ramp)G.build={k:'ramp',t:0}}],low:['Low patience',()=>{G.pat=.2}],end:['End the day',()=>{G.clock=.01}]};
function sheet(h,clear){card.innerHTML=h;ov.className='on'+(clear?' clear':'');card.scrollTop=0;card.style.transform=''}
function show(){const m=G.mode;save();if(m!=='play')closePop();$('title').classList.toggle('off',!G.demo||m!=='title');$('hud').classList.toggle('off',G.demo||m==='over');$('clk').classList.toggle('off',m!=='play');was.hud=was.clk=undefined;
  if(m==='play'&&!page){ov.className='';card.inert=true;return}card.inert=false;const grab='<div class="grab"></div>';
  if(page==='stamps'){sheet(grab+hdr('Stamps','Collect them to unlock new looks for the plaza.')+`<div class="grid">${Object.entries(STAMPS).map(([k,[n,d]])=>`<div class="stamp${stamps[k]?'':' no'}"><canvas></canvas><b>${n}</b>${d}</div>`).join('')}</div>${arcRow()}`,m==='title');fill('.stamp canvas',Object.values(STAMPS).map(q=>q[2]));return}
  if(page==='look'){const n=count();sheet(grab+hdr('Plaza look','Every look plays the same.')+`<div class="list" role="radiogroup">${Object.entries(LOOKS).map(([k,l])=>`<button class="row" role="radio" aria-checked="${LK()===l}" data-l="${k}" ${n<l.need?'disabled':''}><i class="sq" style="background:linear-gradient(135deg,${l.g} 50%,${l.t[0]} 50%)"></i><span><b>${l.n}</b>${n<l.need?`Unlocks at ${l.need} stamps`:''}</span>${LK()===l?I.tick:''}</button>`).join('')}</div>`,m==='title');return}
  if(page==='dev'){const st=(k,n,v,d='')=>`<div class="row"><span><b>${n}</b>${d}</span><button class="stp" data-d="${k}:-1" aria-label="Less">−</button><b class="num">${v}</b><button class="stp" data-d="${k}:1" aria-label="More">+</button></div>`,pk=(k,n,v)=>`<button class="row" data-d="${k}:1"><span><b>${n}</b></span><i class="val">${v}</i>${I.go}</button>`,sw=(k,n)=>`<button class="row" data-d="${k}:1" role="switch" aria-checked="${dv[k]}"><span><b>${n}</b></span><i class="sw"></i></button>`;
    sheet(grab+hdr('Developer','Test runs never touch your saves, bests or stamps.')+`<div class="list dev">${st('day','Day',dv.day)}${st('nb','Booths',dv.nb||'Auto')}${pk('b','Buildings',{auto:'Right for the day',none:'None',all:'All of them'}[dv.b])}${pk('tw','Twist',dv.tw?TWISTS[dv.tw][0]:'None')}</div><div class="list dev">${sw('god','Endless patience')}${sw('teach','Replay the lessons')}</div><button class="go" data-a="launch">Launch</button><button class="sub" data-a="devoff">Hide this menu</button>`,m==='title');return}
  if(page==='how'){sheet(grab+hdr('How to play','')+`<div class="list">${[['booth','#30b158','Tap a booth to open, close or train it','Open more before rush hour and close them when it\'s quiet, because every staffed booth pays a wage. Training a collector costs cash, and a faster collector earns a bit more.'],['build','#d68a00','Spend your cash','Tap the dashed spot beside the plaza to build another booth. Each one costs more than the last.'],['star','#c97a00','Keep the flow going','Every car that gets through without a long wait adds to your flow, and flow multiplies every toll, up to ×4. One long wait or a backup onto the highway resets it.'],['time','#2b1631','Set the toll','From day 2, tap the price on the clock. $1 brings more drivers and calmer tempers. $3 sends some to the free road and makes the rest grumpy.'],['car','#d68a00','Set booths up for who is coming','<span class="key" style="background:#00a3ab"></span>tag cars and <span class="key" style="background:#f0a315"></span>exact change cars can use booths nobody has to work. The bar at the bottom shows who is driving in now.'],['time','#e23d28','Keep the line off the highway','Long waits, and lines that back up onto the highway, wear out patience. When it runs out, it\'s gridlock.'],['help','#c23a8e','Nobody has exact change','Tap the coin bubble over a booth to help count it out.'],['build','#2f62e0','Build one thing each night','Tag readers, coin baskets, an express lane and more. Each day also has a goal that pays cash.']].map(([i,c,a,b])=>`<div class="row" style="--in:59px">${ico(c,i)}<span><b>${a}</b>${b}</span></div>`).join('')}</div><p class="foot kb">Keyboard: 1 to 9 changes a booth, P pauses, + and − zoom, 0 zooms back out.</p><button class="go" data-a="back">Got it</button>`,m==='title');return}
  if(m==='title'){const g=savedRun(),first=!best&&!g&&!count();sheet((first?`<div class="list" style="margin-top:6px"><div class="row">${ico('#30b158','booth')}<span><b>Keep the cars flowing</b>Short waits build a streak that multiplies every toll.</span></div><div class="row">${ico('#d68a00','build')}<span><b>Spend what you earn</b>New booths, faster collectors, and the toll price are yours to set.</span></div><div class="row">${ico('#2f62e0','car')}<span><b>Grow the plaza</b>Tags, exact change, trucks: build something new every night.</span></div></div>`:'<div style="height:6px"></div>')+
      `${g?`<button class="go" data-a="resume">Continue day ${g.day}</button><button class="sub" data-a="new">New plaza</button>`:'<button class="go" data-a="new">Play</button>'}<div style="height:14px"></div>${best||count()?dailyRow():''}${links()}<div class="list"><button class="row" data-a="how">${ico('#2f62e0','help')}<span><b>How to play</b></span>${I.go}</button></div>${best?`<p class="foot" style="text-align:center">Best: <b>$${best.toLocaleString('en-US')}</b></p>`:''}`,1);if(best||count())fill('.today canvas',[TWISTS[twistOf(today())][2]]);return}
  if(m==='paused'){sheet(`${grab}<h2>Paused</h2><p>${G.daily?`${TWISTS[G.tw][0]}, day ${G.day} of ${DAILY}. ${TWISTS[G.tw][1]}`:`Day ${G.day}, ${fmt(hour())}. The cars have agreed to wait.`}</p><div class="list"><button class="row" data-a="sound" role="switch" aria-checked="${!muted}">${ico('#e23d28','snd')}<span><b>Sound</b></span><i class="sw"></i></button><button class="row" data-a="fast" role="switch" aria-checked="${fast}">${ico('#e08a00','time')}<span><b>Double speed</b></span><i class="sw"></i></button><button class="row" data-a="how">${ico('#2f62e0','help')}<span><b>How to play</b></span>${I.go}</button></div>${links()}${G.dev?`<div class="chips">${Object.entries(SETOFF).map(([k,[n]])=>`<button data-e="${k}">${n}</button>`).join('')}</div>`:''}<button class="go" data-a="play">Resume</button><button class="sub" data-a="home">${G.dev?'End test run':'Save and go to title'}</button>`);return}
  if(m==='pick'){const L=G.led,n=G.day+1,r=G.offer.map(k=>`<button class="row" data-k="${k}"><canvas></canvas><span><b>${UPS[k][0]}</b>${k==='grant'?`The state sends $${grantAmt()} for booths and training.`:UPS[k][1]}</span>${I.go}</button>`).join(''),g=G.goal,fr=Math.round(L.free),extra=[g?`${g.done?'✓':'✕'} ${GOALK[g.k].txt(g)}${g.done?` (+$${g.r})`:''}`:'',`Best flow ×${FLOWM[L.fl]}`,fr>0?`${fr} ${fr>1?'drivers':'driver'} took the free road`:''].filter(Boolean).join(' · ');
    sheet(`<h2 style="margin-top:12px">Day ${G.day}${G.daily?` of ${DAILY}`:''} done</h2><div class="list three"><div><b>$${Math.floor(L.toll).toLocaleString('en-US')}</b><span>tolls</span></div><div><b>−$${Math.ceil(L.wage)}</b><span>wages</span></div><div><b>${L.cars}</b><span>cars</span></div></div><p class="foot" style="text-align:center;margin-top:-4px">${extra}</p><p>Pick one thing to build for tomorrow. You have <b>$${Math.floor(G.cash).toLocaleString('en-US')}</b> to spend.</p><div class="list pick">${r}</div>${NEWS[n]&&!G.daily?`<p class="foot"><b>Tomorrow:</b> ${NEWS[n]}</p>`:''}`);fill('.pick canvas',G.offer);return}
  if(m==='over'){const W=[['Long waits at the booths',G.why.wait],['Backups onto the highway',G.why.back],['Waiting to merge',G.why.merge]],T=W.reduce((a,b)=>a+b[1],0)||1,big=Math.max(...[Math.floor(G.score).toLocaleString('en-US'),G.cars.toLocaleString('en-US'),G.day].map(v=>String(v).length));
    const shelf=[...Array(Math.max(0,G.nb-2)).fill('booth'),...Object.keys(G.built).filter(k=>UPS[k]),...(G.raise?['raise']:[])].slice(0,14);
    sheet(`<h2 style="margin-top:12px">${G.won?'You made it!':G.rec&&!G.daily?'New best!':'Gridlock'}</h2><p>${G.won?`${TWISTS[G.tw][0]} is done.`:'The line reached the next town. Nobody crashed. Everyone is just very, very late.'}${G.daily?G.rec?' That is today’s best.':` Today’s best is $${(dly.best||0).toLocaleString('en-US')}.`:G.rec||!best?'':` Your best is $${best.toLocaleString('en-US')}.`}${G.daily&&run()>1?` ${run()} days in a row.`:''}${G.got.length?` New stamps: ${G.got.map(k=>STAMPS[k][0]).join(', ')}.`:''}${G.arcGot?.length?` Arcade stamps: ${G.arcGot.join(', ')}.`:''}</p>
      <div class="list three"${big>8?' style="--n:18px"':big>6?' style="--n:22px"':''}><div><b>$${Math.floor(G.score).toLocaleString('en-US')}</b><span>earned</span></div><div><b>${G.cars.toLocaleString('en-US')}</b><span>cars</span></div><div><b>${G.day}</b><span>${G.day>1?'days':'day'}</span></div></div>
      ${G.won?'':`<div class="list why"><b>What wore drivers out</b>${W.sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div><span>${n}</span><i><u style="width:${Math.round(v/T*100)}%"></u></i></div>`).join('')}</div>`}${shelf.length?`<div class="list shelf">${shelf.map(k=>`<canvas role="img" aria-label="${UPS[k][0]}"></canvas>`).join('')}</div>`:''}
      ${G.daily?`<button class="go shr" data-a="share">${I.share}<span>Share result</span></button><button class="sub" data-a="again">Try again</button>`:`<button class="go" data-a="new">Play again</button><button class="sub shr" data-a="share">${I.share}<span>Share score</span></button>`}<button class="sub" data-a="home">Title screen</button>`);fill('.shelf canvas',shelf);scorecard(shelf)}}
// ---- sharing a finished run: a short brag, plus a picture of the score card where the phone can take one
const SITE='https://ofcourse.horse/?game=nobody-has-exact-change',money=n=>'$'+Math.floor(n).toLocaleString('en-US');let shot=null;
function brag(){const d=G.day,days=`${d} ${d>1?'days':'day'}`,when=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}),tw=G.daily&&TWISTS[G.tw][0],pr=`${money(G.score)} from ${G.cars.toLocaleString('en-US')} ${G.cars===1?'car':'cars'}`,got=G.got.map(k=>STAMPS[k][0]),st=got.length?` New stamps: ${got.slice(0,3).join(', ')}${got.length>3?` and ${got.length-3} more`:''}.`:'';
  let t=G.daily?G.won?`I made it through today’s Nobody has exact change (${tw}, ${when}) and earned ${pr}.`:`I kept today’s toll plaza (${tw}, ${when}) moving for ${days} in Nobody has exact change and earned ${pr}.`:`I kept the toll plaza moving for ${days} in Nobody has exact change and earned ${pr}.${G.rec?' A new best!':''}`;
  if(G.daily&&run()>1)t+=` That’s ${run()} days in a row.`;return t+st+' Can you beat it?'}
function scorecard(shelf){shot=null;const g=G,go=()=>{if(G!==g||G.mode!=='over')return;try{const W=1080,H=1350,q=document.createElement('canvas');q.width=W;q.height=H;const c=q.getContext('2d'),F=(w,z)=>`${w} ${z}px ${FONT}`,mid=(t,y,f,col)=>{c.font=f;c.fillStyle=col;c.fillText(t,W/2,y)};
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#6b3d68');bg.addColorStop(1,'#2b1433');c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='alphabetic';
  // a row of booths along the top
  for(let i=0;i<9;i++){const X=60+i*112;c.fillStyle='#fff0cd';c.beginPath();c.roundRect(X,60,30,80,14);c.fill();c.fillStyle=COL[i];c.beginPath();c.roundRect(X+4,80,22,40,6);c.fill();c.fillStyle='#ffffff30';c.fillRect(X+40,98,56,6)}
  {let z=88;c.font=F(900,z);while(z>56&&c.measureText('Nobody has exact change').width>W-90)c.font=F(900,z-=4);mid('Nobody has exact change',250,F(900,z),'#fff4dc')}
  mid(G.daily?`${TWISTS[G.tw][0]} · ${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric'})}`:'Rush hour at the toll plaza',318,F(500,42),'#d9c6dc');
  mid(G.won?'You made it!':G.rec&&!G.daily?'New best!':'Gridlock',432,F(800,64),'#ffc93c');
  c.fillStyle='#ffffff14';c.beginPath();c.roundRect(70,490,W-140,250,48);c.fill();
  {const T=[[money(G.score),'earned'],[G.cars.toLocaleString('en-US'),'cars'],[String(G.day),G.day>1?'days':'day']];let z=96;const P=W-200,ws=z=>{c.font=F(800,z);return T.map(([t])=>c.measureText(t).width)},sum=a=>a.reduce((p,q)=>p+q,0);while(z>34&&sum(ws(z))+120>P)z-=2;const w=ws(z),gap=(P-sum(w))/2;let X=100;
    T.forEach(([t,l],i)=>{const cx=X+w[i]/2;X+=w[i]+gap;c.font=F(800,z);c.fillStyle='#fff4dc';c.fillText(t,cx,630);c.font=F(500,38);c.fillStyle='#c4b3c9';c.fillText(l,cx,690)})}
  let y=800;const pics=[...card.querySelectorAll('.shelf canvas')].slice(0,14);if(pics.length){const s=104,gp=16,rows=Math.ceil(pics.length/7);pics.forEach((p,i)=>{const r=Math.floor(i/7),k=r<rows-1?7:pics.length-r*7,x0=(W-(k*s+(k-1)*gp))/2,X=x0+(i%7)*(s+gp),Y=y+r*(s+gp);c.fillStyle='#4a3550';c.beginPath();c.roundRect(X,Y,s,s,26);c.fill();c.save();c.beginPath();c.roundRect(X,Y,s,s,26);c.clip();c.drawImage(p,X,Y,s,s);c.restore()});y+=rows*(s+gp)+30}
  if(G.got.length){mid(`★ ${G.got.length} new ${G.got.length>1?'stamps':'stamp'}`,y+40,F(700,44),'#ff8fa8');y+=80}
  mid('Can you beat it?',Math.min(y+70,1220),F(700,50),'#fff4dc');mid(SITE.replace('https://','').replace(/\/$/,''),1292,F(500,34),'#c4b3c9');
  q.toBlob(b=>{if(G===g&&b)shot=new File([b],'nobody-has-exact-change.png',{type:'image/png'})},'image/png')}catch{}};try{document.fonts.load(`900 88px ${FONT}`).then(go,go)}catch{go()}}
function share(){horse.share(brag())}
// ---- developer runs: start on any day, with any buildings, and set things off from the pause menu
function launch(){put('necDev',dv);newRun(false,{dev:1,tw:dv.tw||null});G.god=dv.god;const d=dv.day,nb=dv.nb||clamp(2+Math.floor((d-1)*.75),2,NB);while(G.nb<nb)applyBuild('booth',1);for(const l of G.lanes)l.mode='open';G.cash=40*d;
  const all=['baskets','tags','coffee','changer','gantry','express','widen','meter','scale','radio','manager','snacks'],n=dv.b==='all'?all.length:dv.b==='none'?0:clamp(Math.floor((d-1)/2),0,all.length);if(d>=4||n>7)G.ramp=true;for(const k of all.slice(0,n))give(k);
  G.day=d;G.clock=DAYLEN;dayPlan();G.nq=[];page=null;U.z=1;U.x=U.y=0;[view.a,view.b]=bounds();G.mode='play';show()}
function act(a){wake();if(a==='back'){page=null;return show()}if(a==='stamps'||a==='look'||a==='dev'||a==='how'){page=a;return show()}
  if(a==='sound'){muted=!muted;put('necMute',muted?1:0);wake();snd('ui');card.querySelector('[data-a=sound]')?.setAttribute('aria-checked',!muted);return}
  if(a==='fast'){fast=!fast;put('necFast',fast?1:0);snd('sw');card.querySelector('[data-a=fast]')?.setAttribute('aria-checked',fast);return}
  if(a==='share')return share();if(a==='launch')return launch();if(a==='devoff'){devOn=false;put('necDevOn',0);page=null;return show()}
  if(a==='home'){save();toTitle();return}
  if(a==='new'){if(G.dev)return launch();try{horse.storage.removeItem('necRun3')}catch{}newRun(false);return go()}
  if(a==='resume'){const g=savedRun();if(!g)return show();enter(g);resumeAt();return}
  if(a==='daily'){const g=savedDaily();if(g){enter(g);resumeAt();return}a='again'}
  if(a==='again'){const t=today(),tw=twistOf(t);try{horse.storage.removeItem('necDay1')}catch{}newRun(false,{daily:t,tw});go();ban(TWISTS[tw][0],TWISTS[tw][1],'tip');return}
  if(a==='play')return resume()}
function resumeAt(){page=null;U.z=1;U.x=U.y=0;leave();if(G.mode==='paused'){G.mode='play';last=performance.now()}show()}
card.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||performance.now()<armed)return;wake();
  if(b.dataset.e){page=null;G.mode='play';show();SETOFF[b.dataset.e][1]();return}
  if(b.dataset.d){const[k,n]=b.dataset.d.split(':'),d=+n,cyc=(l,v)=>l[(l.indexOf(v)+1)%l.length],y=card.scrollTop;if(k==='b')dv.b=cyc(['auto','none','all'],dv.b);else if(k==='tw')dv.tw=cyc(['',...Object.keys(TWISTS)],dv.tw);else if(k==='day')dv.day=clamp(dv.day+d,1,40);else if(k==='nb')dv.nb=clamp(dv.nb+d,0,NB);else dv[k]=!dv[k];show();card.scrollTop=y;return}
  if(b.dataset.l){look=b.dataset.l;put('necLook',look);for(const k in LAY)LAY[k].key=LAY[k].last=null;snd('sw');return show()}
  if(b.dataset.k){snd('ui');nextDay(b.dataset.k);return show()}
  act(b.dataset.a)});
// tap the empty space five times on the title screen to show the developer menu
let knocks=[];ov.addEventListener('click',e=>{if(e.target!==ov)return;if(G.mode==='title'&&!page){const n=performance.now();knocks=[...knocks.filter(t=>n-t<2500),n];if(knocks.length>=5){knocks=[];devOn=true;put('necDevOn',1);snd('win');page='dev';show()}return}if(G.mode==='paused'&&!page)resume()});
// drag the pause sheet down to carry on
{let y0=null,dy=0;card.addEventListener('pointerdown',e=>{if(G.mode==='paused'&&!page){y0=e.clientY;dy=0}});addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);if(dy>6){card.style.transition='none';card.style.transform=`translateY(${dy}px)`}});
  const end=()=>{if(y0===null)return;y0=null;card.style.transition='';card.style.transform='';if(dy>6)armed=performance.now()+80;if(dy>90)resume()};addEventListener('pointerup',end);addEventListener('pointercancel',end)}
function pause(){if(G.mode!=='play'||G.demo)return;G.mode='paused';page=null;show()}
function resume(){if(G.mode!=='paused')return;G.mode='play';page=null;last=performance.now();show()}
function go(){page=null;G.mode='play';view.a=-150;view.b=150;U.z=1;U.x=U.y=0;U.home=false;leave();shown=0;show();if(!learned.first&&!G.dev){know('first');G.nq.push({a:'The plaza opens at 6 AM',b:'Cars pick a booth, pay and go. Keep the lines short',k:'tip'})}}
function toTitle(){newRun(true);G.mode='title';page=null;U.z=1;U.x=U.y=0;U.home=false;leave();show()}
$('pause').onclick=pause;$('price').onclick=e=>{e.stopPropagation();if(G.mode==='play'&&!G.demo)pricePop();e.currentTarget.blur()};$('zi').onclick=e=>{zoom(1.4);e.currentTarget.blur()};$('zo').onclick=e=>{zoom(1/1.4);e.currentTarget.blur()};$('zf').onclick=e=>{leave();U.home=true;e.currentTarget.blur()};
horse.on('pause',()=>{pause();save()});horse.on('close',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}});addEventListener('pagehide',save);

// ---- the frame loop. On a slow phone it draws at a lower resolution rather than stutter.
let Q=2.5,slow=16,sinceQ=0;
function pace(ms){if(ms>200||document.hidden)return;slow=slow*.97+ms*.03;if(++sinceQ>150&&slow>27&&Q>1.25){Q=Q>2?2:Q>1.5?1.5:1.25;sinceQ=0;slow=16;size()}}
function size(){const r=cv.getBoundingClientRect(),d=Math.min(Q,devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);const h=$('hud'),rw=$('row'),hb=(h.offsetTop||12)+(h.offsetHeight||58);rw.style.top=(hb+6)+'px';padT=hb+6+(rw.offsetHeight||30)+8;padB=Math.max(58,ch*.06);for(const k in LAY)LAY[k].key=LAY[k].last=null}
addEventListener('resize',size);
let last=performance.now();
function frame(now){pace(now-last);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(G.mode==='play'){step(dt);if(fast&&G.mode==='play'&&!lesson())step(dt)}else if(G.demo)step(dt);
  for(const b of G.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.94;b.vy*=.94;b.t-=dt*1.1}G.bits=G.bits.filter(b=>b.t>0);
  camera(G.mode==='play'||G.mode==='title'?dt:G.mode==='paused'?dt:0);if(!window.__skipR)render();hud();requestAnimationFrame(frame)}
function boot(d){const g=d?.g?unpack(d.g):null;if(g&&!g.demo&&g.mode!=='over'){enter(g)}else toTitle();size();if(/^#dev/.test(location.hash)){devOn=true;put('necDevOn',1);page='dev'}show();requestAnimationFrame(frame)}
// a new version reloads the page; the run carries on where it was
const hot=null;G=fresh(true);G.lanes=[];
if(hot?.ready)hot.ready(boot);else boot(hot?.data);

}

