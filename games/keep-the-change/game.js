// Keep the Change — a top-down cab game for ofcourse.horse.
// This file is the body of async (horse) => { ... }.
const $ = (id) => document.getElementById(id);
const cv = $("c");
let K = cv.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const darkQ = matchMedia("(prefers-color-scheme: dark)");
const FONT = 'ui-rounded,"SF Pro Rounded",Rubik,system-ui,sans-serif';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];
const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const wrapA = (a) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

// =====================================================================
// Saved progress (one JSON value, written on events and on close)
// =====================================================================
let S = {};
try {
  S = JSON.parse(horse.storage.save || "{}") || {};
} catch {
  S = {};
}
S = {
  v: 1,
  day: Math.max(1, S.day | 0 || 1),
  fares: S.fares | 0,
  best: S.best | 0,
  earned: Array.isArray(S.earned) ? S.earned : [],
  found: Array.isArray(S.found) ? S.found : [],
  sound: S.sound !== false,
  vib: S.vib !== false,
  seen: S.seen | 0,
  look: typeof S.look === "string" ? S.look : "day",
  dev: S.dev === true,
  dv: S.dv && typeof S.dv === "object" ? S.dv : null,
  daily: S.daily && typeof S.daily === "object" ? S.daily : {},
};
function persist() {
  horse.storage.save = JSON.stringify(S);
}

const STAMPS = {
  first: ["First fare", "Drop off your first passenger", "cab"],
  tips10: ["Keep the change", "Ten full tips in a row in one shift", "coins"],
  carsick: ["Smooth operator", "Get a queasy passenger there for a full tip", "sick"],
  shortcuts: ["Local knowledge", "Use all five shortcuts in one shift", "path"],
  otherport: ["The other airport", "Get a traveller to the other airport on time", "plane"],
  floorit: ["Joyride", "Drift a thrill-seeker there for a full tip", "drift"],
  scenic: ["Scenic route", "Show a sightseer the water and the trees", "tree"],
  river: ["Over the river", "Drive a fare on the waterfront", "bridge"],
  airport: ["Cleared for takeoff", "Drive a fare to or from the airport", "plane"],
  buzzer: ["Buzzer beater", "Drop off with under two seconds left", "clock"],
  clean: ["No dents", "Six fares or more without a scratch", "shine"],
  double: ["Big night", "Earn double the shift goal", "two"],
  day5: ["Regular", "Finish day 5", "n5"],
  day10: ["Veteran", "Finish day 10", "n10"],
  day15: ["Cab legend", "Finish day 15", "n15"],
  fares100: ["Hundred fares", "Drive 100 passengers", "n100"],
  daily: ["Today’s special", "Make the goal on a daily shift", "cal"],
  daily3: ["Commuter", "Drive the daily shift 3 days in a row", "cal3"],
  all: ["Complete set", "Earn every other stamp", "star"],
};
const earned = new Set(S.earned.filter((k) => STAMPS[k]));
let newStamps = [];
function award(id, why) {
  if (G.dev || earned.has(id) || !STAMPS[id]) return;
  earned.add(id);
  S.earned = [...earned];
  horse.unlock(id);
  newStamps.push(id);
  note(`New stamp: ${STAMPS[id][0]}`, why, "st", 3200);
  tone(880, 0.12, "triangle", 0.12);
  tone(1320, 0.18, "triangle", 0.12, 0.1);
  if (id !== "all" && Object.keys(STAMPS).every((k) => k === "all" || earned.has(k)))
    award("all", "You earned every stamp.");
  persist();
}

// =====================================================================
// Sound (Web Audio, started after a player gesture)
// =====================================================================
let AC = null;
let engine = null;
function audio() {
  if (!S.sound) return null;
  if (!AC) {
    try {
      AC = new AudioContext();
    } catch {
      return null;
    }
  }
  if (AC.state === "suspended" && running) AC.resume();
  return AC;
}
function tone(f, d = 0.12, type = "sine", v = 0.12, when = 0, slide = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + d + 0.03);
}
function startEngine() {
  const a = audio();
  if (!a || engine) return;
  const o = a.createOscillator();
  const f = a.createBiquadFilter();
  const g = a.createGain();
  o.type = "sawtooth";
  o.frequency.value = 45;
  f.type = "lowpass";
  f.frequency.value = 380;
  g.gain.value = 0;
  o.connect(f).connect(g).connect(a.destination);
  o.start();
  engine = { o, g };
}
function stopEngine() {
  if (!engine) return;
  try {
    engine.o.stop();
  } catch {}
  engine = null;
}
const sfx = {
  pickup() {
    tone(660, 0.1, "triangle", 0.1);
    tone(990, 0.14, "triangle", 0.1, 0.08);
  },
  cash(tier) {
    tone(1046, 0.08, "square", 0.05);
    tone(1568, 0.22, "square", 0.05, 0.07);
    if (tier === 3) tone(2093, 0.25, "triangle", 0.07, 0.16);
  },
  horn() {
    tone(392, 0.18, "square", 0.05);
    tone(330, 0.18, "square", 0.05);
  },
  thud() {
    tone(120, 0.18, "sine", 0.18, 0, 50);
  },
  huh() {
    tone(500, 0.12, "sine", 0.1, 0, 700);
    tone(700, 0.18, "sine", 0.1, 0.13, 420);
  },
  tick() {
    tone(1200, 0.04, "square", 0.035);
  },
  bell() {
    tone(1760, 0.06, "triangle", 0.06);
    tone(1760, 0.06, "triangle", 0.06, 0.18);
  },
};

// =====================================================================
// The city: a tile grid with three districts
// =====================================================================
const W = 64;
const H = 40;
const T = 40;
const BLD = 0, ROAD = 1, GRASS = 2, TREE = 3, WATER = 4, BRIDGE = 5, DRAW = 6, SHORT = 7, GATE = 8, RUNWAY = 9;
const M = new Uint8Array(W * H); // tile type
const SCI = new Uint8Array(W * H); // shortcut id
const GD = new Uint8Array(W * H); // district a gate opens into
const PAR = new Uint8Array(W * H); // parade route index + 1
const TRK = new Uint8Array(W * H); // a truck is parked here
const ix = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const tileAt = (x, y) => (inb(x, y) ? M[ix(x, y)] : BLD);
function rect(x0, y0, x1, y1, v, sc = 0) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      M[ix(x, y)] = v;
      SCI[ix(x, y)] = sc;
    }
}
const SHORTCUTS = ["", "Mall parking lot", "Park path", "Bakery alley", "Fish market boardwalk", "Rental car lot"];
const SC_DIST = [0, 0, 0, 0, 1, 2];

// Downtown (west of the river)
for (const x of [1, 8, 15, 22]) rect(x, 1, x + 1, 38, ROAD);
for (const y of [1, 8, 15, 22, 29, 36]) rect(1, y, 23, y + 1, ROAD);
rect(10, 3, 21, 14, BLD); // the mall superblock
rect(10, 10, 21, 13, SHORT, 1);
rect(3, 17, 21, 28, GRASS); // the park superblock
rect(5, 24, 8, 27, WATER); // duck pond
for (let i = 0; i <= 80; i++) {
  const t = i / 80;
  const x = (3 + t * 18.99) | 0;
  const y = (17 + t * 11.99) | 0;
  rect(x, y, x, y, SHORT, 2);
  if (x + 1 <= 21) rect(x + 1, y, x + 1, y, SHORT, 2);
}
rect(8, 31, 9, 35, BLD); // bakery superblock
rect(8, 31, 8, 35, SHORT, 3);

// The river and its bridges
rect(24, 0, 25, 39, GRASS);
rect(31, 0, 31, 39, GRASS);
rect(26, 0, 30, 39, WATER);
for (const y of [8, 22, 36]) {
  rect(24, y, 25, y + 1, GATE);
  rect(26, y, 30, y + 1, y === 22 ? DRAW : BRIDGE);
  rect(31, y, 31, y + 1, ROAD);
  for (let x = 24; x <= 25; x++) for (let k = 0; k < 2; k++) GD[ix(x, y + k)] = 1;
}

// Waterfront
for (const x of [32, 39]) rect(x, 1, x + 1, 38, ROAD);
for (const y of [1, 8, 15, 22, 29, 36]) rect(32, y, 40, y + 1, ROAD);
rect(32, 10, 33, 20, BLD); // fish market hall
rect(31, 10, 31, 21, SHORT, 4);

// Airport loop (east)
for (const y of [8, 29]) {
  rect(41, y, 44, y + 1, GATE);
  for (let x = 41; x <= 44; x++) for (let k = 0; k < 2; k++) GD[ix(x, y + k)] = 2;
}
rect(45, 0, 63, 39, GRASS);
rect(45, 4, 58, 5, ROAD);
rect(45, 34, 58, 35, ROAD);
rect(45, 4, 46, 35, ROAD);
rect(57, 4, 58, 35, ROAD);
rect(47, 8, 56, 10, SHORT, 5);
rect(50, 11, 56, 16, BLD); // terminal 1
rect(50, 24, 56, 29, BLD); // terminal 2
rect(47, 19, 48, 20, BLD); // control tower
rect(60, 2, 62, 37, RUNWAY);

// Trees, seeded so the city is the same every time
{
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const nearPath = (x, y) => {
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) if (tileAt(x + i, y + j) === SHORT || tileAt(x + i, y + j) === WATER) return true;
    return false;
  };
  for (let n = 0; n < 400; n++) {
    const x = (r() * W) | 0;
    const y = (r() * H) | 0;
    if (M[ix(x, y)] !== GRASS || nearPath(x, y)) continue;
    const park = x >= 3 && x <= 21 && y >= 17 && y <= 28;
    const bank = x === 24 || x === 25 || x === 31;
    const air = x >= 45;
    if (air) {
      if (x > 58 || (x >= 47 && x <= 56 && y >= 6 && y <= 33)) {
        if (r() < 0.82) continue;
      } else continue;
    }
    if (bank && r() < 0.55) continue;
    if (!park && !bank && !air) continue;
    if (park && r() < 0.35) continue;
    M[ix(x, y)] = TREE;
  }
}

const distOf = (x) => (x <= 25 ? 0 : x <= 44 ? 1 : 2);
const unlocked = () => (G.daily || G.cityAll ? 3 : G.day >= 7 ? 3 : G.day >= 4 ? 2 : 1);
const gateOpen = (i) => GD[i] < unlocked();

// Lanes drive on the right: southbound in a road's west column, eastbound in its south row.
const colRole = new Int8Array(W).fill(-1);
const rowRole = new Int8Array(H).fill(-1);
for (const x of [1, 8, 15, 22, 32, 39, 45, 57]) {
  colRole[x] = 0;
  colRole[x + 1] = 1;
}
for (const y of [1, 8, 15, 22, 29, 36, 4, 34]) {
  rowRole[y] = 0;
  rowRole[y + 1] = 1;
}
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
function laneOK(x, y, d) {
  if (d === 1) return colRole[x] === 0;
  if (d === 3) return colRole[x] === 1;
  if (d === 0) return rowRole[y] === 1;
  return rowRole[y] === 0;
}
function isRoadType(t) {
  return t === ROAD || t === BRIDGE || t === DRAW || t === GATE;
}
function roadOK(x, y, dyn) {
  if (!inb(x, y)) return false;
  const i = ix(x, y);
  const t = M[i];
  if (!isRoadType(t)) return false;
  if (t === GATE && !gateOpen(i)) return false;
  if (dyn) {
    if (t === DRAW && !bridgeOpen()) return false;
    if (PAR[i] && parade && parade.idx === PAR[i] - 1) return false;
  }
  return true;
}
const isRoad = (x, y) => roadOK(x, y, false);
function straight(x, y) {
  const v = isRoad(x, y - 1) && isRoad(x, y + 1);
  const h = isRoad(x - 1, y) && isRoad(x + 1, y);
  return v !== h ? (v ? "v" : "h") : null;
}

const LM = [
  { n: "City Hall", x: 12, y: 2 },
  { n: "Grand Hotel", x: 2, y: 11 },
  { n: "Central Station", x: 5, y: 37 },
  { n: "the Mall", x: 22, y: 6 },
  { n: "the Museum", x: 23, y: 32 },
  { n: "the Bakery", x: 12, y: 30 },
  { n: "Park Gate", x: 12, y: 16 },
  { n: "the Library", x: 16, y: 33 },
  { n: "Ferry Dock", x: 34, y: 2 },
  { n: "Fish Market", x: 36, y: 16 },
  { n: "the Aquarium", x: 40, y: 19 },
  { n: "Lighthouse Café", x: 36, y: 37 },
  { n: "Harbor Seaplanes", x: 32, y: 33, air: "sea" },
  { n: "City Airport T1", x: 57, y: 13, air: "city" },
  { n: "City Airport T2", x: 57, y: 26, air: "city" },
];
for (const l of LM) {
  l.d = distOf(l.x);
  // a sign on the nearest building tile
  let best = null;
  for (let r = 1; r <= 2 && !best; r++)
    for (const [dx, dy] of [[0, -r], [0, r], [-r, 0], [r, 0]])
      if (!best && tileAt(l.x + dx, l.y + dy) === BLD) best = [l.x + dx, l.y + dy];
  l.sx = ((best ? best[0] : l.x) + 0.5) * T;
  l.sy = ((best ? best[1] : l.y) + 0.5) * T;
}

// Buildings: cover the building tiles with lots of 2–4 tiles a side
const LOTS = [];
{
  const used = new Uint8Array(W * H);
  const ROOF = ["#c9574a", "#d9895b", "#7c5a8a", "#4e6d8c", "#5f8a6b", "#b8a06a", "#8a4f5d", "#6b7fa8", "#c47a4a", "#4f7f86"];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (M[ix(x, y)] !== BLD || used[ix(x, y)]) continue;
      const big = (x >= 10 && x <= 21 && y >= 3 && y <= 9) || (x >= 50 && x <= 56 && (y <= 16 || y >= 24)) || (x >= 32 && x <= 33 && y >= 10 && y <= 20);
      const mw = big ? 12 : 2 + (hash(x, y) % 3);
      const mh = big ? 12 : 2 + (hash(y, x) % 3);
      let w = 0;
      while (w < mw && x + w < W && M[ix(x + w, y)] === BLD && !used[ix(x + w, y)]) w++;
      let h = 1;
      grow: while (h < mh && y + h < H) {
        for (let i = 0; i < w; i++) if (M[ix(x + i, y + h)] !== BLD || used[ix(x + i, y + h)]) break grow;
        h++;
      }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[ix(x + i, y + j)] = 1;
      let col = ROOF[hash(x * 3, y * 7) % ROOF.length];
      let kind = "house";
      if (x >= 10 && x <= 21 && y >= 3 && y <= 9) (col = "#a9b4c2"), (kind = "mall");
      else if (x >= 50 && x <= 56 && (y <= 16 || y >= 24)) (col = "#cfd6de"), (kind = "terminal");
      else if (x >= 32 && x <= 33 && y >= 10 && y <= 20) (col = "#5f8fa0"), (kind = "market");
      else if (x >= 47 && x <= 48 && y >= 19 && y <= 20) (col = "#e6e2da"), (kind = "tower");
      else if (x >= 41 && x <= 44) (col = ["#7b8794", "#8a7f72", "#6f7d70"][hash(x, y) % 3]), (kind = "warehouse");
      LOTS.push({ x: x * T, y: y * T, w: w * T, h: h * T, col, kind });
    }
}
const BIGSIGNS = [
  { t: "MALL", x: 16 * T, y: 6.5 * T },
  { t: "TERMINAL 1", x: 53.5 * T, y: 14 * T },
  { t: "TERMINAL 2", x: 53.5 * T, y: 27 * T },
  { t: "FISH", x: 33 * T, y: 15.5 * T },
];

