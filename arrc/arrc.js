// ARRC landing page. Products come from products.json so humans and agents read the same catalog.

const INK = '#141312', RED = '#B3372B', PAPER = '#F2EFE8';

const FLATS = {
  cap: `<svg viewBox="0 0 400 300" aria-hidden="true">
    <path d="M70 190 C70 95 140 60 210 60 C290 60 340 110 340 190 Z" fill="${INK}"/>
    <path d="M210 60 C200 100 198 150 205 190" stroke="#2a2826" stroke-width="2" fill="none"/>
    <path d="M140 72 C120 110 112 150 112 190" stroke="#2a2826" stroke-width="2" fill="none"/>
    <path d="M280 75 C300 110 310 150 312 190" stroke="#2a2826" stroke-width="2" fill="none"/>
    <circle cx="210" cy="62" r="6" fill="#2a2826"/>
    <path d="M60 190 L345 190 C360 190 372 196 380 206 C330 232 200 238 40 214 C40 200 48 190 60 190 Z" fill="#1f1d1b"/>
    <text x="210" y="160" text-anchor="middle" font-family="Hedvig Letters Serif,Georgia,serif" font-size="40" letter-spacing="4" fill="${PAPER}">ARRC</text>
  </svg>`,
  tee: `<svg viewBox="0 0 400 420" aria-hidden="true">
    <path d="M140 30 C160 52 240 52 260 30 L345 62 L390 150 L330 178 L310 140 L310 400 L90 400 L90 140 L70 178 L10 150 L55 62 Z" fill="${INK}"/>
    <path d="M140 30 C160 56 240 56 260 30" stroke="#2a2826" stroke-width="4" fill="none"/>
    <g font-family="Hedvig Letters Serif,Georgia,serif" fill="${PAPER}" text-anchor="middle">
      <text x="200" y="138" font-size="26" letter-spacing="2">ANTI</text>
      <text x="200" y="172" font-size="26" letter-spacing="2">RUSSIAN</text>
      <text x="200" y="206" font-size="26" letter-spacing="2">RUSSIAN</text>
      <text x="200" y="240" font-size="26" letter-spacing="2">CLUB</text>
    </g>
    <line x1="140" y1="166" x2="260" y2="160" stroke="${RED}" stroke-width="4"/>
  </svg>`,
  longsleeve: `<svg viewBox="0 0 400 420" aria-hidden="true">
    <path d="M140 30 C160 52 240 52 260 30 L330 56 L392 360 L350 372 L304 150 L310 400 L90 400 L96 150 L50 372 L8 360 L70 56 Z" fill="${INK}"/>
    <path d="M140 30 C160 56 240 56 260 30" stroke="#2a2826" stroke-width="4" fill="none"/>
    <text x="240" y="122" font-family="Hedvig Letters Serif,Georgia,serif" font-size="18" letter-spacing="2" fill="${PAPER}">ARRC</text>
    <g font-family="Hedvig Letters Serif,Georgia,serif" font-size="20" fill="${RED}" text-anchor="middle">
      <text x="54" y="160">Т</text><text x="48" y="190">О</text><text x="42" y="220">С</text><text x="36" y="250">К</text><text x="30" y="280">А</text>
    </g>
  </svg>`
};

const AGENTS = [
  { name: 'Drop Agent', job: 'Plans each drop, sets dates and stock, writes the timeline above.', live: true,
    log: ['set drop_public 16 Jan 18:00', 'capped tee stock at 120', 'rejected idea: hoodie (too friendly)'] },
  { name: 'Copy Agent', job: 'Writes every word on this page, the email and the posts. No exclamation marks.', live: true,
    log: ['drafted FAQ v3', 'cut "love" from footer', 'translated sleeve: ТОСКА'] },
  { name: 'Support Agent', job: 'Answers members in EN, DE, RU. Handles sizes, shipping, returns.', live: false,
    log: ['waiting for first member', 'read sizing table', 'practised saying no'] },
  { name: 'Restock Agent', job: 'Receives every restock request and declines it. Forever.', live: true,
    log: ['request #1: declined', 'request #2: declined', 'request #3: declined, kindly'] }
];

function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

async function loadProducts() {
  const box = document.getElementById('products');
  let data;
  try {
    const r = await fetch('products.json', { cache: 'no-store' });
    data = await r.json();
  } catch (e) {
    box.innerHTML = '<p style="padding:24px">Catalog did not load. Open products.json directly.</p>';
    return;
  }
  data.products.forEach((p, i) => {
    const card = el(`<article class="item" data-id="${p.id}">
      <figure><span class="no">0${i + 1}</span>${FLATS[p.kind] || ''}</figure>
      <div class="info">
        <h3><span>${p.name}</span><em>${p.price} €</em></h3>
        <p>${p.detail}</p>
        <p>${p.material}.</p>
        <div class="sizes" role="group" aria-label="Size"></div>
        <button class="want" type="button">Notify me</button>
      </div>
    </article>`);
    const sizes = card.querySelector('.sizes');
    p.sizes.forEach((s, j) => {
      const b = el(`<button type="button" aria-pressed="${p.sizes.length === 1 && j === 0}">${s}</button>`);
      b.addEventListener('click', () => {
        sizes.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
      });
      sizes.appendChild(b);
    });
    card.querySelector('.want').addEventListener('click', () => {
      const picked = sizes.querySelector('[aria-pressed="true"]');
      const want = JSON.parse(localStorage.getItem('arrc.want') || '[]');
      want.push({ id: p.id, size: picked ? picked.textContent : null });
      localStorage.setItem('arrc.want', JSON.stringify(want));
      document.getElementById('list').scrollIntoView({ behavior: 'smooth' });
      document.querySelector('#joinForm input').focus({ preventScroll: true });
    });
    box.appendChild(card);
  });
}

function renderAgents() {
  const box = document.getElementById('agents');
  AGENTS.forEach(a => {
    const card = el(`<div class="agent">
      <div class="top"><span class="label">${a.live ? 'On shift' : 'Idle'}</span><span class="dot${a.live ? '' : ' idle'}"></span></div>
      <h4>${a.name}</h4>
      <p>${a.job}</p>
      <div class="log"></div>
    </div>`);
    const log = card.querySelector('.log');
    let k = 0;
    const tick = () => { log.textContent = '> ' + a.log[k % a.log.length]; k++; };
    tick();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(tick, 2600 + Math.random() * 1800);
    box.appendChild(card);
  });
}

// The List. No backend yet: entries stay in this browser until a form endpoint is connected.
document.getElementById('joinForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = e.target.email.value.trim();
  if (!email) return;
  localStorage.setItem('arrc.list', email);
  e.target.reset();
  document.getElementById('ok').textContent = 'Noted. The Drop Agent will write once, the day before. Then never again.';
});

loadProducts();
renderAgents();
