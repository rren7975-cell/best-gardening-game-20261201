# Sproutwood Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/rren7975-cell/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/rren7975-cell/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

[Best Gardening Game — make.fun bounty](https://make.fun/c/best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser
from its own static files. Grow a garden through four seasons: plant seeds,
water every day, hoe weeds, chase off aphids, harvest at the right moment,
and sell at the market.

## How to play

- **Plant** — pick a seed in the Seed Pouch, click a plot (key `1`).
- **Water** — the watering can (key `2`). Crops only grow while the soil is
  damp; moisture carries over between days, and rain waters everything.
- **Tend** — hoe weeds (key `3`), feed crops (key `4`), net aphids (key `5`).
- **Harvest** — ripe crops glow gold; pick them with the hand (key `6`),
  then sell the basket or deliver Market Board orders for bonuses.
- **Seasons** — 8 crops, each with its own season. Out-of-season crops grow
  half as fast and yield less, so plant what the season rewards. The season
  calendar at the top shows all 7 days of the current season.
- **Grow** — spend coins in the Shop (`B`) on more beds, a brass watering
  can, a sprinkler, a scarecrow, fertiliser and ladybirds.
- **End Day** — `Space` advances to the next morning. Progress saves
  automatically in the browser.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` + `game/style.css` — the page and its styles.
- `game/src/config.js` — crops, seasons, tools, shop and tuning.
- `game/src/state.js` — game state, save / load.
- `game/src/world.js` — planting, growth, water, weeds, pests, market.
- `game/src/input.js` — mouse / keyboard hit regions.
- `game/src/audio.js` — WebAudio synth sound effects (no audio files).
- `game/src/render.js` — all canvas drawing.
- `game/src/shots.js` — fixed screenshot scenes (`?shot=cover|summer|autumn|winter`).
- `game/src/main.js` — the loop, clicks and keys.
- `main.ts` — the make.fun hand-in program (writes `dossier.json`).
- `screenshots/` — 4 real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
