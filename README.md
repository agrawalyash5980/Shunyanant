# Shunyanant

**शून्य → अनंत · from zero to infinity.** Illustrated, interactive stories about mathematics, with drawings you can drag, play and break.

It is a plain static site with no build step: open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python3 -m http.server`).

## Publishing a new story

You only ever touch two files: the new story page and the story list. The home page, the library and the "Next story" links update themselves.

1. **Copy the template.** Copy `stories/_template.html` to `stories/<id>.html`, for example `stories/fractals.html`. Follow the numbered comments in it: set the title, `<body data-story="<id>">`, the hero colour and the accent colour, then write your chapters.
2. **Add it to the list.** Add one entry to `assets/js/stories.js`:

   ```js
   {
     id: 'fractals',                 // same as data-story in the page
     href: 'stories/fractals.html',
     title: 'Infinite coastlines',
     symbol: '∞',                    // shown on the generated cover
     blurb: 'One or two sentences for the library card.',
     theme: 'blue',                  // red | blue | yellow | ink | paper
     topics: ['geometry', 'nature'], // become filter buttons in the library
     chapters: 5,
     minutes: 10,
     published: '2027-01-15'         // the newest story is featured
   }
   ```

   Where you put the entry in the list sets the reading order for "Next story".
3. **Commit and push.** The story now appears as a new seed in the home page spiral and as a card in the library. It also becomes the "Next story" of the entry before it.

### Giving a story its own cover

Without a `cover` field a story gets a generated spirograph whose shape is seeded by its id. For a hand-drawn animated cover, add a function to the `C` object in `assets/js/covers.js`:

```js
fractals(c, W, H, t, k) {
  // c: 2D context, W×H: size in CSS pixels, t: seconds since start
  // k.fg, k.c1, k.c2: colours for the story's theme; k.small: true inside the home spiral
}
```

Then set `cover: 'fractals'` in the story's entry.

## How the site is put together

```
index.html                Home: the Shunyanant title and the story spiral
stories/
  index.html              Library: every story, with search and topic filters
  _template.html          Starting point for a new story
  pi.html  fourier.html  sunflower.html  e.html  primes.html
assets/
  css/common.css          Colours, type, layout; light and dark themes
  js/common.js            Helpers: canvas sizing, animation loop, theme colours, play buttons
  js/covers.js            Animated cover drawings, plus the generated spirograph
  js/stories.js           The story list: the only place stories are listed
  js/site.js              Builds the home spiral, the library and story navigation from that list
```

Pages load `common.js`, `covers.js`, `stories.js` and `site.js`, in that order.

### The home page spiral

Every story is a seed placed the way a sunflower places its seeds: seed *i* sits at radius *c*·√(*i* + *k₀*), turned by the golden angle (≈137.5°) from the one before. The spacing is recalculated to fit the screen, so the spiral looks right with one story or a hundred. The centre shows a line drawn by spinning circles that keeps changing between 0 (shunya) and ∞ (anant).

## Commit messages

This repository uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary in the imperative, under 72 characters>

<what changed and why, wrapped at 72 characters>
```

Types: `feat` (new story or feature), `fix`, `docs`, `style` (visual-only changes), `refactor`, `perf`, `chore`. Scopes: `home`, `library`, `stories`, `covers`, or a story id such as `pi`. Example: `feat(fractals): add the "Infinite coastlines" story`.
