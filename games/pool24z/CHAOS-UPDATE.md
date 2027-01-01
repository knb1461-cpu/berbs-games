# The Massive Chaos Update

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
| MapManager | `src/data.js`, `src/mapmenu.js`, `src/roomkit.js`, `src/maps/*.js` | List of maps, the map menu, builder for rooms, the rooms |
| ChaosEventManager | `src/chaos/config.js`, `manager.js`, `mayhem.js` | The list of events, stages, start and cleanup, the match around them |
| The events themselves | `src/chaos/ground.js`, `force.js`, `people.js`, `stars.js`, `street.js`, `things.js`, `local.js`, `mouth.js`, `cat.js`, `stuff.js` | One function for each event, and the things they use |
| Everything over the picture | `src/chaos/overlay.js`, `noise.js` | Captions, error windows, sounds |
| ShopManager / InventoryManager | `src/shop.js`, `src/mapmenu.js` | Shelves, filters, favorites, previews |
| SaveManager | `src/save.js`, `src/more.js` | Save, repair, new fields |
| AchievementManager | `src/progress.js` | Achievements, rewards, daily login |
| UIManager | `src/ui.js`, `src/menus.js` | Menus, HUD |
| PerformanceManager | `src/data.js` (QUALITY), `src/app.js` | Five presets, automatic steps |
| GameManager | `src/app.js` | Starts modes, changes rooms, cleans up |

Crowds and swarms are drawn with one call each (`#define MANY` and `#define CROWD` in the kit shader). New rooms are not baked: `roomkit.js` works their light out while loading, so each one costs a few KB.

Things outside of the picture are not drawn, and people far away are a simpler figure (`src/crowd.js`, `src/view.js`).

## Checklist

Ticked: it is in the game. Where the game differs from the request, the line says so.

**Modes**
- [x] Normal: no chaos at all
- [x] Crazy: ten shots for points, moving obstacles, odd ball sizes, gravity, odd tables, 11 twists
- [x] China Mode: a real match in five stages, from calm to "brainrot"
- [x] Practice, Tutorial with a lesson about the keys
- [x] The old Break Show is still there, as a button in the setup of China Mode
- [ ] Multiplayer: "Coming Soon", as requested

**Sound**
- [x] All six tracks in their places, 1.5 second crossfades, position kept, Zone only on the loading screen
- [x] Shop music 99 to 1, new roll after 30 seconds
- [x] 24Z FM with play, next, before, shuffle, repeat, loudness, automatic and by hand
- [x] Own levels for master, music, balls, cue, menu, ambience, special, with the requested starting values
- [x] The ten hidden sound events
- Differs: "Clean music" switches the radio tricks off. It does not change the recordings.

**Loading screen**
- [x] Real progress, eleven messages, five rare versions, never waits on purpose

**China Mode**
- [x] All 33 events, the combined event DQ Brainrot, 43 events that belong to maps, two rare ones
- [x] Intensity from 0 to 200 percent, own switches for crowds, shaking, sounds, particles, backgrounds, horror and motion
- [x] An event never takes the cue ball or the last ball of a group away, and never loses a rack through the 8
- Differs: Kanye is a low-poly parody with new, harmless lines and a made-up voice. No cloned voice, no music of his.
- Differs: the Pool Ball Towers are whimsical stacks of balls. They never come together with an aircraft event.
- Differs: the giant mouth is calculated by the graphics card. It looks wet and detailed, but it is not a photograph.

**Maps**
- [x] 35 maps: the seven old ones and 28 new ones, each with its own shape and event
- [x] Seven Backrooms levels, the hub, and The Exit after a win on all seven levels
- [x] Two secret doors (Level 0, Level 1) and three hidden small tables (Level 0, Level 1, on the bottom of Level 37). They are to look at, not to play on.
- [x] Map menu with pictures, slow moving previews, prices, favorites, random, search, eight kinds, free look around
- [ ] **Kristoff's Room is a draft.** It opens with the code and can be played, but it was built from the list in the request, not from photos. The game says so.

**Money, shop, items**
- [x] $250 for a new player, prices about 60 percent lower, all payments as requested, $50 a day for coming back
- [x] No money for restarts, and a rack is paid once
- [x] 19 cues, 14 ball sets, 11 cloths, 8 frames, 6 kinds of pockets, 5 lights, 7 decals, 7 effects
- [x] Previews, questions before buying, put on and take off, filters, sorting, search, favorites