// =====================================================================
// Shared state
// =====================================================================
const G = {
  mode: "menu", // menu | drive | paused | over
  daily: null,
  dev: false,
  cityAll: false,
  endless: false,
  tiers: [0, 0, 0, 0],
  result: null,
  day: S.day,
  clock: 60,
  cash: 0,
  goal: 0,
  fares: 0,
  full: 0,
  streak: 0,
  bestStreak: 0,
  dents: 0,
  used: new Set(),
  waiting: [],
  ride: null,
  t: 0,
  dyn: 0,
  shake: 0,
  bumpCd: 0,
  nextFare: 0,
  nextTruck: 8,
  nextParade: 40,
  tick: 0,
  shiftT: 0,
  hint: 0,
};
const car = { x: 4.5 * T, y: 2 * T, h: 0, vx: 0, vy: 0, yaw: 0, drift: false, vl: 0 };
const cam = { x: car.x, y: car.y, sc: 1, base: 1, z: 1 };
function zoom(f) {
  cam.z = f ? clamp(cam.z * f, 0.6, 1.8) : 1;
  cam.sc = cam.base * cam.z;
}
let parade = null;
const trucks = [];
const ai = [];
const skids = [];
const puffs = [];
const pops = [];

function goalFor(d) {
  return Math.min(300, d <= 10 ? 35 + 13 * (d - 1) : 152 + 7 * (d - 10));
}

// =====================================================================
// Drawbridge
// =====================================================================
const BRG = { s: "down", t: 24, lift: 0, boat: -2 };
function bridgeOpen() {
  return (BRG.s === "down" || BRG.s === "warn") && BRG.lift < 0.15;
}
function onBridge(x, y, pad) {
  return x > 26 * T - pad && x < 31 * T + pad && y > 22 * T - pad && y < 24 * T + pad;
}
function bridgeStep(dt) {
  BRG.t -= dt;
  const target = BRG.s === "up" ? 1 : 0;
  BRG.lift += clamp(target - BRG.lift, -dt * 0.9, dt * 0.9);
  if (BRG.s === "down" && BRG.t <= 0) {
    BRG.s = "warn";
    BRG.t = 3.5;
    if (G.mode === "drive" && unlocked() >= 2 && Math.hypot(car.x - 28 * T, car.y - 23 * T) < 14 * T) note("The drawbridge is going up", "Boats are coming through. Find another way across for a bit.", "bad");
  } else if (BRG.s === "warn" && BRG.t <= 0) {
    const busy = onBridge(car.x, car.y, 14) || ai.some((a) => onBridge(a.x, a.y, 4));
    if (busy) BRG.t = 0.4;
    else {
      BRG.s = "up";
      BRG.t = 11;
      BRG.boat = -1.5;
      G.dyn++;
    }
  } else if (BRG.s === "up") {
    BRG.boat += dt * 4.2;
    if (BRG.t <= 0) {
      BRG.s = "down";
      BRG.t = tw() === "boats" ? rnd(7, 11) : rnd(24, 34);
    }
  }
  if (BRG.s === "down" && BRG.lift < 0.15 && BRG.wasClosed) {
    BRG.wasClosed = false;
    G.dyn++;
  }
  if (BRG.s === "up") BRG.wasClosed = true;
}

// =====================================================================
// Road distances (breadth-first over road tiles; shortcuts never count)
// =====================================================================
function bfs(tx, ty, dyn) {
  const D = new Int16Array(W * H).fill(-1);
  const q = new Int32Array(W * H);
  let h = 0;
  let tl = 0;
  D[ix(tx, ty)] = 0;
  q[tl++] = ix(tx, ty);
  while (h < tl) {
    const i = q[h++];
    const x = i % W;
    const y = (i / W) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (!inb(nx, ny)) continue;
      const j = ix(nx, ny);
      if (D[j] >= 0 || !roadOK(nx, ny, dyn)) continue;
      D[j] = D[i] + 1;
      q[tl++] = j;
    }
  }
  return D;
}
const routeCache = { key: "", D: null };
function routeTo(tx, ty) {
  const key = `${tx},${ty},${G.dyn},${unlocked()}`;
  if (routeCache.key !== key) {
    routeCache.key = key;
    routeCache.D = bfs(tx, ty, true);
  }
  return routeCache.D;
}
function nearestRoad(D, x, y) {
  const cx = Math.floor(x / T);
  const cy = Math.floor(y / T);
  let best = -1;
  let bv = 1e9;
  for (let r = 0; r <= 3 && best < 0; r++)
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const nx = cx + i;
        const ny = cy + j;
        if (!inb(nx, ny)) continue;
        const v = D[ix(nx, ny)];
        if (v >= 0 && v + Math.abs(i) + Math.abs(j) < bv) {
          bv = v + Math.abs(i) + Math.abs(j);
          best = ix(nx, ny);
        }
      }
  return best;
}

// =====================================================================
// Fares
// =====================================================================
const NAMES = ["Priya", "Marco", "Dot", "Mr. Okafor", "Lena", "Gus", "Yuki", "Bea", "Rafael", "Agnes", "Theo", "Sam", "Nadia", "Howard", "Inés", "Kofi", "Mabel", "Ray", "Odile", "Jun"];
const QUIRK = {
  norm: { eta: 1, glyph: "$", col: "#f4b41a", says: ["Just get me there, thanks.", "No rush. Well, some rush.", "Take whatever way you like.", "Evening! Long day?"] },
  rush: { eta: 0.8, glyph: "!", col: "#e8572e", says: ["I'm so late. Please hurry!", "My meeting started five minutes ago!", "If I miss this, I'm toast."] },
  sick: { eta: 1.2, glyph: "~", col: "#5fb07a", says: ["Gently, please. I just ate.", "Smooth turns? My stomach thanks you.", "Easy on the corners, okay?"] },
  speed: { eta: 1, glyph: "»", col: "#7c5ad6", says: ["Floor it! I love the corners.", "Slide it around, I won't tell.", "Make it fun and I'll make it worth it."] },
  scenic: { eta: 1.6, glyph: "*", col: "#2f9fc0", says: ["Take me the pretty way, by the water.", "I'm in no hurry. Show me the park.", "Scenic route, please. I'm on vacation."] },
  swap: { eta: 1.1, glyph: "?", col: "#d14f8c", says: ["Airport, please!", "To the airport. My flight's soon!"] },
};
function quirkPool() {
  const p = ["norm", "norm", "norm", "rush"];
  if (lvl() >= 2) p.push("sick");
  if (lvl() >= 3) p.push("speed");
  if (lvl() >= 4) p.push("scenic");
  if (lvl() >= 7) p.push("swap", "swap");
  return p;
}
const unlockedLM = () => LM.filter((l) => l.d < unlocked());

function spawnFare() {
  const ct = [Math.floor(car.x / T), Math.floor(car.y / T)];
  for (let tries = 0; tries < 80; tries++) {
    let x;
    let y;
    let lm = null;
    if (Math.random() < 0.45) {
      lm = pick(unlockedLM());
      x = lm.x;
      y = lm.y;
    } else {
      x = (Math.random() * W) | 0;
      y = (Math.random() * H) | 0;
      if (M[ix(x, y)] !== ROAD || !straight(x, y)) continue;
      if (distOf(x) >= unlocked()) continue;
    }
    if (Math.hypot(x - ct[0], y - ct[1]) < 7) continue;
    if (G.waiting.some((w) => Math.hypot(w.tx - x, w.ty - y) < 5)) continue;
    if (TRK[ix(x, y)] || PAR[ix(x, y)]) continue;
    if (G.ride && G.ride.dest.x === x && G.ride.dest.y === y) continue;
    const q = pick(quirkPool());
    // the passenger stands on the sidewalk side of the lane
    let side = [0, 0];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]])
      if (!isRoadType(tileAt(x + dx, y + dy))) side = [dx, dy];
    G.waiting.push({
      tx: x,
      ty: y,
      x: (x + 0.5) * T,
      y: (y + 0.5) * T,
      side,
      lm,
      q,
      name: pick(NAMES),
      life: 40,
      b: 0,
      ph: Math.random() * 6,
      fade: 0,
    });
    return true;
  }
  return false;
}

function startRide(w) {
  const D = bfs(w.tx, w.ty, false);
  const closed = (l) => parade && PAR[ix(l.x, l.y)] === parade.idx + 1;
  let pool = unlockedLM().filter((l) => l !== w.lm && !closed(l) && D[ix(l.x, l.y)] >= 10);
  let q = w.q;
  if (q === "swap") {
    const airs = pool.filter((l) => l.air);
    if (airs.some((l) => l.air === "sea") && airs.some((l) => l.air === "city")) pool = airs;
    else q = "norm";
  }
  if (q === "scenic" && unlocked() < 2) q = "norm";
  if (tw() === "airport" && q !== "swap" && Math.random() < 0.5) {
    const airs = pool.filter((l) => l.air);
    if (airs.length) pool = airs;
  }
  if (!pool.length) pool = unlockedLM().filter((l) => l !== w.lm && !closed(l));
  const dest = pick(pool);
  const tiles = Math.max(4, D[ix(dest.x, dest.y)]);
  const eta = (3 + tiles / 4.2) * QUIRK[q].eta * (tw() === "tips" ? 0.85 : 1);
  G.ride = {
    who: w.name,
    q,
    say: pick(QUIRK[q].says),
    dest,
    from: w,
    tiles,
    tiles0: tiles,
    eta,
    t: 0,
    meter: 0,
    scene: 0,
    thrill: 0,
    driftT: 0,
    swapped: false,
    dents: 0,
    b: 0,
  };
  G.waiting.splice(G.waiting.indexOf(w), 1);
  G.nextFare = 1.5;
  sfx.pickup();
  if (G.day === 1 && G.fares === 0 && !G.daily) note("Now follow the dots", "The faster you get there, the bigger the tip.", "cab", 3600);
  if (q === "swap") note(`${w.name} hops in`, `“${G.ride.say}”`, "cab");
}

function swapDest() {
  const r = G.ride;
  const other = unlockedLM().filter((l) => l.air && l.air !== r.dest.air);
  if (!other.length) return;
  const cx = Math.floor(car.x / T);
  const cy = Math.floor(car.y / T);
  const D = bfs(cx, cy, false);
  const dest = other.reduce((a, b) => (D[ix(a.x, a.y)] <= D[ix(b.x, b.y)] ? a : b));
  let more = D[ix(dest.x, dest.y)];
  if (more < 0) more = 20;
  r.dest = dest;
  r.swapped = true;
  r.tiles += more;
  r.eta = r.t + (3 + more / 4.2) * 1.15;
  r.say = "Wait, I said the OTHER airport!";
  sfx.huh();
  note("“Wait, I said the OTHER airport!”", `${r.who} changed their mind. Now it’s ${dest.n}.`, "bad", 3200);
  addPop(car.x, car.y - 30, "?!", "#d14f8c");
}

function tierOf(r) {
  const x = r.t / r.eta;
  return x <= 0.8 ? 3 : x <= 1.05 ? 2 : x <= 1.4 ? 1 : 0;
}

function finishRide() {
  const r = G.ride;
  let tier = tierOf(r);
  const notes = [];
  if (r.q === "sick") {
    if (r.meter >= 100) (tier = 0), notes.push("green in the face");
    else if (r.meter > 60) (tier = Math.min(tier, 1)), notes.push("a bit queasy");
  }
  let bonus = 0;
  if (r.q === "speed") {
    if (r.thrill >= 3) (tier = Math.min(3, tier + 1)), notes.push("what a ride!");
    bonus += Math.min(8, Math.floor(r.thrill));
  }
  if (r.q === "scenic") {
    const ratio = r.scene / Math.max(1, r.t);
    if (ratio < 0.35) (tier = Math.min(tier, 1)), notes.push("not very scenic");
    else if (ratio >= 0.6) (bonus += 3), notes.push("lovely views");
  }
  const fare = Math.round(3 + r.tiles * 0.36);
  let tip = [0, Math.ceil(fare * 0.1), Math.ceil(fare * 0.3), Math.ceil(fare * 0.5) + 2][tier] + bonus;
  if (r.q === "rush") tip = Math.round(tip * 1.6);
  if (tw() === "tips") tip = Math.round(tip * 1.5);
  tip = Math.max(0, tip - r.dents);
  if (r.dents) notes.push(`${r.dents} dent${r.dents > 1 ? "s" : ""}`);
  const pay = fare + tip;
  const secs = Math.round(r.eta * [0.25, 0.5, 0.8, 1.0][tier] + 1);
  const buzzer = G.clock < 2;
  G.cash += pay;
  G.clock += secs;
  G.fares++;
  G.tiers[tier]++;
  if (!G.dev) S.fares++;
  if (tier === 3) {
    G.full++;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
  } else G.streak = 0;
  const line = ["No tip.", "Small tip.", "Nice tip!", "Keep the change!"][tier];
  addPop(car.x, car.y - 34, `+$${pay}`, "#f4b41a", 1.4);
  addPop(car.x, car.y - 58, line, tier === 3 ? "#ffffff" : "#ffe7b0", 1.6);
  addPop(car.x + 30, car.y - 12, `+${secs}s`, "#9ef0c9", 1.2);
  if (notes.length) note(`${r.who}: ${notes.join(", ")}`, "", "tip", 2000);
  sfx.cash(tier);
  if (tier === 3) buzz(15);
  pumpEl("cash");
  // stamps
  award("first", "You delivered your first passenger.");
  if (G.streak >= 10) award("tips10", "Ten full tips in a row.");
  if (r.q === "sick" && tier === 3 && r.meter < 60) award("carsick", "The queasy passenger tipped in full.");
  if (r.q === "speed" && tier === 3 && r.driftT >= 3) award("floorit", "You drifted the thrill-seeker there.");
  if (r.q === "scenic" && tier >= 2 && r.scene / Math.max(1, r.t) >= 0.6) award("scenic", "You took the pretty way.");
  if (r.q === "swap" && r.swapped && r.t / r.eta <= 1.05) award("otherport", "You made it to the other airport on time.");
  if (r.dest.d === 1 || distOf(r.from.tx) === 1) award("river", "Your first waterfront fare.");
  if (r.dest.air === "city" || distOf(r.from.tx) === 2) award("airport", "Your first airport fare.");
  if (buzzer) award("buzzer", "You dropped off with the clock nearly out.");
  if (S.fares >= 100) award("fares100", "A hundred fares delivered.");
  G.ride = null;
  if (!G.dev) persist();
}

// =====================================================================
// Traffic, trucks and parades
// =====================================================================
const CARCOL = ["#d64545", "#3b6fd4", "#e8e4da", "#2f3a48", "#5aa36a", "#8c5ac9", "#e08a2e", "#7a8a99", "#27a0a8"];
function aiPass(x, y) {
  if (!roadOK(x, y, true)) return false;
  return !TRK[ix(x, y)];
}
function onScreen(x, y, pad) {
  const hw = cw / 2 / cam.sc + pad;
  const hh = ch / 2 / cam.sc + pad;
  return Math.abs(x - cam.x) < hw && Math.abs(y - cam.y) < hh;
}
function spawnAI(offscreen) {
  for (let tries = 0; tries < 60; tries++) {
    const x = (Math.random() * W) | 0;
    const y = (Math.random() * H) | 0;
    if (!aiPass(x, y)) continue;
    const dirs = [0, 1, 2, 3].filter((d) => laneOK(x, y, d) && isRoad(x + DX[d], y + DY[d]));
    if (!dirs.length) continue;
    const px = (x + 0.5) * T;
    const py = (y + 0.5) * T;
    if (offscreen && onScreen(px, py, 80)) continue;
    if (Math.hypot(px - car.x, py - car.y) < 5 * T) continue;
    if (ai.some((a) => Math.hypot(a.x - px, a.y - py) < T * 1.5)) continue;
    const d = pick(dirs);
    ai.push({ x: px, y: py, tx: x, ty: y, d, nx: x + DX[d], ny: y + DY[d], h: (d * Math.PI) / 2, v: 0, max: rnd(105, 150), col: pick(CARCOL), wait: 0, ghost: 0, fade: offscreen ? 1 : 0, dying: false, len: rnd(26, 31) });
    return;
  }
}
function aiWant() {
  return Math.round((12 + 7 * (unlocked() - 1)) * (tw() === "rush" ? 1.8 : 1));
}
function aiStep(dt) {
  const want = aiWant();
  if (ai.length < want && Math.random() < dt * 4) spawnAI(true);
  for (let k = ai.length - 1; k >= 0; k--) {
    const a = ai[k];
    if (a.dying) {
      a.fade -= dt * 2;
      if (a.fade <= 0) ai.splice(k, 1);
      continue;
    }
    a.fade = Math.min(1, a.fade + dt * 2);
    a.ghost = Math.max(0, a.ghost - dt);
    let blocked = !aiPass(a.nx, a.ny);
    const ax = a.x + DX[a.d] * 26;
    const ay = a.y + DY[a.d] * 26;
    if (!a.ghost) {
      if (Math.hypot(car.x - ax, car.y - ay) < 26) blocked = true;
      for (const b of ai) {
        if (b === a || b.dying) continue;
        if (Math.hypot(b.x - ax, b.y - ay) < 22) {
          blocked = true;
          break;
        }
      }
    }
    if (blocked) {
      a.v = Math.max(0, a.v - 600 * dt);
      a.wait += dt;
      if (a.wait > 3.5) {
        if (!onScreen(a.x, a.y, 40)) a.dying = true;
        else if (aiPass(a.nx, a.ny)) a.ghost = 1.2;
        a.wait = 0;
        if (onScreen(a.x, a.y, 0) && Math.random() < 0.5) sfx.horn();
      }
    } else {
      a.v = Math.min(a.max, a.v + 240 * dt);
      a.wait = 0;
    }
    const gx = (a.nx + 0.5) * T;
    const gy = (a.ny + 0.5) * T;
    const dx = gx - a.x;
    const dy = gy - a.y;
    const dist = Math.hypot(dx, dy);
    const step = a.v * dt;
    if (dist <= step) {
      a.x = gx;
      a.y = gy;
      a.tx = a.nx;
      a.ty = a.ny;
      const opts = [0, 1, 2, 3].filter((d) => d !== (a.d + 2) % 4 && laneOK(a.tx, a.ty, d) && isRoad(a.tx + DX[d], a.ty + DY[d]));
      if (!opts.length) a.dying = true;
      else {
        a.d = opts.includes(a.d) && Math.random() < 0.7 ? a.d : pick(opts);
        a.nx = a.tx + DX[a.d];
        a.ny = a.ty + DY[a.d];
      }
    } else if (dist > 0) {
      a.x += (dx / dist) * step;
      a.y += (dy / dist) * step;
    }
    const th = (a.d * Math.PI) / 2;
    a.h += wrapA(th - a.h) * Math.min(1, dt * 9);
  }
}

