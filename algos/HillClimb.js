(function (globalScope) {
  "use strict";

  function computeHillClimb(graph, start, goal) {
    const hMap = graph.buildHeuristicsMap(goal);
    const explored = new Set();
    const path = [start];
    const gMap = { [start]: 0 };
    const frames = [];

    let current = start;
    let currentG = 0;

    while (true) {
      explored.add(current);
      const candidates = graph.adj[current].filter((e) => !explored.has(e.to));
      const frontier = new Set(candidates.map((c) => c.to));

      if (current === goal) {
        frames.push({
          current,
          explored: new Set(explored),
          frontier,
          costs: { ...gMap },
          heuristics: hMap,
          activePath: [...path],
          finalPath: [...path],
          totalCost: currentG,
          message: `Goal ${goal} reached via Hill Climbing · road cost = ${currentG}`
        });
        break;
      }

      let bestEdge = null;
      for (const edge of candidates) {
        if (
          bestEdge === null ||
          hMap[edge.to] < hMap[bestEdge.to] ||
          (hMap[edge.to] === hMap[bestEdge.to] && edge.cost < bestEdge.cost)
        ) {
          bestEdge = edge;
        }
      }

      if (!bestEdge || hMap[bestEdge.to] >= hMap[current]) {
        frames.push({
          current,
          explored: new Set(explored),
          frontier,
          costs: { ...gMap },
          heuristics: hMap,
          activePath: [...path],
          finalPath: null,
          failed: true,
          message: `Stopped at local minimum ${current} (h=${hMap[current]})`
        });
        break;
      }

      frames.push({
        current,
        explored: new Set(explored),
        frontier,
        costs: { ...gMap },
        heuristics: hMap,
        activePath: [...path],
        finalPath: null,
        message: `At ${current} (h=${hMap[current]}), stepping to ${bestEdge.to} (h=${hMap[bestEdge.to]})`
      });

      currentG += bestEdge.cost;
      current = bestEdge.to;
      gMap[current] = currentG;
      path.push(current);
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["HillClimb"] = {
    name: "Hill Climbing (Steepest Ascent)",
    description:
      "Always steps to the neighbor with the strictly lowest heuristic h(n). Uses zero backtracking and can halt at a local minimum.",
    compute: computeHillClimb
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeHillClimb;
  }
})(typeof window !== "undefined" ? window : globalThis);
