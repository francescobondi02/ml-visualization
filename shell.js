'use strict';
// Desktop cinema layout for the canvas lessons (body.shell): top bar 48, step tabs 48, the stage, then a centered bottom
// dock (beat bar #prog, caption card, optional Try-it card, Back / Play / Next). No mobile layout: every screen gets it,
// and below 900 px wide a small banner (#deskhint) says the course is best viewed on a desktop.
const deskOn = () => true;

// Height of the caption card (#cap) at width w for the longest of says (CSS px), so the picture never jumps between beats.
// The head is measured with the longest step name (from the step pills) and `beats` dots plus the "›" step marker, so a name
// that wraps onto its own line keeps its room. beats: the most beats of any step.
function capH(w, says, beats = 6) {
  const cap = document.getElementById('cap'), say = document.getElementById('say'), old = say.innerHTML, hid = cap.hidden, vis = cap.style.visibility;
  const name = cap.querySelector('.head > span'), oldName = name.textContent, pills = [...document.querySelectorAll('#chips button, #steps button')];
  const long = pills.map(b => b.textContent.replace(/^\s*\d+\s*/, '').trim()).sort((a, b) => b.length - a.length)[0];
  name.textContent = long ? `Step ${pills.length}/${pills.length} · ${long}` : oldName || 'Step';
  const dots = document.getElementById('dots'), oldDots = dots?.innerHTML, oldEnd = dots?.className;
  if (dots) { dots.innerHTML = '<i></i>'.repeat(beats); dots.classList.add('end'); }
  cap.hidden = false; Object.assign(cap.style, { width: w + 'px', height: 'auto', visibility: 'hidden' });
  let h = 0; for (const s of says) { say.innerHTML = s; h = Math.max(h, Math.ceil(cap.getBoundingClientRect().height)); }
  say.innerHTML = old; name.textContent = oldName; if (dots) { dots.innerHTML = oldDots; dots.className = oldEnd; } cap.hidden = hid; cap.style.visibility = vis; return h;
}
// Zones in CSS px. says: every caption of the lesson; the card is as tall as the longest, so the picture never jumps.
function deskZones(W, H, says, hasTry) {
  const app = document.getElementById('app');
  app.classList.add('desk');
  const cw = Math.min(760, W - 32), cx = (W - cw) / 2, bw = Math.min(560, W - 32), ch = capH(cw, says);
  const bar = [(W - bw) / 2, H - 60, bw, 48], tryZ = hasTry ? [cx, bar[1] - 68, cw, 56] : null;
  // capY: caption top with the Try-it card shown, and without it (the card's room then goes to the picture)
  const capY = [(tryZ ? tryZ[1] : bar[1]) - 12 - ch, bar[1] - 12 - ch];
  return { W, H, desk: true, top: [0, 0, W, 48], chips: [0, 48, W, 48], stage: [0, 96, W, capY[1] - 104], picH: capY[0] - 104, capY, cap: [cx, capY[0], cw, ch], try: tryZ, bar };
}
// laptop: move the caption down when this beat has no Try-it card; returns how far the picture moves down
function deskCap(L, tryOn) {
  if (!L || !L.desk || !L.try) return 0;
  const cap = document.getElementById('cap'), top = L.capY[tryOn ? 0 : 1] + 'px';
  if (cap.style.top !== top) cap.style.top = top;
  return tryOn ? 0 : (L.capY[1] - L.capY[0]) / 2;
}
// kept for pages not yet ported: wraps #dots in .head .tail (map.html puts "Why?" after it); the cinema layout is always on
function deskOff() {
  const $ = id => document.getElementById(id), dots = $('dots');
  if (dots && !dots.parentElement.classList.contains('tail')) {
    const tail = document.createElement('span'); tail.className = 'tail'; dots.before(tail); tail.append(dots);
  }
  $('app').classList.remove('desk');
}
// Thumb bar "Next" names what it does: "Finish beat ›" (neutral) while the beat plays or is paused, since one press only
// shows the beat's end; then "Next ›" (beat: the picture continues), "Next step ›" (blue, like the dashed step
// pill and the "›" after the dots it leads to), and at the end of the lesson a "Next lesson" link (topics.js order).
// Reads only the DOM each lesson already draws (step pills with aria-current, #dots .on, the middle button's label:
// "❚❚ Pause" / "▶ Play" = the beat is running); lessons need no code for it.
// The end link says "Next lesson" unless the thumb bar sets another label: <nav id="bar" data-end="Start lesson">.
// Beats come from #prog (setProg: data-beat / data-n) when the page has one, else from #dots.
// It also keeps the current step pill scrolled into view (deep links, when the tabs overflow sideways).
let kindsUp = () => {};
function nextKinds() {
  const $ = id => document.getElementById(id), nx = $('next'), dots = $('dots'), pills = $('chips') || $('steps');
  if (!nx || $('nextlesson') || typeof TOPICS === 'undefined') return;
  const here = location.href.split(/[#?]/)[0], me = TOPICS.find(t => topicUrl(t) === here), next = me && topicNeighbors(me.id).next;
  const go = Object.assign(document.createElement('a'), { id: 'nextlesson', hidden: true, href: next ? topicUrl(next) : new URL('index.html', SITE_ROOT).href });
  const endLabel = nx.parentElement.dataset.end || 'Next lesson';
  go.innerHTML = next ? `<b>${endLabel} ›</b><small>${next.title}</small>` : '<b>All lessons ›</b><small>Course map</small>';
  go.setAttribute('aria-label', next ? endLabel + ': ' + next.title : 'All lessons: back to the course map');
  nx.after(go);
  const set = (o, k, v) => { if (o[k] !== v) o[k] = v; }, bar = nx.parentElement, back = $('back'), mid = nx.previousElementSibling;
  let shown = null; // the pill last scrolled into view
  const showPill = p => { // center the current pill in its sideways-scrolling row
    if (!p || !pills.clientWidth) return; const r = p.getBoundingClientRect(), pr = pills.getBoundingClientRect();
    pills.scrollLeft += r.left - pr.left - (pr.width - r.width) / 2; shown = p;
  };
  if (back && !back.hasAttribute('aria-label')) back.setAttribute('aria-label', 'Back');
  const up = () => {
    const ds = dots ? [...dots.children] : [], ps = pills ? [...pills.querySelectorAll('button')] : [], at = ps.findIndex(p => p.hasAttribute('aria-current')), pg = $('prog');
    const lastBeat = pg ? +pg.dataset.beat === +pg.dataset.n - 1 : ds.findIndex(d => d.classList.contains('on')) === ds.length - 1, end = lastBeat && at === ps.length - 1 || !ps.length && nx.disabled;
    const run = !!mid && /❚❚|▶/.test(mid.textContent), step = lastBeat && !end && !run, to = step && ps[at + 1];
    bar.classList.toggle('end', end); set(go, 'hidden', !end);
    nx.classList.toggle('step', step); nx.classList.toggle('fin', run); set(nx, 'textContent', run ? 'Finish beat ›' : step ? 'Next step ›' : 'Next ›');
    const label = run ? 'Finish beat' : step ? 'Next step' + (to ? ': ' + to.textContent.trim() : '') : 'Next beat';
    if (nx.getAttribute('aria-label') !== label) nx.setAttribute('aria-label', label);
    ps.forEach(p => p.classList.toggle('up', p === to)); dots?.classList.toggle('end', !pg && step && ds.length > 1);
    if (ps[at] !== shown) showPill(ps[at]);
  };
  const mo = new MutationObserver(up), watch = { attributes: true, attributeFilter: ['disabled', 'aria-current', 'class'], childList: true, subtree: true };
  [nx, dots, pills].forEach(e => e && mo.observe(e, watch)); if (mid) mo.observe(mid, { childList: true, characterData: true, subtree: true }); new ResizeObserver(up).observe(bar); kindsUp = up; up();
  if (pills) new ResizeObserver(() => showPill(pills.querySelector('button[aria-current]'))).observe(pills); // after the layout sizes the row
}
// Controls spec: the middle button's label for each state of the current beat. Lessons call setMid(btn, state):
// 'playing' = ❚❚ Pause, 'paused' = ▶ Play (resumes), 'done' = ↺ Replay (this beat from its start),
// 'static' = greyed ↺ Replay (beat without animation, or reduced motion). Never "Next beat": Next is the right button.
function setMid(btn, state) {
  const s = matchMedia('(prefers-reduced-motion: reduce)').matches && state !== 'playing' ? 'static' : state;
  const text = { playing: '❚❚ Pause', paused: '▶ Play', done: '↺ Replay', static: '↺ Replay' }[s];
  if (btn.textContent !== text) btn.textContent = text;
  btn.disabled = s === 'static'; btn.dataset.state = s;
}
// Beat progress bar above the caption (replaces #dots): n segments for the current step's beats. Beats before `beat` are
// full, beat `beat` is p (0..1) full, later beats empty. Call it every frame while a beat plays (cheap: only changed
// widths are written). onJump(i), if given, makes the segments clickable. Creates #prog as the first child of #cap.
function setProg(n, beat, p = 0, onJump) {
  let g = document.getElementById('prog');
  if (!g) {
    g = Object.assign(document.createElement('div'), { id: 'prog' }); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Beats');
    document.getElementById('cap').prepend(g);
  }
  if (g.children.length !== n) g.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Beat ${i + 1} of ${n}"><span></span></button>`).join('');
  g.onclick = onJump ? e => { const b = e.target.closest('#prog button'); if (b) onJump([...g.children].indexOf(b)); } : null;
  const f = Math.min(1, Math.max(0, +p || 0));
  [...g.children].forEach((b, i) => {
    const w = (i < beat ? 100 : i === beat ? f * 100 : 0) + '%', s = b.firstChild;
    if (s.style.width !== w) s.style.width = w;
    if (b.disabled !== !onJump) b.disabled = !onJump;
    b.toggleAttribute('aria-current', i === beat);
  });
  if (g.dataset.beat !== String(beat) || g.dataset.n !== String(n)) { g.dataset.beat = beat; g.dataset.n = n; kindsUp(); }
}
function shellInit() {
  if (!document.getElementById('deskhint')) document.body.insertAdjacentHTML('beforeend', '<div id="deskhint" role="note">Best viewed on a desktop or laptop screen</div>');
  nextKinds();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', shellInit); else queueMicrotask(shellInit);
// toyLabel() lives in draw.js (shared with the tour).
