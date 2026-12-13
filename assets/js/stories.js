/*
  Shunyanant story list: the single source of truth.

  To publish a story, add one entry below. The home page spiral, the
  story library and every story's "Next story" link are built from this
  list, so no other page needs editing.

  Fields
    id         short unique name; must match <body data-story="..."> in the story page
    href       path to the page from the site root
    title      full title, shown on cards and in the story's top bar
    symbol     one or two characters that stand for the story (used on generated covers)
    blurb      one or two sentences for the library card
    theme      card colour: red | blue | yellow | ink | paper
    cover      name of a hand-drawn cover in assets/js/covers.js; leave out to get
               a generated spirograph cover
    topics     a few lowercase words; they become the library's filter buttons
    chapters   number of chapters
    minutes    rough reading time
    published  date first published, YYYY-MM-DD (newest story is featured)

  The order of this list is the reading order used by "Next story".
*/
window.SHUNYANANT_STORIES = [
  {
    id: 'pi',
    href: 'stories/pi.html',
    title: 'Chasing π',
    symbol: 'π',
    blurb: 'Four thousand years of people trying to pin down one number, from wheels and polygons to darts, infinite sums and 300 trillion digits.',
    theme: 'red',
    cover: 'pi',
    topics: ['geometry', 'history', 'infinite sums'],
    chapters: 7,
    minutes: 15,
    published: '2026-12-12'
  },
  {
    id: 'fourier',
    href: 'stories/fourier.html',
    title: 'Drawing with circles',
    symbol: '∑',
    blurb: 'How spinning wheels stacked on spinning wheels can draw anything at all, even a doodle you make yourself.',
    theme: 'blue',
    cover: 'fourier',
    topics: ['waves', 'geometry', 'history'],
    chapters: 5,
    minutes: 10,
    published: '2026-12-12'
  },
  {
    id: 'sunflower',
    href: 'stories/sunflower.html',
    title: 'The most irrational number',
    symbol: 'φ',
    blurb: "Rabbits, ratios and a sunflower's packing problem, and why the answer is a number that refuses to be a fraction.",
    theme: 'yellow',
    cover: 'sunflower',
    topics: ['nature', 'number theory', 'sequences'],
    chapters: 5,
    minutes: 10,
    published: '2026-12-12'
  },
  {
    id: 'e',
    href: 'stories/e.html',
    title: 'The bank that paid too much',
    symbol: 'e',
    blurb: 'A 17th-century question about interest uncovers e, the number behind growth, chance and lost hats.',
    theme: 'ink',
    cover: 'e',
    topics: ['growth', 'probability', 'calculus'],
    chapters: 5,
    minutes: 12,
    published: '2026-12-12'
  },
  {
    id: 'primes',
    href: 'stories/primes.html',
    title: 'The atoms of arithmetic',
    symbol: 'p',
    blurb: 'Primes look random one at a time. Laid out on spirals, they show stripes, curves and rays that come straight from π.',
    theme: 'paper',
    cover: 'primes',
    topics: ['number theory', 'patterns', 'history'],
    chapters: 5,
    minutes: 12,
    published: '2026-12-12'
  }
];
