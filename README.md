# Senja di Danau Kail — Fishing Game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/fagamers1234-alt/fishing-game-akun3/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/fagamers1234-alt/fishing-game-akun3/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for the [make.fun competition "Make the best fishing game"](https://make.fun/bounty/best-fishing-game-20261213-1200) (`best-fishing-game-20261213-1200`).

**Senja di Danau Kail** (Sunset Lake Fishing) — a complete fishing game that
plays offline in a desktop browser from static files. Cast from the pier at
sunset, watch the bobber and the fish shadows, hook the bite in time, then
fight the fish on the line: hold to reel, keep the tension in the green, and
don't let the line snap or go slack. Six species swim the lake — Catfish, Tilapia,
Snakehead, Goldfish, rare Golden Koi, and the legendary Lake King.
Hook a bite within a blink for a **Perfect Hook**: combos raise each
catch's value by 25% per streak, and losing a fish breaks the chain. Sell the catch
in the shop, buy better bait, a stronger rod and a bigger hook, and make the
day worth as much as you can before sunset ends it.

## How to play

- **Click / Space** — cast (hold to charge power), hook the bite, reel in
- **S** — open the shop (buy upgrades, sell your catch)
- **1 / 2 / 3** — buy in the shop, **J** — sell all, **Esc** — close
- **M** — mute sounds

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
make.fun library (`vendor/makefun-game.ts`).
