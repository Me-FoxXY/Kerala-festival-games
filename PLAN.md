# Kalikkalam · Onam launch plan

## Decision

Offer **five experiences from one page**. Four original games each test a different skill. Virtual Pookalam stays independent and gives groups an immediate creative activity. Show festivals across the year in the opening. Keep Onam prominent in the first game collection alongside previews inspired by Vishu and Thrissur Pooram.

**Feature Vallam Kali. Build Uriyadi first.** The boat and its reflection establish the visual identity. The pot lets us test the harder product question cheaply. Can a first-time player see a moving target, understand the cue, strike with one thumb and immediately want another go?

The working name, exact durations, difficulty settings, multiplayer limits and release order are proposals. The historical references and the digital rules are separated in [the research notes](RESEARCH.md).

## What belongs in the first collection

| Experience | First public mode | Why people return | Later mode |
| --- | --- | --- | --- |
| Uriyadi | Solo, three strikes or unlimited practice | Learn the rope cue and beat a best score | Pass the phone with the same three swings |
| Vallam Kali | Solo against a pace boat or live 1v1 to 3v3 | Improve timing and earn early finishes | Private rooms with rotating pairs |
| Vadamvali | Best of three against Maveli or two teams of up to three by room code | Manage grip and anticipate a burst | Group tournament with a spectator view |
| Kuttiyum Kolum | Solo, best distance from three attempts | Find the sweet spot between launch angle and timing | Shared daily conditions, then optional fielders |
| Virtual Pookalam | Live collaboration on its own site | Finish a larger board together | Continue to link independently |

A first public version can display previews for unfinished games. Reserve **Play** for working modes. A room option appears only when its server is ready. Never show artificial player totals or simulated players as real people.

## Four games, four distinctive moments

### 1. Uriyadi · the rope tightens

The [playable prototype](uriyadi.html) starts with a swinging pot in a courtyard. A gold ring marks the reach of the stick. Tap anywhere on the play area or press Space to swing.

- A fixed-step pendulum gives the position at the instant of input. The second pot swings faster. A rope tug warns of a lift on the last swing, followed by a reachable return pass.
- Painted clay fragments tumble and bounce on impact. Misses show whether the player swung early, late or while the pot was too high.
- A break earns one point and a centre hit earns two. Players can retry immediately or practise unlimited slower swings.

### 2. Vallam Kali · the whole boat catches the stroke

The [Vallam Kali prototype](vallam.html) rotates through timed letter matches, quick arrow reactions and timed direction matches. Players can tap, swipe a direction, click or use the keyboard. The side view shows both crews, moving paddles, wakes, reflections and distance markers. The computer plays by the same rules in solo mode.

- Two crews race for 12 four-second turns. Both active rowers get identical targets. Three quick strokes earn a speed bonus. Everyone sees both distances and the next rower in their crew.
- For 1v1, 2v2 and 3v3 rooms, the server rotates the active pair, checks the prompt, stroke number and timing, then publishes results. The host can take everyone back to the same room. Test real phone latency and mobile reconnection before internet launch.

### 3. Vadamvali · the ribbon turns

- Reuse the two-crew room and paired turns from Vallam Kali. Use the shared prompts in `challenges.js` for grip challenges. For example, match a short set of directions to regain footing or press the displayed letter on the beat for a coordinated pull. Each active pair competes to move the ribbon. The first round teaches the red knot and two finish lines. Tap in short bursts or hold for a steady pull. Releasing restores grip. Cap the effective tap rate, tune hold to compete, and ignore keyboard auto-repeat.
- Animate feet bracing, rope slack giving way to tension, dust at the heels and the ribbon flicking when momentum changes. Give the knot contrasting stripes and a position indicator for players who cannot distinguish the colours.
- Pull past the opposing threshold on your side to score. At 20 seconds, the side with more ground wins. A tie gets a short extra pull, then a draw. First to two round wins takes the game.
- Maveli is a friendly original character. Give him visible preparation, rest periods and the same grip rules. The AI never reads a future button press. For 1v1, send input to the room server and let it decide the ribbon position.

### 4. Kuttiyum Kolum · contact in mid-air

- Place the small kutti on a notch. Set angle with a drag or arrow keys. Hold and release to set power and pop it up. Tap or press Space to strike in flight. Provide a one-step assisted strike and a practice arc.
- Simulate spin, launch speed, gravity and first ground contact using a fixed time step. Award distance at first contact with the ground. Show a small flag where it landed and a mark for the previous best. Keep the greatest of three distances.
- The camera follows the spinning piece through palms and a distant field. A short trail preserves readability. Use stationary framing and a moving distance scale in reduced motion. Test the same input sequence at 30, 60 and 120 frames per second for equal results.

