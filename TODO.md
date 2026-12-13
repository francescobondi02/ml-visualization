# ML Visualization: TODO

Live: https://francescobondi02.github.io/ml-visualization/ (repo: francescobondi02/ml-visualization, local: website/)

## Next
- [x] Site structure: home = topic picker (cards with mini animated preview, one-line summary, level; "coming soon" for future topics). Each topic opens its own view.
      Map becomes one topic ("The whole model — tour"); each lesson shows a small "where this sits in the model" link into the map.
      Same top bar everywhere: Home › Topic › Step, plus Previous/Next topic.
- [x] Map: make each component runnable on its own (Embedding, Attention, FFN, LayerNorm, Output), not only a full inference.
      Keep it intuitive: e.g. a "▶ Run this part" button in the part's panel that animates only that component's input → output.

- [x] Mobile: phone layouts for home, tour (vertical map, stacked focus views, sheets, compact landscape) and lesson.
- [x] Focus views for every part (incl. Tokens, Block wiring, ⊕), part-to-part walk.
- [x] Tour replaced by guided story (8 steps + per-step ⤢ Focus); 11 review findings fixed (Dec 8, 3af9062). Old map, per-part focus views and query-by-keyboard item dropped.
- [x] Deleted lab/ prototypes (f1c4357).
- [ ] Phone "game canvas" redesign (Dec 8): app-like look and feel on phones, the priority is a very polished mobile look. No real PWA work (no service worker or install flow). Step 1: prototype lab/game-attention.html; user tries it on a phone; then roll out.

- [ ] Restyle every Focus/view in the style of the step 6 softmax Focus (the simplest self-explanatory picture per concept; NOT a copied layout; no number tables). Rule in requirements.md.

## Later
- [ ] Next lesson in the step-by-step format (candidates: multi-head deeper, tokenization + embeddings, RoPE, FFN/MoE, KV cache/GQA/MLA, backprop).
- [ ] Very short landscape (~340px tall, e.g. Safari with toolbars): compact tour text may drop below 14px.
- [ ] Test on real devices (iOS Safari notch/safe areas, frame rate).
- [ ] Map numbers are hand-set demo scores; consider computing them from a tiny real model.

## From student reviews (round 3, not yet done)
- Laptop recap/takeaway screens (multihead, rope, kv-cache) leave large empty space.
- Single-reviewer requests in website review notes: student-merged-r3.md (session ad2ba9bd files/reviews): worked block end-to-end to "mat" logit; numeric exam exercise; batch grid fills; "sat" in two positions; label trained numbers.
- mlgrad asks explicit "Next beat" label and hidden Replay on static screens: conflicts with controls-spec.md; decide.
- Phone: attention "passes on" label dropped at 390 px; tour last step needs two button rows at 390 px.

## Style leftovers (after consistency review r16, score 8/10)
- Attention phone: caption head jumps ~50 px on step 8 (Multi-head); fitting it needs a multi-head step redesign.
- Tour desktop: probability card narrow, 71% bar only ~18 px with fixed 0-100% scale; "weights (sum to 100%)" label crosses FFN box.
- Tour phone: "Tokens" header close to chips.
- Phone landscape takeaways leave an empty right column.
