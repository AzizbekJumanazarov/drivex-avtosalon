/* =========================================================
   DriveX — admin panel (bitta sahifali ilova, hash-marshrutlash)
   #dashboard, #cars, #requests, #brands, #settings
   ========================================================= */
(function () {
  'use strict';
  const A = window.App;
  const { L, icon, esc, money, mln, num, km, img, qs, qsa, http, toast, modal, bindForm, fmtDate, mode, ApiError } = A;
  const app = qs('#app');
  let csrf = '';
  let user = null;
  let brands = [];

  /** Admin API chaqiruvi: CSRF tokenni avtomatik qo'shadi, 401 da login sahifasiga qaytaradi */
  async function api(path, opts = {}) {
    try {
      return await http('admin/' + path, { ...opts, csrf });
    } catch (e) {
      if (e.status === 401) { user = null; renderLogin(); }
      throw e;
    }
  }

  /* ---------------- Ishga tushirish ---------------- */
  async function boot() {
    if ((await mode()) !== 'live') { renderNoBackend(); return; }
    const me = await http('auth.php');
    csrf = me.csrf;
    user = me.user;
    if (!user) renderLogin(); else renderShell();
  }

  function renderNoBackend() {
    app.innerHTML = `<div class="login-box" style="min-height:100vh"><div style="max-width:560px;display:grid;gap:16px">
      <a class="logo" href="../index.html"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L10 7h4l6 10M8 13h8"/></svg></span><span>DRIVEX<small>ADMIN</small></span></a>
      <h2>Admin panel uchun PHP server kerak</h2>
      <div class="notice">Sayt hozir <b>demo rejimda</b> ochilgan (masalan, VS Code Live Server yoki faylni to'g'ridan-to'g'ri ochish). Admin panel ma'lumotlar bazasi bilan ishlaydi, shuning uchun:<br><br>
      1) Loyihani PHP qo'llab-quvvatlaydigan hostingga yuklang, <b>yoki</b><br>
      2) Kompyuterda loyiha papkasida <code>php -S localhost:8000</code> buyrug'ini bering va <code>http://localhost:8000/admin/</code> ni oching.<br><br>
      Batafsil — <code>README.md</code> faylida.</div>
      <a class="btn btn-dark" href="../index.html">Saytga qaytish</a></div></div>`;
  }

  /* ---------------- Login ---------------- */
  function renderLogin() {
    app.innerHTML = `
      <div class="login-wrap">
        <div class="login-art">
          <a class="logo" href="../index.html"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L10 7h4l6 10M8 13h8"/></svg></span><span>DRIVEX<small>ADMIN PANEL</small></span></a>
          <div><h1>Salonni bitta joydan boshqaring</h1><p>Mashinalar, narxlar, mijoz arizalari va test-drayvlar — hammasi shu yerda.</p></div>
          <img src="../assets/img/cars/car-07.svg" alt="">
        </div>
        <div class="login-box">
          <form id="login" novalidate>
            <div><h2>Kirish</h2><p class="muted" style="margin-top:6px">Administrator login va parolini kiriting</p></div>
            <div class="field"><label for="l-user">Login</label><input class="input" id="l-user" name="username" autocomplete="username" required></div>
            <div class="field"><label for="l-pass">Parol</label><input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" required></div>
            <button class="btn btn-primary btn-block" type="submit">Kirish ${icon('arrow')}</button>
            <p class="muted" style="font-size:13px">Login: <b>admin</b>. Parol o'rnatish usuliga bog'liq — README.md ga qarang. Kirgach parolni “Sozlamalar”da almashtirish mumkin.</p>
            <a href="../index.html" class="muted" style="font-size:14px">← Saytga qaytish</a>
          </form>
        </div>
      </div>`;
    qs('#l-user').focus();
    bindForm(qs('#login'), async (d) => {
      const r = await http('auth.php', { data: { action: 'login', username: d.username, password: d.password } });
      csrf = r.csrf;
      user = r.user;
      if (!location.hash) location.hash = '#dashboard';
      renderShell();
    });
  }

  /* ---------------- Asosiy qobiq ---------------- */
  const VIEWS = {
    dashboard: ['Boshqaruv paneli', 'grid'],
    cars: ['Mashinalar', 'car'],
    requests: ['Arizalar', 'list'],
    brands: ['Brendlar', 'tag'],
    settings: ['Sozlamalar', 'lock'],
  };

  function renderShell() {
    app.innerHTML = `
      <div class="adm">
        <aside class="adm-side" id="side">
          <a class="logo" href="#dashboard"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L10 7h4l6 10M8 13h8"/></svg></span><span>DRIVEX<small>ADMIN</small></span></a>
          <nav class="adm-nav">
            ${Object.entries(VIEWS).map(([k, [t, i]]) => `<a href="#${k}" data-view="${k}">${icon(i)} ${t}${k === 'requests' ? '<span class="pill" id="new-count" hidden></span>' : ''}</a>`).join('')}
          </nav>
          <div class="bottom adm-nav">
            <div class="adm-user"><b>${esc(user.full_name || user.username)}</b>@${esc(user.username)}</div>
            <a href="../index.html" target="_blank" rel="noopener">${icon('eye')} Saytni ko'rish</a>
            <button id="logout">${icon('logout')} Chiqish</button>
          </div>
        </aside>
        <main class="adm-main">
          <div class="adm-top">
            <div style="display:flex;gap:12px;align-items:center">
              <button class="icon-btn adm-burger" id="burger" aria-label="Menyu">${icon('menu')}</button>
              <div><h1 id="view-title"></h1><p id="view-sub"></p></div>
            </div>
            <div id="view-actions"></div>
          </div>
          <div id="view"></div>
        </main>
      </div>`;
    qs('#logout').addEventListener('click', async () => {
      await http('auth.php', { data: { action: 'logout' } });
      user = null;
      location.hash = '';
      renderLogin();
    });
    qs('#burger').addEventListener('click', () => qs('#side').classList.toggle('open'));
    route();
  }

  function setHead(title, sub = '', actions = '') {
    qs('#view-title').textContent = title;
    qs('#view-sub').textContent = sub;
    qs('#view-actions').innerHTML = actions;
    document.title = `${title} — DriveX admin`;
  }

  async function route() {
    if (!user) return;
    const v = (location.hash || '#dashboard').slice(1);
    const view = VIEWS[v] ? v : 'dashboard';
    qsa('[data-view]').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
    const side = qs('#side');
    if (side) side.classList.remove('open');
    qs('#view').innerHTML = '<div class="skeleton" style="height:320px"></div>';
    try {
      if (!brands.length) brands = (await api('brands.php')).items;
      await ({ dashboard, cars, requests, brands: brandsView, settings })[view]();
    } catch (e) {
      if (e.status !== 401) qs('#view').innerHTML = `<div class="empty"><h3>Xatolik</h3><p>${esc(e.message)}</p></div>`;
    }
    refreshNewCount();
  }
  window.addEventListener('hashchange', route);

  async function refreshNewCount() {
    try {
      const s = await api('stats.php');
      const el = qs('#new-count');
      if (el) { el.textContent = s.requests_new; el.hidden = !s.requests_new; }
    } catch (e) { /* jim */ }
  }

  const reqStatusSelect = (r) => `<select class="select status-select s-${r.status}" data-status="${r.id}" aria-label="Status">
      ${Object.entries(L.reqStatus).map(([k, v]) => `<option value="${k}" ${k === r.status ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const carName = (r) => (r.car_brand ? `${esc(r.car_brand)} ${esc(r.car_model)}` : '<span class="muted">—</span>');

  /* ---------------- 1. Boshqaruv paneli ---------------- */
  async function dashboard() {
    setHead('Boshqaruv paneli', `Bugun: ${fmtDate(new Date().toISOString().slice(0, 10))}`, `<a class="btn btn-primary btn-sm" href="#cars" data-new-car>${icon('plus')} Mashina qo'shish</a>`);
    qs('[data-new-car]').addEventListener('click', () => setTimeout(() => openCarForm(), 50));
    const s = await api('stats.php');
    const st = s.cars_by_status;
    const max = Math.max(1, ...s.cars_by_brand.map((b) => b.n));
    qs('#view').innerHTML = `
      <div class="stats">
        <div class="stat accent"><span>${icon('list')} Yangi arizalar</span><b>${s.requests_new}</b><small>jami ${s.requests_total} ta ariza</small></div>
        <div class="stat"><span>${icon('car')} Mashinalar</span><b>${s.cars_total}</b><small>sotuvda ${st.sotuvda || 0} · bron ${st.bron || 0} · sotilgan ${st.sotilgan || 0}</small></div>
        <div class="stat"><span>${icon('wallet')} Ombordagi qiymat</span><b>${mln(s.stock_value).replace(" so'm", '')}</b><small>so'm, sotilmaganlar</small></div>
        <div class="stat"><span>${icon('key')} Test-drayv so'rovlari</span><b>${s.requests_by_type.test_drive || 0}</b><small>kredit: ${s.requests_by_type.credit || 0} · aloqa: ${s.requests_by_type.contact || 0}</small></div>
      </div>
      <div class="dash-grid">
        <div class="card"><h2>Brendlar bo'yicha (sotuvda)</h2>
          <div class="bars">${s.cars_by_brand.map((b) => `<div class="bar-row"><span>${esc(b.name)}</span><div class="track"><div class="fill" style="width:${(b.n / max) * 100}%"></div></div><b>${b.n}</b></div>`).join('')}</div>
        </div>
        <div class="card"><h2>So'nggi arizalar <a href="#requests">Barchasi →</a></h2>
          ${s.recent_requests.length ? `<div style="overflow-x:auto"><table class="tbl compact"><thead><tr><th>Mijoz</th><th>Turi</th><th>Mashina</th><th>Status</th></tr></thead><tbody>
            ${s.recent_requests.map((r) => `<tr><td class="name"><b>${esc(r.name)}</b><span>${esc(r.phone)}</span></td><td>${L.reqType[r.type]}</td><td>${carName(r)}</td><td>${reqStatusSelect(r)}</td></tr>`).join('')}
          </tbody></table></div>` : '<p class="muted">Hozircha arizalar yo\'q.</p>'}
        </div>
      </div>`;
    bindStatusSelects();
  }

  function bindStatusSelects() {
    qsa('[data-status]').forEach((sel) => sel.addEventListener('change', async () => {
      try {
        await api('requests.php', { data: { action: 'status', id: +sel.dataset.status, status: sel.value } });
        sel.className = `select status-select s-${sel.value}`;
        toast('Status yangilandi');
        refreshNewCount();
      } catch (e) { toast(e.message, 'bad'); }
    }));
  }

  /* ---------------- 2. Mashinalar ---------------- */
  let carList = [];
  async function cars() {
    setHead('Mashinalar', 'Qo\'shish, tahrirlash, narx va statusni boshqarish', `<button class="btn btn-primary btn-sm" id="add-car">${icon('plus')} Mashina qo'shish</button>`);
    qs('#add-car').addEventListener('click', () => openCarForm());
    carList = (await api('cars.php')).items;
    qs('#view').innerHTML = `
      <div class="tools">
        <input class="input grow" id="c-search" type="search" placeholder="Model yoki brend bo'yicha qidirish">
        <select class="select" id="c-status"><option value="">Barcha statuslar</option>${Object.entries(L.status).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      </div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>Mashina</th><th>Yil</th><th>Narx</th><th>Yurgan</th><th>Status</th><th></th></tr></thead><tbody id="car-rows"></tbody></table></div>`;
    const draw = () => {
      const q = qs('#c-search').value.trim().toLowerCase();
      const s = qs('#c-status').value;
      const rows = carList.filter((c) => (!q || (c.brand + ' ' + c.model).toLowerCase().includes(q)) && (!s || c.status === s));
      qs('#car-rows').innerHTML = rows.length ? rows.map((c) => `
        <tr>
          <td><img class="thumb" src="${esc(img(c.image))}" alt=""></td>
          <td class="name"><b>${esc(c.brand)} ${esc(c.model)} ${c.featured ? '<span class="tag tag-accent" style="height:20px;font-size:11px">Tavsiya</span>' : ''}</b><span>${L.body[c.body]} · ${L.fuel[c.fuel]} · ${esc(c.engine)}</span></td>
          <td>${c.year}</td>
          <td class="num"><b>${money(c.price)}</b></td>
          <td class="num">${km(c.mileage)}</td>
          <td><span class="tag ${c.status === 'sotuvda' ? 'tag-ok' : c.status === 'bron' ? 'tag-warn' : 'tag-bad'}">${L.status[c.status]}</span></td>
          <td><div class="actions">
            <a class="icon-btn" href="../car.html?id=${c.id}" target="_blank" rel="noopener" aria-label="Saytda ko'rish">${icon('eye')}</a>
            <button class="icon-btn" data-edit="${c.id}" aria-label="Tahrirlash">${icon('edit')}</button>
            <button class="icon-btn danger" data-del="${c.id}" aria-label="O'chirish">${icon('trash')}</button>
          </div></td>
        </tr>`).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:40px">Hech narsa topilmadi</td></tr>';
    };
    qs('#c-search').addEventListener('input', draw);
    qs('#c-status').addEventListener('change', draw);
    qs('#car-rows').addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit]');
      const del = e.target.closest('[data-del]');
      if (ed) openCarForm(carList.find((c) => c.id === +ed.dataset.edit));
      if (del) {
        const c = carList.find((x) => x.id === +del.dataset.del);
        confirmBox(`${c.brand} ${c.model} o'chirilsinmi?`, "Bu amalni qaytarib bo'lmaydi. Unga bog'langan arizalar saqlanib qoladi.", async () => {
          await api('cars.php', { data: { action: 'delete', id: c.id } });
          toast("Mashina o'chirildi");
          cars();
        });
      }
    });
    draw();
  }

  function confirmBox(title, text, onYes) {
    const m = modal(`<h3>${esc(title)}</h3><p class="sub">${esc(text)}</p>
      <div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn btn-ghost" data-no>Bekor qilish</button><button class="btn btn-primary" data-yes style="background:var(--bad)">O'chirish</button></div>`);
    qs('[data-no]', m.el).addEventListener('click', m.close);
    qs('[data-yes]', m.el).addEventListener('click', async () => {
      try { await onYes(); m.close(); } catch (e) { toast(e.message, 'bad'); }
    });
  }

  function opts(map, sel) {
    return Object.entries(map).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('');
  }

  function openCarForm(c = null) {
    const isNew = !c;
    c = c || { year: new Date().getFullYear(), mileage: 0, fuel: 'benzin', transmission: 'avtomat', body: 'sedan', condition_type: 'yangi', status: 'sotuvda', color_hex: '#ECEEF1', image: '' };
    const m = modal(`
      <h3>${isNew ? "Yangi mashina qo'shish" : `${esc(c.brand)} ${esc(c.model)} — tahrirlash`}</h3>
      <p class="sub">Yulduzcha (*) bilan belgilangan maydonlar majburiy.</p>
      <form class="car-form" novalidate>
        <input type="hidden" name="id" value="${c.id || ''}">
        <input type="hidden" name="image" value="${esc(c.image || '')}">
        <div class="img-drop">
          <img src="${esc(img(c.image))}" alt="" id="img-prev">
          <div style="display:grid;gap:8px">
            <b>Mashina rasmi</b>
            <span class="muted" style="font-size:13px">JPG, PNG yoki WEBP, 5 MB gacha. Oq yoki shaffof fonli yon ko'rinish yaxshi chiqadi.</span>
            <label class="btn btn-ghost btn-sm" style="width:max-content">${icon('upload')} Rasm tanlash<input type="file" accept="image/jpeg,image/png,image/webp" hidden id="img-file"></label>
          </div>
        </div>
        <div class="field"><label>Brend *</label><select class="select" name="brand_id"><option value="">Tanlang</option>${brands.map((b) => `<option value="${b.id}" ${b.id === c.brand_id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
        <div class="field span-2"><label>Model *</label><input class="input" name="model" value="${esc(c.model || '')}" placeholder="Masalan: Tracker"></div>
        <div class="field"><label>Yil *</label><input class="input" name="year" type="number" value="${c.year}"></div>
        <div class="field"><label>Narx, so'm *</label><input class="input" name="price" type="number" step="1000000" value="${c.price || ''}" placeholder="275000000"></div>
        <div class="field"><label>Yurgan, km</label><input class="input" name="mileage" type="number" value="${c.mileage || 0}"></div>
        <div class="field"><label>Kuzov *</label><select class="select" name="body">${opts(L.body, c.body)}</select></div>
        <div class="field"><label>Yoqilg'i *</label><select class="select" name="fuel">${opts(L.fuel, c.fuel)}</select></div>
        <div class="field"><label>Uzatma *</label><select class="select" name="transmission">${opts(L.transmission, c.transmission)}</select></div>
        <div class="field"><label>Dvigatel</label><input class="input" name="engine" value="${esc(c.engine || '')}" placeholder="1.5 L Turbo"></div>
        <div class="field"><label>Quvvati, o.k.</label><input class="input" name="power" type="number" value="${c.power || ''}"></div>
        <div class="field"><label>Holati *</label><select class="select" name="condition_type">${opts(L.condition, c.condition_type)}</select></div>
        <div class="field"><label>Rang nomi</label><input class="input" name="color" value="${esc(c.color || '')}" placeholder="Oq"></div>
        <div class="field"><label>Rang kodi</label><div class="color-row"><input type="color" id="color-pick" value="${esc(c.color_hex)}" aria-label="Rang tanlash"><input class="input" name="color_hex" value="${esc(c.color_hex)}"></div></div>
        <div class="field"><label>Status *</label><select class="select" name="status">${opts(L.status, c.status)}</select></div>
        <div class="field full"><label>Tavsif</label><textarea class="textarea" name="description" rows="3">${esc(c.description || '')}</textarea></div>
        <label class="check full"><input type="checkbox" name="featured" value="1" ${c.featured ? 'checked' : ''}> Bosh sahifada “Tanlangan takliflar”da ko'rsatish</label>
        <div class="full" style="display:flex;gap:10px;justify-content:flex-end">
          <button type="button" class="btn btn-ghost" data-cancel>Bekor qilish</button>
          <button type="submit" class="btn btn-primary">${isNew ? "Qo'shish" : 'Saqlash'}</button>
        </div>
      </form>`);
    m.el.classList.add('wide');
    const form = qs('form', m.el);
    qs('[data-cancel]', m.el).addEventListener('click', m.close);
    qs('#color-pick', m.el).addEventListener('input', (e) => { form.elements.color_hex.value = e.target.value; });
    form.elements.color_hex.addEventListener('change', (e) => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) qs('#color-pick', m.el).value = e.target.value; });

    qs('#img-file', m.el).addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) { toast('Rasm 5 MB dan katta', 'bad'); return; }
      const fd = new FormData();
      fd.append('image', f);
      try {
        toast('Rasm yuklanmoqda...');
        const r = await api('upload.php', { form: fd });
        form.elements.image.value = r.path;
        qs('#img-prev', m.el).src = img(r.path);
        toast('Rasm yuklandi');
      } catch (err) { toast(err.message, 'bad'); }
    });

    bindForm(form, async (d) => {
      d.action = 'save';
      d.featured = form.elements.featured.checked ? 1 : 0;
      await api('cars.php', { data: d });
      m.close();
      toast(isNew ? "Mashina qo'shildi" : "O'zgarishlar saqlandi");
      if ((location.hash || '#dashboard') === '#cars') cars(); else location.hash = '#cars';
    });
  }

  /* ---------------- 3. Arizalar ---------------- */
  const reqFilter = { type: '', status: '' };
  async function requests() {
    setHead('Arizalar', 'Test-drayv, kredit va aloqa so\'rovlari');
    const items = (await api('requests.php', { params: reqFilter })).items;
    const tabs = (key, map) => `<div class="tabs" data-tabs="${key}"><button data-v="" class="${!reqFilter[key] ? 'active' : ''}">Barchasi</button>
      ${Object.entries(map).map(([k, v]) => `<button data-v="${k}" class="${reqFilter[key] === k ? 'active' : ''}">${v}</button>`).join('')}</div>`;
    qs('#view').innerHTML = `
      <div class="tools">${tabs('type', L.reqType)} ${tabs('status', L.reqStatus)}</div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Sana</th><th>Mijoz</th><th>Turi</th><th>Mashina</th><th>Izoh</th><th>Kelish sanasi</th><th>Status</th><th></th></tr></thead>
      <tbody>${items.length ? items.map((r) => `
        <tr>
          <td class="num">${fmtDate(r.created_at)}</td>
          <td class="name"><b>${esc(r.name)}</b><span><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a></span></td>
          <td>${L.reqType[r.type] || r.type}</td>
          <td>${r.car_id ? `<a href="../car.html?id=${r.car_id}" target="_blank" rel="noopener">${carName(r)}</a>` : carName(r)}</td>
          <td class="msg">${esc(r.message || '') || '<span class="muted">—</span>'}</td>
          <td class="num">${r.preferred_date ? fmtDate(r.preferred_date) : '<span class="muted">—</span>'}</td>
          <td>${reqStatusSelect(r)}</td>
          <td><div class="actions"><button class="icon-btn danger" data-del="${r.id}" aria-label="O'chirish">${icon('trash')}</button></div></td>
        </tr>`).join('') : '<tr><td colspan="8" class="muted" style="text-align:center;padding:40px">Arizalar yo\'q</td></tr>'}</tbody></table></div>`;
    qsa('[data-tabs]').forEach((t) => t.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      reqFilter[t.dataset.tabs] = b.dataset.v;
      requests();
    }));
    bindStatusSelects();
    qsa('[data-del]').forEach((b) => b.addEventListener('click', () => confirmBox("Ariza o'chirilsinmi?", "Bu amalni qaytarib bo'lmaydi.", async () => {
      await api('requests.php', { data: { action: 'delete', id: +b.dataset.del } });
      toast("Ariza o'chirildi");
      requests();
    })));
  }

  /* ---------------- 4. Brendlar ---------------- */
  async function brandsView() {
    setHead('Brendlar', "Yangi brend qo'shing yoki nomini o'zgartiring");
    brands = (await api('brands.php')).items;
    const stats = (await api('stats.php')).cars_by_brand;
    const count = (name) => (stats.find((s) => s.name === name) || { n: 0 }).n;
    qs('#view').innerHTML = `
      <div class="dash-grid">
        <div class="card"><h2>Yangi brend</h2>
          <form id="brand-form" style="display:grid;gap:14px" novalidate>
            <input type="hidden" name="id">
            <div class="field"><label>Nomi</label><input class="input" name="name" placeholder="Masalan: Geely"></div>
            <div class="field"><label>Davlati</label><input class="input" name="country" placeholder="Xitoy"></div>
            <div style="display:flex;gap:10px"><button class="btn btn-primary" type="submit">Saqlash</button><button class="btn btn-ghost" type="reset">Tozalash</button></div>
          </form>
        </div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Brend</th><th>Davlati</th><th>Sotuvda</th><th></th></tr></thead><tbody>
          ${brands.map((b) => `<tr><td><b>${esc(b.name)}</b></td><td>${esc(b.country)}</td><td>${count(b.name)} ta</td>
            <td><div class="actions"><button class="icon-btn" data-bedit="${b.id}" aria-label="Tahrirlash">${icon('edit')}</button><button class="icon-btn danger" data-bdel="${b.id}" aria-label="O'chirish">${icon('trash')}</button></div></td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
    const form = qs('#brand-form');
    form.addEventListener('reset', () => setTimeout(() => { form.elements.id.value = ''; }, 0));
    bindForm(form, async (d) => {
      await api('brands.php', { data: { action: 'save', ...d } });
      toast('Brend saqlandi');
      brandsView();
    });
    qsa('[data-bedit]').forEach((b) => b.addEventListener('click', () => {
      const br = brands.find((x) => x.id === +b.dataset.bedit);
      form.elements.id.value = br.id;
      form.elements.name.value = br.name;
      form.elements.country.value = br.country;
      form.elements.name.focus();
    }));
    qsa('[data-bdel]').forEach((b) => b.addEventListener('click', () => {
      const br = brands.find((x) => x.id === +b.dataset.bdel);
      confirmBox(`${br.name} o'chirilsinmi?`, "Faqat mashinasi yo'q brendni o'chirish mumkin.", async () => {
        await api('brands.php', { data: { action: 'delete', id: br.id } });
        toast("Brend o'chirildi");
        brandsView();
      });
    }));
  }

  /* ---------------- 5. Sozlamalar ---------------- */
  async function settings() {
    setHead('Sozlamalar', 'Administrator parolini almashtirish');
    qs('#view').innerHTML = `
      <div class="card" style="max-width:520px"><h2>Parolni almashtirish</h2>
        <form id="pass-form" style="display:grid;gap:14px" novalidate>
          <div class="field"><label>Joriy parol</label><input class="input" type="password" name="current_password" autocomplete="current-password"></div>
          <div class="field"><label>Yangi parol (kamida 8 belgi)</label><input class="input" type="password" name="new_password" autocomplete="new-password"></div>
          <div class="field"><label>Yangi parolni takrorlang</label><input class="input" type="password" name="repeat" autocomplete="new-password"></div>
          <button class="btn btn-primary" type="submit">Saqlash</button>
        </form>
      </div>`;
    bindForm(qs('#pass-form'), async (d, form) => {
      if (d.new_password !== d.repeat) throw new ApiError('Parollar mos emas', 422, { repeat: 'Parollar mos emas' });
      await api('account.php', { data: { current_password: d.current_password, new_password: d.new_password } });
      form.reset();
      toast('Parol almashtirildi');
    });
  }

  boot().catch((e) => { app.innerHTML = `<div class="empty" style="margin:40px"><h3>Xatolik</h3><p>${esc(e.message)}</p></div>`; });
})();
