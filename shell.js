'use strict';
// Laptop layout for the canvas lessons (body.shell), the same anatomy as lessons/attention.html on a desktop:
// top bar, step pills on their own row, the picture, a centered caption card, an optional Try-it card,
// "Why? · math" (the worked numbers, collapsed), Back / Play / Next. Phones keep each lesson's own PORT / LAND zones.
const deskOn = (W, H) => W > H && W >= 900 && H >= 600;

// "Why? · math": a <details id="why"> that holds the worked numbers (#formula). Laptop: its own zone under the caption card;
// phones: a toggle in the caption head (deskOff). Both open above the card.
function whyBox() {
  let why = document.getElementById('why');
  if (!why) { why = document.createElement('details'); why.id = 'why'; why.innerHTML = '<summary>Why?<span> · math</span></summary>'; }
  why.append(document.getElementById('formula')); return why;
}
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
  const f = document.getElementById('formula'), oldF = f?.innerHTML; if (f && !oldF) f.textContent = '·'; // phones: room for the "Why?" toggle
  cap.hidden = false; Object.assign(cap.style, { width: w + 'px', height: 'auto', visibility: 'hidden' });
  let h = 0; for (const s of says) { say.innerHTML = s; h = Math.max(h, Math.ceil(cap.getBoundingClientRect().height)); }
  say.innerHTML = old; name.textContent = oldName; if (dots) { dots.innerHTML = oldDots; dots.className = oldEnd; } if (f && !oldF) f.innerHTML = oldF; cap.hidden = hid; cap.style.visibility = vis; return h;
}
// Zones in CSS px. says: every caption of the lesson; the card is as tall as the longest, so the picture never jumps.
function deskZones(W, H, says, hasTry) {
  const app = document.getElementById('app'), why = whyBox();
  why.className = 'zone'; app.append(why);
  app.classList.add('desk');
  const cw = Math.min(720, W - 32), cx = (W - cw) / 2, bw = Math.min(560, W - 32), ch = capH(cw, says);
  const bar = [(W - bw) / 2, H - 60, bw, 48], whyZ = [cx, H - 96, cw, 32], tryZ = hasTry ? [cx, whyZ[1] - 64, cw, 56] : null;
  // capY: caption top with the Try-it card shown, and without it (the card's room then goes to the picture)
  const capY = [(tryZ ? tryZ[1] : whyZ[1]) - 8 - ch, whyZ[1] - 8 - ch];
  why.style.setProperty('--up', whyZ[1] + whyZ[3] - capY[0] + 6 + 'px'); // "Why? · math" opens above the caption, not over it
  return { W, H, desk: true, top: [0, 0, W, 48], chips: [0, 48, W, 52], stage: [0, 100, W, capY[1] - 108], picH: capY[0] - 108, capY, cap: [cx, capY[0], cw, ch], try: tryZ, why: whyZ, bar };
}
// laptop: put the caption right above "Why?" when this beat has no Try-it card; returns how far the picture moves down
function deskCap(L, tryOn) {
  if (!L || !L.desk || !L.try) return 0;
  const cap = document.getElementById('cap'), top = L.capY[tryOn ? 0 : 1] + 'px';
  if (cap.style.top !== top) { cap.style.top = top; document.getElementById('why').style.setProperty('--up', L.why[1] + L.why[3] - L.capY[tryOn ? 0 : 1] + 6 + 'px'); }
  return tryOn ? 0 : (L.capY[1] - L.capY[0]) / 2;
}
// phone layout: "Why? · math" becomes a toggle in the caption head, after the beat dots; it opens above the card
function deskOff() {
  const $ = id => document.getElementById(id), why = whyBox();
  let tail = $('dots').parentElement; // dots + Why? as one unit, so a wrapping head moves them to the next line together
  if (!tail.classList.contains('tail')) { tail = document.createElement('span'); tail.className = 'tail'; $('dots').before(tail); tail.append($('dots')); }
  why.className = ''; why.removeAttribute('style'); tail.append(why); $('app').classList.remove('desk');
}
// Thumb bar "Next" names what it does: "Finish beat ›" (neutral) while the beat plays or is paused, since one press only
// shows the beat's end; then "Next ›" (beat: the picture continues), "Next step ›" (blue, like the dashed step
// pill and the "›" after the dots it leads to), and at the end of the lesson a "Next lesson" link (topics.js order).
// Reads only the DOM each lesson already draws (step pills with aria-current, #dots .on, the middle button's label:
// "❚❚ Pause" / "▶ Play" = the beat is running); lessons need no code for it.
// The end link says "Next lesson" unless the thumb bar sets another label: <nav id="bar" data-end="Start lesson">.
// It also keeps the current step pill scrolled into view (deep links on phones, where the pills scroll sideways).
function nextKinds() {
  const $ = id => document.getElementById(id), nx = $('next'), dots = $('dots'), pills = $('chips') || $('steps');
  if (!nx || $('nextlesson') || typeof TOPICS === 'undefined') return;
  const here = location.href.split(/[#?]/)[0], me = TOPICS.find(t => topicUrl(t) === here), next = me && topicNeighbors(me.id).next;
  const go = Object.assign(document.createElement('a'), { id: 'nextlesson', hidden: true, href: next ? topicUrl(next) : new URL('index.html', SITE_ROOT).href });
  const endLabel = nx.parentElement.dataset.end || 'Next lesson';
  go.innerHTML = next ? `<b>${endLabel} ›</b><small>${next.title}</small>` : '<b>All lessons ›</b><small>Course map</small>';
  go.setAttribute('aria-label', next ? endLabel + ': ' + next.title : 'All lessons: back to the course map');
  nx.after(go);
  const set = (o, k, v) => { if (o[k] !== v) o[k] = v; }, bar = nx.parentElement, back = $('back'), backText = back?.textContent, mid = nx.previousElementSibling;
  let shown = null; // the pill last scrolled into view
  const showPill = p => { // center the current pill in its sideways-scrolling row
    if (!p || !pills.clientWidth) return; const r = p.getBoundingClientRect(), pr = pills.getBoundingClientRect();
    pills.scrollLeft += r.left - pr.left - (pr.width - r.width) / 2; shown = p;
  };
  if (back && !back.hasAttribute('aria-label')) back.setAttribute('aria-label', 'Back');
  const up = () => {
    const ds = dots ? [...dots.children] : [], ps = pills ? [...pills.querySelectorAll('button')] : [], at = ps.findIndex(p => p.hasAttribute('aria-current'));
    const lastBeat = ds.findIndex(d => d.classList.contains('on')) === ds.length - 1, end = lastBeat && at === ps.length - 1 || !ps.length && nx.disabled;
    const run = !!mid && /❚❚|▶/.test(mid.textContent), step = lastBeat && !end && !run, to = step && ps[at + 1];
    bar.classList.toggle('end', end); set(go, 'hidden', !end);
    const tight = bar.clientWidth < 480; bar.classList.toggle('tight', tight); // phones: at the end Back shrinks to "‹" and the lesson title may take two lines
    if (back) set(back, 'textContent', end && tight ? '‹' : backText);
    nx.classList.toggle('step', step); nx.classList.toggle('fin', run); set(nx, 'textContent', run ? 'Finish beat ›' : step ? 'Next step ›' : 'Next ›');
    const label = run ? 'Finish beat' : step ? 'Next step' + (to ? ': ' + to.textContent.trim() : '') : 'Next beat';
    if (nx.getAttribute('aria-label') !== label) nx.setAttribute('aria-label', label);
    ps.forEach(p => p.classList.toggle('up', p === to)); dots?.classList.toggle('end', step && ds.length > 1);
    if (ps[at] !== shown) showPill(ps[at]);
  };
  const mo = new MutationObserver(up), watch = { attributes: true, attributeFilter: ['disabled', 'aria-current', 'class'], childList: true, subtree: true };
  [nx, dots, pills].forEach(e => e && mo.observe(e, watch)); if (mid) mo.observe(mid, { childList: true, characterData: true, subtree: true }); new ResizeObserver(up).observe(bar); up();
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
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nextKinds); else queueMicrotask(nextKinds);
// toyLabel() lives in draw.js (shared with the tour).
