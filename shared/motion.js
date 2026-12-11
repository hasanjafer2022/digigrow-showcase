/* Shared motion for the DigiGrow concept projects: smooth scroll, reveals, split text,
   parallax, counters, magnetic buttons and the "concept project" badge. No dependencies
   besides the vendored Lenis (shared/lenis.min.js), which is optional. */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Smooth scroll on desktop only; phones keep native touch scrolling.
  let lenis = null;
  if (!reduced && finePointer && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.12, anchors: { offset: -72 }, autoRaf: true });
  }
  window.dgScrollTo = function (target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -72, duration: 1.2 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href") === "#" || lenis) return;
    const el = document.querySelector(a.getAttribute("href"));
    if (el) { e.preventDefault(); window.dgScrollTo(el); }
  });

  // Split headlines into masked words.
  document.querySelectorAll("[data-split]").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) walk(n);
      });
    };
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
    walk(el);
    el.querySelectorAll(".w").forEach((w) => w.setAttribute("aria-hidden", "true"));
  });

  // Reveal on scroll.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll("[data-reveal],[data-split]").forEach((el) => io.observe(el));

  // Counters.
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
      const show = (v) => (el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN"));
      if (reduced) { show(end); return; }
      const t0 = performance.now(), dur = 1600;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        show(end * e);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));

  // Parallax: data-parallax="0.15" moves the element at that fraction of scroll.
  const px = [...document.querySelectorAll("[data-parallax]")];
  if (px.length && !reduced) {
    const update = () => {
      const vh = innerHeight;
      px.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const k = parseFloat(el.dataset.parallax);
        el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -k).toFixed(1)}px, 0)`;
      });
    };
    const loop = () => { update(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  // Magnetic buttons.
  if (finePointer && !reduced) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  // Toast used by the demo booking forms.
  window.dgToast = function (msg) {
    let t = document.querySelector(".dg-toast");
    if (!t) { t = document.createElement("div"); t.className = "dg-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 5200);
  };

  // Concept badge: every project says plainly that it is a DigiGrow concept, not a real business.
  if (!document.body.hasAttribute("data-no-badge") && window.self === window.top) {
    const b = document.createElement("a");
    b.className = "dg-badge";
    b.href = "https://digigrowsolutions.in/contact";
    b.innerHTML = "<i>DG</i><span>Concept project by DigiGrow Solutions</span><small>· want one?</small>";
    document.body.appendChild(b);
  }

  // Shared header behaviour: add .scrolled after the hero.
  const head = document.querySelector("[data-header]");
  if (head) {
    const onScroll = () => head.classList.toggle("scrolled", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  window.dgReduced = reduced;
})();
