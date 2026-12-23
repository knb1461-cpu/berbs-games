# SF Wheelie Life 3.9 · Balance Point

December 22, 2026 · Berb’s Games

## Start riding

Open SF Wheelie Life from the existing homepage. Start with Play → Practice. Ride through the six cone gates and watch the pitch rate and balance point. Hold W to get moving, then add Shift to move your weight back. Ease off the throttle as the front comes up. A quick rear brake tap can catch a rising front wheel. Hold both throttle and backward lean too long and even Noobie can tip over.

| Default control | Action |
| --- | --- |
| W, S, Space | Throttle, rear brake or reverse, front brake |
| A, D | Steer only. There is no sideways balance input or failure condition. |
| Shift, N | Lean backward, lean forward. Left Ctrl is also bound to forward lean. Use N with W to avoid browser shortcuts. |
| Q, E, 1–5 | Release hands and use equipped trick slots |
| B, I, K | Stoppie, front flip, backflip |
| R, F, E | Bail or hold ragdoll, stand when settled, remount near the bike |
| Z, Backspace | Walk or mount, reset |
| V, P | Camera and phone. During a crash these switch the view and open replay. |
| Replay | Space pauses, arrows step, minus and plus change speed, V cycles views, A and D orbit, W and S zoom, Q and E roll, H hides the bar, X captures video where supported, Esc exits. |

Controls are rebindable. Legacy default Space and R bindings migrate to the new scheme. Custom bindings have priority. The existing local save key and schema 1 phone exports remain in use. Importing an older backup fills new fields and job slots. Make a fresh copy under Phone → Saves before switching devices. Private windows and different origins have separate storage.

## Changes

- Removed the wheelie target controller. Each fixed step combines motor response, pedal cadence, rear contact torque, rider mass transfer, slope, braking, suspension and angular drag. Assistance only damps motion at 25%, 15%, 8%, 3% and 0%. Antic's assisted setting smooths throttle. School and Big use 90 and 120 Hz simulation with interpolated rendering.
- Added practice gates, motor load and temperature estimates, first-person controls, a live trip display and extra grip, cable, brake, headset, fork and motor hardware. Garage has a saved-build comparison, exploded view, three lighting and background choices, snapshots and a clean view. No fenders were added.
- Extended the articulated crash simulation with mass-dependent constraint correction, ground and wet slide response, bike momentum, ten practice settings, recovery on foot and a rolling 15-second replay buffer. Video captures game layers only, with no microphone or device-camera input.
- Phone → Missions carries 15 story, 15 stunt, 10 crew and 10 discovery objectives. Start a mission before attempting it. Land wheelies to bank challenges. Routes retain checkpoints. The final story ride requires the previous fourteen. Replays pay reduced cash and reputation. Difficulty locks while a mission is active.
- Retained three additional shifts from the earlier game alongside the twelve requested jobs. Routes, customer ratings, progression, daily and weekly tasks, rank thresholds and optional street conversations use the existing profile.
- Phone → Secrets tracks 50 world encounters, hints, dates and nearby photo stamps. Camera saves the actual picture to your device. Rewards include two new bikes, UFO and Golden Goose. Look for the reaction arcade, flight path and midnight visitors. The existing staff and developer checks protect discovery previews.
- The original SF map, Bay Loop, empty-streets setting, player accounts, bikes, customization, codes including EARLYBIRD and BABYKEV, and other homepage games remain in place. Retired transit and Fremont have not been restored. Some objectives reuse SF streets and the existing mall.

## Crew play

For the static site, two friends on a trusted local network can use Phone → Crew. One chooses Create invite and shares the code privately. The other pastes it, chooses Create answer and returns the answer privately. The host pastes the answer and chooses Connect. Enter Free roam. For more riders the host repeats the invitation for each friend. Direct connections are opt-in, use data channels without a relay and may fail across networks or on browsers that restrict peer connections. Codes can contain network addresses. Share only with trusted friends. Preset messages are the only crew chat.

The optional Node companion in this folder serves the same site plus in-memory public or passcode rooms. Run `node sf-wheelie/crew-server.cjs` on a development host with Node 20 or later. It binds to loopback port 8080 by default. The environment variables HOST and PORT choose the listener. This companion serves only the homepage and its own room endpoint. It does not replace the original account service. Use a separate room passcode. GitHub Pages does not execute the server. No server was deployed or external service provisioned by this change.

## Follow-up checks

Two guest tabs on the same device connected by direct invite in the first live 3.9 build. The ride check covered lifting the front wheel, bailing, watching the replay, standing up, remounting and seeing the second rider move. Riders could appear on top of each other at spawn. The follow-up hides a peer inside the local rider or camera until they move apart, and includes a regression check for all 36 bikes. It also adjusts weight distribution for fitted parts, shares crash poses with the crew and shortens the Shift and Ctrl labels.

## Verification and limits

Run `node sf-wheelie/check.cjs` from a trusted checkout. The checks use the actual embedded script with stubbed DOM and graphics calls. They cover 1,080 pitch runs on level ground, a timed-input wheelie over 60 seconds, both model detail settings, replay and recovery, jobs, mission checkpoints, reward duplication, discovery locations, crew state and the room protocol. Inputs for those checks are scripted. They do not establish browser FPS, pixel quality, WebRTC interoperability, video encoder support or complete human playthroughs.

This is a browser game update. The models, soft tires, clothing, garage lighting, crashes, dialogue, camera, locations and secret rooms are stylized approximations. Several requested large interiors and set pieces are small street dioramas or timed interactions. The sky clock is accelerated. Discovery photos use proximity. The 50 entries do not represent 50 full separate levels. The rare flock uses a timed window in group play. The career uses compact objectives, introductory messages and sound cues. There are no fully directed story cutscenes, bespoke soundtrack per mission, or complete rank-exclusive dealership system.

Direct play and the companion are experimental. Nearby riders use cached 3D bikes, wheel packages, outfit colors and rider poses. Distant riders use simplified silhouettes. Peers exchange ride snapshots, not synchronized copies of the entire city. The companion checks room membership, difficulty, snapshot limits and plausibility of continuous holds. Progress and payouts still run on the client. It has no production anti-cheat, authoritative economy, global rankings, contact list, spectator mode or rider collisions. Do not use these results as verified competitive records.
