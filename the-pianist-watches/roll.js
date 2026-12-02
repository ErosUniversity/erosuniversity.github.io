// The Pianist Watches: the page is a player-piano roll. Holes run up past the tracker bar at the bottom
// of the screen and press the keys there, without hands. You scroll, the piano plays, you watch.
import "/game/uncounted.js";                 // the way back to the gate, and the word corner

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const KEYS = 36, LOW = 48;                    // three octaves from C3 (MIDI 48)
const WHITE = [0, 2, 4, 5, 7, 9, 11];
const isWhite = (k) => WHITE.includes(k % 12);

// --- the music on the roll: a slow minor progression, a bass in the left band, the tune in the right ----------
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry(1203);
const PROG = [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]];   // i, VI, III, VII in A minor, from A (key 9)
const ROOT = 9;
let holes = [];                                // { y (px down the roll), k (key 0..35), len (px) }
function buildRoll() {
  holes = [];
  const roll = $("roll"), H = roll.offsetHeight, BEAT = 34;
  for (let y = 40, b = 0; y < H - 60; y += BEAT, b++) {
    const ch = PROG[Math.floor(b / 8) % 4];
    if (b % 4 === 0) holes.push({ y, k: ROOT + ch[0] - 12 + 12, len: BEAT * 3.6 });             // bass, low band
    if (b % 2 === 0) holes.push({ y, k: ROOT + ch[(b / 2) % 3] + (b % 8 < 4 ? 0 : 12) - 0, len: BEAT * 1.6 });
    if (rnd() < .55) {                                                                           // the tune, high band
      const scale = [0, 2, 3, 5, 7, 8, 10], deg = scale[Math.floor(rnd() * 7)], k = ROOT + 12 + deg + (rnd() < .4 ? 12 : 0);
      if (k < KEYS) holes.push({ y: y + (rnd() < .3 ? BEAT / 2 : 0), k, len: BEAT * (rnd() < .3 ? 1.8 : .8) });
    }
  }
  holes = holes.filter((h) => h.k >= 0 && h.k < KEYS).sort((a, b) => a.y - b.y);
}

// --- sound: off until asked for --------------------------------------------------------------------------
let ac = null, soundOn = false;
const freq = (k) => 440 * Math.pow(2, (LOW + k - 69) / 12);
function tone(k, dur = .9, vel = .18) {
  if (!soundOn || !ac) return;
  const t = ac.currentTime, g = ac.createGain(), o1 = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter();
  o1.type = "triangle"; o2.type = "sine"; o1.frequency.value = freq(k); o2.frequency.value = freq(k) * 2.001;
  f.type = "lowpass"; f.frequency.value = 2200;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .008); g.gain.exponentialRampToValueAtTime(vel * .35, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .8);
  const g2 = ac.createGain(); g2.gain.value = .25; o2.connect(g2).connect(g);
  o1.connect(g); g.connect(f).connect(ac.destination);
  o1.start(t); o2.start(t); o1.stop(t + dur + 1); o2.stop(t + dur + 1);
}
$("sound").addEventListener("click", () => {
  soundOn = !soundOn; $("sound").textContent = soundOn ? "Sound off" : "Sound on"; $("sound").setAttribute("aria-pressed", String(soundOn));
  if (soundOn && !ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  ac?.resume?.();
});

// --- the keyboard -------------------------------------------------------------------------------------------
const kc = $("keys"), kg = kc.getContext("2d"), down = new Float32Array(KEYS);
function press(k, secs = .3, vel) { if (k < 0 || k >= KEYS) return; down[k] = Math.max(down[k], secs); tone(k, secs, vel); }
function drawKeys() {
  const r = kc.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2), W = Math.max(1, r.width * dpr), H = Math.max(1, r.height * dpr);
  if (kc.width !== Math.round(W) || kc.height !== Math.round(H)) { kc.width = Math.round(W); kc.height = Math.round(H); }
  const whites = [...Array(KEYS).keys()].filter(isWhite), ww = kc.width / whites.length;
  kg.fillStyle = "#120f0e"; kg.fillRect(0, 0, kc.width, kc.height);
  whites.forEach((k, i) => {
    const d = down[k] > 0;
    kg.fillStyle = d ? "#e3c374" : "#f4ecdc"; kg.fillRect(i * ww + 1, d ? 3 * dpr : 0, ww - 2, kc.height - (d ? 3 * dpr : 6 * dpr));
  });
  for (let k = 0; k < KEYS; k++) {
    if (isWhite(k)) continue;
    const i = whites.filter((w) => w < k).length, d = down[k] > 0;
    kg.fillStyle = d ? "#b8913d" : "#1d191a"; kg.fillRect(i * ww - ww * .3, d ? 2 * dpr : 0, ww * .6, kc.height * .6);
  }
}

