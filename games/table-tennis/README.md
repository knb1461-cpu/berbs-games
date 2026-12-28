# Table Tennis

Beta 0.1. For one player against six rivals, for two players on one device, or alone in Rally.

| File | What |
| --- | --- |
| `engine.js` | The table, the ball, the official rules and the computer players. No page and no clock, so tests can play thousands of points in Node |
| `view.js` | Draws a match on a canvas, seen from either end of the table |
| `game.js` | Menus, mouse, keys and fingers, sounds, and what is saved |
| `table-tennis.css`, `cover.svg` | The look, and the picture on the card |

## Controls

| | One player | Two players on a computer | Two players on a phone or tablet |
| --- | --- | --- | --- |
| Move | Mouse, WASD or arrow keys | Player 1: WASD. Player 2: arrow keys | A finger each, on your own half |
| Serve | Click or Space. W serves long, S short | W or S, ↑ or ↓. Space serves for whoever's turn it is | Tap your half |
| Pause | P or Esc | P or Esc | The Pause button |

The paddle hits by itself. The ball goes where the paddle is moving: up for a fast shot, down for backspin, sideways to aim.

## How real it is

Table, net, ball and gravity have their real sizes, in meters. Topspin pulls the ball down, backspin lets it float and stop, sidespin bends its way. A serve has to touch the server's own half first, a serve that touches the net is played again, and the net cord can change a shot. Games go to 11, two points ahead, with two serves each and one each from 10 : 10.

## Rivals

They follow the same rules as a person: they see the ball late and not exactly, they run at a limited speed, and they miss. `RIVALS` in `engine.js` says how much of each. After changing a number, run `node tests/run.cjs tennis-rules`: it plays 200 matches and fails when a rival is not better than the one before.

## What is saved

One value, `berbs.games.tennis.save`, in the common shape described in [../README.md](../README.md#a-games-book-of-progress).

| Part | Names |
| --- | --- |
| `best` | `rally` (the record in Rally), `longest` (longest rally in a match), `fastest` (fastest shot, km/h) |
| `count` | `won`, `lost`, `clean` (games won 11 : 0), and wins against each rival: `duck`, `love`, `pig`, `star`, `rage`, `shush` |
| `set` | `paddle`, `table`, `length`, `help`, `faces` (who two players play as) |

Beating a rival unlocks the next one and the paddle of the same name. Matches between two people only count for `longest`.
