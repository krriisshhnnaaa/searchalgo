(function () {
  "use strict";

  const ALGO_OPTIONS = [
    "AO*",
    "A*",
    "BFS",
    "Greedy BFS",
    "DFS",
    "BiDirectional",
    "HillClimb",
    "IDDFS",
    "UCS"
  ];

  const registry = window.SearchAlgos;
  const graph = registry.graph;
  const algorithms = registry.algorithms;

  const canvas = document.getElementById("mapCanvas");
  const ctx = canvas.getContext("2d");

  const startSelect = document.getElementById("startSelect");
  const endSelect = document.getElementById("endSelect");
  const algoSelect = document.getElementById("algoSelect");
  const runBtn = document.getElementById("runBtn");
  const stepBtn = document.getElementById("stepBtn");
  const resetBtn = document.getElementById("resetBtn");
  const speedRange = document.getElementById("speedRange");
  const speedLabel = document.getElementById("speedLabel");
  const clickHintBadge = document.getElementById("clickHintBadge");

  const statusEl = document.getElementById("status");
  const algoTitleEl = document.getElementById("algoTitle");
  const algoDescEl = document.getElementById("algoDesc");
  const metricStepEl = document.getElementById("metricStep");
  const metricExploredEl = document.getElementById("metricExplored");
  const metricFrontierEl = document.getElementById("metricFrontier");
  const metricCostEl = document.getElementById("metricCost");
  const frontierChipsEl = document.getElementById("frontierChips");
  const exploredChipsEl = document.getElementById("exploredChips");
  const pathChipsEl = document.getElementById("pathChips");

  let frames = [];
  let frameIdx = 0;
  let timer = null;
  let isRunning = false;
  let nextClickTarget = "start"; // Click 1 -> Start, Click 2 -> Goal

  function updateClickHint() {
    if (nextClickTarget === "start") {
      clickHintBadge.textContent = "Click 1: Start (A)";
      clickHintBadge.classList.remove("goal-next");
    } else {
      clickHintBadge.textContent = "Click 2: Goal (B)";
      clickHintBadge.classList.add("goal-next");
    }
  }

  function initDropdowns() {
    const nodeIds = Object.keys(graph.nodes);
    nodeIds.forEach((id, idx) => {
      const label = `${id} (${graph.nodes[id].name})`;
      startSelect.add(new Option(label, id, idx === 0, idx === 0));
      endSelect.add(new Option(label, id, idx === nodeIds.length - 1, idx === nodeIds.length - 1));
    });

    ALGO_OPTIONS.forEach((key) => {
      if (algorithms[key]) {
        algoSelect.add(new Option(key, key, key === "UCS", key === "UCS"));
      }
    });
  }

  function updateAlgoInfo() {
    const algo = algorithms[algoSelect.value];
    if (!algo) return;
    algoTitleEl.textContent = algo.name;
    algoDescEl.textContent = algo.description;
  }

  function renderChips(container, items, className, emptyText) {
    container.innerHTML = "";
    if (!items || items.length === 0) {
      const span = document.createElement("span");
      span.className = "canvas-hint";
      span.textContent = emptyText;
      container.appendChild(span);
      return;
    }
    items.forEach((item) => {
      const chip = document.createElement("span");
      chip.className = `node-chip ${className}`;
      chip.textContent = item;
      container.appendChild(chip);
    });
  }

  function updateTelemetry(state) {
    if (!state) {
      metricStepEl.textContent = "0 / 0";
      metricExploredEl.textContent = "0";
      metricFrontierEl.textContent = "0";
      metricCostEl.textContent = "—";
      renderChips(frontierChipsEl, [], "frontier", "Empty");
      renderChips(exploredChipsEl, [], "explored", "None yet");
      renderChips(pathChipsEl, [], "path", "Not found yet");
      return;
    }

    const totalExplored =
      state.explored.size + (state.backExplored ? state.backExplored.size : 0);
    const totalFrontier =
      state.frontier.size + (state.backFrontier ? state.backFrontier.size : 0);

    metricStepEl.textContent = `${frameIdx} / ${frames.length}`;
    metricExploredEl.textContent = String(totalExplored);
    metricFrontierEl.textContent = String(totalFrontier);
    metricCostEl.textContent =
      state.totalCost !== undefined ? String(state.totalCost) : "—";

    const frontierList = [...state.frontier];
    if (state.backFrontier) {
      state.backFrontier.forEach((n) => frontierList.push(`${n} (B)`));
    }

    const exploredList = [...state.explored];
    if (state.backExplored) {
      state.backExplored.forEach((n) => exploredList.push(`${n} (B)`));
    }

    renderChips(frontierChipsEl, frontierList, "frontier", "Empty");
    renderChips(exploredChipsEl, exploredList, "explored", "None");
    renderChips(
      pathChipsEl,
      state.finalPath || [],
      "path",
      state.failed ? "Halted before goal" : "Pending"
    );
  }

  function draw(state = null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Drafting grid background on black canvas
    ctx.strokeStyle = "#161616";
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 40; y < canvas.height; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    function pathContainsEdge(pathArr, u, v) {
      if (!pathArr || pathArr.length < 2) return false;
      return pathArr.some(
        (n, i) =>
          (n === u && pathArr[i + 1] === v) ||
          (n === v && pathArr[i + 1] === u)
      );
    }

    // Draw roads (edges)
    graph.edges.forEach(([u, v, w]) => {
      const a = graph.nodes[u];
      const b = graph.nodes[v];
      const onFinalPath = pathContainsEdge(state?.finalPath, u, v);
      const onActivePath = !state?.finalPath && pathContainsEdge(state?.activePath, u, v);

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      if (onFinalPath) {
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 5;
      } else if (onActivePath) {
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 2.5;
      }
      ctx.stroke();

      // Road weight badge
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      ctx.fillStyle = "#050505";
      ctx.fillRect(mx - 12, my - 10, 24, 20);
      ctx.strokeStyle = onFinalPath ? "#ef4444" : onActivePath ? "#facc15" : "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1;
      ctx.strokeRect(mx - 12, my - 10, 24, 20);

      ctx.fillStyle = onFinalPath ? "#fecaca" : onActivePath ? "#fef08a" : "#d4d4d4";
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(w), mx, my);
    });

    // Draw intersections (nodes)
    const start = startSelect.value;
    const goal = endSelect.value;

    Object.entries(graph.nodes).forEach(([id, pos]) => {
      let fill = "#121212";
      let stroke = "#f5f5f5";
      let textColor = "#f5f5f5";

      if (state?.backExplored?.has(id)) {
        fill = "#7f1d1d";
        stroke = "#fca5a5";
        textColor = "#f5f5f5";
      }
      if (state?.explored?.has(id)) {
        fill = "#a16207";
        stroke = "#facc15";
        textColor = "#f5f5f5";
      }
      if (state?.backFrontier?.has(id)) {
        fill = "#fca5a5";
        stroke = "#ef4444";
        textColor = "#050505";
      }
      if (state?.frontier?.has(id)) {
        fill = "#facc15";
        stroke = "#fef08a";
        textColor = "#050505";
      }
      if (state?.finalPath?.includes(id)) {
        fill = "#dc2626";
        stroke = "#fecaca";
        textColor = "#ffffff";
      }
      if (id === start) {
        fill = "#f5f5f5";
        stroke = state?.finalPath ? "#ef4444" : "#f5f5f5";
        textColor = "#050505";
      }
      if (id === goal) {
        fill = "#ef4444";
        stroke = "#ffffff";
        textColor = "#ffffff";
      }

      const onActiveYellow = !state?.finalPath && state?.activePath?.includes(id);

      // Yellow ring before goal is reached; red ring on goal path nodes when found
      if (state?.current === id || onActiveYellow || state?.finalPath?.includes(id)) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 23, 0, Math.PI * 2);
        ctx.strokeStyle = state?.finalPath ? "#ef4444" : "#facc15";
        ctx.lineWidth = state?.current === id ? 2.5 : 2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(id, pos.x, pos.y);

      // Street name label below node
      ctx.fillStyle = "#8a8a8a";
      ctx.font = '400 11px "IBM Plex Sans", sans-serif';
      ctx.fillText(pos.name, pos.x, pos.y + 29);

      // Cost / Heuristic label above node
      const costLabel = state?.costLabel || "g";
      const costVal = state?.costs?.[id];
      const hVal = state?.heuristics?.[id];
      if (costVal !== undefined || hVal !== undefined) {
        const parts = [];
        if (costVal !== undefined) parts.push(`${costLabel}=${costVal}`);
        if (hVal !== undefined) parts.push(`h=${hVal}`);
        ctx.fillStyle = state?.finalPath?.includes(id) ? "#fca5a5" : "#facc15";
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.fillText(parts.join(" "), pos.x, pos.y - 28);
      }
    });
  }

  function ensureFrames() {
    if (frames.length === 0) {
      const algo = algorithms[algoSelect.value];
      if (!algo) return;
      frames = algo.compute(graph, startSelect.value, endSelect.value);
      frameIdx = 0;
    }
  }

  function setStatus(text, variant = "") {
    statusEl.textContent = text;
    statusEl.className = `status-banner ${variant}`.trim();
  }

  function stopPlayback() {
    clearInterval(timer);
    timer = null;
    isRunning = false;
    runBtn.textContent = `Run ${algoSelect.value}`;
  }

  function stepForward() {
    ensureFrames();
    if (frameIdx >= frames.length) {
      stopPlayback();
      return;
    }

    const s = frames[frameIdx++];
    draw(s);
    updateTelemetry(s);

    if (s.finalPath) {
      setStatus(
        `${algoSelect.value}: ${s.finalPath.join(" → ")} | Road Cost: ${s.totalCost}`,
        "success"
      );
      stopPlayback();
    } else if (s.failed) {
      setStatus(s.message, "warning");
      stopPlayback();
    } else {
      setStatus(s.message);
      if (frameIdx >= frames.length) {
        stopPlayback();
      }
    }
  }

  function startPlayback() {
    if (isRunning) {
      stopPlayback();
      runBtn.textContent = "Resume";
      return;
    }
    if (frameIdx >= frames.length && frames.length > 0) {
      reset();
    }
    ensureFrames();
    isRunning = true;
    runBtn.textContent = "Pause";
    const intervalMs = Number(speedRange.value);
    stepForward();
    if (isRunning) {
      timer = setInterval(stepForward, intervalMs);
    }
  }

  function reset() {
    stopPlayback();
    frames = [];
    frameIdx = 0;
    draw(null);
    updateTelemetry(null);
    updateAlgoInfo();
    setStatus(
      `Ready (${algoSelect.value}) · ${startSelect.value} → ${endSelect.value}`
    );
  }

  function getNodeAtEvent(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (evt.clientX - rect.left) * scaleX;
    const y = (evt.clientY - rect.top) * scaleY;

    for (const [id, pos] of Object.entries(graph.nodes)) {
      if (Math.hypot(x - pos.x, y - pos.y) <= 22) {
        return id;
      }
    }
    return null;
  }

  // Two-click node selection: Click 1 -> Start (A), Click 2 -> Goal (B)
  canvas.addEventListener("click", (evt) => {
    const id = getNodeAtEvent(evt);
    if (!id) return;

    if (nextClickTarget === "start") {
      startSelect.value = id;
      nextClickTarget = "goal";
      reset();
      setStatus(`Start (A) set to ${id} — click a second node for Goal (B)`);
    } else {
      endSelect.value = id;
      nextClickTarget = "start";
      reset();
      setStatus(
        `Goal (B) set to ${id} · ${algoSelect.value}: ${startSelect.value} → ${endSelect.value}`
      );
    }
    updateClickHint();
  });

  canvas.addEventListener("mousemove", (evt) => {
    canvas.style.cursor = getNodeAtEvent(evt) ? "pointer" : "default";
  });

  runBtn.addEventListener("click", startPlayback);
  stepBtn.addEventListener("click", () => {
    if (isRunning) stopPlayback();
    stepForward();
  });
  resetBtn.addEventListener("click", () => {
    nextClickTarget = "start";
    updateClickHint();
    reset();
  });
  startSelect.addEventListener("change", () => {
    nextClickTarget = "start";
    updateClickHint();
    reset();
  });
  endSelect.addEventListener("change", () => {
    nextClickTarget = "start";
    updateClickHint();
    reset();
  });
  algoSelect.addEventListener("change", reset);
  speedRange.addEventListener("input", () => {
    speedLabel.textContent = `${speedRange.value}ms`;
    if (isRunning) {
      clearInterval(timer);
      timer = setInterval(stepForward, Number(speedRange.value));
    }
  });

  initDropdowns();
  updateClickHint();
  reset();
})();
