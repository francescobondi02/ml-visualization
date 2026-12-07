# ML Visualization

A free, visual and interactive way to learn how transformers work.

Live site: https://francescobondi02.github.io/ml-visualization/

- **Home** (`index.html`): the learning path as a trail of topic cards, from the whole model down to modern tricks. Open any card that is ready; the rest say "Coming later".
- **Tour** (`map.html`): a zoomable map of a small GPT-style model. Click any part to look inside, run inference step by step, and play with prompts and sampling temperature.
- **Lessons** (`lessons/`): one page per topic. Each lesson goes step by step: a short animation, a caption and one small "Try it" control per step, then free play and takeaways with a short quiz. Lessons link to the previous and next topic and to where the topic sits in the tour.
- **Topic list** (`topics.js`): the ordered learning path. Set a topic's `href` when its lesson ships, and every card, nav link and in-lesson mention updates.

Live pages:
- [Home](https://francescobondi02.github.io/ml-visualization/)
- [The whole model: a tour](https://francescobondi02.github.io/ml-visualization/map.html)
- [Self-attention](https://francescobondi02.github.io/ml-visualization/lessons/attention.html)

Everything runs in the browser: plain HTML, CSS and JavaScript, no build step, no tracking, no login.

## Run locally

```sh
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/.

## License

- Code: [MIT](LICENSE)
- Lesson content: [CC BY 4.0](LICENSE-CONTENT)
