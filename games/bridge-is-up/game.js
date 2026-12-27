
{
const $=i=>document.getElementById(i),cv=$('c');let K=cv.getContext('2d');
const FONT='ui-rounded,"SF Pro Rounded",Rubik,system-ui,sans-serif',INK='#12303a';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
const mixMemo={};function mix(c,k){const id=c+k;if(mixMemo[id])return mixMemo[id];const n=parseInt(c.slice(1,7),16),t=k<0?0:255,a=Math.abs(k),f=v=>Math.round(v+(t-v)*a);return mixMemo[id]='#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
const wsum=a=>{const t=a.reduce((s,q)=>s+q[1],0);let r=Math.random()*t;for(const[k,w]of a)if((r-=w)<=0)return k;return a[0][0]};

// ---- the town. The canal runs top to bottom, and each road crosses it on a drawbridge.
// Boats coming in from the sea sail up the right side; boats heading out sail down the left.
// Cars drive on the right: eastbound on the lower lane of a road, westbound on the upper lane.
const BY=[0,-330,330,-660,660],OPEN=[1,2,4,6,9],NBR=5,BCOL=['#e8572e','#00838a','#2f62e0','#d68a00','#8a4fd3'],BN=['red','teal','blue','yellow','purple'],bname=b=>`The ${BN[b.i]} bridge`;
const CNW=64,LB=30,RW=26,LEAF=64,STOP=-98,DECK=76,ZONE=34,XR=820,GAP=10,BGAP=18,laneX=d=>d<0?LB:-LB,laneY=(b,e)=>b.y+(e>0?13:-13);
const LOCKY=1010,LK0=LOCKY-130,LK1=LOCKY+130,FY=-165,FX=96;
const DAYLEN=72,BUILDT=2.6,GATET=.45;
const hour=()=>6+14*(1-clamp(G.clock/DAYLEN,0,1));
const fmt=h=>{const m=Math.floor(h*60)%(24*60),H=Math.floor(m/60),M=m%60;return`${H%12||12}:${String(Math.floor(M/5)*5).padStart(2,'0')} ${H<12?'AM':'PM'}`};
const phase=h=>h<7?'Early':h<9.6?'Morning rush':h<11?'Morning':h<15.5?'Boating hours':h<19?'Evening rush':'Late';
const gauss=(h,m,s)=>{const q=(h-m)/s;return Math.exp(-.5*q*q)};
const carCurve=h=>.16+.95*gauss(h,8.1,1.05)+1.05*gauss(h,17.4,1.15),boatCurve=h=>.22+.95*gauss(h,12.8,2.2)+.35*gauss(h,18.4,.8);
const carPeak=(d,r)=>(.4+.065*(d-1))*(r===0?1:.78)*(G.wk?1.15:1),boatPeak=d=>(.2+.03*(d-1))*(G.wk?1.25:1)*(G.tw==='boats'?1.5:1);

// ---- boats: small ones fit under a closed bridge, anything with a mast needs it up
const BT={kayak:{n:'Kayak',len:20,v:44,need:0,fee:1,w:9},row:{n:'Rowboat',len:26,v:48,need:0,fee:1,w:13},motor:{n:'Motorboat',len:36,v:96,need:1,fee:2,w:15},sail:{n:'Sailboat',len:44,v:62,need:2,fee:4,w:15},
  yacht:{n:'Yacht',len:60,v:74,need:2,fee:6,w:20},barge:{n:'Barge',len:100,v:34,need:2,fee:10,w:25},tall:{n:'Tall ship',len:132,v:40,need:2,fee:30,w:30}};
const HULL=['#fffaf0','#e8572e','#2f62e0','#f0a315','#12303a','#3a9d5d','#c23a8e','#efe6d6'];
function boatMix(d){return[['kayak',d<3?.2:.13],['row',.15],['motor',.22],['sail',.27],['yacht',d>=2?.1+.012*d:0],['barge',d>=3?.05+.012*Math.min(6,d-3):0]]}
const clr=()=>G.built.taller?1:0,needs=s=>BT[s.type].need>clr();
// ---- cars
const MODELS=[['sedan',40],['sedan',40],['hatch',34],['suv',43],['van',46]],CARC=['#e8432e','#2f62e0','#f0a315','#efe6d6','#3a9d5d','#c23a8e','#5a9bd4','#8a4fd3','#d96c00','#2a5560','#f4f1ec','#3b3446','#9a2f3a','#6fae7a'];

// ---- things to build after each day
const UPS={
  lights:['Countdown lights','Drivers see how long the bridge will be up. They keep their cool 40% longer.'],
  radio:['Harbor radio','Skippers hear when the next bridge goes up. They keep their cool 40% longer.'],
  motors:['Bigger motors','Every bridge goes up and down 25% faster.'],
  taller:['Taller bridges','Motorboats fit under every bridge now. Only masts need it up.'],
  keeper:['Bridge keeper','Hire someone to run one bridge by themselves. Tap a bridge house to choose which.'],
  ferry:['Car ferry','Carries cars across between the red and teal bridges when the road is shut. Boats give way to it.'],
  lock:['Sea lock','Boats coming in from the sea gather in the lock and go up together. They wait calmly, and each pays $2.'],
  fees:['Harbor fees','Every boat pays 50% more.'],
  toll:['Bridge toll','Every car pays twice. Nobody is happy about it.'],
  tunnel:['Road tunnel','Cars drive under the canal at the red bridge, and it stays up for boats for good.'],
  grant:['Canal grant','The town sends money for the bridges.']};
const grantAmt=()=>30+15*G.day;
const can=k=>{const d=G.day,b=G.built;if(k==='grant')return true;if(k==='keeper')return d>=2&&G.keep<G.br.length;if(b[k])return false;
  return{lights:true,radio:true,motors:true,taller:d>=2,ferry:d>=3,lock:d>=4,fees:d>=3,toll:d>=3,tunnel:d>=7}[k]};

let G,best=0,far=0,ac,out,muted=false,learned={},fast=false,devOn=false,look='summer',dly={},stamps={};
const LS=(k,d)=>{try{const v=horse.storage[k];return v===undefined?d:JSON.parse(v)}catch{return d}},put=(k,v)=>{try{horse.storage[k]=JSON.stringify(v)}catch{}};
best=LS('biuBest',0);muted=LS('biuMute',0)===1;learned=LS('biuLearned',{});fast=LS('biuFast',0)===1;devOn=LS('biuDevOn',0)===1;far=LS('biuFar',0);look=LS('biuLook','summer');dly=LS('biuDaily',{});stamps=LS('biuStamps',{});
// ---- stamps are kept between runs
const STAMPS={day5:['Regular','Reach day 5','keeper'],day10:['Old salt','Reach day 10','radio'],day15:['Canal legend','Reach day 15','lock'],cars100:['Busy road','Get 100 cars across in one day','toll'],boats30:['Busy water','Get 30 boats through in one day','fees'],
  tall:['Tall order','See a tall ship through','tall'],convoy:['Convoy','Get 5 boats under one raise','taller'],five:['Bridge town','Open all five bridges','bridge'],keeper:['Day off','Hire a bridge keeper','keeper'],pro:['Full power','Upgrade a bridge motor all the way','motors'],
  ducks:['Make way','Shoo the ducks along','duck'],rich:['Jackpot','Earn $1,000 in one run','grant'],goals:['Go-getter','Finish 5 daily goals in one run','lights'],calm:['Smooth sailing','No driver waits long all day, from day 3','radio'],
  ferry:['All aboard','Build the car ferry','ferry'],tunnel:['Underground','Build the road tunnel','tunnel'],daily:['Commuter','Finish a daily canal','toll'],daily3:['Season pass','Play the daily 3 days in a row','lights'],all:['Complete set','Build everything there is','bridge']};
const count=()=>Object.keys(STAMPS).filter(k=>stamps[k]).length;
function award(k){if(!G||G.demo||G.dev||stamps[k])return;stamps[k]=1;horse.unlock(k);(G.got??=[]).push(k);put('biuStamps',stamps);G.nq.push({a:'New stamp: '+STAMPS[k][0],b:STAMPS[k][1],k:'st'});arcHere()}
function buildStamp(k){if(k==='bridge'&&G.br.length>=5)award('five');if(k==='keeper')award('keeper');if(k==='ferry')award('ferry');if(k==='tunnel')award('tunnel');if(Object.keys(UPS).every(u=>u==='grant'||u==='keeper'||G.built[u])&&G.br.length>=5)award('all')}
// ---- arcade-wide stamps: one save shared by every game on the site (arcStamps, arcPlay)
const ARCST={tour:['Day tripper','Finish a day in all three games'],same:['Rush hour','Finish a day in all three games on the same day'],each:['Collector','Earn a stamp in every game'],d5:['Seasoned','Reach day 5 in all three games'],d10:['Nothing runs on time','Reach day 10 in all three games'],s25:['Stamp album','Collect 25 stamps across the arcade'],s50:['Philatelist','Collect 50 stamps across the arcade']};
const arcJ=k=>{try{return JSON.parse(horse.storage[k]||'{}')||{}}catch{return{}}};
function arcDay(g,d,tell){if(!ARCADE)return[];const P=arcJ('arcPlay'),A=arcJ('arcStamps'),t=new Date().toLocaleDateString('en-CA'),put=(k,v)=>{try{horse.storage[k]=JSON.stringify(v)}catch{}};
  if(d){const q=P[g]||{};q.d=Math.max(q.d||0,d);q.on=t;P[g]=q;put('arcPlay',P)}
  const G3=['train','toll','bridge'],st={train:arcJ('eidStamps'),toll:arcJ('necStamps'),bridge:arcJ('biuStamps')},n=o=>Object.values(o).filter(Boolean).length,
    hint={train:{day10:10,day20:20},toll:{day5:5,day10:10,day15:15},bridge:{day5:5,day10:10,day15:15}},
    far={bridge:(()=>{try{return+horse.storage.biuFar||0}catch{return 0}})()},
    day=k=>Math.max(P[k]?.d||0,far[k]||0,...Object.entries(hint[k]).map(([s,v])=>st[k][s]?v:0)),all=f=>G3.every(f),
    ok={tour:()=>all(k=>day(k)>=2),same:()=>all(k=>P[k]?.on===t),each:()=>all(k=>n(st[k])>0),d5:()=>all(k=>day(k)>=5),d10:()=>all(k=>day(k)>=10),s25:()=>G3.reduce((a,k)=>a+n(st[k]),0)+n(A)>=25,s50:()=>G3.reduce((a,k)=>a+n(st[k]),0)+n(A)>=50},got=[];
  for(const k in ARCST)if(!A[k]&&ok[k]()){A[k]=t;got.push(k)}
  if(got.length){put('arcStamps',A);if(tell)for(const k of got)tell(...ARCST[k])}return got}
const arcTell=(a,b)=>{(G.arcGot??=[]).push(a);G.nq.push({a:'Arcade stamp: '+a,b,k:'st'})},arcHere=d=>!G||G.demo||G.dev?[]:arcDay('bridge',d,arcTell);
// ---- town looks, unlocked by how far you've got
const LOOKS={summer:{n:'Summer',need:0,g:'#79ab5b',p:'#86b866',t:['#4d8033','#5e9440','#3f6f2c'],w:['#2f86a1','#3e9ab4','#4aa6bf'],bg:'#2a5f6e'},
  autumn:{n:'Autumn',need:4,g:'#a39b55',p:'#b0a862',t:['#d9822b','#c25a26','#e8b23c'],w:['#2c7890','#3a8aa2','#4798ae'],bit:'#e08a2c',bg:'#5e5530'},
  snow:{n:'Snow day',need:7,g:'#e3eaf2',p:'#f2f6fa',t:['#5f8a6e','#7aa08a','#4f7a60'],w:['#2c6f8c','#3a84a0','#4c94ad'],bit:'#ffffff',bg:'#7d93ad'},
  night:{n:'Midnight',need:10,g:'#2b4a3c',p:'#335745',t:['#2f5a4a','#3a6b58','#264c3e'],w:['#163f56','#1d4f69','#245c78'],lit:1,bg:'#14283a'}};
const LK=()=>LOOKS[look]&&far>=LOOKS[look].need?LOOKS[look]:LOOKS.summer,reach=d=>{if(G.demo||G.dev||d<=far)return;const was=far;far=d;put('biuFar',far);const l=Object.values(LOOKS).find(l=>l.need>was&&l.need<=far);if(l)G.nq.push({a:'New look unlocked',b:l.n+'. Find it in the pause menu',k:'good'})};
// ---- a daily canal: the same twist for everyone on the same date, eight days long
const TWISTS={regatta:['Regatta week','A regatta every day, and sailboats everywhere.','fees'],rush:['Game night','A big crowd of cars after every game.','toll'],tall:['Tall ship festival','Tall ships all day long, and they pay $30 each.','tall'],
  ducks:['Duck season','The ducks keep coming back.','duck'],grand:['Grand opening','Three bridges from the first morning.','bridge'],boats:['Boat show','Half again as many boats, and the sea lock is already built.','lock']};
const DAILY=8,pad2=n=>String(n).padStart(2,'0'),today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const twistOf=t=>{const[y,m,d]=t.split('-').map(Number);return Object.keys(TWISTS)[Math.floor(Date.UTC(y,m-1,d)/864e5)%6]};
const run=()=>dly.last===today()||dly.last===today(-1)?dly.run||0:0;
function closeDaily(){const t=today();if(G.daily!==t)return;if(dly.date!==t){dly.date=t;dly.best=0}G.rec=G.score>dly.best;dly.best=Math.max(dly.best,Math.floor(G.score));if(dly.last!==t){dly.run=dly.last===today(-1)?(dly.run||0)+1:1;dly.last=t}award('daily');if(dly.run>=3)award('daily3');put('biuDaily',dly)}
const know=k=>{if(G.demo||G.dev&&!dv.teach)return;learned[k]=1;put('biuLearned',learned)};
function fresh(demo){return{demo,mode:'play',day:1,clock:DAYLEN,t:0,rt:0,score:0,cash:0,road:1,water:1,br:[],cars:[],boats:[],blog:{},bq:[],built:{},keep:0,fl:[],bits:[],ban:null,nq:[],ev:[],build:null,
  led:{in:0,pw:0,cars:0,boats:0,raises:0,cv:0,maxw:0},id:1,acc:{},bacc:{'-1':0,'1':0},bwait:{'-1':0,'1':0},rush:0,sh:0,regatta:0,rd:-1,rg:0,ducks:null,why:{road:0,water:0},offer:null,goal:null,goals:0,lastIn:0,
  lock:null,ferry:null,honk:0,horn:0,crossed:0,lost:null,wk:0,raises:0}}
function addBridge(i,raised){const b={i,y:BY[i],a:raised?1:0,g:raised?1:0,want:'down',lv:1,auto:0,o:G.demo||G.dev?9:0,pass:0,tun:0,since:0,cv:0};G.br[i]=b;return b}
function newRun(demo,o={}){G=fresh(demo);G.dev=o.dev||0;G.daily=o.daily||null;G.tw=o.tw||null;addBridge(0);if(G.tw==='grand'){applyBuild('bridge',1);applyBuild('bridge',1)}if(G.tw==='boats')applyBuild('lock',1);
  if(demo){addBridge(1);G.br[0].auto=G.br[1].auto=1;G.day=3;G.built={taller:1}}
  dayPlan()}
// ---- the run is kept on this device, so leaving the app doesn't lose it
const RUNK=()=>G.daily?'biuDay1':'biuRun1';
function freeze(){return JSON.stringify(G,(k,v)=>k==='pop'?undefined:v)}
function unpack(t){try{const g=JSON.parse(t);if(!g||g.v!==1||!Array.isArray(g.br))return null;return g}catch{return null}}
function enter(g){G=g;G.pop=null;if(G.mode==='play')G.mode='paused';[view.a,view.b]=bounds()}
function save(){if(!G||G.demo||G.dev)return;try{if(G.mode==='over'){horse.storage.removeItem(RUNK());return}G.v=1;horse.storage[RUNK()]=freeze()}catch{}}
const savedRun=()=>{try{return unpack(horse.storage.biuRun1)}catch{return null}},savedDaily=()=>{let g=null;try{g=unpack(horse.storage.biuDay1)}catch{}return g?.daily===today()?g:null};

// ---- the day's events
const EVENTS={
  tall(){const d=Math.random()<.5?-1:1;G.bq2=(G.bq2||[]);spawnBoat(d,'tall',true);ban('A tall ship is coming','It needs every bridge up for a long time, and pays $30')},
  amb(){const b=pick(G.br.filter(b=>b.o>=1&&!b.tun));if(!b)return;const e=Math.random()<.5?1:-1;queueCar(b.i,e,'amb');ban('Ambulance on the way',`Keep ${bname(b).replace('The','the')} down for it`)},
  regatta(){G.regatta=6;G.rd=Math.random()<.5?-1:1;ban('Regatta!','Six sailboats, one right after another')},
  rush(){G.rush=16;ban('The game just let out','A wave of cars is heading for the bridges')},
  ducks(){const ys=G.br.map(b=>b.y),lo=Math.min(...ys),hi=Math.max(...ys),y=G.br.length>1?pick([lo+90,hi-90,lo-150,hi+150]):-150;G.ducks={x:-CNW-6,y,ok:0,f:0};ban('Ducks in the canal','Boats stop for them. Tap the ducks to shoo them along')}};
function dayPlan(){const d=G.day;let e=d===1?[]:d===2?['ducks']:d===3?['regatta']:d===4?['amb','tall']:['tall','amb','regatta','rush','ducks','amb','tall'].sort(()=>Math.random()-.5).slice(0,Math.min(4,2+Math.floor(d/4)));
  if(G.tw&&['regatta','rush','tall','ducks'].includes(G.tw))e=[G.tw,G.tw,...e.filter(k=>k!==G.tw).slice(0,G.tw==='tall'?2:1)];
  const HR={tall:[11.2,13.8],regatta:[10.2,14.6],rush:[8.2,17.8],amb:[8.8,16.8],ducks:[9.8,15.6]},used=[];G.ev=e.map(k=>{let h=0;for(let t=0;t<20;t++){h=pick(HR[k])+rnd(-.4,.4);if(!used.some(u=>Math.abs(u-h)<1))break}used.push(h);return{k,h}}).sort((a,b)=>a.h-b.h);G.wk=!G.daily&&d>=5&&d%3===2?1:0;if(!G.demo)newGoal();
  if(!G.demo&&!G.dev){if(d===1&&!learned.raise)G.first=1;if(d===2)G.nq.push({a:'Yachts are out today',b:'Long and tall. They need the bridge up too',k:'tip'});if(d===3)G.nq.push({a:'Barges and buses',b:'Barges are slow and pay $10. Buses are full of people and pay $3',k:'tip'});if(G.wk)G.nq.push({a:'Sunny weekend!',b:'More boats and more cars all day',k:'tip'})}}
function applyBuild(k,quiet){
  if(k==='bridge'){const i=G.br.length;addBridge(i,1);if(quiet){G.br[i].o=9;G.br[i].a=0;G.br[i].g=0}}
  else if(k==='keeper'){G.keep++;const b=G.br.find(b=>!b.auto&&!b.tun);if(b)b.auto=1}
  else if(k==='grant'){const a=grantAmt();G.cash+=a;G.grant=a}
  else{G.built[k]=1;if(k==='lock')G.lock={st:'fill',t:0,lvl:0,first:-1,o:quiet?9:0};if(k==='ferry')G.ferry={s:-1,x:-1,st:'idle',t:0,cargo:[],o:quiet?9:0};if(k==='tunnel'){const b=G.br[0];b.tun=1;b.want='up';b.auto=0;b.to=quiet?9:0}}
  if(!quiet)buildStamp(k);if(quiet)return;showBuild();if(back)back.t=1.8;snd('plop');buzz(35);const[a,b]=focus(k);puff(a,b,28,['#fff6e4','#ffc93c','#e8572e','#7fd1d6'],170);
  if(k==='bridge'){const br=G.br[G.br.length-1];ban(`${bname(br)} is open`,'It opens raised and comes down once the water is clear','good');return}
  ban(k==='grant'?`$${G.grant} from the town`:UPS[k][0]+' '+(k==='keeper'?'is hired':'is ready'),k==='grant'?'Spend it on faster motors in the bridge houses':UPS[k][1].split('. ')[0].replace(/\.$/,''),'good');
  if(k==='keeper'&&!learned.keeper){know('keeper');G.nq.push({a:'The keeper took the '+BN[(G.br.find(b=>b.auto)||G.br[0]).i]+' bridge',b:'Tap any bridge house to move them',k:'tip'})}}
function focus(k){if(k==='bridge')return[0,BY[G.br.length-1]];if(k==='lock')return[LB,LOCKY];if(k==='ferry')return[0,FY];if(k==='tunnel')return[0,0];const b=G.br.find(b=>b.auto)||G.br[0];return[k==='keeper'?100:0,b.y-40]}

// ---- sound and touch feedback
function wake(){if(muted)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.85;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination)}catch{ac=null}
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}
for(const e of['click','touchend','keydown'])addEventListener(e,wake,true);
function tone(f,d,type='triangle',v=.3,to,wait=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
function snd(k,n=0){if(!ac||muted||G?.demo&&k!=='ui')return;({coin:()=>{const f=[1319,1480,1568,1760][n%4];tone(f,.12,'sine',.14);tone(f*1.5,.22,'sine',.08,0,.06)},
  bell:()=>{for(let i=0;i<2;i++){tone(1568,.5,'sine',.13,0,i*.32);tone(2350,.3,'sine',.05,0,i*.32)}},clunk:()=>{tone(110,.18,'square',.12,70);tone(220,.08,'triangle',.18)},
  horn:()=>{tone(146,.7,'sawtooth',.09);tone(110,.7,'sawtooth',.07)},honk:()=>{tone(392,.16,'square',.07,370);tone(494,.16,'square',.05,470)},quack:()=>{tone(620,.08,'sawtooth',.14,380);tone(560,.1,'sawtooth',.12,330,.12)},
  siren:()=>{for(let i=0;i<3;i++){tone(960,.22,'triangle',.1,0,i*.44);tone(720,.22,'triangle',.1,0,i*.44+.22)}},sw:()=>{tone(300,.07,'square',.14);tone(450,.09,'square',.14,0,.07)},off:()=>{tone(420,.08,'square',.12);tone(250,.12,'square',.12,0,.08)},
  plop:()=>{tone(170,.22,'sine',.6,60);tone(420,.12,'triangle',.35,900,.1);tone(784,.4,'triangle',.25,0,.24)},pa:()=>[784,988,1175].forEach((f,i)=>tone(f,.4,'sine',.22,0,i*.15)),
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.3,0,i*.12)),bad:()=>{tone(300,.3,'sawtooth',.22,200);tone(200,.7,'sawtooth',.22,70,.3)},big:()=>[660,880,1100,1320].forEach((f,i)=>tone(f,.18,'triangle',.2,0,i*.07)),
  splash:()=>{tone(900,.25,'sine',.08,200)},ui:()=>tone(660,.05,'sine',.12)})[k]?.()}
