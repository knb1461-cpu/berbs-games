# The Massive Chaos Update: progress

This file says what is done, what is not, and how the new parts fit together. A box is only ticked when the feature works in the game.

## Rules for this update

- Work on the branch `beta/pool24z-chaos`. Nothing is pushed, merged or published without a clear yes.
- No HTML file is changed: not `index.html` of the website, not `games/pool24z/index.html`. The builder leaves the page alone.
- Other games stay as they are. No standalone page. No birds.
- Saves keep their key `pool24z.save.1` and version 1. New things live in `more`. Before the first change the old save is copied to `pool24z.save.1.before-chaos`.
- The track `zone-backrooms.mp3` plays only on loading screens.

## How it fits together

| Part | File | What it does |
|---|---|---|
| InputManager | `src/keys.js` | Every action, its keys, presets, conflicts |
| PhysicsManager | `src/physics.js` | Unchanged engine plus cue elevation; events plug into `sim.fx` |
| CameraManager | `src/cameras.js`, `src/session.js` | Three views, free turning and height |
| AudioManager | `src/radio.js`, `src/sound.js` | Six tracks, crossfades, radio; calculated effects as before |
| LoadingManager | `src/loading.js` | The cinematic loading screen with real progress |
| MapManager | `src/maps.js`, `src/roomkit.js`, `src/maps/*.js` | List of maps, builder for rooms, the rooms |
| ChaosEventManager | `src/chaos/manager.js`, `src/chaos/events-*.js` | 33 events, map events, stages, cleanup |
| ShopManager / InventoryManager | `src/shop.js`, `src/mapmenu.js` | Shelves, filters, favorites, previews |
| SaveManager | `src/save.js`, `src/more.js` | Save, repair, new fields |
| AchievementManager | `src/progress.js` | Achievements, rewards, daily login |
| UIManager | `src/ui.js`, `src/menus.js` | Menus, HUD |
| PerformanceManager | `src/data.js` (QUALITY), `src/app.js` | Five presets, automatic steps |
| GameManager | `src/app.js` | Starts modes, changes rooms, cleans up |

Crowds and swarms are drawn with one call each (`#define MANY` and `#define CROWD` in the kit shader). New rooms are not baked: `roomkit.js` works their light out while loading, so each one costs a few KB.

## Checklist

(ticked at the end of each step)
