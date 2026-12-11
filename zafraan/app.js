(function () {
  // Embers rising from the hero.
  const c = document.querySelector(".embers"), ctx = c.getContext("2d");
  let W, H, dpr, parts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, W / 14));
    parts = Array.from({ length: n }, () => spawn(true));
  };
  const spawn = (any) => ({ x: W * (0.35 + Math.random() * 0.65), y: any ? Math.random() * H : H + 10, r: Math.random() * 1.8 + .4, v: Math.random() * .6 + .25, s: Math.random() * Math.PI * 2, a: Math.random() * .6 + .3 });
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(c);
  const draw = () => {
    if (visible) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.y -= p.v; p.s += .02; p.x += Math.sin(p.s) * .35;
        const life = p.y / H;
        if (p.y < -10) Object.assign(p, spawn(false));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `rgba(255,190,110,${p.a * life})`); g.addColorStop(1, "rgba(255,90,30,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 7); ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  };
  resize(); addEventListener("resize", resize);
  if (!window.dgReduced) requestAnimationFrame(draw);

  // Menu with tabs and a running order total.
  const menu = {
    kebab: [["Galouti kebab", "Melt-in-the-mouth mince on ulte tawe ka paratha", 445], ["Kakori kebab", "Skewered, smoked, finished with saffron", 465], ["Shami kebab", "Chana dal and mutton, pan-crisped", 395], ["Paneer tikka Awadhi", "Hung curd, cardamom, charred in the tandoor", 365]],
    mains: [["Lucknowi dum biryani", "Mutton, aged basmati, kewra, saffron", 545], ["Nalli nihari", "Overnight shank, ginger, lime", 595], ["Murgh korma", "Almond, rose water, slow onion", 475], ["Subz dum pukht", "Seasonal vegetables sealed in a handi", 395]],
    breads: [["Sheermal", "Saffron milk bread from the tandoor", 95], ["Ulte tawe ka paratha", "Layered, cooked on an upturned griddle", 85], ["Warqi paratha", "Flaky, buttered, folded twelve times", 95], ["Taftan", "Leavened, poppy seed, lightly sweet", 95]],
    sweet: [["Shahi tukda", "Fried bread, rabri, silver leaf", 245], ["Kulfi falooda", "Malai kulfi, rose syrup, vermicelli", 225], ["Zarda", "Saffron sweet rice with dry fruit", 215], ["Phirni", "Ground rice, set in a clay cup", 195]],
  };
  const qty = {};
  const list = document.querySelector(".menu-list"), sum = document.querySelector(".sum");
  const ink = document.querySelector(".tab-ink"), tabs = [...document.querySelectorAll("[data-tab]")];
  const rupee = (n) => n.toLocaleString("en-IN");
  const render = (key) => {
    list.innerHTML = menu[key].map(([n, d, p], i) => `
      <div class="item" style="--i:${i}"><div><h4>${n}</h4><p>${d}</p></div><span class="price">₹ ${p}</span>
        <div class="qty"><button type="button" data-q="-1" data-n="${n}" aria-label="Remove one ${n}">−</button><output>${qty[n]?.q || 0}</output><button type="button" data-q="1" data-n="${n}" data-p="${p}" aria-label="Add one ${n}">+</button></div></div>`).join("");
  };
  const moveInk = (btn) => { ink.style.width = btn.offsetWidth + "px"; ink.style.transform = `translateX(${btn.offsetLeft}px)`; };
  tabs.forEach((b) => b.addEventListener("click", () => {
    tabs.forEach((t) => t.setAttribute("aria-selected", t === b)); moveInk(b); render(b.dataset.tab);
  }));
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const n = b.dataset.n, cur = qty[n] || { q: 0, p: +(b.dataset.p || list.querySelector(`[data-n="${CSS.escape(n)}"][data-p]`).dataset.p) };
    cur.q = Math.max(0, cur.q + +b.dataset.q); qty[n] = cur;
    b.parentElement.querySelector("output").textContent = cur.q;
    sum.textContent = rupee(Object.values(qty).reduce((s, x) => s + x.q * x.p, 0));
  });
  document.querySelector("[data-order]").addEventListener("click", () => {
    const items = Object.entries(qty).filter(([, x]) => x.q);
    window.dgToast(items.length ? `Demo: your order of ${items.map(([n, x]) => `${x.q} × ${n}`).join(", ")} would open in WhatsApp, ready to send.` : "Add a dish or two first.");
  });
  render("kebab"); requestAnimationFrame(() => moveInk(tabs[0])); addEventListener("resize", () => moveInk(tabs.find((t) => t.getAttribute("aria-selected") === "true")));

  // Table booking.
  const days = document.querySelector(".days"), slots = document.querySelector(".slots");
  const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short" }), fmtD = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
  const pick = (wrap, btn) => { wrap.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === btn)); };
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", i === 0);
    b.innerHTML = `${i === 0 ? "Today" : i === 1 ? "Tomorrow" : fmt.format(d)}<small>${fmtD.format(d)}</small>`; b.dataset.v = fmtD.format(d);
    b.addEventListener("click", () => { pick(days, b); fillSlots(i); }); days.appendChild(b);
  }
  const times = ["12:30", "1:15", "2:00", "2:45", "7:00", "7:45", "8:30", "9:15", "10:00", "10:45"];
  const fillSlots = (seed) => {
    slots.innerHTML = "";
    times.forEach((t, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t + " pm";
      b.disabled = (i * 7 + seed * 3) % 5 === 0; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => pick(slots, b)); slots.appendChild(b);
    });
  };
  fillSlots(0);
  let guests = 2; const out = document.querySelector(".guests output");
  document.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { guests = Math.min(20, Math.max(1, guests + +b.dataset.g)); out.textContent = guests; }));
  document.querySelector(".book-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, "");
    f.name.classList.toggle("err", !name); f.phone.classList.toggle("err", phone.length < 10);
    const slot = slots.querySelector('[aria-pressed="true"]');
    if (!name || phone.length < 10) return window.dgToast("Add your name and a 10-digit WhatsApp number.");
    if (!slot) return window.dgToast("Pick a time first.");
    const day = days.querySelector('[aria-pressed="true"]').dataset.v;
    window.dgToast(`Thank you, ${name}. Table for ${guests} on ${day} at ${slot.textContent} requested. (Demo: nothing was sent.)`);
    f.reset();
  });
})();