const buzz=n=>{if(!G.demo)try{horse.vibrate(Array.isArray(n)?n[0]:n)}catch{}};
function say(s,X,y,c,big){G.fl.push({s,x:X,y,c,t:0,big})}
function ban(a,b,k=''){G.nq.push({a,b,k})}
function puff(X,y,n,cs,v){if(G.demo)return;for(let i=0;i<n;i++)G.bits.push({x:X,y,vx:rnd(-v,v),vy:rnd(-v,v),t:rnd(.4,1),c:cs[i%cs.length],r:rnd(3,8)})}

// ---- spawning. Cars and boats that can't fit yet wait just off screen, and that wait counts too.
const ends=()=>{const ys=G.br.map(b=>b.y);if(G.lock)ys.push(LK1);return[Math.min(...ys),Math.max(...ys)]};
const spawnP=d=>{const[lo,hi]=ends();return d<0?-(hi+560):lo-560};
function spawnBoat(d,type,force){const p0=spawnP(d),last=G.boats.filter(s=>s.d===d).reduce((m,s)=>Math.min(m,s.p-s.len),1e9);if(!type)type=wsum(boatMix(G.day));const T=BT[type];
  if(last<p0+4&&!force)return false;const s={id:G.id++,d,type,len:T.len,p:Math.min(p0,last-BGAP),v:T.v*.8,col:type==='kayak'?pick(['#f0a315','#e8572e','#3a9d5d']):type==='barge'?pick(['#3b3446','#9a2f3a','#2a5560']):type==='tall'?'#8a5236':pick(HULL),wait:0,paid:0,sail:pick(['#fffaf0','#fffaf0','#f5d9a8','#e8572e','#7fd1d6']),bob:rnd(0,6),wk:0};
  // most boats only go part of the way and tie up at a mooring between bridges; tall ships go the whole way
  const qs=G.br.filter(b=>b.o>=1||b.a>0).map(b=>b.y*d).sort((a,b)=>a-b),n=qs.length,k=type==='tall'||type==='barge'||n<2||Math.random()<.38?n:1+Math.floor(Math.random()*(n-1));s.endP=n?qs[k-1]+ZONE+150+Math.random()*60:1e9;
  if(type==='tall'){s.p=Math.min(p0-80,last-BGAP);snd('horn')}G.boats.push(s);return true}
function queueCar(r,e,type){const k=r+'_'+e;(G.blog[k]??=[]).push(type||'')}
function newCar(r,e,type){const d=G.day;if(!type)type=d>=3&&Math.random()<.07+.005*d?'bus':'';const[mo,len]=type==='bus'?['bus',72]:type==='amb'?['amb',48]:pick(MODELS);
  return{id:G.id++,r,e,p:-XR,len,v:type==='amb'?190:150,type:type||'car',model:mo,col:type==='bus'?pick(['#f0a315','#e8572e','#2f62e0']):type==='amb'?'#f4f1ec':pick(CARC),wait:0,paid:0,st:'road',fd:0,beep:0}}
function tryCars(){for(const b of G.br){if(b.o<1)continue;for(const e of[1,-1]){const k=b.i+'_'+e,q=G.blog[k];if(!q||!q.length)continue;
  const last=G.cars.filter(c=>c.r===b.i&&c.e===e&&c.st==='road').reduce((m,c)=>Math.min(m,c.p-c.len),1e9);if(last<-XR+4+GAP)continue;
  const c=newCar(b.i,e,q.shift());if(c.type==='amb')snd('siren');
  // with the ferry running, drivers bound for a shut red bridge take the ferry if its line is short
  if(G.ferry&&G.ferry.o>=1&&b.i===0&&!b.tun&&!roadOpen(b)&&c.type!=='amb'&&c.type!=='bus'&&G.cars.filter(q=>q.r===0&&q.e===e&&q.st==='road'&&q.p<STOP+2&&q.p>-XR+200).length>=3&&G.cars.filter(q=>q.e===e&&(q.st==='fi'||q.st==='fw')).length<3)c.st='go';
  G.cars.push(c)}}}

