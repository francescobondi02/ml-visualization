// The learning path, in order. Single source of truth for the home cards, the top bar,
// previous/next links and the "you'll see this later" hooks inside lessons.
// When a lesson ships, set its href: every card, nav link and hook on the site updates.
const TOPICS = [
  { id: 'tour',       title: 'The whole model: a tour',            blurb: 'Follow one sentence through a tiny GPT, from tokens to the next word.', href: 'map.html' },
  { id: 'tokens',     title: 'Tokens and embeddings',              blurb: 'How text becomes a list of vectors the model can compute with.' },
  { id: 'attention',  title: 'Self-attention',                     blurb: 'How each token decides which earlier tokens matter, and mixes them in.', href: 'lessons/attention.html' },
  { id: 'multihead',  title: 'Multi-head attention',               blurb: 'Several attention patterns in parallel, then combined.' },
  { id: 'position',   title: 'Positional encoding and RoPE',       blurb: 'How the model knows word order.' },
  { id: 'block',      title: 'Feed-forward, residuals, LayerNorm', blurb: 'The rest of a transformer block, and why the residual stream matters.' },
  { id: 'generation', title: 'Generating text',                    blurb: 'Greedy decoding, sampling and temperature, one token at a time.' },
  { id: 'training',   title: 'Training: loss and backprop',        blurb: 'How the weights learn from next-token prediction.' },
  { id: 'kv-cache',   title: 'KV cache',                           blurb: 'Why generation reuses past keys and values instead of recomputing them.' },
  { id: 'gqa-mla',    title: 'GQA and MLA',                        blurb: 'Making the KV cache smaller: shared heads and compressed latents.' },
  { id: 'moe',        title: 'Mixture of Experts',                 blurb: 'Many feed-forward experts, a router picks a few per token.' },
  { id: 'flash',      title: 'FlashAttention',                     blurb: 'The same attention, computed in tiles to save memory traffic.' },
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
