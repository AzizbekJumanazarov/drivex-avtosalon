/* Mashina sahifasi: car.html?id=5 */
(async function () {
  'use strict';
  const { Api, L, Fav, qs, esc, money, mln, km, img, icon, credit, carCard, layout, params, mountCalc, ROOT } = window.App;
  layout('catalog');

  const root = qs('#car-root');
  const id = params().id;

  if (!id) { notFound(); return; }

  let data;
  try {
    data = await Api.car(id);
  } catch (e) {
    notFound(e.status === 404 ? null : e.message);
    return;
  }
  const c = data.item;
  const title = `${c.brand} ${c.model} ${c.year}`;
  document.title = `${title} — DriveX Avtosalon`;
  const meta = document.createElement('meta');
  meta.name = 'description';
  meta.content = `${title}: ${money(c.price)}. ${c.description || ''}`.slice(0, 160);
  document.head.appendChild(meta);

  const sold = c.status === 'sotilgan';
  const m = credit(c.price);
  const specs = [
    ['Brend', `${esc(c.brand)} <span style="color:var(--muted);font-weight:500">(${esc(c.brand_country || '')})</span>`],
    ['Model', esc(c.model)],
    ['Ishlab chiqarilgan yil', c.year],
    ['Holati', L.condition[c.condition_type]],
    ['Yurgan masofa', km(c.mileage)],
    ['Kuzov turi', L.body[c.body]],
    ['Dvigatel', esc(c.engine)],
    ['Quvvati', `${c.power} ot kuchi`],
    ["Yoqilg'i turi", L.fuel[c.fuel]],
    ['Uzatmalar qutisi', L.transmission[c.transmission]],
    ['Rangi', `<i class="color-dot" style="background:${esc(c.color_hex)}"></i>${esc(c.color)}`],
    ['Holat (salonda)', L.status[c.status]],
  ];

  root.innerHTML = `
    <nav class="crumbs" aria-label="Yo'l" style="padding-top:28px;color:var(--muted)">
      <a href="${ROOT}index.html">Bosh sahifa</a><span><a href="${ROOT}catalog.html">Katalog</a></span>
      <span><a href="${ROOT}catalog.html?brand=${c.brand_id}">${esc(c.brand)}</a></span><span>${esc(c.model)}</span>
    </nav>
    <div class="car-top" style="padding-top:18px">
      <div>
        <div class="car-stage">
          <div class="floor"></div>
          <img src="${esc(img(c.image))}" alt="${esc(title)}">
          <div class="car-card-tags">
            <span class="tag ${c.condition_type === 'yangi' ? 'tag-dark' : ''}">${L.condition[c.condition_type]}</span>
            ${c.featured ? '<span class="tag tag-accent">Tavsiya etiladi</span>' : ''}
            ${c.status === 'bron' ? '<span class="tag tag-warn">Bron qilingan</span>' : ''}
            ${sold ? '<span class="tag tag-bad">Sotilgan</span>' : ''}
          </div>
          <button class="fav-btn ${Fav.has(c.id) ? 'on' : ''}" data-fav="${c.id}" aria-label="Sevimlilarga qo'shish">${icon('heart')}</button>
        </div>
        <div class="panel" style="margin-top:20px">
          <h2>Tavsif</h2>
          <p style="color:#3b3f46;font-size:16px">${esc(c.description || "Tavsif qo'shilmagan.")}</p>
        </div>
      </div>

      <aside class="car-info">
        <div class="brand-name">${esc(c.brand)} · ${c.year}</div>
        <h1>${esc(c.model)}</h1>
        <div class="specs-row" style="margin-top:8px">
          <span>${icon('gauge')}${km(c.mileage)}</span><span>${icon('fuel')}${L.fuel[c.fuel]}</span><span>${icon('gear')}${L.transmission[c.transmission]}</span>
        </div>
        <div class="price">${money(c.price)}</div>
        ${sold ? '' : `<div class="monthly">${icon('wallet')} Kreditga oyiga <b>~${mln(m.monthly)}</b> dan</div>`}
        <div class="key-specs">
          <div><span>Dvigatel</span><b>${esc(c.engine)}</b></div>
          <div><span>Quvvati</span><b>${c.power} o.k.</b></div>
          <div><span>Kuzov</span><b>${L.body[c.body]}</b></div>
          <div><span>Rangi</span><b><i class="color-dot" style="background:${esc(c.color_hex)}"></i>${esc(c.color)}</b></div>
        </div>
        <div class="car-actions">
          ${sold
            ? `<p style="background:var(--bad-soft);color:var(--bad);padding:14px;border-radius:12px;font-weight:600">Bu mashina sotilgan. Quyidagi o'xshash takliflarni ko'ring.</p>`
            : `<button class="btn btn-primary btn-block" id="btn-td">${icon('key')} Test-drayvga yozilish</button>
               <button class="btn btn-dark btn-block" id="btn-credit">${icon('wallet')} Kreditga ariza</button>`}
          <a class="btn btn-ghost btn-block" href="tel:${window.App.SITE.phoneHref}">${icon('phone')} ${window.App.SITE.phone}</a>
        </div>
      </aside>
    </div>

    <div class="car-details">
      <div class="panel">
        <h2>Texnik xususiyatlar</h2>
        <table class="spec-table"><tbody>
          ${specs.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="panel" style="background:var(--ink);color:#fff;border-color:var(--ink)">
        <h2>Nimalar kiradi</h2>
        <ul style="list-style:none;padding:0;margin:0;display:grid;gap:14px;color:#c3c8d0">
          ${['Texnik ko\'rik va diagnostika hisoboti', c.condition_type === 'yangi' ? 'Zavod kafolati — 3 yil yoki 100 000 km' : 'Salon kafolati — 6 oy', 'Davlat raqamini olishda yordam', 'Birinchi texnik xizmat — bepul', 'Trade-in: eski mashinangizni hisobga olamiz']
            .map((t) => `<li style="display:flex;gap:12px;align-items:flex-start"><span style="color:var(--accent)">${icon('check')}</span>${t}</li>`).join('')}
        </ul>
      </div>
    </div>

    ${sold ? '' : `<section class="section-sm" style="padding-bottom:0">
      <div class="section-head"><div><span class="eyebrow">Kredit</span><h2>${esc(c.brand)} ${esc(c.model)} uchun hisob-kitob</h2></div></div>
      <div id="calc"></div>
    </section>`}

    ${data.similar.length ? `<section class="section-sm" style="padding-bottom:0">
      <div class="section-head"><div><span class="eyebrow">O'xshash takliflar</span><h2>Shu narx atrofidagi ${L.body[c.body].toLowerCase()}lar</h2></div>
      <a class="btn btn-ghost" href="${ROOT}catalog.html?body=${c.body}">Barchasi ${icon('arrow')}</a></div>
      <div class="car-grid">${data.similar.slice(0, 3).map(carCard).join('')}</div>
    </section>` : ''}
  `;

  if (!sold) {
    mountCalc(qs('#calc'), { price: c.price, car: c, fixedPrice: true });
    qs('#btn-td').addEventListener('click', () => window.App.openRequest('test_drive', c));
    qs('#btn-credit').addEventListener('click', () => window.App.openRequest('credit', c));
  }

  function notFound(msg) {
    root.innerHTML = `<div class="empty" style="margin-top:48px"><h3>${msg ? 'Xatolik' : 'Mashina topilmadi'}</h3>
      <p>${esc(msg || "Bu mashina o'chirilgan yoki manzil noto'g'ri.")}</p>
      <a class="btn btn-dark" style="margin-top:18px" href="${ROOT}catalog.html">Katalogga qaytish</a></div>`;
  }
})();
