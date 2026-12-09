(function (globalScope) {
  "use strict";

  function computeAstar(graph, start, goal) {
    const hMap = graph.buildHeuristicsMap(goal);
    const gScore = { [start]: 0 };
    const fScore = { [start]: hMap[start] };
    const pq = [{ node: start, g: 0, f: hMap[start], path: [start] }];
    const explored = new Set();
    const frames = [];

    while (pq.length > 0) {
      pq.sort((a, b) => a.f - b.f || a.g - b.g || a.node.localeCompare(b.node));
      const current = pq.shift();

      if (explored.has(current.node)) continue;
      explored.add(current.node);

      const reached = current.node === goal;
      frames.push({
        current: current.node,
        explored: new Set(explored),
        frontier: new Set(pq.filter((i) => !explored.has(i.node)).map((i) => i.node)),
        costs: { ...gScore },
        heuristics: hMap,
        fScores: { ...fScore },
        activePath: current.path,
        finalPath: reached ? current.path : null,
        totalCost: reached ? current.g : undefined,
        message: reached
          ? `Goal ${goal} reached · optimal A* path cost = ${current.g}`
          : `Expanding ${current.node} (g=${current.g}, h=${hMap[current.node]}, f=${current.f.toFixed(1)})`
      });

      if (reached) break;

      for (const edge of graph.adj[current.node]) {
        const tentativeG = current.g + edge.cost;
        if (
          !explored.has(edge.to) &&
          (gScore[edge.to] === undefined || tentativeG < gScore[edge.to])
        ) {
          gScore[edge.to] = tentativeG;
          const f = Math.round((tentativeG + hMap[edge.to]) * 10) / 10;
          fScore[edge.to] = f;
          pq.push({
            node: edge.to,
            g: tentativeG,
            f,
            path: [...current.path, edge.to]
          });
        }
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["A*"] = {
    name: "A* Search",
    description:
      "Balances path cost g(n) and admissible straight-line heuristic h(n) using f(n) = g(n) + h(n) to reach the optimal goal faster.",
    compute: computeAstar
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeAstar;
  }
})(typeof window !== "undefined" ? window : globalThis);
