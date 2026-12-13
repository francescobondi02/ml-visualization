// The learning path, in order. Single source of truth for the home page, the top bar,
// previous/next links and the "you'll see this later" hooks inside lessons.
// When a lesson ships, set its href: every card, nav link and hook on the site updates.
// Chapters in order; the first is the base transformer (GPT-2 style), the rest go beyond it.
const CHAPTERS = [
  { id: 'base',      title: 'Transformer foundations',              blurb: 'Start with the big picture. Then understand one part at a time, in a GPT-style decoder.' },
  { id: 'positions', title: 'How models track token order',      blurb: 'A newer way to give attention the word order.' },
  { id: 'speed',     title: 'Faster, lighter attention',         blurb: 'Start with the KV cache, then shrink it and cut memory traffic.' },
  { id: 'scale',     title: 'More capacity with sparse experts', blurb: 'More parameters, while each token uses only a few of them.' },
];
// Topics in recommended order (chapter by chapter). size: 'big' (overview), 'deep' (core lesson) or 'short' (focused lesson);
// crumb = an optional top-bar chapter label; each foundation topic now has its own lesson.
// Unreleased lessons remain in their chapter without a clickable href.
// year = paper the idea comes from; fix = [base model limit, upgrade], labelled by fixLabels when it is not an upgrade.
const TOPICS = [
  { id: 'tour',       chapter: 'base', size: 'short', title: 'The transformer, at a glance', short: 'Overview', blurb: 'The big picture: text becomes vectors, transformer blocks build context, and the model predicts what comes next.', href: 'map.html' },
  { id: 'tokens',     chapter: 'base', size: 'deep', title: 'Tokens and embeddings', blurb: 'Split text into tokens, look up their IDs, and retrieve a learned vector. Follow the same token all the way through.', href: 'lessons/tokens.html' },
  { id: 'position-base', chapter: 'base', size: 'short', title: 'Giving tokens a position', blurb: 'Why token order matters, and how learned position vectors enter the model.' },
  { id: 'attention',  chapter: 'base', size: 'deep',  title: 'Self-attention',                     blurb: 'How each token weighs itself and earlier tokens, and mixes them in.', href: 'lessons/attention.html' },
  { id: 'multihead',  chapter: 'base', size: 'deep',  title: 'Multi-head attention', short: 'Multi-head',             blurb: 'Several attention patterns in parallel, then combined.', href: 'lessons/multihead.html' },
  { id: 'block',      chapter: 'base', size: 'deep',  title: 'Feed-forward and the residual stream', blurb: 'The rest of a transformer block, and why the residual stream matters.' },
  { id: 'generation', chapter: 'base', size: 'short', title: 'From vectors to predictions',                    blurb: 'Vocabulary scores, probabilities and token selection. Then start the next prediction.' },
  { id: 'training',   chapter: 'base', size: 'deep',  title: 'Training: loss and backprop',        blurb: 'How the weights learn from next-token prediction.' },
  { id: 'position',   chapter: 'positions', size: 'short', year: '2021 · RoFormer', title: 'RoPE: rotary positions', short: 'RoPE', blurb: 'Word order through rotation instead of added position vectors.', href: 'lessons/rope.html',
    fix: ['adds one learned vector per position, up to a fixed length', 'rotate queries and keys, so attention sees relative offsets'] },
  { id: 'kv-cache',   chapter: 'speed', size: 'short', title: 'KV cache', blurb: 'Generation reuses past keys and values. GPT-2 already did this; the next lessons shrink the cache.', href: 'lessons/kv-cache.html',
    fix: ['each new token recomputes every past key and value', 'compute each once and keep it in a cache'], fixLabels: ['Without caching:', 'With caching:'] },
  { id: 'gqa-mla',    chapter: 'speed', size: 'short', year: 'MQA 2019 · GQA 2023', title: 'GQA and MQA', blurb: 'A smaller KV cache: query heads share keys and values.', href: 'lessons/gqa.html',
    fix: ['every head caches its own keys and values', 'groups of heads share one set (GQA), or all heads share one (MQA)'] },
  { id: 'mla',        chapter: 'speed', size: 'short', year: '2024 · DeepSeek-V2', title: 'MLA: multi-head latent attention', blurb: 'A smaller KV cache: one compressed latent per token.',
    fix: ['cache still grows with heads × head size', 'cache one small compressed latent per token'] },
  { id: 'flash',      chapter: 'speed', size: 'short', year: '2022', title: 'FlashAttention',                blurb: 'The same attention, with less memory traffic.',
    fix: ['writes the full score matrix to slow GPU memory', 'process tiles on-chip, never writing the full score matrix'] },
  { id: 'moe',        chapter: 'scale', size: 'short', year: '2017 · sparse MoE layer', title: 'Mixture of Experts', blurb: 'More capacity for the same compute per token, plus a router to train.',
    fix: ['more parameters means more compute for every token', 'many feed-forward experts; a router sends each token to a few'] },
];

// Resolve hrefs relative to the site root (this file's folder), so any page depth works.
const SITE_ROOT = new URL('.', document.currentScript.src);
const topicUrl = t => t.href ? new URL(t.href, SITE_ROOT).href : null;
const topicById = id => TOPICS.find(t => t.id === id);
const chapterOf = id => CHAPTERS.find(c => c.id === topicById(id)?.chapter);
const crumbOf = id => topicById(id)?.crumb || chapterOf(id)?.title || ''; // the top bar's middle part: Home › crumb › title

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
