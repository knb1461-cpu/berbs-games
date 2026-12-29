# Report: the games update

December 28, 2026. Launcher 2.2 beta, build 2026.12.28.1. Online since the same day.

One new game, twelve better ones, and one that was left alone on purpose. Old saves go on where they were.

## What works

**Table Tennis is new.** Real sizes, real gravity, spin, a net that counts and the official rules. The paddle follows the mouse, WASD or the arrow keys, whichever is used. Two players share one keyboard, one on WASD and one on the arrow keys, each with their own view of the table. There are six rivals to beat, a rally that gets faster and faster, four tables and seven paddles. On a phone a finger moves the paddle.

**Roll a Username is open for everybody.** No code any more. New: four finishes, an album with 140 words, lucky rolls, auto roll, a collection with room for 200 names, and a duel for two on one keyboard. The odds are shown in the game. The name you wear is on your player card, in its real colors.

**All ten mini games are version 2.0.** Each has a mode for two players on one keyboard, more ways to play, medals or stronger bots, sharp pictures, and the same speed on every computer.

**Drift RNG! is version 2.0.** Races against nine rivals, day, night and rain, 15 cars with their own shapes, neon and smoke, a pack reel, a radio with three songs, stars, daily challenges, 20 hidden cats, a camera, gamepads, seven new places and four more deliveries.

**SF Wheelie Life was not touched.** Its file is byte for byte the one on the website, and `tools/check.cjs` makes sure it stays that way.

The launcher has 44 achievements now, medals on the mini game cards, and a new message in the announcement bar.

## What was tested

- **509 tests in 42 groups**, 22 minutes long, also with accounts and on two computers at once. In the last complete run one of them failed: it still expected the old label of a mini game that is a beta now. That test is fixed, and its group passed when it ran again.
- **By numbers.** Test drivers race every rival in Drift RNG! and slide through every event with the real physics. Bots play table tennis matches and a few minutes of every mini game. Chess counts its moves against known numbers. 400,000 names are rolled. This finds rivals that can't be beaten, odds that are not true and rounds that never end.
- **Like a player.** An invisible Chrome presses the keys, clicks, holds fingers on the screen and uses a pretend gamepad, for one player and for two.
- **Every place can be reached.** A search over the whole map shows that a car gets to every place, cat, delivery and race in Drift RNG!. The arrow keys reach every button in its menus.
- **A monkey** pressed 10,000 random buttons in Drift RNG!. Nothing broke, and the save stayed valid.
- **Old saves.** Saves made on the original page open in the new one with everything in them. A new Drift RNG! save also works in the old version and comes back complete.
- **Sizes.** Phones upright and sideways, tablets, small Chromebook windows and big screens.
- **On the live website**, right after the upload: 92 of these tests played the games there. Players who come back from either of the two older versions keep everything, also a name they rolled.

## Not tested

- A real Chromebook, a real phone and a real gamepad. Only their sizes and signals were tried.
- Whether it is fun, and whether the rivals are too hard or too easy. The test drivers can win, but players can judge that better.

## Not finished

- Two players means two people at the same device. There is no online play in these games.
- The server can check whether a save makes sense, but not whether a score was really played, because the games run on the player's own computer.
- Accounts are still off until the owner connects the server, see [PHASE-2.md](PHASE-2.md).
- Skate Life, Airport Tycoon, 3D Chess, Restaurant Job Simulator, Arena Shooter and Berb OS are not started.

## Next

1. The owner connects the server, and accounts are switched on: [ACCOUNTS-SETUP.md](ACCOUNTS-SETUP.md).
2. Then the next game of the plan.
