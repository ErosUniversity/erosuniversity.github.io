// Pronoia: The Uncounted Child. 24 shards lie face down in the display, each with a Greek numeral.
// Pick one: it rises and shows the story inked on its back. Tap it again: it turns over and settles.
// Read them in any order. One shard never comes. It is yours.
import { game } from "/game/uncounted.js";
import { setup, t, lang, onLang } from "/game/lang.js";

setup({ langs: ["en", "de", "la"], original: "en", titles: { en: "Pronoia · The Uncounted Child", de: "Pronoia · Das ungezählte Kind", la: "Pronoia · Proles innumerata" } });

const EN = [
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
const DE = [
  "Iapetos und Klymene hatten vier Söhne: Atlas den Starken, Menoitios den Waghalsigen, Prometheus, der vorausdachte, und Epimetheus, der zu spät dachte.",
  "Dort hören die Dichter auf zu zählen. Es gab ein fünftes Kind, geboren im Atemzug zwischen den Zwillingen, zwischen Vorbedacht und Nachbedacht.",
  "Niemand zählte sie, weil sie genau dann kam, als keiner hinsah. Das war das Erste, was sie einfädelte.",
  "Man nannte sie Pronoia, vor dem Verstand. Während ihre Brüder über die Zukunft stritten, sah sie die kleinen Dinge, die sonst niemand sah.",
  "Welche Ameise den Honig finden würde, welcher Wind welchen Samen trug, welcher Fremde links statt rechts abbog.",
  "Sie lernte, dass die Welt nicht von großen Taten bewegt wird. Sie wird vom richtigen Moment bewegt.",
  "Als die Titanen gegen die Götter kämpften, beriet Prometheus den Zeus, und die Geschichte erinnert sich an seine Weisheit.",
  "Niemand erinnert sich an den Späher der Titanen, der seine Wache verschlief, an den Schildriemen, der im richtigen Moment riss, oder an den Fluss, der einen Tag zu früh über die Ufer trat.",
  "Das war sie. Sie wählte keine Seite. Sie wählte einen Ausgang.",
  "Nach dem Krieg bekamen die Brüder eine Aufgabe: die Geschöpfe der Erde zu formen und ihre Gaben zu verteilen.",
  "Epimetheus, der zu spät dachte, gab alles den Tieren. Der Löwe bekam Krallen, der Vogel Flügel und die Schildkröte ihren Panzer.",
  "Als Prometheus die Menschen fertig aus Ton geformt hatte, war nichts mehr übrig. Da standen sie, nackt, langsam und weich, ohne jede Gabe.",
  "Prometheus beschloss, das Feuer für sie zu stehlen. Pronoia sah, dass das nicht reichen würde. Feuer hält dich warm, aber es leistet dir keine Gesellschaft.",
  "In jener Nacht, während ihr Bruder den Olymp hinaufstieg, ging sie zwischen den schlafenden Menschen umher und tat, woran kein Gott gedacht hatte. Sie nahm den Faden jedes Lebens und knüpfte ihn, lose, an andere.",
  "Nicht an alle, nur an die, die sie brauchen würden. Eine Fremde hier, ein Lehrer dort, eine Freundin im nächsten Tal, ein Rivale, der sie stärker machen würde.",
  "Das war ihre Gabe: nicht Feuer, sondern gefunden zu werden.",
  "Doch ihre Knoten waren lose. Die Menschen begegneten sich, nickten und gingen weiter. Sie konnte zwei Leben einander berühren lassen, aber nicht dafür sorgen, dass sie hielten.",
  "Eros war älter als sie alle, geboren aus dem Chaos, bevor es irgendwen gab, der zählen konnte. Er hatte keine Hände für Knoten. Er hatte nur Pfeile.",
  "Pronoia fand ihn am Rand der Welt, wo er aus Langeweile auf Sterne schoss. „Ich habe jedes Leben auf der Erde verknüpft“, sagte sie. „Sie ziehen aneinander vorbei wie Schiffe. Lass sie bleiben.“",
  "Also schlossen sie einen Pakt. Sie würde die Begegnung einfädeln: der verpasste Zug, die falsche Tür, der geliehene Stift.",
  "Er würde warten, und in dem Moment, in dem sich zwei Leben berührten, würde er schießen. Wo ihr Faden lose war, zog sein Pfeil ihn fest.",
  "Darum sieht Liebe immer aus wie ein Zufall. Niemand sieht die, die sie geplant hat. Alle erinnern sich an den, der getroffen hat.",
  "Zeus bestrafte Prometheus für das Feuer. Pronoia bestrafte er nie, weil er nie wusste, dass es sie gab. Wenn zwei Menschen sich begegnen und sagen „Was für ein Zufall“, ist sie die Antwort, und sie ist schon fort.",
  "Jeder Sammlung alter Keramik fehlt eine Scherbe. Kein Museum hat sie je gefunden. Sie gehört ihr.",
];
const LA = [
  "Iapetus et Clymene quattuor filios habuerunt: Atlantem fortem, Menoetium temerarium, Prometheum qui ante cogitabat, Epimetheum qui sero cogitabat.",
  "Hic poetae numerare desinunt. Erat proles quinta, nata in spiritu inter geminos, inter consilium prius et consilium serum.",
  "Nemo eam numeravit, quia eo ipso momento advenit quo nemo spectabat. Id primum ipsa disposuit.",
  "Pronoiam eam appellaverunt, quae ante mentem est. Dum fratres de futuris disputant, ea parva observabat quae nemo alius videbat.",
  "Quae formica mel inventura esset, qui ventus quod semen laturus, quis peregrinus sinistrorsum pro dextrorsum versurus.",
  "Didicit mundum non magnis factis moveri. Movetur occasione.",
  "Cum Titanes cum dis pugnarent, Prometheus Iovi consilium dedit, et historia sapientiam eius meminit.",
  "Nemo meminit speculatoris Titanum qui in vigilia obdormivit, nec lori scuti quod opportune ruptum est, nec fluminis quod uno die maturius inundavit.",
  "Ea erat. Partem non elegit. Exitum elegit.",
  "Post bellum fratribus munus datum est: animalia terrae fingere et dona eis dividere.",
  "Epimetheus, sero cogitans, omnia animalibus dedit. Leo ungues accepit, avis alas, testudo testam.",
  "Cum Prometheus homines ex luto finxisset, nihil reliquum erat. Stabant nudi, tardi, molles, sine ullo dono.",
  "Prometheus ignem eis furari constituit. Pronoia vidit id non satis esse. Ignis calefacit, sed comitem non praebet.",
  "Itaque ea nocte, dum frater Olympum ascendit, inter homines dormientes ambulavit et fecit quod nemo deorum excogitaverat. Filum cuiusque vitae cepit et cum aliis laxe nexuit.",
  "Non cum omnibus, sed cum eis quibus egerent. Hic peregrinam, illic magistrum, amicam in proxima valle, aemulum qui eos fortiores redderet.",
  "Hoc erat donum eius: non ignis, sed inveniri.",
  "Nodi tamen eius laxi erant. Homines conveniebant, annuebant, pergebant. Duas vitas inter se tangere faciebat, sed tenere non poterat.",
  "Eros omnibus antiquior erat, ex Chao natus antequam quisquam esset qui numeraret. Manus nodis non habebat. Sagittas tantum habebat.",
  "Pronoia eum in extremo orbe invenit, taedio stellas sagittis petentem. „Omnem vitam in terra nexui“, inquit. „Inter se praetereunt ut naves. Fac ut maneant.“",
  "Itaque pactum fecerunt. Ea occursum pararet: vehiculum amissum, ianuam erratam, calamum mutuum.",
  "Ille exspectaret, et cum duae vitae se tangerent, sagittam mitteret. Ubi filum eius laxum erat, sagitta eius adstringebat.",
  "Ideo amor semper casus videtur. Nemo videt eam quae paravit. Omnes meminerunt eius qui percussit.",
  "Iuppiter Prometheum ob ignem punivit. Pronoiam numquam punivit, quia numquam scivit eam esse. Cum duo homines conveniunt et dicunt „quis casus!“, ea responsum est, et iam abiit.",
  "Omni collectioni veterum fictilium unum fragmentum deest. Nullum museum umquam id invenit. Eius est.",
];
const STORIES = { en: EN, de: DE, la: LA };
const STORY = new Proxy(EN, { get: (_, k) => (STORIES[lang()] || EN)[k] });

const GREEK = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ";
const INK = "rgba(38,20,11,.93)";
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let shards = [], missing = null, upShard = null, finished = false;
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const pad = (n) => String(n).padStart(2, "0");

async function init() {
  const data = await (await fetch("shards.json")).json();
  missing = data.find((d) => d.missing);
  const list = data.filter((d) => !d.missing);
  await Promise.all([document.fonts.load('500 40px Cinzel'), document.fonts.load('italic 500 40px "EB Garamond"'), loadImg("img/panel.webp")]);
  const imgs = await Promise.all([...list, missing].map((d) => loadImg(`img/s${pad(d.id)}.webp`)));
  [...list, missing].forEach((d, i) => (d.img = imgs[i]));

  // longest words go on the roomiest backs
  const room = (d) => d.tb[2] * d.tb[3] * d.w * 3200 * d.h * 3048;
  const byRoom = [...list].sort((a, b) => room(b) - room(a));
  const byLen = EN.map((s, i) => i).sort((a, b) => EN[b].length - EN[a].length);      // English decides the places, so they never move
  byLen.forEach((si, k) => { byRoom[k].story = si; });
  shards = [...list].sort((a, b) => a.story - b.story);

  const done = new Set(game.get("pronoia") || []);
  const panel = $("panel"), dim = $("dim");
  shards.forEach((d, i) => {
    const el = document.createElement("div");
    el.className = "shard"; el.tabIndex = 0; el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${t(UI.shard)} ${GREEK[i]}`);
    Object.assign(el.style, { left: d.x * 100 + "%", top: d.y * 100 + "%", width: d.w * 100 + "%", height: d.h * 100 + "%" });
    const front = document.createElement("div"); front.className = "face";
    d.cover = drawClay(d, GREEK[i], null, false);
    d.paint = d.img.cloneNode(); d.paint.alt = "";
    const back = drawClay(d, GREEK[i], STORY[d.story], true); back.classList.add("back");
    front.append(done.has(d.story) ? d.paint : d.cover);
    el.append(front, back);
    panel.insertBefore(el, dim);
    d.el = el; d.front = front; d.back = back; d.letter = GREEK[i];
    const r = mulberry(d.id * 977);
    d.rzDown = (r() - 0.5) * 5; d.rzUp = (r() - 0.5) * 6;
    d.state = done.has(d.story) ? "placed" : "down";
    d.pose = d.state === "placed" ? { x: 0, y: 0, s: 1, ry: 0, rz: 0, lift: 0 } : { x: 0, y: 0, s: 1, ry: 0, rz: d.rzDown, lift: 1 };
    el.addEventListener("click", (e) => { e.stopPropagation(); pick(d); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(d); } });
  });
  $("stage").addEventListener("click", () => upShard && putBack(upShard));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && upShard) putBack(upShard); });
  buildThread();
  writeSr();
  onLang(relang);
  $("again").addEventListener("click", startOver);
  $("scratch").addEventListener("submit", scratchName);
  layout(); addEventListener("resize", layout);
  updateCount();
  $("loading").classList.add("done");
  if (shards.every((d) => d.state === "placed")) finish(true);
  if (params.has("still")) stillMode(params.get("still"));
  requestAnimationFrame(frame);
}

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// --- picking --------------------------------------------------------------------------------------
function pick(d) {
  if (finished || d.tw) return;
  if (d.state === "down") {
    if (upShard) putBack(upShard);
    upShard = d; d.state = "up"; d.el.classList.add("up");
    tween(d, { x: d.dx, y: d.dy, s: d.s, ry: 180, rz: d.rzUp, lift: 1 }, 900);
    $("hint").textContent = t(UI.read);
  } else if (d.state === "up") {
    upShard = null; d.state = "placed";
    d.front.replaceChildren(d.paint);
    tween(d, { x: 0, y: 0, s: 1, ry: 360, rz: 0, lift: 0 }, 1100, () => { d.pose.ry = 0; d.el.classList.remove("up"); });
    const done = new Set(game.get("pronoia") || []); done.add(d.story); game.set("pronoia", [...done]);
    updateCount();
    if (shards.every((x) => x.state === "placed")) setTimeout(() => finish(false), 1300);
  }
}
function putBack(d) {
  upShard = null; d.state = "down";
  tween(d, { x: 0, y: 0, s: 1, ry: 0, rz: d.rzDown, lift: 1 }, 700, () => d.el.classList.remove("up"));
  updateCount();
}
function updateCount() {
  const n = shards.filter((d) => d.state === "placed").length;
  $("count").textContent = `${n} / ${shards.length}`;
  if (!upShard) $("hint").textContent = finished ? "" : n === 0 ? t(UI.first) : n < shards.length ? t(UI.next) : "";
}
const UI = {
  shard: { en: "Shard", de: "Scherbe", la: "Fragmentum" },
  read: { en: "Read it. Tap it again to turn it over.", de: "Lies sie. Tipp noch einmal, um sie umzudrehen.", la: "Lege. Iterum tange ut vertas." },
  first: { en: "Pick a shard. Read them in any order.", de: "Nimm eine Scherbe. Lies sie in beliebiger Reihenfolge.", la: "Elige fragmentum. Quolibet ordine lege." },
  next: { en: "Pick another shard.", de: "Nimm die nächste Scherbe.", la: "Elige aliud." },
  title: { en: "Pronoia: The Uncounted Child", de: "Pronoia: Das ungezählte Kind", la: "Pronoia: Proles innumerata" },
};
function writeSr() { $("sr").innerHTML = `<h1>${t(UI.title)}</h1>` + EN.map((_, i) => `<p>${STORY[i]}</p>`).join(""); }
// a new language: ink the backs again, keep everything else where it is
function relang() {
  shards.forEach((d) => {
    const back = drawClay(d, d.letter, STORY[d.story], true); back.classList.add("back");
    d.back.replaceWith(back); d.back = back;
    d.el.setAttribute("aria-label", `${t(UI.shard)} ${d.letter}`);
  });
  writeSr();
  if (upShard) $("hint").textContent = t(UI.read); else updateCount();
}
function tween(d, to, ms, done) { d.tw = { from: { ...d.pose }, to, t0: performance.now(), ms: reduced ? 1 : ms, done }; }

// --- clay: the cover (face down, a numeral) and the back (the story) -------------------------
function drawClay(d, letter, text, mirrored) {
  const wpx = d.w * 3200, hpx = d.h * 3048, K = (text ? 1200 : 700) / Math.max(wpx, hpx);
  const cw = Math.round(wpx * K), ch = Math.round(hpx * K);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d");
  const sil = (ctx) => { ctx.save(); if (mirrored) { ctx.translate(cw, 0); ctx.scale(-1, 1); } ctx.drawImage(d.img, 0, 0, cw, ch); ctx.restore(); };
  sil(g);
  g.globalCompositeOperation = "source-in";
  const grad = g.createRadialGradient(cw * 0.42, ch * 0.38, 0, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
  grad.addColorStop(0, text ? "#d2996c" : "#c48a5e"); grad.addColorStop(1, text ? "#ab6d45" : "#9a5f3b");
  g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = noisePattern(g); g.fillRect(0, 0, cw, ch);
  const rim = document.createElement("canvas"); rim.width = cw; rim.height = ch;
  const rg = rim.getContext("2d");
  rg.fillStyle = "#5a321c"; rg.fillRect(0, 0, cw, ch);
  rg.globalCompositeOperation = "destination-out"; rg.filter = `blur(${Math.round(cw * 0.025 + 6)}px)`; sil(rg);
  g.globalAlpha = 0.55; g.drawImage(rim, 0, 0); g.globalAlpha = 1;

  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = INK;
  let [bx, by, bw, bh] = d.tb;
  if (!mirrored) bx = 1 - bx - bw; // the measured box is for the mirrored side
  const gx = bw * 0.12, gy = bh * 0.12;
  bx = clamp(bx - gx, 0.04, 1); by = clamp(by - gy, 0.04, 1); bw = Math.min(bw + 2 * gx, 0.96 - bx); bh = Math.min(bh + 2 * gy, 0.96 - by);
  const rx = bx * cw, ry = by * ch, rw = bw * cw, rh = bh * ch;
  if (!text) {
    if (letter) { // a numeral, brushed big
      const fs = Math.min(rh * 0.8, rw * 0.8, cw * 0.32);
      g.font = `500 ${fs}px Cinzel`; g.globalAlpha = 0.82;
      g.fillText(letter, rx + rw / 2, ry + rh / 2 + fs * 0.36); g.globalAlpha = 1;
    }
    return c;
  }
  let fs = Math.min(rh / 2.6, cw * 0.075), lines;
  for (; fs > 8; fs *= 0.95) {
    lines = wrap(g, text, `italic 500 ${fs}px "EB Garamond"`, rw);
    if (fs * 1.25 + lines.length * fs * 1.3 <= rh) break;
  }
  d.fs = fs; d.cw = cw;
  let y = ry + (rh - (fs * 1.25 + lines.length * fs * 1.3)) / 2;
  g.font = `500 ${fs * 0.82}px Cinzel`; g.fillText(letter, rx + rw / 2, y + fs * 0.85);
  y += fs * 1.25;
  g.font = `italic 500 ${fs}px "EB Garamond"`;
  const r = mulberry(d.id * 31);
  for (const ln of lines) {
    y += fs * 1.3;
    const x = rx + rw / 2 + (r() - 0.5) * fs * 0.15;
    g.globalAlpha = 0.35; g.fillText(ln, x + fs * 0.02, y - fs * 0.3);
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
function buildThread() {
  const mx = (missing.x + missing.w / 2) * 3200, my = (missing.y + missing.h / 2) * 3048;
  const pts = [
    [-260, 2050], [420, 1720], [1050, 1960], [mx - 380, my + 260], [mx - 60, my + 40],
    [mx + 70, my - 70], [mx + 10, my - 150], [mx - 80, my - 60], [mx + 20, my + 40], [mx + 120, my - 20],
    [mx + 560, my - 360], [2350, 1150], [2950, 1380], [3460, 1180],
  ];
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  const p = $("threadPath"); p.setAttribute("d", d);
  const len = p.getTotalLength();
  p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
}

// --- the end: thread, plaque, your shard ---------------------------------------------------------
function finish(instant) {
  finished = true; document.body.classList.add("finished");
  $("hint").textContent = "";
  const p = $("threadPath");
  p.style.transition = instant ? "none" : "stroke-dashoffset 3.2s cubic-bezier(.6,0,.3,1)";
  requestAnimationFrame(() => { p.style.strokeDashoffset = 0; });
  setTimeout(() => document.body.classList.add("plaque-new"), instant ? 0 : 2400);
  if (game.has("AMORES") && game.name) placeOwnShard(game.name, true);
  else setTimeout(() => { $("scratch").classList.add("on"); }, instant ? 400 : 3800);
  $("end").classList.add("on");
}
function scratchName(e) {
  e.preventDefault();
  const name = $("scratchName").value.trim().replace(/\s+/g, " ").slice(0, 28);
  if (!name) { $("scratchName").focus(); return; }
  if (!game.name) game.name = name;
  $("scratch").classList.remove("on");
  placeOwnShard(name, false);
  setTimeout(() => game.earn("AMORES"), 1600);
}
function placeOwnShard(name, instant) {
  const d = missing;
  const c = drawClay(d, "", null, false), g = c.getContext("2d");
  let fs = c.width * 0.32; g.textAlign = "center"; g.textBaseline = "middle";
  do { g.font = `italic 500 ${fs}px "EB Garamond"`; fs *= 0.92; } while (g.measureText(name).width > c.width * 0.62 && fs > 8);
  g.globalCompositeOperation = "source-atop"; // scratched: a dark lip, pale clay showing through
  g.fillStyle = "rgba(60,30,15,.6)"; g.fillText(name, c.width / 2, c.height * 0.7 - 2);
  g.fillStyle = "#ecd2b0"; g.fillText(name, c.width / 2, c.height * 0.7);
  const el = document.createElement("div"); el.className = "shard own";
  Object.assign(el.style, { left: d.x * 100 + "%", top: d.y * 100 + "%", width: d.w * 100 + "%", height: d.h * 100 + "%" });
  const f = document.createElement("div"); f.className = "face"; f.append(c); el.append(f);
  $("panel").insertBefore(el, $("thread"));
  el.animate([{ transform: "translateY(-40vh) rotate(-12deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
    { duration: instant || reduced ? 1 : 1400, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" });
}
function startOver() { game.set("pronoia", []); location.reload(); }

// --- layout + animation ---------------------------------------------------------------------------
function layout() {
  const P = $("panel").getBoundingClientRect();
  const T = clamp(innerWidth * 0.05, 19, 28);
  for (const d of shards) {
    const w = d.w * P.width, h = d.h * P.height;
    let s = (T * d.cw) / (d.fs * w);
    s = Math.min(s, (innerWidth * 0.92) / w, (innerHeight * 0.74) / h);
    d.s = Math.max(s, 1);
    d.dx = innerWidth / 2 - (P.left + (d.x + d.w / 2) * P.width);
    d.dy = innerHeight * 0.46 - (P.top + (d.y + d.h / 2) * P.height);
    if (d.state === "up" && !d.tw) Object.assign(d.pose, { x: d.dx, y: d.dy, s: d.s });
  }
}

function frame(now) {
  for (const d of shards) {
    if (d.tw) {
      const k = clamp((now - d.tw.t0) / d.tw.ms, 0, 1), e = ease(k), { from, to } = d.tw;
      for (const key in to) d.pose[key] = lerp(from[key], to[key], e);
      if (to.s > 1 || from.s > 1) d.pose.y -= Math.sin(Math.PI * k) * 30;
      if (k >= 1) { const done = d.tw.done; d.tw = null; Object.assign(d.pose, to); done && done(); }
    }
    const p = d.pose;
    d.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) perspective(1800px) rotateZ(${p.rz.toFixed(2)}deg) scale(${p.s.toFixed(3)}) rotateY(${p.ry.toFixed(1)}deg)`;
  }
  $("dim").style.opacity = upShard ? 0.85 : 0;
  requestAnimationFrame(frame);
}

// review stills: ?still=up&n=3 | ?still=half&n=5 | ?still=end&name=Ana
function stillMode(kind) {
  const n = parseInt(params.get("n") || "0", 10);
  const place = (d) => { d.state = "placed"; d.front.replaceChildren(d.paint); d.pose = { x: 0, y: 0, s: 1, ry: 0, rz: 0, lift: 0 }; };
  if (kind === "half") shards.forEach((d, i) => { if (i % 2 && i !== n) place(d); });
  if (kind === "up" || kind === "half") { pick(shards[n]); shards[n].tw.t0 -= 5000; }
  if (kind === "end") {
    shards.forEach(place); finish(true);
    if (params.get("name")) { setTimeout(() => { $("scratch").classList.remove("on"); placeOwnShard(params.get("name"), true); }, 500); }
  }
  updateCount();
}

init().catch((e) => { console.error(e); $("loading").textContent = "ΠΡΟΝΟΙΑ"; });
