// Ded Lada: a book on a table. Tap opens the cover; taps turn the pages.
// The book is built from simple parts (boards, page blocks, a bending leaf) textured with
// images baked from the 3D model, so it can really open. Pages are drawn on canvases.
import * as THREE from "three";
import { UI, PAGES, PICS, CH2, PAGES2, PICS2 } from "./text.js?v=3";
import { game } from "/game/uncounted.js";
import { setup as langSetup, setLang as gameLang } from "/game/lang.js";
langSetup({ langs: ["en", "de", "hu", "ru"], original: "en", switch: false });   // the map speaks the book's language; the book has its own switch

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const BOOK = document.body.dataset.book || "lada";      // "lada": the kind face in the water; "stein": Ded Lada and the stone
const BASE = new URL("./", import.meta.url).href;       // images live next to this script, whichever page loads it

// --- language --------------------------------------------------------------------------
const nav = (navigator.language || "en").slice(0, 2);
let lang = params.get("lang") || (["de", "ru", "hu"].includes(nav) ? nav : "en");
try { const st = localStorage.getItem("eros.lang") || localStorage.getItem("dedlada.lang"); if (st && UI[st]) lang = st; } catch {}
if (params.get("lang")) lang = params.get("lang");
if (!UI[lang]) lang = "en";

// --- renderer, scene, camera -------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.05, 50);

scene.add(new THREE.HemisphereLight(0xffe9d2, 0x20140f, 1.1));
const key = new THREE.DirectionalLight(0xffd9b0, 2.2);
key.position.set(-2, 5, 3); scene.add(key);

// --- book dimensions ---------------------------------------------------------------------
const W = 1.36, H = 1.9;                  // board size (x = width, z = length)
const BT = 0.035, BK = 0.24;              // board and half-block thickness
const PW = 1.28, PH = 1.8, G = 0.035;     // page size, gutter from the hinge
const Y0 = BT + BK;                       // hinge height = page level when open
const PX = G + PW / 2;                    // page centre x (right side)

// --- textures ------------------------------------------------------------------------------
const loader = new THREE.TextureLoader();
const manager = { left: 0 };
const tex = (url, srgb = true) => {
  manager.left++;
  const t = loader.load(url, () => { if (--manager.left === 0) ready(); });
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const img = {};
const imgLoad = (k) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = `${BASE}img/${k}.jpg`; img[k] = i; });