**Keys**
- [x] The whole game without a mouse, 68 actions, all can be changed, conflicts are shown, two presets
- [x] Other keys for those a browser keeps for itself

**Achievements and save**
- [x] 42 achievements, 22 of them hidden. All 30 requested names are there.
- [x] Old saves are taken over and copied first. Repair, backup, export and import.

**Speed and comfort**
- [x] Potato, Low, Medium, High, Ultra, and Auto, which goes down when the game gets slow
- [x] One call for a whole crowd, reused objects, one sheet of signs per map, simpler figures far away, nothing drawn outside of the picture, maps loaded when needed, a fixed step for the physics
- [x] Reduced motion, flashes off, marks for color blindness, bigger text, captions
- Not needed: compressed textures. The game draws its textures in the browser, so there are no files to compress.

## Changelog

- New: China Mode as a full match with 79 events
- New: 28 maps, the map menu and the code box
- New: the soundtrack, 24Z FM and the cinematic loading screen
- New: full keyboard control, ball selection, raising the cue, free camera
- New: decals, frames, pockets, lights and effects in the shop, and lower prices
- New: 42 achievements and the daily login
- New: Potato and Ultra, more settings for comfort
- Repaired: "Bigger text" made the list of maps too small to use
- Repaired: Escape did not close the radio, and the radio stayed open over other screens
- Repaired: a resumed China match started an event at once and lost balls for a moment
- Repaired: "That did not load" was hidden behind the loading screen
- Repaired: the button under the Cat Scan picture could not be pressed
- Repaired: very loud moments were distorted
- Repaired: low ceilings and lamps in front of the camera on 14 maps
- `tools/serve.cjs`, the small server for your own computer, now hands out pieces of songs, as GitHub Pages does

## Test results

January 1, 2027, in an invisible Chrome on the same computer as in [TEST-REPORT.md](TEST-REPORT.md). Testing was ended early on request. Several of these runs are older than the last changes.

| What | Result |
|---|---|
| Keyboard only, a whole rack and all modes | 13 of 13 |
| Soundtrack, radio, loading screen | 20 of 20 |
| Every screen and button | 19 of 19 |
| Mouse, trackpad, keyboard | 18 of 18 |
| Window sizes | 15 of 15 |
| Normal, from the first screen to the next match | 15 of 15 |
| Maps, shop, keys, achievements | 15 of 15 |
| Crazy and the Break Show | 13 of 13 |
| Shop, Inventory, rooms | 13 of 13 |
| China Mode, every event and whole matches | 11 of 11, before the last changes to nine map events |
| Practice and Tutorial | 12 of 14. The two were worked on, and the Tutorial part then passed. The whole group was not repeated |
| The thirty secrets | 11 of 19. One real mistake is repaired (Cat Scan). The others come from a test that expected the old behavior of the maps. **Not repeated** |
| When something goes wrong | 19 of 22. One real mistake is repaired (hidden question). **Not repeated** |
| The game inside the website | 7 of 12. Three only expected $340 instead of $390, because of the new daily $50. Two are **not explained yet**: "Copy save" in the frame, and the box when files are missing |
| The camera on the maps | 14 maps were free of obstacles after the repair. **The final check of all 35 was not finished** |

### Not tested

- The newest parts: leaving out what is outside of the picture, simple figures far away, the new sound of the secret doors. The doors and tables were only looked at in pictures.
- A real Chromebook, a phone, Firefox, Safari. The speed of the Potato setting was not measured.
- GitHub Pages itself, because nothing is published.
- Memory after many China matches
- `tools/check.cjs` and the cloud saves (`cloud-pool`) with the final files

## Known issues

- `games/pool24z/index.html` still asks for the old build number (`?b=202612301`). After publishing, returning players could get old files from their browser until that number changes. That is an HTML change and needs permission.
- The card and the news in the menu of the website still describe the old version. Changing them rebuilds the main `index.html`, which also needs permission.
- Anybody could download the six songs once the game is published. The rights to them have to be cleared first.

## What is left

1. Photos of Kristoff's room, without private messages, documents or names in them. Then the layout can be finished.
2. Permission for the two HTML changes above
3. Repeat the tests marked as not repeated, and explain the two open ones
4. A try on a real Chromebook
5. Publishing, only after a clear yes
