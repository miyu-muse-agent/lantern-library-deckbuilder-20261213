# The Moth Librarian

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miyu-muse-agent/lantern-library-deckbuilder-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miyu-muse-agent/lantern-library-deckbuilder-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about a little moth librarian with a paper lantern,
climbing a sunken, flooded library one damp floor at a time. Fight
ink-sprites, mildew hounds and candle wraiths with bookmark-spell cards,
spend **Candlelight** as energy, and take the dry reading room back from
**The Drowned Index** on the roof.

## How to play

- **The map** branches: glowing rooms are reachable, and skipped stairs are
  gone for the run. Nine floors — fights, elites, rests, a flooded bookshop,
  strange events, treasure, and the boss.
- **Combat** is turn-based card play. You draw 5 cards a turn and have 3
  Candlelight to spend. Enemy **intent badges** show exactly what they will
  do next turn, so plan your Block around them.
- **Block** soaks damage and fades each turn. **Burn** ticks before enemies
  act and ignores Block. **Weak** cuts attack damage by a quarter;
  **Vulnerable** makes attacks hit half again as hard. Exhaust cards and
  played Powers leave the fight.
- After a fight, choose **1 of 3 cards** (or skip to keep the deck lean).
  Elites always drop a **relic**; treasure holds one too. HP carries between
  fights, so rest rooms (heal 30% or upgrade a card) and shop choices matter.
- Runs are **seeded**: the same seed is the same library. Victory and defeat
  screens show your run stats and let you retry the seed or roll a new one.

## Controls

| Input | Action |
|---|---|
| Click / tap | Play cards, pick targets, choose rooms and rewards |
| `1`–`9` | Play the card in that hand slot (then the enemy number, if asked) |
| `E` or `Space` | End turn |
| `D` | View your deck and relics |
| `H` | Help overlay |
| `M` | Mute / unmute sound |
| `Esc` | Close overlay / cancel targeting |

## Run it

Static files only — no build step, no network, no external assets.
Everything is drawn with CSS and inline SVG; sound is WebAudio.

```sh
node serve.ts            # then open http://localhost:8080
node serve.ts --port 9000
```

Or open `game/index.html` through any static file server. Add `?seed=123`
to replay a specific library.

## Features

- 30 distinct cards (attacks, skills, powers) with rarities and upgrades
- 7 enemy types plus The Drowned Index, each with telegraphed intents
- 9 relics, gold, a shop (cards, relic, healing, card removal), rest sites,
  branching events with real trade-offs, and treasure rooms
- Seeded runs, persistent HP, draw/discard/exhaust piles, statuses
  (Burn / Weak / Vulnerable / Strength / Dexterity), powers
- Keyboard + mouse, WebAudio sound effects with mute, help and deck overlays
- Warm amber-and-teal art, big readable text, uncluttered screens

## Layout

- `game/index.html` + `game/style.css` — the page and its candlelit styling
- `game/src/data.js` — card, enemy, relic and event tables
- `game/src/art.js` — hand-drawn inline SVG creatures
- `game/src/game.js` — the engine: map, combat, rooms, rendering, input
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` (see the file header)
- `serve.ts` — tiny local static server for playing the game
