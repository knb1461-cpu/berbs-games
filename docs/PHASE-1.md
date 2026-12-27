# Phase 1 report: the new launcher

December 27, 2026. Launcher 2.0 beta, build 2026.12.27.1.

## What works

- **Menu:** Home, All Games, Mini Games, Recently Played, Favorites, What's New, Berb OS, Profile, Settings, About. On phones it becomes a bar at the bottom.
- **Finding games:** search, categories, featured games, Continue Playing, a mini game of the day, NEW and UPDATED badges.
- **Statuses:** Playable, Beta, Coming soon, Maintenance, Development break. Only games that really start have a Play button.
- **SF Wheelie Life** is untouched and playable, with its development break sign under the card.
- **Play opens a new tab.** Old links to every game still work.
- **Save guard:** the same game can't run in two tabs and overwrite itself.
- **Backups:** download every save as one file and load it again, with Undo.
- **Announcement bar** in five colors, with start and end times. It always says "Berb's Games", so nobody takes it for a real emergency alert.
- **Clock** with seconds, date and time zone. Dark, light and classic purple themes. Loading screen, stars, and a setting for less motion or fewer effects.
- **What's New** with every version, build number and date.

## What was tested

In an invisible Chrome on a Windows PC, with real clicks and keys:

- The last full run was 123 tests. 120 passed. The other 3 led to two real problems, and both were fixed:
  - Closing a game and opening it again at once said it was still open. Now it waits a moment and starts by itself. 18 of 18 quick tries started.
  - The first click with sound held up everything behind it, more than a second on a busy computer. Now the click does its work first.
- The full run was not repeated after those two fixes, and the new tests for them have not been run yet.
- Saves made on the original page still work in the new one, and the original page still reads them afterwards.
- A signed-in SF Wheelie Life rider who presses Home keeps the last moments of the ride: 8 of 8 times here, 0 of 8 on the original page.
- Eleven pages at nine screen sizes, from 320 x 568 to 1920 x 1080. Text contrast in all three themes.
- `tools/check.cjs` caught 11 of 11 mistakes that were made on purpose in a copy.

Not tested: a real Chromebook, how the sounds sound, and crew invites between two devices.

## Not finished

- Accounts, cloud saves, the admin dashboard and the feedback form. They need a server. Until then everything is saved in the browser only.
- Skate Life, Airport Tycoon, 3D Chess, Restaurant Job Simulator, the Arena Shooter and Berb OS. They are shown as Coming soon.
- Chromebooks don't come with Comic Sans, so they show another round font.

## Next

Phase 2: accounts, cloud saves and the admin dashboard. [PUBLISHING.md](PUBLISHING.md#what-phase-2-needs) lists what it needs.
