# Putting it online

The website is https://knb1461-cpu.github.io/berbs-games/. GitHub Pages shows whatever is on the `main` branch, a minute or two after it changes. It only hands out files: there is no server, no backend and there are no environment variables to set.

Before every upload, run `node tools/check.cjs`. If it says a check failed, don't upload.

## Go live

**With git:** push to `main`.

**In the browser:**

1. On github.com, open the repository, choose **Add file**, then **Upload files**.
2. Open the `berbs-games` folder on your computer, select everything in it and drag it onto the page. If you see a folder called `.git`, leave that one out.
3. Press **Commit changes** and wait a minute or two. Reload the site with Ctrl+F5.

GitHub takes up to [100 files at once, 25 MiB each](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository). Everything here fits in one go.

In a hurry? `index.html` alone is the complete site. Upload the rest soon after, because the next update is built from it.

**Don't upload an older copy of the project over a newer one.** A copy from before December 22, 2026 still has SF Wheelie Life 3.8.

## Try something first, next to the live site

This way the page people use stays untouched, and you can test with your own real saves, for example on a Chromebook.

1. Make a folder called `beta` on your computer and copy the new `index.html` into it.
2. Upload that folder the same way, then open the site's address with `beta/` at the end.

Both pages share the same saves, because they have the same web address. That is what makes it a real test.

## Go back

Every earlier version stays on GitHub. Open `index.html` in the repository, choose **History**, open the version you want, download it and upload it again as `index.html`. Saves are not affected: the original page still reads everything the new one leaves behind. This is tested.

## Announcements

Open `content/announcements.json` on github.com, press the pencil, change it and commit. Open pages look for a newer file every ten minutes.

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

Only people who can edit the repository can do this. A dashboard with an admin login is part of Phase 2.

## Settings for the tools

Nothing is required. These can be set as environment variables:

| Name | Used by | Meaning |
| --- | --- | --- |
| `PORT` | `tools/serve.cjs`, `sf-wheelie/crew-server.cjs` | Port to listen on, 8080 if not set |
| `HOST` | `sf-wheelie/crew-server.cjs` | Address to listen on, only this computer if not set |
| `CHROME`, `GIT` | `tests/run.cjs` | Full path, if they aren't found by themselves |
| `FULL=1`, `SHOTS=<folder>` | `tests/run.cjs` | Print every test line, save pictures |

## What Phase 2 needs

Accounts, cloud saves, the admin dashboard and the feedback form can't be done with GitHub Pages alone, because a server has to check passwords, saves and admin rights. Nothing of this is built yet.

The plan is [Supabase](https://supabase.com/pricing). It handles sign-in and sessions itself, so this project never has to store passwords. Its database can enforce who may read or change what, and small server functions can check the admin PIN and the USB key file. Its free plan covers [two projects](https://supabase.com/docs/guides/platform/billing-on-supabase), and a free project pauses after a week without activity. Cloudflare Workers was the other candidate, but its free plan allows [10 ms of computing per request](https://developers.cloudflare.com/workers/platform/limits/), too little to check a password safely. These limits are from December 2026. Look at them again before signing up.

What the site owner has to do, because it can't be done by anyone else:

1. Create the Supabase account and one project.
2. Keep the project's secret keys, the admin PIN and the USB key file private. They go into the service's own secret settings, never into this folder, a chat or a screenshot.
3. Decide who may be an admin.

The page itself gets only the project's public address and public key, which are made to be seen.
