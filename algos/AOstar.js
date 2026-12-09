(function (globalScope) {
  "use strict";

  function computeAOstar(graph, start, goal) {
    const hMap = graph.buildHeuristicsMap(goal);
    const fScore = {};
    Object.keys(graph.nodes).forEach((id) => {
      fScore[id] = hMap[id];
    });
    fScore[goal] = 0;

    const solved = new Set([goal]);
    const expanded = new Set();
    const children = {};
    const revParents = {};
    const bestChild = {};
    Object.keys(graph.nodes).forEach((id) => {
      revParents[id] = new Set();
    });

    const frames = [];

    function edgeCost(u, v) {
      const edge = graph.adj[u].find((e) => e.to === v);
      return edge ? edge.cost : Infinity;
    }

    function traceMarkedPath() {
      const path = [start];
      const seen = new Set([start]);
      let cur = start;
      while (bestChild[cur] && !seen.has(bestChild[cur])) {
        cur = bestChild[cur];
        path.push(cur);
        seen.add(cur);
        if (cur === goal) break;
      }
      return path;
    }

    function computePathG(path) {
      const gMap = { [path[0]]: 0 };
      let acc = 0;
      for (let i = 0; i < path.length - 1; i++) {
        acc += edgeCost(path[i], path[i + 1]);
        gMap[path[i + 1]] = acc;
      }
      return gMap;
    }

    function reviseBottomUp(startNode) {
      const queue = [startNode];
      const inQueue = new Set([startNode]);
      let iterations = 0;

      while (queue.length > 0 && iterations < 200) {
        iterations++;
        const node = queue.shift();
        inQueue.delete(node);

        if (node === goal) {
          fScore[node] = 0;
          solved.add(node);
          continue;
        }

        const kids = children[node];
        if (!kids || kids.length === 0) continue;

        let minF = Infinity;
        let minChild = null;
        for (const c of kids) {
          const val = edgeCost(node, c) + fScore[c];
          if (val < minF) {
            minF = val;
            minChild = c;
          }
        }

        const rounded = minF === Infinity ? Infinity : Math.round(minF * 10) / 10;
        const wasSolved = solved.has(node);
        const oldF = fScore[node];

        fScore[node] = rounded;
        bestChild[node] = minChild;

        if (minChild && solved.has(minChild)) {
          solved.add(node);
        } else {
          solved.delete(node);
        }

        if (oldF !== rounded || wasSolved !== solved.has(node)) {
          for (const p of revParents[node]) {
            if (!inQueue.has(p)) {
              queue.push(p);
              inQueue.add(p);
            }
          }
        }
      }
    }

    const maxSteps = Object.keys(graph.nodes).length * 4;
    for (let step = 0; step < maxSteps; step++) {
      const markedPath = traceMarkedPath();
      const tip = markedPath[markedPath.length - 1];

      if (solved.has(start) && tip === goal) {
        const finalCost = graph.computePathCost(markedPath);
        frames.push({
          current: goal,
          explored: new Set(expanded),
          frontier: new Set(),
          costs: computePathG(markedPath),
          heuristics: hMap,
          fScores: { ...fScore },
          activePath: markedPath,
          finalPath: markedPath,
          totalCost: finalCost,
          message: `AO* solved ${start} → ${goal} · optimal solution cost = ${finalCost}`
        });
        break;
      }

      expanded.add(tip);

      if (tip !== goal) {
        const pathSet = new Set(markedPath);
        const validKids = graph.adj[tip]
          .map((e) => e.to)
          .filter((to) => !pathSet.has(to));

        children[tip] = validKids;
        for (const c of validKids) {
          revParents[c].add(tip);
        }

        if (validKids.length === 0) {
          fScore[tip] = Infinity;
        }
        reviseBottomUp(tip);
      } else {
        solved.add(goal);
        reviseBottomUp(goal);
      }

      const updatedPath = traceMarkedPath();
      const frontierSet = new Set(
        Object.values(children)
          .flat()
          .filter((id) => !expanded.has(id))
      );

      const solvedNow = solved.has(start) && updatedPath[updatedPath.length - 1] === goal;
      const finalCost = solvedNow ? graph.computePathCost(updatedPath) : undefined;

      frames.push({
        current: tip,
        explored: new Set(expanded),
        frontier: frontierSet,
        costs: computePathG(updatedPath),
        heuristics: hMap,
        fScores: { ...fScore },
        activePath: updatedPath,
        finalPath: solvedNow ? updatedPath : null,
        totalCost: finalCost,
        message: solvedNow
          ? `AO* bottom-up revision solved ${start} → ${goal} · total cost = ${finalCost}`
          : `AO* expanded ${tip}, revised f* estimates (root f*=${fScore[start]})`
      });

      if (solvedNow) break;
    }

    return frames;
  }

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.algorithms = registry.algorithms || {};
  registry.algorithms["AO*"] = {
    name: "AO* Search (Informed Graph Revision)",
    description:
      "Expands the current best partial solution graph and propagates updated cost estimates f*(n) bottom-up until the root is marked solved.",
    compute: computeAOstar
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = computeAOstar;
  }
})(typeof window !== "undefined" ? window : globalThis);
