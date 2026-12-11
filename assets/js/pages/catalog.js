/* Katalog sahifasi: filtrlar URL bilan sinxron, "Yana ko'rsatish" bilan sahifalash */
(async function () {
  'use strict';
  const { Api, L, Fav, qs, qsa, esc, carCard, skeletons, layout, params } = window.App;
  layout('catalog');

  const PAGE = 9;
  const KEYS = ['q', 'brand', 'body', 'fuel', 'transmission', 'condition', 'min_price', 'max_price', 'min_year', 'max_year', 'sort'];
  const init = params();
  const favMode = init.fav === '1';
  const state = {};
  KEYS.forEach((k) => { if (init[k]) state[k] = init[k]; });
  let offset = 0;
  let brands = [];
  let reqId = 0;

  const grid = qs('#grid');
  const more = qs('#more');

  if (favMode) {
    qs('#page-title').textContent = 'Sevimli mashinalar';
    qs('#crumb-title').textContent = 'Sevimlilar';
    qs('#page-sub').textContent = "Yurakcha bosilgan mashinalar shu yerda saqlanadi (shu brauzerda).";
    document.title = 'Sevimlilar — DriveX Avtosalon';
  }

  // ---- Filtr elementlarini to'ldirish ----
  const chipGroups = { body: L.body, fuel: L.fuel, transmission: L.transmission, condition: L.condition };
  Object.entries(chipGroups).forEach(([key, map]) => {
    qs(`[data-chips="${key}"]`).innerHTML = Object.entries(map).map(([v, t]) => `<button type="button" class="chip" data-v="${v}">${t}</button>`).join('');
  });
  const yNow = new Date().getFullYear() + 1;
  for (let y = yNow; y >= 2015; y--) {
    qs('#f-ymin').insertAdjacentHTML('beforeend', `<option value="${y}">${y}</option>`);
    qs('#f-ymax').insertAdjacentHTML('beforeend', `<option value="${y}">${y}</option>`);
  }
  try {
    brands = await Api.brands();
    qs('#f-brand').insertAdjacentHTML('beforeend', brands.map((b) => `<option value="${b.id}">${esc(b.name)} (${b.cars_count})</option>`).join(''));
  } catch (e) { /* brendlarsiz ham ishlaydi */ }

  // ---- state -> forma ----
  function syncForm() {
    qs('#f-q').value = state.q || '';
    qs('#f-brand').value = state.brand || '';
    qs('#f-pmin').value = state.min_price ? state.min_price / 1e6 : '';
    qs('#f-pmax').value = state.max_price ? state.max_price / 1e6 : '';
    qs('#f-ymin').value = state.min_year || '';
    qs('#f-ymax').value = state.max_year || '';
    qs('#sort').value = state.sort || 'newest';
    Object.keys(chipGroups).forEach((k) => qsa(`[data-chips="${k}"] .chip`).forEach((c) => c.classList.toggle('active', state[k] === c.dataset.v)));
  }

  function set(key, val) {
    if (val === '' || val == null) delete state[key]; else state[key] = String(val);
    offset = 0;
    load();
  }

  // ---- Faol filtrlar ----
  function renderActive() {
    const label = {
      q: (v) => `"${v}"`,
      brand: (v) => (brands.find((b) => String(b.id) === String(v)) || { name: v }).name,
      body: (v) => L.body[v], fuel: (v) => L.fuel[v], transmission: (v) => L.transmission[v], condition: (v) => L.condition[v],
      min_price: (v) => `${v / 1e6} mln dan`, max_price: (v) => `${v / 1e6} mln gacha`,
      min_year: (v) => `${v} yildan`, max_year: (v) => `${v} yilgacha`,
    };
    qs('#active').innerHTML = Object.keys(label).filter((k) => state[k])
      .map((k) => `<button class="af" data-rm="${k}">${esc(label[k](state[k]) || state[k])} <i aria-hidden="true">×</i><span class="sr-only">olib tashlash</span></button>`).join('');
  }

  // ---- Yuklash ----
  async function load(append = false) {
    const id = ++reqId;
    syncForm();
    renderActive();
    const url = new URLSearchParams(Object.entries(state));
    if (favMode) url.set('fav', '1');
    history.replaceState(null, '', location.pathname + (url.toString() ? '?' + url : ''));

    if (!append) grid.innerHTML = skeletons(6);
    const p = { ...state, limit: PAGE, offset };
    if (favMode) {
      const ids = Fav.list();
      if (!ids.length) { showEmpty(true); return; }
      p.ids = ids.join(',');
    }
    try {
      const r = await Api.cars(p);
      if (id !== reqId) return; // eskirgan javob
      qs('#count').innerHTML = `${r.total} ta mashina <span>topildi</span>`;
      if (!r.total) { showEmpty(false); return; }
      const html = r.items.map(carCard).join('');
      if (append) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html;
      offset += r.items.length;
      more.hidden = offset >= r.total;
    } catch (e) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>Xatolik</h3><p>${esc(e.message)}</p></div>`;
    }
  }

  function showEmpty(noFavs) {
    more.hidden = true;
    qs('#count').innerHTML = '0 ta mashina';
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <h3>${noFavs ? "Sevimlilar ro'yxati bo'sh" : 'Hech narsa topilmadi'}</h3>
      <p>${noFavs ? "Katalogdagi mashina kartasidagi yurakchani bosing." : "Filtrlarni o'zgartirib ko'ring yoki ularni tozalang."}</p>
      <a class="btn btn-dark" style="margin-top:18px" href="catalog.html">Barcha mashinalar</a></div>`;
  }

  // ---- Hodisalar ----
  qsa('[data-chips]').forEach((g) => g.addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (!c) return;
    const k = g.dataset.chips;
    set(k, state[k] === c.dataset.v ? '' : c.dataset.v);
  }));
  let qTimer;
  qs('#f-q').addEventListener('input', (e) => { clearTimeout(qTimer); qTimer = setTimeout(() => set('q', e.target.value.trim()), 350); });
  qs('#f-brand').addEventListener('change', (e) => set('brand', e.target.value));
  qs('#f-pmin').addEventListener('change', (e) => set('min_price', e.target.value ? Math.round(e.target.value * 1e6) : ''));
  qs('#f-pmax').addEventListener('change', (e) => set('max_price', e.target.value ? Math.round(e.target.value * 1e6) : ''));
  qs('#f-ymin').addEventListener('change', (e) => set('min_year', e.target.value));
  qs('#f-ymax').addEventListener('change', (e) => set('max_year', e.target.value));
  qs('#sort').addEventListener('change', (e) => set('sort', e.target.value === 'newest' ? '' : e.target.value));
  qs('#reset').addEventListener('click', () => { Object.keys(state).forEach((k) => delete state[k]); offset = 0; load(); });
  qs('#active').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) set(b.dataset.rm, ''); });
  more.addEventListener('click', () => load(true));
  qs('[data-open-filters]').addEventListener('click', () => qs('#filters').classList.add('open'));
  qs('[data-close-filters]').addEventListener('click', () => qs('#filters').classList.remove('open'));
  document.addEventListener('fav:change', () => { if (favMode) { offset = 0; load(); } });

  load();
})();