// ---- the ferry runs on its own line between the red and teal bridges, with a ramp down from the red road on each side
function P(x0,y0){const r=[[x0,y0]],o={l(X,Y){r.push([X,Y]);return o},c(a,b,c,d,X,Y){const[p,q]=r[r.length-1];for(let i=1;i<=40;i++){const t=i/40,u=1-t;r.push([u*u*u*p+3*u*u*t*a+3*u*t*t*c+t*t*t*X,u*u*u*q+3*u*u*t*b+3*u*t*t*d+t*t*t*Y])}return o},end(){return samp(r)}};return o}
function samp(raw){const out=[raw[0]];let need=4;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=need){const k=need/l;a=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];out.push(a);l-=need;need=4}need-=l}return out}
const at=(p,d)=>{const i=clamp(Math.floor(d/4),0,p.length-2),k=clamp(d/4-i,0,1),a=p[i],b=p[i+1];return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
// in: from the road at p=-250 to the near dock; out: from the far dock back to the road at p=+250. FP[e] for each direction.
const FP={};for(const e of[1,-1]){const ly=e>0?13:-13;FP[e]={i:P(-250*e,ly).c(-185*e,ly,-200*e,FY,-(FX+44)*e,FY).l(-FX*e,FY).end(),o:P(FX*e,FY).l((FX+44)*e,FY).c(200*e,FY,185*e,ly,250*e,ly).end()}}
const FBR=-250;
function ferryStep(dt){const f=G.ferry;if(!f)return;f.o=Math.min(9,f.o+dt);if(f.o<1)return;
  // side -1 is the west dock, where eastbound cars wait
  const here=G.cars.filter(c=>c.st==='fw'&&(c.e>0?-1:1)===f.s),there=G.cars.filter(c=>c.st==='fw'&&(c.e>0?-1:1)===-f.s);
  const clear=()=>!G.boats.some(s=>{const y0=s.d<0?-s.p:s.p,a=s.d<0?y0:y0-s.len,b=s.d<0?y0+s.len:y0;return b>FY-34&&a<FY+34});
  if(f.st==='idle'){f.t+=dt;if((here.length>=2||here.length&&f.t>1.6||!here.length&&there.length&&f.t>1)&&clear()){for(const c of here.slice(0,2)){c.st='ff';f.cargo.push(c.id)}f.st='go';f.t=0;snd('horn')}}
  else if(f.st==='go'){f.t+=dt/2.8;f.x=f.s+(-f.s-f.s)*(f.t<.5?2*f.t*f.t:1-2*(1-f.t)*(1-f.t));if(f.t>=1){f.t=0;f.s=-f.s;f.x=f.s;f.st='idle';for(const id of f.cargo){const c=G.cars.find(c=>c.id===id);if(c){c.st='fo';c.fd=0;c.v=40}}f.cargo=[]}}}

// ---- each bridge: gates come down, the deck clears, then the leaves lift. Nothing moves while something is in the way.
const roadOpen=b=>b.tun||b.a<=0&&b.want!=='up'&&b.g<.5;
const raiseT=b=>2.6*[1,.8,.66,.55,.47][b.lv-1]*(G.built.motors?.75:1);
const MOTC=[0,30,60,100,160],LVMAX=5;
function onDeck(b){return G.cars.some(c=>c.r===b.i&&c.st==='road'&&c.p>-DECK-4&&c.p-c.len<DECK+4)}
function under(b){return G.boats.some(s=>{if(!needs(s))return false;const q=b.y*s.d;return s.p>q-ZONE-11.5&&s.p-s.len<q+ZONE+2})}
function setWant(b,w){if(b.tun){say('Stays up for boats',0,b.y-60,'#14596a');return}if(b.want===w)return;b.want=w;if(w==='up'){snd('bell');b.cv=0}else{snd('sw');if(b.cv>=2){say(b.cv+' at once!',0,b.y-80,'#c97a00',1)}}buzz(10)}
function toggle(b){if(b.tun){setWant(b,'up');return}if(b.auto&&!G.demo){b.auto=0;say('Keeper stepped out',0,b.y-96,'#8a2a1a')}setWant(b,b.want==='up'?'down':'up');know(b.want==='up'?'raise':'lower')}
function bridgeStep(b,dt){b.o=Math.min(9,b.o+dt);if(b.to!==undefined)b.to=Math.min(9,b.to+dt);if(b.o<1)return;if(b.tun)b.want='up';
  if(b.auto||G.demo&&b.auto!==0){const w=waiting(b),cw=carsWaiting(b);if(b.want==='down'){if(w.n>=2||w.n&&(w.max>4||cw<3)||w.near>=3&&cw<6)setWant(b,'up')}else if(!under(b)&&(!w.soon||cw>=8&&w.n===0))setWant(b,'down')}
  if(b.want==='up'){if(b.a<1){if(b.g<1)b.g=Math.min(1,b.g+dt/GATET);else if(!onDeck(b)){if(b.a<=0&&!b.tun){G.cash=Math.max(0,G.cash-2);G.led.pw+=2;G.led.raises++;G.raises++;say('−$2',96,b.y-30,'#8a2a1a')}b.a=Math.min(1,b.a+dt/raiseT(b));if(b.a>=1)snd('clunk')}}b.since+=dt}
  else{b.since=0;if(b.a>0){if(!under(b)){b.a=Math.max(0,b.a-dt/raiseT(b));if(b.a<=0)snd('clunk')}}else b.g=Math.max(0,b.g-dt/GATET)}}
// for keepers and lessons: who is waiting at a bridge
function waiting(b){let n=0,max=0,near=0,coming=0,soon=0,type='sail';for(const s of G.boats){if(!needs(s))continue;const q=b.y*s.d,gap=q-ZONE-12-s.p;if(gap>=-1&&gap<70&&s.v<6){if(s.wait>max)type=s.type;n++;max=Math.max(max,s.wait)}if(gap>=-1&&gap<260)near++;if(gap>-ZONE*2-s.len&&gap<150)coming++;if(gap>=-1&&gap<70)soon++}return{n,max,near,coming,soon,type}}
function carsWaiting(b){return G.cars.filter(c=>c.r===b.i&&c.st==='road'&&c.p<=STOP+1&&c.v<8).length+(G.blog[b.i+'_1']?.length||0)+(G.blog[b.i+'_-1']?.length||0)}
// ---- paying: cars pay when they're over the bridge, boats when they clear the first bridge on their way
function payCar(c){const v=(c.type==='bus'?3:c.type==='amb'?0:1)*(G.built.toll?2:1);G.score+=v;G.cash+=v;G.led.in+=v;G.led.cars++;G.crossed++;G.led.maxw=Math.max(G.led.maxw,c.wait);if(G.led.cars>=100)award('cars100');if(G.score>=1000)award('rich');
  const b=G.br[c.r],X=c.p*c.e,Y=laneY(b,c.e);if(c.wait<3)G.road=Math.min(1,G.road+.0045*(c.type==='bus'?2:1));
  if(c.type==='amb'){if(c.wait<3){G.road=Math.min(1,G.road+.06);say('Made it!',X,Y-40,'#176b3a',1)}else say('Late, but there',X,Y-40,'#8a2a1a')}else if(c.type==='bus')say('+$'+v,X,Y-30,'#176b3a');
  if(v>1||G.crossed%3===0)snd('coin',G.crossed)}
function payBoat(s,b){const v=Math.round(BT[s.type].fee*(G.built.fees?1.5:1));G.score+=v;G.cash+=v;G.led.in+=v;G.led.boats++;G.crossed++;if(G.led.boats>=30)award('boats30');if(s.type==='tall')award('tall');if(G.score>=1000)award('rich');if(s.wait<8)G.water=Math.min(1,G.water+.012*(s.type==='tall'?3:1));
  say('+$'+v,laneX(s.d)*1.9,b.y+(s.d<0?-50:50),'#176b3a',s.type==='tall');snd('coin',G.crossed);if(s.type==='tall')snd('big')}

// ---- one goal each day, paid in cash
const GOALK={
  convoy:{ok:d=>d>=2,mk:d=>({n:clamp(2+Math.floor(d/3),2,5)}),txt:g=>`Get ${g.n} tall boats under one raise`,s:(g,v)=>`${v} of ${g.n} in one raise`,val:()=>G.led.cv},
  earn:{ok:d=>d>=2,mk:()=>({n:Math.max(60,Math.ceil(G.lastIn*1.1/10)*10)}),txt:g=>`Take in $${g.n} today`,s:(g,v)=>`$${v} of $${g.n}`,val:()=>Math.floor(G.led.in)},
  cars:{ok:()=>true,mk:d=>({n:Math.round((38+16*d)/5)*5}),txt:g=>`Get ${g.n} cars across`,s:(g,v)=>`${v} of ${g.n} cars`,val:()=>G.led.cars},
  boats:{ok:d=>d>=2,mk:d=>({n:10+4*d}),txt:g=>`Get ${g.n} boats through`,s:(g,v)=>`${v} of ${g.n} boats`,val:()=>G.led.boats},
  calm:{ok:d=>d>=3,mk:()=>({n:20}),txt:()=>'No driver waits 20 seconds',s:()=>'no long waits',val:()=>0}};
function newGoal(){const d=G.day,ks=Object.keys(GOALK).filter(k=>GOALK[k].ok(d)&&k!==G.goal?.k),k=d===1?'cars':pick(ks);G.goal={k,...GOALK[k].mk(d),r:15+10*d,done:0,miss:0}}
function goalCheck(){const g=G.goal;if(!g||g.done||g.miss||G.demo)return;if(g.k==='calm'){if(G.led.maxw>=20||G.cars.some(c=>c.wait>=20)){g.miss=1;snd('off')}return}if(GOALK[g.k].val()>=g.n)goalDone()}
function goalDone(){const g=G.goal;g.done=1;G.cash+=g.r;G.goals++;if(G.goals>=5)award('goals');ban('Goal done!',`${GOALK[g.k].txt(g)}: +$${g.r}`,'good');snd('win');buzz(30)}

// The game waits the first time a boat needs a bridge raised.
function lesson(){if(G.demo||G.mode!=='play'||G.dev&&!dv.teach)return null;if(!learned.raise&&G.day===1&&!G.build){const b=G.br[0];if(b&&b.o>=1&&b.want==='down'){const w=waiting(b);if(w.n&&w.max>.6)return{k:'raise',br:b,a:`A ${BT[w.type].n.toLowerCase()} needs the bridge up`,b:'Tap the bridge to raise it'}}}return null}

function carsStep(dt){const lanes={};for(const c of G.cars)if(c.st==='road'||c.st==='go')(lanes[c.r+'_'+c.e+(c.st==='go'?'g':'')]??=[]).push(c);
  for(const g of Object.values(lanes)){g.sort((a,b)=>b.p-a.p);for(let i=0;i<g.length;i++){const c=g[i],b=G.br[c.r];let lim=i>0?g[i-1].p-g[i-1].len-GAP:1e9;if(c.st==='go')lim=Math.min(lim,FBR);
    if(!roadOpen(b)&&c.p<=STOP+1)lim=Math.min(lim,STOP);const vmax=c.type==='bus'?110:c.type==='amb'?185:150;const p0=c.p;
    c.v=Math.max(0,Math.min(c.v+300*dt,vmax,(lim-c.p)*6+12));c.p=Math.max(c.p,Math.min(c.p+c.v*dt,lim));if(dt)c.mv=(c.p-p0)/dt;
    if(c.st==='go'&&c.p>=FBR-.5){c.st='fi';c.fd=0}
    if(!c.paid&&c.st==='road'&&c.p-c.len>DECK){c.paid=1;payCar(c)}}}
  // the ferry ramps
  for(const e of[1,-1]){const ins=G.cars.filter(c=>c.e===e&&(c.st==='fi'||c.st==='fw')).sort((a,b)=>b.fd-a.fd),L=(FP[e].i.length-1)*4;
    ins.forEach((c,i)=>{const lim=i>0?ins[i-1].fd-ins[i-1].len-GAP:L,f0=c.fd;c.v=Math.max(0,Math.min(c.v+260*dt,90,(lim-c.fd)*5+8));c.fd=Math.min(c.fd+c.v*dt,lim);if(dt)c.mv=(c.fd-f0)/dt;c.st=c.fd>L-74?'fw':'fi'});
    const outs=G.cars.filter(c=>c.e===e&&c.st==='fo').sort((a,b)=>b.fd-a.fd),Lo=(FP[e].o.length-1)*4;
    outs.forEach((c,i)=>{const lim=i>0?outs[i-1].fd-outs[i-1].len-GAP:Lo,f0=c.fd;c.v=Math.max(0,Math.min(c.v+260*dt,110,(lim-c.fd)*5+8));c.fd=Math.min(c.fd+c.v*dt,lim);if(dt)c.mv=(c.fd-f0)/dt;
      if(c.fd>=Lo-.5&&!G.cars.some(q=>q.st==='road'&&q.r===0&&q.e===e&&q.p>250-c.len-GAP-14&&q.p-q.len<250+GAP)){c.st='road';c.p=250;c.r=0}})}
  for(const c of G.cars){if((c.mv??c.v)<8&&c.st!=='ff'){c.wait+=dt;if(c.wait>9&&G.honk<=0&&Math.random()<dt*.4){G.honk=.8;c.beep=.9;snd('honk')}}else if((c.mv??c.v)>40)c.wait=Math.max(0,c.wait-dt*2);c.beep-=dt}
  G.cars=G.cars.filter(c=>c.st!=='road'||c.p-c.len<XR+40)}

function boatsStep(dt){const L=G.lock&&G.lock.o>=1?G.lock:null,pL=-LK1,pU=-LK0,ins=L?G.boats.filter(s=>s.d<0&&s.p-s.len>=pL-1&&s.p-s.len<pU):[],floor=ins.length?Math.min(...ins.map(s=>s.p-s.len)):pU-4;
  for(const d of[-1,1]){const g=G.boats.filter(s=>s.d===d).sort((a,b)=>b.p-a.p);
    for(let i=0;i<g.length;i++){const s=g[i],T=BT[s.type];let lim=i>0?g[i-1].p-g[i-1].len-BGAP:1e9;
      if(needs(s))for(const b of G.br){if(b.o<1)continue;const q=b.y*d,stop=q-ZONE-12;if(s.p<=stop+.5&&!(b.tun||b.a>=.98&&b.want==='up'))lim=Math.min(lim,stop)}
      if(G.ducks&&!G.ducks.ok&&Math.abs(G.ducks.x-laneX(d))<34){const q=G.ducks.y*d-30;if(s.p<=q+.5)lim=Math.min(lim,q)}
      if(G.ferry&&G.ferry.st==='go'){const q=FY*d-40;if(s.p<=q+.5)lim=Math.min(lim,q)}
      let calmL=false;if(L&&d<0){if(s.p<=pL+.5){if(L.st!=='fill'||floor-BGAP-pL<s.len)lim=Math.min(lim,pL-2)}else if(s.p-s.len<pU&&s.p<=pU+.5){calmL=L.st!=='out';if(L.st!=='out')lim=Math.min(lim,pU-4)}}
      const p0=s.p,st0=s.p-s.len;s.v=Math.max(0,Math.min(s.v+T.v*.55*dt,T.v,Math.max(0,lim-s.p)*1.6+3));s.p=Math.max(s.p,Math.min(s.p+s.v*dt,lim));if(dt)s.mv=(s.p-p0)/dt;s.bob+=dt;
      const harbor=L&&d<0&&s.p<=pL+.5&&s.p>pL-260;if(s.mv<6&&!calmL){s.wait+=dt*(harbor?.5:1);if(s.wait>10&&G.horn<=0&&needs(s)&&Math.random()<dt*.3){G.horn=2.2;s.beep=1.2;snd('horn')}}else if(s.mv>20)s.wait=Math.max(0,s.wait-dt*1.2);s.beep=(s.beep||0)-dt;
      // passing under a bridge: the first one pays the canal fee, and every tall boat counts toward a convoy
      const stn=s.p-s.len;for(const b of G.br){const q=b.y*d+ZONE;if(st0<=q&&stn>q){if(!s.paid){s.paid=1;payBoat(s,b)}if(needs(s)&&b.a>=.98){b.cv++;G.led.cv=Math.max(G.led.cv,b.cv);if(b.cv>=5)award('convoy');if(b.cv>=2){const v=b.cv-1;G.score+=v;G.cash+=v;G.led.in+=v;say(`Convoy ×${b.cv} +$${v}`,0,b.y-(s.d<0?70:-70),'#c97a00',b.cv>=3);if(b.cv>=3)snd('big')}}
          if(!needs(s)&&b.a<=0&&!learned.under&&!G.demo&&!G.dev){know('under');G.nq.push({a:'Small boats fit underneath',b:'Kayaks and rowboats never need the bridge up',k:'tip'})}}}
      if(L&&d<0&&st0<=pU&&stn>pU&&!s.lk){s.lk=1;const v=2;G.score+=v;G.cash+=v;G.led.in+=v;say('+$2',LB*2.1,LK0-10,'#176b3a')}}}
  const[lo,hi]=ends();G.boats=G.boats.filter(s=>(s.d<0?-s.p>lo-700:s.p-s.len<hi+700)&&!(s.endP&&s.p-s.len>s.endP+40));
  for(const d of[-1,1])if(G.bwait[d]>0&&spawnBoat(d))G.bwait[d]--}
function lockStep(dt){const L=G.lock;if(!L)return;L.o=Math.min(9,L.o+dt);if(L.o<1)return;const pL=-LK1,pU=-LK0,ins=G.boats.filter(s=>s.d<0&&s.p>pL+.5&&s.p-s.len<pU),strad=ins.some(s=>s.p-s.len<pL+2);L.t+=dt;L.n=ins.length;
  if(L.st==='fill'){if(!ins.length)L.first=-1;else if(L.first<0)L.first=G.t;const fl=ins.length?Math.min(...ins.map(s=>s.p-s.len)):pU;if(ins.length&&!strad&&(ins.length>=4||fl-pL<70||G.t-L.first>7||L.go)){L.st='up';L.t=0;L.go=0;snd('bell')}}
  else if(L.st==='up'){L.lvl=Math.min(1,L.t/2.2);if(L.t>=2.4){L.st='out';L.t=0;snd('clunk')}}else if(L.st==='out'){if(!ins.length){L.st='down';L.t=0}}else if(L.st==='down'){L.lvl=Math.max(0,1-L.t/1.5);if(L.t>=1.6){L.st='fill';L.t=0;L.first=-1}}}

function patience(dt){let dr=0,dw=0;for(const c of G.cars){if(c.wait>3)dr+=(c.type==='bus'?2.2:1)*.0011;if(c.type==='amb'&&(c.mv??c.v)<5&&c.st==='road'&&c.p<=STOP+1)dr+=.015}for(const k in G.blog)dr+=G.blog[k].length*.0011;
  for(const s of G.boats)if(s.wait>8)dw+=(needs(s)?1:.6)*(s.type==='tall'?2:1)*.0028;dw+=(G.bwait[-1]+G.bwait[1])*.002;const sc=1+.05*(G.day-1);
  dr=Math.min(dr,.022)*sc*(G.built.lights?.6:1)*(G.built.toll?1.15:1);dw=Math.min(dw,.022)*sc*(G.built.radio?.6:1);G.dr=dr;G.dw=dw;if(G.demo||G.dev&&G.god){G.road=Math.max(G.demo?.6:1,G.road);G.water=Math.max(G.demo?.6:1,G.water);return}
  G.road=Math.max(0,G.road-dr*dt);G.water=Math.max(0,G.water-dw*dt);G.why.road+=dr*dt;G.why.water+=dw*dt}

function step(dt){const real=dt,les=lesson();if(les)dt=0;G.t+=dt;G.rt+=real;G.clock-=dt;const h=hour();if(G.first&&G.t>1.2&&!G.build){G.first=0;if(spawnBoat(-1,'sail',true))G.boats[G.boats.length-1].p=-300}
  if(!G.build&&G.bq.length)G.build={k:G.bq.shift(),t:0};if(G.build&&(G.build.t+=dt)>=BUILDT){const k=G.build.k;G.build=null;applyBuild(k)}
  if(G.ev.length&&h>=G.ev[0].h&&!G.build)EVENTS[G.ev.shift().k]();
  if(G.ban&&!G.ban.les&&(G.ban.t+=real)>3.6)G.ban=null;if(!G.ban&&G.nq.length&&!G.build){G.ban={...G.nq.shift(),t:0};snd('pa')}
  if(!G.ban&&les)G.ban={a:les.a,b:les.b,k:'tip',t:0,les:1};if(G.ban?.les&&!les)G.ban=null;
  // arrivals
  const open=G.clock>0?1:.12;for(const b of G.br){if(b.o<1)continue;for(const e of[1,-1]){const k=b.i+'_'+e;G.acc[k]=(G.acc[k]||0)+carPeak(G.day,b.i)*carCurve(h)*dt*open;while(G.acc[k]>=1){G.acc[k]--;queueCar(b.i,e)}}}
  for(const d of[-1,1]){G.bacc[d]+=boatPeak(G.day)*boatCurve(h)*dt*open*(d<0?1:.92);while(G.bacc[d]>=1){G.bacc[d]--;if(!spawnBoat(d))G.bwait[d]++}}
  if(G.rush>0&&(G.sh-=dt)<=0){G.sh=.3;G.rush--;const b=pick(G.br.filter(b=>b.o>=1&&!b.tun))||G.br[0];queueCar(b.i,pick([1,-1]))}
  if(G.regatta>0&&(G.rg-=dt)<=0){if(spawnBoat(G.rd,'sail')){G.regatta--;G.rg=1.3}else G.rg=.3}
  tryCars();for(const b of G.br)bridgeStep(b,dt);lockStep(dt);ferryStep(dt);carsStep(dt);boatsStep(dt);G.honk-=dt;G.horn-=dt;
  if(G.ducks){const q=G.ducks;q.x+=(q.ok?90:10)*dt;q.f+=dt*(q.ok?16:6);if(q.x>CNW+14){if(!q.ok)G.water=Math.min(1,G.water+.02);G.ducks=null}}
  patience(dt);goalCheck();G.fl.forEach(f=>f.t+=real);G.fl=G.fl.filter(f=>f.t<1.3);
  // tips, once each
  if(!G.demo&&!G.dev&&dt){const b0=G.br[0];
    if(learned.raise&&!learned.lower&&!G.lowTip&&b0.want==='up'&&b0.a>=1&&carsWaiting(b0)>=5&&!waiting(b0).coming){G.lowTip=1;G.nq.unshift({a:'Drivers are piling up',b:'Tap the bridge again to lower it',k:'tip'})}
    if(!learned.motor&&!G.motTip&&G.cash>=MOTC[1]+6){G.motTip=1;G.nq.push({a:'You can afford a faster motor',b:'Tap the little house beside a bridge. Faster bridges keep both lines moving',k:'tip'})}
    if(G.road<.3&&!G.lowR){G.lowR=1;G.nq.unshift({a:'Drivers are running out of patience',b:'Get the bridges down. When it runs out, the town is gridlocked'})}if(G.road>.5)G.lowR=0;
    if(G.water<.3&&!G.lowW){G.lowW=1;G.nq.unshift({a:'Skippers are running out of patience',b:'Get the bridges up. When it runs out, the canal is jammed'})}if(G.water>.5)G.lowW=0}
  if(G.road<=0||G.water<=0){G.lost=G.road<=0?'road':'water';G.mode='over';closePop();snd('bad');reach(G.day);if(G.daily)closeDaily();else if(!G.dev&&G.score>best){G.rec=true;best=Math.floor(G.score);put('biuBest',best)}save();setTimeout(show,900);return}
  if(G.clock<=0&&!G.build&&!G.bq.length&&!G.demo&&G.daily&&G.day>=DAILY){G.mode='over';G.won=true;closePop();reach(G.day+1);closeDaily();save();snd('win');buzz(40);setTimeout(show,500);return}
  if(G.clock<=0&&!G.build&&!G.bq.length&&!G.demo)endDay();
  if(G.demo&&G.clock<=0){G.clock=DAYLEN;dayPlan()}}
function endDay(){G.mode='pick';closePop();G.cars=[];G.boats=[];G.blog={};G.bwait={'-1':0,'1':0};G.ducks=null;G.rush=G.regatta=0;if(G.ferry){G.ferry.st='idle';G.ferry.cargo=[];G.ferry.t=0}if(G.lock){G.lock.st='fill';G.lock.lvl=0;G.lock.first=-1}for(const b of G.br)if(!b.tun){b.a=b.g=0;b.want='down'}G.road=Math.min(1,G.road+.3);G.water=Math.min(1,G.water+.3);if(G.goal?.k==='calm'&&!G.goal.miss&&!G.goal.done&&G.led.maxw<20)goalDone();G.lastIn=G.led.in;if(G.day>=3&&G.led.maxw<20)award('calm');if(G.day+1>=5)award('day5');if(G.day+1>=10)award('day10');if(G.day+1>=15)award('day15');reach(G.day+1);arcHere(G.day+1);
  const pool=Object.keys(UPS).filter(k=>k!=='grant'&&can(k)).sort(()=>Math.random()-.5),must={1:['motors','radio','lights'],2:['keeper'],3:['ferry'],4:['lock'],7:['tunnel']}[G.day]||[];
  let o=[...must.filter(can),...pool.filter(k=>!must.includes(k))].slice(0,3);while(o.length<3)o.push('grant');G.offer=o;snd('win');save();show()}
function nextDay(k){G.day++;G.clock=DAYLEN;G.led={in:0,pw:0,cars:0,boats:0,raises:0,cv:0,maxw:0};for(const b of G.br){b.cv=0;b.cvs=0}G.mode='play';G.bq=[];if(G.br.length<NBR&&OPEN[G.br.length]<=G.day)G.bq.push('bridge');G.bq.push(k);G.build={k:G.bq.shift(),t:0};showBuild();dayPlan();save()}
// ---- camera: it widens as the town grows, and two fingers (or the wheel) zoom in for a closer look
const view={a:-300,b:300},U={z:1,x:0,y:0,home:false,to:null},VW=440;
// when the camera pulls back to show a build, it remembers where the player was looking and returns there afterwards
let back=null;function showBuild(){if(!back&&(U.z>1.01||Math.abs(U.x)>1||Math.abs(U.y)>1))back={S,x:cx,y:cy,t:-1};U.to=null;U.home=true}
const leave=()=>{back=null;U.to=null};let cw=1,ch=1,padT=80,padB=60,S=1,K0=1,cx=0,cy=0;
function bounds(){const ys=G.br.map(b=>b.y),k=G.build?.k;if(k==='bridge')ys.push(BY[G.br.length]);if(G.lock||k==='lock')ys.push(LOCKY+30);if(G.ferry||k==='ferry')ys.push(FY);return[Math.min(...ys)-250,Math.max(...ys)+250]}
function camera(dt){const[a,b]=bounds(),e=calm?1:1-Math.exp(-dt*1.4);view.a+=(a-view.a)*e;view.b+=(b-view.b)*e;if(Math.abs(a-view.a)<.3)view.a=a;if(Math.abs(b-view.b)<.3)view.b=b;
  const H=view.b-view.a,hh=ch-padT-padB;K0=Math.min(cw/VW,hh/H);const by=(view.a+view.b)/2;
  if(U.home){const q=calm?1:1-Math.exp(-dt*2.2);U.z+=(1-U.z)*q;U.x*=1-q;U.y*=1-q;if(U.z<1.01&&Math.abs(U.x)<1&&Math.abs(U.y)<1){U.z=1;U.x=U.y=0;U.home=false}}
  if(back&&back.t>=0&&!U.home&&dt&&!G.build&&!G.bq.length&&(back.t-=dt)<=0){U.to={S:back.S,x:back.x,y:back.y};back=null}
  if(U.to&&dt){const t=U.to,q=calm?1:1-Math.exp(-dt*2.6),z=clamp(t.S/K0,1,6);U.z+=(z-U.z)*q;U.x+=(t.x-U.x)*q;U.y+=(t.y-by-U.y)*q;if(Math.abs(z-U.z)<.005&&Math.abs(t.x-U.x)<.5&&Math.abs(t.y-by-U.y)<.5){U.z=z;U.x=t.x;U.y=t.y-by;U.to=null}}
  S=K0*U.z;const mx=Math.max(0,(cw/K0-cw/S)/2),my=Math.max(0,(hh/K0-hh/S)/2);U.x=clamp(U.x,-mx,mx);U.y=clamp(U.y,-my,my);cx=U.x;cy=by+U.y}
const world=(px,py)=>[(px-cw/2)/S+cx,(py-padT-(ch-padT-padB)/2)/S+cy];
const scr=(X,Y)=>[(X-cx)*S+cw/2,(Y-cy)*S+padT+(ch-padT-padB)/2];
function zoom(f,px=cw/2,py=padT+(ch-padT-padB)/2){const[a,b]=world(px,py);U.home=false;leave();U.z=clamp(U.z*f,1,Math.max(6,U.z));camera(0);const[c,d]=world(px,py);U.x+=a-c;U.y+=b-d;camera(0);if(G.pop)placePop()}

// ---- input: a tap acts, a drag pans when zoomed in, two fingers zoom
const HUTX=90,HUTY=-52,popEl=$('pop');
function closePop(){if(G)G.pop=null;popEl.className=''}
const keepers=()=>G.br.filter(b=>b.auto).length;
function openPop(b,quiet){G.pop=b;const p=MOTC[b.lv],kp=G.keep>0;
  popEl.innerHTML=(b.tun?`<button disabled role="menuitem"><i style="background:#55606b">⛰</i>Tunnel</button>`:`<button data-m="1" role="menuitem" aria-label="${b.want==='up'?'Lower':'Raise'} the bridge"><i style="background:${BCOL[b.i]}">${b.want==='up'?'↓':'↑'}</i>${b.want==='up'?'Lower':'Raise'}</button>`)+
    `<button data-u="1" class="${b.lv<LVMAX&&G.cash<p?'poor':''}" ${b.lv>=LVMAX||b.tun?'disabled':''} role="menuitem" aria-label="Fit a faster motor"><i style="background:#f0a315">★${b.lv}</i>${b.lv<LVMAX?`Faster $${p}`:'Fastest'}</button>`+
    (kp&&!b.tun?`<button data-k="1" class="${b.auto?'cur':''}" role="menuitem" aria-label="Bridge keeper"><i style="background:#30b158">${b.auto?'ON':'OFF'}</i>Keeper</button>`:'');
  popEl.querySelectorAll('button').forEach(q=>q.onclick=e=>{e.stopPropagation();if(q.dataset.u){upgrade(b);openPop(b,1);return}if(q.dataset.k){keeper(b);openPop(b,1);return}if(q.dataset.m){toggle(b);closePop()}});placePop();popEl.className='on';if(!quiet)snd('ui')}
function placePop(){const b=G.pop;if(!b)return;const[sx,sy]=scr(HUTX,b.y+HUTY-26),w=popEl.offsetWidth||230,X=clamp(sx,w/2+8,cw-w/2-8);popEl.style.left=X+'px';popEl.style.top=clamp(sy,padT+90,ch-padB-20)+'px';popEl.style.setProperty('--ax',clamp(sx-X,-w/2+24,w/2-24)+'px')}
function upgrade(b){if(b.lv>=LVMAX)return;const p=MOTC[b.lv];if(G.cash<p){say('Need $'+p,HUTX,b.y-110,'#8a2a1a');snd('off');buzz([10,40,10]);return}
  G.cash-=p;b.lv++;know('motor');snd('plop');buzz(20);puff(HUTX,b.y+HUTY,14,['#ffc93c','#fff6e4'],120);say('Faster!',HUTX,b.y-110,'#176b3a');if(b.lv>=LVMAX)award('pro')}
function keeper(b){if(b.auto){b.auto=0;say('Keeper off duty',HUTX,b.y-110,'#8a2a1a');snd('off');return}if(keepers()>=G.keep){const o=G.br.find(q=>q.auto&&q!==b);if(o)o.auto=0}b.auto=1;know('keeper');snd('sw');say('Keeper on duty',HUTX,b.y-110,'#176b3a')}
const pts=new Map();let moved=0;const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
cv.addEventListener('pointerdown',e=>{if(!pts.size)moved=0;pts.set(e.pointerId,pos(e));if(pts.size>1)moved=99;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o||G.demo)return;const n=pos(e);if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>12&&U.z>1){U.home=false;leave();U.x-=(n[0]-o[0])/S;U.y-=(n[1]-o[1])/S;camera(0);if(G.pop)placePop()}pts.set(e.pointerId,n);return}
  const other=[...pts].find(([k])=>k!==e.pointerId)[1],mid=q=>[(q[0]+other[0])/2,(q[1]+other[1])/2],a=mid(o),b=mid(n);pts.set(e.pointerId,n);U.x-=(b[0]-a[0])/S;U.y-=(b[1]-a[1])/S;zoom(Math.hypot(n[0]-other[0],n[1]-other[1])/Math.max(20,Math.hypot(o[0]-other[0],o[1]-other[1])),b[0],b[1])});
