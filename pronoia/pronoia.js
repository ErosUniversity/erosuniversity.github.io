// Pronoia: The Uncounted Child. The story is inked on the backs of the shards;
// each one turns over and settles into the display. One shard never comes.

const STORY = [
  "Iapetus and Clymene had four sons: Atlas the strong, Menoetius the reckless, Prometheus who thought ahead, and Epimetheus who thought too late.",
  "The poets stop counting there. There was a fifth child, born in the breath between the twins, between forethought and afterthought.",
  "Nobody counted her, because she arrived exactly when no one was looking. That was the first thing she arranged.",
  "They named her Pronoia, before the mind. While her brothers argued about the future, she watched the small things nobody else saw.",
  "Which ant would find the honey, which wind would carry which seed, which stranger would turn left instead of right.",
  "She learned that the world isn't moved by great deeds. It's moved by timing.",
  "When the Titans fought the gods, Prometheus advised Zeus, and history remembers his wisdom.",
  "Nobody remembers the Titan scout who slept through his watch, the shield strap that snapped at the right moment, or the river that flooded one day early.",
  "That was her. She didn't pick a side. She picked an outcome.",
  "After the war, the brothers were given a task: to make the creatures of the earth and hand out their gifts.",
  "Epimetheus, thinking too late, gave everything away to the animals. The lion got claws, the bird got wings, and the turtle got its shell.",
  "When Prometheus finished shaping the humans out of clay, nothing was left. They stood there naked, slow and soft, with no gift at all.",
  "Prometheus decided to steal fire for them. Pronoia saw that wouldn't be enough. Fire keeps you warm, but it doesn't keep you company.",
  "So that night, while her brother climbed Olympus, she walked among the sleeping humans and did something no god had thought of. She took the thread of each life and tied it, loosely, to others.",
  "Not to everyone, just to the ones they would need. A stranger here, a teacher there, a friend in the next valley, a rival who would make them stronger.",
  "That was her gift: not fire, but being found.",
  "Her knots were loose, though. People met, nodded and kept going. She could make two lives touch, but she couldn't make them hold.",
  "Eros was older than all of them, born out of Chaos before there was anyone to count. He had no hands for knots. He had only arrows.",
  "Pronoia found him at the edge of the world, shooting at stars out of boredom. “I have tied every life on earth,” she said. “They pass each other like ships. Make them stay.”",
  "So they made a pact. She would arrange the meeting: the missed train, the wrong door, the borrowed pen.",
  "He would wait, and at the moment two lives touched, he would shoot. Where her thread was loose, his arrow pulled it tight.",
  "That is why love always looks like an accident. Nobody sees the one who planned it. Everyone remembers the one who struck.",
  "Zeus punished Prometheus for the fire. He never punished Pronoia, because he never knew she existed. When two people meet and say “what are the chances,” she is the answer, and she is already gone.",
  "Every collection of old pottery is missing one shard. No museum has ever found it. It is hers.",
];
const GREEK = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ";
const INK = "rgba(38,20,11,.93)";
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const FIXED_T = params.has("t") ? parseFloat(params.get("t")) : null;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

const INTRO = 1, OUTRO = 2.2;
let shards = [], missing = null, unitH = 800;

