/* Bosh sahifa */
(async function () {
  'use strict';
  const { Api, L, qs, esc, money, mln, num, credit, carCard, skeletons, layout, mountCalc, bindForm, toast, today, ROOT } = window.App;
  layout('home');

  const featured = qs('#featured');
  featured.innerHTML = skeletons(6);

  // Hero: hafta taklifi
  const heroCredit = credit(390000000);
  qs('#hero-monthly').textContent = '~' + mln(heroCredit.monthly);

  mountCalc(qs('#calc'), { price: 300000000 });

  const today_ = today();
  qs('#c-date').min = today_;

  try {
    const [brands, feat, all] = await Promise.all([
      Api.brands(),
      Api.cars({ featured: 1, limit: 6 }),
      Api.cars({ limit: 60, sort: 'price_asc' }),
    ]);

    // Qidiruv paneli
    qs('#s-brand').insertAdjacentHTML('beforeend', brands.filter((b) => b.cars_count).map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join(''));
    qs('#s-body').insertAdjacentHTML('beforeend', Object.entries(L.body).map(([k, v]) => `<option value="${k}">${v}</option>`).join(''));
    qs('#c-car').insertAdjacentHTML('beforeend', all.items.map((c) => `<option value="${c.id}">${esc(c.brand)} ${esc(c.model)}</option>`).join(''));

    // Afzalliklar
    qs('#perk-cars').textContent = all.total;
    qs('#perk-brands').textContent = brands.filter((b) => b.cars_count).length;

    // Kuzov turlari
    const sample = { sedan: 'car-03', krossover: 'car-04', hetchbek: 'car-22', miniven: 'car-21', pikap: 'car-18' };
    qs('#body-types').innerHTML = Object.entries(L.body).map(([k, v]) => {
      const n = all.items.filter((c) => c.body === k).length;
      return `<a class="body-type" href="${ROOT}catalog.html?body=${k}">
        <img src="${ROOT}assets/img/cars/${sample[k]}.svg" alt="" loading="lazy">
        <b>${v}</b><span>${n} ta mashina</span></a>`;
    }).join('');

    // Tanlangan takliflar
    featured.innerHTML = feat.items.map(carCard).join('');

    // Brendlar
    qs('#brands').innerHTML = brands.map((b) => `
      <a class="brand-cell" href="${ROOT}catalog.html?brand=${b.id}">
        <div><b>${esc(b.name)}</b><span>${esc(b.country)}${b.min_price ? ' · ' + mln(b.min_price) + ' dan' : ''}</span></div>
        <em>${b.cars_count} ta</em>
      </a>`).join('');

    // Qidiruvda nechta natija chiqishini ko'rsatish
    const form = qs('#quick-search');
    const countBtn = qs('#search-count');
    const updateCount = async () => {
      const p = Object.fromEntries(new FormData(form));
      const r = await Api.cars({ ...p, limit: 1 });
      countBtn.textContent = r.total ? `${r.total} ta mashina` : 'Topilmadi';
    };
    form.addEventListener('change', updateCount);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const p = new URLSearchParams(Object.entries(Object.fromEntries(new FormData(form))).filter(([, v]) => v));
      location.href = ROOT + 'catalog.html' + (p.toString() ? '?' + p : '');
    });
  } catch (e) {
    featured.innerHTML = `<div class="empty"><h3>Ma'lumotlarni yuklab bo'lmadi</h3><p>${esc(e.message)}</p></div>`;
  }

  // Test-drayv formasi (CTA)
  bindForm(qs('#cta-form'), async (data, form) => {
    await Api.sendRequest(data);
    form.reset();
    toast("Rahmat! Arizangiz qabul qilindi, tez orada qo'ng'iroq qilamiz.");
  });
})();
