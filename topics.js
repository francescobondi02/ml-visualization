// The learning path, in order. Single source of truth for the home cards, the top bar,
// previous/next links and the "you'll see this later" hooks inside lessons.
// When a lesson ships, set its href: every card, nav link and hook on the site updates.
// part 1 = the base transformer (GPT-2 style); part 2 = upgrades on top, each fixing one limit of the base: fix = [base model limit, upgrade].
const TOPICS = [
  { id: 'tour',       part: 1, title: 'The whole model: a tour',            blurb: 'Follow one sentence through a tiny GPT, from tokens to the next token.', href: 'map.html' },
  { id: 'tokens',     part: 1, title: 'Tokens and embeddings',              blurb: 'How text becomes a list of vectors, with a learned vector for each position.' },
  { id: 'attention',  part: 1, title: 'Self-attention',                     blurb: 'How each token weighs itself and earlier tokens, and mixes them in.', href: 'lessons/attention.html' },
  { id: 'multihead',  part: 1, title: 'Multi-head attention',               blurb: 'Several attention patterns in parallel, then combined.', href: 'lessons/multihead.html' },
  { id: 'block',      part: 1, title: 'Feed-forward, residuals, LayerNorm', blurb: 'The rest of a transformer block, and why the residual stream matters.' },
  { id: 'generation', part: 1, title: 'Generating text',                    blurb: 'Greedy decoding, sampling and temperature, one token at a time.' },
  { id: 'training',   part: 1, title: 'Training: loss and backprop',        blurb: 'How the weights learn from next-token prediction.' },
  { id: 'kv-cache',   part: 2, title: 'KV cache',                           blurb: 'Faster generation: reuse past keys and values.', href: 'lessons/kv-cache.html',
    fix: ['without a cache, each new token recomputes every past key and value', 'compute each once and keep it in a cache'] },
  { id: 'position',   part: 2, title: 'RoPE: rotary positions',             blurb: 'Word order through rotation instead of added position vectors.', href: 'lessons/rope.html',
    fix: ['adds one learned vector per position, up to a fixed length', 'rotate queries and keys, so attention sees relative offsets'] },
  { id: 'gqa-mla',    part: 2, title: 'GQA, MQA and MLA',                   blurb: 'A smaller KV cache: shared heads and compressed latents.', href: 'lessons/gqa.html',
    fix: ['every head caches its own keys and values', 'heads share them (GQA, MQA) or cache one small latent (MLA)'] },
  { id: 'moe',        part: 2, title: 'Mixture of Experts',                 blurb: 'More capacity for the same compute per token.',
    fix: ['more parameters means more compute for every token', 'many feed-forward experts; a router sends each token to a few'] },
  { id: 'flash',      part: 2, title: 'FlashAttention',                     blurb: 'The same attention, with less memory traffic.',
    fix: ['writes the full score matrix to slow GPU memory', 'process tiles on-chip, never writing the full score matrix'] },
];

// Resolve hrefs relative to the site root (this file's folder), so any page depth works.
const SITE_ROOT = new URL('.', document.currentScript.src);
const topicUrl = t => t.href ? new URL(t.href, SITE_ROOT).href : null;
const topicById = id => TOPICS.find(t => t.id === id);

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
