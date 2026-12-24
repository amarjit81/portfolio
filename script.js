{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const bits = n => Array.from({ length: n }, () => (Math.random() < 0.5 ? 0 : 1)).join("");

  /* ---------- binary tickers ---------- */
  const strip = () => {
    const parts = [];
    for (let i = 0; i < 6; i++) {
      parts.push(bits(28 + ((i * 7) % 14)), "/".repeat(36), i % 3 === 1 ? "LAISHRAM AMARJIT" : bits(16), "/".repeat(24));
    }
    return parts.map(p => `<span>${p}</span>`).join("");
  };
  $$("[data-tick]").forEach(el => { const s = strip(); el.innerHTML = s + s; });

  // Flip random bits in the tickers so they feel alive.
  const bitSpans = $$("[data-tick] span").filter(s => /^[01]+$/.test(s.textContent));
  if (!calm) setInterval(() => {
    for (let k = 0; k < 6; k++) {
      const s = bitSpans[Math.floor(Math.random() * bitSpans.length)];
      if (!s) continue;
      const t = s.textContent.split("");
      const i = Math.floor(Math.random() * t.length);
      t[i] = t[i] === "0" ? "1" : "0";
      s.textContent = t.join("");
    }
  }, 90);

  /* ---------- clock + binary counter ---------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock();
  setInterval(tickClock, 1000);
  const bin = $("#bin");
  let count = 0;
  if (!calm) setInterval(() => { count = (count + 1) % 16; bin.textContent = count.toString(2).padStart(4, "0"); }, 700);

  /* ---------- scramble helper ---------- */
  const glyphs = "01/<>#*_[]{}";
  const scramble = (el, dur = 700) => {
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    if (calm) { el.textContent = final; return; }
    const start = performance.now();
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      const keep = Math.floor(p * final.length);
      el.textContent = final.split("").map((c, i) => (i < keep || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  $$("[data-s]").forEach(a => a.addEventListener("mouseenter", () => scramble(a, 400)));

  /* ---------- AgentShield execution gate (simulated, sample data) ---------- */
  const approved = { amount: 8000 };
  let executed = false;
  const log = $("#log"), form = $("#execForm"), amt = $("#execAmt");
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const say = (cls, text) => {
    const li = document.createElement("li");
    li.className = cls;
    li.dataset.final = text;
    li.textContent = text;
    log.appendChild(li);
    scramble(li, 450);
    while (log.children.length > 4) log.removeChild(log.firstChild);
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const n = Number(amt.value);
    if (!Number.isFinite(n) || amt.value === "") { say("warn", "400 INVALID · amount must be a number"); return; }
    if (executed) { say("warn", "409 REPLAY · request already executed, second run refused"); return; }
    if (n !== approved.amount) {
      say("bad", `403 MISMATCH · approved ${inr(approved.amount)}, got ${inr(n)} · blocked, audit logged`);
      if (hasGsap && !calm) gsap.fromTo(".console", { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,0.3)" });
      return;
    }
    executed = true;
    say("ok", `200 EXECUTED · ${inr(n)} matches the snapshot · receipt saved`);
  });
  $("#execReset").addEventListener("click", () => { executed = false; log.textContent = ""; amt.value = "80000"; });

  /* ---------- copy email ---------- */
  const copyBtn = $("#copyMail");
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("laishram661@gmail.com"); copyBtn.textContent = "Copied"; }
    catch { copyBtn.textContent = "Select the address to copy"; }
    setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2000);
  });

  /* ---------- everything below needs GSAP and motion ---------- */
  const loader = $("#loader");
  if (!hasGsap || calm) {
    loader.remove();
  } else {
    gsap.registerPlugin(ScrollTrigger);

    // Split text into letters.
    const split = el => {
      const text = el.textContent;
      el.setAttribute("aria-label", text);
      el.innerHTML = text.split(" ").map(w => `<span class="word" aria-hidden="true">${w.split("").map(c => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
      return el.querySelectorAll(".ch");
    };

    // Smooth scroll.
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    // Tickers speed up and reverse with scroll velocity.
    const tickTweens = $$("[data-tick]").map(el => {
      el.style.animation = "none";
      return gsap.to(el, { xPercent: -50, duration: 60, ease: "none", repeat: -1 });
    });
    lenis.on("scroll", ({ velocity }) => {
      const v = gsap.utils.clamp(-8, 8, velocity / 4);
      tickTweens.forEach(tw => gsap.to(tw, { timeScale: 1 + Math.abs(v) * 2, duration: 0.3, overwrite: true }));
    });

    // Hide nav on scroll down, show on scroll up.
    const bar = $(".bar");
    let lastY = 0;
    lenis.on("scroll", ({ scroll }) => {
      bar.classList.toggle("hide", scroll > lastY && scroll > 200);
      lastY = scroll;
    });

    /* ----- intro loader ----- */
    const nameChars = $$(".name .row span").map(split);
    const ldNum = $("#ldNum"), ldBits = $("#ldBits");
    const state = { p: 0 };
    const bitsTimer = setInterval(() => { ldBits.textContent = bits(220); }, 70);
    loader.style.clipPath = "inset(0 0 0% 0)";
    const intro = gsap.timeline({ onComplete: () => { loader.remove(); lenis.start(); ScrollTrigger.refresh(); } });
    intro
      .to(state, { p: 100, duration: 1.6, ease: "power2.inOut", onUpdate: () => {
        ldNum.textContent = String(Math.round(state.p)).padStart(3, "0");
        $("#ldBar").style.width = state.p + "%";
      } })
      .add(() => clearInterval(bitsTimer))
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" })
      .from(".hero", { scale: 1.08, duration: 1.2, ease: "expo.out" }, "<0.2")
      .from(nameChars.map(n => [...n]).flat(), { yPercent: 110, rotate: 12, duration: 1, stagger: 0.035, ease: "expo.out" }, "<0.1")
      .from(".hero-copy", { borderColor: "transparent", duration: 0.6 }, "<")
      .from(".tag, .lede, .meta, .hero .cta", { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, "<0.3")
      .from(".capsule-in", { clipPath: "inset(100% 0 0 0 round 999px)", duration: 1.2, ease: "expo.inOut" }, "<-0.2")
      .from(".capsule img", { scale: 1.4, duration: 1.6, ease: "expo.out" }, "<0.2")
      .from(".capsule figcaption", { opacity: 0, y: 10, duration: 0.5 }, "<0.6");

    /* ----- hero parallax ----- */
    gsap.to(".hero", { backgroundPositionY: "120px", ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".capsule", { yPercent: -12, rotate: 3, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".name", { yPercent: 20, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    /* ----- key figures ----- */
    $$(".figs div").forEach((d, i) => gsap.from(d, { y: 60, opacity: 0, duration: 0.9, delay: i * 0.08, ease: "power3.out", scrollTrigger: { trigger: ".figs", start: "top 85%" } }));
    $$("[data-count]").forEach(el => {
      const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || "";
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate: () => { el.textContent = o.v.toFixed(dec) + suf; } });
    });
    $$(".figs [data-scramble]").forEach(el => ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => scramble(el, 900) }));

    /* ----- WORK pill: pinned, letters assemble with scroll ----- */
    const letters = $$(".pill span");
    const wt = gsap.timeline({ scrollTrigger: { trigger: ".work-intro", start: "top top", end: "+=140%", scrub: 1, pin: true } });
    wt.from(".pill", { scale: 0.35, rotate: -90, ease: "power2.out", duration: 1 })
      .from(letters, { yPercent: (i) => (i % 2 ? 260 : -260), xPercent: (i) => (i % 2 ? -140 : 140), rotate: (i) => (i % 2 ? 45 : -45), opacity: 0, stagger: 0.12, ease: "power3.out", duration: 1 }, "<0.2")
      .to(".work", { backgroundPositionX: "-200px", ease: "none", duration: 1.4 }, 0)
      .from(".wi-l", { x: -80, opacity: 0, duration: 0.5 }, 0.2)
      .from(".wi-r", { x: 80, opacity: 0, duration: 0.5 }, 0.2)
      .to(".pill", { scale: 1.08, duration: 0.4, ease: "power1.inOut" })
      .to(".pill", { scale: 1, duration: 0.4, ease: "power1.inOut" });

    /* ----- project cards ----- */
    $$(".proj").forEach(card => {
      const t = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 80%" } });
      t.from(card, { y: 140, rotateX: -18, transformPerspective: 1200, transformOrigin: "50% 0%", opacity: 0, duration: 1.1, ease: "expo.out" })
        .add(() => scramble(card.querySelector("h3"), 900), "<0.2")
        .from(card.querySelectorAll(".kind, .sub"), { y: 24, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, "<0.1")
        .from(card.querySelectorAll(".pts li"), { x: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, "<0.1")
        .from(card.querySelectorAll(".chips span"), { scale: 0, opacity: 0, stagger: 0.03, duration: 0.5, ease: "back.out(2)" }, "<0.2")
        .from(card.querySelectorAll(".console, .flow li"), { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: "power3.out" }, "<");
    });

    /* ----- about ----- */
    gsap.to("#arc", { rotate: 8, xPercent: 10, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
    const aboutChars = split($(".main h2"));
    gsap.from(aboutChars, { yPercent: 100, opacity: 0, stagger: 0.02, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: ".main h2", start: "top 85%" } });
    $$(".rows > div").forEach(row => {
      gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%" } })
        .fromTo(row, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "expo.out" })
        .add(() => scramble(row.querySelector("dt"), 500), "<")
        .from(row.querySelectorAll("dd > *, li, .skills p"), { y: 20, opacity: 0, stagger: 0.05, duration: 0.6, ease: "power3.out" }, "<0.15");
    });

    /* ----- contact ----- */
    const helloChars = $$(".big .w").map(split).map(n => [...n]).flat();
    gsap.from(helloChars, { yPercent: 120, rotate: 20, stagger: 0.05, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });
    gsap.to(".big", { skewX: -8, xPercent: 6, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.from(".mail, .contact .cta", { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".mail", start: "top 90%" } });

    /* ----- section wipe transition for nav links ----- */
    const wipe = $("#wipe"), wipeTxt = $("#wipeTxt");
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      wipeTxt.textContent = (a.textContent.replace(/[^\w ]/g, "").trim() || "Top");
      gsap.timeline()
        .set(wipe, { yPercent: 101 })
        .to(wipe, { yPercent: 0, duration: 0.55, ease: "expo.inOut" })
        .add(() => scramble(wipeTxt, 350), "<0.2")
        .add(() => lenis.scrollTo(target, { immediate: true, offset: 0 }))
        .to(wipe, { yPercent: -101, duration: 0.6, ease: "expo.inOut" }, "+=0.15");
    }));

    /* ----- custom cursor + magnetic buttons ----- */
    if (fine) {
      const cur = $("#cur"), dot = $("#curDot"), curTxt = $("#curTxt");
      const cx = gsap.quickTo(cur, "x", { duration: 0.45, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.45, ease: "power3" });
      const dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
      addEventListener("pointermove", e => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
      document.addEventListener("pointerover", e => {
        const link = e.target.closest("a, button, input");
        const zone = e.target.closest("[data-cursor]");
        cur.classList.toggle("link", !!link);
        cur.classList.toggle("big", !link && !!zone);
        curTxt.textContent = !link && zone ? zone.dataset.cursor : "";
      });
      $$(".btn, .pillbtn, .logo").forEach(b => {
        const mx = gsap.quickTo(b, "x", { duration: 0.5, ease: "elastic.out(1,0.4)" }), my = gsap.quickTo(b, "y", { duration: 0.5, ease: "elastic.out(1,0.4)" });
        b.addEventListener("pointermove", e => {
          const r = b.getBoundingClientRect();
          mx((e.clientX - r.left - r.width / 2) * 0.35);
          my((e.clientY - r.top - r.height / 2) * 0.35);
        });
        b.addEventListener("pointerleave", () => { mx(0); my(0); });
      });
      // Tilt the photo towards the cursor.
      const cap = $(".capsule-in");
      const rx = gsap.quickTo(cap, "rotationY", { duration: 0.6 }), ry = gsap.quickTo(cap, "rotationX", { duration: 0.6 });
      gsap.set(cap, { transformPerspective: 900 });
      $(".hero").addEventListener("pointermove", e => { rx((e.clientX / innerWidth - 0.5) * 18); ry(-(e.clientY / innerHeight - 0.5) * 18); });
    }

    addEventListener("load", () => ScrollTrigger.refresh());
  }
}
