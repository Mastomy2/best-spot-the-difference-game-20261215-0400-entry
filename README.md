# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mastomy2/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mastomy2/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the [make.fun bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400): two near-identical hand-painted scenes hang side by side, seven secrets hide in the twin, and the lanterns are already lit. Every picture is drawn in code on canvas — no image assets, no network, no build step.

## The four scenes

| Scene | The hunt |
|---|---|
| **Lantern Harbor** | Dusk over the quay: a flag changes colour, a sign swaps FISH for CRAB, the clock jumps, the dock cat vanishes. |
| **Miso Cat Café** | A garden café where Miso becomes Milo, an apple is picked and a butterfly flutters off. |
| **Mount Pico Observatory** | A clear night: a new star joins the constellation, the telescope tilts, the owl leaves its branch. |
| **Paper Lantern Night Market** | Steam and string lights: NOODLES become RAMEN, oranges turn green, the scooter turns mint. |

Later scenes hide smaller changes in busier pictures and allow less time — 28 differences in all.

## How to play

Open `game/index.html` from any static server (or run `node serve.ts` and open http://localhost:8080).

| Action | Input |
|---|---|
| Mark a difference | Click either picture (the ring appears on both) |
| Move the crosshair | Arrow keys (Shift for bigger steps) |
| Mark at the crosshair | Enter or Space |
| Hint ring around one secret | H or the Hint button (limited, −60 pts) |
| Restart scene | R |
| Pause | P |
| Sound on/off | M |
| Jump to a scene | 1–4 or the scene tabs |

## Scoring and feel

- Each find pays **150 × combo**; finds chained within 12 seconds raise the combo up to ×8, and the chime climbs in pitch with it.
- A wrong click costs **5 seconds and 40 points**, shakes the frame and stamps a fading red ✕.
- The countdown bar drains from teal to brass and ticks through the last ten seconds; spare time converts to **+5 points a second** when a scene is cleared.
- Found differences get a pulsing brass-and-teal ring with a check badge on **both** pictures, the remaining counter and dots update instantly, and the footer names what you just found.
- All sound is synthesised with WebAudio — find chimes, mistake buzzes, hint sparkles and a win arpeggio.

## Source layout

- `game/index.html` + `game/style.css` — the dusk-plum frame, HUD and panels
- `game/src/scenes.js` — the four canvas paintings; a difference is one flag branch in the art
- `game/src/levels.js` — scene data: difference positions, radii, labels, timers
- `game/src/main.js` — game loop, marking, combo scoring, hints, keyboard crosshair
- `game/src/audio.js` — the WebAudio synth
- `main.ts` — hands `game/` and `screenshots/` in and writes the dossier
