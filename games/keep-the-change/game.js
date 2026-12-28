// Keep the Change — a top-down cab game for ofcourse.horse.
// This file is the body of async (horse) => { ... }.
const $ = (id) => document.getElementById(id);
const cv = $("c");
const K = cv.getContext("2d");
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
  dates: Array.isArray(S.dates) ? S.dates : [],
  found: Array.isArray(S.found) ? S.found : [],
  sound: S.sound !== false,
  seen: S.seen | 0,
};
function persist() {
  horse.storage.save = JSON.stringify(S);
}

const STAMPS = {
  first: "First fare",
  tips10: "Keep the change",
  carsick: "Smooth operator",
  shortcuts: "Local knowledge",
  otherport: "The other airport",
  floorit: "Joyride",
  scenic: "Scenic route",
  river: "Over the river",
  airport: "Cleared for takeoff",
  buzzer: "Buzzer beater",
  clean: "No dents",
  double: "Big night",
  day5: "Regular",
  day10: "Veteran",
  day15: "Cab legend",
  fares100: "Hundred fares",
  daily3: "Commuter",
  all: "Complete set",
};
const earned = new Set(S.earned.filter((k) => STAMPS[k]));
let newStamps = [];
function award(id, why) {
  if (earned.has(id) || !STAMPS[id]) return;
  earned.add(id);
  S.earned = [...earned];
  horse.unlock(id);
  newStamps.push(id);
  toast(`Stamp: ${STAMPS[id]}. ${why}`, 3200);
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
const unlocked = () => (G.day >= 7 ? 3 : G.day >= 4 ? 2 : 1);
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
const cam = { x: car.x, y: car.y, sc: 1 };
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
    if (G.mode === "drive" && unlocked() >= 2 && Math.hypot(car.x - 28 * T, car.y - 23 * T) < 14 * T) toast("The drawbridge is going up!");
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
      BRG.t = rnd(24, 34);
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
  if (G.day >= 2) p.push("sick");
  if (G.day >= 3) p.push("speed");
  if (G.day >= 4) p.push("scenic");
  if (G.day >= 7) p.push("swap", "swap");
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
  if (!pool.length) pool = unlockedLM().filter((l) => l !== w.lm && !closed(l));
  const dest = pick(pool);
  const tiles = Math.max(4, D[ix(dest.x, dest.y)]);
  const eta = (3 + tiles / 4.2) * QUIRK[q].eta;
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
  if (G.day === 1 && G.fares === 0) toast("Follow the dots. The faster you get there, the bigger the tip.", 3600);
  if (q === "swap") toast(`${w.name}: “${G.ride.say}”`);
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
  toast(`${r.who}: “Wait, I said the OTHER airport!”`, 2800);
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
  tip = Math.max(0, tip - r.dents);
  if (r.dents) notes.push(`${r.dents} dent${r.dents > 1 ? "s" : ""}`);
  const pay = fare + tip;
  const secs = Math.round(r.eta * [0.25, 0.5, 0.8, 1.0][tier] + 1);
  const buzzer = G.clock < 2;
  G.cash += pay;
  G.clock += secs;
  G.fares++;
  S.fares++;
  if (tier === 3) {
    G.full++;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
  } else G.streak = 0;
  const line = ["No tip.", "Small tip.", "Nice tip!", "Keep the change!"][tier];
  addPop(car.x, car.y - 34, `+$${pay}`, "#f4b41a", 1.4);
  addPop(car.x, car.y - 58, line, tier === 3 ? "#ffffff" : "#ffe7b0", 1.6);
  addPop(car.x + 30, car.y - 12, `+${secs}s`, "#9ef0c9", 1.2);
  if (notes.length) toast(`${r.who}: ${notes.join(", ")}.`, 2000);
  sfx.cash(tier);
  if (tier === 3) horse.vibrate(15);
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
  persist();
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
function aiStep(dt) {
  const want = 12 + 7 * (unlocked() - 1);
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
  const want = G.day >= 2 ? Math.min(4, 1 + Math.floor(G.day / 3)) : 0;
  if (G.mode === "drive") {
    G.nextTruck -= dt;
    if (G.nextTruck <= 0 && trucks.length < want) {
      spawnTruck();
      G.nextTruck = rnd(6, 12);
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
      G.nextParade = rnd(45, 70);
    }
    return;
  }
  if (G.mode !== "drive" || G.day < 3) return;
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
  toast(`Parade on ${p.name}! The road is closed for a bit.`, 2600);
  sfx.bell();
}

// =====================================================================
// Input
// =====================================================================
const keys = new Set();
const touch = { sx: 0, sy: 0, stick: null, gas: null, drift: null, rev: null };
let touchUI = matchMedia("(pointer: coarse)").matches;
function clearInput() {
  keys.clear();
  touch.sx = touch.sy = 0;
  touch.stick = touch.gas = touch.drift = touch.rev = null;
  $("knob").style.transform = "";
  for (const id of ["gas", "drift", "rev"]) $(id).classList.remove("held");
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k) && G.mode === "drive") e.preventDefault();
  if ((k === "p" || k === "escape") && !e.repeat) {
    if (G.mode === "drive") pauseGame();
    else if (G.mode === "paused") resumeGame();
    return;
  }
  keys.add(k);
  if (G.mode === "drive") startEngine();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", clearInput);

