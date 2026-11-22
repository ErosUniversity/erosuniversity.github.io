// The map of The Uncounted: a benzene ring in 3D inside the ouroboros (game/ouroboros.glb, morph target "open",
// built in build/ouroboros/rig.py). Six carbons = six story points. Each earned word turns its carbon gold and
// adds one sixth of the snake. With all six the snake is whole and opens its mouth. The seventh word is guessed at the gate.
//   const m = await mountMap3d(el, { has });   m.reveal("GRATIA"); m.intro(); m.refresh();
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { POINTS } from "./map.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DOUBLE = new Set(["30-90", "150-210", "270-330"]);      // Kekulé's alternating bonds
const HEX = 0.385, ATOM = 0.105, H_AT = 0.53, H_R = 0.042, LABEL_AT = 0.64, BOND_R = 0.016;
const ease = (x) => x * x * (3 - 2 * x);
let srcPromise;
function loadSnake() {
  if (!srcPromise) {
    const draco = new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/");
    srcPromise = new GLTFLoader().setDRACOLoader(draco).loadAsync("/game/ouroboros.glb").then((g) => g.scene);
  }
  return srcPromise;
}
// map angles run clockwise with y down (SVG); in 3D y is up
const pos = (deg, r) => new THREE.Vector3(r * Math.cos((deg * Math.PI) / 180), -r * Math.sin((deg * Math.PI) / 180), 0);

const css = `
.m3-gl { position: absolute; inset: 0; width: 100% !important; height: 100% !important; display: block; }
.m3 { position: absolute; inset: 0; pointer-events: none; font-family: "EB Garamond", Georgia, serif; }
.m3 a { position: absolute; transform: translate(-50%, -50%); pointer-events: auto; text-decoration: none; text-align: center; white-space: nowrap; transition: opacity .8s; opacity: 0; }
.m3 .name { font: italic 500 clamp(11px, 2.2cqi, 17px)/1.1 "EB Garamond", serif; color: #5e5244;
  text-shadow: 0 0 4px #efe5d0, 0 0 4px #efe5d0, 0 0 8px #efe5d0; }
.m3 .name.done { color: #201a16; }
.m3 .w { font: 600 clamp(7px, 1.35cqi, 12px)/1 Cinzel, serif; letter-spacing: .06em; color: #2a1f10; }
.m3 .c { font: 500 clamp(14px, 2.8cqi, 24px)/1 "EB Garamond", serif; color: #efe5d0; }
`;

// the snake shows only the sixths whose words are earned; each sweeps in along the ring with a glowing edge
function segmentShader(mat, seg) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSeg = { value: seg };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vRing;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvRing = transformed.xy;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 vRing; uniform float uSeg[6];`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
      float edgeGlow = 0., ghost = 0.;
      {
        // segment k is centred on 3D angle -A_k (A_k = 270,210,150,90,30,330) and spans 60 degrees
        float ang = degrees(atan(vRing.y, vRing.x));                 // -180..180
        float u = mod(ang - 60., 360.);                               // 0 at the start of segment 0 (Walk Down, top), counterclockwise
        int k = int(floor(u / 60.)); float f = fract(u / 60.);
        if (vRing.y > .5 && vRing.x > -.32) { k = 0; f = clamp((.62 - vRing.x) / 1.3, 0., 1.); }   // the whole head and the bitten tail come with the first word
        float r = 0.;
        for (int i = 0; i < 6; i++) if (i == k) r = uSeg[i];
        ghost = step(r * 1.04, f);                                   // not earned yet: a ghost of the story
        edgeGlow = smoothstep(.06, 0., abs(f - r * 1.04)) * step(r, .999);
      }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .72, .25) * edgeGlow * 2. * (1. - ghost);")
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
      if (ghost > .5) { float l = dot(gl_FragColor.rgb, vec3(.3, .59, .11)); gl_FragColor = vec4(mix(vec3(.22, .19, .16), vec3(.48, .43, .37), l), .1 + .1 * l); }`);
  };
  mat.transparent = true; mat.needsUpdate = true;
}

