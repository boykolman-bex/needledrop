// Sparks, confetti, mic trail, glass tilt and the year counter. All of it stays off when the device asks for less motion.
const FX = (() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)"), cv = document.createElement("canvas"), cx = cv.getContext("2d");
  const COL = ["#ffd166", "#ff8a2b", "#f0386b", "#8fc7ff", "#ffffff"]; let bits = [], on = false, last = 0;
  cv.id = "fx"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv);
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener("resize", size);
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; cx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(b => (b.t += dt) < b.life && b.y < innerHeight + 40);
    for (const b of bits) {
      b.vy += b.g * dt; b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      cx.globalAlpha = Math.min(1, (1 - b.t / b.life) * 1.6) * b.a; cx.fillStyle = b.c;
      if (b.w) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.r * 2.3)); cx.beginPath(); cx.roundRect(-b.w / 2, -b.s / 2, b.w, b.s, 2); cx.fill(); cx.restore(); }
      else { cx.beginPath(); cx.arc(b.x, b.y, b.s * (1 - b.t / b.life * .7), 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1; if (bits.length) requestAnimationFrame(tick); else { on = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const add = b => { if (calm.matches || bits.length > 400) return; bits.push({ t: 0, r: 0, vr: 0, g: 0, drag: 0, a: 1, vx: 0, vy: 0, c: COL[Math.random() * COL.length | 0], ...b }); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
  return {
    trail(x, y) { add({ x: x + Math.random() * 30 - 15, y: y + Math.random() * 30 - 15, s: 3 + Math.random() * 9, life: .8, a: .5, vy: 14, c: COL[Math.random() * 3 | 0] }); },
    burst(x, y) { for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 520; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 2 + Math.random() * 5, life: .5 + Math.random() * .5, drag: 3 }); } },
    confetti(n = 60) { for (const side of [0, 1]) for (let i = 0; i < n; i++) { const v = 500 + Math.random() * 700, a = (side ? -2.2 : -.94) + (Math.random() - .5) * .7; add({ x: side ? innerWidth + 8 : -8, y: innerHeight * .75, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, s: 9 + Math.random() * 7, r: Math.random() * 6, vr: Math.random() * 10 - 5, g: 900, drag: .9, life: 2.4 + Math.random() }); } },
    count(el, to) {
      if (!el || calm.matches) return; const t0 = performance.now(), from = to - 38;
      (function step(now) { const p = Math.max(0, Math.min(1, (now - t0) / 900)); el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 4)); if (p < 1 && el.isConnected) requestAnimationFrame(step); })(t0);
    },
    enter() { const m = document.querySelector("#app"); m.classList.remove("enter"); void m.offsetWidth; m.classList.add("enter"); clearTimeout(this.e); this.e = setTimeout(() => m.classList.remove("enter"), 1300); },
    init() {
      if (calm.matches || !matchMedia("(hover:hover)").matches) return; let held;
      const drop = () => { if (held) { held.style.removeProperty("--rx"); held.style.removeProperty("--ry"); held.style.removeProperty("--shine"); held = null; } };
      document.addEventListener("pointermove", e => {
        const el = e.target.closest?.(".mode,.opts button,.deck,.tc,.rev"); if (el !== held) drop(); if (!el) return; held = el;
        const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%"); el.style.setProperty("--shine", 1);
        if (el.matches(".mode,.tc")) { el.style.setProperty("--rx", (.5 - y) * 16 + "deg"); el.style.setProperty("--ry", (x - .5) * 16 + "deg"); }
      });
      document.documentElement.addEventListener("pointerleave", drop);
    }
  };
})();
FX.init();