const up=e=>{const had=pts.delete(e.pointerId);if(had&&e.type==='pointerup'&&moved<=12&&!pts.size&&G.mode==='play'&&!G.demo)tap(...world(...pos(e)))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();if(!G.demo)zoom(Math.exp(-e.deltaY*.0022),...pos(e))},{passive:false});
function tap(X,Y){const pad=22/S;
  if(G.ducks&&!G.ducks.ok&&Math.abs(X-G.ducks.x+20)<46+pad&&Math.abs(Y-G.ducks.y)<24+pad){G.ducks.ok=1;award('ducks');snd('quack');buzz(20);say('Quack!',G.ducks.x,G.ducks.y-30,'#176b3a');return}
  if(G.lock&&G.lock.o>=1&&G.lock.st==='fill'&&G.lock.n>0&&X>-8-pad&&X<CNW+16+pad&&Math.abs(Y-LOCKY)<100+pad){G.lock.go=1;snd('ui');say('Going up!',LB,LK0-30,'#14596a');return}
  let hb=null,hd=1e9;for(const b of G.br){if(b.o<1)continue;const d=Math.hypot(X-HUTX,Y-(b.y+HUTY));if(d<28+pad&&d<hd){hd=d;hb=b}}
  if(hb){if(G.pop===hb)closePop();else openPop(hb);return}
  let bb=null,bd=1e9;for(const b of G.br){if(b.o<1)continue;const dy=Math.abs(Y-b.y);if(dy<70+pad&&Math.abs(X)<170+pad&&dy<bd){bd=dy;bb=b}}
  closePop();if(bb)toggle(bb)}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='Escape'||e.code==='KeyP'){if(G.pop){closePop();return}if(G.mode==='play'&&!G.demo)pause();else if(G.mode==='paused'&&!page)resume();return}
  if(G.mode!=='play'||G.demo)return;if(/^Digit[1-9]$/.test(e.code)&&!e.repeat){const b=G.br.filter(b=>b.o>=1).sort((a,c)=>a.y-c.y)[+e.code[5]-1];if(b)toggle(b)}
  if(e.code==='KeyL'&&G.lock?.st==='fill'&&G.lock.n)G.lock.go=1;if(e.key==='+'||e.key==='=')zoom(1.3);if(e.key==='-'||e.key==='_')zoom(1/1.3);if(e.key==='0'){leave();U.home=true}});

// ---- drawing helpers. Light always comes from the top left.
function rr(X,y,w,h,r,c){K.fillStyle=c;K.beginPath();K.roundRect(X,y,w,h,r);K.fill()}
function dot(X,y,r,c){K.fillStyle=c;K.beginPath();K.arc(X,y,Math.max(.1,r),0,7);K.fill()}
function oval(X,y,a,b,c){K.fillStyle=c;K.beginPath();K.ellipse(X,y,Math.max(.1,a),Math.max(.1,b),0,0,7);K.fill()}
function txt(s,X,y,z,c,w=900){K.font=`${w} ${z}px ${FONT}`;K.textAlign='center';K.textBaseline='middle';K.fillStyle=c;K.fillText(s,X,y)}
function grad(x0,y0,x1,y1,...cs){const g=K.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g}
function poly(c,...p){K.fillStyle=c;K.beginPath();for(let i=0;i<p.length;i+=2)K.lineTo(p[i],p[i+1]);K.closePath();K.fill()}
function line(c,w,...p){K.strokeStyle=c;K.lineWidth=w;K.lineCap='round';K.lineJoin='round';K.beginPath();for(let i=0;i<p.length;i+=2)K.lineTo(p[i],p[i+1]);K.stroke()}
function stroke(p,w,c,dash){K.strokeStyle=c;K.lineWidth=w;K.lineCap='butt';K.lineJoin='round';if(dash)K.setLineDash(dash);K.beginPath();for(const q of p)K.lineTo(q[0],q[1]);K.stroke();K.setLineDash([])}
const pop=o=>calm||o>.9?1:Math.max(.02,1-Math.exp(-7*o)*Math.cos(15*o));
function tree(X,y,q,c='#4d8033'){oval(X+3,y+1,q*.9,q*.32,'#0a1c2030');rr(X-1.8,y-q*.9,3.6,q,1.4,'#6b4a35');for(const[a,b,r]of[[-.5,-1.25,.62],[.5,-1.2,.62],[0,-1.75,.7]])dot(X+a*q,y+b*q,r*q,mix(c,-.2));for(const[a,b,r]of[[-.6,-1.4,.5],[.36,-1.35,.5],[-.1,-1.95,.55]])dot(X+a*q,y+b*q,r*q,c);for(const[a,b,r]of[[-.7,-1.62,.24],[-.28,-2.15,.28],[.22,-1.6,.2]])dot(X+a*q,y+b*q,r*q,mix(c,.26))}
function head(X,y,s,h='#2b1b19'){dot(X,y,4.2,s);K.fillStyle=h;K.beginPath();K.arc(X,y-.6,4.4,Math.PI,0);K.fill()}
function win(X,y,w,h,lit){rr(X-1.2,y-1.2,w+2.4,h+2.4,1.4,'#fff6e2');K.fillStyle=lit?grad(X,y,X+w,y+h,'#fff3b8','#ffcf5c'):grad(X,y,X+w,y+h,'#d5f2fb','#6fb6d2');K.beginPath();K.roundRect(X,y,w,h,1);K.fill()}
// Sprites: small things are painted once at screen resolution and then stamped.
const SPR=new Map();let sprR=0;
function sprite(key,w,h,ox,oy,paint){const R=clamp(Math.ceil(S*(cv.width/cw||1)*4)/4,.5,5);if(R!==sprR){SPR.clear();sprR=R}let q=SPR.get(key);
  if(!q){if(SPR.size>500)SPR.clear();const c=document.createElement('canvas');c.width=Math.ceil(w*R);c.height=Math.ceil(h*R);const old=K;K=c.getContext('2d');K.setTransform(R,0,0,R,ox*R,oy*R);paint();K=old;q=c;SPR.set(key,q)}K.drawImage(q,-ox,-oy,q.width/R,q.height/R)}

// ---- vehicles, seen from above, front pointing along +x
function body(L,W,r,c){K.fillStyle=grad(0,-W/2,0,W/2,mix(c,.28),c,mix(c,-.06),mix(c,-.3));K.beginPath();K.roundRect(-L/2,-W/2,L,W,r);K.fill()}
function glass(X,y,w,h,r){K.fillStyle=grad(X,y,X+w,y+h,'#e9f8ff','#8fc8e0');K.beginPath();K.roundRect(X,y,w,h,r);K.fill()}
function vehicle0(m,c){const L={sedan:40,hatch:34,suv:43,van:46,bus:72,amb:48}[m];rr(-L/2+3,-9,L,22,7,'#0a1c2036');
  if(m==='bus'){body(L,25,5,c);rr(-L/2+3,-10,L-6,20,4,mix(c,.18));for(let i=0;i<6;i++)rr(-L/2+6+i*10.5,-12,7,2.4,1,'#8fc8e0'),rr(-L/2+6+i*10.5,9.6,7,2.4,1,'#8fc8e0');glass(L/2-6,-10,4,20,2);rr(-12,-6,14,12,2,mix(c,-.2));dot(L/2-1.2,-8,1.8,'#fff7c4');dot(L/2-1.2,8,1.8,'#fff7c4');return}
  if(m==='amb'){body(L,24,6,c);glass(L/2-10,-9,5,18,2.5);rr(-L/2+3,-10,L-16,20,3,'#ffffff');rr(-L/2+3,-2,L-16,4,0,'#e8432e');rr(-L/2+12,-8,4,16,1,'#e8432e');rr(-L/2+6,-2,16,4,1,'#e8432e');dot(L/2-14,-6,2.6,G?.rt%.5<.25?'#3a7bff':'#ff3b2a');dot(L/2-14,6,2.6,G?.rt%.5<.25?'#ff3b2a':'#3a7bff');return}
  const W=m==='suv'||m==='van'?24:22;body(L,W,m==='van'?6:m==='suv'?6:8,c);
  if(m==='sedan'){rr(L/2-12,-8,9,16,3,mix(c,.12));glass(L/2-17,-8,5,16,2.5);rr(-6,-8.5,13,17,4,mix(c,-.1));glass(-L/2+5,-7,4,14,2)}
  else if(m==='hatch'){glass(L/2-14,-8,5,16,2.5);rr(-9,-8.5,14,17,4,mix(c,-.1));glass(-L/2+3,-7,3,14,1.5)}
  else if(m==='suv'){glass(L/2-15,-9,5,18,2.5);rr(-12,-9.5,22,19,4,mix(c,-.12));line(mix(c,-.35),1.4,-9,-6,6,-6);line(mix(c,-.35),1.4,-9,6,6,6);glass(-L/2+3,-8,3,16,1.5)}
  else if(m==='van'){glass(L/2-9,-9,5,18,2.5);rr(-L/2+3,-10,L-14,20,4,mix(c,.14));for(let i=0;i<3;i++)rr(-L/2+8+i*9,-9.5,6,2,1,'#8fc8e0')}
  dot(L/2-16,-W/2-.6,1.7,mix(c,-.3));dot(L/2-16,W/2+.6,1.7,mix(c,-.3));dot(L/2-1.2,-W/2+3.5,1.7,'#fff7c4');dot(L/2-1.2,W/2-3.5,1.7,'#fff7c4')}
function carAt(c){if(c.st==='road'||c.st==='go'){const b=G.br[c.r],k=c.st==='go'?clamp((c.p+XR)/120,0,1)*7:0;return{x:c.p*c.e-c.e*c.len/2,y:laneY(b,c.e)+c.e*k,a:c.e>0?0:Math.PI}}
  if(c.st==='fi'||c.st==='fw')return at(FP[c.e].i,c.fd-c.len/2);if(c.st==='fo')return at(FP[c.e].o,c.fd-c.len/2);
  const f=G.ferry,k=f.cargo.indexOf(c.id);return{x:(CNW-34)*f.x,y:FY+(k?12:-12),a:c.e>0?0:Math.PI}}
function car(c){const q=carAt(c);if(G.br[0]?.tun&&c.r===0&&c.st==='road'&&Math.abs(q.x)<CNW+44)return;K.save();K.translate(q.x,q.y);K.rotate(q.a);
  if(c.st==='ff')K.scale(.82,.82);sprite('c'+c.model+c.col,c.len+12,34,c.len/2+6,17,()=>vehicle0(c.model,c.col));
  const L=c.len/2;if((c.mv??c.v)<30&&c.st!=='ff'){dot(-L+.5,-7,2.4,'#ff3b2a');dot(-L+.5,7,2.4,'#ff3b2a');dot(-L-1,-7,4.5,'#ff3b2a40');dot(-L-1,7,4.5,'#ff3b2a40')}
  if(c.type==='amb'){K.globalAlpha=.25+.2*Math.sin(G.rt*14);dot(L-14,0,18,G.rt%.5<.25?'#3a7bff':'#ff3b2a');K.globalAlpha=1}
  K.restore();if(c.beep>0){K.globalAlpha=clamp(c.beep*2,0,1);rr(q.x-17,q.y-34,34,16,8,'#fff');txt('Beep!',q.x,q.y-25.5,9,'#c42613');K.globalAlpha=1}}

// ---- boats, seen from above, bow pointing along +x
function hull(L,W,c,tip=.62){K.beginPath();K.moveTo(-L/2+4,-W/2);K.lineTo(L*(tip-.5),-W/2);K.quadraticCurveTo(L/2-2,-W/2*.7,L/2,0);K.quadraticCurveTo(L/2-2,W/2*.7,L*(tip-.5),W/2);K.lineTo(-L/2+4,W/2);K.quadraticCurveTo(-L/2,W/2,-L/2,W/2-4);K.lineTo(-L/2,-W/2+4);K.quadraticCurveTo(-L/2,-W/2,-L/2+4,-W/2);K.closePath();
  K.fillStyle=grad(0,-W/2,0,W/2,mix(c,.3),c,mix(c,-.08),mix(c,-.32));K.fill()}