// --- load ---------------------------------------------------------------------------------------
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function init() {
  const data = await (await fetch("shards.json")).json();
  missing = data.find((d) => d.missing);
  const list = data.filter((d) => !d.missing);
  await Promise.all([document.fonts.load('500 40px Cinzel'), document.fonts.load('italic 500 40px "EB Garamond"'), loadImg("img/panel.webp")]);
  const imgs = await Promise.all(list.map((d) => loadImg(`img/s${String(d.id).padStart(2, "0")}.webp`)));
  list.forEach((d, i) => (d.img = imgs[i]));

  // longest words go on the roomiest backs; the story order stays the order they arrive in
  const room = (d) => d.tb[2] * d.tb[3] * d.w * 3200 * d.h * 3048;
  const byRoom = [...list].sort((a, b) => room(b) - room(a));
  const byLen = STORY.map((s, i) => i).sort((a, b) => STORY[b].length - STORY[a].length);
  byLen.forEach((si, k) => { byRoom[k].story = si; });
  shards = [...list].sort((a, b) => a.story - b.story);

  const panel = $("panel"), dim = $("dim");
  shards.forEach((d, i) => {
    const el = document.createElement("div");
    el.className = "shard";
    Object.assign(el.style, { left: d.x * 100 + "%", top: d.y * 100 + "%", width: d.w * 100 + "%", height: d.h * 100 + "%" });
    const front = d.img.cloneNode(); front.alt = "";
    const back = drawBack(d, STORY[d.story], GREEK[i]);
    el.append(front, back);
    panel.insertBefore(el, dim);
    d.el = el;
    // a little character for each piece's flight
    const r = mulberry(d.id * 977);
    d.rz0 = (r() - 0.5) * 30; d.rz1 = (r() - 0.5) * 6; d.sway = (r() - 0.5) * 0.5;
  });
  buildThread();
  $("sr").innerHTML = "<h1>Pronoia: The Uncounted Child</h1>" + STORY.map((s) => `<p>${s}</p>`).join("");
  layout();
  addEventListener("resize", layout);
  addEventListener("scroll", () => { document.body.classList.toggle("scrolled", scrollY > 20); }, { passive: true });
  $("loading").classList.add("done");
  requestAnimationFrame(frame);
}

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// --- the back of a shard: bare clay, ink ----------------------------------------------------------
function drawBack(d, text, letter) {
  const wpx = d.w * 3200, hpx = d.h * 3048, K = 1200 / Math.max(wpx, hpx);
  const cw = Math.round(wpx * K), ch = Math.round(hpx * K);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d");
  // silhouette, mirrored: we are looking at it from behind
  g.save(); g.translate(cw, 0); g.scale(-1, 1); g.drawImage(d.img, 0, 0, cw, ch); g.restore();
  g.globalCompositeOperation = "source-in";
  const grad = g.createRadialGradient(cw * 0.42, ch * 0.38, 0, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
  grad.addColorStop(0, "#d2996c"); grad.addColorStop(1, "#ab6d45");
  g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = noisePattern(g); g.fillRect(0, 0, cw, ch);
  // darker fired rim
  const rim = document.createElement("canvas"); rim.width = cw; rim.height = ch;
  const rg = rim.getContext("2d");
  rg.fillStyle = "#5a321c"; rg.fillRect(0, 0, cw, ch);
  rg.globalCompositeOperation = "destination-out"; rg.filter = `blur(${Math.round(cw * 0.025 + 6)}px)`;
  rg.save(); rg.translate(cw, 0); rg.scale(-1, 1); rg.drawImage(d.img, 0, 0, cw, ch); rg.restore();
  g.globalAlpha = 0.55; g.drawImage(rim, 0, 0); g.globalAlpha = 1;

  // text box, a little more generous than the measured one
  let [bx, by, bw, bh] = d.tb;
  const gx = bw * 0.12, gy = bh * 0.12;
  bx = clamp(bx - gx, 0.04, 1); by = clamp(by - gy, 0.04, 1); bw = Math.min(bw + 2 * gx, 0.96 - bx); bh = Math.min(bh + 2 * gy, 0.96 - by);
  const rx = bx * cw, ry = by * ch, rw = bw * cw, rh = bh * ch;
  let fs = Math.min(rh / 2.6, cw * 0.075), lines;
  for (; fs > 8; fs *= 0.95) {
    lines = wrap(g, text, `italic 500 ${fs}px "EB Garamond"`, rw);
    const hgt = fs * 1.25 + lines.length * fs * 1.3;
    if (hgt <= rh) break;
  }
  d.fs = fs; d.cw = cw;
  const total = fs * 1.25 + lines.length * fs * 1.3;
  let y = ry + (rh - total) / 2;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = INK;
  g.font = `500 ${fs * 0.82}px Cinzel`; g.fillText(letter, rx + rw / 2, y + fs * 0.85);
  y += fs * 1.25;
  g.font = `italic 500 ${fs}px "EB Garamond"`;
  const r = mulberry(d.id * 31);
  for (const ln of lines) {
    y += fs * 1.3;
    const x = rx + rw / 2 + (r() - 0.5) * fs * 0.15;
    g.globalAlpha = 0.35; g.fillText(ln, x + fs * 0.02, y - fs * 0.32 + fs * 0.02);
    g.globalAlpha = 1; g.fillText(ln, x, y - fs * 0.32);
  }
  return c;
}

let noiseCanvas;
function noisePattern(g) {
  if (!noiseCanvas) {
    noiseCanvas = document.createElement("canvas"); noiseCanvas.width = noiseCanvas.height = 256;
    const n = noiseCanvas.getContext("2d"), im = n.createImageData(256, 256), r = mulberry(7);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = r(), speck = r() < 0.012;
      im.data[i] = speck ? 70 : v > 0.5 ? 255 : 60; im.data[i + 1] = speck ? 40 : v > 0.5 ? 235 : 40; im.data[i + 2] = speck ? 25 : v > 0.5 ? 210 : 25;
      im.data[i + 3] = speck ? 120 : 16 + v * 18;
    }
    n.putImageData(im, 0, 0);
  }
  return g.createPattern(noiseCanvas, "repeat");
}

