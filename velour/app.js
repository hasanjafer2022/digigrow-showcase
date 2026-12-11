(function () {
  // Treatment finder: three questions, then a suggestion built from the answers.
  const qs = [
    { q: "What would you most like to change?", key: "concern", opts: [["Acne or acne scars", "Breakouts, marks or pitted scars", "acne"], ["Dark spots or melasma", "Uneven tone, tanning, patches", "pigment"], ["Thinning hair", "Hair fall or a widening part", "hair"], ["Fine lines", "Dullness, lines, loss of bounce", "ageing"]] },
    { q: "How does your skin usually feel?", key: "type", opts: [["Oily", "Shiny by noon", "oily"], ["Dry", "Tight after washing", "dry"], ["Combination", "Oily T-zone, dry cheeks", "combo"], ["Sensitive", "Reacts easily", "sensitive"]] },
    { q: "How much time can you give it?", key: "time", opts: [["A quick fix", "One or two visits", "quick"], ["A proper course", "Four to six sessions", "course"], ["Whatever it takes", "A long-term plan", "long"]] },
  ];
  const plans = {
    acne: ["Acne clearing programme", "Medical facials and peels to calm active acne, then microneedling RF for the marks it left behind.", "₹2,500 per session"],
    pigment: ["Even-tone programme", "Prescription care to stop new pigment forming, then gentle peels and laser to fade what's there.", "₹3,000 per session"],
    hair: ["Hair restoration plan", "A scalp and blood-test diagnosis first, then PRP or GFC with medical therapy if it fits.", "₹4,000 per session"],
    ageing: ["Skin quality programme", "Skin boosters for hydration and bounce, with understated botox only if you want it.", "₹8,000 per session"],
  };
  const answers = {}; let step = 0;
  const stage = document.querySelector(".q-stage"), now = document.querySelector(".q-now"), result = document.querySelector(".q-result"), count = document.querySelector(".q-count");
  const show = () => {
    if (step >= qs.length) return finish();
    const { q, key, opts } = qs[step];
    now.textContent = step + 1;
    stage.innerHTML = `<div class="q"><h3>${q}</h3><div class="q-opts">${opts.map(([t, s, v]) => `<button type="button" data-v="${v}">${t}<small>${s}</small></button>`).join("")}</div></div>`;
    stage.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { answers[key] = b.dataset.v; answers[key + "Label"] = b.firstChild.textContent; step++; show(); }));
  };
  const finish = () => {
    const [title, text, price] = plans[answers.concern];
    const sessions = { quick: "1–2 visits", course: "4–6 sessions", long: "A 6-month plan" }[answers.time];
    const note = answers.type === "sensitive" ? "Gentler settings for sensitive skin" : `Tuned for ${answers.typeLabel.toLowerCase()} skin`;
    stage.innerHTML = ""; count.hidden = true; result.hidden = false;
    result.querySelector(".r-title").textContent = title;
    result.querySelector(".r-text").textContent = text;
    result.querySelector(".r-meta").innerHTML = [sessions, note, price].map((x) => `<li>${x}</li>`).join("");
    const sel = document.querySelector('[name="concern"]');
    const map = { acne: 0, pigment: 1, hair: 2, ageing: 3 }; sel.selectedIndex = map[answers.concern];
  };
  document.querySelector("[data-again]").addEventListener("click", () => { step = 0; result.hidden = true; count.hidden = false; show(); });
  show();

  // Before / after slider.
  const ba = document.querySelector(".ba"), range = ba.querySelector(".ba-range");
  const set = (v) => ba.style.setProperty("--x", v + "%");
  range.addEventListener("input", () => set(range.value));
  // a slow hint sweep the first time it comes into view
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || window.dgReduced) return; o.disconnect();
    const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1800); const v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); set(v); range.value = v; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, { threshold: .5 }).observe(ba);

  // Consultation booking.
  const day = document.querySelector('[name="day"]'), fmt = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" });
  for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (d.getDay() === 0) continue; day.add(new Option(fmt.format(d))); }
  document.querySelector(".c-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, "");
    f.name.classList.toggle("err", !name); f.phone.classList.toggle("err", phone.length < 10);
    if (!name || phone.length < 10) return window.dgToast("Add your name and a 10-digit phone number.");
    window.dgToast(`Thank you, ${name}. We'll call you to fix a time on ${f.day.value} for ${f.concern.value.toLowerCase()}. (Demo: nothing was sent.)`);
    f.reset();
  });
})();
