// Indian (Tax Year 2026-27, salaried, below 60) and US (2026 federal) estimators
(function () {
  const $ = (id) => document.getElementById(id);
  const num = (id, max) => Math.min(max, Math.max(0, Number($(id).value) || 0));
  // bands: [upper limit, rate]
  const slab = (income, bands) => bands.reduce((a, [top, rate]) => {
    const tax = a.tax + Math.max(0, Math.min(income, top) - a.from) * rate;
    return { tax, from: top };
  }, { tax: 0, from: 0 }).tax;
  const money = (v, locale, currency) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(Math.round(v));

  const balance = (tax, paid, fmt) => {
    const due = Math.round(tax) - Math.round(paid);
    return due > 0 ? `You owe ${fmt(due)}` : due < 0 ? `Refund of ${fmt(-due)}` : "Nothing to pay, no refund";
  };

  function india() {
    const gross = num("in-income", 5000000);
    const nt = Math.max(0, gross - 75000);
    let n = slab(nt, [[400000, 0], [800000, .05], [1200000, .1], [1600000, .15], [2000000, .2], [2400000, .25], [Infinity, .3]]);
    n = nt <= 1200000 ? 0 : Math.min(n, nt - 1200000); // rebate and marginal relief
    const ot = Math.max(0, gross - 50000 - num("in-80c", 150000) - num("in-80d", 100000) - num("in-hra", gross) - num("in-loan", 200000));
    let o = slab(ot, [[250000, 0], [500000, .05], [1000000, .2], [Infinity, .3]]);
    if (ot <= 500000) o = 0;
    n *= 1.04; o *= 1.04;
    const inr = (v) => money(v, "en-IN", "INR");
    $("in-old").textContent = inr(o);
    $("in-new").textContent = inr(n);
    const paid = num("in-paid", 1e9);
    $("in-balance-new").textContent = `New regime: ${balance(n, paid, inr)}`;
    $("in-balance-old").textContent = `Old regime: ${balance(o, paid, inr)}`;
    $("in-result").textContent = Math.round(o) === Math.round(n) ? "Both regimes give the same tax" : `${n < o ? "New" : "Old"} regime saves ${inr(Math.abs(o - n))}`;
  }

  function us() {
    const joint = $("us-status").value === "joint";
    const k = joint ? 2 : 1;
    const taxable = Math.max(0, num("us-income", 1e8) - 16100 * k);
    const tops = joint ? [24800, 100800, 211400, 403550, 512450, 768700] : [12400, 50400, 105700, 201775, 256225, 640600];
    const rates = [.1, .12, .22, .24, .32, .35, .37];
    const tax = slab(taxable, rates.map((r, i) => [tops[i] ?? Infinity, r]));
    const usd = (v) => money(v, "en-US", "USD");
    $("us-taxable").textContent = usd(taxable);
    $("us-tax").textContent = usd(tax);
    $("us-balance").textContent = balance(tax, num("us-paid", 1e9), usd);
  }

  [["in-form", india], ["us-form", us]].forEach(([id, fn]) => {
    if ($(id)) { $(id).addEventListener("input", fn); fn(); }
  });
})();
