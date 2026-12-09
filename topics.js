// The learning path, in order. Single source of truth for the home page, the top bar,
// previous/next links and the "you'll see this later" hooks inside lessons.
// When a lesson ships, set its href: every card, nav link and hook on the site updates.
// Chapters in order; the first is the base transformer (GPT-2 style), the rest are upgrades on top.
const CHAPTERS = [
  { id: 'base',      title: 'The base transformer',        blurb: 'One complete GPT-2-style model, piece by piece.' },
  { id: 'positions', title: 'Positions',                   blurb: 'A better way to tell the model the word order.' },
  { id: 'speed',     title: 'Faster, lighter attention',   blurb: 'Generate faster and fit longer texts in memory.' },
  { id: 'scale',     title: 'Bigger models, same compute', blurb: 'More parameters without more work per token.' },
];
// Topics in recommended order (chapter by chapter). size: 'big' (the tour), 'deep' (core lesson) or 'short' (one narrow idea);
// mins = rough reading time of a shipped lesson; year = when the idea appeared; fix = [base model limit, upgrade].
const TOPICS = [
  { id: 'tour',       chapter: 'base', size: 'big',   mins: 20, title: 'The whole model: a tour',            blurb: 'Follow one sentence through a tiny GPT, from tokens to the next token.', href: 'map.html' },
  { id: 'tokens',     chapter: 'base', size: 'short',           title: 'Tokens and embeddings',              blurb: 'How text becomes a list of vectors, with a learned vector for each position.' },
  { id: 'attention',  chapter: 'base', size: 'deep',  mins: 15, title: 'Self-attention',                     blurb: 'How each token weighs itself and earlier tokens, and mixes them in.', href: 'lessons/attention.html' },
  { id: 'multihead',  chapter: 'base', size: 'deep',  mins: 8,  title: 'Multi-head attention',               blurb: 'Several attention patterns in parallel, then combined.', href: 'lessons/multihead.html' },
  { id: 'block',      chapter: 'base', size: 'deep',            title: 'Feed-forward, residuals, LayerNorm', blurb: 'The rest of a transformer block, and why the residual stream matters.' },
  { id: 'generation', chapter: 'base', size: 'short',           title: 'Generating text',                    blurb: 'Greedy decoding, sampling and temperature, one token at a time.' },
  { id: 'training',   chapter: 'base', size: 'deep',            title: 'Training: loss and backprop',        blurb: 'How the weights learn from next-token prediction.' },
  { id: 'position',   chapter: 'positions', size: 'short', mins: 6, year: '2021', title: 'RoPE: rotary positions', blurb: 'Word order through rotation instead of added position vectors.', href: 'lessons/rope.html',
    fix: ['adds one learned vector per position, up to a fixed length', 'rotate queries and keys, so attention sees relative offsets'] },
  { id: 'kv-cache',   chapter: 'speed', size: 'short', mins: 6, title: 'KV cache',                     blurb: 'Faster generation: reuse past keys and values.', href: 'lessons/kv-cache.html',
    fix: ['without a cache, each new token recomputes every past key and value', 'compute each once and keep it in a cache'] },
  { id: 'gqa-mla',    chapter: 'speed', size: 'short', mins: 6, year: '2019–2024', title: 'GQA, MQA and MLA', blurb: 'A smaller KV cache: shared heads and compressed latents.', href: 'lessons/gqa.html',
    fix: ['every head caches its own keys and values', 'heads share them (GQA, MQA) or cache one small latent (MLA)'] },
  { id: 'flash',      chapter: 'speed', size: 'short', year: '2022', title: 'FlashAttention',                blurb: 'The same attention, with less memory traffic.',
    fix: ['writes the full score matrix to slow GPU memory', 'process tiles on-chip, never writing the full score matrix'] },
  { id: 'moe',        chapter: 'scale', size: 'short', year: '2017', title: 'Mixture of Experts',            blurb: 'More capacity for the same compute per token.',
    fix: ['more parameters means more compute for every token', 'many feed-forward experts; a router sends each token to a few'] },
];

// Resolve hrefs relative to the site root (this file's folder), so any page depth works.
const SITE_ROOT = new URL('.', document.currentScript.src);
const topicUrl = t => t.href ? new URL(t.href, SITE_ROOT).href : null;
const topicById = id => TOPICS.find(t => t.id === id);
const chapterOf = id => CHAPTERS.find(c => c.id === topicById(id)?.chapter);

// <span data-topic="kv-cache">KV cache</span> becomes a link once that lesson exists, else gets a "coming later" tag.
function linkTopics(root = document) {
  root.querySelectorAll('[data-topic]').forEach(e => {
    const t = topicById(e.dataset.topic), url = t && topicUrl(t);
    if (!t || e.dataset.linked) return;
    e.dataset.linked = 1;
    if (url) { const a = document.createElement('a'); a.href = url; a.className = e.className; a.append(...e.childNodes); e.replaceWith(a); }
    else e.insertAdjacentHTML('beforeend', ' <small class="soon">(coming later)</small>');
  });
}

// Previous/next available topics around `id` along the path.
function topicNeighbors(id) {
  const i = TOPICS.findIndex(t => t.id === id), live = t => t.href;
  return { prev: TOPICS.slice(0, i).reverse().find(live), next: TOPICS.slice(i + 1).find(live), upcoming: TOPICS.slice(i + 1).find(t => !t.href) };
}
