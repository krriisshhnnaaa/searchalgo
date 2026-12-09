# KP#39 — Understanding Search Algorithms

An interactive city-map search algorithm visualizer and multi-language source code archive.

## Features
- **Interactive City-Map Visualizer (`index.html`)**:
  - 12-intersection, 20-road weighted city network (`N1`–`N12`).
  - User-selectable Start (`A`) and Goal (`B`) nodes via dropdowns or direct canvas clicks.
  - 9 search algorithms implemented as modular JS files in `algos/`:
    - `AO*` (`AOstar.js`)
    - `A*` (`Astar.js`)
    - `BFS` (`BFS.js`)
    - `Greedy BFS` (`GreedyBFS.js`)
    - `DFS` (`DFS.js`)
    - `BiDirectional` (`BiDir.js`)
    - `HillClimb` (`HillClimb.js`)
    - `IDDFS` (`IDDFS.js`)
    - `UCS` (`UCS.js`)
  - Play/Pause, Step, Reset, Animation Speed slider, and live Frontier/Explored/Path telemetry.
- **Download Portal (`download.html`)**:
  - 4 language sections: **C**, **C++**, **Python**, and **Rust**.
  - Section-level algorithm prompt for individual files or **DOWNLOAD ALL** (client-side `.zip` bundle over HTTP).
  - Rectangular **Hold-to-Download** button with live percentage fill (`0%` → `100%`).

## Project Structure
```text
.
├── index.html
├── download.html
├── styles/
│   ├── main.css
│   ├── visualizer.css
│   └── download.css
├── algos/
│   ├── graph.js
│   ├── app.js
│   └── {AOstar,Astar,BFS,BiDir,DFS,GreedyBFS,HillClimb,IDDFS,UCS}.js
└── down_files/
    ├── C codes/       (*.c)
    ├── C++ codes/     (*.cpp)
    ├── python codes/  (*.py)
    └── RUST codes/    (*.rs)
```

## Running Locally
Serve the directory with any static HTTP server (required for client-side `.zip` bundling on `download.html`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/index.html`.
