# The ten mini games

Version 2.0 beta. Every one of them has a mode for two players on one keyboard.

| File | What |
| --- | --- |
| `kit.js`, `kit.css` | The engine under the action games: picture, speed, keys, touch buttons, pause, medals, sparks, sounds |
| `snake.js`, `dash.js`, `pig.js`, `stack.js`, `blitz.js`, `patrol.js`, `lander.js` | The seven action games. One file each, with the rules and the picture |
| `chess-rules.js`, `chess-brain.js`, `chess.js` | Chess: the rules, the bot, the page |
| `four.js` | Four in a Row, with its bot |
| `memory.js` | Match Mix |
| `brain.js` | Runs a bot in the background, so that the page never stops while it thinks. Also the four faces to choose from |
| `boards.css` | The look of the three board games |
| `frame.css`, `arcade.css` | The bars, buttons and panels around every game that runs inside the page |
| `posters/` | The pictures on the cards |

## Keys

| | One player | Player 1 | Player 2 |
| --- | --- | --- | --- |
| Move | WASD or arrow keys. In most games also the mouse | WASD | Arrow keys |
| Action | Space | Space | Enter |
| Pause | P or Esc | P or Esc | P or Esc |

Star Stack has one more key, to keep a shape for later: C or Shift alone, E or Q for player 1, the right Shift for player 2. On a touch screen every game has fingers and buttons. On a phone the buttons of player 2 are at the top and turned around, because the two players sit across from each other.

## Write an action game

A game is one object in `Mini.games`. It never sees the page, so tests can play it in Node without a browser.

```js
Mini.games.hop=(()=>{
  function create(g){
    let x=40;
    return {
      input(a,p){if(a==='act')g.points(1,x,60)},      // a key or button went down. p is the player, 0 or 1
      release(a,p){},                                 // it went up again
      pointer(what,x,y,id,mouse){},                   // 'down', 'move' or 'up', in the game's own units
      tick(dt){x+=g.axis()*200*dt;if(x>400)g.over({won:true,text:'You are there!'})},
      draw(P){P.box(0,0,g.w,g.h,'#170d38');P.person('duck',x,120,60)},
      peek:()=>({x})                                  // for the tests
    };
  }
  return {w:480,h:240,create,text:'One sentence for the start window.',tips:'[←] [→] move, [Space] hops.',touch:'What fingers do.',
    pad:[['left','←','move left'],['act','Hop','hop'],['right','→','move right']],
    modes:[{id:'classic',name:'Classic'},{id:'duel',name:'2 players',kind:'duel',players:2,w:720}]};
})();
```

- **Time.** `tick` runs 120 times a second on every computer, always with the same step. Use `g.time`, never the clock.
- **Luck.** `g.random()`, `g.int(n)` and `g.pick(list)`, never `Math.random()`. Then a test can repeat a round exactly. Things that are only for show may use what they like.
- **Keys that are held.** `g.axis(p)` and `g.axisY(p)` are -1, 0 or 1, and `g.held('act',p)` says whether it is down.
- **Points.** `g.points(n,x,y)` counts and shows the number at that spot. `g.side(p,n)` is a player's own score, `g.extra(name,value)` the third number at the top.
- **The end.** `g.over({won,text})`, and `winner:0` or `winner:1` in a duel. `Mini.match(g,begin,to)` counts rounds for you.
- **Show.** `g.fx` has `burst`, `ring`, `word`, `shake`, `flash` and `freeze`. They do less for players who asked their computer for less motion. `P` is the pen: `box`, `round`, `disc`, `line`, `star`, `text`, `person` and more, see `pen` in `kit.js`. `P.layer` paints something once and copies it from then on.
- **Modes.** `kind` is `score`, `time` (the fastest wins) or `duel`. A mode can have its own size, text, buttons and `medals`: three scores, or three times in milliseconds.

[../README.md](../README.md#add-a-small-game) lists the other places a new game has to be added to.

## What is saved

The first mode of a game keeps its record where it always was: `berbs.games.best.<game>`, and `berbs.games.fewestTurns.memory` for Match Mix. Everything else is in the game's book of progress, `berbs.games.<game>.save`:

| Part | Names |
| --- | --- |
| `best` | The record of every other mode, by its id |
| `low` | The best time of a mode against the clock, in milliseconds. In Match Mix the fewest turns on the two bigger fields |
| `count` | `plays`, and in Chess and Four in a Row wins against each bot: `beat-duck`, `beat-pig`, `beat-rage`, `beat-shush` |
| `set` | `mode`, `level` and what else the player picked last |

Medals are not saved. They always follow from the record, with the limits in `MEDALS` in `src/shared/rules.js`.

## Check a change

`node tests/run.cjs mini-rules board-rules mini-games mini-modes board-games`

`mini-rules` lets bots play every action game, a few minutes each, and looks for scores that can't be right, unfair duels and rounds that can't be won. `board-rules` counts chess moves against known numbers and plays the bots against each other. The other three click and press keys in a real browser.
