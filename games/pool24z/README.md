# pool24z 0.1 beta

A 3D pool game for the browser, made for Chromebooks and Windows PCs. Five ways to play, 35 maps, a shop, a radio, 42 achievements and 30 hidden secrets.

**The Massive Chaos Update** is on the branch `beta/pool24z-chaos` and not online yet. [CHAOS-UPDATE.md](CHAOS-UPDATE.md) has its checklist, changelog, test results and open points.

It needs a current browser with WebGL 2, such as Chrome or Edge. It needs no account, no server, no library and no other website.

| Mode | What it is |
| --- | --- |
| Normal | Eight-ball by the rules, against Rookie, Regular or Expert. One rack or best of three |
| Crazy | Ten shots for points. Every third shot brings a new twist |
| China Mode | A match while 79 events try to get in the way. The old Break Show is a button in its setup |
| Practice | Put the balls anywhere, see where a shot is going to end, try it again |
| Tutorial | Six short lessons, 200 coins and a cue |
| Multiplayer | Not in this version. It has a padlock and says "Coming Soon" |

## Start it

| Where | How |
| --- | --- |
| On this computer | Double-click `index.html` in this folder |
| On this computer, with the whole website | `node tools/serve.cjs` in the main folder, then open http://localhost:8080/games/pool24z/ |
| In the menu of Berb's Games | Press **Play** on its card. The website opens this page in a frame |
| Online, by itself | Any place that hands out files will do, such as GitHub Pages. It works from any subfolder, because all paths are relative |

The game itself is `index.html`, `pool24z.js`, `pool24z.css`, `icon.svg` and the folders `parts/` and `audio/`. `cover.svg` is its picture in the menu of the website. Everything else here is the workshop, and players never load it.

## Controls

The mouse alone is enough, one finger on a trackpad too, and so is the keyboard. The game shows the same list under **Pause → Controls**.

| With the pointer | What happens |
| --- | --- |
| Move | Aim |
| Press, pull back, let go | Shoot. The farther you pull, the harder. A click without pulling does nothing |
| Drag the dot on the small cue ball | Spin |
| Drag beside the table | Turn the camera |
| Wheel, or + and − at the edge | Zoom |
| **Settings → Click to aim** | A click holds the line, then use the power bar and **Shoot**. Good for trackpads |

| Key | What it does |
| --- | --- |
| A, D | Turn the aim a little. With Shift a tiny bit |
| W, S | More or less power |
| Hold Space, let go | Charge and shoot |
| Enter | Shoot with the power on the bar |
| Arrow keys | Spin: where the tip hits the cue ball |
| X, Shift + X | Tip back to the middle. Keep the spin for the next shot |
| 1 to 9, Shift + 1 to 6, Tab | Choose a ball, the next ball, or the next pocket for the 8 |
| C, V, B | Next camera, overhead, look at the remaining balls |
| J, L, I, K, +, − | Turn and tilt the camera, zoom |
| Q, E | Raise and lower the back of the cue |
| F | Touch something in the room |
| Escape | Cancel a shot you have started to pull, or pause |
| Shift + F, M, N, P | Full screen. Music on and off, next track, pause |
| R | Back to before the shot, or reset its preparation |
| Shift + B, Shift + T | Practice: move balls. A circle for the cue ball |
| Ctrl + Z, Ctrl + Y, Delete | Practice: undo, redo, take the chosen ball away |
| H, Shift + H | Aiming line. Tutorial: show me |
| F1 | All keys. They can be changed in the settings |

## The save

Coins, items, secrets and the match you are in stay in this browser, on this computer. **Settings → Copy save** gives you a text, and **Load a save** takes it on another computer. Nothing personal is stored.

On the website, **Download backup** in its settings includes this save too. Cloud saves know the game as well, but they are off until the owner switches accounts on.

The keys are `pool24z.save.1` and `pool24z.save.1.backup`. The game never touches the saves of other games on the same website.

## Change something

1. Names, prices, coins, texts and how the balls behave are in [src/data.js](src/data.js). The title of the game is there too.
2. `node games/pool24z/build.cjs` puts the game together again. Never change `pool24z.js` or `parts/` by hand, because the next build would undo it.
3. Give it a new `build` number and a line in `CHANGES`. Both are at the top of the same file.
4. For the website, put the same number into `src/data/games.json` in the main folder, add an entry to `src/data/updates.json` and run `node tools/build.cjs`. `node tools/check.cjs` tells you if something was forgotten.
5. Test it:

| Command | What it does | Time |
| --- | --- | --- |
| `node tests/run.cjs pool-physics pool-rules pool-twists pool-lessons pool-china pool-secrets pool-save pool-rooms` | The game without pictures: balls, rules, points, shows, saves, cameras | About two minutes |
| `node tests/run.cjs pool-hunt pool-match pool-hands pool-shop pool-learn pool-modes pool-windows pool-screens pool-safe` | The whole game in an invisible Chrome, with real clicks and keys | About 15 minutes |
| `node tests/run.cjs pool-site cloud-pool` | The game in the menu of the website, and two computers with one account | About two minutes |

The commands need [Node.js](https://nodejs.org) 22 or newer. Playing doesn't.

## More

- [TEST-REPORT.md](TEST-REPORT.md): what was tested, on which computer, and what nobody has checked yet
- [DESIGN.md](DESIGN.md): how it is built, and where online play would go in
- `SOLUTIONS.md`, the list with all 30 secrets, is not on GitHub, so that the surprises survive. Only the owner has it
