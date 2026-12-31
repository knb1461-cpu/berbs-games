# How pool24z is built

A 3D pool game in its own folder. Nothing is loaded from other websites, nothing needs a server, and no other game is touched. The 3D engine is part of the game: plain WebGL 2, no library.

## The idea in one picture

```
              command {angle, power, side, up, pocket, place}
 hands, keys ─┐                                      ┌─► rules.js    who is next, fouls, winner
 ai.js        ├─► play.js ─► physics.js ─► log ──────┼─► twists.js   points in Crazy
 replay.js    ┘   (one table) (120 steps a second)   ├─► show/take.js   China Mode: what really happened
                     │                               ├─► secrets.js  skill shots
                     ▼                               └─► sound.js
                  view.js   draws whatever the balls do. It never tells them anything.
```

- **The physics** know no pictures, no rules and no items. A shot goes in, and a list of what happened comes out: hits, cushions, pockets, each with place and time. Everything else reads this one list.
- **Pictures never change a shot.** The step is always 1/120 second. A slow computer shows fewer pictures of the same shot.
- **Chance has a seed.** The rack, the twists, the computer players and the shows of China Mode come out the same when the seed is the same. So a shot, its replay and "Skip" always agree.

## Files

| Files in `src/` | What they do |
| --- | --- |
| `data.js` | Names, prices, payouts, how the balls behave, quality settings. **Change numbers here** |
| `math.js` `table.js` `physics.js` | Vectors and seeds, the shape of the table, the balls |
| `rules.js` `ai.js` | Eight-ball by house rules, three computer players |
| `twists.js` `coach.js` | Crazy: eight twists and points. Practice and lessons: layouts, what counts as done |
| `save.js` `stored.js` | The save file, coins, shop, challenges. Is what was stored in the middle of a game still in order? |
| `play.js` `replay.js` | One table and one cue, from aiming to the last ball. Films of a shot |
| `session.js` | What all modes share: aiming, cameras, pause, messages, replay |
| `normal.js` `crazy.js` `practice.js` `lessons.js` `show/china.js` | The five modes |
| `title.js` `shop.js` `visit.js` `book.js` | Title, Shop and Locker, looking around in a room, Secret Book |
| `secrets.js` `gags.js` `minis.js` | The thirty secrets, their jokes on the table, their small films |
| `app.js` `ui.js` `dom.js` `input.js` `style.css` | Start, picture loop, menus, buttons, hands |
| `gl.js` `shaders.js` `mesh.js` `paint.js` `model.js` | WebGL 2, materials, shapes, painted surfaces, table and cue |
| `view.js` `fxview.js` `bits.js` `cameras.js` `reel.js` | One picture, twists on the table, chalk and confetti, cameras, replay screen |
| `sound.js` | Every sound and all music, calculated. There are no sound files |
| `rooms/*.js` `props.js` `light/*.js` | Seven rooms, shared furniture, baked light |
| `show/*.js` | China Mode: tiger, skeleton, giant ball, six scenes |

The tests in `tests/suites/pool-*.cjs` run the first six rows in Node, without a browser. `pool-rooms.cjs` does the same with the cameras and the rooms.

## Stages

`app.js` runs one stage at a time: the title, the Shop, or a mode. A stage has `update(dt)`, `goal()` (where the camera wants to be), `scene(dt)` (what to draw) and gets keys and clicks. `app.enter(() => new Stage())` lets the old stage tidy up **before** the new one is made. The other order once switched off things that the new game had just set.

## Later: two people online

Nothing online is in this version. The place for it is ready:

- **A command** is what `play.auto()` takes: `{angle, power, side, up, pocket, place}`. The computer player already sends its turns this way. Another person would be one more sender.
- **A snapshot** is what `normal.js` stores after every shot: `match.save()` and `play.balls()`, plain JSON. `stored.js` checks it before it is used.
- The same command on the same snapshot gives the same result. The referee only reads the log. Whoever runs a server would replay the command there and compare.

## China Mode: worked out first, then shown

1. The real break runs in the normal physics for 0.6 seconds after the first contact. Points for skill come only from this part.
2. `show/take.js` takes over at exactly that step. `show/moves-*.js` say where every ball goes, `show/tape.js` works out the whole scene in one go and checks that all fifteen balls end up in a pocket once.
3. `show/act.js` and the scene files draw any moment of that tape. That is why a show can run slowly, backward, from other cameras or upright, and why Skip gives the same result.

A scene is `moves-x.js` (balls) + `x.js` (pictures, cameras, captions). It is entered in three places: `MOVES` in `show/take.js`, `SCENES` and `LOOK` (moments that are drawn once while loading) in `show/china.js`, and its points in `show/score.js`.

## Pictures