// page-edge texture: fine paper lines
function edgeTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 512;
  const g = c.getContext("2d"); g.fillStyle = "#d9c9a8"; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2) { g.fillStyle = `rgba(110,85,55,${0.08 + Math.random() * 0.12})`; g.fillRect(0, y, 64, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const paperEdge = edgeTexture();

// --- page shader: two images, a ripple between them, darkening at the gutter --------------------
const pageVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const pageFrag = `
  uniform sampler2D mapA, mapB; uniform float mixv, time, shade; uniform vec2 flip;
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    if (flip.x > .5) uv.x = 1. - uv.x;
    if (flip.y > .5) uv.y = 1. - uv.y;
    vec2 c = vec2(.5, .46); vec2 asp = vec2(1., 1.4);
    float d = length((uv - c) * asp);
    float r = mixv * 1.25;
    float live = sin(clamp(mixv, 0., 1.) * 3.14159);
    float ring = exp(-pow((d - r) * 7., 2.));
    vec2 dir = normalize((uv - c) * asp + 1e-5);
    vec2 off = dir * (ring * .018 + .004 * sin(d * 46. - time * 5.)) * live;
    vec4 A = texture2D(mapA, uv + off), B = texture2D(mapB, uv + off);
    float m = 1. - smoothstep(r - .1, r + .02, d);
    if (mixv >= 1.) m = 1.;
    vec4 col = mix(A, B, m);
    col.rgb += ring * live * .06;
    float gut = smoothstep(0., .14, vUv.x);
    col.rgb *= shade * (.72 + .28 * gut);
    gl_FragColor = col;
    #include <colorspace_fragment>
  }`;
function pageMat(flip, side = THREE.FrontSide) {
  return new THREE.ShaderMaterial({
    vertexShader: pageVert, fragmentShader: pageFrag, side,
    uniforms: { mapA: { value: null }, mapB: { value: null }, mixv: { value: 0 }, time: { value: 0 }, shade: { value: 1 }, flip: { value: new THREE.Vector2(...flip) } },
  });
}

// --- page canvases --------------------------------------------------------------------------
const CW = 1024, CH = Math.round(CW * PH / PW);
const INK = "#3b2a20", RED = "#93412F", ROSE = "#C9908A", MOSS = "#6F7B4C";
const serif = (px, w = 400, it = false) => `${it ? "italic " : ""}${w} ${px}px "EB Garamond", Georgia, serif`;
const ruslan = (px) => `${px}px "Ruslan Display", serif`;

function parchment(g, seed) {
  let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.fillStyle = "#EEE3CC"; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 9000; i++) { g.fillStyle = R() < .5 ? `rgba(120,90,60,${R() * .07})` : `rgba(255,250,235,${R() * .08})`; g.fillRect(R() * CW, R() * CH, 1.5, 1.5); }
  for (let i = 0; i < 5; i++) {
    const x = R() * CW, y = R() * CH, r = 20 + R() * 70, st = g.createRadialGradient(x, y, 0, x, y, r);
    st.addColorStop(0, `rgba(170,120,70,${.04 + R() * .05})`); st.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = st; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const v = g.createRadialGradient(CW / 2, CH / 2, CH * .35, CW / 2, CH / 2, CH * .78);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(110,75,40,.22)"); g.fillStyle = v; g.fillRect(0, 0, CW, CH);
  // border: rose band, moss hairline, diamonds in the corners
  g.strokeStyle = ROSE; g.lineWidth = 7; g.strokeRect(46, 46, CW - 92, CH - 92);
  g.strokeStyle = MOSS; g.lineWidth = 2; g.strokeRect(62, 62, CW - 124, CH - 124);
  for (const [x, y] of [[46, 46], [CW - 46, 46], [46, CH - 46], [CW - 46, CH - 46]]) diamond(g, x, y, 14);
}
function diamond(g, x, y, r) {
  g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
  g.fillStyle = MOSS; g.fillRect(-r / 2, -r / 2, r, r); g.fillStyle = ROSE; g.fillRect(-r / 4, -r / 4, r / 2, r / 2); g.restore();
}
function divider(g, y) {
  g.strokeStyle = ROSE; g.lineWidth = 2;
  g.beginPath(); g.moveTo(CW / 2 - 140, y); g.lineTo(CW / 2 - 22, y); g.moveTo(CW / 2 + 22, y); g.lineTo(CW / 2 + 140, y); g.stroke();
  diamond(g, CW / 2, y, 16);
}
function heading(g, word, sub, y) {
  g.textAlign = "center"; g.fillStyle = RED; g.font = ruslan(72); g.fillText(word, CW / 2, y);
  if (sub && lang !== "ru") { g.fillStyle = "#8a7663"; g.font = serif(30, 400, true); g.fillText(sub, CW / 2, y + 48); }
}
function pageNumber(g, n) { g.textAlign = "center"; g.fillStyle = "#8a7663"; g.font = serif(26); g.fillText(`· ${n} ·`, CW / 2, CH - 96); }

function wrapLines(g, text, widthFor) {
  const words = text.split(/\s+/), lines = []; let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (g.measureText(t).width > widthFor(lines.length) && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function drawText(g, p, n) {
  parchment(g, n + 3);
  heading(g, p.head, p.t[lang], 210);
  divider(g, lang === "ru" ? 262 : 302);
  const x0 = 124, maxW = CW - 248;
  let body = p.body[lang], y = lang === "ru" ? 370 : 410;
  let fs = p.last ? 56 : 48;
  if (!p.last) { g.font = serif(fs); while (fs > 36 && (wrapLines(g, body, () => maxW - 90).length + 1) * fs * 1.48 > CH - 170 - y) g.font = serif(--fs); }   // long pages: smaller type
  const lh = fs * 1.48;
  if (p.last) { // the closing words: centred, larger, lower on the page
    g.font = serif(fs, 400, true); g.fillStyle = INK; g.textAlign = "center";
    const lines = wrapLines(g, body, () => maxW - 60);
    y = CH / 2 - lines.length * lh / 2 + 40;
    for (const l of lines) { g.fillText(l, CW / 2, y); y += lh; }
    pageNumber(g, n); return;
  }
  // drop cap (skip opening quote marks)
  const lead = body.match(/^[«“„"]?/)[0];
  const cap = body.slice(0, lead.length + 1); body = body.slice(lead.length + 1);   // an opening quote goes with the drop cap
  g.font = ruslan(132); g.fillStyle = RED; g.textAlign = "left";
  const capW = g.measureText(cap).width + 18;
  g.fillText(cap, x0 - 4, y + lh * 1.55);
  g.font = serif(fs); g.fillStyle = INK;
  const lines = wrapLines(g, body, (i) => i < 2 ? maxW - capW : maxW);
  lines.forEach((l, i) => {
    const x = i < 2 ? x0 + capW : x0, w = i < 2 ? maxW - capW : maxW;
    // justify all but the last line
    const words = l.split(" ");
    if (i < lines.length - 1 && words.length > 1) {
      const gap = (w - g.measureText(words.join("")).width) / (words.length - 1);
      let cx = x; for (const wd of words) { g.fillText(wd, cx, y + lh * (i + 1) - 14); cx += g.measureText(wd).width + gap; }
    } else g.fillText(l, x, y + lh * (i + 1) - 14);
  });
  pageNumber(g, n);
}

function drawPicture(g, key, n, caption) {
  parchment(g, n + 3);
  const im = img[key], top = 118, bottom = caption ? 250 : 130;
  const maxW = CW - 220, maxH = CH - top - bottom;
  const s = Math.min(maxW / im.width, maxH / im.height), w = im.width * s, h = im.height * s;
  const x = (CW - w) / 2, y = top + (maxH - h) / 2;
  g.fillStyle = "rgba(60,35,20,.35)"; g.fillRect(x + 5, y + 7, w, h);
  g.drawImage(im, x, y, w, h);
  g.strokeStyle = "#4a3426"; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  if (caption) heading(g, caption.head, caption.t[lang], y + h + 82);
}

function drawTitle(g) {
  parchment(g, 1);
  g.textAlign = "center";
  g.fillStyle = "#8a7663"; g.font = ruslan(34); g.fillText("Русскія сказки", CW / 2, 250);
  divider(g, 300);
  g.fillStyle = RED; g.font = ruslan(132); g.fillText("Дедъ", CW / 2, CH / 2 - 60); g.fillText("Лада", CW / 2, CH / 2 + 90);
  g.fillStyle = INK; g.font = serif(40, 400, true); g.fillText(UI[lang].subtitle, CW / 2, CH / 2 + 200);
  divider(g, CH / 2 + 270);
  g.fillStyle = "#8a7663"; g.font = serif(26, 500); g.fillText("E R O S   U N I V E R S I T Y", CW / 2, CH - 150);
}
function drawStoneTitle(g) {
  parchment(g, 2);
  g.textAlign = "center";
  g.fillStyle = "#8a7663"; g.font = ruslan(34); g.fillText("Русскія сказки", CW / 2, 250);
  divider(g, 300);
  g.fillStyle = RED; g.font = ruslan(118); g.fillText("Дедъ Лада", CW / 2, CH / 2 - 60);
  g.font = ruslan(92); g.fillText("и камень", CW / 2, CH / 2 + 60);
  g.fillStyle = INK; g.font = serif(40, 400, true); g.fillText(lang === "ru" ? UI.ru.tale : CH2.sub[lang], CW / 2, CH / 2 + 170);
  divider(g, CH / 2 + 240);
  g.fillStyle = "#8a7663"; g.font = serif(26, 500); g.fillText("E R O S   U N I V E R S I T Y", CW / 2, CH - 150);
}
function drawChapterTitle(g, n) {
  parchment(g, n + 3);
  g.textAlign = "center";
  g.fillStyle = "#8a7663"; g.font = ruslan(40); g.fillText("Глава вторая", CW / 2, 270);
  divider(g, 320);
  g.fillStyle = RED; g.font = ruslan(118); g.fillText("Дедъ Лада", CW / 2, CH / 2 - 40);
  g.font = ruslan(92); g.fillText("и камень", CW / 2, CH / 2 + 80);
  if (lang !== "ru") { g.fillStyle = INK; g.font = serif(40, 400, true); g.fillText(CH2.sub[lang], CW / 2, CH / 2 + 180); }
  divider(g, CH / 2 + 250);
}
function drawBlank(g) { parchment(g, 101); diamond(g, CW / 2, CH / 2, 22); }
function drawEnd(g) {
  parchment(g, 99);
  g.textAlign = "center"; g.fillStyle = RED; g.font = ruslan(110); g.fillText("Конецъ", CW / 2, CH / 2);
  if (lang !== "ru") { g.fillStyle = "#8a7663"; g.font = serif(34, 400, true); g.fillText(UI[lang].end, CW / 2, CH / 2 + 70); }
  divider(g, CH / 2 + 130);
}

// the pages in reading order; a page may have a second state (B) it ripples into
const ladaDefs = [
  { draw: (g) => drawTitle(g) },
  { draw: (g) => drawPicture(g, "molodets", 0), drawB: (g) => drawPicture(g, "dedlada", 0), ripple: true },
  { draw: (g) => drawText(g, PAGES[0], 1) },
  { draw: (g) => drawPicture(g, "derevnya", 2, PICS.derevnya) },
  { draw: (g) => drawText(g, PAGES[1], 3) },
  { draw: (g) => drawText(g, PAGES[2], 4) },
  { draw: (g) => drawPicture(g, "izba", 5, PICS.izba) },
  { draw: (g) => drawText(g, PAGES[3], 6) },
  { draw: (g) => drawText(g, PAGES[4], 7) },
  { draw: (g) => drawPicture(g, "doroga", 8, PICS.doroga) },
  { draw: (g) => drawText(g, PAGES[5], 9) },
  { draw: (g) => drawPicture(g, "dedlada", 10), drawB: (g) => drawPicture(g, "molodica", 10, PICS.molodica), ripple: true },
  { draw: (g) => drawText(g, PAGES[6], 11) },
  { draw: (g) => drawEnd(g) },
];
const steinDefs = [            // title, then the honey; after that each spread is picture left, text right
  { draw: (g) => drawStoneTitle(g) },
  { draw: (g) => drawText(g, PAGES2[0], 1) },
  { draw: (g) => drawPicture(g, "k_krug", 2, PICS2.krug) },
  { draw: (g) => drawText(g, PAGES2[1], 3) },
  { draw: (g) => drawPicture(g, "dedlada", 4, PICS2.bach) },
  { draw: (g) => drawText(g, PAGES2[2], 5) },
  { draw: (g) => drawPicture(g, "k_tisch", 6, PICS2.tisch) },
  { draw: (g) => drawText(g, PAGES2[3], 7) },
  { draw: (g) => drawPicture(g, "k_stein1", 8, PICS2.stone), frames: ["k_stein1", "k_stein2", "k_stein3", "k_stein4"], n: 8, cap: PICS2.stone },   // the stone grows while you read
  { draw: (g) => drawText(g, PAGES2[4], 9) },
  { draw: (g) => drawPicture(g, "k_haende", 10, PICS2.haende) },
  { draw: (g) => drawText(g, PAGES2[5], 11) },
  { draw: (g) => drawPicture(g, "k_bach", 12, { head: "Дорога", t: { en: "The Road", de: "Der Weg", hu: "Az út" } }) },
  { draw: (g) => drawText(g, PAGES2[6], 13) },
  { draw: (g) => drawPicture(g, "k_kerben", 14, PICS2.kerben) },
  { draw: (g) => drawText(g, PAGES2[7], 15) },
  { draw: (g) => drawEnd(g) },
  { draw: (g) => drawBlank(g) },
];
const pageDefs = BOOK === "stein" ? steinDefs : ladaDefs;
const TEXT = BOOK === "stein" ? PAGES2 : PAGES;
const TITLE = BOOK === "stein" ? () => `Дедъ Лада и камень. ${lang === "ru" ? UI.ru.tale : CH2.sub[lang]}.` : () => `Дедъ Лада. ${UI[lang].subtitle}.`;
const SPREADS = pageDefs.length / 2;
const pages = pageDefs.map((d) => {
  const mk = () => { const c = document.createElement("canvas"); c.width = CW; c.height = CH; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t }; };
  const A = mk(), B = d.drawB ? mk() : null;
  return { ...d, A, B, mix: 0, rippleStart: -1 };
});
function paintAll() {
  for (const p of pages) {
    p.draw(p.A.c.getContext("2d")); p.A.t.needsUpdate = true;
    if (p.B) { p.drawB(p.B.c.getContext("2d")); p.B.t.needsUpdate = true; }
  }
}

// --- the book ---------------------------------------------------------------------------
const leather = new THREE.MeshStandardMaterial({ color: 0x4a2c20, roughness: .75, metalness: .05 });
const edgeMat = new THREE.MeshStandardMaterial({ map: paperEdge, roughness: .95 });
const book = new THREE.Group(); scene.add(book);

// back half: back board + right page block + right page
const backBoard = new THREE.Mesh(new THREE.BoxGeometry(W, BT, H), leather);
backBoard.position.set(W / 2, BT / 2, 0); book.add(backBoard);
const blockGeo = new THREE.BoxGeometry(W - 0.05, BK, PH + 0.03);
const blockMats = [edgeMat, leather, leather, leather, edgeMat, edgeMat];
const rightBlock = new THREE.Mesh(blockGeo, blockMats);
rightBlock.position.set((W - 0.05) / 2 + 0.012, BT + BK / 2, 0); book.add(rightBlock);
const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).rotateX(-Math.PI / 2), pageMat([0, 0]));
rightPage.position.set(PX, Y0 + 0.001, 0); book.add(rightPage);

// front half, hinged at (0, Y0): left block, cover board, cover image, and the left page underneath
const front = new THREE.Group(); front.position.set(0, Y0, 0); book.add(front);
const leftBlock = new THREE.Mesh(blockGeo, blockMats);
leftBlock.position.set((W - 0.05) / 2 + 0.012, BK / 2, 0); front.add(leftBlock);
const coverBoard = new THREE.Mesh(new THREE.BoxGeometry(W, BT, H), leather);
coverBoard.position.set(W / 2, BK + BT / 2, 0); front.add(coverBoard);
const coverImg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.01, H - 0.01).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ map: tex(BASE + "img/cover.jpg"), roughness: .65 }));
coverImg.position.set(W / 2, BK + BT + 0.001, 0); front.add(coverImg);
const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH).rotateX(Math.PI / 2), pageMat([1, 1]));
leftPage.position.set(PX, -0.001, 0); front.add(leftPage);