## Website and access

| Screen | Design and behaviour |
| --- | --- |
| Home | One feature, four more posters, mode filters and festival guide. Keep all five reachable without horizontal scrolling. No forced sign-in or carousel autoplay. |
| Game preview | Large artwork, one-sentence goal, controls, accessibility choices, cultural note, source and an honest availability label. |
| Play | Load only the selected game. Start solo play immediately. Show **Create room** and **Join room** for supported titles. Use a short tutorial that can be replayed. |
| Invite | A link such as `/play/vadamvali?room=ABC234` opens the right title. Returning guests can edit or forget their display name. Reserve validation space and handle expired, locked and full rooms. |
| Result | Show one score, one specific improvement, replay, a private rematch for friends and return to the same place in the collection. |
| Virtual Pookalam | A normal link to [the existing site](https://virtual-pookalam-gray.vercel.app/) opens a new tab. Keep its codes, identity, hosting, repository and database separate. |

Use festival categories once the catalogue grows. Add a calendar only when there are enough playable events to justify it. Keep a direct all-games path for people who already know what they want.

### Visual quality and accessibility

Carry the illustrated posters into play through the same colour, lighting and material references. Use a warm cream surface, dark green type, saffron accents, hand-painted foliage and evening backwater reflections. Give each game its own setting and palette. On phones, keep the action above the thumb controls and clear of system insets.

The interaction should reveal as much craft as zooming in on Pookalam petals. Show fibres in a rope, wet wood on the hull, uneven bands on the pot and grain on the two sticks. Build moving objects as independent geometry or articulated sprites. A still poster is for discovery. Never stretch it to simulate play.

- Layout targets start at 320 CSS pixels. Support portrait and landscape, keyboard, touch, visible focus, large controls, text alternatives for score and end states, muted play and reduced motion. Test browser zoom and screen readers.
- Aim for 60 fps on a midrange phone with a 30 fps fallback. Trim particle counts, reflections and shadows before changing the rules. Use a 2D fallback if WebGL fails. Keep the hub near 1.2 MB or less before game downloads. Measure on real hardware.
- Treat the Malayalam text as draft copy. Ask speakers from different parts of Kerala to check spelling, names, voice and rule variants. Review the art with local players, especially the boat profile, rowing postures and the two wooden pieces. Use original or licensed sound. Keep the visual beat playable in silence.

## Delivery order and gates

1. **Concept review, current stage.** Show the bilingual concept to Kerala players of different ages. Ask them to find a game, explain it in one sentence and find the one they can play today. Record confusing titles or controls.
2. **Uriyadi playable prototype.** The first local build includes the courtyard, swing timing, feedback, practice and results. Proceed when at least four of five first-time testers can take a deliberate first swing without instruction and can explain a miss. Validate on a budget Android device and an iPhone.
3. **Onam solo release.** Validate Vallam Kali and build Kuttiyum Kolum, then Maveli AI using the same input, pause, result and accessibility components. Link Pookalam from day one. Test low-power mode, resize, interruption and restart.
4. **Private matches.** Ship Vadamvali 1v1 first. Test two independent devices, duplicated input, late joins, temporary disconnect, host exit and an agreed result. Add boat races only after measuring fairness under latency.
5. **Next festival.** Prototype Onasadya together or the Vishu observation activity according to the season. Reuse the hub and the room system where appropriate.

### Repository and runtime

The hub ships with a local Three.js bundle. Rebuild it with `npm run build` when changing the 3D scenes. For future expansion, consider a lightweight TypeScript hub, a registry of game metadata and lazy-loaded game modules. The registry should carry slug, names in both languages, festival tags, controls, timing, available modes, source links, artwork, release state and optional external URL. Keep simulation, rendering and controls separate so that recorded inputs can be tested without graphics.

For timing games, start with local simulation. For private competition, use a WebSocket-capable service or managed room provider with a server-authoritative simulation, short-lived guest credentials, expiring codes, input sequence numbers, caps and reconnection grace. Use interpolation for remote positions. Never trust a client-supplied winner or send one database write per tap. Decide on a provider after latency tests from Kerala and a cost check. Solo play needs no backend.

Keep the future hub in its own hosting project. Use distinct test and production settings. Create features on short-lived branches, review on previews and promote tested commits to main. No change to the Pookalam project is required.