- **Light in the rooms is baked** (`bake.cjs`): every room carries its light in a small list of numbers. Only the big guests of China Mode throw live shadows.
- **Order:** soft ball shadows into a small sheet, the big guests' shadows, then room, table, balls, cue, marks on the cloth, glow, and a last pass for the screen.
- **The shadow sheet** (`shadeBalls` in `view.js`) is the cloth seen from above, 1024 × 512. The soft shadow under each ball is painted there, only when a ball has moved. The cloth multiplies its color with it. Drawing the shadows directly cost up to half of the graphics card's time.
- **Marks on the cloth** (`Flats`) and glows (`Sprites`) are two lists with a fixed size. No memory is asked for while playing.
- **Quality** (`QUALITY` in `data.js`) changes resolution, shadows, shapes and small things in the background. Never balls, rules, times or secrets.
- **Auto** (`measure` in `app.js`) looks at 90 pictures. Too slow: a smaller picture, then a simpler setting. Very slow: big steps, and it does not wait for 90. Smooth for a while: carefully back up, and more patiently after each attempt that was too much.
- **A lost graphics context** is rebuilt: everything in `gl.js` remembers how it was made.

## Cameras and rooms

Nothing in a room may ever stand between the player and the table.

- **`look.walls`** of a room says where a camera may be: the lowest corner, the highest corner, and a smaller area for a low camera, which has to stay in front of the furniture. `cameras.js` goes from one to the other little by little, so the picture never jumps.
- **If a wall brings the camera closer** than planned, it sees a little wider, so that the whole table stays in the picture.
- **Lamps, pipes, columns and signs** are built inside `m.loose(() => …)`. They fade while they are in the way. When somebody looks around in the room, they stay.
- **The ceiling** is only drawn when the camera is below it.
- After a change in a room, `node tests/run.cjs pool-rooms` looks at the table from 3,720 places in each room.

## Words on the screen

Messages, captions, the card of a secret and windows never lie on top of each other.

- `place()` in `ui.js` measures the message and the card. `style.css` puts the captions below them.
- While a window is open, the card of a secret stands beside it. In narrow windows it becomes a single line at the bottom, in place of the message.
- `pop()` keeps the flying numbers below the cards at the top.
- After a change, `node tests/run.cjs pool-windows` looks at 116 such situations in six window sizes.

## Coordinates

Meters. `x` along the table (−1.27 to 1.27), `z` across (−0.635 to 0.635, positive is near the broadcast camera), `y` up. The cloth is `y = 0`, the floor `y = −0.79`. The head string is `x = −0.635`, the foot spot `x = 0.635`. Ball 0 is the cue ball. Pockets: 0 to 2 far side, 3 to 5 near side.

## The save

`localStorage`, key `pool24z.save.1`, and the last good one in `pool24z.save.1.backup`. No other game's save is read or written.

- `repair()` in `save.js` turns anything into a valid save. A save of a newer version is left alone.
- Coins are paid by the number of the rack or run, once.
- A new field: add it to the empty save and to `repair()`. If old saves need changing, raise `VERSION` and convert there.

## On the website

- The menu opens `index.html` in a frame. The game says hello with `postMessage`, and only then the website shows the frame. `sayHello` in `main.js` does it.
- A running game has the lock `berbs.games.play.pool24z`. In the frame the website holds it, by its own address the game does. So nobody loads a backup underneath a running game.
- The website reads the save for backups, cloud saves and achievements, in `src/shared/rules.js`. If the shape of the save changes, look there too.

## Building

| Command | Does | Needed after |
| --- | --- | --- |
| `node games/pool24z/build.cjs` | Makes `index.html`, `pool24z.js`, `pool24z.css`, `icon.svg` and `parts/*.js` from `src/` | every change in `src/` |
| `node games/pool24z/bake.cjs bay garage …` | Works out the light of a room | a room or lamp changed |
| `node games/pool24z/pictures.cjs` | Takes the small pictures of the rooms for the Shop (needs Chrome) | a room looks different |
| `node games/pool24z/font.cjs` | Draws the letters `src/pool24z.ttf`, with the help of `tools/ttf.cjs`. Build afterwards | a letter changed |

`build.cjs` is small and expects simple modules: `export const`, `export function`, `export class`, imports with names on one line, no circles, and no use of the page while loading. Rooms and China Mode become files of their own and are fetched when they are needed.

## Rules for changes

- One set of physics for every item. Items are only looks. A test compares every ball set, cue, cloth and room.
- Test shortcuts stay out of the public files. The tests build their own copy in memory, with the insides open.
- In shaders: no `texture()` or `fwidth()` inside an `if` that differs from pixel to pixel. Some graphics cards then show dots.
- Large see-through squares are the most expensive thing on a weak graphics card, not triangles.
