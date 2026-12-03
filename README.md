# WORD MARKET — Build a Word Game People Want to Play

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/albar30/build-a-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/albar30/build-a-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game built for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Every letter is a stock. Its price drifts every day, and one market event a day — a VOWEL BOOM, a RARE RALLY, a MARKET CRASH — changes what your words are worth. A word is not just a word: it is a portfolio you sell at the day's prices.

- **10 trading days.** You start with **$100**. Reach the **$400 goal** by day 10.
- **One rack of 7 letters a day.** Each tile shows its letter and today's price. The rack always hides at least one word.
- **Spell a word of 3–7 letters** by clicking tiles or typing. The preview prices it live: `CAT → $14 ×1.5 = $21`.
- **SELL it** (Enter). One sale a day — make it the best word you can find. A word pays the sum of its letters' prices, times a length bonus: 3 letters ×1, 4 ×1.25, 5 ×1.5, 6 ×1.75, 7 ×2.
- **Reroll the rack** once a day for $10 (R). **Close the market** (N) to start the next day — or end the game after day 10.
- **Market events:** VOWEL BOOM (vowels ×2), RARE RALLY (J Q X Z ×2), BULL RUN (everything ×1.5), MARKET CRASH (everything ×0.7), CONSONANT SURGE (consonants ×1.5).
- **Final screen** shows your balance, best word, and rank: WORD TYCOON ($400+), MARKET MAKER ($300+), DAY TRADER ($200+), or PENNY SPELLER.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network requests, no libraries. Open `game/index.html` in desktop Chrome and play.

## Controls

Click tiles or type A–Z to pick letters · Enter = SELL · Backspace = drop a letter · R = reroll ($10) · N = close the market · Space = start / play again.

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html`, `game/style.css` — the page and its styling.
- `game/src/main.js` — boot + screenshot staging (`?shot=start|play|end&seed=N`).
- `game/src/world.js` — game state: days, rack, picking, selling, rerolling, closing.
- `game/src/market.js` — letter prices, the daily drift, market events.
- `game/src/words.js` — the word list (the game's dictionary, 3–7 letters).
- `game/src/render.js` — all DOM drawing: HUD, tiles with prices, live preview, panels.
- `game/src/input.js` — keyboard + mouse.
- `game/src/shots.js` — the autopilot that stages the three screenshot scenes.
- `game/src/config.js` — every tuning number in one place.
- `game/src/random.js` — seeded RNG for reproducible screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the game (title, a day in progress, the final screen).

## Screenshots

The three screenshots in `screenshots/` are staged with `?shot=start|play|end&seed=1` (see `shots.json`): the title screen with the rules and the twist, day 4 in progress with a word half-spelled and its live preview, and the final screen with the balance, best word and rank.

## License

MIT — see [LICENSE](LICENSE).
