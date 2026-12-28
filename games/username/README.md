# Roll a Username

Press a button, get a name. Most are common, one in 200 is Mythic. Version 0.2 is open for everybody.

| File | What is in it |
| --- | --- |
| `names.js` | The words, the odds, the luck. No page in here, so `tests/suites/username-rules.cjs` can roll 400,000 names. |
| `game.js` | The machine, the collection, the album, the odds page and the duel. |
| `username.css` | The looks. The four finishes (`fx-shiny`, `fx-neon`, `fx-holo`, `fx-glitch`) are also used by the player card in the launcher. |

## The rules

- Six tiers with the same odds as in the first beta. The "Odds" page in the game reads its numbers from `names.js`, so it cannot be wrong.
- Any name can also have a finish: Shiny 1 in 16, Neon 1 in 60, Holo 1 in 250, Glitch 1 in 1,000.
- Luck multiplies the chance of everything above Common. Every word in the album adds 0.5 %, a full page 10 %, the closed beta 10 %.
- Every 10th roll counts double, every 100th ten times.
- A Legendary comes after 90 rolls without one at the latest, a Mythic after 600.
- A duel ignores luck, so both players have the same chance. The rarer name wins the round, then the shorter one.

## Saves

| Key | What |
| --- | --- |
| `berbs.games.nameCollection` | `[{name, tier, fx?}]`, newest first, 200 at most. `tier` 0 to 5, `fx` 1 to 4. The same list as in the first beta, only `fx` is new. |
| `berbs.games.equippedName` | The name being worn. The launcher shows it. |
| `berbs.games.username.save` | The book: rolls, how often each tier came, the words for the album, the settings. See `games/README.md`. |

The first beta needed a code. The code is not a lock any more, but typing it into the album still gives the 10 % luck. Whoever had names
before this version had the code, so they get it without typing.