function stickMove(e) {
  const r = $("stick").getBoundingClientRect();
  let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const m = Math.hypot(dx, dy);
  if (m > 1) (dx /= m), (dy /= m);
  touch.sx = dx;
  touch.sy = dy;
  $("knob").style.transform = `translate(${dx * 40}px,${dy * 40}px)`;
}
$("stick").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  touch.stick = e.pointerId;
  $("stick").setPointerCapture(e.pointerId);
  stickMove(e);
  startEngine();
});
$("stick").addEventListener("pointermove", (e) => {
  if (touch.stick === e.pointerId) stickMove(e);
});
for (const ev of ["pointerup", "pointercancel"])
  $("stick").addEventListener(ev, (e) => {
    if (touch.stick !== e.pointerId) return;
    touch.stick = null;
    touch.sx = touch.sy = 0;
    $("knob").style.transform = "";
  });
for (const id of ["gas", "drift", "rev"]) {
  const el = $(id);
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    touch[id] = e.pointerId;
    el.setPointerCapture(e.pointerId);
    el.classList.add("held");
    startEngine();
  });
  for (const ev of ["pointerup", "pointercancel"])
    el.addEventListener(ev, (e) => {
      if (touch[id] !== e.pointerId) return;
      touch[id] = null;
      el.classList.remove("held");
    });
}
addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" && !touchUI) {
    touchUI = true;
    syncTouch();
  }
});
function syncTouch() {
  $("touch").classList.toggle("show", touchUI && G.mode === "drive");
  document.body.classList.toggle("touch", touchUI);
}

function controls() {
  const has = (...k) => k.some((x) => keys.has(x));
  let thr = has("arrowup", "w") ? 1 : 0;
  let brake = has("arrowdown", "s");
  let steer = (has("arrowright", "d") ? 1 : 0) - (has("arrowleft", "a") ? 1 : 0);
  const hb = has(" ") || touch.drift !== null;
  if (touch.gas !== null) thr = 1;
  if (touch.rev !== null) brake = true;
  const m = Math.hypot(touch.sx, touch.sy);
  if (touch.stick !== null && m > 0.15) {
    const want = Math.atan2(touch.sy, touch.sx);
    const reversing = touch.rev !== null;
    const diff = wrapA(want - car.h);
    steer = reversing ? clamp(-wrapA(want - car.h - Math.PI) * 2.2, -1, 1) : clamp(diff * 2.2, -1, 1);
    if (!reversing && thr === 0 && m > 0.35) thr = Math.min(0.9, m);
  }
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
  horse.vibrate(25);
}
function physics(dt) {
  const c = car;
  const ctl = controls();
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
  vl *= Math.exp(-(hb ? 1.7 : 13) * dt);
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
      if (fresh) {
        S.found.push(sc);
        persist();
      }
      toast(`${fresh ? "Found a shortcut" : "Shortcut"}: ${SHORTCUTS[sc]}`, 1800);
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
  G.clock -= dt;
  if (G.clock <= 5.2 && Math.ceil(G.clock) !== G.tick && G.clock > 0) {
    G.tick = Math.ceil(G.clock);
    sfx.tick();
  }
  if (G.clock <= 0) endShift();
  if (G.day === 1 && G.fares === 0 && !G.ride && G.hint === 0 && G.shiftT > 1) {
    G.hint = 1;
    toast("Drive up to someone waving and stop next to them.", 3600);
  }
}

