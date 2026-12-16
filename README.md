# MIDNIGHT DINER

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Spot what the dark swapped before dawn.** You ride a night train whose diner
cars keep changing while you blink: jars shrink, lamps change colour, a
passenger's hat grows. The cat conductor watches. Find all 7 swaps in each
car before dawn, across **12 distinct cars** (each with its own theme,
palette, passengers and props), serving **96 named dishes** to **48 named
passengers**, climbing **12 ranks** from Stowaway to Master of the Midnight
Diner.

## Play

```sh
node main.ts          # serves the game on http://localhost:4173
node main.ts --check  # verifies the implemented content counts
```

Open the page, compare the twin panels, click every difference. Hints cost
points (the cat taps it with a paw); wrong clicks cost 25. Clear a car to
roll into the next, denser one. The dawn timer runs the whole ride.

## Screenshots

```sh
node render-shots.mjs # regenerates screenshots/ (1280x720 PNG, stdlib only)
```

## Files

- `main.ts` — authored Node 22 entrypoint (server + count check)
- `game/index.html` — self-contained playable game (data tables included)
- `render-shots.mjs` — dependency-free PNG screenshot renderer
- `screenshots/` — 1-play, 2-cars, 3-ranks

MIT licensed.
