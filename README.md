# CLIFFHAVEN: LEVIATHAN LINE — 5 depth zones, 18 species, 6 rig upgrades, one leviathan before dawn

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/masadawasesa-cloud/cliffhaven-leviathan-line/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/masadawasesa-cloud/cliffhaven-leviathan-line/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A fishing game on [make.fun](https://make.fun/c/best-fishing-game-20261213-1200): a stone-capsule
harbour hung on a cliff face, a high cast platform, and open sea far below. The line is the physics
object — a spring whose tension you manage.

- **5 depth zones** (Z1 surface to Z5 hadal, 0–4000m): deeper waits longer (2–6s shallow, 6–12s
  deep), pays up to ×3, and snaps harder.
- **18 species**, priced by a printed formula: `$958 = 38kg x DEPTH 4.2 x RARE 3 x CLEAN-CATCH 2`.
- **The fight**: bobber wobble, an approaching shadow, 200ms of silence, then the dip — hook in
  250–400ms. Hold to reel, release to give line, keep tension in the green 60–80 band; red over
  85 kills the clean-catch bonus, over 100 three strikes snap the line (salvage still pays).
- **6 rig upgrades** at the Pasar Gantung hanging market, a species wall at Balai Catatan, crew
  Sari/Bimo/Raka calling the fight, 7 days against dawn — day 7 is the leviathan, fail-forward.

Play: serve `game/` statically (`node serve.ts`, then http://localhost:8080) — fully offline,
keyboard + mouse. Keys: 1–5 zone, hold/release SPACE cast, SPACE hook, hold reel, R cast again,
E shop/log, N next day, H help, P pause. Screenshots staged with `?shot=1..4`, Motion Gate demos
with `?demo=A|B|C|D`. Spec in `docs/SPEC.md`.
