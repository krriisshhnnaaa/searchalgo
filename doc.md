# KP#39 — Understanding Search Algorithms: Documentation

**KP#39** is a static web application for visualizing classical graph search algorithms on a weighted 12-node city road network and downloading standalone implementations in **C**, **C++**, **Python**, and **Rust**.

---

## 1. Architecture & File Layout

```text
.
├── index.html                  # Main interactive city-map visualizer
├── download.html               # 4-language code download portal
├── doc.md                      # Full technical documentation
├── README.md                   # Quick project overview
├── styles/
│   ├── main.css                # Shared palette, navbar, typography, and controls
│   ├── visualizer.css          # Visualizer workspace, canvas, legend, telemetry
│   └── download.css            # Language cards, algorithm grid, hold button
├── algos/
│   ├── graph.js                # 12-node weighted graph & admissible heuristic
│   ├── app.js                  # Canvas renderer, playback engine, two-click UI
│   ├── AOstar.js               # AO* informed graph search
│   ├── Astar.js                # A* search
│   ├── BFS.js                  # Breadth-First Search
│   ├── BiDir.js                # Bidirectional Search
│   ├── DFS.js                  # Depth-First Search
│   ├── GreedyBFS.js            # Greedy Best-First Search
│   ├── HillClimb.js            # Steepest-Ascent Hill Climbing
│   ├── IDDFS.js                # Iterative Deepening Depth-First Search
│   └── UCS.js                  # Uniform Cost Search
└── down_files/
    ├── C codes/                # 9 standalone C99 programs (*.c)
    ├── C++ codes/              # 9 standalone C++17 programs (*.cpp)
    ├── python codes/           # 9 standalone Python 3 scripts (*.py)
    └── RUST codes/             # 9 standalone Rust programs (*.rs)
```

---

## 2. City Map Graph (`algos/graph.js`)

The visualizer models a city road network of **12 intersections** (`N1`–`N12`) connected by **20 bidirectional weighted roads**:

| Node | Name | Coordinates `(x, y)` |
| --- | --- | --- |
| `N1` | Northgate | `(90, 90)` |
| `N2` | Civic Plaza | `(255, 70)` |
| `N3` | Harbor Point | `(450, 80)` |
| `N4` | Eastport | `(655, 95)` |
| `N5` | Midtown | `(115, 230)` |
| `N6` | Central Hub | `(290, 210)` |
| `N7` | Tech Park | `(475, 225)` |
| `N8` | Bayfront | `(675, 240)` |
| `N9` | Southgate | `(135, 375)` |
| `N10` | Market Sq | `(320, 365)` |
| `N11` | Old Town | `(510, 380)` |
| `N12` | Terminal | `(680, 365)` |

### Admissible Heuristic
For informed algorithms (`AO*`, `A*`, `Greedy BFS`, `HillClimb`), `heuristic(nodeId, goalId)` computes scaled Euclidean distance:

```js
Math.round((Math.hypot(a.x - b.x, a.y - b.y) / 110) * 10) / 10
```

Dividing pixel distance by `110` keeps `h(n)` less than or equal to every edge weight, guaranteeing consistency (`|h(u) - h(v)| <= w(u, v)`) and admissibility on all start/goal pairs.

---

## 3. Search Algorithms (`algos/*.js`)

All 9 algorithms register under `window.SearchAlgos.algorithms` (and export via CommonJS `module.exports` for Node testing). Each `compute(graph, start, goal)` returns an ordered array of animation frames containing `current`, `explored`, `frontier`, `costs`, `activePath`, `finalPath`, `totalCost`, and `message`.

| Dropdown Option | Module | Strategy | Optimal Cost? |
| --- | --- | --- | --- |
| `AO*` | `algos/AOstar.js` | Partial solution graph expansion with bottom-up `f*` revision | Yes (on city graph) |
| `A*` | `algos/Astar.js` | Priority queue ordered by `f(n) = g(n) + h(n)` | Yes |
| `BFS` | `algos/BFS.js` | FIFO queue level-order traversal | Fewest hops |
| `Greedy BFS` | `algos/GreedyBFS.js` | Priority queue ordered by `h(n)` | No |
| `DFS` | `algos/DFS.js` | LIFO stack depth-first exploration | No |
| `BiDirectional` | `algos/BiDir.js` | Simultaneous forward (`start`) and backward (`goal`) BFS waves | Fewest hops |
| `HillClimb` | `algos/HillClimb.js` | Steepest-ascent local move; halts if stuck at a local minimum | No |
| `IDDFS` | `algos/IDDFS.js` | Depth-limited DFS repeated for limits `0..N-1` | Fewest hops |
| `UCS` | `algos/UCS.js` | Priority queue ordered by cumulative road cost `g(n)` | Yes |

