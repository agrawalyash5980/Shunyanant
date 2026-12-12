# Shunyanant

**शून्य → अनंत · from zero to infinity.** Illustrated, interactive stories about mathematics, with drawings you can drag, play and break.

## Site structure

```
index.html              Home: the Shunyanant title, a live drawing, and a link to the stories
stories/
  index.html            Library: pick a story
  pi.html               Chasing π
  fourier.html          Drawing with circles
  sunflower.html        The most irrational number (φ and sunflowers)
  e.html                The bank that paid too much (e)
  primes.html           The atoms of arithmetic (primes)
assets/
  css/common.css        Shared colours, type and layout
  js/common.js          Shared helpers: canvas sizing, animation loop, theme
  js/covers.js          Animated cover drawings used on the home, library and story pages
```

It is a plain static site with no build step: open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python3 -m http.server`).

## Adding a story

1. Copy one of the files in `stories/` as a starting point. It already links `../assets/css/common.css` and the two scripts.
2. Add a card for it in `stories/index.html`.
3. To give it an animated cover, add a drawing function to `C` in `assets/js/covers.js` and use `data-cover="yourname"`.