function startShift() {
  G.mode = "drive";
  G.goal = goalFor(G.day);
  G.clock = 60;
  G.cash = 0;
  G.fares = 0;
  G.full = 0;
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
  G.nextParade = rnd(25, 40);
  shortRun = {};
  newStamps = [];
  parade = null;
  for (const t of trucks) TRK[ix(t.tx, t.ty)] = 0;
  trucks.length = 0;
  ai.length = 0;
  Object.assign(car, { x: 4.5 * T, y: 2 * T, h: 0, vx: 0, vy: 0, yaw: 0, drift: false, lx: undefined });
  cam.x = car.x;
  cam.y = car.y;
  skids.length = 0;
  for (let i = 0; i < 12 + 7 * (unlocked() - 1); i++) spawnAI(false);
  for (let i = 0; i < 3; i++) spawnFare();
  G.dyn++;
  hideMenu();
  clearInput();
  syncTouch();
  audio();
  startEngine();
  if (G.day === 4 && S.seen < 4) {
    S.seen = 4;
    persist();
    toast("The bridges are open! Fares from the waterfront tonight.", 3600);
  } else if (G.day === 7 && S.seen < 7) {
    S.seen = 7;
    persist();
    toast("The airport loop is open. Watch out for travellers who change their minds.", 3800);
  }
}

function endShift() {
  G.clock = 0;
  G.mode = "over";
  if (G.ride) G.ride = null;
  clearInput();
  syncTouch();
  if (engine) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.1);
  const ok = G.cash >= G.goal;
  const day = G.day;
  S.best = Math.max(S.best, G.cash);
  if (ok) {
    horse.finishDay(day);
    const today = new Date();
    const ds = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    if (!S.dates.includes(ds)) S.dates = [...S.dates, ds].slice(-10);
    G.day = S.day = day + 1;
    if (day >= 5) award("day5", "Five shifts done.");
    if (day >= 10) award("day10", "Ten shifts done.");
    if (day >= 15) award("day15", "Fifteen shifts done.");
    if (S.dates.length >= 3) award("daily3", "You drove on three different days.");
  }
  if (G.fares >= 6 && G.dents === 0) award("clean", "A whole shift without a scratch.");
  if (G.cash >= G.goal * 2) award("double", "You earned double the goal.");
  persist();
  tone(ok ? 523 : 392, 0.2, "triangle", 0.12);
  tone(ok ? 784 : 330, 0.3, "triangle", 0.12, 0.18);
  showSummary(ok, day);
}

