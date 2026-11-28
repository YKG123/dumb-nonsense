#!/bin/sh
# Rebuilds js/lib/trystero_nostr.js (vendored, committed) from the trystero npm package with esbuild.
# Needs a node_modules with trystero + esbuild, e.g. ~/paulmark/touhou poker/game (trystero 0.25.4).
#   NM=/path/to/node_modules sh tools/net/build_trystero.sh
set -e
cd "$(dirname "$0")/../.."
NM="${NM:-$HOME/paulmark/touhou poker/game/node_modules}"
V=$(node -p "require('$NM/trystero/package.json').version")
{ echo "// Trystero $V (MIT, github.com/dmotz/trystero), Nostr strategy, bundled by tools/net/build_trystero.sh. Do not edit."
  NODE_PATH="$NM" "$NM/.bin/esbuild" tools/net/trystero_entry.mjs --bundle --format=iife --minify --target=es2020 --log-level=warning --resolve-extensions=.mjs,.js; } > js/lib/trystero_nostr.js
echo "js/lib/trystero_nostr.js: $(wc -c < js/lib/trystero_nostr.js) bytes (trystero $V)"
