# Style guide

One look for every page: lessons, the tour (main view and Focus), and anything new.
The lesson shell (`ui.css` `.shell`, `shell.js`, section 6 "Controls") is the reference. Shared code:
`ui.css` (DOM tokens, `--*`), `draw.js` (canvas tokens and shapes, global `INK`, `toyLabel()`).

Surfaces. Each has one purpose; only the first four use the lesson shell:
- **Lesson step**: shell + beats (sections 1–8).
- **Tour overview** (`map.html`): shell, one beat per step, 8 steps that end on Pick with `Start lesson ›`. No Takeaways step.
- **Tour Close up**: a full-page shell over the tour, beats per step, same 8 pills.
- **Free play / Try it**: a lesson step whose picture the learner drives (sliders, taps). Shell and colors unchanged.
- **Takeaways**: the last lesson step, the shared `.take` region (section 8), no picture or caption card.
- **Home** (`index.html`): its own hierarchy (hero, route pills, cards). It shares tokens, pill geometry, the `--go`
  CTA and the stage color, but has no caption card, beats or thumb bar. Previews: see section 6.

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
also on deep links), stage, caption card (head, sentence), thumb bar 84 at the bottom. Caption card size, one rule:
- Phone portrait: the card is as tall as the page's tallest beat: caption (and any live slider caption) **plus that beat's
  controls** (slider, guess buttons, picker and its readout). Measure with `capH(w, says, beats)`; add the control row per
  beat (`lessons/rope.html`, `gqa.html` `portCap()`). No fixed card heights (no 212 / 276 constants). The rest goes to the picture.
- `capH()` measures the head with the longest step name, the most beats' dots plus the "›" step marker, and the Why?
  toggle, so a wrapping name never pushes the card. Stable per page: the outer card never moves between beats or steps.
- Laptop: `deskZones` sizes the card the same way (per page). Only the Try-it card may come and go: `deskCap()` then
  moves the caption by that card's height (picture recentres); nothing else resizes.
- Phone landscape: a fixed right column (caption over thumb bar); the caption scrolls inside its column if ever needed.
Phone landscape: pills move into the top bar, stage left, caption + thumb bar right (see multihead `layout()`).

"Why? · math" on phones, one pattern on every page: a toggle in the caption head, right after the beat dots
(`shell.js deskOff()` puts `#why` there; the label is "Why?" on narrow and landscape screens). It opens a box above the
card, over the bottom of the picture (landscape: left of the card, over the picture), and closes with the same toggle.
It is not modal. The worked numbers never sit in the card itself; controls a beat needs (slider, guess buttons) do.

Fixed rules:
- Top bar: `Home › chapter › Title`, plain links (no outlined pill). Chapter truncates first; the title never does.
- Progress = step pills + beat dots in the caption head. No progress bars.
- Caption head: `STEP n/N · NAME` + dots. Never "BEAT 1 OF 4". A name too long for one line with the dots and Why? takes
  the whole line; dots and Why? wrap onto a second line (`ui.css` `.head` wraps). Never ellipsize a name that fits a line.
- Thumb bar: exactly three buttons, in this order: `‹ Back` · middle (`❚❚ Pause` / `▶ Play` / `↺ Replay`) · `Next ›`.
  `shell.js` turns Next into neutral `Finish beat ›` while the beat plays or is paused, blue `Next step ›` on a finished
  last beat, and, at the end, the teal `Next lesson ›` link (another label: `<nav id="bar" data-end="Start lesson">`, as
  the tour; after the last lesson: `All lessons ›`). Under 480 px the end bar shows Back as an icon-only `‹` (aria-label
  "Back"). No other buttons in the bar.
- Extra actions (Focus, deeper-lesson link, Generate) go in the "Why? · math" row on laptop and as the last line of the
  caption card on phone. Never in the thumb bar.

### The tour (map.html) on this anatomy

