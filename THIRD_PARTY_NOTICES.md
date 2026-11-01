# Third-party notices

## stackedlol/ascii-sharks

Source: https://github.com/stackedlol/ascii-sharks (main, retrieved 2026-10-30).

`src/scene/ocean/upstream/{math,world,species,renderer}.ts` derives from the original MIT-licensed source. The complete original copyright and license are retained in `src/scene/ocean/upstream/LICENSE`.

Sailing Log retains the species silhouettes, supersampled character outlines, swimming spine and steering simulation. Adaptations: flat #B9CFDE background (initially #98B5CA), glyph-only fish, three fixed illustration-derived inks per fish with user-requested saturation/contrast adjustments, finer grid, quieter schooling, explicit bounded array-index assertions for strict TypeScript. The application owns a separate local animation lifecycle.

## Visual references (no code copied)

- https://github.com/jiezi1234/character-ocean — calm character-ocean motion and translucent foreground material.
- https://github.com/d3/d3-hierarchy and https://gist.github.com/mbostock/4063530 — variable-radius circle-packing composition; no D3 dependency or algorithm code copied. Our manually art-directed positions leave wider gaps for swimming fish.

The user's fish illustration supplies color samples only; the image itself is not shipped. A copy of the MIT license is also distributed at `licenses/ascii-sharks.txt` in production builds.
