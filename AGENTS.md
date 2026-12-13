# Project instructions

Use the `caveman` skill at full intensity in conversation. Preserve clarity and technical accuracy. Write normal prose in code, documentation, and learner-facing content.

## Mandatory token and vector convention

Follow the representation rules in [STYLE.md](STYLE.md), section “Required token and vector representation,” in every lesson and future addition.

- Text tokens use word pills. Token identity labels and selectors are not vector states.
- Token embeddings and projected vectors use bracketed component cells, with their token identity or mathematical role outside the cells.
- Attention-mixed outputs gain the green context frame and **Context added** badge. Retain that indicator through subsequent FFN, residual, joining, and output stages.
- Projection, positional encoding, RoPE rotation, and caching do not by themselves add context. Do not falsely mark Q/K/V or cache entries as newly contextualized by those operations.
- Dense matrices keep one vector per row (or column after transposition), with external identity labels. A shared context badge may label a set of individually framed contextual rows.
- Use the shared `INK` representation helpers in `draw.js`. Do not invent alternate word-in-vector pills or local context-marker styles.
- When applying this convention, preserve existing animation paths, timing, sequencing, controls, computations, and vector widths. Change representation only unless the user explicitly requests animation work.
