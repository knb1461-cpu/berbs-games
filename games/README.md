# The games, and how saving works

| Folder | What | How it runs |
| --- | --- | --- |
| `sf-wheelie-life/game.html` | SF Wheelie Life 3.9, complete in one file | In its own frame, unchanged |
| `drift-rng/game.html` | Drift RNG! 1.0, complete in one file | In its own frame, unchanged |
| `mini/` | Ten mini games and Roll a Username | Inside the page, started by `src/js/play.js` |

`sf-wheelie/` in the main folder holds SF Wheelie Life's changelog, checks and crew server. It stays where it is because its commands and links use that place.

## Save keys

All progress is in the browser's `localStorage`. These names must never change:

| Key | Belongs to |
| --- | --- |
| `sfwl.save.2` | SF Wheelie Life, guest rider |
| `sfwl.vault.<name>` | SF Wheelie Life, signed-in rider on this device. Encrypted, and only the rider's password opens it |
| `sfwl.ranks`, `sfwl.bump.v1` | SF Wheelie Life records and one-time markers |
| `wheelie-rush.bay.v1` | An older Wheelie game. Only read, never written |
| `portAzure.save.v3`, `portAzure.save.v3.backup` | Drift RNG! |
| `berbs.games.best.<game>` | Best score of a mini game |
| `berbs.games.fewestTurns.memory` | Match Mix record |
| `berbs.games.nameCollection`, `berbs.games.equippedName` | Roll a Username |
| `berbs.games.favorites`, `.sounds`, `.recent`, `.profile`, `.setting.*`, `.hiddenNews`, `.seenUpdate` | The launcher |

SF Wheelie Life also keeps music files in an IndexedDB database called `sf-wheelie-audio`. Backups don't include it.

## The shared save interface

Every game follows these rules, so saves survive updates, backups work for all of them, and cloud saves can be added later without touching the games.

1. **Own names only.** A new game uses `berbs.games.<game>.<what>`. It never reads or writes another game's keys.
2. **JSON with a version.** Store an object with a `version` number, for example `{"version":1,"money":0}`. When the shape changes, read the old version, fill in what is new, and write the new one. Never delete a save that can't be read. Copy it to a `.backup` key first.
3. **Save when the page goes away.** Save on `pagehide` and when the page becomes hidden, not only on a timer. The launcher sends `pagehide` to a game's frame and waits 250 ms before it removes the frame.
4. **One tab.** The launcher holds a lock called `berbs.games.play.<game>` while a game runs, so a game never has to handle a second copy of itself.
5. **Backups.** Anything under `berbs.games.` is included by itself. A key with another name has to be added to `SAVE_KEYS` or `SAVE_PREFIXES` in `src/js/logic.js`.

Games inside the page use two helpers from `src/js/core.js`. Both add the `berbs.games.` prefix and never throw, even when the browser blocks saving:

```js
const best = read('best.snake', 0);   // the second value is used when nothing is saved
save('best.snake', 120);              // false when the browser refused
```

**Accounts and cloud saves are not built.** They are Phase 2. The plan is one shared file that new games load for sign-in and saving, with a server that checks every save. Until then the only way to move progress to another computer is Settings, then Download a backup.

## Add a small game

1. Write a start function in `games/mini/arcade.js`. It draws into `stage` and returns a function that cleans up: timers, animation frames and sounds.
2. Add the game to `arcadeGames` in `src/js/play.js`.
3. Draw a cover as `games/mini/posters/<game>.svg` and add its name to `POSTERS` in `tools/build.cjs`.
4. Add an entry to `src/data/games.json` with status `beta`, a version, a build number and both dates.
5. Add an entry to `src/data/updates.json`.
6. Build, check, test.

## Put a new version of a big game in

1. Replace its `game.html`.
2. Run `node tools/check.cjs`. It fails and shows the new fingerprint. Put that in `GAME_FILES` at the top of `tools/check.cjs`.
3. Update the version, build number and `updated` date in `games.json`, and add an entry to `updates.json`.
4. Build, check, test. `node tests/run.cjs upgrade saves-guest saves-account saves-drift` covers the saves.