function wrap(g, text, font, maxW) {
  g.font = font;
  const words = text.split(" "), out = []; let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

// --- the red thread, through the gap -----------------------------------------------------------
let threadLen = 0;
function buildThread() {
  const mx = (missing.x + missing.w / 2) * 3200, my = (missing.y + missing.h / 2) * 3048;
  const pts = [
    [-260, 2050], [420, 1720], [1050, 1960], [mx - 380, my + 260], [mx - 60, my + 40],
    [mx + 70, my - 70], [mx + 10, my - 150], [mx - 80, my - 60], [mx + 20, my + 40], [mx + 120, my - 20],
    [mx + 560, my - 360], [2350, 1150], [2950, 1380], [3460, 1180],
  ];
  // Catmull-Rom to Bezier
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  const p = $("threadPath"); p.setAttribute("d", d);
  threadLen = p.getTotalLength();
  p.style.strokeDasharray = threadLen; p.style.strokeDashoffset = threadLen;
}

// --- layout + scroll ----------------------------------------------------------------------------
function layout() {
  unitH = innerHeight * (innerWidth < 700 ? 0.9 : 0.85);
  $("track").style.height = (INTRO + shards.length + OUTRO) * unitH + innerHeight + "px";
  const P = $("panel").getBoundingClientRect();
  const T = clamp(innerWidth * 0.05, 19, 28); // reading size of the ink, in css px
  for (const d of shards) {
    const w = d.w * P.width, h = d.h * P.height;
    let s = (T * d.cw) / (d.fs * w);
    s = Math.min(s, (innerWidth * 0.92) / w, (innerHeight * 0.8) / h);
    d.s = Math.max(s, 1);
    d.dx = innerWidth / 2 - (P.left + (d.x + d.w / 2) * P.width);
    d.dy = innerHeight / 2 - (P.top + (d.y + d.h / 2) * P.height);
  }
  if (FIXED_T !== null) scrollTo(0, FIXED_T * unitH);
}

function frame() {
  const t = FIXED_T !== null ? FIXED_T : scrollY / unitH;
  $("title").style.opacity = clamp(1 - t / 0.6, 0, 1);
  let dimA = clamp(1 - t / 0.9, 0, 1);
  shards.forEach((d, i) => {
    const f = t - INTRO - i, el = d.el;
    if (f <= 0) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "visible";
    if (f >= 1) { el.style.transform = ""; el.style.zIndex = 1; return; }
    el.style.zIndex = 5;
    let x, y, s, ry, rz;
    if (f < 0.2) { // rising from below, back up
      const k = ease(f / 0.2);
      x = d.dx + d.sway * 200 * (1 - k); y = d.dy + innerHeight * 0.9 * (1 - k); s = d.s; ry = 180; rz = lerp(d.rz0, d.rz1, k);
      dimA = Math.max(dimA, k);
    } else if (f < 0.62) { // reading
      x = d.dx; y = d.dy - (f - 0.2) * 14; s = d.s; ry = 180; rz = d.rz1;
      dimA = 1;
    } else { // turning over, into its place
      const k = ease((f - 0.62) / 0.38);
      x = lerp(d.dx, 0, k); y = lerp(d.dy - 6, 0, k) - Math.sin(Math.PI * k) * 40; s = lerp(d.s, 1, k); ry = lerp(180, 0, k); rz = lerp(d.rz1, 0, k);
      dimA = Math.max(dimA, 1 - clamp(k / 0.6, 0, 1));
    }
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) perspective(1800px) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(3)}) rotateY(${ry.toFixed(1)}deg)`;
  });
  $("dim").style.opacity = (dimA * 0.85).toFixed(3);
  const o = t - INTRO - shards.length; // outro
  const th = clamp(o / 1.1, 0, 1);
  $("threadPath").style.strokeDashoffset = (threadLen * (1 - ease(th))).toFixed(1);
  const plq = o > 0.9;
  document.querySelector(".plaque .old").style.opacity = plq ? 0 : 1;
  $("plaqueNew").style.opacity = plq ? 1 : 0;
  $("end").classList.toggle("on", o > 1.4);
  if (FIXED_T === null) requestAnimationFrame(frame);
}

init().catch((e) => { console.error(e); $("loading").textContent = "ΠΡΟΝΟΙΑ"; });
