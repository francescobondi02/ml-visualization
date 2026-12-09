'use strict';
// Laptop layout for the canvas lessons (body.shell), the same anatomy as lessons/attention.html on a desktop:
// top bar, step pills on their own row, the picture, a centered caption card, an optional Try-it card,
// "Why? · math" (the worked numbers, collapsed), Back / Play / Next. Phones keep each lesson's own PORT / LAND zones.
const deskOn = (W, H) => W > H && W >= 900 && H >= 600;

// Zones in CSS px. says: every caption of the lesson; the card is as tall as the longest, so the picture never jumps.
function deskZones(W, H, says, hasTry) {
  const $ = id => document.getElementById(id), app = $('app'), cap = $('cap'), say = $('say');
  let why = $('why');
  if (!why) { why = document.createElement('details'); why.id = 'why'; why.className = 'zone'; why.innerHTML = '<summary>Why?<span> · math</span></summary>'; app.append(why); }
  why.append($('formula'));
  app.classList.add('desk');
  const cw = Math.min(720, W - 32), cx = (W - cw) / 2, bw = Math.min(560, W - 32), old = say.innerHTML, hid = cap.hidden;
  const name = cap.querySelector('.head > span'), oldName = name.textContent; name.textContent ||= 'Step'; // the head may still be empty on the first layout
  cap.hidden = false; Object.assign(cap.style, { width: cw + 'px', height: 'auto' });
  let ch = 0; for (const s of says) { say.innerHTML = s; ch = Math.max(ch, Math.ceil(cap.getBoundingClientRect().height)); }
  say.innerHTML = old; name.textContent = oldName; cap.hidden = hid;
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
// back to the phone layout: worked numbers return under the caption
function deskOff() {
  const $ = id => document.getElementById(id);
  $('say').after($('formula')); $('why')?.remove(); $('app').classList.remove('desk');
}
// "toy numbers" (or another note): 14px, top-right of the stage, the same place in every lesson
function toyLabel(ctx, DPR, texts, s = 'toy numbers') {
  const cv = ctx.canvas, W = cv.width / DPR, r = cv.getBoundingClientRect();
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1;
  ctx.font = '500 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; ctx.fillStyle = '#8a8f98'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(s, W - 12, 16); const w = ctx.measureText(s).width; ctx.restore();
  texts.push({ s, kind: 'toy', x: r.left + W - 12 - w, y: r.top + 16 - 8.4, w, h: 16.8, px: 14 });
}
