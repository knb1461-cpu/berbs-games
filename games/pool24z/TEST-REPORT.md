# Test report: pool24z 0.1 beta

Build 2026.12.30.1, December 30, 2026. This is the version that is online. The results of the Massive Chaos Update are in [CHAOS-UPDATE.md](CHAOS-UPDATE.md).

- All 251 tests in 17 groups pass. 147 of them need a browser, and they pass in Chrome and in Edge.
- At the setting for Chromebooks the game runs at 60 pictures a second on the test computer, even with its processor slowed down 6 times.
- **Nobody has tried it on a real Chromebook yet.** That is the most important thing still missing.

## Where it was tested

| | |
| --- | --- |
| Computer | AMD Ryzen 5 2600 (6 cores), 16 GB of memory |
| Graphics card | NVIDIA GeForce RTX 2060 |
| System | Windows 10 Home |
| Browsers | Chrome 159 and Edge 159, started by the tests without a window, but with the real graphics card |

The tests really click, type and drag. They build their own copy of the game with the insides open, so that they can check the numbers behind the picture. One of them makes sure that the public files have no such door.

## What had to be proven

| What | How it was tested | Result |
| --- | --- | --- |
| The same full-power break at 30, 60 and 144 pictures a second | Order of contacts, balls down, places at the end | The same to the last digit. In 750 more breaks nothing flew through, overlapped or rolled forever |
| Lip hang, jaw rejection, bank, draw, follow, stun, scratch, replay | Real shots | 15 of 400 very soft balls hung on the lip. 28 of 112 hard ones that touched a jaw came back out. Draw −0.99 m, stun −0.05 m, follow +1.12 m. A replay ends where the shot ended |
| A rack against each level | Played from the first screen to the coins, with the buttons | Rookie: won, 125 coins. Regular: won, 165 coins. Expert: lost, 60 coins |
| Open table, break scratch, 8 on the break, wrong first hit, ball in hand, called 8, early 8 | Real shots in front of the referee | Pass |
| Six lessons, a stored layout, R again and again, no coins in Practice | Eight good shots, six misses on purpose, ten ready-made tables | Pass. 200 coins once, for finishing the Tutorial |
| Every Crazy twist, then a normal rack | All eight, one after the other | The next Normal rack is the same to the last digit |
| China Mode with no, one and several natural pots | 120 shows in the six scenes, and in the browser breaks with 0, 1 and 3 balls and with a scratch | Every ball goes down exactly once. Watching, Skip and two replays give the same points and coins |
| Buy, wear, reload and use a ball set, a cue, a cloth and a room | Also with too few coins, with a double click, and with the results screen opened again | Paid once, still there after a reload. The same break ends the same with everything on |
| All 30 secrets from a fresh save, at Chromebook quality | One long hunt with mouse and keys. Six of the seven rooms only previewed | 30 of 30, 25 coins each, once. Near misses don't count. Hints and the last cue work |
| Trackpad, keyboard, mouse, windows from 360 × 640 to 2560 × 1080 | Whole shots with each of them. 12 window sizes in five modes, 216 looks at a shot | The table and all six pockets are always visible. Nothing covers a shot |
| A room never gets in the way | The table seen from 26,040 places in the seven rooms. Messages, captions, cards and windows in 116 situations and six window sizes | No furniture, lamp or column in front of the table, and the whole table is in the picture. No message on top of another one |
| Every screen: broken buttons, unfinished things, wrong names, errors | 326 buttons pressed, 39 screens read | Every button does something. Only Multiplayer is missing, and it says so. No errors in the console |

Also tested: no WebGL 2, a graphics card that stops, blocked or broken storage, 20,000 damaged saves, a room that doesn't load, a hidden tab, two tabs at once, reduced motion, and that no other website is ever asked for anything.

## On the website

The game is in the menu of Berb's Games too. Two more groups test that: 12 tests for the menu and its tabs, and 6 with two computers and one account. The groups for saves, backups and double clicks look at pool24z as well. All of them pass in Chrome.

| What | Result |
| --- | --- |
| Play opens the game in its own tab, Home closes it, and the next start finds the coins | Pass |
| A second tab is held back. "Play here instead" moves the game over, and nothing is lost | Pass |
| The game's files don't arrive, or somebody copied only the main `index.html` | A box says what is missing, with "Try again" |
| The main `index.html` opened with a double click | Starts and saves. Full screen was blocked there at first. That is fixed |
| The website's backup | The save is in it. While the game runs, no backup can be loaded |
| Cloud saves, with a pretend account server | Coins arrive while the game is still open. If two computers played, the player picks a save, and the other one is kept |
| Under repair | No Play button, and the direct link doesn't start it |

## Speed

More than 60 pictures a second is not possible on this screen. A picture counts as slow if it took longer than 34 milliseconds, so that at least one was skipped.

| Quality | Window | Processor | All seven rooms | All six China shows | Slow pictures |
| --- | --- | --- | --- | --- | --- |
| Chromebook | 1366 × 768, drawn at 1280 × 720 | Slowed down 4 times | 60 | 60 | 3 of 7,037 |
| Chromebook | 1366 × 768, drawn at 1280 × 720 | Slowed down 6 times | 60 | 60 | 8 of 7,046 |
| High | 1920 × 1080 | Full speed | 59 | 41 | 320 of 5,973 |

- **The computer was not free for this test.** Another 3D program used about three quarters of the graphics card and a third of the processor all the time. That slows down the shows at High. An earlier measurement, when the card was less busy, gave 60 there too, with 8 slow pictures of 7,028. The version was a little older, but one picture costs the same in both: about 1 millisecond of the graphics card.
- With other programs at 80% of the processor, the setting for Chromebooks still reached 60 and 58 pictures a second, with 37 and 134 slow ones.
- For one picture the game itself needs 3 to 7 milliseconds on the slowed-down processor. For 30 pictures a second there would be 33.
- A new room is there after 0.7 to 2.1 seconds on the slowed-down processor. The first start of China Mode takes 4 to 6 seconds there, with a bar.

## Nobody has checked these yet

- **A real Chromebook.** Chrome slowed down the processor for the test, but the graphics card stayed a fast one. By a rough estimate a weak Chromebook manages 35 to 60 pictures a second. The goal is 30. If it is too slow, **Auto** makes the picture smaller by itself, and that part is tested.
- **A PC with a simple graphics chip.** The test computer has a gaming card.
- **How it sounds.** The tests know that sounds are made and that the captions are right. Nobody has judged them by ear.
- **Firefox and Safari.**
- **A real touchscreen and a real trackpad.** Fingers and trackpad were only simulated.
- **Whether it's hard enough, and fun.** Expert beat Regular in 5 of 8 racks, and Regular beat Rookie in all 8. How that feels for a person is something only people can say.

Without any graphics card Chrome draws with the processor, and 2 to 3 pictures a second are left. That is not playable.

## One thing is different from the plan

The plan names the library Three.js. pool24z has a small 3D engine of its own instead, so nothing had to be downloaded. The whole game is 3 MB, and 0.8 MB of that is enough to start.

## Do it again

| Command, in the main folder | What it does |
| --- | --- |
| `node tests/run.cjs pool-physics pool-rules pool-twists pool-lessons pool-china pool-secrets pool-save pool-rooms` | The eight groups without a browser |
| `node tests/run.cjs pool-hunt pool-match pool-hands pool-shop pool-learn pool-modes pool-windows pool-screens pool-safe` | The nine groups in Chrome |
| `node tests/run.cjs pool-site cloud-pool` | The game in the menu, and two computers with one account |

With `FULL=1` in the environment they print every single test with its numbers.
