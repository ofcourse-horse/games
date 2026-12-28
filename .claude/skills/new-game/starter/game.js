// Starter for an ofcourse.horse game. This file is the body of async (horse) => { ... }.
// Tap the moving target to score. Replace the game, keep the wiring.
const $ = (id) => document.getElementById(id);
const canvas = $("board");
const ctx = canvas.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Saved state: strings only, one JSON value, written on events and on close.
const saved = JSON.parse(horse.storage.save || "{}");
const state = {
  best: saved.best || 0,
  score: 0,
  x: 0.5,
  y: 0.5,
  vx: 0.21,
  vy: 0.17,
};
function save() {
  horse.storage.save = JSON.stringify({ v: 1, best: state.best });
}

// ---- Arcade wiring.
$("exit").onclick = () => horse.exit();
$("stamps").onclick = () => horse.exit("stamps");
let running = true,
  last = performance.now();
horse.on("pause", () => (running = false));
horse.on("resume", () => {
  running = true;
  last = performance.now();
});
horse.on("close", save); // synchronous; the frame is removed right after

// ---- Layout.
let w = 0,
  h = 0;
function resize() {
  const dpr = devicePixelRatio || 1;
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();

// ---- Play.
const radius = () => Math.max(28, Math.min(w, h) * 0.07);
canvas.addEventListener("pointerdown", (e) => {
  const dx = e.clientX - state.x * w,
    dy = e.clientY - state.y * h;
  if (dx * dx + dy * dy > radius() ** 2) return;
  state.score++;
  if (state.score > state.best) {
    state.best = state.score;
    save(); // a meaningful event, not every frame
  }
  // horse.unlock("first-tap"); // needs "stamps" and a declared stamp in horse.json
  state.vx *= 1.08;
  state.vy *= 1.08;
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (running) {
    const speed = calm ? 0.5 : 1;
    state.x += state.vx * dt * speed;
    state.y += state.vy * dt * speed;
    if (state.x < 0.08 || state.x > 0.92) state.vx *= -1;
    if (state.y < 0.18 || state.y > 0.92) state.vy *= -1;
  }
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#e8572e";
  ctx.beginPath();
  ctx.arc(state.x * w, state.y * h, radius(), 0, Math.PI * 2);
  ctx.fill();
  $("score").textContent = `Score ${state.score} · Best ${state.best}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
