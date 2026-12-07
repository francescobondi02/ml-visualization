# ML Visualization

A free, visual and interactive way to learn how transformers work.

Live site: https://francescobondi02.github.io/ml-visualization/

- **Map** (`index.html`): a zoomable map of a small GPT-style model. Click any part to look inside, run inference step by step, and play with prompts and sampling temperature.
- **Lessons** (`lessons/`): each lesson has three parts:
  - **Watch**: an animated explanation you can play, pause and scrub.
  - **Play**: a live sandbox where every number recomputes as you change things.
  - **Takeaways**: key ideas and a short quiz.

Available lessons:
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