function boat0(t,c,sl){const T=BT[t],L=T.len,W=T.w;K.save();K.translate(3,4);K.globalAlpha=.22;hull(L,W,'#0a1c22');K.restore();K.globalAlpha=1;
  if(t==='kayak'){hull(L,W,c,.55);oval(0,0,5,3,'#2b2433');head(0,0,'#cd9166','#3b2a22');return}
  if(t==='row'){hull(L,W,'#a8703f',.6);K.save();K.scale(.82,.75);hull(L,W,'#d9a86a',.6);K.restore();for(const X of[-6,4])rr(X,-W/2+2,3,W-4,1,'#8a5a30');head(-1,0,'#a86d47','#7d4727');return}
  if(t==='motor'){hull(L,W,c);K.save();K.scale(.86,.78);hull(L,W,mix(c,.5));K.restore();rr(-8,-W/2+3,16,W-6,4,'#fffaf0');glass(3,-W/2+4,4,W-8,2);rr(-L/2+2,-2,6,4,1,'#3b3446');line(mix(c,-.3),1.4,-L/2+6,-W/2+1,L*.2,-W/2+1);return}
  if(t==='sail'){hull(L,W,'#fffaf0');K.save();K.scale(.84,.74);hull(L,W,'#d9a86a');K.restore();rr(-L/2+4,-5,10,10,3,'#fffaf0');
    K.fillStyle=sl;K.beginPath();K.moveTo(4,0);K.quadraticCurveTo(-6,-9,-L/2+4,-3);K.lineTo(-L/2+5,1);K.quadraticCurveTo(-6,-3,4,1.5);K.closePath();K.fill();
    K.fillStyle=mix(sl,-.12);K.beginPath();K.moveTo(5,0);K.quadraticCurveTo(12,-6,L/2-4,0);K.quadraticCurveTo(12,-2,5,1.4);K.fill();dot(4,0,2.4,'#55606b');return}
  if(t==='yacht'){hull(L,W,'#fffaf0',.58);K.save();K.scale(.88,.8);hull(L,W,'#e8dcc4',.58);K.restore();rr(-L/2+10,-W/2+3,L*.52,W-6,6,'#fffaf0');rr(-L/2+16,-W/2+5,L*.3,W-10,5,'#f4f1ec');glass(L*.04,-W/2+5,5,W-10,2);rr(-L/2+12,-W/2+4,L*.4,2,1,'#2a5560');rr(-L/2+12,W/2-6,L*.4,2,1,'#2a5560');rr(-L/2+2,-3,8,6,2,c);return}
  if(t==='barge'){K.fillStyle=grad(0,-W/2,0,W/2,mix(c,.25),c,mix(c,-.3));K.beginPath();K.roundRect(-L/2,-W/2,L-10,W,5);K.lineTo(L/2,0);K.fill();K.beginPath();K.moveTo(L/2-12,-W/2);K.quadraticCurveTo(L/2,-W/2,L/2,0);K.quadraticCurveTo(L/2,W/2,L/2-12,W/2);K.fill();
    rr(-L/2+24,-W/2+3,L-40,W-6,3,mix(c,-.35));const cc=['#e8572e','#2f62e0','#f0a315','#3a9d5d','#c23a8e'];for(let i=0;i<4;i++)rr(-L/2+26+i*((L-44)/4),-W/2+4,(L-44)/4-3,W-8,2,cc[(i+c.length)%5]);
    rr(-L/2+3,-W/2+4,18,W-8,3,'#fffaf0');glass(-L/2+15,-W/2+6,4,W-12,2);rr(-L/2+5,-3,6,6,2,'#3b3446');return}
  if(t==='tall'){hull(L,W,'#7a4a2c',.6);K.save();K.scale(.9,.8);hull(L,W,'#c8955a',.6);K.restore();line('#5a3a22',2,L/2-2,0,L/2+16,0);rr(-L/2+2,-W/2+4,18,W-8,3,'#9a6a3c');
    for(const X of[-L*.22,L*.02,L*.24]){line('#3b2a22',2.2,X,-W/2-6,X,W/2+6);K.fillStyle='#fff6e4';K.beginPath();K.moveTo(X-1,-W/2-5);K.quadraticCurveTo(X-9,0,X-1,W/2+5);K.lineTo(X+2,W/2+5);K.quadraticCurveTo(X-4,0,X+2,-W/2-5);K.fill();dot(X,0,2.6,'#3b2a22')}
    K.fillStyle='#e8572e';poly('#e8572e',-L/2+4,0,-L/2-6,-4,-L/2-6,4);return}}
function boatAt(s){const y=s.d<0?-s.p+s.len/2:s.p-s.len/2,k=s.endP?clamp((s.p-s.len-s.endP)/40,0,1):0;return{x:laneX(s.d)*(1+k*.6),y,a:(s.d<0?-Math.PI/2:Math.PI/2)+(s.d<0?1:-1)*k*.5*Math.sign(laneX(s.d))}}
function boat(s){const q=boatAt(s),T=BT[s.type],mv=s.mv??s.v,fade=s.endP?clamp(1-(s.p-s.len-s.endP)/40,0,1):1;if(fade<=0)return;K.globalAlpha=fade;
  if(mv>8){const k=clamp(mv/60,0,1),L=s.len/2;K.save();K.translate(q.x,q.y);K.rotate(q.a);K.globalAlpha=.35*k;K.strokeStyle='#e9f8ff';K.lineWidth=2;K.beginPath();K.moveTo(-L+2,-T.w/2+2);K.lineTo(-L-26*k,-T.w/2-10*k);K.moveTo(-L+2,T.w/2-2);K.lineTo(-L-26*k,T.w/2+10*k);K.stroke();
    K.globalAlpha=.5*k*fade;K.beginPath();K.arc(L-2,0,T.w/2+2,-1,1);K.stroke();K.restore();K.globalAlpha=fade}
  K.save();K.translate(q.x,q.y);K.rotate(q.a+Math.sin(s.bob*1.7)*.025);sprite('b'+s.type+s.col+s.sail,s.len+40,T.w+30,s.len/2+20,T.w/2+15,()=>boat0(s.type,s.col,s.sail));
  if(s.type==='kayak'){const k=Math.sin(G.rt*5+s.id);line('#55606b',1.6,-2+k*3,-11,2-k*3,11);dot(-2+k*3,-11,2,'#f0a315');dot(2-k*3,11,2,'#f0a315')}
  if(s.type==='row'){const k=Math.sin(G.rt*3+s.id)*4;line('#8a5a30',1.6,-1,-6,-1+k,-17);line('#8a5a30',1.6,-1,6,-1+k,17)}K.restore();K.globalAlpha=1;
  if(s.beep>0){K.globalAlpha=clamp(s.beep*2,0,1);rr(q.x-20,q.y-14,40,16,8,'#fff');txt('Toot!',q.x,q.y-5.5,9,'#14596a');K.globalAlpha=1}}
function duck(X,y,f,k){K.save();K.translate(X,y);K.scale(k*1.7,k*1.7);oval(1,3,7,3,'#0a1c2030');const b=Math.sin(f)*1;oval(0,b*.3,7,4.6,k<1?'#c9b48a':'#8a6a3c');oval(-2,b*.3,4,3,k<1?'#b8a070':'#6e5230');dot(5.5,-1+b*.3,3,k<1?'#c9b48a':'#2f6b3a');poly('#f0a315',8,-1.5,11,-.8,8,0);K.restore()}
// ---- the town around the canal. Houses belong to the nearest road and appear when its bridge opens.
const GRASS='#79ab5b',WATER='#3e9ab4',QUAY='#cdbf9f',PAVE='#ebe2cf',ASP='#4b4955',EDGE='#6f6a76';
const HOUSES=[],TREES=[];{let s=5;const r=()=>(s=(s*9301+49297)%233280)/233280;
  const pal=['#e8b84a','#7fa7c9','#e98f7a','#efe6d6','#9cc48a','#d97a5a','#c7a3d6','#f2d49b','#e6c3a0'],roof=['#a8412c','#3f4a66','#6e4569','#2f5a52','#8a5236'];
  const ni=y=>{let b=0;for(let i=1;i<BY.length;i++)if(Math.abs(y-BY[i])<Math.abs(y-BY[b]))b=i;return b};
  for(const sd of[-1,1])for(let y=-1050;y<1300;){const h=24+Math.floor(r()*14),yc=y+h/2;if(!BY.some(by=>Math.abs(yc-by)<RW+24)&&!(sd>0&&yc>LK0-80&&yc<LK1+80))HOUSES.push({x0:sd*108,w:sd*(38+r()*12),y0:y+1.5,h:h-3,c:pal[Math.floor(r()*9)],rf:roof[Math.floor(r()*5)],i:ni(yc),k:HOUSES.length});y+=h}
  for(let i=0;i<BY.length;i++)for(const sy of[-1,1])for(const sd of[-1,1])for(let x=110;x<940;){const w=24+Math.floor(r()*16);if(x>150||r()<.5)HOUSES.push({x0:sd*x,w:sd*(w-3),y0:sy<0?BY[i]-RW-9-28:BY[i]+RW+9,h:28,c:pal[Math.floor(r()*9)],rf:roof[Math.floor(r()*5)],i,k:HOUSES.length});x+=w+(r()<.15?30:0)}
  for(let i=0;i<1100;i++){const X=(r()<.5?-1:1)*(112+r()*900),Y=-1400+r()*2900;TREES.push([X,Y,9+r()*8,Math.floor(r()*3),ni(Y)])}}
const TC=['#4d8033','#5e9440','#3f6f2c'];
const ferryCut=(x0,x1,y0,y1)=>!!G.ferry&&y1>FY-26&&y0<-RW&&Math.min(Math.abs(x0),Math.abs(x1))<290;
function houseOn(h){return G.br.length>h.i&&!ferryCut(h.x0,h.x0+h.w,h.y0,h.y0+h.h)}
function house(h,lit){const x=Math.min(h.x0,h.x0+h.w),w=Math.abs(h.w),q=G.br[h.i]?pop(G.br[h.i].o*1.3-((h.k*7)%10)/30):1;if(q<.05)return;K.save();K.translate(x+w/2,h.y0+h.h/2);K.scale(q,q);
  rr(-w/2+3,-h.h/2+3,w,h.h,3,'#0a1c2030');rr(-w/2,-h.h/2,w,h.h,3,h.c);const v=Math.abs(h.w)>h.h;K.fillStyle=mix(h.rf,.1);K.beginPath();if(v){K.moveTo(-w/2,-h.h/2);K.lineTo(w/2,-h.h/2);K.lineTo(w/2-6,0);K.lineTo(-w/2+6,0)}else{K.moveTo(-w/2,-h.h/2);K.lineTo(0,-h.h/2+6);K.lineTo(0,h.h/2-6);K.lineTo(-w/2,h.h/2)}K.closePath();K.fill();
  K.fillStyle=h.rf;K.beginPath();if(v){K.moveTo(-w/2,h.h/2);K.lineTo(w/2,h.h/2);K.lineTo(w/2-6,0);K.lineTo(-w/2+6,0)}else{K.moveTo(w/2,-h.h/2);K.lineTo(0,-h.h/2+6);K.lineTo(0,h.h/2-6);K.lineTo(w/2,h.h/2)}K.closePath();K.fill();
  if(lit)for(const[a,b]of v?[[-w/4,-h.h/4],[w/4,h.h/4]]:[[-w/4,h.h/4],[w/4,-h.h/4]])if((h.k+a)%3>0)dot(a,b,2.2,'#ffd77a');K.restore()}
function clearAt(X,Y){if(Math.abs(X)<112)return false;for(const b of G.br)if(Math.abs(Y-b.y)<RW+16)return false;if(G.ferry&&Y<0&&Y>FY-30&&Math.abs(X)<290)return false;return true}
const night=()=>{const h=hour();if(LK().lit)return Math.max(.75,h>18.6?clamp((h-18.6)/1.2,0,1):0);return h>18.6?clamp((h-18.6)/1.2,0,1):h<6.6?clamp((6.6-h)/.6,0,1):0};
function ground(X0,Y0,X1,Y1){const lk=LK();K.fillStyle=lk.g;K.fillRect(X0,Y0,X1-X0,Y1-Y0);const vis=(X,Y,m=60)=>X>X0-m&&X<X1+m&&Y>Y0-m&&Y<Y1+m,lit=night()>.4;
  // little parks between the streets
  for(const[a,b,w,h]of[[150,-250,200,120],[-380,170,210,120],[170,420,180,140],[-360,-520,220,130],[200,-760,200,120],[-330,760,190,130]])if(vis(a+w/2,b+h/2,w))rr(a,b,w,h,24,lk.p);
  for(const h of HOUSES)if(houseOn(h)&&vis(h.x0,h.y0,90))house(h,lit);
  for(const[X,Y,q,k,i]of TREES)if(vis(X,Y,30)&&clearAt(X,Y)&&!HOUSES.some(h=>houseOn(h)&&X>Math.min(h.x0,h.x0+h.w)-8&&X<Math.max(h.x0,h.x0+h.w)+8&&Y>h.y0-4&&Y<h.y0+h.h+14))tree(X,Y,q,lk.t[k]);
  // the canal, its stone quays and the towpaths
  for(const s of[-1,1]){rr(s<0?-106:CNW+12,Y0,106-CNW-12,Y1-Y0,0,PAVE);K.fillStyle='#d9ceb6';for(let y=Math.floor(Y0/24)*24;y<Y1;y+=24)K.fillRect(s<0?-106:CNW+12,y,106-CNW-12,1.2);rr(s<0?-CNW-12:CNW,Y0,12,Y1-Y0,0,QUAY);rr(s<0?-CNW-2:CNW,Y0,2,Y1-Y0,0,'#9c8d6e');
    for(let y=Math.floor(Y0/28)*28;y<Y1;y+=28)K.fillRect(s<0?-CNW-12:CNW,y,12,1.4);for(let y=Math.floor(Y0/90)*90+30;y<Y1;y+=90)dot(s*(CNW+7),y,2.6,'#55606b')}
  K.fillStyle=grad(-CNW,0,CNW,0,lk.w[0],lk.w[1],lk.w[2],lk.w[1],lk.w[0]);K.fillRect(-CNW,Y0,CNW*2,Y1-Y0);
  // moorings where boats tie up between the bridges
  for(const b of G.br)for(const d of[-1,1]){const y=b.y-d*215,X=laneX(d)>0?CNW:-CNW,s=Math.sign(X);if(!vis(0,y,120))continue;rr(s>0?X-16:X,y-36,16,72,2,'#8a6a4a');for(let i=0;i<8;i++)rr(s>0?X-16:X,y-36+i*9,16,1.4,0,'#6e5236');
    for(const[k,t]of[[-1,'row'],[1,'kayak']]){K.save();K.translate(X-s*24,y+k*22);K.rotate(Math.PI/2);boat0(t,t==='kayak'?'#e8572e':'#fff');K.restore()}}
  for(const b of G.br)road(b,1);if(G.build?.k==='bridge')road({y:BY[G.br.length],i:G.br.length},clamp(G.build.t/BUILDT,0,1));
  if(G.ferry){for(const e of[1,-1]){stroke(FP[e].i,26,EDGE);stroke(FP[e].o,26,EDGE)}for(const e of[1,-1]){stroke(FP[e].i,22,ASP);stroke(FP[e].o,22,ASP)}for(const s of[-1,1]){rr(s<0?-FX-50:CNW-2,FY-17,FX+52-CNW,34,4,'#b9ad93');rr(s<0?-FX-48:CNW,FY-15,FX+48-CNW,30,3,'#d7ccb3');for(let i=0;i<4;i++)rr(s*(CNW+6+i*9)-1.5,FY-15,3,30,0,'#c4b89d')}}}
function road(b,q){const y=b.y,lo=-2000,hi=2000;if(q<1){K.globalAlpha=.6;rr(lo,y-RW-7,hi-lo,RW*2+14,0,'#b99b6c');K.globalAlpha=1;for(const s of[-1,1]){const w=(hi-CNW)*q;rr(s<0?-CNW-w:CNW,y-RW,w,RW*2,0,ASP)}return}
  for(const s of[-1,1])rr(s<0?lo:CNW,y-RW-8,s<0?-CNW-lo:hi-CNW,RW*2+16,0,PAVE);for(const s of[-1,1]){const X0=s<0?lo:CNW,W=s<0?-CNW-lo:hi-CNW;rr(X0,y-RW,W,RW*2,0,ASP);K.fillStyle='#ffffff0b';for(let i=0;i<120;i++)K.fillRect(X0+(i*137.5%W),y-RW+(i*41.3%(RW*2)),2,2)}
  for(const s of[-1,1]){stroke([[s*CNW,y],[s*(CNW+120),y]],2.4,'#f0c24a');stroke([[s*(CNW+120),y],[s*2000,y]],2.4,'#fff4dc90',[18,16])}
  stroke([[STOP+1,y+1],[STOP+1,y+RW-2]],3.4,'#fff4dc');stroke([[-STOP-1,y-RW+2],[-STOP-1,y-1]],3.4,'#fff4dc');
  for(let i=0;i<5;i++){rr(STOP-30-i*0,y+3+i*4.6,18,2.6,1,'#fff4dc60');rr(-STOP+12,y-RW+3+i*4.6,18,2.6,1,'#fff4dc60')}
  for(const s of[-1,1])for(const t of[-1,1])rr(s<0?-CNW-12:CNW-4,y+t*(RW+4)-(t<0?10:0),16,10,2,'#8f8470')}