// spine: stands at the hinge while closed, folds away as the cover opens
const spine = new THREE.Mesh(new THREE.PlaneGeometry(H, 2 * Y0).rotateY(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ map: tex(BASE + "img/spine.jpg"), roughness: .7, side: THREE.DoubleSide }));
const spinePivot = new THREE.Group(); spinePivot.position.set(0, Y0, 0); book.add(spinePivot);
spine.position.set(-0.004, 0, 0); spinePivot.add(spine);

// soft shadow under the book
const shadowTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, "rgba(0,0,0,.65)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
})();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.position.y = -0.002; book.add(shadow);

// the turning leaf: a strip of segments that bends while it turns
const NS = 36;
const leafGeo = new THREE.BufferGeometry();
{
  const pos = new Float32Array((NS + 1) * 2 * 3), uv = new Float32Array((NS + 1) * 2 * 2), idx = [];
  for (let i = 0; i <= NS; i++) {
    uv.set([i / NS, 1, i / NS, 0], i * 4);
    if (i < NS) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  leafGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  leafGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  leafGeo.setIndex(idx);
}
const leafFront = new THREE.Mesh(leafGeo, pageMat([0, 0], THREE.FrontSide));
const leafBack = new THREE.Mesh(leafGeo, pageMat([1, 0], THREE.BackSide));
const leaf = new THREE.Group(); leaf.add(leafFront, leafBack); leaf.visible = false; book.add(leaf);
function bendLeaf(theta) {
  const pos = leafGeo.attributes.position.array;
  const bend = -0.9 * Math.sin(theta);                  // the far edge lags behind the hinge
  const lift = 0.002 + Math.sin(theta) * 0.02;
  const L = G + PW, sub = 8;
  const phi = (s) => theta + bend * (s / L) * (1 - (s / L) * .3);
  // walk from the hinge to the first sample at s = G, then from sample to sample
  let x = 0, y = 0, s = 0;
  const walk = (to) => { const ds = (to - s) / sub; for (let j = 0; j < sub; j++) { const p = phi(s + ds / 2); x += Math.cos(p) * ds; y += Math.sin(p) * ds; s += ds; } };
  for (let k = 0; k <= NS; k++) {
    walk(G + PW * k / NS);
    pos.set([x, Y0 + y + lift, -PH / 2, x, Y0 + y + lift, PH / 2], k * 6);
  }
  leafGeo.attributes.position.needsUpdate = true;
  leafGeo.computeBoundingSphere();
}
// note: uv v=1 sits at -z (head of the page), matching the static pages
// (vertex order per segment: [-z, +z] with uv v [1, 0])

// --- state ----------------------------------------------------------------------------------
let state = "loading";      // loading -> closed -> opening -> open -> turning -> closing
let spread = 0;              // which spread is showing
let focus = "L";             // on narrow screens: which page the camera looks at
let openT = 0, openFrom = 0, openTo = 0, animStart = 0;
let turn = null;             // { dir, start }
const OPEN_DUR = reduced ? 0.01 : 2.0, TURN_DUR = reduced ? 0.01 : 1.1;
const narrow = () => innerWidth / innerHeight < 0.95;

function setPage(mesh, p) {
  const u = mesh.material.uniforms;
  u.mapA.value = p.A.t; u.mapB.value = p.B ? p.B.t : p.A.t; u.mixv.value = p.B ? p.mix : 0;
  mesh.userData.page = p;
}
function showSpread(k) {
  setPage(leftPage, pages[2 * k]); setPage(rightPage, pages[2 * k + 1]);
}
let frameTimer = 0;
function arrive() {           // a spread has settled: start its ripple if it has one
  const p = pages[2 * spread + 1];
  if (p.ripple) { p.mix = 0; p.rippleStart = clock.elapsedTime + 0.9; }
  clearInterval(frameTimer);
  const f = [pages[2 * spread], p].find((q) => q.frames);
  if (f) {             // a picture that changes while you look at it: the stone grows
    let i = 0; const g = f.A.c.getContext("2d");
    drawPicture(g, f.frames[0], f.n, f.cap); f.A.t.needsUpdate = true;
    frameTimer = setInterval(() => {
      if (++i >= f.frames.length) return clearInterval(frameTimer);
      drawPicture(g, f.frames[i], f.n, f.cap); f.A.t.needsUpdate = true;
    }, reduced ? 400 : 1700);
  }
  updateHint(); updateSR();
}

// --- camera ----------------------------------------------------------------------------------
const tanHalf = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
function poseFor(kind) {
  const asp = camera.aspect;
  if (kind === "closed") {
    const c = new THREE.Vector3(W / 2, 0.15, 0.05);
    const d = Math.max(1.35 / tanHalf(), 1.25 / (tanHalf() * asp)) * 1.05;
    const dir = new THREE.Vector3(-0.32, 1, 0.62).normalize();
    return { pos: c.clone().addScaledVector(dir, d), look: c };
  }
  // open: whole spread, or one page on narrow screens
  let cx = 0, w = 2 * (G + PW) + 0.22;
  if (narrow()) { cx = focus === "L" ? -PX : PX; w = PW + 0.12; }
  const h = PH + 0.22;
  const d = Math.max(h / 2 / tanHalf(), w / 2 / (tanHalf() * asp)) * 1.04;
  const c = new THREE.Vector3(cx, Y0, 0.02);
  const tilt = 0.12;
  return { pos: new THREE.Vector3(cx, Y0 + d * Math.cos(tilt), 0.02 + d * Math.sin(tilt)), look: c };
}
const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
function snapCamera() { const p = poseFor(state === "closed" || state === "loading" ? "closed" : "open"); cam.pos.copy(p.pos); cam.look.copy(p.look); }

// --- input ----------------------------------------------------------------------------------
let downX = 0, downY = 0, downT = 0;
renderer.domElement.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; downT = performance.now(); });
renderer.domElement.addEventListener("pointerup", (e) => {
  const dx = e.clientX - downX, dy = e.clientY - downY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();   // swipe
  if (Math.hypot(dx, dy) > 12) return;
  if (state === "closed") return open();
  if (state !== "open") return;
  if (narrow()) return next();
  return e.clientX > innerWidth / 2 ? next() : prev();
});
addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") { e.preventDefault(); state === "closed" ? open() : next(); }
  if (e.key === "ArrowLeft") prev();
});

