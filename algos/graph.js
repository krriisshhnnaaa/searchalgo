(function (globalScope) {
  "use strict";

  const nodes = {
    N1:  { x: 90,  y: 90,  label: "N1",  name: "Northgate" },
    N2:  { x: 255, y: 70,  label: "N2",  name: "Civic Plaza" },
    N3:  { x: 450, y: 80,  label: "N3",  name: "Harbor Point" },
    N4:  { x: 655, y: 95,  label: "N4",  name: "Eastport" },
    N5:  { x: 115, y: 230, label: "N5",  name: "Midtown" },
    N6:  { x: 290, y: 210, label: "N6",  name: "Central Hub" },
    N7:  { x: 475, y: 225, label: "N7",  name: "Tech Park" },
    N8:  { x: 675, y: 240, label: "N8",  name: "Bayfront" },
    N9:  { x: 135, y: 375, label: "N9",  name: "Southgate" },
    N10: { x: 320, y: 365, label: "N10", name: "Market Sq" },
    N11: { x: 510, y: 380, label: "N11", name: "Old Town" },
    N12: { x: 680, y: 365, label: "N12", name: "Terminal" }
  };

  const edges = [
    ["N1", "N2", 4], ["N2", "N3", 6], ["N3", "N4", 5],
    ["N1", "N5", 3], ["N2", "N6", 5], ["N3", "N7", 4], ["N4", "N8", 6],
    ["N5", "N6", 2], ["N6", "N7", 7], ["N7", "N8", 3],
    ["N5", "N9", 6], ["N6", "N10", 4], ["N7", "N11", 5], ["N8", "N12", 4],
    ["N9", "N10", 3], ["N10", "N11", 4], ["N11", "N12", 2],
    ["N2", "N5", 6], ["N6", "N11", 8], ["N3", "N8", 9]
  ];

  const adj = {};
  Object.keys(nodes).forEach((k) => {
    adj[k] = [];
  });
  edges.forEach(([u, v, w]) => {
    adj[u].push({ to: v, cost: w });
    adj[v].push({ to: u, cost: w });
  });

  function heuristic(nodeId, goalId) {
    const a = nodes[nodeId];
    const b = nodes[goalId];
    if (!a || !b) return 0;
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    // Scaled so h(n) remains admissible and consistent against all edge weights
    return Math.round((dist / 110) * 10) / 10;
  }

  function buildHeuristicsMap(goalId) {
    const map = {};
    Object.keys(nodes).forEach((id) => {
      map[id] = heuristic(id, goalId);
    });
    return map;
  }

  function computePathCost(path) {
    if (!path || path.length < 2) return 0;
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const edge = adj[path[i]].find((e) => e.to === path[i + 1]);
      if (edge) total += edge.cost;
    }
    return total;
  }

  const CityGraph = {
    nodes,
    edges,
    adj,
    heuristic,
    buildHeuristicsMap,
    computePathCost
  };

  const registry = (globalScope.SearchAlgos = globalScope.SearchAlgos || {});
  registry.graph = CityGraph;
  registry.algorithms = registry.algorithms || {};

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CityGraph;
  }
})(typeof window !== "undefined" ? window : globalThis);
