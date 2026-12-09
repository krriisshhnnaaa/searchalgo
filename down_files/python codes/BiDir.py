"""Bidirectional Search on the 12-Node City Map Graph in Python."""

from collections import deque
from typing import Dict, List, Optional, Tuple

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


def reconstruct(fpar: Dict[str, Optional[str]], bpar: Dict[str, Optional[str]], meet: str) -> List[str]:
    left: List[str] = []
    cur: Optional[str] = meet
    while cur is not None:
        left.append(cur)
        cur = fpar[cur]
    left.reverse()

    right: List[str] = []
    cur = bpar[meet]
    while cur is not None:
        right.append(cur)
        cur = bpar[cur]
    return left + right


def bidirectional_search(start: str, goal: str) -> Tuple[List[str], int]:
    adj = build_adj()
    fq, bq = deque([start]), deque([goal])
    fpar: Dict[str, Optional[str]] = {start: None}
    bpar: Dict[str, Optional[str]] = {goal: None}

    print(f"=== Bidirectional Search ({start} <-> {goal}) ===")
    meet: Optional[str] = start if start == goal else None

    while fq and bq and meet is None:
        u = fq.popleft()
        print(f"Forward visiting {u}")
        for v, _ in adj[u]:
            if v not in fpar:
                fpar[v] = u
                fq.append(v)
                if v in bpar:
                    meet = v
                    break
        if meet is not None:
            break

        w = bq.popleft()
        print(f"Backward visiting {w}")
        for v, _ in adj[w]:
            if v not in bpar:
                bpar[v] = w
                bq.append(v)
                if v in fpar:
                    meet = v
                    break

    if meet is None:
        return [], -1
    path = reconstruct(fpar, bpar, meet)
    cost = sum(w for i in range(len(path) - 1) for v, w in adj[path[i]] if v == path[i + 1])
    print(f"Frontiers met at {meet}!")
    return path, cost


if __name__ == "__main__":
    path, cost = bidirectional_search("N1", "N12")
    print(f"Path: {' -> '.join(path)}\nRoad Cost: {cost}")
