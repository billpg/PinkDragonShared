# 🐉 Pink Dragon Shared

Small, dependency-free client-side JS shared across Pink Dragon Games' individual
game sites (Wordloom and Sod's Law, and soon Sudoku). Each game pulls this in as a
git submodule rather than depending on it at runtime from another origin - every
game is a plain static site with no build step, and
[statichost.uk](https://statichost.uk) initializes git submodules automatically
before running a site's own `publish.sh`/`publish.py`, so the shared code ends up
served from the game's *own* domain. That sidesteps CORS entirely (statichost.uk
doesn't support setting custom response headers, so a cross-origin `import` of a
shared module was never an option) and means updating this repo never silently
changes a live game - each game's submodule pointer has to be bumped and
redeployed on purpose.

This repo is public, even though every other Pink Dragon Games repo is private:
statichost.uk initializes submodules with a plain anonymous `git clone`, with no
credentials carried over from whatever lets it clone the game's own (private)
repo, so a private submodule fails every build with
`fatal: could not read Username for 'https://github.com'`. There's nothing lost
by this being public - every file here already ships verbatim to any visitor's
browser on every game that uses it.

See [billpg/PinkDragonGames](https://github.com/billpg/PinkDragonGames) for the
backend API this talks to.

## 📄 Files

- **`stats.js`** - reports a completion and reads back a day's running stats, via
  the API's `/api/games/{gameId}/completions` endpoints. A plain classic script
  (not an ES module), so a game just adds
  `<script src="shared/stats.js"></script>` with no import wiring, and calls
  `PinkDragonShared.submitCompletion(gameId, date, seconds, moves)` or
  `PinkDragonShared.getStats(gameId, date)`. Both resolve to `null` on any
  failure (offline, the service down, a bad response) rather than throwing -
  a stats outage should never affect the game itself.
- **`dragon.js`** - a small flying pink dragon for a game's title bar, linking
  to play.pinkdragongames.com. The game positions an empty element wherever it
  has room, then calls `PinkDragonShared.flyingDragon(element)` (optionally with
  `{driftX, driftY}`, how far in pixels it may wander; 12 and 5 by default). The
  script adds its own CSS once and uses only `pd-`-prefixed class names, so it
  won't clash with the game's styles. It keeps still for players who ask for
  reduced motion.
- **`owl.js`** - billpg's owl seal: a small 🦉 fixed in the bottom-right corner of
  the screen, linking to billpg.com in a new tab. A game just adds
  `<script src="shared/owl.js"></script>` and calls `PinkDragonShared.owlSeal()`;
  there's no element to position, and calling it twice still adds only one owl.
  Semi-transparent until hovered, clear of phone notches and home bars, with a
  44px tap target. Same `pd-` prefixed CSS convention as `dragon.js`.
- **`cachebust.py`** - a game's own publish script imports this (see below) to
  fix the stale-cache problem described under "Cache-busting on statichost.uk".

## 🔌 Using this in a game's repo

```bash
git submodule add https://github.com/billpg/PinkDragonShared.git path/to/shared
```

Then have the game's own build/publish step copy the needed file(s) from that
submodule into its published output, same as any other static asset.

## 🧊 Cache-busting on statichost.uk

If the game is hosted on `statichost.uk` (as most Pink Dragon Games are), any JS
pulled in from here needs a version tag on its URL, because this host returns
every non-HTML file with a one-year immutable cache header - without that, a
returning player's browser would never re-fetch a changed file after this
submodule is updated.

`cachebust.py`'s `stamp_version(html_path, placeholder, asset_path)` handles
this: put a placeholder token in a query string in the game's own HTML (e.g.
`shared/stats.js?v=STATS_JS_VERSION`), then call it once per asset, from the
game's own publish script, after copying that asset into the published output
but before that script finishes:

```python
import sys
sys.path.insert(0, "path/to/shared")  # wherever this submodule lives in the game's repo
from cachebust import stamp_version

stamp_version("./public/index.html", "STATS_JS_VERSION", "./path/to/shared/stats.js")
```

It replaces the placeholder with a content hash of `asset_path`'s bytes (not
this repo's commit SHA - git itself isn't on PATH during statichost.uk's build,
so reading git's internal state there would be fragile ground to build on, and
a content hash only changes when the file's bytes actually do), and raises if
the placeholder isn't found, so a typo fails the build loudly rather than
shipping a URL nobody's browser ever re-fetches.


