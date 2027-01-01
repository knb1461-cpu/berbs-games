# Putting it online

The website is https://knb1461-cpu.github.io/berbs-games/. GitHub Pages shows whatever is on the `main` branch, a minute or two after it changes. It only hands out files, and it needs no settings. Accounts and cloud saves run on a server of their own: [ACCOUNTS-SETUP.md](ACCOUNTS-SETUP.md).

Before every upload, run `node tools/check.cjs`. If it says a check failed, don't upload.

## Go live

**With git:** push to `main`.

**In the browser:**

1. On github.com, open the repository, choose **Add file**, then **Upload files**.
2. Open the `berbs-games` folder on your computer. Drag the folders `src`, `backend` and `docs` onto the page and press **Commit changes**.
3. Do it again with everything else in the folder, but without `games`. If you see a folder called `.git`, leave that one out too.
4. On github.com, open the folder `games`, then **Add file** and **Upload files** again. Drag everything from your own `games` folder onto the page, but without `pool24z`.
5. On github.com, open `games`, `pool24z` and then `src`. From your own `games/pool24z/src`, upload the folders `show` and `chaos` there, and after that everything else in `src`.
6. Go back to `games/pool24z` on github.com. Upload everything else from your own `games/pool24z`, but without `src` and without `SOLUTIONS.md`. That list would give the secrets away.
7. Wait a minute or two and reload the site with Ctrl+F5.

It takes six rounds because GitHub accepts [100 files at once](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), and there are more than 400.

In a hurry? `index.html`, `admin.html` and the folder `games/pool24z` are the complete site. Upload the rest soon after, because the next update is built from it.

**Look before you drag.** Dragging takes everything in the folder. Your key file, recovery codes and downloaded saves must never be in it.

**Don't upload an older copy of the project over a newer one.** A copy from before December 22, 2026 still has SF Wheelie Life 3.8.

## Try something first, next to the live site

This way the page people use stays untouched, and you can test with your own real saves, for example on a Chromebook.

1. Make a folder called `beta` on your computer and copy the new `index.html` and `admin.html` into it. To try pool24z there too, copy its folder as well, so that it becomes `beta/games/pool24z`.
2. Upload that folder the same way, then open the site's address with `beta/` at the end.

Both pages share the same saves, because they have the same web address. That is what makes it a real test. If a server is connected, accounts you make there are real ones too.

## Go back

Every earlier version stays on GitHub. Open `index.html` in the repository, choose **History**, open the version you want, download it and upload it again as `index.html`. Saves are not affected: the original page still reads everything the new one leaves behind. This is tested.

A version from before accounts knows nothing about them. Whoever is signed in keeps playing with the account's saves in that browser, and the guest's come back once the newer version is online again.

## Announcements

**With the dashboard:** open the website's address with `admin.html` at the end. It works once a server is connected. You see a preview while you type, and it can plan, end and reuse announcements. After the first one you save there, only the dashboard's list counts.

**Without it:** open `content/announcements.json` on github.com, press the pencil, change it and commit. Open pages look for a newer file every ten minutes.

```json
{
  "updated": "2027-01-10T12:00:00-08:00",
  "announcements": [
    {
      "id": "january-event",
      "type": "event",
      "title": "Double duck weekend",
      "message": "Twice the ducks until Sunday.",
      "publishAt": "2027-01-15T18:00:00-08:00",
      "expiresAt": "2027-01-18T00:00:00-08:00",
      "dismissible": true,
      "link": { "label": "What is this?", "to": "#/whats-new" }
    }
  ],
  "gameStatus": {}
}
```

| Field | Meaning |
| --- | --- |
| `updated` | The time of your change. A file that is older than the page's own copy is ignored |
| `id` | A new name for each announcement. People who hid one never see that `id` again |
| `type` | `news` blue, `update` yellow, `urgent` red, `release` green, `event` purple. The most serious one shows first |
| `publishAt`, `expiresAt` | When it appears and disappears by itself. `-08:00` is Pacific winter time, `-07:00` summer time |
| `dismissible` | `false` takes away the X, so nobody can hide it |
| `link` | Optional. A page of the site such as `#/whats-new`, or an address that starts with `https://` |

Expired announcements stay on the What's New page until you delete them.

**Put a game under maintenance:** `"gameStatus": { "drift": "maintenance" }`. Its Play button switches off and its direct link says it is under repair. Take the entry out to bring the game back. The names are the `id`s in `src/data/games.json`.

If the file has a mistake in it, the page ignores it and shows its built-in announcements.

Only people who can edit the repository can change this file.

## Settings for the tools

Nothing is required. These can be set as environment variables:

| Name | Used by | Meaning |
| --- | --- | --- |
| `PORT` | `tools/serve.cjs`, `tools/preview.cjs`, `sf-wheelie/crew-server.cjs` | Port to listen on. If not set, 8080, and 8090 for the preview |
| `HOST` | `sf-wheelie/crew-server.cjs` | Address to listen on, only this computer if not set |
| `CHROME`, `GIT` | `tests/run.cjs` | Full path, if they aren't found by themselves |
| `FULL=1`, `SHOTS=<folder>` | `tests/run.cjs` | Print every test line, save pictures |
| `LAG=300` | `tests/run.cjs`, `tools/preview.cjs` | Makes the pretend account server as slow as a real one. The number is in milliseconds |
| `LANES=1`, `LIMIT=1200` | `tests/run.cjs` | For slow computers: one suite after the other, and twenty minutes for each instead of ten |

The account server has settings of its own. They are in [ACCOUNTS-SETUP.md](ACCOUNTS-SETUP.md#settings-of-the-server).

## What Phase 2 needs

Accounts, cloud saves, the feedback box and the dashboard are built. They can't run on GitHub Pages alone, because a server has to check passwords, saves and admin rights. Until one is connected, the website says that accounts are not switched on yet, and everything else works as before.

The owner connects it once, step by step: [ACCOUNTS-SETUP.md](ACCOUNTS-SETUP.md). Nobody else can do that part, because it needs an account at Supabase and keys that must stay private.

Why Supabase: it handles sign-in itself, so this project never stores a password, and its free plan is enough to start. Cloudflare Workers was the other candidate, but its free plan allows [10 ms of computing per request](https://developers.cloudflare.com/workers/platform/limits/), too little to check a PIN safely.