// ---- the bridges themselves
function bridge(b){const y=b.y,k=pop(b.o),th=b.a*1.33,lp=LEAF*Math.cos(th),hgt=LEAF*Math.sin(th),c=BCOL[b.i],lit=night();K.save();K.translate(0,y);K.scale(k,k);
  // the deck's shadow on the water, and each leaf's shadow once it lifts
  K.globalAlpha=.25*(1-b.a);rr(-CNW,RW+6,CNW*2,10,0,'#0a1c22');K.globalAlpha=1;
  for(const s of[-1,1]){const x0=s*CNW,x1=s*(CNW-lp),w=RW+5,lo=Math.min(x0,x1),wd=Math.abs(x1-x0);
    // a lifted leaf casts its shadow down and to the right, onto the water
    if(b.a>0){const dx=hgt*.26,dy=hgt*.38;K.globalAlpha=.2*Math.min(1,b.a*3);poly('#0a1c22',x0,-w,x1,-w,x1+dx,-w+dy,x1+dx,w+dy,x0+dx,w+dy,x0,w);K.globalAlpha=1}
    // the leaf: it shortens as it lifts toward you, gets lighter at the tip, and its tip shows the steel underneath
    const gw=1+.1*Math.sin(th);K.save();K.translate(x0,0);K.scale(1,gw);K.translate(-x0,0);
    rr(lo,-w-2,wd,w*2+4,2,mix('#8f99a6',-.2+.3*b.a));K.fillStyle=grad(x0,0,x1,0,ASP,mix(ASP,.3*b.a));K.fillRect(lo,-w+2,wd,w*2-4);
    if(lp>6){stroke([[x0,0],[x1+s*2,0]],2.2,'#f0c24a');rr(lo,-w-2,wd,3.4,1,c);rr(lo,w-1.4,wd,3.4,1,c);for(let X=x0-s*6;s<0?X<x1-4:X>x1+4;X-=s*12){dot(X,-w,1.4,'#fff6e4');dot(X,w,1.4,'#fff6e4')}}
    if(b.a>.04){const tk=Math.min(11,hgt*.18);rr(x1-(s<0?0:tk),-w-2,tk,w*2+4,1,'#2b3440');for(let i=0;i<6;i++)rr(x1-(s<0?0:tk),-w+i*((2*w)/6),tk,(2*w)/12,0,i%2?'#e8432e':'#fff')}K.restore()}
  // posts at the four corners, with the bridge house on one of them
  for(const s of[-1,1])for(const t of[-1,1]){rr(s*(CNW+6)-6,t*(RW+12)-6,12,12,3,'#6f7884');dot(s*(CNW+6),t*(RW+12),3,b.g>0&&G.rt%1<.5?'#ff3b2a':'#3a2228');if(b.g>0)dot(s*(CNW+6),t*(RW+12),7,'#ff3b2a30')}
  // signals for boats: green when the bridge is all the way up
  const ok=b.tun||b.a>=.98&&b.want==='up';for(const[X,Y]of[[CNW-6,RW+22],[-CNW+6,-RW-22]]){rr(X-5,Y-9,10,18,4,'#24303a');dot(X,Y-4,3,ok?'#3a2a2a':'#ff4a3a');dot(X,Y+4,3,ok?'#4fd08a':'#23402f')}
  // gates: the arm swings across the lane as the bridge gets ready to lift
  for(const e of[1,-1]){const X=-e*(-STOP-4),Y0=e*(RW+5),L=(RW-2)*b.g+5;rr(X-3,Y0-3,6,6,2,'#3f3650');K.save();K.translate(X,Y0);K.fillStyle='#fff';K.fillRect(-1.6,e>0?-L:0,3.2,L);for(let i=0;i<L/7;i++)K.fillStyle='#e8432e',K.fillRect(-1.6,e>0?-L+i*7:i*7,3.2,3.5);K.restore()}
  // the bridge house
  {const X=HUTX,Y=HUTY,R=14;rr(X-R+3,Y-R+4,R*2,R*2,4,'#0a1c2038');rr(X-R,Y-R,R*2,R*2,4,'#efe6d6');for(let i=0;i<4;i++)rr(X-R+3+i*6.5,Y+R-4,4,3,1,lit?'#ffd77a':'#8fc8e0');
    for(const[p,c2]of[[[X-R+2,Y-R+2,X+R-2,Y-R+2],mix(c,.2)],[[X+R-2,Y-R+2,X+R-2,Y+R-6],mix(c,-.05)],[[X+R-2,Y+R-6,X-R+2,Y+R-6],mix(c,-.25)],[[X-R+2,Y+R-6,X-R+2,Y-R+2],c]])poly(c2,p[0],p[1],p[2],p[3],X,Y-2);dot(X,Y-2,2.6,'#fff6e4');
    if(b.lv>1){dot(X+18,Y-14,8,'#12303a');dot(X+18,Y-14,6.5,'#ffc93c');txt(String(b.lv),X+18,Y-13.5,8.5,'#12303a')}
    if(b.auto){dot(X-18,Y-14,8,'#12303a');dot(X-18,Y-14,6.5,'#30b158');head(X-18,Y-13,'#f7d3b3','#7d4727')}if(lit)dot(X,Y,24,'#ffd77a22')}
  if(b.tun){const q=pop(b.to??9);K.save();K.scale(1,q);for(const s of[-1,1]){rr(s*(CNW+46)-(s<0?0:30),-RW-10,30,RW*2+20,6,'#8f8470');K.fillStyle='#1d1a22';K.beginPath();K.ellipse(s*(CNW+46),0,12,RW+2,0,s<0?-Math.PI/2:Math.PI/2,s<0?Math.PI/2:Math.PI*1.5);K.fill()}K.restore();txt('TUNNEL',-CNW-90,-RW-18,9,'#fff4dc',800)}
  K.restore()}
function building(){const k=G.build?.k;if(k!=='bridge')return;const y=BY[G.br.length],q=G.build.t/BUILDT;K.strokeStyle='#ffc93c';K.lineWidth=3;K.setLineDash([7,6]);K.lineDashOffset=-G.rt*18;K.strokeRect(-CNW-14,y-RW-12,CNW*2+28,RW*2+24);K.setLineDash([]);
  for(const s of[-1,1]){rr(s*(CNW+20)-4,y-70,8,70,2,'#f0a315');line('#f0a315',3,s*(CNW+20),y-70,s*(CNW-30*q),y-70);line('#55606b',1,s*(CNW-30*q),y-70,s*(CNW-30*q),y-30)}
  for(let i=0;i<4;i++){const X=-50+i*33;poly('#f08a1d',X-6,y+10,X+6,y+10,X,y-6);rr(X-7,y+8,14,3,1,'#fff')}}
function lockArt(){const L=G.lock;if(!L)return;const k=pop(L.o);K.save();K.translate(LB,LOCKY);K.scale(k,k);K.translate(-LB,-LOCKY);
  rr(-6,LK0-40,12,LK1-LK0+80,4,QUAY);rr(-6,LK0-40,2,LK1-LK0+80,1,'#9c8d6e');K.fillStyle=mix(WATER,.12*L.lvl);K.fillRect(6,LK0,CNW-6,LK1-LK0);K.globalAlpha=.25*L.lvl;K.fillStyle='#ffffff';for(let i=0;i<6;i++)K.fillRect(8,LK0+12+i*30+Math.sin(G.rt*2+i)*4,CNW-10,1.5);K.globalAlpha=1;
  for(const[Y,open,dir]of[[LK1,L.st==='fill',-1],[LK0,L.st==='out',1]]){const a=open?1.35:.42;for(const s of[0,1]){const X=s?CNW:6;K.save();K.translate(X,Y);K.rotate((s?-1:1)*dir*a);rr(s?-30:0,-3,30,6,2,'#6e4a2c');rr(s?-30:0,-3,30,2,1,'#9a6a3c');K.restore()}rr(4,Y-4,4,8,1,'#55606b');rr(CNW-2,Y-4,4,8,1,'#55606b')}
  const X=98,Y=LOCKY,a=20,h2=28;rr(X-a+3,Y-h2+4,a*2,h2*2,5,'#0a1c2030');rr(X-a,Y-h2,a*2,h2*2,5,'#efe6d6');for(const[p,c2]of[[[X-a+2,Y-h2+2,X+a-2,Y-h2+2],'#4d8a7c'],[[X+a-2,Y-h2+2,X+a-2,Y+h2-2],'#2f5a52'],[[X+a-2,Y+h2-2,X-a+2,Y+h2-2],'#244a43'],[[X-a+2,Y+h2-2,X-a+2,Y-h2+2],'#3e7266']])poly(c2,p[0],p[1],p[2],p[3],X,Y);
  const s=L.st==='fill'?(L.n?`${L.n} in · tap`:'Sea lock'):L.st==='up'?'Rising':L.st==='out'?'Out you go':'Emptying';rr(X-34,Y+38,68,18,9,'#12303a');txt(s,X,Y+47.5,9.5,'#fff',800);K.restore()}
function ferryArt(){const f=G.ferry;if(!f)return;const k=pop(f.o),X=(CNW-34)*f.x;K.save();K.translate(X,FY);K.scale(k,k);rr(-30,-23,64,50,8,'#0a1c2030');rr(-32,-26,64,52,8,'#fffaf0');rr(-28,-22,56,44,5,'#c9d1d8');rr(-32,-26,64,5,3,'#e8572e');rr(-32,21,64,5,3,'#e8572e');
  for(const X2 of[-30,26])rr(X2,-20,4,40,1,'#8f99a6');rr(-6,-34,12,10,2,'#2f62e0');glass(-4,-32,8,4,1);K.restore();
  if(f.st==='go'){K.globalAlpha=.4;K.strokeStyle='#e9f8ff';K.lineWidth=2;const d=Math.sign(-f.s)||1;K.beginPath();K.moveTo(X-d*34,FY-24);K.lineTo(X-d*50,FY-30);K.moveTo(X-d*34,FY+24);K.lineTo(X-d*50,FY+30);K.stroke();K.globalAlpha=1}}
// ---- layers: scenery that isn't changing is kept as one picture
const LAY={};function layer(name,key,paint){const L=LAY[name]??={c:document.createElement('canvas')};if(L.key!==key){if(L.last!==key){L.last=key;return paint()}L.key=key;if(L.c.width!==cv.width||L.c.height!==cv.height){L.c.width=cv.width;L.c.height=cv.height}const old=K,m=K.getTransform();K=L.c.getContext('2d');K.setTransform(1,0,0,1,0,0);K.clearRect(0,0,L.c.width,L.c.height);K.setTransform(m);paint();K=old}
  K.save();K.setTransform(1,0,0,1,0,0);K.drawImage(L.c,0,0);K.restore()}
