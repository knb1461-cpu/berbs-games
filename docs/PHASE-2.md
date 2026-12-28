# Phase 2 report: accounts, cloud saves and the dashboard

December 28, 2026. Launcher 2.1 beta, build 2026.12.27.2.

Everything is built and tested on one computer. It stays off until the owner connects a server, which only the owner can do: [ACCOUNTS-SETUP.md](ACCOUNTS-SETUP.md). Until then the website says so, and everything else works as before.

## What works

For players:

- **Accounts** with a username and a password. No email address. Guests can still play everything.
- **Cloud saves** for SF Wheelie Life, Drift RNG!, Roll a Username, mini game records, favorites and settings: money, bikes, cars, outfits, missions, all of it.
- **Old progress stays.** After signing in, the website asks what the account should get. The guest's saves also stay on the computer and come back after signing out.
- **Two computers.** Records and favorites are put together. For a big game the player picks a save, and the other one stays as an older version. An open game is never overwritten.
- **Profile:** display name, picture, card theme, a page with all your games, 30 achievements.
- **Getting back in:** a recovery code for a forgotten password. Players can also sign out other devices, download everything and delete the account.
- **What's new since last time** shows up after signing in, and unread announcements are marked.
- **A box for bugs and ideas** on the About page.

For the owner, at `admin.html`:

- **Announcements:** five colors, icons, a live preview, start and end times, drafts, and all past ones.
- **Games:** status, a note on the card, and who can play: everyone, only people with an account, or nobody.
- **Changelog, feedback, website settings** and a log of everything that was done.
- **The lock:** the admin's account, a PIN and a key file from a USB drive, all three together. The server checks them. The private part of the key is never sent anywhere. The dashboard locks itself, keys can be switched off, and paper recovery codes help when the drive is lost.

In the games: neither big game was changed. A game you just closed no longer looks as if it were still open, which happened on the website of Phase 1.

## What was tested

- **354 tests in 31 groups.** They open the website in an invisible Chrome and really click, type, ride and play, also with accounts and on two computers at once. In the last complete run two groups had failures. Both causes are fixed, and those two groups passed when they ran again.

- **The real games on two browsers.** A ride and money from a code arrive exactly on the second computer, and the code can't be used there again. The last seconds before closing arrive too. Without a connection the game starts anyway, and the save goes up later.
- **When things go wrong:** a slow connection, answers that get lost or come in the wrong order, a page that closes in the middle of signing in, a full browser, a paused server, a website that is newer than the server.
- **Security, by breaking it on purpose:** 46 holes were cut into the server code, one at a time, such as "anybody can read a save" or "a lost key still works". The tests noticed all 46.
- **Looks:** the new pages and the dashboard in all three themes, on phone and computer sizes.
- The two tests that Phase 1 left open. One found that the first click on the theme button waited for the sound. Fixed.

Supabase itself was played by a small stand-in on the same computer, running the real server code.

## Not tested

- **The real Supabase**, and the database script on its real database. `node tools/try-server.cjs` does that by itself as soon as the server exists.
- A real Chromebook or phone. Only their screen sizes were tried.
- Many players at the same moment.

## Not finished

- Accounts are off until the server is connected.
- The server checks whether a save makes sense, but it can't prove a score, because the games run on the player's own computer. There are no rewards from multiplayer yet, so there was nothing to check there.
- The display name of an account is only shown to its player and to the admin. Before other players can see it, it needs a word filter and a way to report names.
- Chromebooks don't come with Comic Sans, so they show another round font.

## Next

1. The owner connects the server with the guide, runs the test, and goes through the list at the end of the guide.
2. After that come the games.