function spawnTruck() {
  for (let tries = 0; tries < 60; tries++) {
    const x = (Math.random() * W) | 0;
    const y = (Math.random() * H) | 0;
    if (M[ix(x, y)] !== ROAD || distOf(x) >= unlocked()) continue;
    const s = straight(x, y);
    if (!s) continue;
    const px = (x + 0.5) * T;
    const py = (y + 0.5) * T;
    if (Math.hypot(px - car.x, py - car.y) < 6 * T || onScreen(px, py, 40)) continue;
    if (LM.some((l) => Math.abs(l.x - x) + Math.abs(l.y - y) < 3)) continue;
    if (G.waiting.some((w) => Math.abs(w.tx - x) + Math.abs(w.ty - y) < 3)) continue;
    if (PAR[ix(x, y)] || TRK[ix(x, y)]) continue;
    const v = s === "v";
    trucks.push({ tx: x, ty: y, x: px, y: py, w: v ? 20 : 36, h: v ? 36 : 20, v, life: rnd(25, 35), col: pick(["#f1efe8", "#e9c46a", "#d8dee6"]) });
    TRK[ix(x, y)] = 1;
    return;
  }
}
function truckStep(dt) {
  const want = tw() === "trucks" ? 9 : lvl() >= 2 ? Math.min(4, 1 + Math.floor(lvl() / 3)) : 0;
  if (G.mode === "drive") {
    G.nextTruck -= dt;
    if (G.nextTruck <= 0 && trucks.length < want) {
      spawnTruck();
      G.nextTruck = tw() === "trucks" ? rnd(1.5, 3) : rnd(6, 12);
    }
  }
  for (let k = trucks.length - 1; k >= 0; k--) {
    const t = trucks[k];
    t.life -= dt;
    if (t.life <= 0 && !onScreen(t.x, t.y, 40)) {
      TRK[ix(t.tx, t.ty)] = 0;
      trucks.splice(k, 1);
    }
  }
}

const PARADES = [
  { name: "Main St", y: 15, x0: 3, x1: 14 },
  { name: "North Ave", y: 1, x0: 3, x1: 21 },
  { name: "Harbor Rd", y: 36, x0: 3, x1: 14 },
  { name: "Bakery Row", y: 29, x0: 10, x1: 21 },
];
PARADES.forEach((p, i) => {
  for (let y = p.y; y <= p.y + 1; y++) for (let x = p.x0; x <= p.x1; x++) PAR[ix(x, y)] = i + 1;
});
function paradeStep(dt) {
  if (parade) {
    parade.t -= dt;
    parade.pos += dt * 1.4;
    if (parade.t <= 0) {
      parade = null;
      G.dyn++;
      G.nextParade = tw() === "parade" ? rnd(3, 6) : rnd(45, 70);
    }
    return;
  }
  if (G.mode !== "drive" || lvl() < 3) return;
  G.nextParade -= dt;
  if (G.nextParade > 0) return;
  const cx = Math.floor(car.x / T);
  const cy = Math.floor(car.y / T);
  const opts = PARADES.map((p, i) => i).filter((i) => {
    const p = PARADES[i];
    const inside = (x, y) => x >= p.x0 - 1 && x <= p.x1 + 1 && y >= p.y - 1 && y <= p.y + 2;
    if (inside(cx, cy)) return false;
    if (G.ride && inside(G.ride.dest.x, G.ride.dest.y)) return false;
    if (G.waiting.some((w) => inside(w.tx, w.ty))) return false;
    if (trucks.some((t) => inside(t.tx, t.ty))) return false;
    return true;
  });
  if (!opts.length) {
    G.nextParade = 5;
    return;
  }
  const idx = pick(opts);
  const p = PARADES[idx];
  parade = { idx, t: 24, pos: 0, p };
  for (const a of ai) if (PAR[ix(Math.floor(a.x / T), Math.floor(a.y / T))] === idx + 1) a.dying = true;
  G.dyn++;
  note(`Parade on ${p.name}`, "The road is closed for a bit. The dotted route goes around it.", "bad", 3000);
  sfx.bell();
}

// =====================================================================
// Input
// =====================================================================
const keys = new Set();
// Touch and mouse: hold anywhere and the cab drives towards your finger.
const hold = { id: null, x: 0, y: 0, mode: false, stuck: 0, back: 0 };
let touchUI = matchMedia("(pointer: coarse)").matches;
let braking = false;
function clearInput() {
  keys.clear();
  hold.id = null;
  hold.back = 0;
  hold.stuck = 0;
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k) && G.mode === "drive") e.preventDefault();
  if ((k === "p" || k === "escape") && !e.repeat) {
    if (G.mode === "drive") pauseGame();
    else if (G.mode === "paused") resumeGame();
    return;
  }
  if (k === "+" || k === "=") return zoom(1.25);
  if (k === "-" || k === "_") return zoom(0.8);
  if (k === "0") return zoom(0);
  keys.add(k);
  hold.mode = false;
  if (G.mode === "drive") startEngine();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", clearInput);
cv.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch") touchUI = true;
  if (G.mode !== "drive" || hold.id !== null) return;
  e.preventDefault();
  hold.id = e.pointerId;
  hold.x = e.clientX;
  hold.y = e.clientY;
  hold.mode = true;
  hold.stuck = 0;
  cv.setPointerCapture(e.pointerId);
  startEngine();
});
cv.addEventListener("pointermove", (e) => {
  if (hold.id !== e.pointerId) return;
  hold.x = e.clientX;
  hold.y = e.clientY;
});
for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
  cv.addEventListener(ev, (e) => {
    if (hold.id === e.pointerId) hold.id = null;
  });

function controls(dt) {
  const has = (...k) => k.some((x) => keys.has(x));
  let thr = has("arrowup", "w") ? 1 : 0;
  let brake = has("arrowdown", "s");
  let steer = (has("arrowright", "d") ? 1 : 0) - (has("arrowleft", "a") ? 1 : 0);
  let hb = has(" ");
  const fwd = car.vx * Math.cos(car.h) + car.vy * Math.sin(car.h);
  if (hold.id !== null) {
    const sx = cw / 2 + (car.x - cam.x) * cam.sc;
    const sy = ch / 2 + (car.y - cam.y) * cam.sc;
    const dx = hold.x - sx;
    const dy = hold.y - sy;
    const diff = wrapA(Math.atan2(dy, dx) - car.h);
    const sp = speedNow();
    if (hold.back > 0) {
      // backing up: steer the other way so the nose swings towards the finger
      hold.back -= dt;
      thr = 0;
      brake = true;
      steer = clamp(-diff * 2.2, -1, 1);
    } else if (Math.hypot(dx, dy) < 28) {
      brake = fwd > 15;
    } else {
      thr = Math.hypot(dx, dy) > 70 ? 1 : 0.55;
      steer = clamp(diff * 2.4, -1, 1);
      if (Math.abs(diff) > 0.85 && sp > 190) hb = true; // sharp and fast: slide it
      if (Math.abs(diff) > 2.3 && sp < 60) hold.back = 0.7; // finger behind: three-point turn
      if (sp < 25) {
        hold.stuck += dt;
        if (hold.stuck > 0.5) (hold.back = 0.8), (hold.stuck = 0);
      } else hold.stuck = 0;
    }
  } else if (hold.mode && !thr && !brake) {
    brake = fwd > 15; // let go to brake
  }
  braking = brake;
  return { thr, brake, steer, hb };
}

// =====================================================================
// The cab
// =====================================================================
function solidTile(tx, ty) {
  if (!inb(tx, ty)) return true;
  const i = ix(tx, ty);
  const t = M[i];
  if (t === BLD || t === WATER || t === TREE) return true;
  if (t === DRAW) return !bridgeOpen();
  if (t === GATE) return !gateOpen(i);
  if (parade && PAR[i] === parade.idx + 1) return true;
  return false;
}
const CR = 11;
function hit(x, y) {
  const x0 = Math.floor((x - CR) / T);
  const x1 = Math.floor((x + CR) / T);
  const y0 = Math.floor((y - CR) / T);
  const y1 = Math.floor((y + CR) / T);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) {
      if (!solidTile(tx, ty)) continue;
      const ins = tileAt(tx, ty) === TREE ? 10 : 0;
      const cx = clamp(x, tx * T + ins, (tx + 1) * T - ins);
      const cy = clamp(y, ty * T + ins, (ty + 1) * T - ins);
      if ((x - cx) ** 2 + (y - cy) ** 2 < CR * CR) return true;
    }
  for (const t of trucks) {
    const cx = clamp(x, t.x - t.w / 2, t.x + t.w / 2);
    const cy = clamp(y, t.y - t.h / 2, t.y + t.h / 2);
    if ((x - cx) ** 2 + (y - cy) ** 2 < CR * CR) return true;
  }
  return false;
}
function surface(x, y) {
  const t = tileAt(Math.floor(x / T), Math.floor(y / T));
  if (t === GRASS) return 0.45;
  if (t === SHORT) return 0.93;
  if (t === RUNWAY) return 1.05;
  return 1;
}
function bump(v) {
  if (G.bumpCd > 0 || v < 110) return;
  G.bumpCd = 0.5;
  G.dents++;
  if (G.ride) {
    G.ride.dents++;
    if (G.ride.q === "sick") G.ride.meter = Math.min(100, G.ride.meter + 22);
  }
  if (!calm) G.shake = Math.min(10, v / 30);
  sfx.thud();
  buzz(25);
}
function physics(dt) {
  const c = car;
  const ctl = controls(dt);
  const cs = Math.cos(c.h);
  const sn = Math.sin(c.h);
  let vf = c.vx * cs + c.vy * sn;
  let vl = -c.vx * sn + c.vy * cs;
  const sf = surface(c.x, c.y);
  const max = 330 * sf;
  if (ctl.thr > 0) {
    if (vf < 0) vf += 900 * dt;
    else if (vf < max) vf += 440 * ctl.thr * dt;
  }
  if (ctl.brake) {
    if (vf > 15) vf -= 760 * dt;
    else vf = Math.max(-130, vf - 320 * dt);
  }
  if (ctl.thr <= 0 && !ctl.brake) vf *= Math.exp(-1.2 * dt);
  if (vf > max) vf += (max - vf) * Math.min(1, 5 * dt);
  if (sf < 1) vf *= Math.exp(-0.8 * dt);
  const hb = ctl.hb && Math.abs(vf) > 50;
  if (hb) vf *= Math.exp(-0.7 * dt);
  const wet = tw() === "rain";
  vl *= Math.exp(-(hb ? (wet ? 1.2 : 1.7) : wet ? 6 : 13) * dt);
  c.vx = cs * vf - sn * vl;
  c.vy = sn * vf + cs * vl;
  const turn = clamp(Math.abs(vf) / 150, 0, 1) * (vf >= 0 ? 1 : -1);
  c.yaw = ctl.steer * 3.1 * turn * (hb ? 1.5 : 1);
  c.h = wrapA(c.h + c.yaw * dt);
  c.vl = vl;
  c.drift = Math.abs(vl) > 55 && Math.hypot(c.vx, c.vy) > 90;
  // move with substeps, sliding along walls
  const sp = Math.hypot(c.vx, c.vy);
  const n = Math.max(1, Math.ceil((sp * dt) / 7));
  const sd = dt / n;
  for (let i = 0; i < n; i++) {
    const nx = c.x + c.vx * sd;
    if (hit(nx, c.y)) {
      bump(Math.abs(c.vx));
      c.vx *= -0.3;
    } else c.x = nx;
    const ny = c.y + c.vy * sd;
    if (hit(c.x, ny)) {
      bump(Math.abs(c.vy));
      c.vy *= -0.3;
    } else c.y = ny;
  }
  // traffic pushes back
  for (const a of ai) {
    if (a.dying) continue;
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d < 24 && d > 0.01) {
      const nx = dx / d;
      const ny = dy / d;
      const vn = c.vx * nx + c.vy * ny;
      if (!hit(a.x + nx * 24, a.y + ny * 24)) {
        c.x = a.x + nx * 24;
        c.y = a.y + ny * 24;
      }
      if (vn < 0) {
        bump(-vn + 40);
        c.vx -= 1.3 * vn * nx;
        c.vy -= 1.3 * vn * ny;
        if (-vn > 110) sfx.horn();
      }
      if (!a.ghost) a.v = 0;
    }
  }
  // effects
  if (c.drift && !calm) {
    const bx = c.x - Math.cos(c.h) * 11;
    const by = c.y - Math.sin(c.h) * 11;
    const px = -Math.sin(c.h) * 7;
    const py = Math.cos(c.h) * 7;
    if (c.lx !== undefined) {
      skids.push({ x1: c.lx + px, y1: c.ly + py, x2: bx + px, y2: by + py, a: 0.5 });
      skids.push({ x1: c.lx - px, y1: c.ly - py, x2: bx - px, y2: by - py, a: 0.5 });
      if (skids.length > 600) skids.splice(0, skids.length - 600);
    }
    c.lx = bx;
    c.ly = by;
    if (Math.random() < 0.5) puffs.push({ x: bx + rnd(-6, 6), y: by + rnd(-6, 6), r: rnd(5, 9), t: 0 });
  } else c.lx = undefined;
  if (engine && AC) {
    const s = Math.hypot(c.vx, c.vy);
    engine.o.frequency.setTargetAtTime(42 + s * 0.32 + (ctl.thr ? 12 : 0), AC.currentTime, 0.08);
    engine.g.gain.setTargetAtTime(G.mode === "drive" ? 0.028 + s / 9000 : 0, AC.currentTime, 0.1);
  }
}