function open() { if (state !== "closed") return; state = "opening"; openFrom = 0; openTo = 1; animStart = clock.elapsedTime; focus = "L"; updateHint(); paintOther(); }
function closeBook() { state = "closing"; openFrom = 1; openTo = 0; animStart = clock.elapsedTime; updateHint(); }
function next() {
  if (state === "closed") return open();
  if (state !== "open") return;
  if (narrow() && focus === "L") { focus = "R"; arrivePan(); return; }
  if (spread >= SPREADS - 1) { closeBook(); setTimeout(() => game.earn("GRATIA"), 2200); return; }   // read to the end and closed: the word
  startTurn(1);
}
function prev() {
  if (state !== "open") return;
  if (narrow() && focus === "R") { focus = "L"; arrivePan(); return; }
  if (spread === 0) return;
  startTurn(-1);
}
function arrivePan() { updateHint(); }
function startTurn(dir) {
  state = "turning"; turn = { dir, start: clock.elapsedTime };
  if (dir > 0) {
    setPage(leafFront, pages[2 * spread + 1]); setPage(leafBack, pages[2 * spread + 2]);
    setPage(rightPage, pages[2 * spread + 3]);
  } else {
    setPage(leafFront, pages[2 * spread - 1]); setPage(leafBack, pages[2 * spread]);
    setPage(leftPage, pages[2 * spread - 2]);
  }
  leaf.visible = true;
  hintSeen = true; updateHint();
}