function ripples(Y0,Y1){if(calm)return;const H=Y1-Y0+80;K.strokeStyle='#e9f8ff';K.lineWidth=1.6;K.lineCap='round';for(let i=0;i<46;i++){const X=-CNW+8+(i*37.7)%(CNW*2-16),Y=Y0-40+((i*131.3+G.rt*(8+i%5*3)*(i%2?1:-1))%H+H)%H,a=.12+.1*Math.sin(G.rt*1.3+i);K.globalAlpha=a;K.beginPath();K.moveTo(X-6,Y);K.quadraticCurveTo(X,Y-2.4,X+6,Y);K.stroke()}K.globalAlpha=1}
function render(){const d=cv.width/cw||1,lk=LK();K.setTransform(1,0,0,1,0,0);K.fillStyle=lk.g;K.fillRect(0,0,cv.width,cv.height);
  K.setTransform(S*d,0,0,S*d,(cw/2-cx*S)*d,(padT+(ch-padT-padB)/2-cy*S)*d);const[X0,Y0]=world(0,0),[X1,Y1]=world(cw,ch),lit=night();
  const still=G.build||G.br.some(b=>b.o<2.2)||G.lock&&G.lock.o<1||G.ferry&&G.ferry.o<1?G.rt:0;
  layer('back',[cw,ch,cv.width,S.toFixed(4),cx.toFixed(2),cy.toFixed(2),G.br.length,!!G.ferry,still,lit>.4,lk.n].join(),()=>ground(X0,Y0,X1,Y1));
  ripples(Y0,Y1);lockArt();for(const s of G.boats)boat(s);
  if(G.ducks){const q=G.ducks;for(let i=4;i>=0;i--)duck(q.x-(i?10+i*13:0),q.y+(i%2?6:-4)*(i?1:0),q.f+i,i?.62:1)}
  for(const b of G.br)bridge(b);building();ferryArt();for(const c of G.cars)if(c.st!=='ff')car(c);for(const c of G.cars)if(c.st==='ff')car(c);
  // a night sky settles over the town after the evening rush, and the lamps come on
  if(lit){K.save();K.setTransform(1,0,0,1,0,0);K.fillStyle=`rgba(10,22,64,${.55*lit})`;K.fillRect(0,0,cv.width,cv.height);K.restore();K.globalCompositeOperation='lighter';
    const glow=(X,Y,r,a)=>{const g=K.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(255,214,140,${a})`);g.addColorStop(1,'rgba(255,214,140,0)');K.fillStyle=g;K.fillRect(X-r,Y-r,r*2,r*2)};for(const s of[-1,1])for(let y=Math.floor(Y0/90)*90+30;y<Y1;y+=180){glow(s*(CNW+7),y,34,.22*lit);dot(s*(CNW+7),y,2.2,`rgba(255,240,200,${lit})`)}
    for(const b of G.br){glow(HUTX,b.y+HUTY,34,.2*lit);for(const s of[-1,1])oval(s*(CNW+6),b.y,20,46,`rgba(255,120,90,${b.g>0?.12*lit:0})`)}
    for(const c of G.cars){if(c.st!=='road')continue;const q=carAt(c);K.save();K.translate(q.x,q.y);K.rotate(q.a);K.fillStyle=`rgba(255,236,170,${.08*lit})`;K.beginPath();K.moveTo(c.len/2,-6);K.lineTo(c.len/2+48,-15);K.quadraticCurveTo(c.len/2+56,0,c.len/2+48,15);K.lineTo(c.len/2,6);K.fill();K.restore()}
    for(const s of G.boats){const q=boatAt(s);dot(q.x,q.y,3,`rgba(255,240,200,${.7*lit})`);oval(q.x,q.y,16,16,`rgba(255,220,150,${.06*lit})`)}K.globalCompositeOperation='source-over'}
  const h=hour();if(h<7.2&&!lit||h>16.6&&h<18.6){K.save();K.setTransform(1,0,0,1,0,0);K.fillStyle=h<12?`rgba(255,150,170,${.12*(1-(h-6)/1.2)})`:`rgba(255,160,60,${.14*clamp((h-16.6)/1.4,0,1)})`;K.fillRect(0,0,cv.width,cv.height);K.restore()}
  for(const b of G.bits)dot(b.x,b.y,b.r*b.t,b.c);
  for(const f of G.fl){const k=f.t/1.3;K.globalAlpha=1-k*k;txt(f.s,f.x,f.y-k*34,f.big?20:14,'#fff',900);K.globalAlpha=(1-k*k)*.95;txt(f.s,f.x,f.y-k*34,f.big?18:12.5,f.c,900);K.globalAlpha=1}
  const les=lesson();if(les?.k==='raise'){const r=72+Math.sin(G.rt*5)*5,y=les.br.y;K.strokeStyle='#ffc93c';K.lineWidth=5;K.beginPath();K.arc(0,y,r,0,7);K.stroke();poly('#ffc93c',0,y-r-4,-13,y-r-24,13,y-r-24)}
  if(G.pop){const b=G.pop;K.strokeStyle='#fff';K.lineWidth=3;K.setLineDash([6,5]);K.strokeRect(HUTX-26,b.y+HUTY-24,52,46);K.setLineDash([])}
  // what the camera can't see: lines waiting beyond the edges of the screen
  K.setTransform(d,0,0,d,0,0);if(lk.bit&&!calm){K.fillStyle=lk.bit;for(let i=0;i<40;i++){const v=18+i*7%26,Y=(G.rt*v+i*137)%(ch+20)-10,X=(i*89+Math.sin(G.rt*.7+i)*22)%cw,q=1.6+i%3;K.globalAlpha=.55+i%4*.1;K.beginPath();K.ellipse((X+cw)%cw,Y,q*1.3,lk===LOOKS.autumn?q*.7:q*1.3,G.rt+i,0,7);K.fill()}K.globalAlpha=1}const pill=(s,X,Y,hot)=>{K.font=`800 13px ${FONT}`;const w=K.measureText(s).width+20;rr(clamp(X-w/2,6,cw-w-6),Y-12,w,24,12,hot?'#e8572eee':'#fbfdfbee');txt(s,clamp(X,w/2+6,cw-w/2-6),Y+.5,13,hot?'#fff':'#c42613',800)};
  if(G.mode!=='title'){const[lx]=world(0,0),[rx]=world(cw,0);for(const b of G.br){if(b.o<1||b.tun)continue;for(const e of[1,-1]){const n=(G.blog[b.i+'_'+e]?.length||0)+G.cars.filter(c=>c.r===b.i&&c.e===e&&c.st==='road'&&(e>0?c.p*e<lx:c.p*e>rx)&&(c.mv??c.v)<60).length;if(!n)continue;const[,sy]=scr(0,laneY(b,e));if(sy<padT+10||sy>ch-padB-10)continue;pill(e>0?n+' ›':'‹ '+n,e>0?24:cw-24,sy,n>=6)}}
    const[,ty]=world(0,padT),[,by]=world(0,ch-padB);for(const dd of[-1,1]){const n=G.bwait[dd]+G.boats.filter(s=>s.d===dd&&(dd>0?s.p<ty:-s.p>by)&&(s.mv??s.v)<10).length;if(!n)continue;const[sx]=scr(laneX(dd),0);pill(dd>0?'↓ '+n:'↑ '+n,sx,dd>0?padT+16:ch-padB-18,n>=3)}}}

// ---- the HUD and sheets
let shown=0;const was={},putd=(k,v,f)=>{if(was[k]!==v){was[k]=v;f(v)}};
function hud(){const on=!G.demo&&G.mode!=='over';putd('hud',on,v=>$('hud').classList.toggle('off',!v));putd('clk',on&&G.mode==='play',v=>$('clk').classList.toggle('off',!v));putd('title',!!G.demo,v=>$('title').classList.toggle('off',!v));putd('bg',LK().bg,v=>{document.body.style.background=v});if(!on)return;
  {const d=G.cash-shown;if(d<0||d>3000||calm)shown=G.cash;else if(d>0){shown+=Math.max(.2,d*.16);if(shown>G.cash)shown=G.cash}if(d>=10&&!was.pump){was.pump=1;const e=$('score');e.classList.remove('pump');void e.offsetWidth;e.classList.add('pump')}if(d<1)was.pump=0;putd('score','$'+Math.floor(shown).toLocaleString('en-US'),v=>$('score').textContent=v)}
  putd('day',G.day,v=>$('day').textContent=v);putd('ring',Math.round(clamp(G.clock/DAYLEN,0,1)*200)/2,v=>$('ring').style.strokeDashoffset=100-v);
  putd('pr',Math.round(G.road*200)/200,v=>$('pr').style.transform=`scaleX(${v})`);putd('pw',Math.round(G.water*200)/200,v=>$('pw').style.transform=`scaleX(${v})`);putd('lr',G.road<.3,v=>$('mr').classList.toggle('low',v));putd('lw',G.water<.3,v=>$('mw').classList.toggle('low',v));
  const h=hour();putd('time',fmt(h),v=>$('time').textContent=v);putd('phase',phase(h),v=>$('phase').textContent=v);putd('worry',G.mode==='play'?(Math.min(G.road,G.water)<.25?.6:0):0,v=>$('worry').style.opacity=v);
  const sp=$('spark'),q=sp.getContext('2d'),W=sp.width,H=sp.height,mx=Math.round((h-6)/14*W);putd('spark',mx,()=>{q.clearRect(0,0,W,H);for(const[f,c,m]of[[carCurve,'#d68a00',1.3],[boatCurve,'#00838a',1.3]]){const yv=hh=>H-4-f(hh)/m*(H-10);q.beginPath();for(let i=0;i<=48;i++)q.lineTo(i/48*W,yv(6+14*i/48));q.strokeStyle=c;q.lineWidth=3;q.stroke()}q.fillStyle='#12303a';q.fillRect(mx-2,0,4,H)});
  const b=G.mode==='play'?G.ban:null;putd('note',b?b.a+b.b:'',()=>{if(b){$('nt').textContent=b.a;$('nb').textContent=b.b}$('note').className=b?'on '+(b.k||''):''});
  putd('row',on&&(G.mode==='play'||G.mode==='paused'),v=>$('row').classList.toggle('off',!v));
  {const g=G.goal,s=g?'Goal: '+GOALK[g.k].s(g,Math.min(g.n,Math.floor(GOALK[g.k].val()))):'',st=g?g.done?'done':g.miss?'miss':'':'';putd('gt',s,v=>$('gt').textContent=v);putd('gr',g?g.done?'✓ $'+g.r:g.miss?'Missed':'$'+g.r:'',v=>$('gr').textContent=v);putd('gs',st+(g?'':' none'),v=>$('goal').className='pill '+v)}
  if(G.pop)placePop()}
const card=$('card'),ov=$('ov');
const I={share:'<svg viewBox="0 0 24 24"><path d="M12 3.5v11M8 7.5l4-4 4 4M8.5 10.5H6v10h12v-10h-2.5"/></svg>',dev:'<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/></svg>',
  tick:'<svg viewBox="0 0 18 16" style="width:18px;color:var(--ok);stroke-width:2.8"><path d="m2 8.5 4.5 4.5L16 3"/></svg>',go:'<svg viewBox="0 0 9 16"><path d="M1.5 1.5 7.5 8l-6 6.5"/></svg>',heart:'<svg viewBox="0 0 24 24"><path d="M12 20C6 15.5 3.5 12.4 3.5 9a4 4 0 0 1 8.5-2.4A4 4 0 0 1 20.5 9c0 3.4-2.5 6.5-8.5 11z"/></svg>',
  time:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',snd:'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5zM17 9a4.5 4.5 0 0 1 0 6"/></svg>',help:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.3a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7M12 16.5v.2"/></svg>',
  bridge:'<svg viewBox="0 0 24 24"><path d="M2.5 16h5l2-8M21.5 16h-5l-2-8M2.5 19.5h19"/></svg>',boat:'<svg viewBox="0 0 24 24"><path d="M3.5 15.5h17l-2.5 4h-12zM11.5 4v11.5M11.5 5l6 8h-6"/></svg>',build:'<svg viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10zM10 20v-6h4v6"/></svg>',arcade:'<svg viewBox="0 0 24 24"><path d="M4 9.5h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM7.5 14.5h3M9 13v3M15 13.5v.1M17 15.5v.1M8 9.5 12 5l4 4.5"/></svg>',look:'<svg viewBox="0 0 24 24"><path d="M12 3.5s6.5 6.3 6.5 11a6.5 6.5 0 0 1-13 0c0-4.7 6.5-11 6.5-11z"/></svg>',duck:'<svg viewBox="0 0 24 24"><path d="M4 14c0 3 3 5 8 5s8-2 8-6c-2 1-4 1-6 0 1-1 2-3 1-5-1-1.5-4-1.5-5 .5-.5 1 0 2 .5 3-2 1-5 1-6.5 2.5z"/></svg>'};
const ico=(c,k)=>`<span class="ico" style="background:${c};flex:none">${I[k]}</span>`;
function icon(k){const c=document.createElement('canvas');c.width=c.height=132;const old=K;K=c.getContext('2d');K.translate(66,104);K.scale(1.15,1.15);ICON[k]();K=old;return c}
const water=(X,Y,w,h)=>{rr(X,Y,w,h,8,WATER);K.globalAlpha=.3;for(let i=0;i<3;i++)rr(X+8+i*14,Y+10+i*16,14,2,1,'#fff');K.globalAlpha=1};
const ICON={
  bridge(){water(-16,-92,32,96);for(const s of[-1,1]){rr(s<0?-44:16,-52,28,22,2,ASP);K.save();K.translate(s*16,-41);K.scale(1,1.08);rr(s<0?0:-10,-13,10,26,2,'#2b3440');for(let i=0;i<4;i++)rr(s<0?0:-10,-13+i*6.5,10,3.2,0,i%2?'#e8432e':'#fff');K.restore()}rr(26,-76,16,14,3,'#efe6d6');poly('#e8572e',24,-76,44,-76,34,-86)},
  lights(){rr(-3,-40,6,40,2,'#55606b');rr(-18,-92,36,56,8,'#24303a');dot(0,-80,8,'#ff4a3a');dot(0,-60,8,'#3a2a2a');dot(0,-46,6,'#23402f');rr(14,-84,30,20,6,'#12303a');txt('12',29,-73.5,12,'#ffc93c')},
  radio(){rr(-30,-26,34,26,3,'#e8e1d6');rr(-30,-30,34,6,2,'#2f5a52');win(-24,-20,10,9,0);line('#8f9aa8',2.2,14,0,26,-90,38,0);for(let i=0;i<5;i++){const y=-14-i*16,w=12-i*2;line('#8f9aa8',1.4,26-w,y,26+w,y-12)}dot(26,-94,5,'#ff5a40');K.strokeStyle='#00838a';K.lineWidth=2.4;for(let i=1;i<3;i++){K.beginPath();K.arc(26,-94,8+i*9,-1,-.2);K.stroke();K.beginPath();K.arc(26,-94,8+i*9,Math.PI+.2,Math.PI+1);K.stroke()}},
  motors(){K.save();K.translate(0,-46);K.fillStyle='#8f99a6';K.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?26:34;K.lineTo(Math.cos(a)*r,Math.sin(a)*r)}K.fill();dot(0,0,13,'#d7ebe6');poly('#f0a315',4,-24,-10,4,0,4,-4,24,10,-4,0,-4);K.restore()},
  taller(){water(-40,-70,80,74);rr(-44,-92,88,14,4,'#8f99a6');rr(-44,-92,88,4,2,'#e8572e');for(const s of[-1,1])rr(s*36-4,-92,8,30,2,'#6f7884');K.save();K.translate(0,-36);K.rotate(-Math.PI/2);boat0('motor','#2f62e0');K.restore()},
  keeper(){rr(-34,-70,68,62,7,'#efe6d6');poly('#e8572e',-40,-70,40,-70,0,-98);win(-24,-56,18,16,1);head(-15,-46,'#f7d3b3','#7d4727');rr(8,-40,16,32,2,'#2f5a52');rr(-44,-10,88,8,3,'#8f8470')},
  ferry(){water(-44,-80,88,70);rr(-34,-66,68,44,7,'#fffaf0');rr(-30,-62,60,36,4,'#c9d1d8');rr(-34,-66,68,5,3,'#e8572e');rr(-34,-27,68,5,3,'#e8572e');K.save();K.translate(0,-44);vehicle0('sedan','#2f62e0');K.restore()},
  lock(){rr(-44,-92,88,96,10,QUAY);rr(-36,-84,72,80,4,mix(WATER,.1));for(const Y of[-80,-12]){K.save();K.translate(-36,Y);K.rotate(.42);rr(0,-3,40,6,2,'#6e4a2c');K.restore();K.save();K.translate(36,Y);K.rotate(-.42);rr(-40,-3,40,6,2,'#6e4a2c');K.restore()}K.save();K.translate(0,-46);K.rotate(-Math.PI/2);boat0('sail','#fffaf0','#e8572e');K.restore()},
  fees(){water(-44,-50,88,50);K.save();K.translate(-6,-26);boat0('yacht','#fffaf0');K.restore();for(const[a,b]of[[16,-70],[28,-82],[6,-84]]){dot(a,b,9,'#f0a315');dot(a-2,b-2,3,'#fff3b0')}txt('$',28,-81.5,10,'#7a4a00')},
  toll(){rr(-44,-50,88,40,6,ASP);K.save();K.translate(0,-30);vehicle0('sedan','#e8432e');K.restore();rr(-20,-94,40,30,8,'#30b158');txt('×2',0,-79,15,'#fff')},
  tunnel(){water(-14,-92,28,96);rr(-44,-58,88,34,0,ASP);for(const s of[-1,1]){rr(s<0?-44:14,-66,30,50,6,'#8f8470');K.fillStyle='#1d1a22';K.beginPath();K.ellipse(s*14,-41,9,16,0,s<0?-Math.PI/2:Math.PI/2,s<0?Math.PI/2:Math.PI*1.5);K.fill()}},
  tall(){water(-44,-92,88,96);K.save();K.translate(0,-44);K.rotate(-Math.PI/2);K.scale(.62,.62);boat0('tall','#8a5236');K.restore()},
  duck(){water(-44,-70,88,74);duck(-14,-34,0,1.6);duck(16,-24,1,1);duck(30,-40,2,1)},
  grant(){for(let i=0;i<3;i++){rr(-34+i*4,-40-i*14,64,30,6,'#1f7a46');rr(-30+i*4,-36-i*14,56,22,4,'#30b158');dot(-2+i*4,-25-i*14,8,'#1f7a46');txt('$',-2+i*4,-24.5-i*14,10,'#fff')}}};
const NEWS={2:'The town opens a second road, with the teal bridge.',3:'Barges and buses join the traffic.',4:'The blue bridge opens. Tall ships and ambulances start showing up.',6:'The yellow bridge opens.',9:'The purple bridge opens.'};
let page=null,armed=0;
const hdr=(h,p)=>`<div class="bar"><button data-a="back" aria-label="Back"><svg viewBox="0 0 9 16"><path d="M7.5 1.5 1.5 8l6 6.5"/></svg></button><h2>${h}</h2></div><p>${p}</p>`;
const ARCADE=null,arcRow=()=>ARCADE?`<div class="list" style="margin-top:14px"><a class="row" href="${ARCADE}?book" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>Arcade stamp book</b>Stamps from every game, together</span><i class="val">${Object.keys(arcJ('arcStamps')).length} of ${Object.keys(ARCST).length}</i>${I.go}</a></div>`:'',SITE='https://ofcourse.horse/?game=bridge-is-up';
const links=()=>`<div class="list"><button class="row" data-a="stamps">${ico('#c23a8e','star')}<span><b>Stamps</b></span><i class="val">${count()} of ${Object.keys(STAMPS).length}</i>${I.go}</button><button class="row" data-a="look">${ico('#6f55c9','look')}<span><b>Town look</b></span><i class="val">${LK().n}</i>${I.go}</button>${devOn||G.dev?`<button class="row" data-a="dev">${ico('#5b5f6b','dev')}<span><b>Developer</b></span>${I.go}</button>`:''}${ARCADE&&G.mode==='title'?`<a class="row" href="${ARCADE}" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>More games</b></span><i class="val">Arcade</i>${I.go}</a>`:''}</div>`;
const dailyRow=()=>{const t=TWISTS[twistOf(today())],d=dly.date===today()?dly.best:0,n=run();return`<div class="list"><button class="row today" data-a="daily"><canvas></canvas><span><b>Today: ${t[0]}</b>${savedDaily()?'Carry on with today’s canal':d?`Today’s best: $${d.toLocaleString('en-US')}`:t[1]+` ${DAILY} days.`}${n>1?`<em>${n} days in a row</em>`:''}</span>${I.go}</button></div>`};
function fill(sel,ks){card.querySelectorAll(sel).forEach((q,i)=>q.replaceWith(Object.assign(icon(ks[i]),{className:q.className})))}
let dv={day:5,nb:0,b:'auto',god:false,teach:false};dv={...dv,...LS('biuDev',{})};
const SETOFF={tall:['Tall ship',()=>EVENTS.tall()],amb:['Ambulance',()=>EVENTS.amb()],regatta:['Regatta',()=>EVENTS.regatta()],rush:['Rush of cars',()=>EVENTS.rush()],ducks:['Ducks',()=>EVENTS.ducks()],lowr:['Low drivers',()=>{G.road=.2}],loww:['Low skippers',()=>{G.water=.2}],end:['End the day',()=>{G.clock=.01}]};
function sheet(h,clear){card.innerHTML=h;ov.className='on'+(clear?' clear':'');card.scrollTop=0;card.style.transform=''}
function show(){const m=G.mode;save();if(m!=='play')closePop();$('title').classList.toggle('off',!G.demo||m!=='title');$('hud').classList.toggle('off',G.demo||m==='over');$('clk').classList.toggle('off',m!=='play');was.hud=was.clk=undefined;
  if(m==='play'&&!page){ov.className='';card.inert=true;return}card.inert=false;const grab='<div class="grab"></div>';
  if(page==='dev'){const st=(k,n,v,d='')=>`<div class="row"><span><b>${n}</b>${d}</span><button class="stp" data-d="${k}:-1" aria-label="Less">−</button><b class="num">${v}</b><button class="stp" data-d="${k}:1" aria-label="More">+</button></div>`,pk=(k,n,v)=>`<button class="row" data-d="${k}:1"><span><b>${n}</b></span><i class="val">${v}</i>${I.go}</button>`,sw=(k,n)=>`<button class="row" data-d="${k}:1" role="switch" aria-checked="${dv[k]}"><span><b>${n}</b></span><i class="sw"></i></button>`;
    sheet(grab+hdr('Developer','Test runs never touch your save or your best.')+`<div class="list dev">${st('day','Day',dv.day)}${st('nb','Bridges',dv.nb||'Auto')}${pk('b','Buildings',{auto:'Right for the day',none:'None',all:'All of them'}[dv.b])}</div><div class="list dev">${sw('god','Endless patience')}${sw('teach','Replay the lessons')}</div><button class="go" data-a="launch">Launch</button><button class="sub" data-a="devoff">Hide this menu</button>`,m==='title');return}
  if(page==='stamps'){sheet(grab+hdr('Stamps','Collect them on every canal. They stay when a run ends.')+`<div class="grid">${Object.entries(STAMPS).map(([k,[n,d]])=>`<div class="stamp${stamps[k]?'':' no'}"><canvas></canvas><b>${n}</b>${d}</div>`).join('')}</div>${arcRow()}`,m==='title');fill('.stamp canvas',Object.values(STAMPS).map(q=>q[2]));return}
  if(page==='look'){sheet(grab+hdr('Town look','Every look plays the same. Go further to unlock more.')+`<div class="list" role="radiogroup">${Object.entries(LOOKS).map(([k,l])=>`<button class="row" role="radio" aria-checked="${LK()===l}" data-l="${k}" ${far<l.need?'disabled':''}><i class="sq" style="width:40px;height:40px;border-radius:12px;flex:none;background:linear-gradient(135deg,${l.g} 50%,${l.w[1]} 50%)"></i><span><b>${l.n}</b>${far<l.need?`Unlocks when you reach day ${l.need}`:''}</span>${LK()===l?I.tick:''}</button>`).join('')}</div>`,m==='title');return}
  if(page==='how'){sheet(grab+hdr('How to play','')+`<div class="list">${[['bridge','#e8572e','Tap a bridge to raise or lower it','The gates come down, the road clears, then it lifts. Sailboats, yachts and barges need it up. Kayaks and rowboats fit underneath.'],['time','#d68a00','Raising takes time','Every raise shuts the road and costs $2 in power. Let a few tall boats gather and send them through together: a convoy pays a bonus.'],['heart','#e8572e','Keep both lines patient','The bars at the top show how drivers and skippers are holding up. Long waits wear them down, and when either runs out, the day is over.'],['build','#00838a','Spend your cash','Tap the little house beside a bridge for a faster motor. Faster bridges keep both lines moving.'],['star','#2f62e0','Build one thing each night','Keepers, a sea lock, a car ferry and more. The town adds roads and bridges as it grows.'],['duck','#3a9d5d','Ambulances and ducks','Keep the bridge down when an ambulance is coming. Tap ducks to shoo them along.']].map(([i,c,a,b])=>`<div class="row" style="--in:59px">${ico(c,i)}<span><b>${a}</b>${b}</span></div>`).join('')}</div><p class="foot kb">Keyboard: 1 to 5 raises or lowers a bridge, L sends the lock up, P pauses, + and − zoom, 0 zooms back out.</p><button class="go" data-a="back">Got it</button>`,m==='title');return}
  if(m==='title'){const g=savedRun(),first=!best&&!g;sheet((first?`<div class="list" style="margin-top:6px"><div class="row">${ico('#e8572e','bridge')}<span><b>Raise it for the masts</b>Sailboats need the bridge up. Every raise stops the cars.</span></div><div class="row">${ico('#00838a','heart')}<span><b>Keep both lines patient</b>Drivers and skippers both lose their cool. Lose either and the day is done.</span></div><div class="row">${ico('#2f62e0','build')}<span><b>Grow the town</b>New roads, new bridges, and something new to build every night.</span></div></div>`:'<div style="height:6px"></div>')+
      `${g?`<button class="go" data-a="resume">Continue day ${g.day}</button><button class="sub" data-a="new">New town</button>`:'<button class="go" data-a="new">Play</button>'}<div style="height:14px"></div>${best||far?dailyRow()+links():devOn?links():ARCADE?`<div class="list"><a class="row" href="${ARCADE}" style="text-decoration:none">${ico('#e08a00','arcade')}<span><b>More games</b></span><i class="val">Arcade</i>${I.go}</a></div>`:''}<div class="list"><button class="row" data-a="how">${ico('#2f62e0','help')}<span><b>How to play</b></span>${I.go}</button></div>${best?`<p class="foot" style="text-align:center">Best: <b>$${best.toLocaleString('en-US')}</b></p>`:''}`,1);if(best||far)fill('.today canvas',[TWISTS[twistOf(today())][2]]);return}
  if(m==='paused'){sheet(`${grab}<h2>Paused</h2><p>${G.daily?`${TWISTS[G.tw][0]}, day ${G.day} of ${DAILY}. ${TWISTS[G.tw][1]}`:`Day ${G.day}, ${fmt(hour())}. The boats are tied up and the drivers have turned off their engines.`}</p><div class="list"><button class="row" data-a="sound" role="switch" aria-checked="${!muted}">${ico('#e8572e','snd')}<span><b>Sound</b></span><i class="sw"></i></button><button class="row" data-a="fast" role="switch" aria-checked="${fast}">${ico('#e08a00','time')}<span><b>Double speed</b></span><i class="sw"></i></button><button class="row" data-a="how">${ico('#2f62e0','help')}<span><b>How to play</b></span>${I.go}</button></div>${links()}${G.dev?`<div class="chips">${Object.entries(SETOFF).map(([k,[n]])=>`<button data-e="${k}">${n}</button>`).join('')}</div>`:''}<button class="go" data-a="play">Resume</button><button class="sub" data-a="home">${G.dev?'End test run':'Save and go to title'}</button>`);return}
  if(m==='pick'){const L=G.led,n=G.day+1,r=G.offer.map(k=>`<button class="row" data-k="${k}"><canvas></canvas><span><b>${UPS[k][0]}</b>${k==='grant'?`The town sends $${grantAmt()} for the bridges.`:UPS[k][1]}</span>${I.go}</button>`).join(''),g=G.goal,extra=[g?`${g.done?'✓':'✕'} ${GOALK[g.k].txt(g)}${g.done?` (+$${g.r})`:''}`:'',`${L.raises} ${L.raises===1?'raise':'raises'}`].filter(Boolean).join(' · ');
    sheet(`<h2 style="margin-top:12px">Day ${G.day}${G.daily?` of ${DAILY}`:''} done</h2><div class="list three"><div><b>$${Math.floor(L.in).toLocaleString('en-US')}</b><span>fares</span></div><div><b>${L.cars}</b><span>cars</span></div><div><b>${L.boats}</b><span>boats</span></div></div><p class="foot" style="text-align:center;margin-top:-4px">${extra}</p><p>Pick one thing to build for tomorrow. You have <b>$${Math.floor(G.cash).toLocaleString('en-US')}</b> for faster motors.</p><div class="list pick">${r}</div>${NEWS[n]&&!G.daily?`<p class="foot"><b>Tomorrow:</b> ${NEWS[n]}</p>`:''}`);fill('.pick canvas',G.offer);return}
  if(m==='over'){const W=[['Drivers waiting at the gates',G.why.road],['Boats waiting for a bridge',G.why.water]];if(G.won)W.length=0;const T=W.reduce((a,b)=>a+b[1],0)||1,big=Math.max(...[Math.floor(G.score).toLocaleString('en-US'),G.crossed.toLocaleString('en-US'),G.day].map(v=>String(v).length));
    sheet(`<h2 style="margin-top:12px">${G.won?'You made it!':G.rec&&!G.daily?'New best!':G.lost==='road'?'Gridlock':'The canal is jammed'}</h2><p>${G.won?`${TWISTS[G.tw][0]} is done.`:`${G.lost==='road'?'The drivers gave up waiting.':'The skippers gave up waiting.'} Nobody sank. Everyone is just very, very late.`}${G.daily?G.rec?' That is today’s best.':` Today’s best is $${(dly.best||0).toLocaleString('en-US')}.`:G.rec||!best?'':` Your best is $${best.toLocaleString('en-US')}.`}${G.daily&&run()>1?` ${run()} days in a row.`:''}${G.got?.length?` New stamps: ${G.got.map(k=>STAMPS[k][0]).join(', ')}.`:''}${G.arcGot?.length?` Arcade stamps: ${G.arcGot.join(', ')}.`:''}</p>
      <div class="list three"${big>8?' style="--n:18px"':big>6?' style="--n:22px"':''}><div><b>$${Math.floor(G.score).toLocaleString('en-US')}</b><span>earned</span></div><div><b>${G.crossed.toLocaleString('en-US')}</b><span>got through</span></div><div><b>${G.day}</b><span>${G.day>1?'days':'day'}</span></div></div>
      ${W.length?`<div class="list why"><b>What wore people out</b>${W.sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div><span>${n}</span><i><u style="width:${Math.round(v/T*100)}%"></u></i></div>`).join('')}</div>`:''}${shelfKeys().length?`<div class="list shelf">${shelfKeys().map(k=>`<canvas role="img" aria-label="${k==='bridge'?'Bridge':UPS[k][0]}"></canvas>`).join('')}</div>`:''}
      ${G.daily?`<button class="go shr" data-a="share">${I.share}<span>Share result</span></button><button class="sub" data-a="again">Try again</button>`:`<button class="go" data-a="new">Play again</button><button class="sub shr" data-a="share">${I.share}<span>Share score</span></button>`}<button class="sub" data-a="home">Title screen</button>`);fill('.shelf canvas',shelfKeys());scorecard()}}
