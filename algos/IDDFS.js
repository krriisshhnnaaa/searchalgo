(function (globalScope) {
  "use strict";

  function computeIDDFS(graph, start, goal) {
    const maxDepth = Object.keys(graph.nodes).length - 1;
    const frames = [];

    for (let limit = 0; limit <= maxDepth; limit++) {
      const exploredInIter = new Set();
      const bestDepthInIter = { [start]: 0 };
      let foundPath = null;

      function dls(node, depth, path) {
        exploredInIter.add(node);
        const reached = node === goal;

        const frontier = new Set();
        if (depth < limit) {
          for (const edge of graph.adj[node]) {
            if (!path.includes(edge.to)) {
              frontier.add(edge.to);
            }
          }
        }

        frames.push({
          current: node,
          explored: new Set(exploredInIter),
          frontier,
          costs: { ...bestDepthInIter },
          costLabel: "d",
          activePath: [...path],
          finalPath: reached ? [...path] : null,
          totalCost: reached ? graph.computePathCost(path) : undefined,
          message: reached
            ? `Goal ${goal} found at depth limit L=${limit} (${path.length - 1} hops, road cost = ${graph.computePathCost(path)})`
            : `Depth limit L=${limit}: visiting ${node} at depth ${depth}`
        });

        if (reached) {
          foundPath = [...path];
          return true;
        }
        if (depth >= limit) return false;

        for (const edge of graph.adj[node]) {
          const next = edge.to;
          const nextDepth = depth + 1;
          if (
            !path.includes(next) &&
            (bestDepthInIter[next] === undefined || nextDepth < bestDepthInIter[next])
          ) {
            bestDepthInIter[next] = nextDepth;
            path.push(next);
            if (dls(next, nextDepth, path)) return true;
            path.pop();
          }
        }
        return false;
      }

      if (dls(start, 0, [start]) && foundPath) {
        break;
      }
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["IDDFS"] = {
    name: "Iterative Deepening DFS (IDDFS)",
    description:
      "Runs depth-limited DFS repeatedly with increasing depth limits (0, 1, 2, ...), combining BFS's hop-optimality with DFS's low memory.",
    compute: computeIDDFS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeIDDFS;
  }
})(typeof window !== "undefined" ? window : globalThis);
