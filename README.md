# Kalikkalam · കളിക്കളം

A proposed playground for Kerala festival games by **Me-FoxXY**. Kalikkalam is a working title. This repository is independent of Virtual Pookalam.

**[Open the interactive concept](index.html)** · [Launch plan and production checklist](PLAN.md) · [Research and expansion ideas](RESEARCH.md)

Open `index.html` directly in a browser. The concept needs no installation, login, build step or database. English and Malayalam copy, posters and fonts are local. Source links and Virtual Pookalam need internet access.

## Try the concept

On the first visit in a tab, a seven-second animated scene features all five games. A Chundan Vallam races past two tug-of-war teams. A decorated pot swings in, a kutti spins off a kol, and a Pookalam blooms around the bilingual title. Use **Skip intro** or Escape to go straight to the games. **Replay intro** in the footer plays it again. Reduced-motion visitors go directly to the games and can use replay to view a still title card. Links with a fragment such as `#games` skip the automatic opening.

1. Use the arrows on the boat poster to change the featured game. The other four appear below it.
2. Filter the remaining games by **Solo** or **With friends**. Play **[Uriyadi](uriyadi.html)** or open a preview for the rules and cultural context of the three upcoming games.
3. Choose **Virtual Pookalam** to open [the existing game](https://virtual-pookalam-gray.vercel.app/) in its own tab. Its data and room codes stay there.
4. Open **Festival guide** to explore future ideas, or switch languages. The concept remembers the language on this device and whether the intro has played in the current tab.

This repository contains no production connection, account system, analytics or game servers.

## Play Uriyadi

[Desktop preview](previews/uriyadi.jpg) · [Phone preview](previews/uriyadi-mobile.jpg)

Tap the play area, click or press **Space** when the pot crosses the gold ring. You have three swings. A break scores one point and a centre hit scores two. The second pot swings faster. On the last swing, let the raised pot fall back into reach before striking. You can wait for another pass without losing a try.

**Practice** gives you unlimited slower swings. Use the pause button or Escape to pause, resume or restart. Switching tabs pauses play. The best score out of six and sound preference are saved locally when browser storage is available. Reduced motion keeps the timing cues while removing camera shake and extra particles.

## Files and attribution

- `index.html`, `style.css`, `hub.js` implement the single-page design study. All entries are local editorial content.
- `intro.js` draws the opening in Canvas 2D. It caches layers, adjusts the backing resolution for slow frames, and releases the canvas buffer on exit. The live page never loads a video.
- `assets/hero.webp` and `assets/atlas.webp` are original AI-generated concept illustrations. They are visual proposals, not documentary images. The flower artwork represents the theme rather than a screenshot of a playable board.
- `uriyadi.html` and `uriyadi.css` provide the bilingual game screen. `uriyadi.js` handles the pendulum, input timing, scoring and synthesized sound effects. `uriyadi-art.js` draws the rope, staff, clay fragments and petals on Canvas 2D.
- `assets/courtyard.webp` and `assets/uriyadi.webp` are original AI-generated illustrations loaded only on the game page.
- The flower mark is an original SVG. Berkshire Swash and Baloo Chettan 2 are used for the opening title. These fonts, Fraunces, DM Sans and Noto Sans Malayalam are bundled with their respective license files in `assets`.
- Research links accompany each idea. No source photographs, recordings or song transcriptions are included.
