# The server

One function and one database on [Supabase](https://supabase.com). [docs/ACCOUNTS-SETUP.md](../docs/ACCOUNTS-SETUP.md) explains how to put them online.

| File | What it is |
| --- | --- |
| `schema.sql` | The tables. Safe to run again |
| `src/` | The sources of the function |
| `berbs-api/index.ts` | The function in one file, ready to paste. Made by `node tools/build.cjs`, so don't edit it |
| `../src/shared/rules.js` | What a valid name, save and achievement is. The website and the server use the same file |

## Who may do what

- **The browser can't reach the tables.** They are locked for everybody but the function, which has the secret key.
- **Signing in** happens at Supabase Auth, straight from the website. It keeps the passwords. The function never stores one.
- **Every request is checked again.** The function asks Supabase Auth who a sign-in belongs to, and then only touches rows of that player.
- **The dashboard** needs the admin's account, the PIN and an answer signed by the key file. The server only knows the public half of the key.

## Requests

Everything is a POST to `/functions/v1/berbs-api` with JSON in it: `{"action":"...","token":"...", ...}`. The answer is `{"ok":true, ...}` or `{"ok":false,"code":"...","message":"..."}`. The message is written for players. A GET says whether the set-up is complete and which code is running.

| Actions | For whom |
| --- | --- |
| `content` | Everybody: announcements, game status, changelog, website settings |
| `signup`, `recover`, `feedback` | Everybody, with limits |
| `me`, `profile.set`, `account.password`, `account.code`, `account.export`, `account.delete` | The signed-in player |
| `saves.list`, `saves.get`, `saves.put`, `saves.history`, `saves.keep`, `saves.restore` | The signed-in player |
| `admin.setup`, `admin.challenge`, `admin.unlock` | Opening the dashboard |
| All other `admin.*` actions | An open dashboard: its own short-lived session on top of the sign-in |

Browsers send a request again by themselves when a connection breaks. So every action copes with arriving twice, and the page makes up the ids of new things.

## How saves stay safe

1. Each kind of save (a "slot") counts its versions. An upload names the version it was made from.
2. If that is still the newest one, the new save goes in. The database checks this in the same step, so two computers can never both win.
3. If not, the answer is `conflict` with the newest save. The page puts small things such as records and favorites together. For the two big games the player picks.
4. A save that gets replaced becomes an older version. The five newest stay, and one for each of the five days before.
5. A save from a newer version of a game is never replaced by an older page.
6. Achievements come from the save itself. A save with numbers that contradict each other is kept, but it earns nothing.

## Change something

1. Change a file in `src/` or `schema.sql`, then run `node tools/build.cjs`.
2. `node tests/run.cjs server-accounts server-saves server-admin save-rules try-server` tests it. No Supabase is needed: `tools/standin.cjs` runs the real function on a small copy of what Supabase does.
3. Put it online the way [ACCOUNTS-SETUP.md](../docs/ACCOUNTS-SETUP.md#later-updates) says, and run `node tools/try-server.cjs` against the real thing. The stand-in is not Supabase, so this step matters.

A new table has to be locked like the others at the end of `schema.sql`. The tests fail if one is left open.
