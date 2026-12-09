# Style guide

One look for every page: lessons, the tour (main view and Focus), and anything new.
The lesson shell (`ui.css` `.shell`, `shell.js`, `controls-spec.md`) is the reference. Shared code:
`ui.css` (DOM tokens, `--*`), `draw.js` (canvas tokens and shapes, global `INK`, `toyLabel()`).

## 1. Page anatomy

Laptop (`deskOn`: landscape, ≥ 900x600; `shell.js deskZones` gives the zones):

```
┌ top bar 48 ── Home › Chapter › Title ─────────────── ⌖  ✕ ┐
├ step pills 52 ─ (1 Why) (2 Q,K,V) (3 Scores) …              ┤
│ stage: the picture, centered; "toy numbers" top-right       │
├ caption card (≤ 720 wide, centered)                         │
│   STEP 5/10 · MASK ●○○                                      │
│   One short sentence, keywords colored.                     │
│ [Try it card, optional]                                     │
│ ▸ Why? · math   (worked numbers, honesty notes, collapsed)  │
└ thumb bar (≤ 560 wide): [‹ Back] [▶ Play / ↺ Replay] [Next ›]┘
```

Phone portrait: same order, full width. Top bar 52, pills 52 (scroll sideways; `shell.js` keeps the current pill in view,
also on deep links), stage, caption card (head, sentence), thumb bar 84 at the bottom. The card is as tall as the longest
caption (`capH()`), so the picture gets the rest. Phone landscape: pills move into the top bar, stage left, caption + thumb
bar right (see multihead `layout()`).

"Why? · math" on phones, one pattern on every page: a toggle in the caption head, right after the beat dots
(`shell.js deskOff()` puts `#why` there; the label is "Why?" on narrow and landscape screens). It opens a box above the
card, over the bottom of the picture (landscape: left of the card, over the picture), and closes with the same toggle.
It is not modal. The worked numbers never sit in the card itself; controls a beat needs (slider, guess buttons) do.

Fixed rules:
- Top bar: `Home › chapter › Title`, plain links (no outlined pill). Chapter truncates first; the title never does.
- Progress = step pills + beat dots in the caption head. No progress bars.
- Caption head: `STEP n/N · NAME` + dots. Never "BEAT 1 OF 4".
- Thumb bar: exactly three buttons, in this order: `‹ Back` · middle (`❚❚ Pause` / `▶ Play` / `↺ Replay`) · `Next ›`.
  `shell.js` turns Next into blue `Next step ›` and, at the end, the teal `Next lesson ›` link (another label:
  `<nav id="bar" data-end="Start lesson">`, as the tour). No other buttons in the bar.
- Extra actions (Focus, deeper-lesson link, Generate) go in the "Why? · math" row on laptop and as the last line of the
  caption card on phone. Never in the thumb bar.

### The tour (map.html) on this anatomy

| tour part | becomes |
|---|---|
| top bar "Home" pill + "› a tour" + "illustrative numbers" | `Home › Introduction › The whole model: a tour` (`crumb` in `topics.js`, read with `crumbOf()`), ⌖ hidden, ✕ to home |
| 8 blue progress bars | 8 step pills: Big picture, Tokens, Vectors, Blocks, Attention, Feed-forward, Probabilities, Pick |
| "4 · INSIDE A BLOCK: ATTENTION" | caption head `STEP 5/8 · ATTENTION` (one dot: the main view has one beat per step) |
| Focus · Back · Replay · Next step | thumb bar `‹ Back · ↺ Replay · Next step ›`; `⤢ Close up` + "Lesson: Self-attention ›" in the Why? row |
| "Deeper lesson: … (coming later)" line | in "Why? · math" |
| Focus modal (1180x800 dialog, blurred page) | a full-page lesson shell over the tour: top bar `Home › The whole model: a tour › Attention, close up` (✕ = back to overview), the same 8 step pills, stage, caption head `STEP 5/8 · ATTENTION ●●○○` with one dot per beat, thumb bar Back / Play / Next |
| Focus header note "toy numbers · one query · no √d…" | `toyLabel()` says "toy numbers"; the rest goes in "Why? · math" |
| Focus canvas at 1:1 CSS px | logical stage frame + scale S, like lessons (section 4) |

`tour.mjs` reads `#fv`, `#fprog`, `#fcap`: update the check together with the markup.

## 2. Color tokens (one meaning each)