// =====================================================================
// The shift
// =====================================================================
const speedNow = () => Math.hypot(car.vx, car.vy);
let shortRun = {};
function rideStep(dt) {
  G.bumpCd = Math.max(0, G.bumpCd - dt);
  G.shiftT += dt;
  const cx = Math.floor(car.x / T);
  const cy = Math.floor(car.y / T);
  const sp = speedNow();
  // shortcuts: count when driven along for a few tiles
  const sc = inb(cx, cy) ? SCI[ix(cx, cy)] : 0;
  for (const k of Object.keys(shortRun)) if (+k !== sc) delete shortRun[k];
  if (sc) {
    shortRun[sc] = (shortRun[sc] || 0) + sp * dt;
    if (shortRun[sc] > 3.2 * T && !G.used.has(sc)) {
      G.used.add(sc);
      const fresh = !S.found.includes(sc);
      if (fresh && !G.dev) {
        S.found.push(sc);
        persist();
      }
      note(fresh ? "You found a shortcut" : "Shortcut", SHORTCUTS[sc], "good", 1800);
      const avail = [1, 2, 3, 4, 5].filter((k) => SC_DIST[k] < unlocked());
      if (avail.length === 5 && avail.every((k) => G.used.has(k))) award("shortcuts", "You used every shortcut in one shift.");
    }
  }
  // waiting fares
  for (let k = G.waiting.length - 1; k >= 0; k--) {
    const w = G.waiting[k];
    w.life -= dt;
    if (w.life <= 0) {
      w.fade += dt * 2;
      if (w.fade >= 1) G.waiting.splice(k, 1);
      continue;
    }
    if (!G.ride && Math.hypot(w.x - car.x, w.y - car.y) < 34 && sp < 70) {
      w.b += dt;
      if (w.b >= 0.35) startRide(w);
    } else w.b = Math.max(0, w.b - dt);
  }
  G.nextFare -= dt;
  if (G.waiting.length < 3 && G.nextFare <= 0) {
    spawnFare();
    G.nextFare = 1;
  }
  // the ride
  const r = G.ride;
  if (r) {
    r.t += dt;
    if (r.q === "sick") {
      const rough = Math.abs(car.yaw) * clamp(sp / 200, 0, 1.5) + (car.drift ? 1.2 : 0);
      r.meter = clamp(r.meter + (rough > 1.1 ? (rough - 1.1) * 38 * dt : -6 * dt), 0, 100);
    }
    if (r.q === "speed") {
      if (car.drift) (r.driftT += dt), (r.thrill += dt);
      else if (sp > 290) r.thrill += dt * 0.5;
      r.meter = clamp((r.thrill / 6) * 100, 0, 100);
    }
    if (r.q === "scenic") {
      let near = false;
      for (let j = -1; j <= 1 && !near; j++)
        for (let i = -1; i <= 1; i++) {
          const t = tileAt(cx + i, cy + j);
          if (t === WATER || t === TREE || t === DRAW || t === BRIDGE) near = true;
        }
      if (near && sp > 40) r.scene += dt;
      r.meter = clamp((r.scene / Math.max(1, r.t)) * 100 / 0.6, 0, 100);
    }
    if (r.q === "swap" && !r.swapped && r.t > 2) {
      const D = routeTo(r.dest.x, r.dest.y);
      const i = nearestRoad(D, car.x, car.y);
      if (i >= 0 && D[i] < r.tiles0 * 0.55) swapDest();
    }
    const dx = (r.dest.x + 0.5) * T - car.x;
    const dy = (r.dest.y + 0.5) * T - car.y;
    if (Math.hypot(dx, dy) < 36 && sp < 70) {
      r.b += dt;
      if (r.b >= 0.35) finishRide();
    } else r.b = Math.max(0, r.b - dt);
  }
  // the clock
  if (!G.endless) G.clock -= dt;
  if (G.clock <= 5.2 && Math.ceil(G.clock) !== G.tick && G.clock > 0) {
    G.tick = Math.ceil(G.clock);
    sfx.tick();
  }
  if (G.clock <= 0) endShift();
  if (G.day === 1 && G.fares === 0 && !G.ride && G.hint === 0 && G.shiftT > 1) {
    G.hint = 1;
    note("Look for someone waving", "Follow the dotted line to the nearest one and stop beside them.", "cab", 3600);
  }
}

// =====================================================================
// Shifts: the campaign, the daily shift and developer test runs
// =====================================================================
const pad2 = (n) => String(n).padStart(2, "0");
function today(o = 0) {
  const d = new Date();
  d.setDate(d.getDate() + o);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
const TWISTS = {
  parade: ["Parade day", "Parades close one street after another all shift.", "parade"],
  airport: ["Airport rush", "Half your passengers have a plane to catch.", "plane"],
  tips: ["Big tippers", "Tips are half again bigger, but nobody is patient.", "coins"],
  rush: ["Rush hour", "Twice the traffic, and ten more seconds on the clock.", "traffic"],
  boats: ["Boat show", "The drawbridge goes up far more often.", "boat"],
  rain: ["Rainy day", "The roads are slick. Every corner slides.", "rain"],
  trucks: ["Delivery day", "Double-parked trucks on every other block.", "truck"],
};
const TW_KEYS = Object.keys(TWISTS);
function twistOf(date) {
  let h = 7;
  for (const c of date) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return TW_KEYS[hash(h & 0xffff, h >>> 16) % TW_KEYS.length];
}
const DAILY_GOAL = 130;
const tw = () => (G.daily ? twistOf(G.daily) : null);
const lvl = () => (G.daily ? 8 : G.day);
const dv = Object.assign({ day: 5, endless: false, city: false }, S.dv || {});

function startShift(opts = {}) {
  G.daily = opts.daily || null;
  G.dev = !!opts.dev;
  G.day = G.dev ? dv.day : S.day;
  G.cityAll = G.dev && dv.city;
  G.endless = G.dev && dv.endless;
  G.mode = "drive";
  page = null;
  G.goal = G.daily ? DAILY_GOAL : goalFor(G.day);
  G.clock = 60 + (tw() === "rush" ? 10 : 0);
  G.cash = 0;
  G.fares = 0;
  G.full = 0;
  G.tiers = [0, 0, 0, 0];
  G.streak = 0;
  G.bestStreak = 0;
  G.dents = 0;
  G.used = new Set();
  G.waiting = [];
  G.ride = null;
  G.shiftT = 0;
  G.hint = 0;
  G.tick = 0;
  G.nextFare = 0;
  G.nextTruck = 6;
  G.nextParade = tw() === "parade" ? 4 : rnd(25, 40);
  G.result = null;
  shortRun = {};
  newStamps = [];
  noteQ.length = 0;
  noteT = 0;
  parade = null;
  for (const t of trucks) TRK[ix(t.tx, t.ty)] = 0;
  trucks.length = 0;
  ai.length = 0;
  Object.assign(car, { x: 4.5 * T, y: 2 * T, h: 0, vx: 0, vy: 0, yaw: 0, drift: false, lx: undefined });
  cam.x = car.x;
  cam.y = car.y;
  skids.length = 0;
  for (let i = 0; i < aiWant(); i++) spawnAI(false);
  for (let i = 0; i < 3; i++) spawnFare();
  G.dyn++;
  clearInput();
  audio();
  startEngine();
  show();
  if (G.dev) note("Test run", "Nothing here touches your save, stamps or days.", "tip");
  else if (G.daily) note(`Today: ${TWISTS[tw()][0]}`, TWISTS[tw()][1], "cab", 4200);
  else if (G.day === 4 && S.seen < 4) {
    S.seen = 4;
    persist();
    note("The bridges are open", "Fares from the waterfront tonight. Watch the drawbridge.", "good", 4200);
  } else if (G.day === 7 && S.seen < 7) {
    S.seen = 7;
    persist();
    note("The airport loop is open", "Some travellers change their minds about which airport.", "good", 4200);
  } else if (G.day === 1 && S.fares === 0) note("Your shift starts now", "Drive up to someone waving and stop next to them.", "cab", 4200);
}

function endShift() {
  G.clock = 0;
  if (G.ride) G.ride = null;
  clearInput();
  if (engine && AC) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.1);
  const ok = G.cash >= G.goal;
  const day = G.day;
  let rec = false;
  if (!G.dev) {
    clearRun();
    if (G.daily) {
      const d = S.daily.date === G.daily ? S.daily : { date: G.daily, best: 0, streak: S.daily.streak || 0, last: S.daily.last };
      rec = G.cash > d.best;
      d.best = Math.max(d.best, G.cash);
      if (d.last !== G.daily) d.streak = d.last === today(-1) ? (d.streak || 0) + 1 : 1;
      d.last = G.daily;
      S.daily = d;
      if (ok) award("daily", "You made the goal on a daily shift.");
      if (d.streak >= 3) award("daily3", "Three daily shifts in a row.");
    } else {
      rec = G.cash > S.best && S.best > 0;
      S.best = Math.max(S.best, G.cash);
      if (ok) {
        horse.finishDay(day);
        G.day = S.day = day + 1;
        if (day >= 5) award("day5", "Five shifts done.");
        if (day >= 10) award("day10", "Ten shifts done.");
        if (day >= 15) award("day15", "Fifteen shifts done.");
      }
    }
    if (G.fares >= 6 && G.dents === 0) award("clean", "A whole shift without a scratch.");
    if (G.cash >= G.goal * 2) award("double", "You earned double the goal.");
    persist();
  }
  G.result = { ok, day, rec };
  G.mode = "over";
  page = null;
  tone(ok ? 523 : 392, 0.2, "triangle", 0.12);
  tone(ok ? 784 : 330, 0.3, "triangle", 0.12, 0.18);
  show();
}

// A shift in progress is saved when the game pauses or closes, so it can carry on later.
function packRun() {
  if (G.dev || (G.mode !== "drive" && G.mode !== "paused")) return null;
  const r = G.ride;
  return {
    v: 1,
    day: G.day,
    daily: G.daily,
    clock: G.clock,
    cash: G.cash,
    goal: G.goal,
    fares: G.fares,
    full: G.full,
    tiers: G.tiers,
    streak: G.streak,
    bestStreak: G.bestStreak,
    dents: G.dents,
    used: [...G.used],
    shiftT: G.shiftT,
    stamps: newStamps,
    car: { x: car.x, y: car.y, h: car.h },
    ride: r && { ...r, dest: LM.indexOf(r.dest), from: { tx: r.from.tx, ty: r.from.ty } },
    waiting: G.waiting.filter((w) => w.life > 0).map((w) => ({ tx: w.tx, ty: w.ty, side: w.side, lm: LM.indexOf(w.lm), q: w.q, name: w.name, life: w.life })),
  };
}
function saveRun() {
  const r = packRun();
  if (r) horse.storage.run = JSON.stringify(r);
}
function clearRun() {
  if (horse.storage.run !== undefined) horse.storage.removeItem("run");
}
function savedRun() {
  try {
    const r = JSON.parse(horse.storage.run || "null");
    if (!r || r.v !== 1) return null;
    if (r.daily ? r.daily !== today() : r.day !== S.day) return null;
    return r;
  } catch {
    return null;
  }
}
function restoreRun(r) {
  startShift({ daily: r.daily });
  for (const k of ["clock", "cash", "goal", "fares", "full", "tiers", "streak", "bestStreak", "dents", "shiftT"]) if (r[k] !== undefined) G[k] = r[k];
  G.used = new Set(r.used || []);
  newStamps = r.stamps || [];
  Object.assign(car, { x: r.car.x, y: r.car.y, h: r.car.h, vx: 0, vy: 0 });
  cam.x = car.x;
  cam.y = car.y;
  G.waiting = (r.waiting || []).map((w) => ({ ...w, x: (w.tx + 0.5) * T, y: (w.ty + 0.5) * T, lm: LM[w.lm] || null, b: 0, ph: Math.random() * 6, fade: 0 }));
  if (r.ride && LM[r.ride.dest]) G.ride = { ...r.ride, dest: LM[r.ride.dest], b: 0 };
  noteQ.length = 0;
  G.dyn++;
  G.mode = "paused";
  if (engine && AC) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.05);
  show();
}

// =====================================================================
// Icons
// =====================================================================
const I = {
  go: '<svg viewBox="0 0 9 16"><path d="M1.5 1.5 7.5 8l-6 6.5"/></svg>',
  tick: '<svg viewBox="0 0 18 16" style="width:18px;color:var(--ok);stroke-width:2.8"><path d="m2 8.5 4.5 4.5L16 3"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 3.5v11M8 7.5l4-4 4 4M8.5 10.5H6v10h12v-10h-2.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/></svg>',
  snd: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5zM17 9a4.5 4.5 0 0 1 0 6"/></svg>',
  vib: '<svg viewBox="0 0 24 24"><rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 9v6M19.5 9v6"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.3a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7M12 16.5v.2"/></svg>',
  look: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',
  dev: '<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15"/></svg>',
  cab: '<svg viewBox="0 0 24 24"><path d="M5 16.5h14v-4l-2-4.5H7l-2 4.5zM9.5 8V5.5h5V8M7.5 19.5v-3M16.5 19.5v-3M5 12.5h14"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  time: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.9-1.5-1.4-2.5-1.4-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2.1 2.5.9 2.5 2.1-1.1 2-2.5 2c-1.1 0-2.1-.5-2.6-1.4M12 6.2v1.6M12 16.2v1.6"/></svg>',
  face: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9 10v.2M15 10v.2M8.5 15c2-1.5 5-1.5 7 0"/></svg>',
  road: '<svg viewBox="0 0 24 24"><path d="M7 20 10 4M17 20 14 4M12 6v2.5M12 11v2.5M12 16v2.5"/></svg>',
  cone: '<svg viewBox="0 0 24 24"><path d="M9.5 4h5l4 15h-13zM7.8 11h8.4M6.5 15.5h11M4 19.5h16"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
};
const ico = (c, k) => `<span class="ico" style="background:${c};flex:none">${I[k]}</span>`;
const NOTE_ICON = { st: "star", tip: "bell", good: "tick", cab: "cab", bad: "cone" };

