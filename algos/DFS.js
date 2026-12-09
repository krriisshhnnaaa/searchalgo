(function (globalScope) {
  "use strict";

  function computeDFS(graph, start, goal) {
    const stack = [{ node: start, path: [start] }];
    const explored = new Set();
    const depths = { [start]: 0 };
    const frames = [];

    while (stack.length > 0) {
      const current = stack.pop();
      if (explored.has(current.node)) continue;
      explored.add(current.node);
      depths[current.node] = current.path.length - 1;

      const reached = current.node === goal;
      frames.push({
        current: current.node,
        explored: new Set(explored),
        frontier: new Set(stack.filter((i) => !explored.has(i.node)).map((i) => i.node)),
        costs: { ...depths },
        costLabel: "d",
        activePath: current.path,
        finalPath: reached ? current.path : null,
        totalCost: reached ? graph.computePathCost(current.path) : undefined,
        message: reached
          ? `Goal ${goal} found via DFS in ${current.path.length - 1} hops (road cost = ${graph.computePathCost(current.path)})`
          : `Exploring ${current.node} at depth ${depths[current.node]} (LIFO stack)`
      });

      if (reached) break;

      const neighbors = graph.adj[current.node];
      for (let i = neighbors.length - 1; i >= 0; i--) {
        const next = neighbors[i].to;
        if (!explored.has(next)) {
          if (depths[next] === undefined) {
            depths[next] = current.path.length;
          }
          stack.push({
            node: next,
            path: [...current.path, next]
          });
        }
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["DFS"] = {
    name: "Depth-First Search (DFS)",
    description:
      "Dives deep along one branch before backtracking using a LIFO stack. Memory-light, but does not guarantee shortest paths.",
    compute: computeDFS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeDFS;
  }
})(typeof window !== "undefined" ? window : globalThis);
