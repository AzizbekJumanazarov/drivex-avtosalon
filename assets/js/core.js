/* =========================================================
   DriveX — umumiy JavaScript (barcha sahifalar uchun)
   - API bilan ishlash (backend bo'lmasa demo rejimga o'tadi)
   - Header / footer, modal oynalar, sevimlilar, kredit hisobi
   ========================================================= */
(function () {
  'use strict';

  const ROOT = document.body.dataset.root || '';
  const SITE = {
    name: 'DriveX',
    phone: '+998 62 200 00 00',
    phoneHref: '+998622000000',
    email: 'info@drivex.uz',
    address: "Urganch sh., Al-Xorazmiy ko'chasi, 25",
    hours: 'Har kuni 09:00 – 20:00',
  };

  /* ---------------- Yorliqlar (DB qiymati -> matn) ---------------- */
  const L = {
    fuel: { benzin: 'Benzin', dizel: 'Dizel', gibrid: 'Gibrid', elektr: 'Elektr', gaz: 'Gaz / benzin' },
    transmission: { avtomat: 'Avtomat', mexanika: 'Mexanika' },
    body: { sedan: 'Sedan', krossover: 'Krossover', hetchbek: 'Hetchbek', miniven: 'Miniven', pikap: 'Pikap' },
    condition: { yangi: 'Yangi', ishlatilgan: 'Ishlatilgan' },
    status: { sotuvda: 'Sotuvda', bron: 'Bron qilingan', sotilgan: 'Sotilgan' },
    reqType: { test_drive: 'Test-drayv', credit: 'Kredit', contact: 'Aloqa' },
    reqStatus: { yangi: 'Yangi', jarayonda: 'Jarayonda', yakunlandi: 'Yakunlandi' },
  };

  /* ---------------- Ikonkalar ---------------- */
  const ICONS = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 2v7a2 2 0 0 0 4 0V9l-3-3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    gauge: '<path d="M12 14l4-4"/><path d="M3.5 18a10 10 0 1 1 17 0"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    repeat: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2"/><path d="M20 4v4h-4M4 20v-4h4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    car: '<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.6h7.2a2 2 0 0 1 1.9 1.4L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ---------------- Yordamchilar ---------------- */
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const money = (n) => `${num(n)} so'm`;
  const mln = (n) => {
    const m = Number(n) / 1e6;
    return (m >= 1000 ? (m / 1000).toFixed(m % 1000 ? 2 : 0).replace(/\.?0+$/, '') + ' mlrd' : (Math.round(m * 10) / 10) + ' mln') + " so'm";
  };
  const km = (n) => (Number(n) === 0 ? '0 km' : `${num(n)} km`);
  const img = (path) => (!path ? ROOT + 'assets/img/cars/placeholder.svg' : /^https?:/.test(path) ? path : ROOT + path);
  const qs = (sel, el = document) => el.querySelector(sel);
  const qsa = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const params = () => Object.fromEntries(new URLSearchParams(location.search));
  const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== '' && v != null && v !== false));
  const fmtDate = (s) => {
    if (!s) return '';
    const d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d)) return s;
    const p = (x) => String(x).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}` + (String(s).length > 10 ? ` ${p(d.getHours())}:${p(d.getMinutes())}` : '');
  };

  /* ---------------- Kredit hisobi (annuitet) ---------------- */
  const CREDIT = { rate: 24, down: 30, months: 36 };
  function credit(price, downPct = CREDIT.down, months = CREDIT.months, rate = CREDIT.rate) {
    const down = Math.round(price * downPct / 100);
    const loan = Math.max(0, price - down);
    const r = rate / 100 / 12;
    const monthly = loan === 0 ? 0 : r === 0 ? loan / months : (loan * r) / (1 - Math.pow(1 + r, -months));
    const total = monthly * months;
    return { down, loan, monthly: Math.round(monthly), total: Math.round(total), overpay: Math.round(total - loan) };
  }

  /* ---------------- API ---------------- */
  class ApiError extends Error {
    constructor(msg, status, fields) { super(msg); this.status = status; this.fields = fields || {}; }
  }

  async function http(path, opts = {}) {
    let url = ROOT + 'api/' + path;
    if (opts.params) {
      const q = new URLSearchParams(clean(opts.params)).toString();
      if (q) url += '?' + q;
    }
    const o = { method: opts.method || 'GET', credentials: 'same-origin', headers: { Accept: 'application/json' } };
    if (opts.data) { o.method = opts.method || 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opts.data); }
    if (opts.form) { o.method = 'POST'; o.body = opts.form; }
    if (opts.csrf) o.headers['X-CSRF-Token'] = opts.csrf;
    let res, json;
    try { res = await fetch(url, o); } catch (e) { throw new ApiError("Server bilan aloqa yo'q", 0); }
    try { json = await res.json(); } catch (e) { throw new ApiError("Serverdan noto'g'ri javob keldi", res.status); }
    if (!res.ok || !json.ok) throw new ApiError(json.error || 'Xatolik yuz berdi', res.status, json.fields);
    return json;
  }

  // Backend ishlayaptimi? (PHP bo'lmasa — demo rejim)
  let modeP = null;
  let brandsCache = null;
  function mode() {
    if (!modeP) {
      modeP = (async () => {
        if (location.protocol === 'file:') return 'demo';
        try {
          const j = await http('brands.php');
          brandsCache = j.items;
          return 'live';
        } catch (e) {
          return 'demo';
        }
      })().then((m) => {
        if (m === 'demo' && !document.body.dataset.admin) showDemoFlag();
        return m;
      });
    }
    return modeP;
  }

  /* --- Demo rejim: ma'lumotlar assets/js/demo-data.js faylidan --- */
  const Demo = {
    all() {
      const D = window.DEMO_DATA || { brands: [], cars: [] };
      const brands = Object.fromEntries(D.brands.map((b) => [b.id, b]));
      return D.cars.map((c) => ({ ...c, brand: brands[c.brand_id].name, brand_country: brands[c.brand_id].country }));
    },
    list(p) {
      let items = this.all();
      const has = (k) => p[k] !== undefined && p[k] !== '' && p[k] !== null;
      if (has('brand')) items = items.filter((c) => (/^\d+$/.test(p.brand) ? c.brand_id === +p.brand : c.brand.toLowerCase() === String(p.brand).toLowerCase()));
      ['body', 'fuel', 'transmission'].forEach((k) => { if (has(k)) items = items.filter((c) => c[k] === p[k]); });
      if (has('condition')) items = items.filter((c) => c.condition_type === p.condition);
      if (+p.min_price) items = items.filter((c) => c.price >= +p.min_price);
      if (+p.max_price) items = items.filter((c) => c.price <= +p.max_price);
      if (+p.min_year) items = items.filter((c) => c.year >= +p.min_year);
      if (+p.max_year) items = items.filter((c) => c.year <= +p.max_year);
      if (has('q')) { const q = String(p.q).toLowerCase(); items = items.filter((c) => (c.brand + ' ' + c.model).toLowerCase().includes(q)); }
      if (p.featured) items = items.filter((c) => c.featured);
      if (has('ids')) { const ids = String(p.ids).split(',').map(Number); items = items.filter((c) => ids.includes(c.id)); }
      else if (!p.include_sold) items = items.filter((c) => c.status !== 'sotilgan');
      const sorts = {
        newest: (a, b) => b.id - a.id,
        price_asc: (a, b) => a.price - b.price,
        price_desc: (a, b) => b.price - a.price,
        year_desc: (a, b) => b.year - a.year || b.price - a.price,
        mileage_asc: (a, b) => a.mileage - b.mileage || a.price - b.price,
      };
      items.sort(sorts[p.sort] || sorts.newest);
      const offset = +p.offset || 0, limit = +p.limit || 12;
      return { ok: true, total: items.length, items: items.slice(offset, offset + limit) };
    },
    one(id) {
      const all = this.all();
      const item = all.find((c) => c.id === +id);
      if (!item) throw new ApiError('Mashina topilmadi', 404);
      const similar = all.filter((c) => c.body === item.body && c.id !== item.id && c.status !== 'sotilgan')
        .sort((a, b) => Math.abs(a.price - item.price) - Math.abs(b.price - item.price)).slice(0, 4);
      return { ok: true, item, similar };
    },
    brands() {
      const all = this.all();
      return (window.DEMO_DATA.brands || []).map((b) => {
        const cars = all.filter((c) => c.brand_id === b.id && c.status !== 'sotilgan');
        return { ...b, cars_count: cars.length, min_price: cars.length ? Math.min(...cars.map((c) => c.price)) : null };
      }).sort((a, b) => a.name.localeCompare(b.name));
    },
    submit(data) {
      const saved = JSON.parse(localStorage.getItem('drivex_demo_requests') || '[]');
      saved.push({ ...data, created_at: new Date().toISOString() });
      localStorage.setItem('drivex_demo_requests', JSON.stringify(saved));
      return { ok: true, id: saved.length, demo: true };
    },
  };

  const Api = {
    async cars(p = {}) { return (await mode()) === 'live' ? http('cars.php', { params: p }) : Demo.list(p); },
    async car(id) { return (await mode()) === 'live' ? http('cars.php', { params: { id } }) : Demo.one(id); },
    async brands() {
      if ((await mode()) === 'live') return brandsCache || (brandsCache = (await http('brands.php')).items);
      return Demo.brands();
    },
    async sendRequest(data) {
      const errs = validateRequest(data);
      if (Object.keys(errs).length) throw new ApiError("Ma'lumotlarni tekshiring", 422, errs);
      return (await mode()) === 'live' ? http('requests.php', { data }) : Demo.submit(data);
    },
  };

  function validateRequest(d) {
    const e = {};
    if (!d.name || d.name.trim().length < 2) e.name = 'Ismingizni kiriting';
    const digits = String(d.phone || '').replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) e.phone = "Telefon raqam noto'g'ri";
    if (d.preferred_date) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (new Date(d.preferred_date) < today) e.preferred_date = "O'tgan sanani tanlab bo'lmaydi";
    }
    if (d.type === 'test_drive' && !d.car_id) e.car_id = 'Mashinani tanlang';
    return e;
  }

  /* ---------------- Sevimlilar (localStorage) ---------------- */
  const Fav = {
    key: 'drivex_favs',
    list() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch (e) { return []; } },
    has(id) { return this.list().includes(+id); },
    toggle(id) {
      id = +id;
      const l = this.list();
      const i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.push(id);
      localStorage.setItem(this.key, JSON.stringify(l));
      this.sync();
      return i < 0;
    },
    sync() {
      const n = this.list().length;
      qsa('[data-fav-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
      qsa('[data-fav]').forEach((b) => b.classList.toggle('on', this.has(b.dataset.fav)));
    },
  };

  /* ---------------- Toast ---------------- */
  function toast(msg, type = '') {
    let wrap = qs('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.setAttribute('role', 'status');
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function showDemoFlag() {
    if (qs('.demo-flag')) return;
    const f = document.createElement('div');
    f.className = 'demo-flag';
    f.textContent = "Demo rejim: PHP backend ulanmagan, ma'lumotlar brauzerda saqlanadi";
    document.body.appendChild(f);
  }

  /* ---------------- Header va footer ---------------- */
  function layout(active) {
    const nav = [
      ['index.html', 'Bosh sahifa', 'home'],
      ['catalog.html', 'Katalog', 'catalog'],
      ['credit.html', 'Kredit', 'credit'],
      ['contact.html', 'Aloqa', 'contact'],
    ];
    const header = qs('#site-header');
    if (header) {
      header.className = 'site-header';
      header.innerHTML = `
        <div class="container">
          <a class="logo" href="${ROOT}index.html" aria-label="DriveX bosh sahifa">
            <span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L10 7h4l6 10M8 13h8"/></svg></span>
            <span>DRIVEX<small>AVTOSALON</small></span>
          </a>
          <nav class="nav" id="main-nav">
            ${nav.map(([href, text, key]) => `<a href="${ROOT}${href}" class="${key === active ? 'active' : ''}">${text}</a>`).join('')}
          </nav>
          <div class="header-actions">
            <a class="header-phone" href="tel:${SITE.phoneHref}"><span>Qo'ng'iroq qiling</span>${SITE.phone}</a>
            <a class="icon-btn" href="${ROOT}catalog.html?fav=1" aria-label="Sevimlilar">${icon('heart')}<span class="badge-count" data-fav-count hidden>0</span></a>
            <button class="btn btn-primary btn-sm" data-request="test_drive">Test-drayv</button>
            <button class="icon-btn burger" aria-label="Menyu" aria-controls="main-nav" aria-expanded="false">${icon('menu')}</button>
          </div>
        </div>`;
      const burger = qs('.burger', header);
      burger.addEventListener('click', () => {
        const open = qs('#main-nav').classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
        burger.innerHTML = icon(open ? 'x' : 'menu');
      });
    }

    const footer = qs('#site-footer');
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div class="footer-about">
              <a class="logo" href="${ROOT}index.html"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L10 7h4l6 10M8 13h8"/></svg></span><span style="color:#fff">DRIVEX<small>AVTOSALON</small></span></a>
              <p>Xorazmdagi yangi va ishlatilgan avtomobillar saloni. Kredit, trade-in va rasmiy kafolat bir joyda.</p>
            </div>
            <div><h4>Sahifalar</h4><ul>${nav.map(([h, t]) => `<li><a href="${ROOT}${h}">${t}</a></li>`).join('')}</ul></div>
            <div><h4>Kuzov turlari</h4><ul>${Object.entries(L.body).map(([k, v]) => `<li><a href="${ROOT}catalog.html?body=${k}">${v}</a></li>`).join('')}</ul></div>
            <div><h4>Aloqa</h4><ul>
              <li><a href="tel:${SITE.phoneHref}">${SITE.phone}</a></li>
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
              <li>${SITE.address}</li>
              <li>${SITE.hours}</li>
            </ul></div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} DriveX Avtosalon. O'quv loyihasi — UrDU.</span>
            <a href="${ROOT}admin/">Admin panel</a>
          </div>
        </div>`;
    }
    Fav.sync();
  }

  /* ---------------- Mashina kartasi ---------------- */
  function statusTag(c) {
    if (c.status === 'sotilgan') return '<span class="tag tag-bad">Sotilgan</span>';
    if (c.status === 'bron') return '<span class="tag tag-warn">Bron qilingan</span>';
    return '';
  }
  function carCard(c) {
    const m = credit(c.price).monthly;
    const fuelIcon = c.fuel === 'elektr' ? 'bolt' : 'fuel';
    return `
      <article class="car-card ${c.status === 'sotilgan' ? 'sold' : ''}">
        <div class="car-card-media">
          <img src="${esc(img(c.image))}" alt="${esc(c.brand + ' ' + c.model)}" loading="lazy">
          <div class="car-card-tags">
            <span class="tag ${c.condition_type === 'yangi' ? 'tag-dark' : ''}">${L.condition[c.condition_type] || ''}</span>
            ${['gibrid', 'elektr'].includes(c.fuel) ? `<span class="tag tag-ok">${L.fuel[c.fuel]}</span>` : ''}
            ${statusTag(c)}
          </div>
        </div>
        <button class="fav-btn ${Fav.has(c.id) ? 'on' : ''}" data-fav="${c.id}" aria-label="Sevimlilarga qo'shish">${icon('heart')}</button>
        <div class="car-card-body">
          <div class="car-card-title">
            <h3><small>${esc(c.brand)}</small><a class="card-link" href="${ROOT}car.html?id=${c.id}">${esc(c.model)}</a></h3>
            <span class="car-card-year">${c.year}</span>
          </div>
          <div class="specs-row">
            <span>${icon('gauge')}${km(c.mileage)}</span>
            <span>${icon(fuelIcon)}${L.fuel[c.fuel] || c.fuel}</span>
            <span>${icon('gear')}${L.transmission[c.transmission] || ''}</span>
            <span>${icon('bolt')}${c.power} o.k.</span>
          </div>
          <div class="car-card-foot">
            <div>
              <div class="price">${money(c.price)}</div>
              <div class="price-sub">Kreditga: oyiga ~${mln(m)}</div>
            </div>
            <span class="arrow-btn" aria-hidden="true">${icon('arrow')}</span>
          </div>
        </div>
      </article>`;
  }
  const skeletons = (n) => Array.from({ length: n }, () => '<div class="skeleton sk-card"></div>').join('');

  /* ---------------- Modal ---------------- */
  function modal(html, { onClose } = {}) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <button class="icon-btn modal-close" aria-label="Yopish">${icon('x')}</button>${html}</div>`;
    document.body.appendChild(bd);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => bd.classList.add('show'));
    const prevFocus = document.activeElement;
    const close = () => {
      bd.classList.remove('show');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      setTimeout(() => bd.remove(), 200);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
      if (onClose) onClose();
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    bd.addEventListener('mousedown', (e) => { if (e.target === bd) close(); });
    qs('.modal-close', bd).addEventListener('click', close);
    const first = qs('input, select, textarea', bd);
    setTimeout(() => (first || qs('.modal-close', bd)).focus(), 50);
    return { el: qs('.modal', bd), close };
  }

  /* ---------------- Formalar ---------------- */
  function formData(form) {
    const d = {};
    new FormData(form).forEach((v, k) => { d[k] = typeof v === 'string' ? v.trim() : v; });
    return d;
  }
  function showErrors(form, fields = {}) {
    qsa('.field', form).forEach((f) => {
      f.classList.remove('has-error');
      const e = qs('.field-error', f);
      if (e) e.textContent = '';
    });
    Object.entries(fields).forEach(([name, msg]) => {
      const input = form.elements[name];
      const field = input && (input.closest ? input.closest('.field') : null);
      if (field) {
        field.classList.add('has-error');
        let e = qs('.field-error', field);
        if (!e) { e = document.createElement('div'); e.className = 'field-error'; field.appendChild(e); }
        e.textContent = msg;
      }
    });
  }
  /** Formani yuborishni boshqaradi: tugmani bloklaydi, xatolarni ko'rsatadi */
  function bindForm(form, handler) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = qs('[type="submit"]', form);
      const label = btn ? btn.innerHTML : '';
      showErrors(form);
      if (btn) { btn.disabled = true; btn.textContent = 'Yuborilmoqda...'; }
      try {
        await handler(formData(form), form);
      } catch (err) {
        if (err.fields && Object.keys(err.fields).length) showErrors(form, err.fields);
        toast(err.message || 'Xatolik', 'bad');
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
      }
    });
  }

  const phoneField = (val = '') => `
    <div class="field"><label for="f-phone">Telefon</label>
      <input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 90 123 45 67" value="${esc(val)}" required></div>`;
  const honeypot = '<input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">';
  const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const REQ_TEXT = {
    test_drive: { title: "Test-drayvga yozilish", sub: "Qulay kun va vaqtni tanlang — menejer 15 daqiqa ichida qo'ng'iroq qiladi.", btn: 'Yozilish' },
    credit: { title: 'Kreditga ariza', sub: "Arizani qoldiring — kredit mutaxassisi shartlarni tushuntirib beradi.", btn: 'Ariza yuborish' },
    contact: { title: "Qayta qo'ng'iroq", sub: "Raqamingizni qoldiring, sizga tez orada qo'ng'iroq qilamiz.", btn: 'Yuborish' },
  };

  /** Ariza oynasi: test-drayv / kredit / aloqa */
  async function openRequest(type = 'contact', car = null, extraMessage = '') {
    const t = REQ_TEXT[type] || REQ_TEXT.contact;
    let carSelect = '';
    if (type === 'test_drive' && !car) {
      const list = (await Api.cars({ limit: 60, sort: 'price_asc' })).items;
      carSelect = `<div class="field"><label for="f-car">Mashina</label>
        <select class="select" id="f-car" name="car_id" required><option value="">Tanlang</option>
        ${list.map((c) => `<option value="${c.id}">${esc(c.brand)} ${esc(c.model)} (${c.year})</option>`).join('')}</select></div>`;
    }
    const carBox = car ? `<div class="modal-car"><img src="${esc(img(car.image))}" alt=""><div><b>${esc(car.brand)} ${esc(car.model)}</b><span>${car.year} · ${money(car.price)}</span></div></div>` : '';
    const m = modal(`
      <h3>${t.title}</h3><p class="sub">${t.sub}</p>${carBox}
      <form novalidate style="display:grid;gap:14px">
        <input type="hidden" name="type" value="${type}">
        ${car ? `<input type="hidden" name="car_id" value="${car.id}">` : ''}
        ${carSelect}
        <div class="field"><label for="f-name">Ismingiz</label><input class="input" id="f-name" name="name" autocomplete="name" placeholder="Ism Familiya" required></div>
        ${phoneField()}
        ${type === 'test_drive' ? `<div class="field"><label for="f-date">Sana</label><input class="input" id="f-date" name="preferred_date" type="date" min="${today()}"></div>` : ''}
        <div class="field"><label for="f-msg">Izoh <span style="text-transform:none;font-weight:500">(ixtiyoriy)</span></label><textarea class="textarea" id="f-msg" name="message" rows="3">${esc(extraMessage)}</textarea></div>
        ${honeypot}
        <button class="btn btn-primary btn-block" type="submit">${t.btn} ${icon('arrow')}</button>
        <p style="font-size:12px;color:var(--muted);text-align:center">Tugmani bosish orqali shaxsiy ma'lumotlarni qayta ishlashga rozilik bildirasiz.</p>
      </form>`);
    bindForm(qs('form', m.el), async (data) => {
      const res = await Api.sendRequest(data);
      m.el.innerHTML = `<div class="success-box"><div class="icon-wrap">${icon('check')}</div>
        <h3 style="padding:0">Arizangiz qabul qilindi!</h3>
        <p class="sub" style="margin-top:8px">Menejerimiz tez orada <b>${esc(data.phone)}</b> raqamiga qo'ng'iroq qiladi.${res.demo ? '<br><small>(Demo rejim: ariza brauzerda saqlandi)</small>' : ''}</p>
        <button class="btn btn-dark" data-close>Yaxshi</button></div>`;
      qs('[data-close]', m.el).addEventListener('click', m.close);
    });
  }

  /* ---------------- Global hodisalar ---------------- */
  document.addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      const on = Fav.toggle(fav.dataset.fav);
      toast(on ? "Sevimlilarga qo'shildi" : "Sevimlilardan olib tashlandi");
      document.dispatchEvent(new CustomEvent('fav:change'));
      return;
    }
    const req = e.target.closest('[data-request]');
    if (req) {
      e.preventDefault();
      openRequest(req.dataset.request, req._car || null, req.dataset.message || '');
    }
  });
  window.addEventListener('storage', (e) => { if (e.key === Fav.key) Fav.sync(); });

  window.App = { ROOT, SITE, L, icon, esc, num, money, mln, km, img, qs, qsa, params, clean, fmtDate, credit, CREDIT, http, mode, Api, ApiError, Fav, toast, layout, carCard, skeletons, modal, bindForm, showErrors, formData, openRequest, phoneField, honeypot, today };
})();