export async function mountMap3d(el, { has = () => false } = {}) {
  if (!document.getElementById("m3-css")) document.head.append(Object.assign(document.createElement("style"), { id: "m3-css", textContent: css }));
  el.style.containerType = "inline-size";
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.domElement.className = "m3-gl"; el.append(renderer.domElement);
  const overlay = document.createElement("div"); overlay.className = "m3"; el.append(overlay);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const cam = new THREE.OrthographicCamera(-1.12, 1.12, 1.12, -1.12, 0.1, 20); cam.position.set(0, 0, 6);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2a20, .75));
  const key = new THREE.DirectionalLight(0xfff0d8, 2.2); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2b0, .8); rim.position.set(2, -1, 3); scene.add(rim);

  // segment order follows POINTS: 0 Walk Down (top, under the head), then round the ring
  const order = [270, 210, 150, 90, 30, 330];
  const segIdx = POINTS.map((p) => order.indexOf(p.a));
  const seg = [0, 0, 0, 0, 0, 0], segTo = [0, 0, 0, 0, 0, 0];

  const snake = (await loadSnake()).clone(true);
  let mesh;
  snake.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMapIntensity = .12; segmentShader(o.material, seg); if (o.morphTargetInfluences) mesh = o; } });
  scene.add(snake);

  // --- the molecule --------------------------------------------------------------------------
  const INK = new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: .32, metalness: .1 });
  const GOLD = new THREE.MeshStandardMaterial({ color: 0xd8ad52, roughness: .26, metalness: 1, emissive: 0x3a2500, emissiveIntensity: .25 });
  const IVORY = new THREE.MeshStandardMaterial({ color: 0xf2e8d4, roughness: .45 });
  const mol = new THREE.Group(); scene.add(mol);
  const sphere = new THREE.SphereGeometry(1, 40, 28), rod = new THREE.CylinderGeometry(1, 1, 1, 16);
  function bond(a, b, r, mat) {
    const m = new THREE.Mesh(rod, mat), d = b.clone().sub(a);
    m.scale.set(r, d.length(), r); m.position.copy(a).add(b).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); mol.add(m); return m;
  }
  const atoms = POINTS.map((p) => {
    const c = new THREE.Mesh(sphere, INK); c.scale.setScalar(ATOM); c.position.copy(pos(p.a, HEX)); mol.add(c);
    const h = new THREE.Mesh(sphere, IVORY); h.scale.setScalar(H_R); h.position.copy(pos(p.a, H_AT)); mol.add(h);
    const hb = bond(pos(p.a, HEX + ATOM * .8), pos(p.a, H_AT - H_R * .5), BOND_R * .8, INK);
    const a = document.createElement("a"); a.href = p.href; a.className = "name"; a.innerHTML = p.name.join("<br>");
    const on = document.createElement("a"); on.href = p.href; on.setAttribute("aria-label", p.name.join(" "));
    overlay.append(a, on);
    c.userData.href = p.href;
    return { p, c, h, hb, label: a, on, at: pos(p.a, LABEL_AT), pulse: 0, done: false };
  });
  const bonds = POINTS.map((p, i) => {
    const q = POINTS[(i + 1) % 6], A = pos(p.a, HEX), B = pos(q.a, HEX);
    const dir = B.clone().sub(A).normalize(), a0 = A.clone().addScaledVector(dir, ATOM * .7), b0 = B.clone().addScaledVector(dir, -ATOM * .7);
    const rods = [bond(a0, b0, BOND_R, INK)];
    if (DOUBLE.has([p.a, q.a].sort((x, y) => x - y).join("-"))) {
      const inward = a0.clone().add(b0).multiplyScalar(.5).negate().normalize().multiplyScalar(.05);
      rods.push(bond(a0.clone().addScaledVector(dir, .04).add(inward), b0.clone().addScaledVector(dir, -.04).add(inward), BOND_R, INK));
    }
    return { i, j: (i + 1) % 6, rods };
  });
  // the big gold ball of the first word: it appears in the middle, then settles into its place in the ring
  const ball = new THREE.Mesh(sphere, GOLD); ball.visible = false; scene.add(ball);

  let ringT = 0, ringTo = 0, open = 0, openTo = 0, introT = -1;
  function paint() {
    let n = 0;
    atoms.forEach((a) => {
      a.done = has(a.p.word); if (a.done) n++;
      a.c.material = a.done ? GOLD : INK; a.hb.material = a.done ? GOLD : INK;
      a.label.classList.toggle("done", a.done);
      a.on.innerHTML = a.done ? `<span class="w">${a.p.word}</span>` : `<span class="c">C</span>`;
    });
    bonds.forEach((b) => { const both = atoms[b.i].done && atoms[b.j].done; b.rods.forEach((r) => (r.material = both ? GOLD : INK)); });
    return n;
  }
  function refresh(instant = true) {
    const n = paint();
    atoms.forEach((a, i) => { segTo[segIdx[i]] = a.done ? 1 : 0; if (instant) seg[segIdx[i]] = segTo[segIdx[i]]; });
    ringTo = n > 0 ? 1 : 0; if (instant) ringT = ringTo;
    openTo = n === 6 ? 1 : 0; if (instant) open = openTo;
  }

  // clicks on the spheres go to their pages too
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  renderer.domElement.addEventListener("click", (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(atoms.map((a) => a.c))[0]; if (hit) location.href = hit.object.userData.href;
  });

  let W = 1, H = 1;
  function resize() { const r = el.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; renderer.setSize(W, H, false); }
  addEventListener("resize", resize); new ResizeObserver(resize).observe(el); resize();
  const v = new THREE.Vector3();
  const place = (node, p3) => { v.copy(p3).applyMatrix4(mol.matrixWorld).project(cam); node.style.left = `${(v.x * .5 + .5) * W}px`; node.style.top = `${(-v.y * .5 + .5) * H}px`; };
  const approach = (x, to, speed, dt) => (reduced ? to : x + Math.sign(to - x) * Math.min(Math.abs(to - x), dt * speed));

  let last = performance.now(), clock = 0, alive = true;
  function frame(now) {
    if (!alive) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    for (let k = 0; k < 6; k++) seg[k] = approach(seg[k], segTo[k], .55, dt);
    open = approach(open, openTo, .5, dt);
    // the intro: the ball grows in the middle, hangs, then flies to the Walk Down carbon while the ring appears
    if (introT >= 0) {
      introT += dt;
      const g = ease(Math.min(1, introT / 1.2)), fly = ease(Math.min(1, Math.max(0, (introT - 2.2) / 1.3)));
      ball.visible = fly < 1;
      const target = atoms[0].c.getWorldPosition(new THREE.Vector3());
      ball.position.lerpVectors(new THREE.Vector3(0, 0, .3), target, fly);
      ball.scale.setScalar(THREE.MathUtils.lerp(.32 * g, ATOM, fly));
      ball.rotation.y = clock;
      if (introT > 2.2) ringTo = 1;
      if (fly >= 1) introT = -1;
    }
    ringT = approach(ringT, ringTo, .7, dt);
    const re = ease(ringT);
    mol.scale.setScalar(.001 + re * .999);
    if (mesh) mesh.morphTargetInfluences[0] = ease(open);
    snake.rotation.z = -ease(open) * .05;
    mol.rotation.set(reduced ? 0 : Math.sin(clock * .45) * .22, (reduced ? 0 : Math.sin(clock * .3) * .35) + ease(open) * Math.PI * 2, 0);
    mol.updateMatrixWorld();
    atoms.forEach((a) => {
      a.pulse = Math.max(0, a.pulse - dt);
      a.c.scale.setScalar(ATOM * (1 + Math.sin(a.pulse * Math.PI * 2) * a.pulse * .35));
      place(a.label, a.at); place(a.on, a.c.position);
      const vis = re > .5 && Math.cos(mol.rotation.y) > -.1;
      a.label.style.opacity = vis ? 1 : 0; a.on.style.opacity = vis ? 1 : 0;
      a.label.style.pointerEvents = a.on.style.pointerEvents = vis ? "auto" : "none";
    });
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  refresh(true); requestAnimationFrame(frame);
  return {
    refresh,
    // a word was just earned: its carbon flashes gold and its sixth of the snake sweeps in
    reveal(word) {
      const i = POINTS.findIndex((p) => p.word === word);
      paint(); ringTo = 1;
      if (i >= 0) { segTo[segIdx[i]] = 1; atoms[i].pulse = 1; }
      openTo = atoms.every((a) => a.done) ? 1 : 0;
    },
    // the first word: a big gold ball, then the ring
    intro() { paint(); ringT = ringTo = 0; introT = 0; const i = 0; segTo[segIdx[i]] = 1; },
    letGo() { openTo = 1; },
    destroy() { alive = false; renderer.dispose(); el.replaceChildren(); },
  };
}
