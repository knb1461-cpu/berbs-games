# Switching on accounts and cloud saves

The website already has accounts, cloud saves, a feedback box and an admin dashboard inside. They stay off until the website knows a server. This guide sets that server up with [Supabase](https://supabase.com). The free plan is enough to start.

Only the owner of the website can do this. The button names are from December 2026. If one is missing, look for something close to it.

Want to see it first? `node tools/preview.cjs` shows everything on your own computer, with a pretend server.

## What is public and what is secret

| What | Who may see it |
| --- | --- |
| The project's address (`https://....supabase.co`) and its publishable key (`sb_publishable_...`) | Everybody. They are inside the website |
| The secret key (`sb_secret_...`) | Nobody. You never have to copy it anywhere |
| Database password, set-up code, PIN, recovery codes, key file | Only you. Never in this folder, a chat or a screenshot |

Use a strong password and two-factor sign-in for Supabase and for GitHub. Whoever gets into one of them controls the website.

## 1. Make the project

1. Make an account on https://supabase.com. Read the [terms](https://supabase.com/terms) before you agree. They say the service is mainly for business and professional use, and they don't name a minimum age. If you are not an adult yet, do this together with a parent.
2. Make a new project on the Free plan. Any name works. Pick the region closest to your players. Let Supabase make the database password and keep it private. This guide never needs it.
3. If you see a switch called **Enable Data API**, leave it on. The server uses it. **Automatically expose new tables** can be on or off.

## 2. Make the tables

1. Open **SQL Editor** and start a new query.
2. Copy everything from `backend/schema.sql` into it and press **Run**.

If Supabase asks whether you are sure, that is normal. The script makes 17 tables and locks them. It deletes nothing, and running it again does no harm. A hint like "RLS enabled, no policy" is on purpose: only the server can reach these tables.

## 3. Put the server function in

1. Open **Edge Functions**, then **Deploy a new function**, then **Via Editor**.
2. Name it `berbs-api`, exactly like that.
3. Delete the example code, copy everything from `backend/berbs-api/index.ts` into it and press **Deploy function**.
4. Open the function's **Details** and switch its JWT check off. It is called **Verify JWT with legacy secret** or **Enforce JWT Verification**. Save.

The last step sounds wrong, but it isn't. That switch belongs to an older kind of key. The function checks every sign-in by itself.

## 4. Pick a set-up code

Open **Edge Functions**, then **Secrets**. Add one:

| Key | Value |
| --- | --- |
| `ADMIN_SETUP_CODE` | A long random text, 16 characters or more. Let a password manager make it, or type five random words |

This code makes you the admin. It works once.

## 5. Set the sign-in switches

Open **Authentication**, then **Sign In / Providers**.

| Switch | Set it to | Why |
| --- | --- | --- |
| Allow new users to sign up | **Off** | Players join through the website's own server. It checks names and passwords |
| Allow anonymous sign-ins, Allow manual linking | Off | Not used |
| Email (in the list of providers) | **On** | Signing in uses it behind the scenes. No email is ever asked for or sent |
| Inside Email: Confirm email, Secure email change, Secure password change, and Require current password if you see it | On | So nobody can change these behind the website's back |

## 6. Look whether it works

Open this address in a browser, with your own project's name in it:

```
https://YOUR-PROJECT.supabase.co/functions/v1/berbs-api
```

You want to see `"ok":true`, `"database":"ready"` and `"adminSetup":"a set-up code is set"`.

| It says | Do this |
| --- | --- |
| `Missing authorization header`, or error 401 | The JWT check is still on. Step 3, number 4 |
| Not found, or error 404 | The function has another name than `berbs-api` |
| `missing: run backend/schema.sql` | Step 2 |
| `no answer` | Open **Integrations**, then **Data API**, and switch **Enable Data API** on |
| `no set-up code` | Step 4. The name must be spelled exactly, and the code needs 16 characters or more |

## 7. Tell the website

1. In Supabase, press **Connect**. It shows the project's address and the publishable key. The key is also under **Settings**, **API Keys**.
2. Put both into `src/data/backend.json`:

   ```json
   {"url":"https://abcdefgh.supabase.co","key":"sb_publishable_..."}
   ```

3. In `src/data/updates.json`, take out the line that says accounts are not switched on yet.
4. Run `node tools/build.cjs`, then `node tools/check.cjs`.

If somebody builds the website for you, these two values are all they need, and both are public. The build stops if it finds a secret key.

## 8. Let the computer test it

```
node tools/try-server.cjs
```

It makes two players who don't exist, does everything a player can do, and deletes them again. Every line has to say PASS. A line that says FAIL also says what to change.

## 9. Put it online

Follow [PUBLISHING.md](PUBLISHING.md). Try it in the `beta` folder first, with `index.html` and `admin.html`. An account you make there is a real one.

## 10. Open your dashboard

1. On the website, go to Profile and press **Create account**. This one becomes the admin, so give it a strong password that you use nowhere else. Save the recovery code.
2. Plug in your USB drive. Open the website's address with `admin.html` at the end and sign in.
3. Fill in the set-up code from step 4 and pick a PIN with 6 to 12 digits.
4. Press **Make the key file** and save `berbs-admin-key.json` straight onto the USB drive. If it lands in Downloads, move it to the drive, so no copy stays on the computer. Then drop it into the box and press **Finish**.
5. You get eight recovery codes. Write them on paper and keep them away from the USB drive.
6. Got a second USB drive? Under **Security**, press **Make another key**.

From now on, opening the dashboard takes three things together: your account, your PIN and the key file. The server checks all three. It locks after 30 minutes without a click, after 8 hours at most, and when you close the page.

### When something gets lost

| Lost | What to do |
| --- | --- |
| The USB drive | Press **I lost my USB drive** and use your PIN and a recovery code. Then switch the old key off under **Security** and make a new one |
| The recovery codes | **Security**, **New codes** |
| The PIN, or everything | Put a new `ADMIN_SETUP_CODE` into Supabase, like in step 4. In the dashboard press **I lost my USB drive**, then **Lost the codes too?**. The old PIN, keys and codes stop working. Announcements and settings stay |
| Your account's password | **Forgot your password?** on the website, with that account's recovery code |

The admin's account can't be deleted on the website, so nobody who guesses its password can take your dashboard away. Want to hand the dashboard to another account? Put a new `ADMIN_SETUP_CODE` into Supabase, sign in to the dashboard with that account and set it up again.

## 11. Try it yourself

The computer can't try these for you:

- [ ] Play SF Wheelie Life signed in, close it, and look at Profile, Account. Your newest save is there.
- [ ] Sign in on a second computer, for example a Chromebook. Your money and bikes are there.
- [ ] Turn the internet off on one computer, play on both, turn it on again. The website asks which save you want.
- [ ] Send feedback. It shows up in the dashboard.
- [ ] Open the dashboard with a wrong PIN. It says no.
- [ ] Switch a key off. It never opens the dashboard again.
- [ ] Publish an announcement, and put a game under maintenance. The website follows within ten minutes.
- [ ] Look at the Log in the dashboard. Everything you did is in it, and nothing else.

## What the free plan gives you

Looked up in December 2026: [prices](https://supabase.com/pricing), [limits](https://supabase.com/docs/guides/platform/billing-faq), [pausing](https://supabase.com/docs/guides/platform/free-project-pausing).

| Limit | What it means here |
| --- | --- |
| 500,000 function calls a month | An open game saves every 45 seconds at most. That makes more than 5,000 hours of play a month |
| 500 MB database | Roughly 3,000 players who play SF Wheelie Life and Drift RNG a lot, with saves as big as today |
| 50,000 players and 5 GB of traffic a month | You will most likely reach one of the other two first |

- **Over a limit:** Supabase sends an email. After a while it can stop answering until the next month. The games keep working, saves wait on the players' computers.
- **A quiet week:** Supabase pauses a free project that nobody uses for seven days. It sends an email about a week before. **Resume project** brings it back with all data, for up to a year.
- **No automatic backups** on the free plan. Every browser still has its own player's newest save, and players can press **Download everything** under Profile, Account.

## Later updates

- `backend/schema.sql` changed: run it again (step 2).
- `backend/berbs-api/index.ts` changed: open the function, replace the code, press **Deploy updates**. Then look at the JWT switch again. In the past an update has turned it back on.
- Update the server first and the website after it. `node tools/try-server.cjs` says whether the server has the newest code.

## Settings of the server

| Name | Who sets it | What it is |
| --- | --- | --- |
| `ADMIN_SETUP_CODE` | You | See step 4 |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS` | Supabase, by itself | Where the project is, and its keys. Older projects have `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` instead, which also works |

## Good to know

- **No email addresses.** Players join with a username and a password. That means less to protect, and no mail service is needed. A player who loses the password needs the recovery code. If that is gone too, you can make a new one in the dashboard under **Security**, **Help a player**. First make sure it is really their account.
- **What is stored** about a player is written on the website under Profile, Account, "What is stored about me?". Change that text when you change what is stored.
- **Scores can't be proven.** The games run on the player's own computer. The server only checks whether a save makes sense, and gives no achievements for one that doesn't. Never build prizes or money that players share on these numbers alone.
- **All pages under one github.io address share the browser's storage.** Don't put pages or scripts from strangers into any of your repositories. They could read the saves and the sign-in.
- **Songs** that somebody adds to SF Wheelie Life stay on their computer. They are never uploaded.