const ICON = {
  cab() {
    drawCar(0, 4, -0.5, "#f4b41a", 74, 38, { taxi: true, lit: true });
  },
  coins() {
    coinStack(-16, 26, 3);
    coinStack(16, 30, 2);
  },
  two() {
    coinStack(-20, 30, 4);
    coinStack(20, 30, 4);
  },
  sick() {
    disc(0, 0, 34, "#8fd19e");
    disc(-12, -8, 5, "#27222f");
    disc(12, -8, 5, "#27222f");
    K.strokeStyle = "#27222f";
    K.lineWidth = 5;
    K.lineCap = "round";
    K.beginPath();
    K.moveTo(-14, 16);
    K.quadraticCurveTo(-7, 8, 0, 16);
    K.quadraticCurveTo(7, 24, 14, 16);
    K.stroke();
  },
  path() {
    disc(0, 0, 44, COL.grass);
    K.strokeStyle = COL.path;
    K.lineWidth = 22;
    K.lineCap = "round";
    K.beginPath();
    K.moveTo(-38, -26);
    K.lineTo(38, 26);
    K.stroke();
    disc(18, -20, 12, "#4f9a4a");
    disc(-18, 22, 10, "#4f9a4a");
  },
  plane() {
    K.fillStyle = "#4e6d8c";
    K.beginPath();
    K.moveTo(40, 0);
    K.lineTo(28, -6);
    K.lineTo(-30, -6);
    K.lineTo(-40, 0);
    K.lineTo(-30, 6);
    K.lineTo(28, 6);
    K.closePath();
    K.fill();
    K.beginPath();
    K.moveTo(6, -4);
    K.lineTo(-10, -38);
    K.lineTo(-18, -38);
    K.lineTo(-8, -4);
    K.moveTo(6, 4);
    K.lineTo(-10, 38);
    K.lineTo(-18, 38);
    K.lineTo(-8, 4);
    K.moveTo(-26, -4);
    K.lineTo(-36, -18);
    K.lineTo(-40, -18);
    K.lineTo(-34, 0);
    K.lineTo(-40, 18);
    K.lineTo(-36, 18);
    K.lineTo(-26, 4);
    K.fill();
  },
  drift() {
    K.strokeStyle = "#27222f55";
    K.lineWidth = 5;
    for (const o of [-9, 9]) {
      K.beginPath();
      K.arc(-30, 34, 46 + o, -1.5, -0.3);
      K.stroke();
    }
    drawCar(10, -6, 0.9, "#f4b41a", 62, 32, { taxi: true, lit: true });
  },
  tree() {
    K.fillStyle = COL.water;
    rr(-44, 8, 88, 30, 10);
    K.fill();
    disc(-8, -10, 26, "#4f9a4a");
    disc(-16, -18, 12, "#67b25d");
    disc(22, 2, 14, "#4f9a4a");
  },
  bridge() {
    K.fillStyle = COL.water;
    K.fillRect(-20, -44, 40, 88);
    K.fillStyle = COL.road;
    K.fillRect(-44, -16, 88, 32);
    K.fillStyle = COL.line;
    for (let x = -40; x < 40; x += 20) K.fillRect(x, -2, 12, 4);
    K.fillStyle = "#c9c2b4";
    K.fillRect(-20, -18, 40, 4);
    K.fillRect(-20, 14, 40, 4);
  },
  clock() {
    disc(0, 0, 36, "#fffdf7");
    K.strokeStyle = "#e8572e";
    K.lineWidth = 7;
    K.beginPath();
    K.arc(0, 0, 36, 0, Math.PI * 2);
    K.stroke();
    K.strokeStyle = "#27222f";
    K.lineWidth = 6;
    K.lineCap = "round";
    K.beginPath();
    K.moveTo(0, 0);
    K.lineTo(0, -24);
    K.moveTo(0, 0);
    K.lineTo(14, 8);
    K.stroke();
  },
  shine() {
    drawCar(0, 6, 0, "#f4b41a", 70, 36, { taxi: true, lit: true });
    for (const [x, y, r] of [[-26, -26, 9], [28, -22, 7], [6, -36, 5]]) sparkle(x, y, r);
  },
  n5() {
    plate("5");
  },
  n10() {
    plate("10");
  },
  n15() {
    plate("15");
  },
  n100() {
    plate("100");
  },
  cal() {
    calendar("1");
  },
  cal3() {
    calendar("3");
  },
  star() {
    K.fillStyle = "#f4b41a";
    K.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 17 : 40;
      K.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    K.closePath();
    K.fill();
  },
  parade() {
    const FL = ["#e8572e", "#7c5ad6", "#2f9fc0"];
    FL.forEach((c, i) => {
      K.fillStyle = c;
      rr(-42 + i * 30, 4, 26, 20, 6);
      K.fill();
      disc(-29 + i * 30, -10 - (i % 2) * 8, 8, FL[(i + 1) % 3]);
    });
  },
  traffic() {
    drawCar(-14, -18, 0, "#d64545", 50, 26, {});
    drawCar(14, 18, Math.PI, "#3b6fd4", 50, 26, {});
  },
  rain() {
    disc(0, -12, 24, "#c9d4de");
    disc(-20, -4, 16, "#c9d4de");
    disc(20, -4, 18, "#c9d4de");
    K.strokeStyle = "#2f9fc0";
    K.lineWidth = 5;
    K.lineCap = "round";
    for (const x of [-22, -6, 10, 26]) {
      K.beginPath();
      K.moveTo(x, 18);
      K.lineTo(x - 6, 34);
      K.stroke();
    }
  },
  truck() {
    K.scale(1.9, 1.9);
    drawTruck({ x: 0, y: 0, v: false, col: "#f1efe8" });
  },
  boat() {
    K.fillStyle = COL.water;
    rr(-44, -30, 88, 60, 14);
    K.fill();
    K.scale(1.2, 1.2);
    drawBoat(0, 0, -Math.PI / 2, "#f6f2ea", true);
  },
};
function disc(x, y, r, c) {
  K.fillStyle = c;
  K.beginPath();
  K.arc(x, y, r, 0, Math.PI * 2);
  K.fill();
}
function coinStack(x, y, n) {
  for (let i = 0; i < n; i++) {
    K.fillStyle = "#b5800a";
    K.beginPath();
    K.ellipse(x, y - i * 11 + 4, 16, 7, 0, 0, Math.PI * 2);
    K.fill();
    K.fillStyle = "#f4b41a";
    K.beginPath();
    K.ellipse(x, y - i * 11, 16, 7, 0, 0, Math.PI * 2);
    K.fill();
  }
}
function sparkle(x, y, r) {
  K.fillStyle = "#fffbe6";
  K.beginPath();
  K.moveTo(x, y - r * 2);
  K.quadraticCurveTo(x, y, x + r * 2, y);
  K.quadraticCurveTo(x, y, x, y + r * 2);
  K.quadraticCurveTo(x, y, x - r * 2, y);
  K.quadraticCurveTo(x, y, x, y - r * 2);
  K.fill();
}
function plate(t) {
  K.fillStyle = "#fffdf7";
  rr(-44, -26, 88, 52, 10);
  K.fill();
  K.strokeStyle = "#27222f";
  K.lineWidth = 4;
  rr(-40, -22, 80, 44, 7);
  K.stroke();
  K.fillStyle = "#27222f";
  K.font = `900 ${t.length > 2 ? 30 : 36}px ${FONT}`;
  K.textAlign = "center";
  K.textBaseline = "middle";
  K.fillText(t, 0, 3);
}
function calendar(t) {
  K.fillStyle = "#fffdf7";
  rr(-34, -30, 68, 66, 10);
  K.fill();
  K.fillStyle = "#e8572e";
  rr(-34, -30, 68, 20, 10);
  K.fill();
  K.fillRect(-34, -18, 68, 8);
  K.fillStyle = "#27222f";
  K.font = `900 34px ${FONT}`;
  K.textAlign = "center";
  K.textBaseline = "middle";
  K.fillText(t, 0, 14);
}
function iconCanvas(kind) {
  const c = document.createElement("canvas");
  c.width = c.height = 132;
  const old = K;
  K = c.getContext("2d");
  K.translate(66, 66);
  try {
    (ICON[kind] || ICON.star)();
  } catch {}
  K = old;
  return c;
}
function fill(sel, kinds) {
  card.querySelectorAll(sel).forEach((q, i) => q.replaceWith(Object.assign(iconCanvas(kinds[i]), { className: q.className })));
}

// =====================================================================
// City looks (visual only)
// =====================================================================
const BASE_COL = {};
const LOOKS = {
  day: { n: "Daytime", need: 1 },
  golden: { n: "Golden hour", need: 3, tint: "rgba(255,140,40,.17)", sw: ["#e9a14a", "#93c66f"] },
  night: { n: "Night shift", need: 6, night: true, sw: ["#1c2148", "#f4b41a"] },
  snow: { n: "Snow day", need: 10, snow: true, sw: ["#eef2f5", "#5a95b0"] },
};
const LK = () => (LOOKS[S.look] && S.day >= LOOKS[S.look].need ? LOOKS[S.look] : LOOKS.day);
function applyLook() {
  if (!BASE_COL.grass) Object.assign(BASE_COL, COL);
  Object.assign(COL, BASE_COL);
  if (LK().snow) Object.assign(COL, { grass: "#eef2f5", grass2: "#e5ebef", dot: "#d3dbe1", tree1: "#5d8f6a", tree2: "#eef4f4", water: "#5a95b0", water2: "#7aaec4", walk: "#e4e2dc" });
}

// =====================================================================
// The menu sheet, matching the other arcade games
// =====================================================================
const ov = $("ov");
const card = $("card");
let page = null;
let knocks = [];
const hdr = (h, p) => `<div class="bar"><button data-a="back" aria-label="Back"><svg viewBox="0 0 9 16"><path d="M7.5 1.5 1.5 8l6 6.5"/></svg></button><h2>${h}</h2></div>${p ? `<p>${p}</p>` : ""}`;
const count = () => Object.keys(STAMPS).filter((k) => earned.has(k)).length;
const money = (n) => `$${Math.floor(n).toLocaleString("en-US")}`;
const swRow = (a, c, k, name, on) => `<button class="row" data-a="${a}" role="switch" aria-checked="${on}">${ico(c, k)}<span><b>${name}</b></span><i class="sw"></i></button>`;
const links = () =>
  `<div class="list"><button class="row" data-a="stamps">${ico("#c23a8e", "star")}<span><b>Stamps</b></span><i class="val">${count()} of ${Object.keys(STAMPS).length}</i>${I.go}</button><button class="row" data-a="look">${ico("#6f55c9", "look")}<span><b>City look</b></span><i class="val">${LK().n}</i>${I.go}</button>${S.dev ? `<button class="row" data-a="dev">${ico("#5b5f6b", "dev")}<span><b>Developer</b></span>${I.go}</button>` : ""}</div>`;
function dailyRow() {
  const t = TWISTS[twistOf(today())];
  const d = S.daily.date === today() ? S.daily.best : 0;
  const run = savedRun();
  const streak = S.daily.last === today() || S.daily.last === today(-1) ? S.daily.streak || 0 : 0;
  return `<div class="list"><button class="row today" data-a="daily"><canvas></canvas><span><b>Today: ${t[0]}</b>${run && run.daily ? "Carry on with today’s shift" : d ? `Today’s best: ${money(d)}` : `${t[1]} Goal ${money(DAILY_GOAL)}.`}${streak > 1 ? `<em>${streak} days in a row</em>` : ""}</span>${I.go}</button></div>`;
}
function howList() {
  const rows = [
    ["cab", "#f4b41a", "Pick up anyone waving", "Drive up to someone with a bubble over their head and stop next to them. They hop in."],
    ["pin", "#e8572e", "Follow the dots", "The dotted line is the road route to the drop-off. Stop in the orange circle to let them out."],
    ["coin", "#30b158", "Faster means a bigger tip", "The meter at the bottom shows how you’re doing. Full tips also add the most time to your shift clock."],
    ["time", "#d68a00", "Beat the shift clock", "Every drop-off adds seconds. Make the shift goal before the clock runs out and the day is done."],
    ["face", "#7c5ad6", "Every passenger is different", "<b style='display:inline;color:#e8572e'>!</b> is late, <b style='display:inline;color:#5fb07a'>~</b> gets carsick, <b style='display:inline;color:#7c5ad6'>»</b> loves a drift, <b style='display:inline;color:#2f9fc0'>*</b> wants the views, and <b style='display:inline;color:#d14f8c'>?</b> may change airports."],
    ["road", "#00838a", "Find the shortcuts", "Parking lots, the park path, an alley and more. The dotted route never uses them, so they beat the expected time."],
    ["cone", "#5b5f6b", "The city gets in the way", "Traffic, a drawbridge, double-parked trucks and parades. The waterfront opens on day 4 and the airport on day 7."],
  ];
  return `<div class="list">${rows.map(([k, c, b, s]) => `<div class="row">${ico(c, k)}<span><b>${b}</b>${s}</span></div>`).join("")}</div>
<p class="foot">${touchUI ? "Hold anywhere and the cab drives towards your finger. Let go to brake. Sharp turns at speed drift on their own." : "Hold the mouse where you want to go, or drive with WASD or the arrow keys."}<span class="kb"> Space drifts, P pauses, + and − zoom, 0 zooms back.</span></p>`;
}
function sheet(h, clear) {
  card.innerHTML = h;
  ov.className = "on" + (clear ? " clear" : "");
  card.scrollTop = 0;
}
function show() {
  const m = G.mode;
  document.body.classList.toggle("lobby", m === "menu");
  document.body.classList.toggle("paused", m === "paused" || m === "over");
  $("title").classList.toggle("off", m !== "menu");
  $("hud").classList.toggle("off", m === "menu" || m === "over");
  $("zoom").classList.toggle("off", m !== "drive" && m !== "paused");
  if (m === "drive" && !page) {
    ov.className = "";
    card.inert = true;
    return;
  }
  card.inert = false;
  const grab = '<div class="grab"></div>';
  const lobby = m === "menu";
  if (page === "how") return sheet(grab + hdr("How to play", "") + howList() + '<button class="go" data-a="back">Got it</button>', lobby);
  if (page === "stamps") {
    sheet(grab + hdr("Stamps", "Collect them over every shift. They stay with you.") + `<div class="grid">${Object.entries(STAMPS).map(([k, [n, d]]) => `<div class="stamp${earned.has(k) ? "" : " no"}"><canvas></canvas><b>${n}</b>${d}</div>`).join("")}</div>`, lobby);
    fill(".stamp canvas", Object.values(STAMPS).map((s) => s[2]));
    return;
  }
  if (page === "look") {
    return sheet(
      grab +
        hdr("City look", "Every look drives the same. Finish more days to unlock more.") +
        `<div class="list" role="radiogroup">${Object.entries(LOOKS)
          .map(([k, l]) => {
            const locked = S.day < l.need;
            const sw = l.sw || ["#93c66f", "#4b4f5d"];
            return `<button class="row" role="radio" aria-checked="${LK() === l}" data-l="${k}" ${locked ? "disabled" : ""}><i style="width:40px;height:40px;border-radius:12px;flex:none;background:linear-gradient(135deg,${sw[0]} 50%,${sw[1]} 50%)"></i><span><b>${l.n}</b>${locked ? `Unlocks when you reach day ${l.need}` : ""}</span>${LK() === l ? I.tick : ""}</button>`;
          })
          .join("")}</div>`,
      lobby,
    );
  }
  if (page === "dev") {
    const st = (k, n, v) => `<div class="row"><span><b>${n}</b></span><button class="stp" data-d="${k}:-1" aria-label="Less">−</button><b class="num">${v}</b><button class="stp" data-d="${k}:1" aria-label="More">+</button></div>`;
    const sw = (k, n) => `<button class="row" data-d="${k}:1" role="switch" aria-checked="${dv[k]}"><span><b>${n}</b></span><i class="sw"></i></button>`;
    return sheet(grab + hdr("Developer", "Test runs never touch your save, stamps, days or best.") + `<div class="list dev">${st("day", "Day", dv.day)}</div><div class="list dev">${sw("endless", "Endless clock")}${sw("city", "Whole city open")}</div><button class="go" data-a="launch">Launch</button><button class="sub" data-a="devoff">Hide this menu</button>`, lobby);
  }
  if (m === "menu") {
    const run = savedRun();
    const first = S.fares === 0 && !run;
    const intro = first
      ? `<div class="list" style="margin-top:6px"><div class="row">${ico("#f4b41a", "cab")}<span><b>Pick up anyone waving</b>Stop next to them and they hop in.</span></div><div class="row">${ico("#30b158", "coin")}<span><b>Get there fast</b>The quicker the ride, the bigger the tip.</span></div><div class="row">${ico("#d68a00", "time")}<span><b>Beat the shift clock</b>Every drop-off buys time. Make the goal before it runs out.</span></div></div>`
      : '<div style="height:6px"></div>';
    const main = run
      ? `<button class="go" data-a="resume">${run.daily ? "Continue today’s shift" : `Continue day ${run.day}`}</button><button class="sub" data-a="new">${run.daily ? `Start day ${S.day} instead` : "Start the shift over"}</button>`
      : `<button class="go" data-a="new">${first ? "Play" : `Start day ${S.day}`}</button>`;
    const foot = S.best ? `<p class="foot" style="text-align:center">Best shift: <b>${money(S.best)}</b> · ${S.fares.toLocaleString("en-US")} fares driven</p>` : "";
    sheet(intro + main + '<div style="height:14px"></div>' + (S.fares > 0 ? dailyRow() + links() : S.dev ? links() : "") + `<div class="list"><button class="row" data-a="how">${ico("#2f62e0", "help")}<span><b>How to play</b></span>${I.go}</button></div>` + foot, true);
    if (S.fares > 0) fill(".today canvas", [TWISTS[twistOf(today())][2]]);
    return;
  }
  if (m === "paused") {
    const what = G.dev ? `Test run, day ${G.day}.` : G.daily ? `${TWISTS[tw()][0]}. ${TWISTS[tw()][1]}` : `Day ${G.day}.`;
    const chips = G.dev ? `<div class="chips">${Object.entries(SETOFF).map(([k, [n]]) => `<button data-e="${k}">${n}</button>`).join("")}</div>` : "";
    return sheet(
      `${grab}<h2>Paused</h2><p>${what} ${money(G.cash)} of the ${money(G.goal)} goal, with ${Math.ceil(G.clock)} seconds on the clock. The meter’s off.</p><div class="list">${swRow("sound", "#e8572e", "snd", "Sound", S.sound)}${swRow("vib", "#e08a00", "vib", "Vibration", S.vib)}<button class="row" data-a="how">${ico("#2f62e0", "help")}<span><b>How to play</b></span>${I.go}</button></div>${links()}${chips}<button class="go" data-a="play">Resume</button><button class="sub" data-a="home">${G.dev ? "End test run" : "Save and go to title"}</button>`,
    );
  }
  if (m === "over") {
    const R = G.result || { ok: false, day: G.day };
    const head = R.ok ? (G.dev ? "Test run done" : G.daily ? "Today’s shift done!" : `Day ${R.day} done!`) : R.rec ? "New best!" : "Shift over";
    let msg = R.ok ? `You made the ${money(G.goal)} goal.` : `You were ${money(G.goal - G.cash)} short of the ${money(G.goal)} goal.`;
    if (G.daily) msg += R.rec ? " That’s today’s best." : ` Today’s best is ${money(S.daily.best || 0)}.`;
    else if (R.rec) msg += " That’s your best shift yet.";
    if (G.daily && (S.daily.streak || 0) > 1) msg += ` ${S.daily.streak} days in a row.`;
    if (!R.ok && !G.daily && !G.dev) msg += " Have another go at the day.";
    if (newStamps.length) msg += ` New stamps: ${newStamps.map((k) => STAMPS[k][0]).join(", ")}.`;
    const tiers = G.tiers || [0, 0, 0, 0];
    const tot = Math.max(1, tiers.reduce((a, b) => a + b, 0));
    const W4 = [["Kept the change", 3], ["Nice tip", 2], ["Small tip", 1], ["No tip", 0]];
    const why = G.fares ? `<div class="list why"><b>How the tips went</b>${W4.map(([n, t]) => `<div><span>${n}</span><span>${tiers[t]}</span></div><i><u style="width:${Math.round((tiers[t] / tot) * 100)}%;background:${["var(--bad)", "#e28a3a", "#e2b23a", "var(--ok)"][t]}"></u></i>`).join("")}</div>` : "";
    const chips = [1, 2, 3, 4, 5]
      .filter((k) => SC_DIST[k] < unlocked() || S.found.includes(k))
      .map((k) => `<span class="${G.used.has(k) ? "got" : ""}">${S.found.includes(k) ? SHORTCUTS[k] : "A shortcut you haven’t found"}</span>`)
      .join("");
    const big = Math.max(money(G.cash).length, String(G.fares).length);
    const btns = G.daily
      ? `<button class="go shr" data-a="share">${I.share}<span>Share result</span></button><button class="sub" data-a="again">Try again</button>`
      : G.dev
        ? `<button class="go" data-a="launch">Run it again</button>`
        : `<button class="go" data-a="new">${R.ok ? `Start day ${S.day}` : "Try again"}</button><button class="sub shr" data-a="share">${I.share}<span>Share score</span></button>`;
    return sheet(
      `<h2 style="margin-top:12px">${head}</h2><p>${msg}</p><div class="list three"${big > 7 ? ' style="--n:22px"' : ""}><div><b>${money(G.cash)}</b><span>earned</span></div><div><b>${G.fares}</b><span>${G.fares === 1 ? "fare" : "fares"}</span></div><div><b>${G.full}</b><span>full tips</span></div></div>${why}${chips ? `<p class="foot" style="margin-top:0!important">Shortcuts this shift</p><div class="chips">${chips}</div>` : ""}${btns}<button class="sub" data-a="home">Title screen</button>`,
    );
  }
}
function brag() {
  const when = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (G.daily) return `I drove today’s Keep the Change (${TWISTS[tw()][0]}, ${when}) and made ${money(G.cash)} from ${G.fares} fares${G.full ? `, ${G.full} of them keeping the change` : ""}. Can you beat it?`;
  const d = G.result ? G.result.day : G.day;
  return `I drove day ${d} of Keep the Change and made ${money(G.cash)} from ${G.fares} fares${G.full ? `, ${G.full} of them keeping the change` : ""}. Can you beat it?`;
}
const SETOFF = {
  parade: ["Parade", () => {
    G.nextParade = 0;
    parade = null;
  }],
  bridge: ["Raise the bridge", () => {
    BRG.s = "warn";
    BRG.t = 0.1;
  }],
  truck: ["Truck", () => spawnTruck()],
  swap: ["Airport traveller", () => {
    const cx = Math.floor(car.x / T);
    const cy = Math.floor(car.y / T);
    const D = bfs(cx, cy, false);
    let best = -1;
    for (let i = 0; i < W * H; i++) if (D[i] >= 3 && D[i] <= 6 && M[i] === ROAD) best = i;
    if (best >= 0) G.waiting.push({ tx: best % W, ty: (best / W) | 0, x: ((best % W) + 0.5) * T, y: (((best / W) | 0) + 0.5) * T, side: [0, 0], lm: null, q: "swap", name: "Test", life: 60, b: 0, ph: 0, fade: 0 });
  }],
  end: ["End the shift", () => {
    G.clock = 0.01;
    G.endless = false;
  }],
};
function act(a) {
  audio();
  tone(660, 0.05, "triangle", 0.05);
  if (a === "back") {
    page = null;
    return show();
  }
  if (a === "how" || a === "stamps" || a === "look" || a === "dev") {
    page = a;
    return show();
  }
  if (a === "sound") {
    S.sound = !S.sound;
    persist();
    if (!S.sound) {
      stopEngine();
      if (AC) AC.suspend();
    } else if (AC) AC.resume();
    card.querySelector('[data-a="sound"]')?.setAttribute("aria-checked", S.sound);
    return;
  }
  if (a === "vib") {
    S.vib = !S.vib;
    persist();
    buzz(20);
    card.querySelector('[data-a="vib"]')?.setAttribute("aria-checked", S.vib);
    return;
  }
  if (a === "share") return horse.share(brag());
  if (a === "launch") {
    S.dv = { ...dv };
    persist();
    return startShift({ dev: true });
  }
  if (a === "devoff") {
    S.dev = false;
    persist();
    page = null;
    return show();
  }
  if (a === "new") {
    clearRun();
    return startShift({});
  }
  if (a === "daily") {
    const r = savedRun();
    if (r && r.daily === today()) return restoreRun(r);
    return startShift({ daily: today() });
  }
  if (a === "again") return startShift({ daily: today() });
  if (a === "resume") {
    const r = savedRun();
    if (r) restoreRun(r);
    else show();
    return;
  }
  if (a === "play") return resumeGame();
  if (a === "home") return toTitle();
}
card.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.a) return act(b.dataset.a);
  if (b.dataset.l) {
    S.look = b.dataset.l;
    persist();
    applyLook();
    return show();
  }
  if (b.dataset.d) {
    const [k, n] = b.dataset.d.split(":");
    if (k === "day") dv.day = clamp(dv.day + +n, 1, 30);
    else dv[k] = !dv[k];
    S.dv = { ...dv };
    persist();
    return show();
  }
  if (b.dataset.e && SETOFF[b.dataset.e]) {
    SETOFF[b.dataset.e][1]();
    return resumeGame();
  }
});
// Five quick taps on the empty backdrop of the title screen open the developer menu.
ov.addEventListener("click", (e) => {
  if (e.target !== ov) return;
  if (G.mode === "menu" && !page) {
    const n = performance.now();
    knocks = [...knocks.filter((t) => n - t < 2500), n];
    if (knocks.length >= 5) {
      knocks = [];
      S.dev = true;
      persist();
      page = "dev";
      show();
    }
    return;
  }
  if (G.mode === "paused" && !page) resumeGame();
});
function toTitle() {
  if (G.dev) clearInput();
  else saveRun();
  G.mode = "menu";
  G.daily = null;
  G.dev = false;
  G.cityAll = false;
  G.endless = false;
  G.ride = null;
  G.waiting = [];
  G.day = S.day;
  page = null;
  parade = null;
  if (engine && AC) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.05);
  show();
}
function pauseGame() {
  if (G.mode !== "drive") return;
  G.mode = "paused";
  page = null;
  clearInput();
  saveRun();
  if (engine && AC) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.05);
  show();
}
function resumeGame() {
  if (G.mode !== "paused") return;
  G.mode = "drive";
  page = null;
  last = performance.now();
  show();
}
function buzz(ms) {
  if (S.vib && !G.dev) horse.vibrate(ms);
}