// --- hint and screen-reader text ----------------------------------------------------------------
let hintSeen = false;
function updateHint() {
  const h = $("hint");
  let t = "";
  if (state === "closed") t = UI[lang].open;
  else if (state === "open" && spread === SPREADS - 1 && (!narrow() || focus === "R")) t = UI[lang].close;
  else if (state === "open" && !hintSeen) t = UI[lang].turn;
  h.textContent = t; h.classList.toggle("off", !t);
}
function updateSR() {
  const p = TEXT.map((x) => `${x.head}. ${x.body[lang]}`);
  $("sr").textContent = TITLE() + " " + p.join(" ");
}

// --- language buttons ---------------------------------------------------------------------------
function setLang(l) {
  lang = l; try { localStorage.setItem("eros.lang", l); } catch {}
  gameLang(l, false);          // the gate link and the map follow the book
  document.documentElement.lang = l;
  for (const b of document.querySelectorAll("#langs button")) b.setAttribute("aria-pressed", String(b.dataset.lang === l));
  if (state !== "loading") paintAll();
  updateHint(); updateSR(); paintOther();
}

// --- the other tale: a quiet link under the closed book ------------------------------------------
const OTHER = { lada: { href: "stein/", t: { en: "The other tale: Ded Lada and the Stone", de: "Das andere Märchen: Ded Lada und der Stein", hu: "A másik mese: Ded Lada és a kő", ru: "Другая сказка: Дедъ Лада и камень" } },
  stein: { href: "../", t: { en: "The other tale: The Kind Face in the Water", de: "Das andere Märchen: Das freundliche Gesicht im Wasser", hu: "A másik mese: A kedves arc a vízben", ru: "Другая сказка: Доброе лицо в воде" } } }[BOOK];
