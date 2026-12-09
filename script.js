/* ════════════════════════════════════════════
   Countdown to Christmas — Our Line-Up
   All target times live in index.html as
   data-when / data-ends on each <article.card>.
   ════════════════════════════════════════════ */

const XMAS = new Date('2026-12-25T00:00:00+08:00');

const cards = [...document.querySelectorAll('.card')].map(el => ({
  el,
  name:  el.querySelector('h3').textContent.trim(),
  when:  new Date(el.dataset.when),
  ends:  new Date(el.dataset.ends),
  status: el.querySelector('[data-status]'),
  mini:   el.querySelector('[data-mini]')
})).sort((a, b) => a.when - b.when);

const heroBox   = document.getElementById('heroCount');
const nextName  = document.getElementById('nextName');
const nextWhen  = document.getElementById('nextWhen');
const heroClock = document.getElementById('heroClock');
const out = {
  d: document.getElementById('hD'),
  h: document.getElementById('hH'),
  m: document.getElementById('hM'),
  s: document.getElementById('hS')
};

const pad = n => String(n).padStart(2, '0');

function split(ms) {
  const t = Math.max(0, ms);
  return {
    d: Math.floor(t / 864e5),
    h: Math.floor(t / 36e5) % 24,
    m: Math.floor(t / 6e4) % 60,
    s: Math.floor(t / 1e3) % 60
  };
}

function humanLeft(ms) {
  const { d, h, m, s } = split(ms);
  if (d > 0) return `${d}d ${pad(h)}h ${pad(m)}m`;
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`;
  return `${m}m ${pad(s)}s`;
}

const fmtWhen = new Intl.DateTimeFormat('en-SG', {
  weekday: 'long', day: 'numeric', month: 'long',
  hour: 'numeric', minute: '2-digit',
  timeZone: 'Asia/Singapore'
});

function tick() {
  const now = new Date();
  let done = 0;
  let next = null;

  for (const c of cards) {
    const isDone = now > c.ends;
    const isLive = now >= c.when && now <= c.ends;

    c.el.classList.toggle('is-past', isDone);
    c.el.classList.toggle('is-live', isLive);

    if (isDone) {
      done++;
      c.status.textContent = 'Done ✓';
      c.status.dataset.state = 'done';
      c.mini.textContent = '🎉 That was a good one';
    } else if (isLive) {
      c.status.textContent = 'Happening now';
      c.status.dataset.state = 'live';
      c.mini.textContent = '🔴 Right now — put the phone down';
      if (!next) next = c;
    } else {
      c.status.textContent = 'Upcoming';
      c.status.dataset.state = 'up';
      c.mini.textContent = `⏳ in ${humanLeft(c.when - now)}`;
      if (!next) next = c;
    }
  }

  if (next && !next.el.classList.contains('is-live')) {
    next.status.textContent = 'Up next';
    next.status.dataset.state = 'next';
  }

  /* ── hero ── */
  heroBox.classList.remove('is-live', 'is-done');

  if (!next) {
    heroBox.classList.add('is-done');
    nextName.textContent = 'all four, done';
    heroClock.style.display = 'none';
    nextWhen.textContent = "That's a wrap. Merry Christmas. 🎄";
  } else if (now >= next.when) {
    heroBox.classList.add('is-live');
    heroClock.style.display = 'none';
    nextName.textContent = next.name;
    nextWhen.textContent = 'Happening right now — enjoy it. ❤️';
  } else {
    heroClock.style.display = '';
    const t = split(next.when - now);
    out.d.textContent = pad(t.d);
    out.h.textContent = pad(t.h);
    out.m.textContent = pad(t.m);
    out.s.textContent = pad(t.s);
    nextName.textContent = next.name;
    nextWhen.textContent = fmtWhen.format(next.when);
  }

  /* ── christmas ── */
  const xd = Math.ceil((XMAS - now) / 864e5);
  document.getElementById('xmasDays').textContent =
    xd > 1 ? `${xd} days` : xd === 1 ? 'tomorrow' : xd === 0 ? 'today!' : 'here 🎉';

  /* ── progress ── */
  document.getElementById('progressFill').style.width = (done / cards.length * 100) + '%';
  document.getElementById('progressText').textContent =
    `${done} of ${cards.length} dates done`;
}

tick();
setInterval(tick, 1000);

/* ════════ snow ════════ */
(function snow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.getElementById('snow');
  const ctx = cv.getContext('2d');
  let w, h, flakes;

  function resize() {
    w = cv.width  = window.innerWidth;
    h = cv.height = window.innerHeight;
    const count = Math.min(90, Math.round(w / 14));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.4 + 0.8,
      sp: Math.random() * 0.5 + 0.22,
      dr: Math.random() * 0.5 - 0.25,
      o: Math.random() * 0.45 + 0.2,
      ph: Math.random() * Math.PI * 2
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.sp;
      f.ph += 0.012;
      f.x += f.dr + Math.sin(f.ph) * 0.35;
      if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.o})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(20,80,60,${f.o * 0.25})`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();
