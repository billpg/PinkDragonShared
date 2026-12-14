import hashlib
from pathlib import Path

# statichost.uk (and most static hosts) serve every file with a long,
# immutable Cache-Control header, so a browser that's already fetched a
# file under a given URL will never re-fetch it after that file changes -
# see README.md ("Cache-busting on statichost.uk"). stamp_version() is how
# a game's own publish script fixes that for anything pulled in from this
# shared repo: put a placeholder token in a query string in the game's own
# HTML (e.g. "shared/stats.js?v=STATS_JS_VERSION"), then call this once per
# asset, after that asset has been decided on but before the HTML is
# published, to replace the token with a content hash of the real file.
#
# Hashes the asset's own bytes rather than reading this repo's commit SHA
# from git's internals: git itself isn't on PATH during statichost.uk's
# build (confirmed the hard way), so that would be fragile ground to build
# on, and a content hash only changes when the file's bytes actually do -
# a closer match for what the cache-busting is actually for.
def stamp_version(html_path, placeholder, asset_path):
    asset_hash = hashlib.md5(Path(asset_path).read_bytes()).hexdigest()[:10]
    html_path = Path(html_path)
    html = html_path.read_text(encoding="utf-8")
    stamped = html.replace(placeholder, asset_hash)
    assert stamped != html, f"placeholder {placeholder!r} not found in {html_path}"
    html_path.write_text(stamped, encoding="utf-8")
    print(f"Stamped {Path(asset_path).name}'s content hash into {html_path.name}")
