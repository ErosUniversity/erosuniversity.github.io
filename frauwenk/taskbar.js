/* Frau Wenk Taskleiste: auf jeder Unterseite unten eingeblendet, führt zurück zum Desktop. */
(() => {
  if (document.getElementById('fw-task')) return;
  const me = document.currentScript || [...document.scripts].find(s => /taskbar\.js/.test(s.src));
  const root = new URL('.', me.src).href;
  const A = root + 'Award%20Liste%202027/', D = A + 'Dateien/';
  const here = location.href.split('#')[0];

  const ico = {
    desk: '<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="18" fill="#2340d8" stroke="#000" stroke-width="1.6"/><path d="M16 23v5M10 28h12" stroke="#000" stroke-width="1.8"/><circle cx="23" cy="10" r="2.5" fill="#ff5c7a"/></svg>',
    trophy: '<svg viewBox="0 0 32 32"><path d="M9 4h14v7a7 7 0 0 1-14 0z" fill="#ffdf6e" stroke="#000" stroke-width="1.4"/><path d="M9 7H4c0 5 3 7 6 7M23 7h5c0 5-3 7-6 7" fill="none" stroke="#000" stroke-width="1.4"/><path d="M14 18h4v5h-4zM10 23h12v4H10z" fill="#ff5c7a" stroke="#000" stroke-width="1.4"/></svg>',
    doc: '<svg viewBox="0 0 32 32"><path d="M6 2h14l6 6v22H6z" fill="#fff" stroke="#000" stroke-width="1.4"/><path d="M10 13h12M10 17h12M10 21h12M10 25h8" stroke="#2340d8" stroke-width="1.6"/></svg>',
    pdf: '<svg viewBox="0 0 32 32"><path d="M6 2h14l6 6v22H6z" fill="#fff" stroke="#000" stroke-width="1.4"/><rect x="3" y="15" width="20" height="9" fill="#ff5c7a" stroke="#000" stroke-width="1.2"/></svg>',
    xls: '<svg viewBox="0 0 32 32"><path d="M6 2h14l6 6v22H6z" fill="#fff" stroke="#000" stroke-width="1.4"/><path d="M9 12h14v13H9zM9 16.3h14M9 20.6h14M13.7 12v13M18.4 12v13" fill="none" stroke="#1d7a3a" stroke-width="1.3"/></svg>',
    folder: '<svg viewBox="0 0 32 32"><path d="M2 7h10l3 3h15v17H2z" fill="#e8c34a" stroke="#000" stroke-width="1.4"/><path d="M2 12h28v15H2z" fill="#ffdf6e" stroke="#000" stroke-width="1.4"/></svg>',
    web: '<svg viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="22" fill="#fff" stroke="#000" stroke-width="1.4"/><rect x="2" y="4" width="28" height="5" fill="#2340d8" stroke="#000" stroke-width="1.4"/><circle cx="16" cy="18" r="5" fill="none" stroke="#2340d8" stroke-width="1.5"/></svg>'
  };
  const items = [
    ['Desktop', root + 'index.html', 'desk'],
    ['Präsentation Award-Liste 2027', A + 'Praesentation_Award_Liste_2027.html', 'trophy'],
    ['Kundenversion (PDF)', A + 'Fuer_Trusted_Shops_Award_Liste_2027.pdf', 'pdf'],
    ['Excel-Liste', D + 'Award_Liste_Trusted_Shops_2027.xlsx', 'xls'],
    ['Alle Awards', D + 'Alle_Awards.html', 'doc'],
    ['Kurzbericht', D + 'Kurzbericht.html', 'doc'],
    ['Recherche-Notizen', D + 'Recherche-Notizen/index.html', 'folder'],
    null,
    ['Merantix Startups', root + 'Merantix%20Startups/Merantix_Startups.html', 'web'],
    ['Events 2027', root + 'Events%202027/Events_Frau_Wenk_2027.html', 'web'],
    ['Medienliste Sudan', root + 'Medienliste%20Sudan/Medienliste_Sudan.html', 'web'],
    null,
    ['leonardzirk.github.io', 'https://leonardzirk.github.io', 'web']
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const css = `
#fw-task,#fw-menu{all:initial;box-sizing:border-box;font:13px/1.3 Tahoma,'Segoe UI',Geneva,Verdana,sans-serif;color:#000;-webkit-font-smoothing:antialiased}
#fw-task *,#fw-menu *{box-sizing:border-box;font:inherit;color:inherit;margin:0}
#fw-task{position:fixed;left:0;right:0;bottom:0;height:40px;z-index:2147483000;background:#c0c0c0;border-top:2px solid #fff;display:flex;align-items:center;gap:4px;padding:4px}
.fw-b{display:flex;align-items:center;gap:6px;height:30px;padding:2px 10px;background:#c0c0c0;border:2px solid;border-color:#fff #000 #000 #fff;box-shadow:inset -1px -1px #808080;cursor:pointer;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.fw-b:active,.fw-b.fw-down{border-color:#000 #fff #fff #000;box-shadow:inset 1px 1px #808080}
.fw-b:focus-visible,#fw-menu a:focus-visible{outline:1px dotted #000;outline-offset:-4px}
.fw-b svg{width:18px;height:18px;flex:none}
#fw-start{font-weight:700}
#fw-start i{width:16px;height:16px;background:#ff5c7a;border:2px solid #14208a;border-radius:50%;flex:none}
#fw-cur{flex:0 1 240px;background:#dcdcdc}
#fw-sp{flex:1}
#fw-clock{border:1px solid;border-color:#808080 #fff #fff #808080;padding:5px 12px;white-space:nowrap}
#fw-menu{position:fixed;left:4px;bottom:40px;width:270px;display:flex;background:#c0c0c0;border:2px solid;border-color:#fff #000 #000 #fff;z-index:2147483001}
#fw-menu[hidden]{display:none}
#fw-menu .fw-side{width:30px;background:linear-gradient(0deg,#14208a,#2340d8);color:#fff;writing-mode:vertical-rl;transform:rotate(180deg);font-weight:700;padding:8px 6px;font-size:15px}
#fw-menu .fw-side span{color:#ff5c7a}
#fw-menu nav{flex:1;padding:3px 0;display:grid}
#fw-menu a{display:flex;align-items:center;gap:10px;padding:8px 12px;text-decoration:none;color:#000;min-height:40px}
#fw-menu a:hover,#fw-menu a:focus-visible{background:#14208a;color:#fff}
#fw-menu a.fw-here{font-weight:700}
#fw-menu svg{width:24px;height:24px;flex:none}
#fw-menu hr{border:0;border-top:1px solid #808080;border-bottom:1px solid #fff;margin:3px 4px}
@media(max-width:520px){#fw-cur{display:none}.fw-b{padding:2px 8px}}
@media print{#fw-task,#fw-menu{display:none}}
body{padding-bottom:40px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const title = (document.title || '').replace(/\s*[|·–-]\s*Frau Wenk.*$/, '') || 'Seite';
  const bar = document.createElement('div'); bar.id = 'fw-task'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Taskleiste');
  bar.innerHTML = `<button class="fw-b" id="fw-start" type="button" aria-expanded="false" aria-controls="fw-menu"><i></i>Start</button>
<a class="fw-b" href="${root}index.html" title="Zurück zum Desktop">${ico.desk}Desktop</a>
<span class="fw-b fw-down" id="fw-cur" title="${esc(title)}">${esc(title)}</span><span id="fw-sp"></span><span id="fw-clock"></span>`;
  const menu = document.createElement('div'); menu.id = 'fw-menu'; menu.hidden = true;
  menu.innerHTML = `<div class="fw-side">Frau <span>Wenk</span></div><nav>${items.map(it => it ? `<a href="${it[1]}"${it[1].startsWith('http') && !it[1].startsWith(root) ? ' target="_blank" rel="noopener"' : ''}${here === it[1] ? ' class="fw-here"' : ''}>${ico[it[2]]}${esc(it[0])}</a>` : '<hr>').join('')}</nav>`;
  document.body.append(menu, bar);

  const sb = bar.querySelector('#fw-start');
  const show = s => { menu.hidden = !s; sb.classList.toggle('fw-down', s); sb.setAttribute('aria-expanded', s); };
  sb.addEventListener('click', () => show(menu.hidden));
  for (const el of [bar, menu]) {
    el.addEventListener('click', e => e.stopPropagation());
    el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { show(false); sb.focus(); } });
  }
  document.addEventListener('click', () => show(false));
  const ck = bar.querySelector('#fw-clock');
  const tick = () => { ck.textContent = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 15000);
})();
