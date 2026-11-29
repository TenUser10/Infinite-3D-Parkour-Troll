# Infinite 3D Parkour Troll

A lightweight, real-time multiplayer 3D infinite parkour web game built with **Three.js**, **Node.js**, **Express**, and **WebSockets (`ws`)**. Climb an endless procedural tower, switch between PC and Mobile touch controls, and troll other players with real-time abilities.

## Live Demo

- **Web App:** [infinite-3d-parkour-troll.onrender.com](https://infinite-3d-parkour-troll.onrender.com)

## Features

- **Infinite Procedural Tower:** Dynamically generates new platforms, increasing difficulty, and green jump pads as you climb higher.
- **Real-Time Multiplayer:** Low-latency player position, rotation, scale, and troll effect synchronization via native WebSockets.
- **Cross-Device Controls (PC & Mobile):**
  - **PC Mode:** Pointer-lock mouse look, `WASD` movement, double jump, and keyboard/mouse troll hotkeys.
  - **Mobile Mode:** Responsive virtual joystick on the left, touch-drag camera look on the right, and dedicated touch buttons for jumping, camera toggling, and troll abilities.
- **First-Person & Third-Person Views:** Toggle camera perspectives anytime during gameplay.
- **Troll Abilities:**
  - **Impulse Bomb:** Blasts nearby players away from the detonation point.
  - **Shove:** Pushes players directly in front of you.
  - **Low-Gravity Pulse:** Temporarily reduces gravity for players in range.
  - **Fake Trap:** Places a glowing decoy block that launches anyone who touches it.
  - **Shrink Pulse:** Temporarily shrinks nearby players to half size.

## Controls

### PC
| Action | Input |
| :--- | :--- |
| Lock Camera | Left-Click |
| Move | `W` `A` `S` `D` |
| Jump / Double Jump | `Space` |
| Toggle Camera View | `V` |
| Impulse Bomb | Right-Click |
| Shove | `E` |
| Low-Gravity Pulse | `Q` |
| Place Fake Trap | `R` |
| Shrink Pulse | `F` |

### Mobile
- **Left Joystick:** Move
- **Right Screen Drag:** Rotate camera
- **On-Screen Buttons:** `JUMP`, `V: VIEW`, `BOMB`, `E: SHOVE`, `Q: GRAV`, `R: TRAP`, `F: MINI`

## Project Structure

```text
infinite-3d-parkour-troll/
├── public/
│   └── index.html        # Three.js client, physics, UI, and WebSocket logic
├── server.js             # Express static server & WebSocket multiplayer relay
├── package.json          # Project metadata and dependencies
├── start-game.bat        # Quick-launch script for Windows
└── .gitignore
