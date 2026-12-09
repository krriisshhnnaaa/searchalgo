(function (globalScope) {
  "use strict";

  function traceChain(parentMap, node) {
    const chain = [];
    let cur = node;
    while (cur !== null && cur !== undefined) {
      chain.push(cur);
      cur = parentMap[cur];
    }
    chain.reverse();
    return chain;
  }

  function buildPath(fParent, bParent, meet) {
    const left = [];
    let cur = meet;
    while (cur !== null) {
      left.push(cur);
      cur = fParent[cur];
    }
    left.reverse();

    const right = [];
    cur = bParent[meet];
    while (cur !== null) {
      right.push(cur);
      cur = bParent[cur];
    }

    return left.concat(right);
  }

  function computeBiDir(graph, start, goal) {
    const frames = [];
    if (start === goal) {
      frames.push({
        current: start,
        explored: new Set([start]),
        frontier: new Set(),
        backExplored: new Set([goal]),
        backFrontier: new Set(),
        costs: { [start]: 0 },
        costLabel: "d",
        activePath: [start],
        finalPath: [start],
        totalCost: 0,
        message: `Start and Goal are both ${start} · path cost = 0`
      });
      return frames;
    }

    const fQueue = [start];
    const bQueue = [goal];
    const fParent = { [start]: null };
    const bParent = { [goal]: null };
    const fExplored = new Set();
    const bExplored = new Set();
    const fDepth = { [start]: 0 };
    const bDepth = { [goal]: 0 };

    let turnForward = true;

    while (fQueue.length > 0 && bQueue.length > 0) {
      if (turnForward) {
        const current = fQueue.shift();
        fExplored.add(current);

        if (bParent[current] !== undefined) {
          const finalPath = buildPath(fParent, bParent, current);
          const totalCost = graph.computePathCost(finalPath);
          frames.push({
            current,
            explored: new Set(fExplored),
            frontier: new Set(fQueue),
            backExplored: new Set(bExplored),
            backFrontier: new Set(bQueue),
            costs: { ...fDepth },
            costLabel: "d",
            activePath: finalPath,
            finalPath,
            totalCost,
            message: `Frontiers met at ${current} · ${finalPath.join(" → ")} (road cost = ${totalCost})`
          });
          return frames;
        }

        frames.push({
          current,
          explored: new Set(fExplored),
          frontier: new Set(fQueue),
          backExplored: new Set(bExplored),
          backFrontier: new Set(bQueue),
          costs: { ...fDepth },
          costLabel: "d",
          activePath: traceChain(fParent, current),
          finalPath: null,
          message: `Forward wave expanding ${current} (depth ${fDepth[current]})`
        });

        for (const edge of graph.adj[current]) {
          if (fParent[edge.to] === undefined) {
            fParent[edge.to] = current;
            fDepth[edge.to] = fDepth[current] + 1;
            fQueue.push(edge.to);
            if (bParent[edge.to] !== undefined) {
              const finalPath = buildPath(fParent, bParent, edge.to);
              const totalCost = graph.computePathCost(finalPath);
              frames.push({
                current: edge.to,
                explored: new Set(fExplored),
                frontier: new Set(fQueue),
                backExplored: new Set(bExplored),
                backFrontier: new Set(bQueue),
                costs: { ...fDepth },
                costLabel: "d",
                activePath: finalPath,
                finalPath,
                totalCost,
                message: `Frontiers met at ${edge.to} · ${finalPath.join(" → ")} (road cost = ${totalCost})`
              });
              return frames;
            }
          }
        }
      } else {
        const current = bQueue.shift();
        bExplored.add(current);

        if (fParent[current] !== undefined) {
          const finalPath = buildPath(fParent, bParent, current);
          const totalCost = graph.computePathCost(finalPath);
          frames.push({
            current,
            explored: new Set(fExplored),
            frontier: new Set(fQueue),
            backExplored: new Set(bExplored),
            backFrontier: new Set(bQueue),
            costs: { ...fDepth },
            costLabel: "d",
            activePath: finalPath,
            finalPath,
            totalCost,
            message: `Frontiers met at ${current} · ${finalPath.join(" → ")} (road cost = ${totalCost})`
          });
          return frames;
        }

        frames.push({
          current,
          explored: new Set(fExplored),
          frontier: new Set(fQueue),
          backExplored: new Set(bExplored),
          backFrontier: new Set(bQueue),
          costs: { ...fDepth },
          costLabel: "d",
          activePath: traceChain(bParent, current),
          finalPath: null,
          message: `Backward wave expanding ${current} (goal dist ${bDepth[current]} hops)`
        });

        for (const edge of graph.adj[current]) {
          if (bParent[edge.to] === undefined) {
            bParent[edge.to] = current;
            bDepth[edge.to] = bDepth[current] + 1;
            bQueue.push(edge.to);
            if (fParent[edge.to] !== undefined) {
              const finalPath = buildPath(fParent, bParent, edge.to);
              const totalCost = graph.computePathCost(finalPath);
              frames.push({
                current: edge.to,
                explored: new Set(fExplored),
                frontier: new Set(fQueue),
                backExplored: new Set(bExplored),
                backFrontier: new Set(bQueue),
                costs: { ...fDepth },
                costLabel: "d",
                activePath: finalPath,
                finalPath,
                totalCost,
                message: `Frontiers met at ${edge.to} · ${finalPath.join(" → ")} (road cost = ${totalCost})`
              });
              return frames;
            }
          }
        }
      }

      turnForward = !turnForward;
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["BiDirectional"] = {
    name: "Bidirectional Search",
    description:
      "Launches two simultaneous BFS waves — one forward from Start and one backward from Goal — stopping as soon as they intersect.",
    compute: computeBiDir
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeBiDir;
  }
})(typeof window !== "undefined" ? window : globalThis);