function paintOther() {
  const a = $("other"); if (!a) return;
  a.textContent = OTHER.t[lang]; a.href = OTHER.href;
  document.body.classList.toggle("is-closed", state === "closed" || state === "loading");
}
for (const b of document.querySelectorAll("#langs button")) b.addEventListener("click", () => setLang(b.dataset.lang));

// --- start ------------------------------------------------------------------------------------
const clock = new THREE.Clock();
let fontsOk = false, texOk = false;
async function boot() {
  await Promise.all(["molodets", "dedlada", "derevnya", "izba", "doroga", "molodica",
    "k_krug", "k_tisch", "k_stein1", "k_stein2", "k_stein3", "k_stein4", "k_haende", "k_bach", "k_kerben"].map(imgLoad));
  await Promise.all([
    document.fonts.load('72px "Ruslan Display"', "Дедъ Лада Deda"),
    document.fonts.load('40px "EB Garamond"', "Дедъ Лада Mädchen"),
    document.fonts.load('italic 40px "EB Garamond"', "Дедъ Лада Mädchen"),
  ]).catch(() => {});
  fontsOk = true; ready();
}
function ready() {
  if (manager.left === 0) texOk = true;
  if (!fontsOk || !texOk || state !== "loading") return;
  paintAll(); showSpread(0);
  state = "closed"; snapCamera();
  $("loading").classList.add("done");
  setLang(lang);
  if (params.has("still")) applyStill(params.get("still"));
}
boot();

