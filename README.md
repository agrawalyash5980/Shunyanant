# Shunyanant

**शून्य → अनंत · from zero to infinity.** Illustrated, interactive stories about mathematics, with drawings you can drag, play and break.

It is a plain static site with no build step: open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python3 -m http.server`).

## Adding a story

A story needs three things: its page in `stories/<id>.html` with `<body data-story="<id>">`, a cover drawer in `assets/js/covers.js`, and one entry in `assets/js/stories.js`. The library and the "Next story" links are built from that list, and the home page doesn't list stories.

## How the site is put together

```
index.html                Home: the living letters and the dive into the number line
stories/
  index.html              Library: every story, with search and topic filters
  pi.html  fourier.html  sunflower.html  e.html  primes.html
assets/
  css/common.css          Colours, type, layout; light and dark themes
  js/common.js            Helpers: canvas sizing, animation loop, theme colours, play buttons
  js/covers.js            Animated cover drawings for each story
  js/home.js              The home page: living letters and the number-line dive
  js/stories.js           The story list: the only place stories are listed
  js/site.js              Builds the library and story navigation from that list
```

Story pages and the library load `common.js`, `covers.js`, `stories.js` and `site.js`, in that order. The home page loads only `common.js` and `home.js`.

### The home page

The home page has its own look and doesn't load the shared stylesheet or the story list. `assets/js/home.js` draws two things:

- **Living letters.** Each letter of SHUNYANANT is drawn from a real curve: a sine wave, a parabola, a logistic curve, a bell curve, a catenary and so on. Dragging a letter changes the curve's parameter and shows its equation; a damped spring pulls it back. The letters are defined in the `DEF` table.
- **The dive.** Scrolling zooms into the number line toward π, from a view 10 wide to one 10⁻¹² wide. Dots above the line are the simplest fractions in view, ordered by denominator, with simpler fractions drawn taller (Thomae's function). Captions are the `.cap` paragraphs in `index.html`; each `data-at` is the depth (log₁₀ of the view width) where it appears.

## Commit messages

This repository uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary in the imperative, under 72 characters>

<what changed and why, wrapped at 72 characters>
```

Types: `feat` (new story or feature), `fix`, `docs`, `style` (visual-only changes), `refactor`, `perf`, `chore`. Scopes: `home`, `library`, `stories`, `covers`, or a story id such as `pi`. Example: `feat(fractals): add the "Infinite coastlines" story`.