| token | hex | CSS / caption class | canvas | means |
|---|---|---|---|---|
| q | `#5CD0B3` teal | `--c-q` / `k-q` | `INK.C.q` | query, and the token we follow |
| k | `#B189FF` violet | `--c-k` / `k-k` | `INK.C.k` | key |
| v | `#FF862F` orange | `--c-v` / `k-v` | `INK.C.v` | value |
| w | `#F4D345` yellow | `--c-w` / `k-w` | `INK.C.w` | attention scores and weights, probabilities |
| out | `#F4D345` yellow | `--c-out` / `k-out` | `INK.C.out` | output of a step (weighted mix, next token) |
| tok | `#ECECEC` | `--c-tok` / `k-tok` | `INK.C.tok` | a plain token |
| mask | `#8a929c` grey | `--c-mask` / `k-mask` | `INK.C.mask` | masked, later, not used |
| pos / neg | `#58C4DD` / `#FC6255` | `--c-pos` `--c-neg` | `INK.C.pos/neg`, `INK.sign(v)` | sign of a number only |
| heads | `#FF79B4`, `#83C167` | `--c-h1` `--c-h2` | `INK.C.heads[i]` | which parallel copy (head, group) |
| slot | `#DDB98E` sand | `--c-slot` / `k-slot` | `INK.C.slot` | a position: word slot, position vector, a turn by position, a gap between slots |

- Blue and red show sign only. Never use them for a named thing ("score", "Transformer", a block).
- Positions use `slot` only. Never borrow key violet or score yellow for a slot, a position vector or a turn angle.
  (`pos` is the sign "+" color, not position.)
- A signed vector is cells or bars colored by sign, not by its role. The role color goes on the outline or bracket.
- Text in a caption has the same color as the drawn element it names (`<b class="k-q">query</b>`).
- In-canvas titles are `fg` (white). Only the named thing inside them gets a role color.
- UI colors (DOM only): `--accent` yellow (current pill, focus ring), `--step` blue (Next step), `--go` teal (Next lesson, home CTA).
- Greys: `--fg2` body text, `--mute` `#9aa3ad` DOM secondary text, `--dim` / `INK.C.mute` `#8a929c` small and canvas grey.

## 3. Type

DOM (CSS px, the same on every screen): caption `.say` 17 (15 on phones); caption head 14 caps; pills 15/600;
buttons 17/700; top-bar title 16/700; crumb 15; worked numbers 15–16 tabular. Minimum 14.

Canvas (`INK.T`, logical px before S): title 18/700 · label 16/700 · chip 16/650 · cell number 15/700 (14 when the slot
is < 58 wide) · sublabel / axis / note 14/500. Nothing below 14 logical px. Font: `INK.font(px, weight)` (system-ui).

## 4. Stage

- Draw in a logical frame, then scale by S: laptop 770x440, phone 390x530, phone landscape 770x514;
  `S = clamp(min(w / w1, h / h1), 1, 1.9)`; center the frame in the stage. Phones never scale below 1, so text ≥ 14 px.