| tour part | becomes |
|---|---|
| top bar "Home" pill + "› a tour" + "illustrative numbers" | `Home › Introduction › The whole model: a tour` (`crumb` in `topics.js`, read with `crumbOf()`), ⌖ hidden, ✕ to home |
| 8 blue progress bars | 8 step pills: Big picture, Tokens, Vectors, Blocks, Attention, Feed-forward, Probabilities, Pick |
| "4 · INSIDE A BLOCK: ATTENTION" | caption head `STEP 5/8 · ATTENTION` (one dot: the main view has one beat per step) |
| Focus · Back · Replay · Next step | thumb bar `‹ Back · ↺ Replay · Next step ›`; `⤢ Close up` + "Lesson: Self-attention ›" in the Why? row (narrow phones: "Self-attention ›") |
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
- UI colors (DOM only): `--accent` yellow (current pill, focus ring, selected control), `--step` blue (Next step), `--go`
  teal (Next lesson, home CTA). These are UI states, not roles: a yellow pill is not a "weight".
- When roles meet, the current role wins: a predicted token is `out` yellow; once it is fed back as the new query it turns
  `q` teal. The token we follow is teal; the chosen / sampled output is yellow, greedy or not.
- Weights, scores and probabilities stay yellow inside head series: heads (pink / green) go only on head labels, group
  outlines, brackets and tracks, never on the weight bar or its number.
- A signed score may fill by sign (blue / red); its label stays yellow. An aggregate "other" probability is a yellow
  outline or hatch (it is still probability mass), not grey. Normalization and the old state are white / grey; the
  result is yellow; signed activations use `pos` / `neg`.
- Other shared classes: `k-emb` (embedding, teal as the token), `k-ln` (LayerNorm, violet), `k-ffn` (feed-forward, teal).
  Use them only for those named parts; prefer white for an operation that has no role.
- Greys: `--fg2` body text, `--mute` `#9aa3ad` DOM secondary text, `--dim` / `INK.C.mute` `#8a929c` small and canvas grey.

## 3. Type

DOM (CSS px, the same on every screen): caption `.say` = `--fs-say`: 17, 15 on phones (≤ 600 wide or ≤ 500 tall; no page
overrides it); caption head 14 caps; pills 15/600; buttons 17/700; top-bar title 16/700; crumb 15; worked numbers 15–16
tabular; takeaway text and quiz 15, subscripts and MathML 14. Minimum 14.
Approved compact actions: `Next step ›` and `Finish beat ›` 15 (16 on laptop); the narrow end link 14 on two lines.
Sizes are rendered px: a label that is scaled during an animation (tour chips separating) fades in only once ≥ 14.

Canvas (`INK.T`, logical px before S): title 18/700 · label 16/700 · chip 16/650 · cell number 15/700 (14 when the slot
is < 58 wide) · sublabel / axis / note 14/500. Nothing below 14 logical px. Font: `INK.font(px, weight)` (system-ui).

## 4. Stage

- Draw in a logical frame, then scale by S: laptop 770x440, phone 390x530, phone landscape 770x514;
  `S = clamp(min(w / w1, h / h1), 1, 1.9)`; center the frame in the stage. Phones never scale below 1, so text ≥ 14 px.
- The stage zone is what the shell leaves; the logical frame is the most it scales to. When the zone is shorter than the
  frame, draw in the smaller logical height (`SH = min(h / S, h1)`), never clip. Keep ≥ 12 logical px gutters.
- Fill the frame: the drawn marks' bounding box spans ≥ 70 % of the frame's width or height. No half-empty stage; for
  a sparse reveal enlarge the mark or axis range, not empty boxes or text.
