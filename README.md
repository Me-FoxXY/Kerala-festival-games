# Kalikkalam · കളിക്കളം

A proposed playground for Kerala festival games by **Me-FoxXY**. Kalikkalam is a working title. This repository is independent of Virtual Pookalam.

**[Open the interactive concept](index.html)** · [Launch plan and production checklist](PLAN.md) · [Research and expansion ideas](RESEARCH.md)

Open `index.html` directly in a browser. The hub and solo games need no installation, login, build step or database. For team races and tug of war, run the room server below. English and Malayalam copy, posters and fonts are local. Source links and Virtual Pookalam need internet access.

## Try the concept

[Desktop](previews/desktop.jpg) · [Mobile](previews/mobile.jpg) · [Malayalam](previews/malayalam-mobile.jpg)

The opening moves from Vishu and Thrissur Pooram to village games and an Onam boat race. Use **Skip intro** or Escape to go straight to play. Choose **Replay intro** in the footer to see it again. Reduced motion skips the automatic opening and shows the scenes without animation on replay. Use [the opening link](index.html#intro) for a fresh preview or [the games link](index.html#games) to skip it.

1. The intro slides up to reveal a gallery of four playable games. It advances every seven seconds. Pause it, swipe or drag across a painting, use the arrow buttons or choose a progress bar to jump to a game. With reduced motion on, the gallery starts paused.
2. Scroll down to browse all five games in a fixed order. Filter them by **Solo** or **With friends**. Play **[Vallam Kali](vallam.html)**, **[Uriyadi](uriyadi.html)** or **[Vadamvali](vadamvali.html)**. Preview Kuttiyum Kolum.
3. Choose **Virtual Pookalam** to open [the existing game](https://virtual-pookalam-gray.vercel.app/) in its own tab. Its data and room codes stay there.
4. Explore **Vishu Morning** and **Kudamattom Colours** as game concepts below the collection. Open **Festival guide** for more ideas. The concept remembers the language on this device and whether the intro has played in the current tab.

The room server stores temporary matches in memory. There are no player accounts, production databases or analytics.

## Race in Vallam Kali

[Lobby](previews/vallam-lobby.jpg) · [Mobile lobby](previews/vallam-lobby-mobile.jpg) · [Race](previews/vallam.jpg) · [Mobile race](previews/vallam-mobile.jpg)

The lobby shows a houseboat, a canoe and a snake boat crossing the backwaters at dawn. The pause button next to **How to play** stops the boats and remembers your choice on this device. They start paused when your device requests reduced motion.

Choose **Solo**, pick Red or Blue and select **Start race**. The computer takes the other boat. Your crew choice is remembered on this device. Both solo and team races cycle through three challenges. Each four-second turn gives you three strokes.

- **Letters** — Press the letter shown in the circle when the white dot crosses gold. Type it or tap one of the four on-screen keys.
- **Arrows** — Match the direction immediately by swiping on the water, using the arrow keys or tapping the on-screen buttons. There is no timing arc.
- **Rhythm** — Match the arrow as the dot crosses gold. Swipe, tap the matching button or use an arrow key.

A hit earns 4 metres. Hit the centre of the arc or match an arrow within 600 ms for 5 metres. Finishing all three early adds a metre for every 350 ms left. A wrong input or missed beat blocks further attempts for 340 ms and keeps the same prompt. Space cannot score. The longer distance after 12 turns wins. Escape pauses solo play. A live race keeps going when a player leaves the tab.

### Host a team race

Use Node.js 20 or later. Run `npm ci` once and `npm start` to serve the hub and WebSocket rooms at [localhost](http://127.0.0.1:5200/). Run `npm test` to check crew rotation, input validation and scoring.

1. Choose **Create room**, enter your name and share the five-character code. Friends choose **Join room** on the same server and enter their name and the code.
2. Seats alternate between Red and Blue. Use **Switch crew** to change sides in the lobby. The host can start with equal crews of one, two or three. The star on the scoreboard identifies your crew.
3. The first rowers compete together, then the second pair, then the third. Everyone sees the same race. In 3v3 each rower takes four turns. The host can return everyone to the room for a rematch.

The default server listens only on this computer. For phones on a trusted local network, set `HOST` to the computer’s LAN address before starting and open that address on port 5200 on each device. Internet play requires a shared WebSocket-capable host using HTTPS. Static hosting alone supports solo games.

The server validates turns and timing. Names are remembered locally and the current tab stores a temporary seat token. A player can reconnect for 25 seconds. Leaving mid-race or exceeding that grace period cancels the race and returns the other crew members to the lobby. Idle rooms expire after 30 minutes. Restarting the server clears rooms.

## Play Vadamvali

[Lobby](previews/vadamvali-lobby.jpg) · [Mobile lobby](previews/vadamvali-lobby-mobile.jpg) · [Teams](previews/vadamvali.jpg) · [Mobile solo](previews/vadamvali-mobile.jpg)

Choose **Vs Maveli** for solo play. For teams, use the same server setup as Vallam Kali. Choose **Create room** and share your five-character code. Everyone joins through Vadamvali. Codes are specific to each game. The host can start once both sides have the same number of players, from 1v1 to 3v3.

The first player on each side pulls, then the next pair takes over. Gold markers identify the active pair on larger teams. Each pair has 3.9 seconds to match three prompts. Tap the keys, use your keyboard or swipe in the direction shown. When the timing bar appears, match each arrow while the marker crosses gold. Missing a prompt costs 370 ms. Quick or precisely timed pulls earn extra points. Complete the sequence early for a speed bonus.

The ribbon moves with the difference in team scores. From the third turn onward, an 18-point lead at the end of a turn wins the round. Otherwise the leader after six turns wins. A tie awards neither side a round. Win two rounds or lead after three to take the match. The host can bring everyone back to the room to play again.

## Play Uriyadi

[Lobby](previews/uriyadi-lobby.jpg) · [Mobile lobby](previews/uriyadi-lobby-mobile.jpg) · [Game](previews/uriyadi.jpg) · [Mobile game](previews/uriyadi-mobile.jpg)

In the dusk courtyard, tap the hanging pot to shake petals loose from the garland. The lobby pause button stops the swing and fireflies. This preference is saved locally and leaves the timing of actual rounds unchanged.

Tap the play area, click or press **Space** when the pot crosses the gold ring. You have three swings. A break scores one point and a centre hit scores two. The second pot swings faster. On the last swing, let the raised pot fall back into reach before striking. You can wait for another pass without losing a try.

**Practice** gives you unlimited slower swings. Use the pause button or Escape to pause, resume or restart. Switching tabs pauses play. The best score out of six and sound preference are saved locally when browser storage is available. Reduced motion keeps the timing cues while removing camera shake and extra particles.

## Edit the Three.js scenes

[Festival opening](previews/festival-intro.jpg) · [Mobile opening](previews/festival-mobile.jpg) · [Game selector](previews/desktop.jpg)

The hub and all three local games share a local Three.js bundle. Each page creates one WebGL 2 canvas and builds its own scene. Objects are built on first use. The renderer caps pixel density, lowers resolution when frames run slowly and pauses when the hero leaves the screen. The web page only starts its 3D renderer when the intro plays. The game gallery and the two festival cards use stills. Browsers without WebGL 2 use the same set of stills throughout the opening.

In Uriyadi the pendulum and target use the same coordinates at every resolution. The 3D staff reaches the clay after 104 ms. In Vallam Kali the shader samples one render of the crews to draw their rippled reflections. The race dial and referee run independently of the water and crew visuals. Under load the renderer lowers pixel density, reduces antialiasing and skips redundant frames. A lost or unavailable WebGL context switches gameplay to Canvas 2D for the rest of the page visit. When opened from disk, the lake uses the HTML landscape behind the water because local image uploads to WebGL may be blocked.

Use Node.js 20 or later. Run `npm ci` once, then run `npm run build` after editing the source in `scenes/`. Commit the generated `intro.js` alongside the source so local files and static hosts both work. Use `index.html#intro` to review the opening. Check swiping, Skip, Replay and reduced motion after changes.

## Files and attribution

- `index.html`, `style.css`, `hub.js` implement the single-page design study. All entries are local editorial content.
- `scenes/stage.js` selects the renderer, controls resolution and handles context loss. `scenes/game-tools.js` contains shared geometry and texture helpers.
- `scenes/main.js` manages the camera, lighting and animation. `scenes/model.js` provides geometry and instancing, `scenes/festival.js` and `scenes/sports.js` build the models, and `scenes/petals.js` draws a procedural texture for the Pookalam tray. Three.js is bundled locally under the [MIT licence](assets/three-LICENSE.txt).
- `assets/scene-*.webp` are transparent stills rendered from these models at the reduced-motion pose.
- `assets/hero.webp`, `assets/feature-pot.webp`, `assets/feature-flower.webp` and `assets/atlas.webp` are original AI-generated illustrations. They appear in the game catalogue and previews.
- `uriyadi.html` and `uriyadi.css` provide the bilingual game screen. `uriyadi.js` handles the pendulum, input timing, scoring and synthesized sound effects. `scenes/court.js` models the rope, thrown clay, garland, staff, fragments and petals. `uriyadi-art.js` supplies the Canvas fallback.
- `assets/uriyadi-dusk.webp` and `assets/uriyadi.webp` are original AI-generated illustrations loaded only on the game page.
- `vallam.html`, `vallam.css` and `vallam.js` provide the racing screen and room controls. `scenes/regatta.js` animates the boats, crews and spray. `scenes/lake.js` shades water and reflections over the original AI-generated `assets/backwaters.webp` landscape. `vallam-art.js` supplies the Canvas fallback.
- `vadamvali.html`, `vadamvali.css` and `vadamvali.js` implement the room, controls and Canvas fallback. `tug.js` provides shared rules and the solo opponent. `scenes/tug.js` animates the athletes, rope, ribbon and dust. The poster and field in `assets/feature-vadam.webp` and `assets/vadam-field.webp` are original AI-generated illustrations.
- `challenges.js` generates reusable letter, direction and rhythm prompts. Both crews receive the same prompts in order and each crew progresses independently. The server checks the active seat, turn, stroke index, input and timing.
- `rowing.js` shares timing and scoring between the game and `server.mjs`. The reusable `crews.mjs` holds team membership, turn rotation and reconnection.
- The flower mark is an original SVG. The hub uses Fraunces, DM Sans and Noto Sans Malayalam. Font licences are in `assets`. Uriyadi uses Berkshire Swash and Baloo Chettan 2 for the English and Malayalam titles, with its own layout in `uriyadi.css`. Vallam Kali uses its own layout in `vallam.css`, with Fraunces, DM Sans, Noto Sans Malayalam and the original AI-generated boat race illustration in `assets/vallam-race.webp`.
- Research links accompany each idea. No source photographs, recordings or song transcriptions are included.
