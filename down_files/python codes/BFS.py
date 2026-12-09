"""Breadth-First Search (BFS) on the 12-Node City Map Graph in Python."""

from collections import deque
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


def bfs(start: str, goal: str) -> Tuple[List[str], int]:
    adj = build_adj()
    queue = deque([(start, [start])])
    visited = {start}

    print(f"=== BFS ({start} -> {goal}) ===")
    while queue:
        u, path = queue.popleft()
        print(f"Visiting {u}")
        if u == goal:
            cost = sum(
                w for i in range(len(path) - 1)
                for v, w in adj[path[i]] if v == path[i + 1]
            )
            return path, cost
        for v, _ in adj[u]:
            if v not in visited:
                visited.add(v)
                queue.append((v, path + [v]))
    return [], -1


if __name__ == "__main__":
    path, cost = bfs("N1", "N12")
    print(f"Fewest-Hop Path: {' -> '.join(path)}\nHops: {len(path) - 1} | Road Cost: {cost}")