- "toy numbers": `toyLabel(ctx, DPR, texts)`, top-right, 14 px grey, on every stage with made-up numbers. Use
  "real numbers" only for real model numbers: real tokenizer IDs, configuration-derived counts and memory (GPT-2, Llama).
  No other wording ("illustrative numbers", "new toy numbers…"). Mixed views label each panel. Free play and numeric
  recap pictures that show made-up numerals get "toy numbers" too; decorative miniatures without numerals do not.
  When the stage is only part of the canvas, pass its corner: `toyLabel(ctx, DPR, texts, 'toy numbers', {right, top})`
  (canvas CSS px; the attention lesson's canvas also spans the top bar and the side dock).

## 5. Shapes (`draw.js`, all logical px)

| shape | call | look |
|---|---|---|
| number cell | `INK.cell(ctx, x, y, w, h, v, {outline, str, nums, alpha})` | square inset 2, radius 7, fill sign color α .18–.58 by abs(v)/1.5, 2 px outline white α .25 or role color; number white: none below 48 wide, 14/700 at 48–57, 15/700 at 58+ |
| token chip | `INK.chip(ctx, str, x, y, {w, color, on, ring, later, alpha, opaque})` | 36 tall, radius 10, fill white α .05, 1 px white α .2; `on` = followed token: fill α .18 + 2 px outline + text in `color` (q by default); `later` = dashed, grey; `opaque` = stage color under it, so lines behind stay hidden |
| label + sublabel | `INK.label(ctx, 'key', 'what it offers', x, y, INK.C.k)` | name 16/700 in role color, plain-English meaning 14/500 grey 19 px below |
| bar | `INK.bar(ctx, x, y, len, color, {h})` | 26 tall, radius 5; negative `len` goes left. Draws the shape only: the caller draws the axis and the value label (15/700, or 14 in tight rows) beside it, in the bar's color |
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
- After a beat ends nothing moves (no loops, no pulsing) until the learner presses something. Controls: below.
- Scope: canvas positions and opacity use `INK.ease`. CSS UI feedback (button press, popover open, focus) may use short
  CSS transitions; physical paths (an arrow turning) ease along the path, same timing rules.
- Direct edits (slider, tap, typing) update the picture at once, numbers included: no fade, no beat timing.
- Home previews: show the readable hold frame; at most one reveal when a preview first enters view, then hold. Replay
  only on an explicit press. Reduced motion: hold frame at once.
- A number never changes while its element moves or grows. To change a number: fade the old one out (≤ 0.25 s), then fade
  the new one in. Never two numbers in one cell at once.
- Reduced motion: every beat shows its end state; Replay is disabled. If the preference turns on mid-beat, jump to the end.

Controls (every lesson, tour overview and Close up):
- Arriving at a beat plays it once, then it holds. Back shows the previous beat finished and still.
- Middle: `❚❚ Pause` while playing, `▶ Play` when paused (resumes), `↺ Replay` when finished (this beat from its start),
  greyed `↺ Replay` on a static beat or under reduced motion. Pages call `setMid()`; never "Next beat" in the middle.
- Right: `Finish beat ›` (neutral) while the beat plays or is paused: one press shows its end, no advance. Then `Next ›`
  (next beat), blue `Next step ›` with a dashed target pill (finished last beat), teal `Next lesson ›` at the end (a link:
  it always advances, also during the last beat). Visible text and accessible name match.
- Lessons expose beats via `#dots` (`i.on` = current) and pills with `aria-current`; `shell.js` reads them and the middle
  button's label, so pages need no code for the right button.

## 7. Captions

- One sentence, ≤ 20 words, class `.say`. One idea per beat. Only `.say` counts: stage labels, Try-it instructions
  and rounding headings do not, but stay short.
- Keywords colored with the `k-*` class of what they name. Numbers in a caption are the numbers on screen.
- Plain words first; the formula, rounding, honesty notes (for example "real softmax") and navigation hints go in "Why? · math".
- Weights on the stage are yellow percents; the worked numbers in "Why? · math" use the decimal factors (0.77 × …).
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
  Placement: one top-anchored scroll region from under the pills to above the thumb bar, full width (phone landscape:
  the picture's zone). The caption card goes on this step (`#cap.gone`: invisible, still read by screen readers); quiz
  feedback sits inside `.take`, never in a caption. Optional `.nav` links only go back (`← previous`); the thumb bar alone
  leads to the next lesson.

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