- Fill the frame: the picture uses ≥ 70 % of its width or height. No half-empty stage.
- "toy numbers": `toyLabel(ctx, DPR, texts)`, top-right, 14 px grey, on every stage with made-up numbers. Use
  "real numbers" only for real model numbers. No other wording ("illustrative numbers", "new toy numbers…").
  When the stage is only part of the canvas, pass its corner: `toyLabel(ctx, DPR, texts, 'toy numbers', {right, top})`
  (canvas CSS px; the attention lesson's canvas also spans the top bar and the side dock).

## 5. Shapes (`draw.js`, all logical px)

| shape | call | look |
|---|---|---|
| number cell | `INK.cell(ctx, x, y, w, h, v, {outline, str, nums, alpha})` | square inset 2, radius 7, fill sign color α .18–.58 by abs(v)/1.5, 2 px outline white α .25 or role color, number white 15/700 when w ≥ 48 |
| token chip | `INK.chip(ctx, str, x, y, {w, color, on, ring, later, alpha, opaque})` | 36 tall, radius 10, fill white α .05, 1 px white α .2; `on` = followed token: fill α .18 + 2 px outline + text in `color` (q by default); `later` = dashed, grey; `opaque` = stage color under it, so lines behind stay hidden |
| label + sublabel | `INK.label(ctx, 'key', 'what it offers', x, y, INK.C.k)` | name 16/700 in role color, plain-English meaning 14/500 grey 19 px below |
| bar | `INK.bar(ctx, x, y, len, color, {h})` | 26 tall, radius 5, from an axis; negative `len` goes left; value label 15/700 beside it |
| wire (flow) | `INK.wire(ctx, x0, y0, x1, y1, {color, alpha})` | 2 px, filled head 8, white α .5 |
| vector arrow (geometry) | `INK.arrow(ctx, x0, y0, x1, y1, color)` | 4 px, head ≤ 15 |
| matrix bracket | `INK.bracket(ctx, x, y, w, h, color)` | [ ] 1.5 px, role color α .55, ears 7 |
| plain text | `INK.text(ctx, str, x, y, px, color, {align, weight, alpha, kind, sub, bg, fit})` | middle baseline; `sub` = subscript after it (W_Q, z₁, x_the), ≥ 14 px; `align` (left / center / right) covers text + subscript; `bg` = stage-color patch behind; `fit` = [x, y, w, h], drawn only if the box fits; returns the box or null |

Pages do not wrap `INK.text` for subscripts or fitting; a page wrapper is only for page logic (RoPE keeps labels clear of
arrows). Set `ctx.rec = (str, [x, y, w, h], px, kind) => …` once per canvas to record every INK text for the checks
(example: `lessons/multihead.html`, next to `let texts`). Other helpers: `INK.rgba`, `INK.fmt` (true minus "−"),
`INK.ease`, `INK.sign`, `INK.rr`.

## 6. Motion

- Easing: `INK.ease` (smoothstep) only.
- A beat: 1.5–6 s. One move: 0.4–1.2 s. Things move one after another (stagger 0.15–0.3 s), not all at once.
- After a beat ends nothing moves (no loops, no pulsing) until the learner presses something. Controls follow `controls-spec.md`.
- A number never changes while its element moves or grows. To change a number: fade the old one out (≤ 0.25 s), then fade
  the new one in. Never two numbers in one cell at once.
- Reduced motion: every beat shows its end state; Replay is disabled.

## 7. Captions

- One sentence, ≤ 20 words, class `.say`. One idea per beat.
- Keywords colored with the `k-*` class of what they name. Numbers in a caption are the numbers on screen.
- Plain words first; the formula, rounding and honesty notes go in "Why? · math".
- Rounded numbers that do not add up as shown get "≈" (or "rounded" in a heading), plus a note in "Why? · math"
  (kv-cache: weights 18% + … add to 99%, "weight, rounded").
- The caption card is as tall as the longest caption of the page, so the picture never jumps (`deskZones` does this).

## 8. Simplest picture

- One idea per beat; show only what that idea needs. Fade the rest to α ≤ .3 or remove it.
- Prefer the shared shapes over new ones. A new shape needs a reason no shared shape covers.
- Same thing, same shape and color on every page ("sat" is the same teal chip in the tour and in the lessons).
- Takeaways: one shared layout, `ui.css .take` (the page only places the section):
  ```html
  <section class="take" hidden><h2>Takeaways</h2><ol><li><span>…</span></li> …</ol>
    <figure class="fig">optional small recap picture, ≤ 200 px tall</figure>
    <div class="qz"><span>Question?</span><button>…</button><span class="fb"></span></div>   (optional, 44 px buttons)
    <div class="nav">optional links</div></section>
  ```
  Heading "Takeaways" (19/800, white), 3–5 numbered cards of ≤ 25 words with keyword colors, up to 880 px wide (two
  columns when there is room). Show and hide it with `hidden`. No other takeaway layouts, no page copies of these rules.

## 9. Apply to a page (phase-2 checklist)

1. Load the shared files: `<link rel="stylesheet" href="ui.css">`, `<script src="topics.js">`, `shell.js`, `draw.js`.
2. Shell markup as in `lessons/rope.html`: `body.shell`, `#top` crumb, `#chips`, `#stage`, `#cap` (`.head` + `#dots`,
   `#say`, `#formula`), `#bar` with `#back` `#play` `#next`. Laptop: `deskZones()`; middle button: `setMid()`.
3. Delete the page's own palette (`TEAL = …`, `C = {…}`), `ease`, `rr`, `rgba`; use `INK.C`, `INK.ease`, `INK.rr`, `INK.rgba`.
4. Replace own cell / chip / bar / arrow / bracket / label code with `INK.*`; set `ctx.rec` so the checks still see every text.
5. Stage: logical frame + S (section 4). Canvas text ≥ 14 logical px. Call `toyLabel()` with "toy numbers".
6. Colors: walk every beat; blue/red only for sign, role colors per section 2, in-canvas titles white, caption classes match.
7. Captions ≤ 20 words; head `STEP n/N · NAME`; extra notes into "Why? · math"; extra actions out of the thumb bar.
8. Motion: one easing, beat 1.5–6 s, nothing moves after the beat, numbers fade (never change while moving).
9. Screenshot every beat at 1440x900 and 390x844; compare side by side with `lessons/multihead.html`.
10. Run the page's check plus `shellcontrols.mjs`, `tour.mjs`, `homecheck.mjs` (in the shot folder); start
    `python3 -m http.server 8765` from `website/` in the same shell command.
