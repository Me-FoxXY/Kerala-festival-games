# Kalikkalam · കളിക്കളം

A proposed playground for Kerala festival games by **Me-FoxXY**. Kalikkalam is a working title. This repository is independent of Virtual Pookalam.

**[Open the interactive concept](index.html)** · [Launch plan and production checklist](PLAN.md) · [Research and expansion ideas](RESEARCH.md)

Open `index.html` directly in a browser. The hub and solo games need no installation, login, build step or database. For team races, run the room server below. English and Malayalam copy, posters and fonts are local. Source links and Virtual Pookalam need internet access.

## Try the concept

The opening moves from Vishu and Thrissur Pooram to village games and an Onam boat race. Use **Skip intro** or Escape to go straight to play. Choose **Replay intro** in the footer to see it again. Reduced motion skips the automatic opening and shows the scenes without animation on replay. Use [the opening link](index.html#intro) for a fresh preview or [the games link](index.html#games) to skip it.

1. Use the arrows or swipe across the artwork to change the featured game. The other four appear below it.
2. Filter the remaining games by **Solo** or **With friends**. Play **[Vallam Kali](vallam.html)** or **[Uriyadi](uriyadi.html)**, or preview the two upcoming games.
3. Choose **Virtual Pookalam** to open [the existing game](https://virtual-pookalam-gray.vercel.app/) in its own tab. Its data and room codes stay there.
4. Explore **Vishu Morning** and **Kudamattom Colours** as game concepts below the collection. Open **Festival guide** for more ideas. The concept remembers the language on this device and whether the intro has played in the current tab.

The room server stores temporary matches in memory. There are no player accounts, production databases or analytics.

## Race in Vallam Kali

[Desktop preview](previews/vallam.jpg) · [Phone preview](previews/vallam-mobile.jpg)

Choose **Race solo** to race the computer as Red. Tap **Row** or press **Space** as the white dot crosses the gold arc. Each four-second turn gives you three successful strokes. Each hit earns 4 metres, or 5 near the centre. Finishing all three early adds a metre for every 350 ms left. A miss costs time. The longer distance after 12 turns wins. Escape pauses solo play. A live race keeps going when a player leaves the tab.

### Host a team race

Use Node.js 20 or later. Run `npm ci` once and `npm start` to serve the hub and WebSocket rooms at [localhost](http://127.0.0.1:5200/). Run `npm test` to check crew rotation, input validation and scoring.

1. Choose **Team race**, enter a name and select **Create room**. Share the five-character code. Friends open the same server, enter their name and the code and select **Join room**.
2. Seats alternate between Red and Blue. Use **Switch crew** to change sides in the lobby. The host can start with equal crews of one, two or three. The star on the scoreboard identifies your crew.
3. The first rowers compete together, then the second pair, then the third. Everyone sees the same race. In 3v3 each rower takes four turns. The host can return everyone to the room for a rematch.

The default server listens only on this computer. For phones on a trusted local network, set `HOST` to the computer’s LAN address before starting and open that address on port 5200 on each device. Internet play requires a shared WebSocket-capable host using HTTPS. Static hosting alone supports solo games.

The server validates turns and timing. Names are remembered locally and the current tab stores a temporary seat token. A player can reconnect for 25 seconds. Leaving mid-race or exceeding that grace period cancels the race and returns the other crew members to the lobby. Idle rooms expire after 30 minutes. Restarting the server clears rooms.

## Play Uriyadi

[Desktop preview](previews/uriyadi.jpg) · [Phone preview](previews/uriyadi-mobile.jpg)

Tap the play area, click or press **Space** when the pot crosses the gold ring. You have three swings. A break scores one point and a centre hit scores two. The second pot swings faster. On the last swing, let the raised pot fall back into reach before striking. You can wait for another pass without losing a try.

**Practice** gives you unlimited slower swings. Use the pause button or Escape to pause, resume or restart. Switching tabs pauses play. The best score out of six and sound preference are saved locally when browser storage is available. Reduced motion keeps the timing cues while removing camera shake and extra particles.

## Edit the 3D opening

[Festival opening](previews/festival-intro.jpg) · [Mobile opening](previews/festival-mobile.jpg) · [Game selector](previews/desktop.jpg)

The opening and the featured game share one Three.js canvas. Objects are built on first use. The renderer caps pixel density, lowers resolution when frames run slowly and pauses when the hero leaves the screen. The two festival cards use stills to avoid creating extra renderers. Browsers without WebGL 2 use the same set of stills throughout the opening.

Use Node.js 20 or later. Run `npm ci` once, then run `npm run build` after editing the source in `scenes/`. Commit the generated `intro.js` alongside the source so local files and static hosts both work. Use `index.html#intro` to review the opening. Check swiping, Skip, Replay and reduced motion after changes.

## Files and attribution

- `index.html`, `style.css`, `hub.js` implement the single-page design study. All entries are local editorial content.
- `scenes/main.js` manages the camera, lighting and animation. `scenes/model.js` provides geometry and instancing, `scenes/festival.js` and `scenes/sports.js` build the models, and `scenes/petals.js` draws a procedural texture for the Pookalam tray. Three.js is bundled locally under the [MIT licence](assets/three-LICENSE.txt).
- `assets/scene-*.webp` are transparent stills rendered from these models at the reduced-motion pose.
- `assets/hero.webp` and `assets/atlas.webp` are original AI-generated concept illustrations. They appear in the game catalogue and previews.
- `uriyadi.html` and `uriyadi.css` provide the bilingual game screen. `uriyadi.js` handles the pendulum, input timing, scoring and synthesized sound effects. `uriyadi-art.js` draws the rope, staff, clay fragments and petals on Canvas 2D.
- `assets/courtyard.webp` and `assets/uriyadi.webp` are original AI-generated illustrations loaded only on the game page.
- `vallam.html`, `vallam.css` and `vallam.js` provide the racing screen and room controls. `vallam-art.js` draws the articulated crews and animated water over the original AI-generated `assets/backwaters.webp` landscape.
- `rowing.js` shares timing and scoring between the game and `server.mjs`. The reusable `crews.mjs` holds team membership, turn rotation and reconnection.
- The flower mark is an original SVG. The opening uses DM Sans and Noto Sans Malayalam. Font licences are in `assets`. The game menus share the typography and controls defined in `game.css`.
- Research links accompany each idea. No source photographs, recordings or song transcriptions are included.