// =====================================================================
// Notes, pops and the HUD
// =====================================================================
const noteQ = [];
let noteT = 0;
function note(a, b = "", k = "tip", ms = 2600) {
  if (noteQ.some((n) => n.a === a && n.b === b)) return;
  noteQ.push({ a, b, k, ms });
}
function noteStep(dt) {
  const el = $("note");
  if (G.mode !== "drive") {
    if (el.classList.contains("on")) el.className = "";
    return;
  }
  noteT -= dt * 1000;
  if (noteT > 0) return;
  if (el.classList.contains("on")) {
    el.className = "";
    noteT = -1;
    return;
  }
  if (noteT > -300 || !noteQ.length) return;
  const n = noteQ.shift();
  $("nt").textContent = n.a;
  $("nb").textContent = n.b;
  $("nicon").innerHTML = I[NOTE_ICON[n.k] || "bell"];
  el.className = "on " + n.k;
  noteT = n.ms;
}
function addPop(x, y, text, col, life = 1.2) {
  pops.push({ x, y, text, col, t: 0, life });
}
function pumpEl(id) {
  const el = $(id);
  el.classList.remove("pump");
  void el.offsetWidth;
  el.classList.add("pump");
}
const hudCache = {};
function setText(id, v) {
  if (hudCache[id] === v) return;
  hudCache[id] = v;
  $(id).textContent = v;
}
function hud() {
  const c = G.clock;
  setText("clock", String(Math.max(0, Math.ceil(c))));
  const off = (119.4 * (1 - clamp(c / 60, 0, 1))).toFixed(1);
  if (hudCache.arc !== off) {
    hudCache.arc = off;
    $("arc").setAttribute("stroke-dashoffset", off);
  }
  $("ring").classList.toggle("low", G.mode === "drive" && c < 10);
  $("worry").style.opacity = G.mode === "drive" && c < 10 && !G.endless ? "0.7" : "0";
  setText("cash", money(G.cash));
  setText("dayn", G.dev ? "Test run" : G.daily ? "Daily" : `Day ${G.day}`);
  setText("goal", G.cash >= G.goal ? `Goal ${money(G.goal)} made!` : `Goal ${money(G.goal)}`);
  const gw = `${Math.round(clamp(G.cash / Math.max(1, G.goal), 0, 1) * 100)}%`;
  if (hudCache.gw !== gw) {
    hudCache.gw = gw;
    $("gbar").style.width = gw;
  }
  setText("fares", `${G.fares} ${G.fares === 1 ? "fare" : "fares"} · ${G.full} full ${G.full === 1 ? "tip" : "tips"}`);
  const r = G.mode === "drive" || G.mode === "paused" ? G.ride : null;
  $("fare").classList.toggle("off", !r);
  if (r) {
    setText("fwho", r.who);
    setText("fto", `to ${r.dest.n}`);
    setText("fsay", `“${r.say}”`);
    const p = clamp(r.t / r.eta / 1.6, 0, 1);
    $("needle").style.left = `calc(${(p * 100).toFixed(1)}% - 2px)`;
    const qm = { sick: "Queasy", speed: "Thrill", scenic: "Scenery" }[r.q];
    $("quirk").classList.toggle("show", !!qm);
    if (qm) {
      setText("qlbl", qm);
      setText("qval", r.q === "sick" ? (r.meter > 60 ? "careful!" : "okay") : r.q === "speed" ? `${r.driftT.toFixed(1)}s drifting` : `${Math.round((r.scene / Math.max(1, r.t)) * 100)}% views`);
      $("qbar").style.width = `${r.meter.toFixed(0)}%`;
      $("qbar").style.background = r.q === "sick" ? (r.meter > 60 ? "var(--bad)" : "var(--ok)") : r.q === "speed" ? "#7c5ad6" : "#2f9fc0";
    }
  }
}

// =====================================================================
// Drawing
// =====================================================================
let cw = 0;
let ch = 0;
let dpr = 1;
function resize() {
  dpr = Math.min(2.5, devicePixelRatio || 1);
  cw = cv.clientWidth;
  ch = cv.clientHeight;
  cv.width = Math.round(cw * dpr);
  cv.height = Math.round(ch * dpr);
  cam.base = clamp(Math.min(cw, ch) / 440, 0.78, 1.35);
  cam.sc = cam.base * cam.z;
}
addEventListener("resize", resize);
new ResizeObserver(resize).observe(cv);
// Focus moving to a button outside the viewport can scroll the whole page; keep it pinned.
addEventListener("scroll", () => { if (scrollX || scrollY) scrollTo(0, 0); });
resize();

