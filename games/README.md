# The games, and how saving works

| Folder | What | How it runs |
| --- | --- | --- |
| `sf-wheelie-life/game.html` | SF Wheelie Life 3.9, complete in one file | In its own frame, unchanged |
| `drift-rng/game.html` | Drift RNG! 2.0 beta, complete in one file. [Its own guide](drift-rng/README.md) | In its own frame |
| `table-tennis/` | Table Tennis 0.1 beta. [Its own guide](table-tennis/README.md) | Inside the page, started by `src/js/play.js` |
| `username/` | Roll a Username 0.2 beta. [Its own guide](username/README.md) | Inside the page, started by `src/js/play.js` |
| `mini/` | The ten mini games 2.0 beta. [Their own guide](mini/README.md) | Inside the page, started by `src/js/play.js` |
| `pool24z/` | pool24z 0.1 beta, a 3D pool game. [Its own guide](pool24z/README.md) | A page of its own, `games/pool24z/`. The menu opens it in a frame |
| `shared/people.js` | The duck, the pig and the other characters, so that games can draw them on a canvas | Used by the games inside the page |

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
| `berbs.games.<game>.save` | A game's book of progress, see below. Used by `tennis`, `username` and the ten mini games |
| `berbs.games.best.<game>` | Best score of a mini game, in its first mode |
| `berbs.games.fewestTurns.memory` | Match Mix record on the small field |
| `berbs.games.nameCollection`, `berbs.games.equippedName` | Roll a Username |
| `berbs.games.favorites`, `.sounds`, `.recent`, `.profile`, `.setting.*`, `.hiddenNews`, `.readNews`, `.seenUpdate` | The launcher |
| `pool24z.save.1`, `pool24z.save.1.backup` | pool24z |
| `berbs.account.*` | Who is signed in, notes for the cloud, and the guest's saves while somebody is signed in. Never part of a backup |

SF Wheelie Life also keeps music files in an IndexedDB database called `sf-wheelie-audio`. Backups and the cloud don't include it.

## The shared save interface

Every game follows these rules, so saves survive updates, and backups and cloud saves work without the game knowing about them.

1. **Own names only.** A new game uses `berbs.games.<game>.<what>`. It never reads or writes another game's keys.
2. **JSON with a version.** Store an object with a `version` number, for example `{"version":1,"money":0}`. When the shape changes, read the old version, fill in what is new, and write the new one. Never delete a save that can't be read. Copy it to a `.backup` key first.
3. **Save when the page goes away.** Save on `pagehide` and when the page becomes hidden, not only on a timer. The launcher sends `pagehide` to a game's frame and waits 250 ms before it removes the frame.
4. **One tab.** The launcher holds a lock called `berbs.games.play.<game>` while a game runs, so a game never has to handle a second copy of itself. Nothing replaces the save of an open game either, not even the cloud.
5. **Backups.** Anything under `berbs.games.` is included automatically. A key with another name has to be added to `SAVE_KEYS` or `SAVE_PREFIXES` in `src/js/logic.js`.

Games inside the page use two helpers from `src/js/core.js`. Both add the `berbs.games.` prefix and never throw, even when the browser blocks saving:

```js
const best = read('best.snake', 0);   // the second value is used when nothing is saved
save('best.snake', 120);              // false when the browser refused
```

## A game's book of progress

New games inside the page keep everything in one value, `berbs.games.<game>.save`, and always in this shape:

```json
{ "version": 1, "best": { "rally": 42 }, "low": {}, "count": { "won": 7 }, "has": ["gold"], "set": { "table": "blue" } }
```

| Part | For | When two computers played |
| --- | --- | --- |
| `best` | Records where more is better | The higher number |
| `low` | Records where less is better | The lower number |
| `count` | Things that add up, such as wins | Added together, nothing counted twice |
| `has` | Everything that was unlocked | All of it |
| `set` | What the player picked | The newest choice |

Names are lowercase words, numbers are whole and above zero. `book` in `src/shared/rules.js` throws out anything else, so a broken save never breaks a game. A game uses it like this, and every change is stored right away:

```js
const book = openBook('tennis');
book.beat('rally', 43);        // true when it is a new record. book.under() does the same for "low"
book.add('won');               // the new total
book.win('gold');              // true when it was not unlocked before
book.put('table', 'green');
book.best('rally'); book.count('won'); book.has('gold'); book.get('table', 'blue');
```