// --- your hands: the keys can be played. Every note you play is punched into the roll, in gold ---------------
const mine = [];                                // { y (px down the roll), k, len }
function keyAt(clientX, clientY) {
  const r = kc.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
  const whites = [...Array(KEYS).keys()].filter(isWhite), ww = r.width / whites.length;
  if (y < r.height * .6) for (let k = 0; k < KEYS; k++) {          // black keys sit on top
    if (isWhite(k)) continue;
    const i = whites.filter((w) => w < k).length, cx = i * ww;
    if (Math.abs(x - cx) < ww * .3) return k;
  }
  return whites[Math.max(0, Math.min(whites.length - 1, Math.floor(x / ww)))];
}
function play(k) {
  if (!soundOn) $("sound").click();
  press(k, .6, .2);
  mine.push({ y: scrollY - rollTop + trackerY() - 4, k, len: 14 });
  if (!played) $("tip").classList.add("gone");
  played++;
}
let held = null, played = 0;
kc.addEventListener("pointerdown", (e) => { e.preventDefault(); kc.setPointerCapture?.(e.pointerId); held = keyAt(e.clientX, e.clientY); play(held); });
kc.addEventListener("pointermove", (e) => { if (held === null) return; const k = keyAt(e.clientX, e.clientY); if (k !== held) { held = k; play(k); } });
addEventListener("pointerup", () => { held = null; }); addEventListener("pointercancel", () => { held = null; });
// the computer keyboard too: a w s e d f t g y h u j k, from middle C
const KEYMAP = "awsedftgyhujkolp;'";
addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input,textarea")) return;
  const i = KEYMAP.indexOf(e.key.toLowerCase()); if (i >= 0) play(12 + i);
});

// --- holes running past the tracker bar --------------------------------------------------------------------
const hc = $("holes"), hg = hc.getContext("2d");
let lastScroll = scrollY, rollTop = 0, rollLeft = 0, rollW = 0, band = 60;
function measure() {
  const r = $("roll").getBoundingClientRect();
  rollTop = r.top + scrollY; rollLeft = r.left; rollW = r.width;
  band = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--band")) || Math.min(92, Math.max(26, innerWidth * .09));
  const dpr = Math.min(devicePixelRatio, 2); hc.width = innerWidth * dpr; hc.height = innerHeight * dpr;
}
// low keys in the left band, high keys in the right band, so the essay stays clear between them
function holeX(k) {
  const pad = 8;
  if (k < 18) return rollLeft + pad + (k / 17) * (band - 2 * pad);
  return rollLeft + rollW - band + pad + ((k - 18) / 17) * (band - 2 * pad);
}
const trackerY = () => innerHeight - parseFloat(getComputedStyle($("roll")).getPropertyValue("--keys") || 92) - 5;
function drawHoles() {
  const dpr = Math.min(devicePixelRatio, 2); hg.setTransform(dpr, 0, 0, dpr, 0, 0); hg.clearRect(0, 0, innerWidth, innerHeight);
  const top = scrollY - rollTop, ty = trackerY();
  hg.fillStyle = "rgba(29,25,26,.82)";
  for (const h of holes) {
    const y = h.y - top; if (y > innerHeight + 10 || y + h.len < -10) continue;
    if (y > ty) continue;                                     // under the bar, out of sight
    const x = holeX(h.k); hg.beginPath(); hg.roundRect(x - 2.5, y, 5, Math.min(h.len, ty - y), 2.5); hg.fill();
  }
  hg.fillStyle = "#c79a3a";
  for (const h of mine) {
    const y = h.y - top; if (y > ty || y < -20) continue;
    const x = holeX(h.k); hg.beginPath(); hg.roundRect(x - 3, y, 6, Math.min(h.len, ty - y), 3); hg.fill();
  }
}
// every hole whose top edge crossed the bar since the last frame strikes its key
function strike(prev, now) {
  if (now <= prev) return;
  const ty = trackerY(), a = prev - rollTop + ty, b = now - rollTop + ty;
  let n = 0;
  for (const h of holes) if (h.y >= a && h.y < b && n++ < 6) press(h.k, Math.min(1.4, h.len / 90), .12);
}

