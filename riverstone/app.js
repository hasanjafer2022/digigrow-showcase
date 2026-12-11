(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  // Skyline: three towers that draw themselves, then windows light up one by one.
  const g = document.querySelector(".towers");
  const towers = [{ x: 640, w: 130, h: 470, d: 0 }, { x: 800, w: 150, h: 540, d: .25 }, { x: 980, w: 120, h: 410, d: .5 }];
  const wins = [];
  towers.forEach((t) => {
    const y = 600 - t.h;
    const d = `M${t.x} 600 V${y + 20} L${t.x + 18} ${y} H${t.x + t.w} V600`;
    [false, true].forEach((refl) => {
      const grp = el("g", { class: refl ? "refl" : "" }, g);
      el("path", { d: d + " Z", class: "t body", style: `--d:${t.d}s` }, grp);
      if (!refl) { const o = el("path", { d, class: "outline", style: `--d:${t.d}s` }, grp); const len = o.getTotalLength(); o.style.setProperty("--len", len); }
      const cols = Math.floor((t.w - 24) / 16), rows = Math.floor((t.h - 50) / 20);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const w = el("rect", { x: t.x + 14 + c * 16, y: y + 34 + r * 20, width: 8, height: 10, class: "win" }, grp);
        if (refl) w.dataset.refl = "1";
        wins.push(w);
        // decks: a gold line every 4 floors
        if (!refl && c === 0 && r % 4 === 3) el("line", { x1: t.x, x2: t.x + t.w, y1: y + 47 + r * 20, y2: y + 47 + r * 20, stroke: "#d9b77a", "stroke-opacity": ".25" }, grp);
      }
    });
  });
  const lightUp = () => {
    const pool = wins.filter((w) => !w.dataset.refl);
    pool.forEach((w, i) => { if (Math.random() < .42) setTimeout(() => { w.classList.add("lit"); }, window.dgReduced ? 0 : 2400 + Math.random() * 2600); });
    // mirror into the reflection
    setTimeout(() => wins.filter((w) => w.dataset.refl).forEach((w, i) => { if (Math.random() < .3) w.classList.add("lit"); }), window.dgReduced ? 0 : 3600);
    if (!window.dgReduced) setInterval(() => { const w = pool[(Math.random() * pool.length) | 0]; w.classList.toggle("lit"); }, 700);
  };
  lightUp();

  // Floor plans.
  const plans = [
    { price: "₹ 1.85 Cr", rooms: [["Living and dining", "24' × 15'"], ["Master bedroom", "16' × 13'"], ["Bedroom 2", "13' × 12'"], ["Bedroom 3", "12' × 11'"], ["River deck", "18' × 7'"]],
      walls: "M40 40 H560 V340 H40 Z M300 40 V200 M300 200 H560 M40 200 H220 M220 200 V340 M420 200 V340 M150 40 V200",
      geo: [[40, 40, 110, 160, "Kitchen"], [150, 40, 150, 160, "Living"], [300, 40, 260, 160, "Master"], [40, 200, 180, 140, "Bed 2"], [220, 200, 200, 140, "Dining"], [420, 200, 140, 140, "Bed 3"]], deck: [150, 340, 300, 50] },
    { price: "₹ 2.25 Cr", rooms: [["Living and dining", "26' × 16'"], ["Master bedroom", "17' × 14'"], ["Bedroom 2", "14' × 12'"], ["Bedroom 3", "13' × 12'"], ["Study", "10' × 9'"], ["River deck", "22' × 7'"]],
      walls: "M30 30 H570 V350 H30 Z M260 30 V190 M260 190 H570 M30 190 H180 M180 190 V350 M380 190 V350 M480 190 V350 M130 30 V190 M420 30 V190",
      geo: [[30, 30, 100, 160, "Kitchen"], [130, 30, 130, 160, "Living"], [260, 30, 160, 160, "Master"], [420, 30, 150, 160, "Study"], [30, 190, 150, 160, "Bed 2"], [180, 190, 200, 160, "Dining"], [380, 190, 100, 160, "Bath"], [480, 190, 90, 160, "Bed 3"]], deck: [130, 350, 340, 45] },
    { price: "₹ 2.95 Cr", rooms: [["Living and dining", "30' × 17'"], ["Master suite", "19' × 15'"], ["Bedrooms 2–4", "14' × 13'"], ["Family lounge", "15' × 12'"], ["Staff room", "9' × 8'"], ["Wrap-around deck", "40' × 7'"]],
      walls: "M20 20 H580 V360 H20 Z M200 20 V180 M380 20 V180 M20 180 H580 M150 180 V360 M300 180 V360 M450 180 V360",
      geo: [[20, 20, 180, 160, "Master"], [200, 20, 180, 160, "Living"], [380, 20, 200, 160, "Dining"], [20, 180, 130, 180, "Bed 2"], [150, 180, 150, 180, "Lounge"], [300, 180, 150, 180, "Bed 3"], [450, 180, 130, 180, "Bed 4"]], deck: [60, 360, 480, 40] },
  ];
  const svg = document.querySelector(".plan"), price = document.querySelector(".plan-price"), list = document.querySelector(".plan-rooms");
  const showPlan = (i) => {
    const p = plans[i]; svg.innerHTML = "";
    p.geo.forEach(([x, y, w, h, n], k) => { el("rect", { x, y, width: w, height: h, class: "room", style: `--i:${k}` }, svg); const t = el("text", { x: x + w / 2, y: y + h / 2 + 4, "text-anchor": "middle", style: `--i:${k}` }, svg); t.textContent = n; });
    const [dx, dy, dw, dh] = p.deck; el("rect", { x: dx, y: dy, width: dw, height: dh, class: "deck" }, svg);
    const dt = el("text", { x: dx + dw / 2, y: dy + dh / 2 + 4, "text-anchor": "middle", style: "--i:8" }, svg); dt.textContent = "River deck";
    el("path", { d: p.walls, class: "wall" }, svg);
    price.innerHTML = `<small>All inclusive, from</small>${p.price}`;
    list.innerHTML = p.rooms.map(([n, s]) => `<li><span>${n}</span><span>${s}</span></li>`).join("");
  };
  document.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-plan]").forEach((x) => x.setAttribute("aria-selected", x === b)); showPlan(+b.dataset.plan);
  }));
  // draw the first plan when it scrolls into view so the animation is seen
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { showPlan(0); o.disconnect(); } }, { threshold: .3 }).observe(svg);

  // EMI calculator.
  const inputs = {}; document.querySelectorAll("[data-k]").forEach((i) => (inputs[i.dataset.k] = i));
  const inr = (n) => "₹ " + Math.round(n).toLocaleString("en-IN");
  const lakh = (n) => n >= 100 ? `₹ ${(n / 100).toFixed(2)} Cr` : `₹ ${n} L`;
  const calc = () => {
    const priceL = +inputs.price.value, down = +inputs.down.value, years = +inputs.years.value, rate = +inputs.rate.value;
    Object.values(inputs).forEach((i) => i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%"));
    const P = priceL * 1e5 * (1 - down / 100), r = rate / 1200, n = years * 12;
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1), total = emi * n, interest = total - P;
    document.querySelector(".v-price").textContent = lakh(priceL);
    document.querySelector(".v-down").textContent = down + "%";
    document.querySelector(".v-years").textContent = years + " years";
    document.querySelector(".v-rate").textContent = rate.toFixed(2) + "%";
    document.querySelector(".v-emi").textContent = inr(emi);
    document.querySelector(".v-prin").textContent = lakh(Math.round(P / 1e5));
    document.querySelector(".v-int").textContent = lakh(Math.round(interest / 1e5));
    document.querySelector(".d-int").style.strokeDashoffset = 502.65 * (1 - interest / total);
  };
  Object.values(inputs).forEach((i) => i.addEventListener("input", calc)); calc();

  // Site visit booking.
  const dayWrap = document.querySelector('[data-group="day"]');
  const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
  for (let i = 1; i <= 6; i++) { const d = new Date(); d.setDate(d.getDate() + i); const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", i === 1); b.textContent = fmt.format(d); dayWrap.appendChild(b); }
  document.querySelectorAll(".chips").forEach((w) => w.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; w.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  document.querySelector(".visit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, "");
    f.name.classList.toggle("err", !name); f.phone.classList.toggle("err", phone.length < 10);
    const pick = (g) => f.querySelector(`[data-group="${g}"] [aria-pressed="true"]`)?.textContent;
    if (!name || phone.length < 10) return window.dgToast("Add your name and a 10-digit phone number.");
    if (!pick("time")) return window.dgToast("Pick a time for the visit.");
    window.dgToast(`Thank you, ${name}. Your ${pick("type")} visit is set for ${pick("day")} at ${pick("time")}${f.pickup.checked ? ", with pickup" : ""}. (Demo: nothing was sent.)`);
  });
})();
