// Logos: one root a day, one minute to find the words that grow from it.
(() => {
  const ROOTS = window.LOGOS_ROOTS;
  const SECONDS = 60;
  const FIELDS = [
    ["sci", "science", "--sci", "🟩"], ["body", "body", "--body-c", "🟥"], ["thought", "thought", "--thought", "🟨"],
    ["art", "letters & art", "--art", "🟪"], ["craft", "number & craft", "--craft", "🟦"], ["day", "everyday", "--day", "⬜"]
  ];
  const FIELD = Object.fromEntries(FIELDS.map(([k, label, v, sq]) => [k, { label, color: `var(${v})`, sq }]));
  const KEY = "eros.logos";
  const $ = id => document.getElementById(id);

  // ---- which day: No. 1 = 9 December 2026, local midnight to local midnight
  const params = new URLSearchParams(location.search);
  const dayOf = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 9)) / 864e5) + 1;
  const testDay = parseInt(params.get("day"), 10);   // ?day=N previews another day without saving
  const day = testDay > 0 ? testDay : Math.max(1, dayOf(new Date()));
  const saving = !(testDay > 0);
  const R = ROOTS[(day - 1) % ROOTS.length];
  const HEAD = R.forms[0];
  const fieldsHere = FIELDS.map(f => f[0]).filter(k => R.words.some(w => w.f === k));

  // ---- matching
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const exact = new Map(), falses = new Map();
  R.words.forEach((w, i) => [w.w, ...(w.a || [])].forEach(s => { const n = norm(s); exact.set(n, i); if (!n.endsWith("s")) exact.set(n + "s", i); }));
  R.x.forEach(x => [x.w, ...(x.a || [])].forEach(s => falses.set(norm(s), x)));

  // the full list: every real word from the root (words/<id>.json, built by build/build_logos_words.py).
  // Curated words keep their notes; the rest count with a plain gloss. Keys: curated = index, full list = "e" + family.
  let EXT = [], COMMON = [];
  const extMap = new Map();
  const ready = fetch(`words/${R.id}.json`).then(r => r.json()).then(d => {
    EXT = d.fam || []; COMMON = d.common || [];
    for (const [head, ms] of Object.entries(d.attach || {})) {
      const i = R.words.findIndex(w => w.w === head);
      if (i >= 0) ms.forEach(m => { if (!exact.has(m)) exact.set(m, i); });
    }
    EXT.forEach((f, k) => f.forEach(m => {
      if (exact.has(m) || falses.has(m)) return;
      extMap.set(m, "e" + k);
      if (!m.endsWith("s") && !extMap.has(m + "s")) extMap.set(m + "s", "e" + k);
    }));
  }).catch(() => {});
  const SPLIT = [[/(logy|logies)$/, "logy", "the study of it"], [/(logists?|logers?)$/, "logist", "one who studies it"], [/(logues?)$/, "logue", "a speech, a spoken piece"],
    [/(graphy)$/, "graphy", "writing or drawing it"], [/(graphers?)$/, "grapher", "one who writes or draws it"], [/(graphs?)$/, "graph", "a thing that writes or draws it"],
    [/(grams?)$/, "gram", "a thing written or drawn"], [/(philes?)$/, "phile", "one who loves it"], [/(phil(ia|y))$/, "philia", "a love of it"],
    [/(scopes?)$/, "scope", "a tool for looking at it"], [/(scop(y|ies))$/, "scopy", "looking into it"]];
  const GENERIC = [
    [/log(y|ies)$/, "the study of it, its account"], [/logists?$|loger$/, "one who studies it"], [/logic(al)?(ly)?$/, "belonging to that study"],
    [/logues?$/, "a speech, a spoken piece"], [/graphy$/, "the writing or drawing of it"], [/graphers?$/, "one who writes or draws it"],
    [/graphs?$/, "something that writes or draws it"], [/grams?$/, "something written or drawn"], [/graphic(al)?(ly)?$/, "written, drawn"],
    [/philes?$|philists?$/, "one who loves it"], [/phil(ia|y|ism)$/, "a love of it"], [/phil(ic|ous|iac)$/, "loving it"],
    [/scopes?$/, "an instrument for looking at it"], [/scop(y|ies)$/, "looking into it"], [/scopic(al)?(ly)?$/, "seen by looking"],
    [/^tele/, "at a distance"], [/chron/, "to do with time"], [/bio/, "to do with life"], [/^aqu/, "to do with water"],
  ];
  const generic = w => {
    for (const [re, part, means] of SPLIT) { const m = w.match(re); if (m && m.index >= 3) return `${w.slice(0, m.index)} + ${part}: ${means}`; }
    return (GENERIC.find(([re]) => re.test(w)) || [0, `from ${R.root}: ${R.mean}`])[1];
  };
  const info = k => typeof k === "number" ? R.words[k] : { w: EXT[+k.slice(1)][0], f: null, g: generic(EXT[+k.slice(1)][0]) };
  const colorOf = w => w.f ? FIELD[w.f].color : "var(--ash)";
  const total = () => R.words.length + EXT.length;
  const SUF = /^(y|ies|ic|ics|ical|ically|al|ally|ist|ists|ism|isms|ize|ise|ized|ised|izes|ises|izing|ising|er|ers|ian|ians|ous|ously|ue|ues|s|es|e|ed|ing|ate|ation|ations|ly|ity|ness)$/;
  function findWord(t) {
    if (exact.has(t)) return exact.get(t);
    if (falses.has(t)) return null;
    if (extMap.has(t)) return extMap.get(t);
    for (const [form, i] of exact) {          // biologist -> biology, apologetic -> apology
      const stem = form.replace(/(ies|ics|ism|ist|ue|ic|y|e|s)$/, "");
      if (stem.length >= 5 && t.startsWith(stem) && SUF.test(t.slice(stem.length))) return i;
    }
    return null;
  }

  // typos: Damerau-Levenshtein against the list, no API. 5-8 letters may be 1 off, 9+ may be 2 off.
  // Only a single clear winner counts, and never when a false friend is as close.
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let rowMin = Infinity;
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        rowMin = Math.min(rowMin, d[i][j]);
      }
      if (rowMin > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  function fixTypo(t) {
    const max = t.length >= 9 ? 2 : t.length >= 5 ? 1 : 0;
    if (!max) return null;
    let best = max + 1, hits = new Set(), spell = "";
    for (const map of [exact, extMap]) for (const [form, i] of map) {
      if (form[0] !== t[0]) continue;           // people rarely miss the first letter
      const k = dist(t, form, max);
      if (k < best) { best = k; hits = new Set([i]); spell = form; }
      else if (k === best) hits.add(i);
    }
    if (best > max || hits.size !== 1) return null;
    for (const f of falses.keys()) if (dist(t, f, best) <= best) return null;
    return { i: [...hits][0], spell };
  }
  const forms = R.forms.map(norm).sort((a, b) => b.length - a.length);
  function markRoot(word) {
    const n = norm(word);
    for (const f of forms) {
      const at = n.indexOf(f);
      if (at >= 0 && n.length === word.length) return esc(word.slice(0, at)) + "<em>" + esc(word.slice(at, at + f.length)) + "</em>" + esc(word.slice(at + f.length));
    }
    return esc(word);
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---- storage
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = load();
  store.days = store.days || {};
  const save = () => { if (saving) try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const streakNow = () => (store.last === day || store.last === day - 1) ? (store.streak || 0) : 0;

  // ---- start screen
  $("no").textContent = `No. ${day}`;
  $("lang").innerHTML = `${esc(R.lang)}${R.root !== HEAD ? ` · <span class="gr">${esc(R.root)}</span>` : ""}${R.tr ? ` · <span class="tr">${esc(R.tr)}</span>` : ""}`;
  $("root").textContent = HEAD;
  const also = R.also || R.forms.filter(f => f !== HEAD).join(" · ");
  $("forms").textContent = also ? `also ${also}` : "";
  $("mean").innerHTML = esc(R.mean) + (R.before ? `<small>${esc(R.before)}</small>` : "");
  const s = streakNow();
  $("streak").textContent = s ? `Streak · ${s} day${s > 1 ? "s" : ""}` : "Come back tomorrow for the next root";
  $("fields").innerHTML = fieldsHere.map(k => `<span data-f="${k}" style="--c:${FIELD[k].color}"></span>`).join("");

  // ---- play
  let found = [], typed = {}, contested = [], endAt = 0, startAt = 0, played = 0, tick = 0, over = false;
  const fmt = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  // time bonus: +3 s for words 1-10, +2 for 11-20, +1 after; +5 for the first word in a new field
  const bonusFor = n => n <= 10 ? 3 : n <= 20 ? 2 : 1;
  const input = $("input");

  function show(id) { ["start", "play", "end"].forEach(x => $(x).hidden = x !== id); window.scrollTo(0, 0); }

  $("begin").addEventListener("click", () => {
    show("play");
    input.focus();
    startAt = performance.now();
    endAt = startAt + SECONDS * 1000;
    tick = setInterval(frame, 100);
    frame();
  });

  function frame() {
    const left = Math.max(0, endAt - performance.now()) / 1000;
    const sec = Math.ceil(left);
    $("time").textContent = fmt(sec);
    $("bar").firstElementChild.style.transform = `scaleX(${Math.min(1, left / SECONDS)})`;
    $("bar").classList.toggle("low", left < 10);
    if (left <= 0) finish();
  }

  let hintT;
  function hint(text) { $("hint").textContent = text; clearTimeout(hintT); hintT = setTimeout(() => $("hint").textContent = "", 2200); }
  function shake() { const e = $("entry"); e.classList.remove("shake"); void e.offsetWidth; e.classList.add("shake"); }
  function addTile(html, cls = "", color) {
    const d = document.createElement("div");
    d.className = "tile " + cls;
    if (color) d.style.setProperty("--c", color);
    d.innerHTML = html;
    $("tiles").prepend(d);
  }

  $("entry").addEventListener("submit", e => {
    e.preventDefault();
    if (over) return;
    const raw = input.value.trim();
    const t = norm(raw);
    input.value = "";
    if (t.length < 3) return;
    let i = findWord(t), word = raw.toLowerCase(), fixed = "";
    if (i === null && !falses.has(t)) {
      const fx = fixTypo(t);
      if (fx) { i = fx.i; fixed = t; word = fx.spell; }
    }
    if (i !== null) {
      if (found.includes(i)) { hint(`${info(i).w}: already yours`); shake(); return; }
      const w = info(i);
      const newField = !!w.f && !found.some(j => info(j).f === w.f);
      found.push(i); typed[i] = word;
      const plus = bonusFor(found.length) + (newField ? 5 : 0);
      endAt += plus * 1000;
      floatPlus(plus, newField);
      frame();
      const note = fixed ? `<span class="g fix">you wrote ${esc(fixed)}</span>` : "";
      addTile(`<span class="d"></span><span class="w">${markRoot(word)}</span><span class="g">${esc(w.f ? w.g : generic(norm(word)))}</span>${note}`, "", colorOf(w));
      $("count").textContent = found.length;
      const on = new Set(found.map(j => info(j).f));
      document.querySelectorAll("#fields span").forEach(sp => sp.classList.toggle("on", on.has(sp.dataset.f)));
      return;
    }
    const x = falses.get(t);
    if (x) { addTile(`<b>${esc(raw.toLowerCase())}</b>${esc(x.g)}`, "nope"); shake(); return; }
    if (forms.some(f => t.includes(f)) && !contested.includes(t)) {
      contested.push(t);
      addTile(`<b>${esc(t)}</b>not on our list. It goes to the contested pile.`, "maybe");
      return;
    }
    hint(`not from ${R.root}, as far as we know`); shake();
  });

  function floatPlus(n, field) {
    const el = document.createElement("span");
    el.className = "plus" + (field ? " field" : "");
    el.textContent = `+${n}`;
    $("time").parentNode.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  $("stop").addEventListener("click", finish);

  function finish() {
    if (over) return;
    over = true;
    clearInterval(tick);
    played = Math.round((Math.min(performance.now(), endAt) - startAt) / 1000);
    input.blur();
    if (saving) {
      if (store.last === day - 1) store.streak = (store.streak || 0) + 1;
      else if (store.last !== day) store.streak = 1;
      store.last = day;
      store.days[day] = { found, typed, contested, played };
      save();
    }
    renderEnd();
  }

  // ---- end screen
  function renderEnd() {
    show("end");
    const on = new Set(found.map(j => info(j).f).filter(Boolean));
    $("final").textContent = found.length;
    $("finalSub").textContent = `of ${total()} words · ${on.size} of ${fieldsHere.length} fields` + (played ? ` · ${fmt(played)}` : "");
    const squares = fieldsHere.map(k => on.has(k) ? FIELD[k].sq : "⬛").join("");
    const shareText = `Logos #${day} · ${HEAD}\n${found.length} words · ${on.size}/${fieldsHere.length} fields${played ? ` · ${fmt(played)}` : ""}\n${squares}\nerosuniversity.eu/logos`;
    $("share").innerHTML = `${esc(`Logos #${day} · ${HEAD} · ${found.length}${played ? ` · ${fmt(played)}` : ""}`)}<br>${squares}<small>Share</small>`;
    $("share").onclick = async () => {
      try {
        if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text: shareText });
        else { await navigator.clipboard.writeText(shareText); toast("Copied"); }
      } catch {}
    };

    $("yours").innerHTML = found.length ? `<div class="h">Your words</div><div class="chips">${
      found.map(i => `<span style="--c:${colorOf(info(i))}"><i></i>${markRoot(typed[i] || info(i).w)}</span>`).join("")}</div>` : "";

    const miss = R.words.map((w, i) => i).filter(i => !found.includes(i));
    $("missed").innerHTML = miss.length ? `<div class="h">From our notes, you missed · ${miss.length}</div>` + fieldsHere.map(k => {
      const ws = miss.filter(i => R.words[i].f === k);
      if (!ws.length) return "";
      return `<div class="group missed" style="--c:${FIELD[k].color}"><div class="gh">${FIELD[k].label}</div>${
        ws.map(i => `<div><i></i>${markRoot(R.words[i].w)} <span>${esc(R.words[i].g)}</span></div>`).join("")}</div>`;
    }).join("") : `<div class="h">You found every word in our notes</div>`;
    const extLeft = EXT.map((f, k) => "e" + k).filter(k => !found.includes(k));
    if (extLeft.length) {
      const pick = [...COMMON.map(k => "e" + k).filter(k => !found.includes(k)), ...extLeft.filter(k => !COMMON.includes(+k.slice(1))).sort((a, b) => info(a).w.length - info(b).w.length)].slice(0, 14);
      $("missed").innerHTML += `<div class="h">And ${extLeft.length} more real words, such as</div><div class="chips">${pick.map(k => `<span>${markRoot(info(k).w)}</span>`).join("")}</div>`;
    }

    $("contested").innerHTML = contested.length ? `<div class="h">Contested</div><div class="contested">${
      contested.map(c => `<b>${esc(c)}</b>`).join(", ")} are not on our list yet. Real words, maybe from the root: we are looking into it.</div>` : "";

    $("story").textContent = R.story;
    const s = store.streak || 0;
    const until = () => { const n = new Date(); const m = new Date(n); m.setHours(24, 0, 0, 0); const mins = Math.ceil((m - n) / 6e4);
      $("next").textContent = `Next root in ${Math.floor(mins / 60)} h ${mins % 60} m` + (saving && s ? ` · streak ${s}` : ""); };
    until(); setInterval(until, 30000);
  }

  let toastT;
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 1600); }

  // already played today: straight to the result
  const done = saving && store.days[day];
  if (done) { found = done.found || []; typed = done.typed || {}; contested = done.contested || []; played = done.played || 0; over = true; ready.then(renderEnd); }
  else { $("begin").disabled = true; ready.then(() => $("begin").disabled = false); }
})();
