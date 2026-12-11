/* Kredit kalkulyatori komponenti: bosh sahifa, mashina sahifasi va kredit sahifasida ishlatiladi */
(function () {
  'use strict';
  const { icon, money, num, credit, CREDIT, qs, qsa, openRequest } = window.App;

  const DOWNS = [10, 20, 30, 50];
  const TERMS = [12, 24, 36, 48, 60];

  /**
   * @param {HTMLElement} el     — kalkulyator joylanadigan element
   * @param {object} opt         — { price, car, fixedPrice, onChange }
   */
  function mountCalc(el, opt = {}) {
    const st = { price: opt.price || 300000000, down: CREDIT.down, months: CREDIT.months };
    const fixed = !!opt.fixedPrice;
    el.innerHTML = `
      <div class="calc">
        <div class="calc-inputs">
          ${fixed ? `<div><span class="label" style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">Mashina narxi</span>
              <div class="price" style="font-size:24px;margin-top:4px">${money(st.price)}</div></div>`
            : `<div class="range-field">
              <div class="range-top"><span class="label" style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">Mashina narxi</span><b data-o="price"></b></div>
              <input type="range" min="50000000" max="1100000000" step="5000000" value="${st.price}" data-i="price" aria-label="Mashina narxi">
              <div class="range-scale"><span>50 mln</span><span>1,1 mlrd</span></div></div>`}
          <div>
            <div class="range-top" style="display:flex;justify-content:space-between;margin-bottom:10px"><span style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">Boshlang'ich to'lov</span><b data-o="downSum" style="font-weight:700"></b></div>
            <div class="seg" data-seg="down">${DOWNS.map((d) => `<button type="button" data-v="${d}">${d}%</button>`).join('')}</div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px">Muddat</div>
            <div class="seg" data-seg="months">${TERMS.map((t) => `<button type="button" data-v="${t}">${t} oy</button>`).join('')}</div>
          </div>
        </div>
        <div class="calc-result">
          <span style="color:var(--muted-dark);font-size:14px">Oylik to'lov</span>
          <div class="calc-big" data-o="monthly"></div>
          <div class="calc-lines">
            <div><span>Kredit summasi</span><b data-o="loan"></b></div>
            <div><span>Yillik foiz stavkasi</span><b>${CREDIT.rate}%</b></div>
            <div><span>Jami to'lov (kredit)</span><b data-o="total"></b></div>
            <div><span>Ustama</span><b data-o="overpay"></b></div>
          </div>
          <button class="btn btn-primary btn-block" type="button" data-apply>Kreditga ariza ${icon('arrow')}</button>
          <p class="calc-note">Hisob taxminiy. Aniq shartlar bank va mijoz ma'lumotlariga qarab belgilanadi.</p>
        </div>
      </div>`;

    const out = (k, v) => { const o = qs(`[data-o="${k}"]`, el); if (o) o.textContent = v; };
    function render() {
      const r = credit(st.price, st.down, st.months);
      out('price', money(st.price));
      out('downSum', money(r.down));
      out('monthly', money(r.monthly));
      out('loan', money(r.loan));
      out('total', money(r.total));
      out('overpay', money(r.overpay));
      qsa('[data-seg="down"] button', el).forEach((b) => b.classList.toggle('active', +b.dataset.v === st.down));
      qsa('[data-seg="months"] button', el).forEach((b) => b.classList.toggle('active', +b.dataset.v === st.months));
      if (opt.onChange) opt.onChange({ ...r, ...st, down_sum: r.down });
    }
    const range = qs('[data-i="price"]', el);
    if (range) range.addEventListener('input', () => { st.price = +range.value; render(); });
    qsa('[data-seg]', el).forEach((seg) => seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      st[seg.dataset.seg] = +b.dataset.v;
      render();
    }));
    qs('[data-apply]', el).addEventListener('click', () => {
      const r = credit(st.price, st.down, st.months);
      const msg = `Narx: ${num(st.price)} so'm, boshlang'ich: ${st.down}%, muddat: ${st.months} oy, oylik ~${num(r.monthly)} so'm`;
      openRequest('credit', opt.car || null, msg);
    });
    render();
    return {
      setPrice(p) { st.price = p; if (range) range.value = p; render(); },
      state: () => { const r = credit(st.price, st.down, st.months); return { ...r, ...st, down_sum: r.down }; },
    };
  }

  window.App.mountCalc = mountCalc;
})();
