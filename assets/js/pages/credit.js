/* Kredit sahifasi: kalkulyator + annuitet to'lov jadvali */
(async function () {
  'use strict';
  const { Api, qs, esc, money, num, layout, mountCalc, bindForm, toast, CREDIT, params } = window.App;
  layout('credit');

  if (window.matchMedia('(max-width: 900px)').matches) qs('#faq-grid').style.gridTemplateColumns = '1fr';

  let cars = [];
  let currentCar = null;

  const calc = mountCalc(qs('#calc'), { price: 300000000, onChange: render });

  function render(s) {
    // Jadval: annuitet — har oy bir xil to'lov, foiz qoldiqqa hisoblanadi
    const r = CREDIT.rate / 100 / 12;
    let rest = s.loan;
    const rows = [];
    for (let i = 1; i <= s.months; i++) {
      const interest = rest * r;
      const principal = Math.min(rest, s.monthly - interest);
      rest = Math.max(0, rest - principal);
      rows.push(`<tr><td>${i}-oy</td><td>${num(s.monthly)}</td><td>${num(principal)}</td><td>${num(interest)}</td><td>${num(rest)}</td></tr>`);
    }
    qs('#sched').innerHTML = rows.join('');
    qs('#sched-sum').textContent = `${s.months} oy · jami ${money(s.total)} · ustama ${money(s.overpay)}`;
    const carName = currentCar ? `${currentCar.brand} ${currentCar.model} (${currentCar.year}), ` : '';
    qs('#cf-msg').value = `${carName}narx: ${num(s.price)} so'm, boshlang'ich: ${s.down}% (${num(s.down_sum)} so'm), muddat: ${s.months} oy, oylik ~${num(s.monthly)} so'm`;
  }

  try {
    cars = (await Api.cars({ limit: 60, sort: 'price_asc' })).items;
    qs('#pick-car').insertAdjacentHTML('beforeend', cars.map((c) => `<option value="${c.id}">${esc(c.brand)} ${esc(c.model)} ${c.year} — ${money(c.price)}</option>`).join(''));
    const pre = params().car;
    if (pre && cars.some((c) => c.id === +pre)) { qs('#pick-car').value = pre; pick(pre); }
  } catch (e) { /* ro'yxatsiz ham ishlaydi */ }

  function pick(id) {
    currentCar = cars.find((c) => c.id === +id) || null;
    qs('#cf-car').value = currentCar ? currentCar.id : '';
    if (currentCar) calc.setPrice(currentCar.price); else calc.setPrice(calc.state().price);
  }
  qs('#pick-car').addEventListener('change', (e) => pick(e.target.value));

  bindForm(qs('#credit-form'), async (data, form) => {
    await Api.sendRequest(data);
    form.elements.name.value = '';
    form.elements.phone.value = '';
    toast("Arizangiz qabul qilindi! Kredit mutaxassisi qo'ng'iroq qiladi.");
  });
})();