// =====================================================================
// Menus
// =====================================================================
function hideMenu() {
  $("menu").classList.add("off");
}
function showMenu(html, focus) {
  $("card").innerHTML = html;
  $("menu").classList.remove("off");
  for (const b of $("card").querySelectorAll("button[data-act]")) b.addEventListener("click", () => act(b.dataset.act));
  const f = $("card").querySelector(focus || ".go");
  if (f && navigator.userActivation?.hasBeenActive) f.focus({ preventScroll: true });
}
function districtLine() {
  const u = unlocked();
  return u >= 3 ? "Downtown, the waterfront and the airport loop are open." : u === 2 ? "Downtown and the waterfront are open. The airport opens on day 7." : "Downtown only for now. The bridges open on day 4.";
}
function controlsHelp() {
  return touchUI
    ? "<li>Steer with the stick on the left. Push it further to go faster, or hold <b>GAS</b>.</li><li>Hold <b>DRIFT</b> to slide round corners, and <b>BACK</b> to reverse.</li>"
    : "<li>Drive with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys.</li><li>Hold <kbd>Space</kbd> to drift, and <kbd>P</kbd> to pause.</li>";
}
function showTitle() {
  G.mode = "menu";
  syncTouch();
  const first = S.fares === 0;
  showMenu(`<h1>Keep the Change</h1>
<h2>Day ${G.day} · Shift goal $${goalFor(G.day)}</h2>
<ul>
<li>Stop next to someone waving to pick them up.</li>
<li>Follow the dots and stop at the drop-off. Get there fast and they keep the change for you.</li>
<li>Every drop-off adds time to your shift clock. Earn the goal before it runs out.</li>
${controlsHelp()}
</ul>
<p style="color:var(--soft);font-size:14px">${districtLine()} Shortcuts never show on the dotted route${S.found.length ? ` (you've found ${S.found.length} of 5)` : ""}.</p>
<div class="row"><button class="go" data-act="start">${first ? "Start shift" : `Start day ${G.day}`}</button><button class="alt" data-act="sound">Sound: ${S.sound ? "on" : "off"}</button></div>`);
}
function showPause() {
  showMenu(`<h1>Paused</h1>
<h2>Day ${G.day} · $${G.cash} of $${G.goal} · ${Math.ceil(G.clock)}s left</h2>
<ul>${controlsHelp()}</ul>
<div class="row"><button class="go" data-act="resume">Keep driving</button><button class="alt" data-act="restart">Restart shift</button><button class="alt" data-act="sound">Sound: ${S.sound ? "on" : "off"}</button></div>`);
}
function showSummary(ok, day) {
  const chips = [1, 2, 3, 4, 5]
    .map((k) => (SC_DIST[k] < unlocked() || S.found.includes(k) ? `<span class="${G.used.has(k) ? "got" : ""}">${S.found.includes(k) ? SHORTCUTS[k] : "???"}</span>` : ""))
    .join("");
  const stamps = newStamps.length ? `<p><b>New stamps:</b> ${newStamps.map((k) => STAMPS[k]).join(", ")}</p>` : "";
  showMenu(`<h1>${ok ? `Day ${day} done!` : "Shift over"}</h1>
<h2>${ok ? `You made the $${G.goal} goal.` : `$${G.goal - G.cash} short of the $${G.goal} goal. Try the shift again.`}</h2>
<div class="tally">
<span>Earned</span><b class="big ${ok ? "ok" : "bad"}">$${G.cash}</b>
<span>Fares</span><b>${G.fares}</b>
<span>Kept the change</span><b>${G.full}</b>
<span>Best streak</span><b>${G.bestStreak}</b>
<span>Dents</span><b>${G.dents}</b>
<span>Best shift ever</span><b>$${S.best}</b>
</div>
<p style="margin-bottom:2px">Shortcuts this shift:</p><div class="chips">${chips}</div>
${stamps}
<div class="row"><button class="go" data-act="start">${ok ? `Start day ${G.day}` : "Try again"}</button><button class="alt" data-act="share">Share</button></div>`);
}
function act(a) {
  audio();
  if (a === "start" || a === "restart") startShift();
  else if (a === "resume") resumeGame();
  else if (a === "sound") {
    S.sound = !S.sound;
    persist();
    if (!S.sound) {
      stopEngine();
      if (AC) AC.suspend();
    }
    const b = $("card").querySelector('[data-act="sound"]');
    if (b) b.textContent = `Sound: ${S.sound ? "on" : "off"}`;
  } else if (a === "share") {
    horse.share(`I drove day ${G.day - (G.cash >= G.goal ? 1 : 0)} in Keep the Change: $${G.cash} from ${G.fares} fares, and ${G.full} of them kept the change.`);
  }
}
function pauseGame() {
  if (G.mode !== "drive") return;
  G.mode = "paused";
  clearInput();
  syncTouch();
  if (engine && AC) engine.g.gain.setTargetAtTime(0, AC.currentTime, 0.05);
  showPause();
}
function resumeGame() {
  if (G.mode !== "paused") return;
  G.mode = "drive";
  hideMenu();
  syncTouch();
  last = performance.now();
}

// =====================================================================
// Toasts, pops and the HUD
// =====================================================================
const toastQ = [];
let toastT = 0;
function toast(msg, ms = 2400) {
  if (toastQ.length && toastQ[toastQ.length - 1].msg === msg) return;
  toastQ.push({ msg, ms });
}
function toastStep(dt) {
  toastT -= dt * 1000;
  if (toastT > 0) return;
  const el = $("toast");
  if (!toastQ.length) {
    el.classList.remove("show");
    return;
  }
  if (el.classList.contains("show") && toastT > -250) return;
  const t = toastQ.shift();
  el.textContent = t.msg;
  el.classList.add("show");
  toastT = t.ms;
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
  const c = G.mode === "menu" ? 60 : G.clock;
  setText("clock", String(Math.max(0, Math.ceil(c))));
  const off = (106.8 * (1 - clamp(c / 60, 0, 1))).toFixed(1);
  if (hudCache.arc !== off) {
    hudCache.arc = off;
    $("arc").setAttribute("stroke-dashoffset", off);
  }
  $("ring").classList.toggle("low", G.mode === "drive" && c < 10);
  setText("cash", `$${G.mode === "menu" ? 0 : G.cash}`);
  setText("goal", `goal $${G.mode === "menu" ? goalFor(G.day) : G.goal}`);
  setText("dayn", `Day ${G.mode === "over" && G.cash >= G.goal ? G.day - 1 : G.day}`);
  setText("fares", `${G.mode === "menu" ? 0 : G.fares} fare${G.fares === 1 && G.mode !== "menu" ? "" : "s"}`);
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
  cam.sc = clamp(Math.min(cw, ch) / 440, 0.78, 1.35);
}
addEventListener("resize", resize);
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
      K.fillStyle = "#7fb45c";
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
  K.fillStyle = "#4f9a4a";
  K.beginPath();
  K.arc(px, py, r, 0, Math.PI * 2);
  K.fill();
  K.fillStyle = "#67b25d";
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
  const top = 70 + (G.ride ? 100 : 0);
  const bottom = touchUI ? 210 : 30;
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
  if (G.mode !== "menu") drawCar(car.x, car.y, car.h, "#f4b41a", 32, 17, { taxi: true, lit: !G.ride, brake: keys.has("arrowdown") || keys.has("s") || touch.rev !== null });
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
  if (darkQ.matches) {
    K.fillStyle = "rgba(18,16,46,.30)";
    K.fillRect(0, 0, cw, ch);
  }
  if (G.mode === "drive") drawEdgeArrows();
}

// =====================================================================
// Loop and arcade wiring
// =====================================================================
let running = true;
let last = performance.now();
$("exit").onclick = () => horse.exit();
$("stamps").onclick = () => horse.exit("stamps");
$("pause").onclick = () => (G.mode === "drive" ? pauseGame() : G.mode === "paused" ? resumeGame() : null);
horse.on("pause", () => {
  running = false;
  clearInput();
  if (G.mode === "drive") pauseGame();
  if (AC) AC.suspend();
});
horse.on("resume", () => {
  running = true;
  last = performance.now();
  if (AC && S.sound) AC.resume();
});
horse.on("close", () => {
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
    ty = car.y + car.vy * 0.35 + (touchUI ? 40 / cam.sc : 0);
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
  if (running) toastStep(dt);
  draw();
  hud();
  requestAnimationFrame(frame);
}
for (let i = 0; i < 12; i++) spawnAI(false);
showTitle();
requestAnimationFrame(frame);
