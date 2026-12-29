# Drift RNG!

Beta 2.0. The whole game is `game.html`: one page with several script blocks that share their names. It loads nothing from anywhere else, and the launcher runs it in its own frame. All cars, buildings, sounds and songs are made by the code itself.

## Controls

| | Keys | Gamepad | Phone |
| --- | --- | --- | --- |
| Drive | WASD or arrow keys | Right and left trigger, left stick or d-pad | The pedals. A finger can slide from one to the next |
| Handbrake | Space | A or RB | Slide |
| Back to the road | R | B | A button shows up when the car is stuck |
| Phone, map, view | P, M, C | Start, Select, Y | The buttons |
| Next song, camera app | N, K | In the phone | In the phone |

In menus the arrow keys and the d-pad reach every button. Left and right change a slider or a list. All letters can be changed in the settings.

## Where things are

| Look for | What it does |
| --- | --- |
| `sides`, `eyes`, `makeCar` | The outline and the lights of the 15 cars |
| `locations`, `jobs`, `cats`, `courses` | Every place, delivery, lucky cat and race, with rivals and prizes |
| `goals`, `tasks` | Awards, and the challenges a day picks three from |
| `odds`, `rollRank`, `drop` | The chances of a pack, and drawing it. The prize is saved before the reel turns |
| `songs`, `writeSong` | The radio. Songs are lists of notes, and the synthesizer writes them into memory once |
| `moods`, `skyNow` | Day, evening, night and rain |
| `keepUp` | Makes the picture softer on a slow computer, and sharp again when there is time |

After changing a prize, a goal, a rival or a street, run `node tests/run.cjs drift-rules`. Its test drivers race every rival and slide through every event with the game's real physics, and it checks that every place can be reached.

## What is saved

One value, `portAzure.save.v3`, with a second copy in `portAzure.save.v3.backup`. Everything from version 1.0 kept its shape and its name. Version 2.0 put everything new into one part called `plus`, so the old version can still read a new save and doesn't throw anything away.

| In `plus` | What |
| --- | --- |
| `time`, `rain`, `radio`, `music` | The choices on the "World & radio" page |
| `best` | Best score of each event, for the stars |
| `times`, `beat`, `won` | Best time in hundredths of a second, rivals beaten on each course, and all races won |
| `cats`, `near`, `photos` | Cats found, close calls, pictures taken |
| `coach` | How far a new player is in the first lesson |
| `day`, `did`, `paid` | Today's three challenges |

`tidyPlus` throws out whatever doesn't belong there. To save something new, add it to `plusStart` and to `tidyPlus`, and leave `initial` and `stock` as they are: the launcher compares new saves with them to see whether somebody has really played.
