(function (globalScope) {
  "use strict";

  function computeBFS(graph, start, goal) {
    const queue = [{ node: start, path: [start] }];
    const queued = new Set([start]);
    const explored = new Set();
    const depths = { [start]: 0 };
    const frames = [];

    while (queue.length > 0) {
      const current = queue.shift();
      explored.add(current.node);

      const reached = current.node === goal;
      frames.push({
        current: current.node,
        explored: new Set(explored),
        frontier: new Set(queue.map((i) => i.node)),
        costs: { ...depths },
        costLabel: "d",
        activePath: current.path,
        finalPath: reached ? current.path : null,
        totalCost: reached ? graph.computePathCost(current.path) : undefined,
        message: reached
          ? `Goal ${goal} reached in ${current.path.length - 1} hops (road cost = ${graph.computePathCost(current.path)})`
          : `Visiting ${current.node} at hop depth ${depths[current.node]}`
      });

      if (reached) break;

      for (const edge of graph.adj[current.node]) {
        if (!queued.has(edge.to)) {
          queued.add(edge.to);
          depths[edge.to] = depths[current.node] + 1;
          queue.push({
            node: edge.to,
            path: [...current.path, edge.to]
          });
        }
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["BFS"] = {
    name: "Breadth-First Search (BFS)",
    description:
      "Explores level by level using a FIFO queue. Guarantees the fewest-hop path, regardless of road weights.",
    compute: computeBFS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeBFS;
  }
})(typeof window !== "undefined" ? window : globalThis);