const COL = {
  walk: "#ddd3c1",
  road: "#4b4f5d",
  grass: "#93c66f",
  grass2: "#88bd66",
  water: "#4ea7c2",
  water2: "#6bbcd3",
  bridge: "#5a5e6b",
  lot: "#646877",
  path: "#dcc38f",
  alley: "#8a6a5c",
  board: "#b98d5d",
  runway: "#3f434e",
  line: "#f2d16b",
  dot: "#7fb45c",
  tree1: "#4f9a4a",
  tree2: "#67b25d",
};
function isInter(x, y) {
  return isRoadType(tileAt(x, y)) && isRoadType(tileAt(x, y - 1)) && isRoadType(tileAt(x, y + 1)) && isRoadType(tileAt(x - 1, y)) && isRoadType(tileAt(x + 1, y));
}
function drawTile(x, y, t) {
  const px = x * T;
  const py = y * T;
  const i = ix(x, y);
  switch (t) {
    case BLD:
      K.fillStyle = COL.walk;
      K.fillRect(px, py, T, T);
      break;
    case ROAD:
    case GATE: {
      K.fillStyle = COL.road;
      K.fillRect(px, py, T, T);
      const v = isRoadType(tileAt(x, y - 1)) && isRoadType(tileAt(x, y + 1));
      const h = isRoadType(tileAt(x - 1, y)) && isRoadType(tileAt(x + 1, y));
      K.fillStyle = COL.line;
      if (v && !h && colRole[x] === 0) for (let k = 0; k < 2; k++) K.fillRect(px + T - 1.5, py + 4 + k * 20, 3, 12);
      if (h && !v && rowRole[y] === 0) for (let k = 0; k < 2; k++) K.fillRect(px + 4 + k * 20, py + T - 1.5, 12, 3);
      // crosswalk stripes where a straight road meets an intersection
      K.fillStyle = "#ffffff55";
      if (v && !h) {
        if (isInter(x, y + 1)) for (let k = 0; k < 5; k++) K.fillRect(px + 3 + k * 8, py + T - 7, 4, 6);
        if (isInter(x, y - 1)) for (let k = 0; k < 5; k++) K.fillRect(px + 3 + k * 8, py + 1, 4, 6);
      }
      if (h && !v) {
        if (isInter(x + 1, y)) for (let k = 0; k < 5; k++) K.fillRect(px + T - 7, py + 3 + k * 8, 6, 4);
        if (isInter(x - 1, y)) for (let k = 0; k < 5; k++) K.fillRect(px + 1, py + 3 + k * 8, 6, 4);
      }
      if (t === GATE && !gateOpen(i)) {
        K.fillStyle = "#f4b41a";
        K.fillRect(px + 4, py + 15, T - 8, 10);
        K.fillStyle = "#27222f";
        for (let k = 0; k < 4; k++) K.fillRect(px + 6 + k * 8, py + 15, 4, 10);
      }
      break;
    }
    case GRASS:
    case TREE: {
      K.fillStyle = hash(x, y) & 1 ? COL.grass : COL.grass2;
      K.fillRect(px, py, T, T);
      const hh = hash(x + 9, y + 3);
      K.fillStyle = COL.dot;
      K.fillRect(px + (hh % 30) + 4, py + ((hh >> 5) % 30) + 4, 3, 3);
      K.fillRect(px + ((hh >> 10) % 30) + 4, py + ((hh >> 15) % 30) + 4, 3, 3);
      break;
    }
    case WATER: {
      K.fillStyle = COL.water;
      K.fillRect(px, py, T, T);
      K.strokeStyle = COL.water2;
      K.lineWidth = 2;
      const o = calm ? 0 : (G.t * 10 + hash(x, y) % 40) % 40;
      K.beginPath();
      K.moveTo(px + 6, py + ((o + 10) % 40));
      K.lineTo(px + 16, py + ((o + 10) % 40));
      K.moveTo(px + 22, py + ((o + 28) % 40));
      K.lineTo(px + 32, py + ((o + 28) % 40));
      K.stroke();
      break;
    }
    case BRIDGE:
      K.fillStyle = COL.bridge;
      K.fillRect(px, py, T, T);
      K.fillStyle = "#c9c2b4";
      if (!isRoadType(tileAt(x, y - 1))) K.fillRect(px, py, T, 4);
      if (!isRoadType(tileAt(x, y + 1))) K.fillRect(px, py + T - 4, T, 4);
      if (rowRole[y] === 0) {
        K.fillStyle = COL.line;
        K.fillRect(px + 4, py + T - 1.5, 12, 3);
        K.fillRect(px + 24, py + T - 1.5, 12, 3);
      }
      break;
    case DRAW:
      K.fillStyle = COL.water;
      K.fillRect(px, py, T, T);
      break; // the deck is drawn separately so it can lift
    case SHORT: {
      const id = SCI[i];
      const c = id === 2 ? COL.path : id === 3 ? COL.alley : id === 4 ? COL.board : COL.lot;
      if (id === 2) {
        K.fillStyle = hash(x, y) & 1 ? COL.grass : COL.grass2;
        K.fillRect(px, py, T, T);
      } else {
        K.fillStyle = c;
        K.fillRect(px, py, T, T);
      }
      if (id === 1 || id === 5) {
        K.fillStyle = "#ffffffaa";
        if ((y - (id === 1 ? 10 : 8)) % 3 === 0) for (let k = 0; k < 4; k++) K.fillRect(px + k * 10, py, 2, 12);
        if (hash(x, y) % 4 === 0) {
          K.fillStyle = CARCOL[hash(y, x) % CARCOL.length];
          K.fillRect(px + 13, py + 2, 14, 9);
        }
      }
      if (id === 3) {
        K.strokeStyle = "#00000022";
        K.lineWidth = 1;
        K.beginPath();
        for (let k = 0; k < 4; k++) {
          K.moveTo(px, py + k * 10 + 5);
          K.lineTo(px + T, py + k * 10 + 5);
        }
        K.stroke();
      }
      if (id === 4) {
        K.fillStyle = "#00000022";
        for (let k = 0; k < 5; k++) K.fillRect(px, py + k * 8, T, 1.5);
      }
      break;
    }
    case RUNWAY:
      K.fillStyle = COL.runway;
      K.fillRect(px, py, T, T);
      if (x === 61 && y % 2 === 0) {
        K.fillStyle = "#ffffffcc";
        K.fillRect(px + 17, py + 6, 6, 28);
      }
      break;
  }
}
function drawDrawbridge() {
  const L = BRG.lift;
  const x0 = 26 * T;
  const y0 = 22 * T;
  const w = 5 * T;
  const h = 2 * T;
  // the two leaves fold up from each bank
  const gap = (w / 2) * L;
  K.fillStyle = "#00000033";
  K.fillRect(x0, y0 + h, w, 6);
  for (const s of [0, 1]) {
    const lx = s === 0 ? x0 : x0 + w / 2 + gap;
    const lw = w / 2 - gap;
    if (lw <= 1) continue;
    K.fillStyle = L > 0.02 ? "#6b6f7c" : COL.bridge;
    K.fillRect(lx, y0, lw, h);
    K.fillStyle = "#c9c2b4";
    K.fillRect(lx, y0, lw, 4);
    K.fillRect(lx, y0 + h - 4, lw, 4);
    K.fillStyle = COL.line;
    for (let k = 0; k < lw - 12; k += 20) K.fillRect(lx + 4 + k, y0 + T - 1.5, 12, 3);
  }
  // lift towers and lights
  for (const sx of [x0 - 6, x0 + w - 4]) {
    for (const sy of [y0 - 8, y0 + h]) {
      K.fillStyle = "#3a3d47";
      K.fillRect(sx, sy, 10, 8);
      const on = BRG.s !== "down" && (calm || Math.floor(G.t * 4) % 2 === 0);
      K.fillStyle = on ? "#ff4b3a" : "#5a2f2f";
      K.beginPath();
      K.arc(sx + 5, sy + 4, 3, 0, Math.PI * 2);
      K.fill();
    }
  }
  // a sailboat sliding through while it's up
  if (BRG.s === "up" && BRG.boat > -1.5) {
    const by = (BRG.boat - 1) * T * 3 + 10 * T;
    drawBoat(28.5 * T, by, Math.PI / 2, "#f6f2ea", true);
  }
}
function drawBoat(x, y, h, col, sail) {
  K.save();
  K.translate(x, y);
  K.rotate(h);
  K.fillStyle = "#00000030";
  K.beginPath();
  K.ellipse(3, 4, 30, 11, 0, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = col;
  K.beginPath();
  K.moveTo(32, 0);
  K.quadraticCurveTo(10, -12, -26, -9);
  K.lineTo(-26, 9);
  K.quadraticCurveTo(10, 12, 32, 0);
  K.fill();
  if (sail) {
    K.fillStyle = "#ffffff";
    K.beginPath();
    K.moveTo(8, 0);
    K.lineTo(-18, -2);
    K.lineTo(-14, 14);
    K.closePath();
    K.fill();
    K.strokeStyle = "#8a6a5c";
    K.lineWidth = 2;
    K.beginPath();
    K.moveTo(8, 0);
    K.lineTo(-20, 0);
    K.stroke();
  }
  K.restore();
}
function roofRect(l) {
  const ins = 5;
  const x = l.x + ins;
  const y = l.y + ins;
  const w = l.w - ins * 2;
  const h = l.h - ins * 2;
  K.fillStyle = "#00000030";
  rr(x + 4, y + 5, w, h, 5);
  K.fill();
  K.fillStyle = l.col;
  rr(x, y, w, h, 5);
  K.fill();
  if (LK().snow) {
    K.fillStyle = "#ffffffb0";
    rr(x + 2, y + 2, w - 4, h - 4, 4);
    K.fill();
  }
  if (l.kind === "house") {
    K.fillStyle = "#ffffff26";
    if (w >= h) K.fillRect(x + 3, y + 3, w - 6, h / 2 - 3);
    else K.fillRect(x + 3, y + 3, w / 2 - 3, h - 6);
    K.fillStyle = "#00000022";
    if (w >= h) K.fillRect(x + 3, y + h / 2 - 1, w - 6, 2);
    else K.fillRect(x + w / 2 - 1, y + 3, 2, h - 6);
  } else if (l.kind === "mall" || l.kind === "terminal" || l.kind === "warehouse" || l.kind === "market") {
    K.fillStyle = "#ffffff30";
    for (let k = 10; k < w - 10; k += 22) K.fillRect(x + k, y + 8, 10, h - 16);
  } else if (l.kind === "tower") {
    K.fillStyle = "#4e6d8c";
    K.beginPath();
    K.arc(x + w / 2, y + h / 2, Math.min(w, h) / 3, 0, Math.PI * 2);
    K.fill();
  }
}
function rr(x, y, w, h, r) {
  K.beginPath();
  K.moveTo(x + r, y);
  K.arcTo(x + w, y, x + w, y + h, r);
  K.arcTo(x + w, y + h, x, y + h, r);
  K.arcTo(x, y + h, x, y, r);
  K.arcTo(x, y, x + w, y, r);
  K.closePath();
}
function drawTree(x, y) {
  const px = (x + 0.5) * T + ((hash(x, y) % 9) - 4);
  const py = (y + 0.5) * T + ((hash(y, x) % 9) - 4);
  const r = 13 + (hash(x, y) % 5);
  K.fillStyle = "#00000030";
  K.beginPath();
  K.arc(px + 4, py + 5, r, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = COL.tree1;
  K.beginPath();
  K.arc(px, py, r, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = COL.tree2;
  K.beginPath();
  K.arc(px - r * 0.3, py - r * 0.3, r * 0.55, 0, Math.PI * 2);
  K.fill();
}
function drawCar(x, y, h, col, len, wid, opt = {}) {
  K.save();
  K.translate(x, y);
  K.rotate(h);
  K.globalAlpha = opt.alpha ?? 1;
  K.fillStyle = "#00000035";
  rr(-len / 2 + 3, -wid / 2 + 4, len, wid, 5);
  K.fill();
  K.fillStyle = col;
  rr(-len / 2, -wid / 2, len, wid, 5);
  K.fill();
  K.fillStyle = "#1f2a36cc";
  rr(len * 0.08, -wid / 2 + 2.5, len * 0.22, wid - 5, 2);
  K.fill();
  rr(-len * 0.36, -wid / 2 + 3, len * 0.15, wid - 6, 2);
  K.fill();
  K.fillStyle = "#fff6c8";
  K.fillRect(len / 2 - 2.5, -wid / 2 + 2, 2.5, 3);
  K.fillRect(len / 2 - 2.5, wid / 2 - 5, 2.5, 3);
  K.fillStyle = opt.brake ? "#ff4b3a" : "#9b2e2e";
  K.fillRect(-len / 2, -wid / 2 + 2, 2, 3);
  K.fillRect(-len / 2, wid / 2 - 5, 2, 3);
  if (opt.taxi) {
    K.fillStyle = "#27222f";
    for (let k = 0; k < 6; k++) {
      K.fillRect(-len / 2 + 5 + k * 4, -wid / 2, 2, 2);
      K.fillRect(-len / 2 + 5 + k * 4, wid / 2 - 2, 2, 2);
    }
    K.fillStyle = opt.lit ? "#fffbe6" : "#6b6470";
    rr(-5, -4, 9, 8, 2);
    K.fill();
    if (opt.lit) {
      K.fillStyle = "#f4b41a";
      K.fillRect(-3, -1.5, 5, 3);
    }
  }
  K.restore();
}
function drawTruck(t) {
  K.save();
  K.translate(t.x, t.y);
  if (t.v) K.rotate(Math.PI / 2);
  const len = 36;
  const wid = 20;
  K.fillStyle = "#00000035";
  rr(-len / 2 + 3, -wid / 2 + 4, len, wid, 3);
  K.fill();
  K.fillStyle = t.col;
  rr(-len / 2, -wid / 2, len - 9, wid, 2);
  K.fill();
  K.fillStyle = "#3b6fd4";
  rr(len / 2 - 9, -wid / 2 + 1, 9, wid - 2, 3);
  K.fill();
  K.fillStyle = "#1f2a36cc";
  K.fillRect(len / 2 - 5, -wid / 2 + 3, 3, wid - 6);
  const on = calm || Math.floor(G.t * 3) % 2 === 0;
  K.fillStyle = on ? "#ffb02e" : "#7a5a20";
  for (const [a, b] of [[-len / 2, -wid / 2], [-len / 2, wid / 2 - 3], [len / 2 - 3, -wid / 2], [len / 2 - 3, wid / 2 - 3]]) K.fillRect(a, b, 3, 3);
  K.restore();
}
function drawParade() {
  const p = parade.p;
  const x0 = p.x0 * T;
  const x1 = (p.x1 + 1) * T;
  const y0 = p.y * T;
  // barricades at both ends
  for (const bx of [x0 - 2, x1 - 6]) {
    K.fillStyle = "#f4b41a";
    K.fillRect(bx, y0 + 2, 8, 2 * T - 4);
    K.fillStyle = "#e8572e";
    for (let k = 0; k < 8; k++) K.fillRect(bx, y0 + 4 + k * 10, 8, 4);
  }
  const span = x1 - x0 - 30;
  const FL = ["#e8572e", "#7c5ad6", "#2f9fc0", "#5aa36a", "#d14f8c"];
  for (let k = 0; k < 5; k++) {
    const fx = x0 + 15 + ((parade.pos * T + k * T * 2.6) % span);
    const fy = y0 + T + Math.sin(G.t * 3 + k) * (calm ? 0 : 3);
    K.fillStyle = "#00000030";
    rr(fx - 20 + 3, fy - 14 + 4, 40, 28, 8);
    K.fill();
    K.fillStyle = FL[k % FL.length];
    rr(fx - 20, fy - 14, 40, 28, 8);
    K.fill();
    K.fillStyle = "#ffffffaa";
    K.beginPath();
    K.arc(fx, fy, 7, 0, Math.PI * 2);
    K.fill();
    // balloons
    for (let b = 0; b < 3; b++) {
      K.fillStyle = FL[(k + b + 1) % FL.length];
      K.beginPath();
      K.arc(fx - 12 + b * 12, fy - 22 + Math.sin(G.t * 2 + b) * (calm ? 0 : 2), 5, 0, Math.PI * 2);
      K.fill();
    }
  }
}
function drawPerson(w) {
  const sx = w.x + w.side[0] * 18;
  const sy = w.y + w.side[1] * 18;
  const a = 1 - w.fade;
  K.globalAlpha = a;
  // stop zone
  const pulse = calm ? 0.5 : (Math.sin(G.t * 4 + w.ph) + 1) / 2;
  K.strokeStyle = QUIRK[w.q].col;
  K.lineWidth = 3;
  K.setLineDash([6, 6]);
  K.beginPath();
  K.arc(w.x, w.y, 26 + pulse * 4, 0, Math.PI * 2);
  K.stroke();
  K.setLineDash([]);
  if (w.b > 0) {
    K.strokeStyle = "#ffffff";
    K.lineWidth = 4;
    K.beginPath();
    K.arc(w.x, w.y, 30, -Math.PI / 2, -Math.PI / 2 + (w.b / 0.35) * Math.PI * 2);
    K.stroke();
  }
  // the person, waving
  K.fillStyle = "#00000030";
  K.beginPath();
  K.arc(sx + 2, sy + 3, 7, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = QUIRK[w.q].col;
  K.beginPath();
  K.arc(sx, sy, 7, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = "#f1c9a5";
  K.beginPath();
  K.arc(sx, sy, 4, 0, Math.PI * 2);
  K.fill();
  const wave = calm ? 0 : Math.sin(G.t * 9 + w.ph) * 0.6;
  K.strokeStyle = "#f1c9a5";
  K.lineWidth = 3;
  K.lineCap = "round";
  K.beginPath();
  K.moveTo(sx + 4, sy - 2);
  K.lineTo(sx + 4 + Math.cos(-1.2 + wave) * 10, sy - 2 + Math.sin(-1.2 + wave) * 10);
  K.stroke();
  // bubble
  const bx = sx + 4;
  const by = sy - 26;
  K.fillStyle = "#fffdf7";
  rr(bx - 11, by - 10, 22, 20, 8);
  K.fill();
  K.beginPath();
  K.moveTo(bx - 3, by + 9);
  K.lineTo(bx + 1, by + 15);
  K.lineTo(bx + 4, by + 9);
  K.fill();
  K.fillStyle = QUIRK[w.q].col;
  K.font = `800 14px ${FONT}`;
  K.textAlign = "center";
  K.textBaseline = "middle";
  K.fillText(QUIRK[w.q].glyph, bx, by + 1);
  K.globalAlpha = 1;
}
function drawDest(r) {
  const x = (r.dest.x + 0.5) * T;
  const y = (r.dest.y + 0.5) * T;
  const pulse = calm ? 0.5 : (Math.sin(G.t * 5) + 1) / 2;
  K.fillStyle = "#e8572e33";
  K.beginPath();
  K.arc(x, y, 30 + pulse * 5, 0, Math.PI * 2);
  K.fill();
  K.strokeStyle = "#e8572e";
  K.lineWidth = 4;
  K.beginPath();
  K.arc(x, y, 28, 0, Math.PI * 2);
  K.stroke();
  if (r.b > 0) {
    K.strokeStyle = "#ffffff";
    K.beginPath();
    K.arc(x, y, 33, -Math.PI / 2, -Math.PI / 2 + (r.b / 0.35) * Math.PI * 2);
    K.stroke();
  }
  // checkered flag
  K.fillStyle = "#27222f";
  K.fillRect(x - 1, y - 40, 3, 30);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      K.fillStyle = (i + j) % 2 ? "#27222f" : "#ffffff";
      K.fillRect(x + 2 + i * 5, y - 40 + j * 5, 5, 5);
    }
}
function drawRoute() {
  const r = G.ride;
  let target = null;
  if (r) target = r.dest;
  else if (G.waiting.length) {
    let best = null;
    let bd = 1e9;
    for (const w of G.waiting) {
      if (w.life <= 0) continue;
      const d = Math.hypot(w.x - car.x, w.y - car.y);
      if (d < bd) (bd = d), (best = w);
    }
    if (best) target = { x: best.tx, y: best.ty };
  }
  if (!target) return;
  const D = routeTo(target.x, target.y);
  let i = nearestRoad(D, car.x, car.y);
  if (i < 0) return;
  K.fillStyle = r ? "#ffffffcc" : "#ffffff66";
  let steps = 0;
  while (D[i] > 0 && steps < 90) {
    const x = i % W;
    const y = (i / W) | 0;
    let nxt = -1;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (inb(nx, ny) && D[ix(nx, ny)] === D[i] - 1) {
        nxt = ix(nx, ny);
        break;
      }
    }
    if (nxt < 0) break;
    const ax = (x + 0.5) * T;
    const ay = (y + 0.5) * T;
    const bx = ((nxt % W) + 0.5) * T;
    const by = (((nxt / W) | 0) + 0.5) * T;
    if (steps > 0) {
      K.beginPath();
      K.arc(ax, ay, 3.5, 0, Math.PI * 2);
      K.fill();
    }
    K.beginPath();
    K.arc((ax + bx) / 2, (ay + by) / 2, 3.5, 0, Math.PI * 2);
    K.fill();
    i = nxt;
    steps++;
  }
}
function drawLabels(x0, y0, x1, y1) {
  K.font = `700 11px ${FONT}`;
  K.textAlign = "center";
  K.textBaseline = "middle";
  for (const l of LM) {
    if (l.sx < x0 - 80 || l.sx > x1 + 80 || l.sy < y0 - 20 || l.sy > y1 + 20) continue;
    const name = l.n.replace(/^the /, "");
    const w = K.measureText(name).width + 12;
    const dest = G.ride && G.ride.dest === l;
    K.fillStyle = dest ? "#e8572e" : "#27222fdd";
    rr(l.sx - w / 2, l.sy - 9, w, 18, 9);
    K.fill();
    K.fillStyle = "#fffdf7";
    K.fillText(name, l.sx, l.sy + 0.5);
  }
  K.font = `800 16px ${FONT}`;
  K.fillStyle = "#ffffffcc";
  for (const s of BIGSIGNS) K.fillText(s.t, s.x, s.y);
  // locked district notes
  K.font = `700 12px ${FONT}`;
  if (unlocked() < 2)
    for (const y of [8, 22, 36]) {
      signAt("Opens day 4", 25 * T, y * T - 12);
    }
  if (unlocked() < 3)
    for (const y of [8, 29]) {
      signAt("Opens day 7", 43 * T, y * T - 12);
    }
}
function signAt(text, x, y) {
  const w = K.measureText(text).width + 14;
  K.fillStyle = "#27222fdd";
  rr(x - w / 2, y - 9, w, 18, 9);
  K.fill();
  K.fillStyle = "#fffdf7";
  K.fillText(text, x, y + 0.5);
}
function drawEdgeArrows() {
  const items = [];
  if (G.ride) items.push({ x: (G.ride.dest.x + 0.5) * T, y: (G.ride.dest.y + 0.5) * T, col: "#e8572e" });
  else for (const w of G.waiting) if (w.life > 0) items.push({ x: w.x, y: w.y, col: QUIRK[w.q].col });
  const top = 84;
  const bottom = G.ride ? 150 : 30;
  for (const it of items) {
    const sx = cw / 2 + (it.x - cam.x) * cam.sc;
    const sy = ch / 2 + (it.y - cam.y) * cam.sc;
    if (sx > 20 && sx < cw - 20 && sy > top && sy < ch - bottom) continue;
    const ang = Math.atan2(sy - ch / 2, sx - cw / 2);
    const ex = clamp(sx, 26, cw - 26);
    const ey = clamp(sy, top, ch - bottom);
    const dist = Math.round(Math.hypot(it.x - car.x, it.y - car.y) / T) * 10;
    K.save();
    K.translate(ex, ey);
    K.fillStyle = it.col;
    K.strokeStyle = "#fffdf7";
    K.lineWidth = 2.5;
    K.save();
    K.rotate(ang);
    K.beginPath();
    K.moveTo(16, 0);
    K.lineTo(-8, -11);
    K.lineTo(-3, 0);
    K.lineTo(-8, 11);
    K.closePath();
    K.fill();
    K.stroke();
    K.restore();
    K.font = `800 12px ${FONT}`;
    K.textAlign = "center";
    K.textBaseline = "middle";
    K.fillStyle = "#fffdf7";
    K.strokeStyle = "#27222f";
    K.lineWidth = 3;
    const ty = ey > ch / 2 ? -20 : 22;
    K.strokeText(`${dist}m`, 0, ty);
    K.fillText(`${dist}m`, 0, ty);
    K.restore();
  }
}

function drawNight(a, sx, sy) {
  K.fillStyle = "rgba(10,14,44,.6)";
  K.fillRect(0, 0, cw, ch);
  K.setTransform(a, 0, 0, a, dpr * (cw / 2 - (cam.x + sx) * cam.sc), dpr * (ch / 2 - (cam.y + sy) * cam.sc));
  K.globalCompositeOperation = "lighter";
  const glow = (x, y, r, c) => {
    const g = K.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, "rgba(0,0,0,0)");
    K.fillStyle = g;
    K.beginPath();
    K.arc(x, y, r, 0, Math.PI * 2);
    K.fill();
  };
  const W2 = cw / 2 / cam.sc;
  const H2 = ch / 2 / cam.sc;
  const tx0 = Math.max(0, Math.floor((cam.x - W2) / T));
  const tx1 = Math.min(W - 1, Math.ceil((cam.x + W2) / T));
  const ty0 = Math.max(0, Math.floor((cam.y - H2) / T));
  const ty1 = Math.min(H - 1, Math.ceil((cam.y + H2) / T));
  for (let y = ty0; y <= ty1; y++)
    for (let x = tx0; x <= tx1; x++) if (colRole[x] === 0 && rowRole[y] === 0 && isInter(x, y)) glow(x * T, y * T, 70, "rgba(255,200,120,.32)");
  const lamps = (c, len, op) => {
    const fx = Math.cos(c.h);
    const fy = Math.sin(c.h);
    for (let k = 1; k <= 3; k++) glow(c.x + fx * len * k, c.y + fy * len * k, 16 + k * 9, `rgba(255,240,190,${op / k})`);
  };
  for (const c of ai) if (onScreen(c.x, c.y, 60)) lamps(c, 16, 0.35);
  if (G.mode !== "menu") lamps(car, 22, 0.55);
  for (const w of G.waiting) if (w.life > 0) glow(w.x, w.y, 40, "rgba(255,210,90,.3)");
  if (G.ride) glow((G.ride.dest.x + 0.5) * T, (G.ride.dest.y + 0.5) * T, 60, "rgba(255,120,70,.4)");
  K.globalCompositeOperation = "source-over";
  K.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function drawRain() {
  K.strokeStyle = "rgba(220,235,255,.35)";
  K.lineWidth = 1.5;
  K.beginPath();
  const n = calm ? 40 : 110;
  for (let i = 0; i < n; i++) {
    const h0 = hash(i, 17);
    const sp = calm ? 0 : G.t * (500 + (h0 % 300));
    const x = ((h0 % 2000) / 2000) * (cw + 60) - 30;
    const y = ((((h0 >> 11) % 2000) / 2000) * (ch + 40) + sp) % (ch + 40) - 20;
    K.moveTo(x, y);
    K.lineTo(x - 4, y + 14);
  }
  K.stroke();
  K.fillStyle = "rgba(60,80,120,.10)";
  K.fillRect(0, 0, cw, ch);
}
function draw() {
  const W2 = cw / 2 / cam.sc;
  const H2 = ch / 2 / cam.sc;
  let sx = 0;
  let sy = 0;
  if (G.shake > 0.1) {
    sx = rnd(-G.shake, G.shake);
    sy = rnd(-G.shake, G.shake);
  }
  K.setTransform(1, 0, 0, 1, 0, 0);
  K.fillStyle = "#3d4150";
  K.fillRect(0, 0, cv.width, cv.height);
  const a = dpr * cam.sc;
  K.setTransform(a, 0, 0, a, dpr * (cw / 2 - (cam.x + sx) * cam.sc), dpr * (ch / 2 - (cam.y + sy) * cam.sc));
  const vx0 = cam.x - W2;
  const vy0 = cam.y - H2;
  const vx1 = cam.x + W2;
  const vy1 = cam.y + H2;
  const tx0 = Math.max(0, Math.floor(vx0 / T) - 1);
  const ty0 = Math.max(0, Math.floor(vy0 / T) - 1);
  const tx1 = Math.min(W - 1, Math.floor(vx1 / T) + 1);
  const ty1 = Math.min(H - 1, Math.floor(vy1 / T) + 1);
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) drawTile(x, y, M[ix(x, y)]);
  // the park path, one smooth stroke over its tiles
  if (vx0 < 23 * T && vy1 > 16 * T && vy0 < 30 * T) {
    K.strokeStyle = "#cdb27c";
    K.lineCap = "round";
    K.lineWidth = 38;
    K.beginPath();
    K.moveTo(3.4 * T, 17.4 * T);
    K.lineTo(21.6 * T, 28.6 * T);
    K.stroke();
    K.strokeStyle = COL.path;
    K.lineWidth = 32;
    K.stroke();
  }
  // seaplane dock
  if (vx0 < 30 * T && vx1 > 25 * T) {
    K.fillStyle = COL.board;
    K.fillRect(26 * T, 32.6 * T, 2.2 * T, 0.5 * T);
    K.fillRect(27.6 * T, 32 * T, 0.4 * T, 1.8 * T);
    drawBoat(28.9 * T, 31.6 * T, 0, "#e8572e", false);
    K.fillStyle = "#fffdf7";
    K.fillRect(28.4 * T, 31.25 * T, 0.25 * T, 0.7 * T);
    drawBoat(27.2 * T, 2.6 * T, 0.2, "#f6f2ea", false);
  }
  if (vx0 < 31 * T && vx1 > 26 * T && vy0 < 24 * T && vy1 > 22 * T) drawDrawbridge();
  // skid marks
  if (skids.length) {
    K.lineWidth = 3;
    K.lineCap = "round";
    for (const s of skids) {
      K.strokeStyle = `rgba(30,30,36,${s.a.toFixed(2)})`;
      K.beginPath();
      K.moveTo(s.x1, s.y1);
      K.lineTo(s.x2, s.y2);
      K.stroke();
    }
  }
  if (G.mode === "drive" || G.mode === "paused") drawRoute();
  for (const l of LOTS) if (l.x < vx1 && l.x + l.w > vx0 && l.y < vy1 && l.y + l.h > vy0) roofRect(l);
  if (parade) drawParade();
  for (const t of trucks) if (onScreen(t.x, t.y, 40)) drawTruck(t);
  if (G.ride) drawDest(G.ride);
  for (const w of G.waiting) if (onScreen(w.x, w.y, 60)) drawPerson(w);
  for (const c of ai) if (onScreen(c.x, c.y, 40)) drawCar(c.x, c.y, c.h, c.col, c.len, 15, { alpha: c.fade, brake: c.v < 30 });
  // smoke
  for (const p of puffs) {
    K.fillStyle = `rgba(235,235,240,${(0.35 * (1 - p.t)).toFixed(2)})`;
    K.beginPath();
    K.arc(p.x, p.y, p.r * (1 + p.t), 0, Math.PI * 2);
    K.fill();
  }
  if (G.mode !== "menu") drawCar(car.x, car.y, car.h, "#f4b41a", 32, 17, { taxi: true, lit: !G.ride, brake: braking });
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) if (M[ix(x, y)] === TREE) drawTree(x, y);
  drawLabels(vx0, vy0, vx1, vy1);
  // pops
  K.textAlign = "center";
  K.textBaseline = "middle";
  for (const p of pops) {
    const k = p.t / p.life;
    K.globalAlpha = 1 - k * k;
    K.font = `800 ${p.text.length > 6 ? 15 : 19}px ${FONT}`;
    K.lineWidth = 4;
    K.strokeStyle = "#27222f";
    const yy = p.y - k * 30;
    K.strokeText(p.text, p.x, yy);
    K.fillStyle = p.col;
    K.fillText(p.text, p.x, yy);
  }
  K.globalAlpha = 1;
  // screen space
  K.setTransform(dpr, 0, 0, dpr, 0, 0);
  const look = LK();
  if (look.tint) {
    K.fillStyle = look.tint;
    K.fillRect(0, 0, cw, ch);
  }
  if (look.night) drawNight(a, sx, sy);
  else if (darkQ.matches) {
    K.fillStyle = "rgba(18,16,46,.22)";
    K.fillRect(0, 0, cw, ch);
  }
  if (tw() === "rain" && (G.mode === "drive" || G.mode === "paused")) drawRain();
  if (G.mode === "drive") {
    drawEdgeArrows();
    if (hold.id !== null) {
      const sx = cw / 2 + (car.x - cam.x) * cam.sc;
      const sy = ch / 2 + (car.y - cam.y) * cam.sc;
      K.strokeStyle = "rgba(255,253,247,.35)";
      K.lineWidth = 3;
      K.setLineDash([4, 8]);
      K.beginPath();
      K.moveTo(sx, sy);
      K.lineTo(hold.x, hold.y);
      K.stroke();
      K.setLineDash([]);
      K.strokeStyle = "rgba(255,253,247,.7)";
      K.beginPath();
      K.arc(hold.x, hold.y, 22, 0, Math.PI * 2);
      K.stroke();
    }
  }
}

// =====================================================================
// Loop and arcade wiring
// =====================================================================
let running = true;
let last = performance.now();
$("leaveArcade").onclick = () => horse.exit();
$("arcadeBook").onclick = () => horse.exit("stamps");
$("pause").onclick = (e) => {
  e.currentTarget.blur();
  if (G.mode === "drive") pauseGame();
  else if (G.mode === "paused") resumeGame();
};
$("zi").onclick = (e) => (zoom(1.25), e.currentTarget.blur());
$("zo").onclick = (e) => (zoom(0.8), e.currentTarget.blur());
$("zf").onclick = (e) => (zoom(0), e.currentTarget.blur());
horse.on("pause", () => {
  running = false;
  clearInput();
  if (G.mode === "drive") pauseGame();
  else saveRun();
  if (AC) AC.suspend();
});
horse.on("resume", () => {
  running = true;
  last = performance.now();
  if (AC && S.sound) AC.resume();
});
horse.on("close", () => {
  saveRun();
  persist();
});

function step(dt) {
  G.t += dt;
  bridgeStep(dt);
  aiStep(dt);
  truckStep(dt);
  paradeStep(dt);
  if (G.mode === "drive") {
    physics(dt);
    rideStep(dt);
  }
  // camera
  let tx;
  let ty;
  if (G.mode === "menu") {
    const k = calm ? 0 : G.t * 0.08;
    tx = 12 * T + Math.cos(k) * 5 * T;
    ty = 18 * T + Math.sin(k * 1.3) * 7 * T;
  } else {
    tx = car.x + car.vx * 0.35;
    ty = car.y + car.vy * 0.35;
  }
  const f = Math.min(1, dt * (G.mode === "menu" ? 1 : 5));
  cam.x += (tx - cam.x) * f;
  cam.y += (ty - cam.y) * f;
  const W2 = cw / 2 / cam.sc;
  const H2 = ch / 2 / cam.sc;
  cam.x = W * T > W2 * 2 ? clamp(cam.x, W2 - T, W * T - W2 + T) : (W * T) / 2;
  cam.y = H * T > H2 * 2 ? clamp(cam.y, H2 - T, H * T - H2 + T) : (H * T) / 2;
  G.shake *= Math.exp(-dt * 10);
  for (const s of skids) s.a -= dt * 0.04;
  while (skids.length && skids[0].a <= 0) skids.shift();
  for (let k = puffs.length - 1; k >= 0; k--) {
    puffs[k].t += dt * 1.6;
    if (puffs[k].t >= 1) puffs.splice(k, 1);
  }
  for (let k = pops.length - 1; k >= 0; k--) {
    pops[k].t += dt;
    if (pops[k].t >= pops[k].life) pops.splice(k, 1);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (running && G.mode !== "paused") step(dt);
  if (running) noteStep(dt);
  draw();
  hud();
  requestAnimationFrame(frame);
}
applyLook();
for (let i = 0; i < 12; i++) spawnAI(false);
show();
requestAnimationFrame(frame);
