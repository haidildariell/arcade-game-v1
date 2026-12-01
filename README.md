# Ember Moth

[![Ember Moth](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/haidildariell/arcade-game-v1/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/haidildariell/arcade-game-v1/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) bounty on make.fun.

## The game

You are a lantern moth flying through a night of falling embers. Eat the
glowing light spores, chain them into a combo, and dodge the fire — embers
rain from the sky and fire bats hunt you from wave 2 onward.

One rule, learned in ten seconds: **eat light, dodge fire.**

## How to play

- Move the moth with the **mouse** or **WASD / arrow keys**. The moth answers
  in the same frame.
- Eat **light spores** (+50, more as your combo grows). The combo meter drains
  in 2.6 seconds — keep eating to keep it hot.
- **Graze an ember** (fly close without touching) for a +40 near-miss bonus.
- Every **10 spores** clears the wave: +250 per wave, and the rain gets
  faster, denser, and bats join the hunt.
- You have **3 lives**. A hit costs one life and clears the sky around you.
- **R** restarts instantly, **P** pauses, **M** mutes.

## Scoring

- Spore: 50 + 25 per combo step
- Near miss: 40 x current combo
- Wave clear: 250 x wave number
- Survival trickle: +2 per second

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network requests, all sounds synthesized with WebAudio.

## Structure

- `game/src/config.js` — constants, palette, wave tuning
- `game/src/random.js` — seeded RNG for deterministic replays
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/world.js` — game state, rules, spawning, scoring
- `game/src/render.js` — all canvas drawing + HUD
- `game/src/shots.js` — deterministic staged states for screenshots
- `game/src/main.js` — game loop and wiring

## License

MIT — see LICENSE.
