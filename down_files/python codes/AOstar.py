"""AO* Search on an AND-OR Graph in Python."""

from typing import Dict, List, Optional, Tuple


class AONode:
    def __init__(self, name: str, heuristic: int, terminal: bool = False) -> None:
        self.name = name
        self.heuristic = 0 if terminal else heuristic
        self.terminal = terminal
        self.solved = terminal
        self.alternatives: List[Tuple[List[str], int]] = []
        self.best_alt: Optional[List[str]] = None


def build_sample_graph() -> Dict[str, AONode]:
    nodes = {
        "A": AONode("A", 4),
        "B": AONode("B", 2),
        "C": AONode("C", 1),
        "D": AONode("D", 2),
        "E": AONode("E", 0, terminal=True),
        "F": AONode("F", 0, terminal=True),
        "G": AONode("G", 0, terminal=True),
    }
    nodes["A"].alternatives = [(["B"], 2), (["C", "D"], 2)]
    nodes["B"].alternatives = [(["E"], 6)]
    nodes["C"].alternatives = [(["F"], 1)]
    nodes["D"].alternatives = [(["G"], 2)]
    return nodes


def find_unsolved_tip(graph: Dict[str, AONode], u: str) -> Optional[str]:
    node = graph[u]
    if node.solved or node.terminal:
        return None
    if node.best_alt is None:
        return u
    for child in node.best_alt:
        tip = find_unsolved_tip(graph, child)
        if tip is not None:
            return tip
    return u


def update_node(graph: Dict[str, AONode], u: str) -> None:
    node = graph[u]
    if node.terminal or not node.alternatives:
        return
    best_cost = float("inf")
    best_group: Optional[List[str]] = None
    for targets, edge_cost in node.alternatives:
        total = edge_cost + sum(graph[t].heuristic for t in targets)
        if total < best_cost:
            best_cost = total
            best_group = targets
    if best_group is not None:
        node.heuristic = int(best_cost)
        node.best_alt = best_group
        node.solved = all(graph[t].solved for t in best_group)


def print_solution(graph: Dict[str, AONode], u: str, depth: int = 0) -> None:
    node = graph[u]
    suffix = ", TERMINAL" if node.terminal else ""
    print(f"{'  ' * depth}- {node.name} (cost={node.heuristic}{suffix})")
    if node.best_alt:
        for child in node.best_alt:
            print_solution(graph, child, depth + 1)


def main() -> None:
    graph = build_sample_graph()
    expanded = set()
    order = list(graph.keys())

    print("=== AO* Search (AND-OR Graph) ===")
    while not graph["A"].solved:
        tip = find_unsolved_tip(graph, "A")
        if tip is None or tip in expanded:
            break
        expanded.add(tip)
        print(f"Expanding {tip} (h={graph[tip].heuristic})")
        for _ in range(len(order)):
            for u in reversed(order):
                if u in expanded:
                    update_node(graph, u)

    print(f"\nOptimal Solved Graph (total cost = {graph['A'].heuristic}):")
    print_solution(graph, "A")


if __name__ == "__main__":
    main()
