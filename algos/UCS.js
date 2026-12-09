(function (globalScope) {
  "use strict";

  function computeUCS(graph, start, goal) {
    const pq = [{ node: start, cost: 0, path: [start] }];
    const bestCost = { [start]: 0 };
    const explored = new Set();
    const frames = [];

    while (pq.length > 0) {
      pq.sort((a, b) => a.cost - b.cost || a.node.localeCompare(b.node));
      const current = pq.shift();

      if (explored.has(current.node)) continue;
      explored.add(current.node);

      const reached = current.node === goal;
      frames.push({
        current: current.node,
        explored: new Set(explored),
        frontier: new Set(pq.filter((i) => !explored.has(i.node)).map((i) => i.node)),
        costs: { ...bestCost },
        activePath: current.path,
        finalPath: reached ? current.path : null,
        totalCost: reached ? current.cost : undefined,
        message: reached
          ? `Goal ${goal} reached · optimal path cost g = ${current.cost}`
          : `Expanding ${current.node} with lowest path cost g = ${current.cost}`
      });

      if (reached) break;

      for (const edge of graph.adj[current.node]) {
        const newCost = current.cost + edge.cost;
        if (
          !explored.has(edge.to) &&
          (bestCost[edge.to] === undefined || newCost < bestCost[edge.to])
        ) {
          bestCost[edge.to] = newCost;
          pq.push({
            node: edge.to,
            cost: newCost,
            path: [...current.path, edge.to]
          });
        }
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["UCS"] = {
    name: "Uniform Cost Search (UCS)",
    description:
      "Expands the unvisited frontier node with the smallest cumulative road cost g(n). Guaranteed to find the minimum-cost path.",
    compute: computeUCS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeUCS;
  }
})(typeof window !== "undefined" ? window : globalThis);
