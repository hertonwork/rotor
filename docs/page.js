// The live parts of the rotor page. The build puts rotor's own generator in front of this file (cssFor, jsFor, note), so
// the code people copy from the drawer is what the command would write.
const $ = (id) => document.getElementById(id), root = document.documentElement, less = matchMedia('(prefers-reduced-motion:reduce)');
const still = () => less.matches || root.classList.contains('still');

// ---- the hand of the clock -------------------------------------------------------------------------------------------
// The bakery's parts are ordinary rotor classes. Each one is put back to its start, let go, and stopped there, so its
// animations are waiting at zero. From then on the hand sets their time, forwards and backwards.
const END = 1500, stage = $('stage'), acts = [...stage.querySelectorAll('[data-at]')], time = $('time'), hand = $('hand'), face = $('face'), rows = $('rows');
let anims = [], t = END, raw = END, run = 0, from = null;
const say = (s) => { $('say').textContent = s; };
const show = (ms) => {
  t = Math.max(0, Math.min(END, ms));
  for (const a of anims) a.currentTime = t;
  time.value = t; time.setAttribute('aria-valuetext', `${(t / 1000).toFixed(2)} seconds`);
  hand.style.transform = `rotate(${t / END * 360}deg)`; $('now').textContent = `${(t / 1000).toFixed(2)} s`; rows.style.setProperty('--t', t / END);
  for (const li of rows.children) li.classList.toggle('on', t >= li.first && t < li.last);
};
const wind = () => {
  for (const a of anims) if (a instanceof CSSTransition) a.cancel();
  if (still()) { anims = []; return; }
  for (const e of acts) e.classList.add('ro-w');
  void stage.offsetWidth;
  for (const e of acts) e.classList.remove('ro-w');
  anims = stage.getAnimations({ subtree: true });
  for (const a of anims) a.pause();
  // the timetable: when each part starts and stops, as the browser has it
  rows.replaceChildren(...acts.map((e) => {
    const li = document.createElement('li'), name = [...e.classList].find((c) => c.startsWith('ro-')), legs = new Map();
    for (const a of anims) {
      const target = a.effect.target, { delay, duration } = a.effect.getComputedTiming();
      if (a.animationName === 'ro-caret' || target.closest('[data-at]') !== e) continue;
      const [s, f] = legs.get(target) || [delay, 0]; legs.set(target, [Math.min(s, delay), Math.max(f, delay + duration)]);
    }
    const all = [...legs.values()]; li.first = Math.min(...all.map((x) => x[0])); li.last = Math.max(...all.map((x) => x[1]));
    li.innerHTML = `<code>${name}</code><span>${all.map(([s, f]) => `<i style="margin-left:${s / END * 100}%;width:${(f - s) / END * 100}%"></i>`).join('')}</span>`;
    li.onpointerenter = () => e.classList.add('lit'); li.onpointerleave = () => e.classList.remove('lit');
    return li;
  }));
};
const stop = () => { cancelAnimationFrame(run); run = 0; };
const play = (rate) => {
  stop(); if (still()) return say(less.matches ? 'Your device asks for less motion, so everything here is already in place.' : 'The clock is stopped, so everything here is already in place. The button to start it again is further down.');
  show(0);
  let last = performance.now();
  const step = (now) => { show(t + (now - last) * rate); last = now; if (t < END) run = requestAnimationFrame(step); };
  run = requestAnimationFrame(step);
};
const angle = (e) => { const b = face.getBoundingClientRect(); return (Math.atan2(e.clientX - b.x - b.width / 2, b.y + b.height / 2 - e.clientY) / Math.PI * 180 + 360) % 360; };
face.onpointerdown = (e) => {
  if (still()) return play(1);
  stop(); face.setPointerCapture(e.pointerId); from = angle(e); raw = from / 360 * END; show(raw); e.preventDefault(); time.focus({ preventScroll: true });
};
face.onpointermove = (e) => {
  if (from === null) return;
  const a = angle(e); let d = a - from; d -= Math.round(d / 360) * 360; from = a; raw += d / 360 * END; show(raw);   // past twelve it waits for you to come back
};
face.onpointerup = face.onpointercancel = () => { from = null; };
time.oninput = () => { stop(); if (still()) return show(END); show(+time.value); };
$('play').onclick = () => play(1); $('slow').onclick = () => play(.2);
wind(); show(END);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!still()) { show(0); setTimeout(() => t === 0 && from === null && play(1), 350); } } }, { threshold: .35 }).observe(stage);

// ---- the drawer ------------------------------------------------------------------------------------------------------
const parts = $('parts');
const again = {
  see: (e) => { e.classList.add('ro-w'); void e.offsetWidth; e.classList.remove('ro-w'); },
  again: (e) => { for (const a of e.getAnimations({ subtree: true })) { a.cancel(); a.play(); } },
  on: (e) => { e.classList.add('ro-on'); clearTimeout(e.off); e.off = setTimeout(() => e.classList.remove('ro-on'), 1500); },
  tabs: (e) => { const r = [...e.querySelectorAll('input')], i = r.findIndex((x) => x.checked); r[(i + 1) % r.length].checked = true; },
  wipe: (e) => { const [a, b] = e.children; a.hidden = !a.hidden; b.hidden = !a.hidden; },
  nav: (e) => e.classList.toggle('night'),
};
const go = (cell) => { const kind = cell?.dataset.play; if (kind) again[kind](kind === 'wipe' ? cell.querySelector('.d-wipe') : cell.querySelector(`.${cell.dataset.part}`)); };
parts.addEventListener('click', (e) => { if (e.target.closest('.play')) go(e.target.closest('.cell')); });
for (const b of parts.querySelectorAll('.play')) b.onpointerenter = (e) => { if (e.pointerType === 'mouse') go(b.closest('.cell')); };

const n = (x) => x.toLocaleString('en-US'), boxes = [...parts.querySelectorAll('input[value]')];
const pick = async () => {
  const names = boxes.filter((b) => b.checked).map((b) => b.value), none = !names.length;
  $('bench').classList.toggle('none', none); $('code').hidden = none;
  if (none) return;
  const css = note + cssFor(names), js = jsFor(names), code = `<style>${css}</style>${js ? `\n<script>${js}</` + 'script>' : ''}`;
  $('code').textContent = code;
  const gz = (await new Response(new Blob([code]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
  $('tally').textContent = `${names.length} ${names.length === 1 ? 'part' : 'parts'}: ${n(gz)} bytes after gzip, ${js ? 'script included' : 'no script'}.`;
};
parts.addEventListener('change', pick);
$('none').onclick = () => { for (const b of boxes) b.checked = false; pick(); };
$('every').onclick = () => { for (const b of boxes) b.checked = true; pick(); };

// ---- a stopped clock -------------------------------------------------------------------------------------------------
const tick = () => { if (still()) return; const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; root.style.setProperty('--mm', `${m * 6}deg`); root.style.setProperty('--hh', `${(d.getHours() % 12 + m / 60) * 30}deg`); };
tick(); setInterval(tick, 1000);
$('stop').onclick = () => {
  const on = root.classList.toggle('still'), at = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  $('stop').setAttribute('aria-pressed', on); $('stop').textContent = on ? 'Start it again' : 'Stop the clock';
  $('missing').textContent = on ? `Stopped at ${at}. Nothing on this page moves now, and nothing is missing.` : '';
  stop(); show(END); wind(); show(END); tick();   // first everything arrives, wherever the hand had left it
};
