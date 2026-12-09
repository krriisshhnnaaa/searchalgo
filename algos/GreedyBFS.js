(function (globalScope) {
  "use strict";

  function computeGreedyBFS(graph, start, goal) {
    const hMap = graph.buildHeuristicsMap(goal);
    const pq = [{ node: start, h: hMap[start], g: 0, path: [start] }];
    const explored = new Set();
    const gMap = { [start]: 0 };
    const frames = [];

    while (pq.length > 0) {
      pq.sort((a, b) => a.h - b.h || a.g - b.g || a.node.localeCompare(b.node));
      const current = pq.shift();

      if (explored.has(current.node)) continue;
      explored.add(current.node);
      gMap[current.node] = current.g;

      const reached = current.node === goal;
      frames.push({
        current: current.node,
        explored: new Set(explored),
        frontier: new Set(pq.filter((i) => !explored.has(i.node)).map((i) => i.node)),
        costs: { ...gMap },
        heuristics: hMap,
        fScores: { ...hMap },
        activePath: current.path,
        finalPath: reached ? current.path : null,
        totalCost: reached ? current.g : undefined,
        message: reached
          ? `Goal ${goal} reached via Greedy BFS · road cost = ${current.g}`
          : `Expanding ${current.node} with lowest heuristic h = ${current.h}`
      });

      if (reached) break;

      for (const edge of graph.adj[current.node]) {
        if (!explored.has(edge.to)) {
          const nextG = current.g + edge.cost;
          if (gMap[edge.to] === undefined) {
            gMap[edge.to] = nextG;
          }
          pq.push({
            node: edge.to,
            h: hMap[edge.to],
            g: nextG,
            path: [...current.path, edge.to]
          });
        }
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["Greedy BFS"] = {
    name: "Greedy Best-First Search",
    description:
      "Expands whichever frontier node looks closest to the goal according to heuristic h(n) alone. Fast, but not guaranteed optimal.",
    compute: computeGreedyBFS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeGreedyBFS;
  }
})(typeof window !== "undefined" ? window : globalThis);
