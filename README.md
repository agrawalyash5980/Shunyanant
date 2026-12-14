# Shunyanant

**शून्य → अनंत · from zero to infinity.** Illustrated, interactive stories about mathematics, with drawings you can drag, play and break.

It is a plain static site with no build step: open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python3 -m http.server`).

## Adding a story

A story needs three things: its page in `stories/<id>.html` with `<body data-story="<id>">`, a cover drawer in `assets/js/covers.js`, and one entry in `assets/js/stories.js`. The library and the "Next story" links are built from that list, and the home page doesn't list stories.

## How the site is put together

```
index.html                Home: the Shunyanant masthead and the zero-to-infinity spiral
stories/
  index.html              Library: every story, with search and topic filters
  pi.html  fourier.html  sunflower.html  e.html  primes.html
assets/
  css/common.css          Colours, type, layout; light and dark themes
  js/common.js            Helpers: canvas sizing, animation loop, theme colours, play buttons
  js/covers.js            Animated cover drawings for each story
  js/home.js              The home page spiral
  js/stories.js           The story list: the only place stories are listed
  js/site.js              Builds the library and story navigation from that list
```

Story pages and the library load `common.js`, `covers.js`, `stories.js` and `site.js`, in that order. The home page loads only `common.js` and `home.js`.

### The home page spiral

The home page lays the numbers from 0 towards ∞ along a logarithmic spiral. A number *x* sits at turn log₁₀ *x*, so every turn is ten times bigger than the last and 1, 10, 100 … all point straight up. Its distance from the centre grows by a fixed factor per turn, so the numbers you have passed wind into the zero at the centre while bigger ones arrive from the edge. Landmarks such as π, 1729, Avogadro's number and a googol are listed in the `LM` array in `assets/js/home.js`; add one with its value, label and a short note.

## Commit messages

This repository uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary in the imperative, under 72 characters>

<what changed and why, wrapped at 72 characters>
```

Types: `feat` (new story or feature), `fix`, `docs`, `style` (visual-only changes), `refactor`, `perf`, `chore`. Scopes: `home`, `library`, `stories`, `covers`, or a story id such as `pi`. Example: `feat(fractals): add the "Infinite coastlines" story`.