// stills for review: ?still=closed | open | turn | ripple | end
function applyStill(k) {
  if (k === "closed") return;
  state = "open"; openT = 1; spread = 0; showSpread(0); snapCamera();
  if (k === "ripple") { pages[1].mix = +(params.get("mix") || .45); }
  if (k === "spread") { spread = +(params.get("s") || 1); showSpread(spread); pages[2 * spread + 1].mix = 1; snapCamera(); }
  if (k === "turn") { spread = +(params.get("s") || 1); showSpread(spread); startTurn(1); turn.freeze = +(params.get("t") || .45); }
  if (k === "opening") { state = "opening"; openFrom = 0; openTo = 1; animStart = -1e9; window.__openK = +(params.get("t") || .5); }
  hintSeen = true; updateHint(); paintOther();
  if (k === "spread") arrive();
  window.__still = k;
}

// --- animate ------------------------------------------------------------------------------------
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const tmpPose = { pos: new THREE.Vector3(), look: new THREE.Vector3() };

renderer.setAnimationLoop(() => {
  const t = clock.getElapsedTime();
  if (state === "loading") return;

  // cover
  if (state === "opening" || state === "closing") {
    let k = window.__still === "opening" ? window.__openK : clamp01((t - animStart) / OPEN_DUR);
    openT = openFrom + (openTo - openFrom) * ease(k);
    if (k >= 1 && window.__still !== "opening") {
      if (state === "opening") { state = "open"; showSpread(spread); arrive(); }
      else { state = "closed"; spread = 0; showSpread(0); for (const p of pages) p.mix = 0; updateHint(); paintOther(); }
    }
  }
  front.rotation.z = openT * Math.PI;
  spinePivot.rotation.z = openT * Math.PI / 2;
  spine.visible = openT < 0.55;
  shadow.scale.set(2.2 + openT * 1.8, 1, 2.9);
  shadow.position.x = W / 2 - openT * W / 2;

  // page turn
  if (state === "turning") {
    const k = turn.freeze ?? clamp01((t - turn.start) / TURN_DUR);
    const e = ease(k);
    const theta = turn.dir > 0 ? e * Math.PI : (1 - e) * Math.PI;
    bendLeaf(theta);
    const sh = 1 - 0.28 * Math.sin(theta);
    leafFront.material.uniforms.shade.value = sh; leafBack.material.uniforms.shade.value = sh;
    if (k >= 1 && turn.freeze == null) {
      spread += turn.dir; leaf.visible = false; showSpread(spread);
      if (narrow()) focus = turn.dir > 0 ? "L" : "R";
      state = "open"; turn = null; arrive();
    }
  }

  // ripples
  for (const p of pages) {
    if (p.ripple && p.rippleStart >= 0 && t >= p.rippleStart) {
      p.mix = Math.min(1, (t - p.rippleStart) / (reduced ? .01 : 3.2));
      if (p.mix >= 1) p.rippleStart = -1;
    }
  }
  for (const m of [leftPage, rightPage, leafFront, leafBack]) {
    const p = m.userData.page; if (!p) continue;
    m.material.uniforms.mixv.value = p.B ? p.mix : 0;
    m.material.uniforms.time.value = t;
  }

  // camera: blend between the closed pose and the open pose by how open the cover is
  const closedP = poseFor("closed"), openP = poseFor("open");
  const blend = ease(clamp01(openT));
  tmpPose.pos.lerpVectors(closedP.pos, openP.pos, blend);
  tmpPose.look.lerpVectors(closedP.look, openP.look, blend);
  const follow = window.__still ? 1 : 0.08;
  cam.pos.lerp(tmpPose.pos, state === "opening" || state === "closing" ? 1 : follow);
  cam.look.lerp(tmpPose.look, state === "opening" || state === "closing" ? 1 : follow);
  camera.position.copy(cam.pos); camera.lookAt(cam.look);

  renderer.render(scene, camera);
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (!narrow()) focus = "L";
  updateHint();
});
camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
