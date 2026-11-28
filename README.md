# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Nurcholis46/lullock-bedtime-puzzle/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Nurcholis46/lullock-bedtime-puzzle/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a calm wind-down for a tired adult: one slow rotating moon-ring
puzzle. A warm amber bead travels along a large pale ring under a dusk sky.
Turn the ring slowly — drag with the mouse, or use the arrow keys — until
the bead settles into the soft notch at the top. The ring never turns
faster than a gentle pace, and nothing rushes, flashes or startles.

Each time the bead settles, the scene dims a little and the soft tones
quiet a little, smoothly, with no sudden jump. After the last settle, a
short breathing cue closes the session: a calm circle that grows on a slow
breath in and shrinks on a slower breath out, then a quiet "good night"
rest. There is no score, no timer and no fail state — the whole point is
to switch off.

## Open it

The game is plain static files under `game/` with no build step and no
network request. Serve that folder with any static HTTP server and open
`index.html` in desktop Chrome, for example:

```sh
cd game
python3 -m http.server 8080
# then open http://localhost:8080
```

Play with the mouse (a slow drag turns the ring) and the left/right arrow
keys. Sound starts on the first touch, as browsers ask for a gesture first,
and quiets as the session dims. Leaving the tab simply waits — a bedtime
session never punishes a pause.

## Layout

- `game/index.html` — the page; loads only files under `game/`.
- `game/src/config.js` — the session constants: gentle pace, dim and quiet
  ends, breathing pace, dusk palette.
- `game/src/sessionState.js` — where the ring is, how many settles are
  done, and the quiet phases of the session.
- `game/src/turnInput.js` — drag and arrow-key turning, capped at the
  gentle pace with easing.
- `game/src/dimAndQuiet.js` — session progress to dim strength and tone
  volume, smoothed so nothing jumps; the soft WebAudio tones.
- `game/src/breathingCue.js` — the closing breath in / breath out cue.
- `game/src/renderScene.js` — the dusk sky, moon ring, bead, notch and
  breathing circle, all drawn in code.
- `game/src/shots.js` — the `?shot=start|dimmed|breathing` scenes behind
  the screenshots.
- `game/src/main.js` — boot and the one slow loop.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`.
- `screenshots/` — three real browser renders of the session: the bright
  opening, the dimmed middle, and the breathing cue.
