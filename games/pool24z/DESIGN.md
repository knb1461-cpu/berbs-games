# How pool24z is built

A 3D pool game in its own folder. Nothing is loaded from outside, nothing needs a server, and no other game is touched.

## The idea in one picture

```
data.js      names, prices, payouts, ball behavior (change numbers here)
math.js      vectors, matrices, repeatable random numbers
table.js     shape of the table, rack, legal places
physics.js   the balls (120 steps per second, no pictures, no rules) ── writes a log of what happened
   │
rules.js     eight-ball: reads the log, says who is next            twists.js   Crazy: twists and points
ai.js        computer players: plan with the same physics            china.js    China Mode: points and order of the show
save.js      save file, coins, shop, challenges, secrets
   │
game.js      the referee: one match or run from the first aim to the payout
   │
gl.js        thin layer over WebGL 2        mesh.js   shapes          paint.js    drawn textures
shaders.js   materials                      model.js  table, balls, cues, lamp
view.js      draws one picture              cameras.js / input.js / sound.js / replay.js
ui.js        menus and everything on the edge of the screen
rooms/*.js   seven rooms (own parts, loaded when needed)
show/*.js    tiger, skeleton, giant ball and the scenes of China Mode (own part)
```

- Physics, rules, computer players, points and the save file run without a browser. `tests/suites/pool-*.cjs` test them in Node.
- Pictures never change the physics. A slow computer shows fewer pictures of the same shot.
- **Multiplayer later:** a turn is one small command (`{angle, power, side, up, place, pocket}`) and a table is one snapshot
  (`Match.snapshot()`). The same command on the same snapshot gives the same result. Nothing online is in this version.

## Coordinates

Meters. `x` along the table (−1.27 to 1.27), `z` across (−0.635 to 0.635), `y` up. The cloth is `y = 0`, the floor `y = −0.79`.
The head string is `x = −0.635`, the foot spot `x = 0.635`. Ball 0 is the cue ball.

## Building

`node games/pool24z/build.cjs` turns `src/` into `index.html`, `pool24z.js`, `pool24z.css` and `parts/*.js`.
`node games/pool24z/bake.cjs` works out the light of the rooms once (slow) and stores it in `src/light/`. Only needed after a room changed.

## Rules for the code

- Modules use `export const`, `export function`, `export class`, and imports with names. No circles, no page access while loading.
- One set of physics for every item. Items are only looks.
- Every random choice in a match comes from a seed, so a shot, a replay and "Skip" always agree.
- Coins are paid by run number, once.