// --- "everything you thought was yours": one key down per stretch of scroll -------------------------------
const takenKeys = [...document.querySelectorAll("#taken .k:not(.last)")], lastKey = document.querySelector("#taken .last");
let takenDone = -1;
function taken() {
  const el = $("taken"), r = el.getBoundingClientRect(), span = el.offsetHeight - innerHeight * .6;
  const f = Math.min(1, Math.max(0, (innerHeight * .22 - r.top) / span)), n = Math.floor(f * (takenKeys.length + 1.2));
  takenKeys.forEach((k, i) => k.classList.toggle("down", i < n));
  lastKey.classList.toggle("on", n > takenKeys.length);
  if (n !== takenDone) { if (n > takenDone && n > 0 && n <= takenKeys.length) press(ROOT + 12 - n * 2, .8, .14); takenDone = n; }
}

// --- the ending: you choose, it plays -----------------------------------------------------------------------
const PHRASES = {
  slow: [[9, 0], [12, .6], [16, 1.2], [21, 1.8], [19, 2.8], [16, 3.4], [12, 4.0], [14, 5.0], [9, 6.0]],
  old: [[21, 0], [19, .35], [21, .7], [16, 1.05], [12, 1.4], [16, 1.75], [9, 2.1], [21, 2.8], [19, 3.15], [21, 3.5], [24, 3.85], [23, 4.2], [21, 4.6]],
  new: [...Array(64).keys()].map((i) => [(i * 7 + (i % 3) * 5) % 34, i * .045 + (i % 4) * .012]).concat([...Array(40).keys()].map((i) => [33 - ((i * 5) % 30), .3 + i * .07])),
};
let playing = [];
document.querySelectorAll("#want button").forEach((b) => b.addEventListener("click", () => {
  playing.forEach(clearTimeout); playing = [];
  document.querySelectorAll("#want button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  if (!soundOn) $("sound").click();
  document.body.classList.add("rolling");
  for (const [k, at] of PHRASES[b.dataset.p]) playing.push(setTimeout(() => press(k, .7, .16), at * 1000));
  const end = Math.max(...PHRASES[b.dataset.p].map((p) => p[1]));
  playing.push(setTimeout(() => $("after").classList.add("on"), (end + .8) * 1000));
}));

// --- the film: drawn still, YouTube only after a click -----------------------------------------------------
function drawFilmArt() {
  const c = $("filmArt"), g = c.getContext("2d"), r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
  c.width = r.width * dpr; c.height = r.height * dpr; g.scale(dpr, dpr);
  const W = r.width, H = r.height, r2 = mulberry(7);
  g.fillStyle = "#070606"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) {                         // a roll seen from above, holes in gold
    const x = W * .18 + r2() * W * .64, y = r2() * H * .62, h = 6 + r2() * 40;
    g.fillStyle = `rgba(201,180,126,${.12 + r2() * .35})`; g.fillRect(x, y, 3, h);
  }
  const ky = H * .7, kw = W * .64, kx = W * .18, n = 28;
  for (let i = 0; i < n; i++) { g.fillStyle = i % 5 === 2 ? "#c9b47e" : "#e8e0d0"; g.fillRect(kx + i * kw / n + 1, ky, kw / n - 2, H * .2); }
  g.strokeStyle = "rgba(201,180,126,.5)"; g.strokeRect(kx - 6, ky - 6, kw + 12, H * .2 + 12);
}
$("filmPlay").addEventListener("click", () => {
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/WqjsR-eJ3q4?autoplay=1&rel=0";
  f.title = "OVERWERK, State [Piano]"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
  $("film").replaceChildren(f);
});

// --- run ------------------------------------------------------------------------------------------------------------
function frame() {
  for (let k = 0; k < KEYS; k++) down[k] = Math.max(0, down[k] - 1 / 60);
  const now = scrollY;
  const r = $("roll").getBoundingClientRect();
  document.body.classList.toggle("rolling", r.top < innerHeight * .8 && r.bottom > innerHeight * .3);
  strike(lastScroll, now); lastScroll = now;
  drawHoles(); drawKeys(); taken();
  requestAnimationFrame(frame);
}
function setup() { measure(); buildRoll(); drawFilmArt(); }
addEventListener("resize", () => { measure(); drawFilmArt(); });
document.fonts.ready.then(() => { setup(); });
setup();
if (params.has("y")) scrollTo(0, +params.get("y"));
if (params.get("play")) setTimeout(() => document.querySelector(`#want button[data-p="${params.get("play")}"]`)?.click(), 400);
requestAnimationFrame(frame);
