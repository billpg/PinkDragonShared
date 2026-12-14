# 🐉 Pink Dragon Shared

Small, dependency-free client-side JS shared across Pink Dragon Games' individual
game sites (Wordloom, and soon Sod's Law and Sudoku). Each game pulls this in as a
git submodule rather than depending on it at runtime from another origin - every
game is a plain static site with no build step, and
[statichost.uk](https://statichost.uk) initializes git submodules automatically
before running a site's own `publish.sh`/`publish.py`, so the shared code ends up
served from the game's *own* domain. That sidesteps CORS entirely (statichost.uk
doesn't support setting custom response headers, so a cross-origin `import` of a
shared module was never an option) and means updating this repo never silently
changes a live game - each game's submodule pointer has to be bumped and
redeployed on purpose.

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

## 🔌 Using this in a game's repo

```bash
git submodule add https://github.com/billpg/PinkDragonShared.git path/to/shared
```

Then have the game's own build/publish step copy the needed file(s) from that
submodule into its published output, same as any other static asset.
