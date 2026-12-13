# Shunyanant

**शून्य → अनंत · from zero to infinity.** Illustrated, interactive stories about mathematics, with drawings you can drag, play and break.

It is a plain static site with no build step: open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python3 -m http.server`).

## Publishing a new story

You only ever touch two files: the new story page and the story list. The library and the "Next story" links update themselves, and the home page doesn't list stories, so it never needs changing.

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
3. **Commit and push.** The story now appears as a card in the library, and it becomes the "Next story" of the entry before it.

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
index.html                Home: the Shunyanant masthead and the zero-to-infinity spiral
stories/
  index.html              Library: every story, with search and topic filters
  _template.html          Starting point for a new story
  pi.html  fourier.html  sunflower.html  e.html  primes.html
assets/
  css/common.css          Colours, type, layout; light and dark themes
  js/common.js            Helpers: canvas sizing, animation loop, theme colours, play buttons
  js/covers.js            Animated cover drawings, plus the generated spirograph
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
