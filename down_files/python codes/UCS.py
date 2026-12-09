"""Uniform Cost Search (UCS) on the 12-Node City Map Graph in Python."""

import heapq
from typing import Dict, List, Tuple

EDGES = [
    ("N1", "N2", 4), ("N2", "N3", 6), ("N3", "N4", 5),
    ("N1", "N5", 3), ("N2", "N6", 5), ("N3", "N7", 4), ("N4", "N8", 6),
    ("N5", "N6", 2), ("N6", "N7", 7), ("N7", "N8", 3),
    ("N5", "N9", 6), ("N6", "N10", 4), ("N7", "N11", 5), ("N8", "N12", 4),
    ("N9", "N10", 3), ("N10", "N11", 4), ("N11", "N12", 2),
    ("N2", "N5", 6), ("N6", "N11", 8), ("N3", "N8", 9),
]


def build_adj() -> Dict[str, List[Tuple[str, int]]]:
    adj: Dict[str, List[Tuple[str, int]]] = {f"N{i}": [] for i in range(1, 13)}
    for u, v, w in EDGES:
        adj[u].append((v, w))
        adj[v].append((u, w))
    return adj


def ucs(start: str, goal: str) -> Tuple[List[str], int]:
    adj = build_adj()
    pq: List[Tuple[int, str, List[str]]] = [(0, start, [start])]
    best_cost = {start: 0}
    explored = set()

    print(f"=== Uniform Cost Search ({start} -> {goal}) ===")
    while pq:
        cost, u, path = heapq.heappop(pq)
        if u in explored:
            continue
        explored.add(u)
        print(f"Expanding {u} (g={cost})")
        if u == goal:
            return path, cost
        for v, w in adj[u]:
            nc = cost + w
            if v not in explored and nc < best_cost.get(v, float("inf")):
                best_cost[v] = nc
                heapq.heappush(pq, (nc, v, path + [v]))
    return [], -1


if __name__ == "__main__":
    path, cost = ucs("N1", "N12")
    print(f"Optimal Path: {' -> '.join(path)}\nTotal Cost: {cost}")