---

## 4. Visualizer Controls & Color System (`index.html`, `algos/app.js`)

### Selecting Start & Goal Nodes
1. **Dropdowns**: Use **Start (A)** and **Goal (B)** selects in the control bar.
2. **Two-Click Canvas Selection**: Click nodes directly on the canvas:
   - **Click 1** assigns **Start (A)** and updates the header badge to `Click 2: Goal (B)`.
   - **Click 2** assigns **Goal (B)** and cycles back to `Click 1: Start (A)`.

### Playback & Telemetry
- **Run / Pause / Resume**, **Step**, **Reset**, and **Interval** slider (`150ms` to `1200ms`).
- Sidebar tracks **Step**, **Explored**, **Frontier**, **Road cost**, and live node chip lists.

### Visual Palette (`Black | White | Yellow | Red`)
- **Black** (`#050505`, `#0a0a0a`, `#121212`): Page surfaces and drafting canvas background.
- **White** (`#f5f5f5`, `#c4c4c4`): UI controls, unvisited graph lines/borders, and **Start (A)** node.
- **Yellow** (`#facc15`, `#ca8a04`): Frontier nodes, explored nodes, active node rings, and the active search path (`activePath`) while searching before reaching the goal.
- **Red** (`#ef4444`, `#dc2626`): **Goal (B)** node and final goal path (`finalPath`) once found.

---

## 5. Download Portal (`download.html`)

`download.html` organizes all 36 standalone source implementations into 4 sections:
1. **Section 1 — C codes** (`down_files/C codes/*.c`)
2. **Section 2 — C++ codes** (`down_files/C++ codes/*.cpp`)
3. **Section 3 — Python codes** (`down_files/python codes/*.py`)
4. **Section 4 — RUST codes** (`down_files/RUST codes/*.rs`)

### Hold-to-Download Interaction
- Choose any individual file (`AOstar`, `Astar`, `BFS`, `BiDir`, `DFS`, `GreedyBFS`, `HillClimb`, `IDDFS`, `UCS`) or **DOWNLOAD ALL**.
- Press and hold the rectangular **Hold to download** button (`pointerdown` or `Space`/`Enter` for `1200ms`).
- A yellow (`#facc15`) bar fills the black rectangle left-to-right via GPU-composited `transform: scaleX()` while a dual-layer `tabular-nums` percentage (`0%` → `100%`) transitions cleanly from white-on-black to black-on-yellow.
- Releasing before `100%` resets to `0%`.
- At `100%`:
  - Individual files trigger a direct download.
  - **DOWNLOAD ALL** fetches all 9 files in the active language and builds a client-side uncompressed `.zip` archive (with CRC32) when served over HTTP, falling back to sequential file downloads under `file://`.

---

## 6. Compiling & Running Standalone Sources (`down_files/`)

Each source file in `down_files/` is self-contained (`AOstar` demonstrates an explicit AND-OR hypergraph; the other 8 algorithms run on the 12-node city map from `N1` to `N12`).

```bash
# C (C99)
gcc -Wall -Wextra -Werror -std=c99 "down_files/C codes/Astar.c" -lm -o /tmp/astar_c && /tmp/astar_c

# C++ (C++17)
g++ -Wall -Wextra -Werror -std=c++17 "down_files/C++ codes/Astar.cpp" -o /tmp/astar_cpp && /tmp/astar_cpp

# Python 3
python3 "down_files/python codes/Astar.py"

# Rust
rustc -D warnings "down_files/RUST codes/Astar.rs" -o /tmp/astar_rs && /tmp/astar_rs
```

---

## 7. Running the Website Locally

Serve the repository root with any static HTTP server (recommended so `download.html` can bundle `.zip` archives via `fetch()`):

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/index.html` in a browser.