const shelfKeys=()=>[...Array(Math.max(0,G.br.length)).fill('bridge'),...Array(G.keep).fill('keeper'),...Object.keys(G.built).filter(k=>UPS[k])].slice(0,14);
// ---- sharing a finished run: a short brag, plus a picture of the score card where the phone can take one
const money=n=>'$'+Math.floor(n).toLocaleString('en-US');let shot=null;
function brag(){const d=G.day,days=`${d} ${d>1?'days':'day'}`,when=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}),tw=G.daily&&TWISTS[G.tw][0],pr=`${money(G.score)}, with ${G.crossed.toLocaleString('en-US')} cars and boats through`;
  let t=G.daily?G.won?`I made it through today’s Bridge is up (${tw}, ${when}) and earned ${pr}.`:`I kept today’s canal (${tw}, ${when}) moving for ${days} in Bridge is up and earned ${pr}.`:`I kept the town moving for ${days} in Bridge is up and earned ${pr}.${G.rec?' A new best!':''}`;if(G.daily&&run()>1)t+=` That’s ${run()} days in a row.`;return t+' Can you beat it?'}
function scorecard(){shot=null;const g=G,go=()=>{if(G!==g||G.mode!=='over')return;try{const W=1080,H=1350,q=document.createElement('canvas');q.width=W;q.height=H;const c=q.getContext('2d'),F=(w,z)=>`${w} ${z}px ${FONT}`,mid=(t,y,f,col)=>{c.font=f;c.fillStyle=col;c.fillText(t,W/2,y)};
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2f7486');bg.addColorStop(1,'#0f3340');c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='alphabetic';
  // a canal across the top with a bridge going up
  c.fillStyle='#3e9ab4';c.fillRect(0,60,W,110);c.fillStyle='#cdbf9f';c.fillRect(0,52,W,10);c.fillRect(0,168,W,10);c.fillStyle='#4b4955';c.fillRect(470,40,140,150);for(const s of[-1,1]){c.fillStyle='#2b3440';c.fillRect(540+s*70-(s<0?0:16),40,16,150);c.fillStyle='#e8432e';for(let i=0;i<5;i++)c.fillRect(540+s*70-(s<0?0:16),48+i*28,16,12)}c.fillStyle='#3e9ab4';c.fillRect(486,52,108,126);
  for(const[X,col]of[[300,'#fffaf0'],[540,'#e8572e'],[820,'#fffaf0']]){c.fillStyle=col;c.beginPath();c.ellipse(X,115,48,16,0,0,7);c.fill();c.fillStyle='#55606b';c.beginPath();c.arc(X+6,115,5,0,7);c.fill()}
  {let z=96;c.font=F(900,z);while(z>56&&c.measureText('Bridge is up').width>W-90)c.font=F(900,z-=4);mid('Bridge is up',290,F(900,z),'#fff6e4')}
  mid(G.daily?`${TWISTS[G.tw][0]} · ${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric'})}`:'Boats on the water, cars on the road',352,F(500,40),'#bfe0e4');mid(G.won?'You made it!':G.rec&&!G.daily?'New best!':G.lost==='road'?'Gridlock':'The canal is jammed',460,F(800,62),'#ffc93c');
  c.fillStyle='#ffffff14';c.beginPath();c.roundRect(70,510,W-140,250,48);c.fill();
  {const T=[[money(G.score),'earned'],[G.crossed.toLocaleString('en-US'),'got through'],[String(G.day),G.day>1?'days':'day']];let z=96;const P=W-200,ws=z=>{c.font=F(800,z);return T.map(([t])=>Math.max(c.measureText(t).width,t.length*z*.56))},sum=a=>a.reduce((p,q)=>p+q,0);while(z>34&&sum(ws(z))+120>P)z-=2;const w=ws(z),gap=(P-sum(w))/2;let X=100;
    T.forEach(([t,l],i)=>{const cx0=X+w[i]/2;X+=w[i]+gap;c.font=F(800,z);c.fillStyle='#fff6e4';c.fillText(t,cx0,650);c.font=F(500,36);c.fillStyle='#a8c2c7';c.fillText(l,cx0,708)})}
  let y=820;const pics=[...card.querySelectorAll('.shelf canvas')].slice(0,14);if(pics.length){const s=104,gp=16,rows=Math.ceil(pics.length/7);pics.forEach((p,i)=>{const r=Math.floor(i/7),k=r<rows-1?7:pics.length-r*7,x0=(W-(k*s+(k-1)*gp))/2,X=x0+(i%7)*(s+gp),Y=y+r*(s+gp);c.fillStyle='#28474f';c.beginPath();c.roundRect(X,Y,s,s,26);c.fill();c.save();c.beginPath();c.roundRect(X,Y,s,s,26);c.clip();c.drawImage(p,X,Y,s,s);c.restore()});y+=rows*(s+gp)+30}
  mid('Can you beat it?',Math.min(y+80,SITE?1220:1280),F(700,50),'#fff6e4');if(SITE)mid(SITE.replace('https://','').replace(/\/$/,''),1292,F(500,34),'#a8c2c7');
  q.toBlob(b=>{if(G===g&&b)shot=new File([b],'bridge-is-up.png',{type:'image/png'})},'image/png')}catch{}};try{document.fonts.load(`900 88px ${FONT}`).then(go,go)}catch{go()}}
function share(){horse.share(brag())}
// ---- developer runs: start on any day, with any buildings, and set things off from the pause menu
function launch(){put('biuDev',dv);newRun(false,{dev:1});G.god=dv.god;const d=dv.day,nb=dv.nb||OPEN.filter(x=>x<=d).length;while(G.br.length<nb)applyBuild('bridge',1);
  const all=['motors','radio','lights','taller','ferry','lock','fees'],n=dv.b==='all'?all.length:dv.b==='none'?0:clamp(Math.floor((d-1)/1.3),0,all.length);for(const k of all.slice(0,n))applyBuild(k,1);if(dv.b==='all'||dv.b==='auto'&&d>=3)applyBuild('keeper',1);
  G.cash=40*d;G.day=d;G.clock=DAYLEN;dayPlan();G.nq=[];page=null;U.z=1;U.x=U.y=0;[view.a,view.b]=bounds();G.mode='play';show()}
function act(a){wake();if(a==='back'){page=null;return show()}if(a==='dev'||a==='how'||a==='look'||a==='stamps'){page=a;return show()}
  if(a==='sound'){muted=!muted;put('biuMute',muted?1:0);wake();snd('ui');card.querySelector('[data-a=sound]')?.setAttribute('aria-checked',!muted);return}
  if(a==='fast'){fast=!fast;put('biuFast',fast?1:0);snd('sw');card.querySelector('[data-a=fast]')?.setAttribute('aria-checked',fast);return}
  if(a==='share')return share();if(a==='launch')return launch();if(a==='devoff'){devOn=false;put('biuDevOn',0);page=null;return show()}
  if(a==='home'){save();toTitle();return}
  if(a==='new'){if(G.dev)return launch();try{horse.storage.removeItem('biuRun1')}catch{}newRun(false);return go()}
  if(a==='daily'){const g=savedDaily();if(g){enter(g);resumeAt();return}a='again'}
  if(a==='again'){const t=today(),tw=twistOf(t);try{horse.storage.removeItem('biuDay1')}catch{}newRun(false,{daily:t,tw});go();ban(TWISTS[tw][0],TWISTS[tw][1],'tip');return}
  if(a==='resume'){const g=savedRun();if(!g)return show();enter(g);resumeAt();return}
  if(a==='play')return resume()}
function resumeAt(){page=null;U.z=1;U.x=U.y=0;leave();if(G.mode==='paused'){G.mode='play';last=performance.now()}show()}
card.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||performance.now()<armed)return;wake();
  if(b.dataset.e){page=null;G.mode='play';show();SETOFF[b.dataset.e][1]();return}
  if(b.dataset.d){const[k,n]=b.dataset.d.split(':'),d=+n,y=card.scrollTop;if(k==='b')dv.b={auto:'none',none:'all',all:'auto'}[dv.b];else if(k==='day')dv.day=clamp(dv.day+d,1,40);else if(k==='nb')dv.nb=clamp(dv.nb+d,0,NBR);else dv[k]=!dv[k];show();card.scrollTop=y;return}
  if(b.dataset.l){look=b.dataset.l;put('biuLook',look);for(const k in LAY)LAY[k].key=LAY[k].last=null;snd('sw');return show()}
  if(b.dataset.k){snd('ui');nextDay(b.dataset.k);return show()}
  act(b.dataset.a)});
// tap the empty space five times on the title screen to show the developer menu
let knocks=[];ov.addEventListener('click',e=>{if(e.target!==ov)return;if(G.mode==='title'&&!page){const n=performance.now();knocks=[...knocks.filter(t=>n-t<2500),n];if(knocks.length>=5){knocks=[];devOn=true;put('biuDevOn',1);snd('win');page='dev';show()}return}if(G.mode==='paused'&&!page)resume()});
// drag the pause sheet down to carry on
{let y0=null,dy=0;card.addEventListener('pointerdown',e=>{if(G.mode==='paused'&&!page){y0=e.clientY;dy=0}});addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);if(dy>6){card.style.transition='none';card.style.transform=`translateY(${dy}px)`}});
  const end=()=>{if(y0===null)return;y0=null;card.style.transition='';card.style.transform='';if(dy>6)armed=performance.now()+80;if(dy>90)resume()};addEventListener('pointerup',end);addEventListener('pointercancel',end)}
function pause(){if(G.mode!=='play'||G.demo)return;G.mode='paused';page=null;show()}
function resume(){if(G.mode!=='paused')return;G.mode='play';page=null;last=performance.now();show()}
function go(){page=null;G.mode='play';[view.a,view.b]=bounds();U.z=1;U.x=U.y=0;U.home=false;leave();shown=0;show();if(!learned.first&&!G.dev){know('first');G.nq.push({a:'The canal opens at 6 AM',b:'Cars cross the bridge. Boats with masts need it up',k:'tip'})}}
function toTitle(){newRun(true);G.mode='title';page=null;U.z=1;U.x=U.y=0;U.home=false;leave();[view.a,view.b]=bounds();show()}
$('pause').onclick=pause;$('zi').onclick=e=>{zoom(1.4);e.currentTarget.blur()};$('zo').onclick=e=>{zoom(1/1.4);e.currentTarget.blur()};$('zf').onclick=e=>{leave();U.home=true;e.currentTarget.blur()};
horse.on('pause',()=>{pause();save()});horse.on('close',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}});addEventListener('pagehide',save);

// ---- the frame loop. On a slow phone it draws at a lower resolution rather than stutter.
let Q=2.5,slow=16,sinceQ=0;
function pace(ms){if(ms>200||document.hidden)return;slow=slow*.97+ms*.03;if(++sinceQ>150&&slow>27&&Q>1.25){Q=Q>2?2:Q>1.5?1.5:1.25;sinceQ=0;slow=16;size()}}
function size(){const r=cv.getBoundingClientRect(),d=Math.min(Q,devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);const h=$('hud'),rw=$('row'),hb=(h.offsetTop||12)+(h.offsetHeight||58);rw.style.top=(hb+6)+'px';padT=hb+6+(rw.offsetHeight||30)+8;padB=Math.max(62,ch*.07);for(const k in LAY)LAY[k].key=LAY[k].last=null}
addEventListener('resize',size);
let last=performance.now();
function frame(now){pace(now-last);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(G.mode==='play'){step(dt);if(fast&&G.mode==='play'&&!lesson())step(dt)}else if(G.demo)step(dt);
  for(const b of G.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.94;b.vy*=.94;b.t-=dt*1.1}G.bits=G.bits.filter(b=>b.t>0);
  camera(G.mode==='play'||G.mode==='title'||G.mode==='paused'?dt:0);if(!window.__skipR)render();hud();requestAnimationFrame(frame)}
function boot(d){const g=d?.g?unpack(d.g):null;if(g&&!g.demo&&g.mode!=='over')enter(g);else toTitle();size();
  const m=location.hash.match(/^#dev(?:-d(\d+))?(?:-(all|none|auto))?/);if(m){devOn=true;put('biuDevOn',1);if(m[1]){dv.day=+m[1];dv.b=m[2]||'auto';launch()}else page='dev'}show();requestAnimationFrame(frame)}
// a new version reloads the page; the run carries on where it was
const hot=null;G=fresh(true);
if(hot?.ready)hot.ready(boot);else boot(hot?.data);

}
