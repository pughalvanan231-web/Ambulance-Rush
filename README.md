# Ambulance Rush

An HTML5 Canvas 2D emergency dispatch driving game where you navigate through 10 city sectors, dodge traffic and hazards, and reach patients before the Golden Hour expires.

## Gameplay

- **Drive**: `WASD` or `Arrow Keys` (or click/hold on the road to steer)
- **Siren Boost**: `Space` to clear nearby traffic temporarily
- **Quick Restart**: `R` to restart the current level
- **Sound**: Toggle synthesized Web Audio API sound effects from the HUD

## Sectors & Mechanics

The game features 10 handcrafted city sectors with escalating hazards:
1. **Sunny Suburbs** — Tutorial route selection
2. **Downtown Crossing** — Active city traffic
3. **Construction Chaos** — Roadblocks and cone detours
4. **Rush Hour Gridlock** — Heavy multi-lane traffic
5. **Stormy Night** — Reduced visibility and rain hydroplaning
6. **Twin Emergencies** — Multiple patient pickups
7. **Railway Crossing** — Timed train hazards
8. **Industrial Fire** — Hazard zones and tight corridors
9. **Critical Return** — Pickup and return to hospital bay
10. **Code Red Finale** — Full-city emergency dispatch

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `W` `A` `S` `D` / Arrow Keys | Drive ambulance |
| `Space` | Activate Siren Boost |
| `P` | Pause / Resume dispatch |
| `R` | Restart current sector |
| `M` | Toggle sound mute |
| `Esc` | Return to level select |
| `Enter` | Next level / Retry on result screen |

## Project Structure

- `index.html` — HUD, canvas stage, and modal overlays
- `style.css` — Dark emergency dispatch theme and responsive layout
- `audio.js` — Web Audio API sound synthesizer (`SoundFX`)
- `levels.js` — 10 sector definitions (`window.LEVELS`)
- `game.js` — 2D physics, AI traffic, rendering loop, and save state

## Local Development

Open `index.html` directly in any modern browser, or run syntax checks with Node.js:

```bash
npm run check
```

