"""Steepest-Ascent Hill Climbing on the 12-Node City Map Graph in Python."""

import math
from typing import Dict, List, Optional, Tuple

NODES: Dict[str, Tuple[float, float]] = {
    "N1": (90, 90),   "N2": (255, 70),  "N3": (450, 80),  "N4": (655, 95),
    "N5": (115, 230), "N6": (290, 210), "N7": (475, 225), "N8": (675, 240),
    "N9": (135, 375), "N10": (320, 365),"N11": (510, 380),"N12": (680, 365),
}

EDGES = [
    ("N1", "N2", 4), ("N2", "N3", 6), ("N3", "N4", 5),
    ("N1", "N5", 3), ("N2", "N6", 5), ("N3", "N7", 4), ("N4", "N8", 6),
    ("N5", "N6", 2), ("N6", "N7", 7), ("N7", "N8", 3),
    ("N5", "N9", 6), ("N6", "N10", 4), ("N7", "N11", 5), ("N8", "N12", 4),
    ("N9", "N10", 3), ("N10", "N11", 4), ("N11", "N12", 2),
    ("N2", "N5", 6), ("N6", "N11", 8), ("N3", "N8", 9),
]


def build_adj() -> Dict[str, List[Tuple[str, int]]]:
    adj: Dict[str, List[Tuple[str, int]]] = {k: [] for k in NODES}
    for u, v, w in EDGES:
        adj[u].append((v, w))
        adj[v].append((u, w))
    return adj


def heuristic(u: str, goal: str) -> float:
    x1, y1 = NODES[u]
    x2, y2 = NODES[goal]
    return math.hypot(x1 - x2, y1 - y2) / 110.0


def hill_climb(start: str, goal: str) -> Tuple[Optional[List[str]], int]:
    adj = build_adj()
    cur = start
    visited = set()
    path = []
    total_cost = 0

    print(f"=== Hill Climbing ({start} -> {goal}) ===")
    while True:
        visited.add(cur)
        path.append(cur)
        cur_h = heuristic(cur, goal)
        print(f"At {cur} (h={cur_h:.2f})")
        if cur == goal:
            return path, total_cost

        candidates = [(heuristic(v, goal), w, v) for v, w in adj[cur] if v not in visited]
        if not candidates:
            print(f"Halted at local minimum {cur}!")
            return None, total_cost
        best_h, best_w, best_v = min(candidates)
        if best_h >= cur_h:
            print(f"Halted at local minimum {cur}!")
            return None, total_cost
        total_cost += best_w
        cur = best_v


if __name__ == "__main__":
    path, cost = hill_climb("N1", "N12")
    if path:
        print(f"Path Found: {' -> '.join(path)}\nRoad Cost: {cost}")
