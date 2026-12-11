(function () {
  const treatments = [["Cleaning and check-up", "45 min · ₹1,200"], ["Invisible aligners consult", "30 min · free"], ["Implant consult", "30 min · ₹500"], ["Root canal", "60 min · from ₹4,500"], ["Whitening", "60 min · ₹8,000"], ["Kids' check-up", "30 min · ₹500"]];
  const doctors = [["AS", "a1", "Dr. Ananya Sinha", "Orthodontist"], ["RK", "a2", "Dr. Rohan Kapoor", "Implantologist"], ["MF", "a3", "Dr. Mehreen Farooqui", "Endodontist"], ["", "", "First available", "Earliest slot with any dentist"]];
  const state = { step: 0, treatment: null, doctor: null, day: null, slot: null };

  const wiz = document.querySelector(".wizard");
  const panes = [...wiz.querySelectorAll(".pane")], labels = [...wiz.querySelectorAll(".steps-label li")];
  const next = wiz.querySelector("[data-next]"), back = wiz.querySelector("[data-back]"), bar = wiz.querySelector(".progress i");

  const opt = (key, value, html) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.setAttribute("aria-pressed", "false"); b.innerHTML = html; b.dataset.v = value;
    b.addEventListener("click", () => { b.parentElement.querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", x === b)); state[key] = value; sync(); });
    return b;
  };
  const tWrap = wiz.querySelector('[data-key="treatment"]');
  treatments.forEach(([n, m]) => tWrap.appendChild(opt("treatment", n, `<span><b>${n}</b><small>${m}</small></span>`)));
  const dWrap = wiz.querySelector('[data-key="doctor"]');
  doctors.forEach(([i, c, n, r]) => dWrap.appendChild(opt("doctor", n, `${i ? `<span class="av ${c}">${i}</span>` : '<span class="av" style="background:#eaf3fd;color:#1f7ae0">Any</span>'}<span><b>${n}</b><small>${r}</small></span>`)));

  const daysEl = wiz.querySelector(".days"), slotsEl = wiz.querySelector(".slots");
  const wd = new Intl.DateTimeFormat("en-IN", { weekday: "short" }), full = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });
  for (let i = 0; i < 12; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    if (d.getDay() === 0) continue; // closed on Sundays
    const b = document.createElement("button"); b.type = "button"; b.className = "day"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `${i === 0 ? "Today" : wd.format(d)}<b>${d.getDate()}</b>`;
    b.addEventListener("click", () => { daysEl.querySelectorAll(".day").forEach((x) => x.setAttribute("aria-pressed", x === b)); state.day = full.format(d); state.slot = null; slots(i); sync(); });
    daysEl.appendChild(b);
  }
  const times = ["10:00 am", "10:30 am", "11:15 am", "12:00 pm", "1:30 pm", "2:15 pm", "3:00 pm", "4:00 pm", "5:00 pm", "5:45 pm", "6:30 pm", "7:15 pm"];
  const slots = (seed) => {
    slotsEl.innerHTML = "";
    times.forEach((t, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "slot"; b.textContent = t; b.setAttribute("aria-pressed", "false");
      b.disabled = (i * 5 + seed * 7) % 4 === 0;
      b.addEventListener("click", () => { slotsEl.querySelectorAll(".slot").forEach((x) => x.setAttribute("aria-pressed", x === b)); state.slot = t; sync(); });
      slotsEl.appendChild(b);
    });
  };
  slotsEl.innerHTML = '<p style="grid-column:1/-1;color:#5d7384;font-size:14px;margin:0">Pick a day to see open times.</p>';

  const nameI = wiz.querySelector('[name="name"]'), phoneI = wiz.querySelector('[name="phone"]');
  [nameI, phoneI].forEach((i) => i.addEventListener("input", () => sync()));
  const valid = () => [!!state.treatment, !!state.doctor, !!(state.day && state.slot), nameI.value.trim().length > 1 && phoneI.value.replace(/\D/g, "").length >= 10][state.step];

  const sync = () => {
    next.disabled = state.step < 4 && !valid();
    back.disabled = state.step === 0 || state.step === 4;
    next.textContent = state.step === 3 ? "Confirm booking" : "Continue";
    next.parentElement.style.visibility = state.step === 4 ? "hidden" : "";
    bar.style.width = Math.min(100, (state.step + 1) * 25) + "%";
    labels.forEach((l, i) => l.classList.toggle("on", i <= state.step));
    if (state.step === 3) wiz.querySelector(".summary").innerHTML = `<b>${state.treatment}</b> with <b>${state.doctor}</b><br/>${state.day} at <b>${state.slot}</b>`;
  };
  const go = (to) => {
    const from = state.step; state.step = to;
    panes.forEach((p, i) => { p.classList.toggle("on", i === to); p.classList.toggle("left", i < to); });
    if (to === 4) wiz.querySelector(".done-text").textContent = `${nameI.value.trim().split(" ")[0]}, we've saved ${state.slot} on ${state.day} for your ${state.treatment.toLowerCase()}. A WhatsApp confirmation is on its way.`;
    sync();
  };
  next.addEventListener("click", () => go(state.step + 1));
  back.addEventListener("click", () => go(state.step - 1));
  wiz.querySelector("[data-restart]").addEventListener("click", () => {
    Object.assign(state, { treatment: null, doctor: null, day: null, slot: null });
    wiz.querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    nameI.value = phoneI.value = ""; slotsEl.innerHTML = ""; go(0);
  });

  // "Book →" links on treatment cards pre-select the treatment.
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    const b = tWrap.querySelector(`[data-v="${CSS.escape(a.dataset.pick)}"]`); if (state.step !== 0) go(0); b && b.click();
  }));
  sync();
})();