Is there a highest number that can really happen? Then put it into `CAPS`, and the server throws out everything above it.

## Cloud saves for a new game

A game only ever saves in the browser. The launcher does the rest: signing in, uploading, and sorting things out when two computers played. It just has to know what belongs to the game.

1. **Name the save.** In `src/shared/rules.js`, add an entry to `SLOTS` with a label, the game's id and a test for its keys. `whole: true` means that two different saves can't be put together, so the player picks one. `records: true` is for games with a book of progress: two of them always go together, and the account's copy only gets better.
2. **Explain it.** In the same file, add the game to `open` (reads the save), `summary` (one line that tells two saves apart), `hasProgress` (would a player miss it?) and `doubts` (numbers that can't be true).
3. **Achievements** go into `ACHIEVEMENTS` in that file. The game also gets a line in `CUP_GROUPS` in `src/js/pages-account.js`. The server gives them out after checking the save, never the game itself.
4. **Test it** in `tests/suites/save-rules.cjs`.
5. **Build**, and put the server function online before the website, see [ACCOUNTS-SETUP.md](../docs/ACCOUNTS-SETUP.md#later-updates). The database needs no change. If the website is faster, only the new game's save waits, and all others go on.

Money, prizes or scores that players share with each other need more than this, because a game on somebody's own computer can always be tampered with. Let the server work them out.

## Add a small game

1. Write `games/mini/<game>.js`. [mini/README.md](mini/README.md#write-an-action-game) shows what an action game needs. Any other kind is a start function that draws into `stage` and returns a function that cleans up: timers, animation frames and sounds.
2. Add the file to `SCRIPTS` in `tools/build.cjs`, and the game to `arcadeGames` in `src/js/play.js`.
3. Draw a cover as `games/mini/posters/<game>.svg` and add its name to `POSTERS` in `tools/build.cjs`.
4. Add an entry to `src/data/games.json` with status `beta`, a version, a build number and both dates.
5. Add an entry to `src/data/updates.json`.
6. Want its record in the cloud? Add its id to `MINIS`, `BEST`, `TOP` (the highest score that can really happen) and `MEDALS` in `src/shared/rules.js`.
7. Build, check, test.

## Add a game with a page of its own

A big game with many files doesn't have to travel inside `index.html`. pool24z is the example.

1. Put it into `games/<game>/` with an `index.html` that works by itself, also with a double click. All paths have to be relative.
2. Its entry in `src/data/games.json` gets `"launch": { "type": "page", "route": "<game>", "page": "games/<game>/index.html", "label": "0.1 beta" }`. The menu opens that page in the same frame as the other big games, with the build number behind the address, so nobody plays old files.
3. The game says hello when it starts: `if (parent !== window) parent.postMessage({ berb: 'hello' }, '*')`. Until then the frame is invisible. If the page has loaded and no hello comes within 1.5 seconds, the player gets a box with **Try again**.
4. Opened by its own address, the game takes the lock `berbs.games.play.<game>` itself. `sayHello` in `pool24z/src/main.js` does both.
5. Title, version, status and build have to be the same in the game's `src/data.js` and in `games.json`. `tools/check.cjs` compares them.

Is the name written in small letters, like pool24z? Add `"exact": true` to its entry. The pixel font only has capitals, so `tools/small-letters.cjs` draws the small ones. So far there are `l`, `o`, `p` and `z`.

## Put a new version of a big game in

This is for SF Wheelie Life and Drift RNG. pool24z is made from its own sources, see [its guide](pool24z/README.md#change-something).

1. Replace its `game.html`.
2. Run `node tools/check.cjs`. It fails and shows the new fingerprint. Put that in `GAME_FILES` at the top of `tools/check.cjs`.
3. Update the version, build number and `updated` date in `games.json`, and add an entry to `updates.json`.
4. Did the save change? Then `open`, `summary` and `hasProgress` in `src/shared/rules.js` may have to change with it. The build number protects the new save: an older page never replaces it.
5. Build, check, test. `node tests/run.cjs upgrade saves-guest saves-account saves-drift save-rules cloud-wheelie cloud-drift` covers the saves.
