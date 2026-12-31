# Berb's Games

SF Wheelie Life, Drift RNG!, pool24z, Table Tennis, Roll a Username and ten mini games, in one launcher with a duck in charge.

The website is one file, `index.html`. Only pool24z has a folder of its own, `games/pool24z`, and is loaded when somebody starts it. Everybody can play without an account, and progress is saved in the player's own browser. With an account it also goes to the cloud and follows the player to every computer.

Accounts are built, but they stay off until the owner connects a server. [docs/ACCOUNTS-SETUP.md](docs/ACCOUNTS-SETUP.md) shows how.

## Look at it on your computer

Double-click `index.html`, or start one of these:

| Command | What you get |
| --- | --- |
| `node tools/serve.cjs` | The website exactly as it is online, on http://localhost:8080 |
| `node tools/preview.cjs` | The same with accounts, cloud saves and the dashboard switched on, on http://localhost:8090. The accounts in it are only for trying. They are gone when you stop it |

## Change something

`index.html`, `admin.html` and `backend/berbs-api/index.ts` are put together from the files below. Don't edit them by hand, because the next build would undo your change.

| Where | What it is |
| --- | --- |
| `content/announcements.json` | The announcement bar, and the switch that puts a game under maintenance. The dashboard takes over once you use it |
| `src/data/games.json` | Every game: title, text, status, version, build number, categories |
| `src/data/updates.json` | The What's New page |
| `src/data/backend.json` | Where the account server is. Empty means that accounts are off |
| `src/js/`, `src/styles/`, `src/art/` | The launcher itself |
| `src/admin/` | The admin dashboard |
| `src/shared/` | What the website, the dashboard and the server have in common |
| `backend/` | The account server. [backend/README.md](backend/README.md) explains it |
| `games/` | The games. [games/README.md](games/README.md) explains saves and how to add a game |
| `tools/`, `tests/` | Build, quick checks, preview and tests |
| `sf-wheelie/` | SF Wheelie Life's own changelog, checks and optional crew server |

1. Change a source file.
2. `node tools/build.cjs` puts everything together.
3. `node tools/check.cjs` runs the quick checks. That takes a few seconds.
4. `node tests/run.cjs` opens the site in an invisible Chrome and really clicks, rides and plays, also with accounts. That takes 10 to 25 minutes, depending on the computer.
5. Put it online: [docs/PUBLISHING.md](docs/PUBLISHING.md).

The commands need [Node.js](https://nodejs.org) 22 or newer and nothing else. Playing and uploading don't need it.

## How the page works

- **Addresses.** `#/games`, `#/settings` and so on are pages of the launcher. `#drift-rng`, `#snake` and so on start a game, so every old link still works.
- **Play opens a new tab.** That tab is this same page, showing only the game. Pressing Play again brings the open tab back instead of starting a second copy.
- **One tab per game.** The big games keep the save in memory and always write all of it, so two copies would overwrite each other. A second tab asks before it takes over, and the first one saves before it lets go.
- **SF Wheelie Life and Drift RNG are packed exactly as they are.** The build puts their files into the page byte for byte, and `tools/check.cjs` compares their fingerprints. pool24z stays in its folder, and the page opens it from there.
- **The games don't know about accounts.** They always read and write the same keys. When somebody signs in, the guest's saves are put aside and the account's come in. Signing out swaps them back.
- **Cloud saves never overwrite anything by surprise.** When two computers played, small things such as records are put together. For a big game the player picks a save, and the other one stays as an older version.
- **Statuses are honest.** A game gets a Play button only when it has something to start and its status is Playable, Beta or Development break. Coming soon and Maintenance never have one.
- **Slower computers.** With 4 processor threads or 4 GB of memory or less, blur and moving stars are switched off. Players can choose for themselves in Settings.

## Rules for every update

1. Never rename or reuse a save key. People would lose their progress. The list is in [games/README.md](games/README.md).
2. Never put passwords, private keys or access tokens in this folder. Everything here is public. `tools/check.cjs` looks for them, but it can't recognize every kind.
3. Give each changed game a new version, build number and date in `games.json`, and an entry in `updates.json`.
4. If the server changed too, update it before the website.
5. Don't upload when a check fails.

## The Big Leap

| Phase | What | State |
| --- | --- | --- |
| 1 | Launcher: menu, game cards, clock, announcements, themes, save guard, backups | Beta. [Report](docs/PHASE-1.md) |
| 2 | Accounts, cloud saves, achievements, feedback box, admin dashboard | Beta. Built, but off until a server is connected. [Report](docs/PHASE-2.md) |
| Games update | Table Tennis, Roll a Username for everybody, ten better mini games, Drift RNG! 2.0 | Beta. [Report](docs/GAMES-UPDATE.md) |
| pool24z | A 3D pool game with five ways to play, seven rooms and 30 secrets | Beta. [Test report](games/pool24z/TEST-REPORT.md) |
| 3 to 8 | Skate Life, Airport Tycoon, 3D Chess, Restaurant Job Simulator, Arena Shooter, Berb OS | Not started. Shown as Coming soon |
| 9 | More multiplayer, speed, polish | Not started |
