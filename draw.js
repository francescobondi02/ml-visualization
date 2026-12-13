'use strict';
// Shared canvas look for every lesson and the tour (STYLE.md). Classic script: one global, INK, plus toyLabel().
// All sizes are logical stage px (before the stage scale S). Every function takes the 2D context first.
// Text recording: set ctx.rec = (str, [x, y, w, h], px, kind) => ... once; INK calls it for each text it draws,
// so a page's checker keeps seeing every label (box in logical px, before S).
const INK = (() => {
  // Colors: one meaning each. Same hex as ui.css --c-* (keep them in sync).
  const C = {
    bg: '#0b0d10', fg: '#ECECEC', mute: '#8a929c',
    q: '#5CD0B3', k: '#B189FF', v: '#FF862F', // query (and the token we follow), key, value
    w: '#F4D345', out: '#F4D345',             // attention weights / scores, and the output they make
    pos: '#58C4DD', neg: '#FC6255',           // sign of a number only, never a named thing
    tok: '#ECECEC', mask: '#8a929c',          // plain token; masked / later / not used
    heads: ['#FF79B4', '#83C167'],            // identity of parallel copies (head 1, head 2, group 1, ...)
    slot: '#DDB98E',                          // a position: word slot, position vector, turn angle by position, gap between slots
  };
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const T = { title: 18, label: 16, chip: 16, num: 15, numTight: 14, sub: 14 }; // 14 = floor for any text
  const font = (px, weight = 650) => `${weight} ${px}px ${FONT}`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${clamp(a)})`; };
  const ease = t => t * t * (3 - 2 * t); // the one easing curve
  const fmt = (v, d = 2) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? '\u2212' : '') + Math.abs(r).toFixed(d); };
  const sign = v => v >= 0 ? C.pos : C.neg;
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };

  // one line of text, vertically centered on y; returns its box [x, y, w, h], or null when not drawn.
  // sub: a subscript after str (W_Q, z_1, x_the), ≥ 14 px; align covers str + sub. bg: a patch of the stage color behind it.
  // fit: [x, y, w, h]; draw only if the whole box sits inside it.
  function text(ctx, str, x, y, px, color, { align = 'center', weight = 650, alpha = 1, kind = 'label', sub = '', bg = false, fit } = {}) {
    if (alpha < .05 || str === '') return null;
    sub = String(sub); const sp = Math.max(T.sub, px * .72);
    ctx.font = font(sp, weight); const ws = sub ? ctx.measureText(sub).width + 1 : 0;
    ctx.font = font(px, weight); const w1 = ctx.measureText(str).width, w = w1 + ws, h = px * 1.2;
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, box = [x0, y - h / 2, w, h];
    if (fit && !(x0 >= fit[0] - .01 && box[1] >= fit[1] - .01 && x0 + w <= fit[0] + fit[2] + .01 && box[1] + h <= fit[1] + fit[3] + .01)) return null;
    ctx.globalAlpha = clamp(alpha);
    if (bg) { rr(ctx, x0 - 4, box[1], w + 8, h, 6); ctx.fillStyle = C.bg; ctx.fill(); }
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(str, x0, y);
    if (sub) { ctx.font = font(sp, weight); ctx.fillText(sub, x0 + w1 + 1, y + px * .3); }
    ctx.globalAlpha = 1;
    ctx.rec?.(str + sub, box, sub ? Math.min(px, sp) : px, kind); return box;
  }
  // name in its color, plain-English meaning under it in grey: "key" / "what it offers"
  function label(ctx, str, sub, x, y, color, { align = 'center', alpha = 1 } = {}) {
    const a = text(ctx, str, x, y, T.label, color, { align, weight: 700, alpha });
    if (sub) text(ctx, sub, x, y + 19, T.sub, C.mute, { align, weight: 500, alpha, kind: 'sub' });
    return a;
  }
  // a token: 36 tall, radius 10. on = the token we follow (query color); ring = picked; later = masked / not yet seen;
  // opaque = the stage color under the chip first, so lines behind it stay hidden
  function chip(ctx, str, x, y, { w, color = C.q, on = false, ring = false, later = false, alpha = 1, opaque = false } = {}) {
    if (alpha < .02) return null;
    ctx.font = font(T.chip); w ??= ctx.measureText(str).width + 24;
    if (opaque) { ctx.globalAlpha = alpha; rr(ctx, x - w / 2, y - 18, w, 36, 10); ctx.fillStyle = C.bg; ctx.fill(); }
    ctx.globalAlpha = alpha * (later ? .45 : 1); rr(ctx, x - w / 2, y - 18, w, 36, 10);
    ctx.fillStyle = on ? rgba(color, .18) : '#ffffff0d'; ctx.fill();
    if (later) ctx.setLineDash([4, 4]);
    ctx.lineWidth = on || ring ? 2 : 1; ctx.strokeStyle = on ? color : ring ? C.fg : '#ffffff33'; ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    text(ctx, str, x, y, T.chip, on ? color : later ? C.mute : C.fg, { alpha: alpha * (later ? .7 : 1), kind: 'token' });
    return [x - w / 2, y - 18, w, 36];
  }
  // a number in a rounded square: fill = sign (blue +, red −), stronger for bigger |v|; outline = the vector's role color.
  // (x, y, w, h) is the slot; the square sits 2 px inside it. Number only when the slot is ≥ 48 wide.
  function cell(ctx, x, y, w, h, v, { outline, str = fmt(v), nums = true, alpha = 1, vmax = 1.5 } = {}) {
    if (alpha < .02) return;
    ctx.globalAlpha = alpha; rr(ctx, x + 2, y + 2, w - 4, h - 4, 7);
    ctx.fillStyle = rgba(sign(v), .18 + .4 * Math.min(1, Math.abs(v) / vmax)); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = outline || rgba(C.fg, .25); ctx.stroke(); ctx.globalAlpha = 1;
    if (nums && w >= 48) text(ctx, str, x + w / 2, y + h / 2, w >= 58 ? T.num : T.numTight, C.fg, { weight: 700, alpha, kind: 'cell' });
  }
  // a horizontal bar from (x, y) along len px (negative = leftwards), 26 tall, centered on y
  function bar(ctx, x, y, len, color, { h = 26, alpha = 1 } = {}) {
    if (alpha < .02) return;
    ctx.globalAlpha = alpha; rr(ctx, Math.min(x, x + len), y - h / 2, Math.max(2, Math.abs(len)), h, Math.min(5, h / 2));
    ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
  }
  // flow between things ("goes into"): 2 px, filled head 8
  function wire(ctx, x0, y0, x1, y1, { color = C.fg, alpha = .5, w = 2, head = 8, dash } = {}) {
    const l = Math.hypot(x1 - x0, y1 - y0); if (l < 1 || alpha < .02) return;
    const ux = (x1 - x0) / l, uy = (y1 - y0) / l, bx = x1 - ux * head, by = y1 - uy * head;
    ctx.globalAlpha = alpha; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash || []);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(bx - uy * head * .55, by + ux * head * .55); ctx.lineTo(bx + uy * head * .55, by - ux * head * .55); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // a vector as an arrow in a plane (geometry, not flow): 4 px, head up to 15
  const arrow = (ctx, x0, y0, x1, y1, color, { w = 4, alpha = 1 } = {}) =>
    wire(ctx, x0, y0, x1, y1, { color, alpha, w, head: Math.min(15, Math.hypot(x1 - x0, y1 - y0) * .45) });
  // [ ] around a matrix or vector at (x, y, w, h), in its role color
  function bracket(ctx, x, y, w, h, color, { alpha = 1, ear = 7 } = {}) {
    if (alpha < .02) return;
    ctx.globalAlpha = alpha; ctx.strokeStyle = rgba(color, .55); ctx.lineWidth = 1.5; ctx.lineCap = 'butt';
    for (const [x0, dx] of [[x, ear], [x + w, -ear]]) { ctx.beginPath(); ctx.moveTo(x0 + dx, y - 2); ctx.lineTo(x0, y - 2); ctx.lineTo(x0, y + h + 2); ctx.lineTo(x0 + dx, y + h + 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // Strict token/vector convention (STYLE.md): identity labels stay outside component cells.
  // Context is added by attention mixing, not by projection, position rotation or cache storage.
  function contextBadge(ctx, x, y, { alpha = 1, align = 'center', size = 12, fit } = {}) {
    if (alpha < .05) return;
    ctx.save(); ctx.save(); ctx.font = font(size, 600); const w = Math.ceil(ctx.measureText('Context added').width) + 12, h = size + 6;
    const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.globalAlpha = alpha; rr(ctx, left, y - h / 2, w, h, 4); ctx.fillStyle = C.bg; ctx.fill(); ctx.strokeStyle = rgba(C.q, .8); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    text(ctx, 'Context added', left + w / 2, y, size, C.q, { weight: 600, alpha, kind: 'context-badge', fit });ctx.restore();
  }
  // Decorate existing numeric cells without changing their values, positions, or animation.
  function vectorFrame(ctx, x, y, w, h, { color = C.q, alpha = 1, context = false, badge = false, badgeX, badgeY, badgeAlign = 'center', pad = 2 } = {}) {
    if (alpha < .02) return;
    ctx.save();bracket(ctx, x - pad, y, w + 2 * pad, h, color, { alpha, ear: Math.min(5, h / 3) });
    if (context) {
      ctx.save(); ctx.globalAlpha = alpha; rr(ctx, x - pad - 2, y - 2, w + 2 * pad + 4, h + 4, 6); ctx.strokeStyle = rgba(C.q, .8); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      if (badge) contextBadge(ctx, badgeX ?? x + w + 12, badgeY ?? y + h / 2, { alpha, align: badgeAlign });
    }
    ctx.restore();
  }
  // A schematic projection/cache vector. Equal cell sizes and fills encode no numeric magnitude.
  function vectorGlyph(ctx, x, y, w, h, { color = C.q, alpha = 1, components = 4, context = false, badge = false, badgeX, badgeY } = {}) {
    if (alpha < .02) return;
    const inset = Math.min(10, w * .14), gap = Math.min(4, w * .04), cw = (w - 2 * inset - gap * (components - 1)) / components;
    const ch = Math.min(18, h - 8), top = y + (h - ch) / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    for (let i = 0; i < components; i++) { rr(ctx, x + inset + i * (cw + gap), top, cw, ch, Math.min(2, cw / 3)); ctx.fillStyle = rgba(color, .08); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.restore();
    vectorFrame(ctx, x + 2, top - 2, w - 4, ch + 4, { color, alpha, context, badge, badgeX, badgeY, pad: 0 });
  }
  function vectorNumbers(ctx, values, x, y, w, h, { color = C.q, alpha = 1, context = false, badge = false, badgeX, badgeY } = {}) {
    const cw = w / values.length;
    values.forEach((v, i) => cell(ctx, x + i * cw, y, cw, h, v, { outline: color, alpha, nums: true }));
    vectorFrame(ctx, x, y, w, h, { color, alpha, context, badge, badgeX, badgeY });
  }
  // Compact moving token state: a separate identity label, four component cells, optional context frame.
  function tokenVector(ctx, name, x, y, { color = C.q, alpha = 1, context = 0, fit } = {}) {
    context = clamp(context);
    if (context > 0) {
      ctx.save(); ctx.globalAlpha = alpha * context; rr(ctx, x - 57, y - 14, 114, 28, 7); ctx.fillStyle = rgba(C.q, .045); ctx.fill(); ctx.strokeStyle = rgba(C.q, .5); ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
      contextBadge(ctx, x, y - 20, { alpha: alpha * context, fit });
    }
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha = alpha; rr(ctx, x - 28.5 + i * 15, y - 8, 12, 16, 2); ctx.fillStyle = rgba(color, .08); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 1.3; ctx.beginPath();
    ctx.moveTo(x - 31, y - 10); ctx.lineTo(x - 35, y - 10); ctx.lineTo(x - 35, y + 10); ctx.lineTo(x - 31, y + 10);
    ctx.moveTo(x + 31, y - 10); ctx.lineTo(x + 35, y - 10); ctx.lineTo(x + 35, y + 10); ctx.lineTo(x + 31, y + 10); ctx.stroke(); ctx.restore();
    text(ctx, name, x - (45 + 20 * context), y, 13, color, { weight: 600, alpha, align: 'right', kind: 'vector-name', fit });
  }
  return { C, T, FONT, font, rgba, ease, fmt, sign, rr, text, label, chip, cell, bar, wire, arrow, bracket, contextBadge, vectorFrame, vectorGlyph, vectorNumbers, tokenVector };
})();

// "toy numbers" (or another short note): 14 px grey, 12 px in from the stage's top-right corner, the same place on every page.
// Draws in CSS px of the canvas (ignores the stage scale); texts gets the box in client px for the checkers.
// right, top: that corner in canvas CSS px, when the stage is only part of the canvas (default: the canvas corner).
function toyLabel(ctx, DPR, texts, s = 'toy numbers', { right = ctx.canvas.width / DPR, top = 0 } = {}) {
  const r = ctx.canvas.getBoundingClientRect(), x = right - 12, y = top + 16;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1;
  ctx.font = INK.font(14, 500); ctx.fillStyle = INK.C.mute; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore();
  texts.push({ s, kind: 'toy', x: r.left + x - w, y: r.top + y - 8.4, w, h: 16.8, px: 14 });
  return w;
}
