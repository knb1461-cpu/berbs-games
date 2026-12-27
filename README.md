# Berb's Games

SF Wheelie Life, Drift RNG!, Roll a Username and ten mini games, in one launcher with a duck in charge.

The whole website is one file: `index.html`. It needs no server, no packages and no account. Progress is saved in the player's own browser.

## Look at it on your computer

Double-click `index.html`.

To see it exactly the way a website shows it, start the small test server and open http://localhost:8080:

```
node tools/serve.cjs
```

## Change something

`index.html` is put together from the files below. Don't edit it by hand, because the next build would undo your change.

| Where | What it is |
| --- | --- |
| `content/announcements.json` | The announcement bar, and the switch that puts a game under maintenance |
| `src/data/games.json` | Every game: title, text, status, version, build number, categories |
| `src/data/updates.json` | The What's New page |
| `src/js/`, `src/styles/`, `src/art/` | The launcher itself |
| `games/` | The games. [games/README.md](games/README.md) explains saves and how to add a game |
| `tools/`, `tests/` | Build, quick checks and browser tests |
| `sf-wheelie/` | SF Wheelie Life's own changelog, checks and optional crew server |

1. Change a source file.
2. `node tools/build.cjs` builds `index.html`.
3. `node tools/check.cjs` runs the quick checks. It takes about 5 seconds.
4. `node tests/run.cjs` opens the site in an invisible Chrome and really clicks, rides and plays. It takes about 2 minutes.
5. Put it online: [docs/PUBLISHING.md](docs/PUBLISHING.md).

The commands need [Node.js](https://nodejs.org) 22 or newer. Playing and uploading don't.

## How the page works

- **Addresses.** `#/games`, `#/settings` and so on are pages of the launcher. `#drift-rng`, `#snake` and so on start a game, so every old link still works.
- **Play opens a new tab.** That tab is this same page, showing only the game. Pressing Play again brings the open tab back instead of starting a second copy.
- **One tab per game.** Both big games keep the save in memory and write all of it when they close, so two copies would overwrite each other. A second tab asks before it takes over, and the first one saves before it lets go.
- **The two big games are packed, never changed.** The build puts their files into the page byte for byte, and `tools/check.cjs` compares their fingerprints.
- **Statuses are honest.** A game gets a Play button only when it has something to start and its status is Playable, Beta or Development break. Coming soon and Maintenance never have one.
- **Slower computers.** With 4 processor threads or 4 GB of memory or less, blur and moving stars are switched off. Players can choose for themselves in Settings.

## Rules for every update

1. Never rename or reuse a save key. People would lose their progress. The list is in [games/README.md](games/README.md).
2. Never put passwords, private keys or access tokens in this folder. Everything here is public. `tools/check.cjs` looks for them, but it can't recognize every kind.
3. Give each changed game a new version, build number and date in `games.json`, and an entry in `updates.json`.
4. Don't upload when a check fails.

## The Big Leap

| Phase | What | State |
| --- | --- | --- |
| 1 | Launcher: menu, game cards, clock, announcements, themes, save guard, backups | Beta. [Report](docs/PHASE-1.md) |
| 2 | Accounts, cloud saves, admin dashboard, feedback form | Not started. Needs a backend, see [PUBLISHING.md](docs/PUBLISHING.md#what-phase-2-needs) |
| 3 to 8 | Skate Life, Airport Tycoon, 3D Chess, Restaurant Job Simulator, Arena Shooter, Berb OS | Not started. Shown as Coming soon |
| 9 | More multiplayer, speed, polish | Not started |
