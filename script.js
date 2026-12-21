{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Binary ticker strips: random bits and //// runs, doubled so the CSS loop is seamless.
  const bits = n => Array.from({ length: n }, () => (Math.random() < 0.5 ? 0 : 1)).join("");
  const strip = () => {
    const parts = [];
    for (let i = 0; i < 6; i++) {
      parts.push(bits(28 + ((i * 7) % 14)), "/".repeat(36), i % 3 === 1 ? "LAISHRAM AMARJIT" : bits(16), "/".repeat(24));
    }
    return parts.map(p => `<span>${p}</span>`).join("");
  };
  document.querySelectorAll("[data-tick]").forEach(el => {
    const s = strip();
    el.innerHTML = s + s;
  });

  // Live clock in India Standard Time.
  const clock = document.getElementById("clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock();
  setInterval(tickClock, 1000);

  // Small binary counter in the about panel.
  const bin = document.getElementById("bin");
  let count = 0;
  if (!calm) setInterval(() => { count = (count + 1) % 16; bin.textContent = count.toString(2).padStart(4, "0"); }, 700);

  // Text scramble on nav hover.
  const glyphs = "01/<>#*_";
  document.querySelectorAll("[data-s]").forEach(a => {
    const final = a.textContent;
    let timer = null;
    a.addEventListener("mouseenter", () => {
      if (calm) return;
      let frame = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        a.textContent = final.split("").map((c, i) => (i < frame / 2 ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
        if (++frame > final.length * 2) { clearInterval(timer); a.textContent = final; }
      }, 30);
    });
  });

  // AgentShield execution-gate simulation (sample data, runs only in the browser).
  const approved = { agent: "refund-bot", action: "REFUND", target: "order A-1042", amount: 8000 };
  let executed = false;
  const log = document.getElementById("log");
  const form = document.getElementById("execForm");
  const amt = document.getElementById("execAmt");
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const say = (cls, text) => {
    const li = document.createElement("li");
    li.className = cls;
    li.textContent = text;
    log.appendChild(li);
    while (log.children.length > 4) log.removeChild(log.firstChild);
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const n = Number(amt.value);
    if (!Number.isFinite(n) || amt.value === "") { say("warn", "400 INVALID · amount must be a number"); return; }
    if (executed) { say("warn", "409 REPLAY · request already executed, second run refused"); return; }
    if (n !== approved.amount) {
      say("bad", `403 MISMATCH · approved ${inr(approved.amount)}, got ${inr(n)} · blocked, audit logged`);
      return;
    }
    executed = true;
    say("ok", `200 EXECUTED · ${inr(n)} matches the snapshot · receipt saved`);
  });
  document.getElementById("execReset").addEventListener("click", () => {
    executed = false;
    log.textContent = "";
    amt.value = "80000";
  });

  // Copy email.
  const copyBtn = document.getElementById("copyMail");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("laishram661@gmail.com");
      copyBtn.textContent = "Copied";
    } catch {
      copyBtn.textContent = "Select the address to copy";
    }
    setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2000);
  });
}
