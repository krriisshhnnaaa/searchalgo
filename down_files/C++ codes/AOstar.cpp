/*
 * AO* Search on an AND-OR Graph in C++17
 */
#include <algorithm>
#include <iostream>
#include <limits>
#include <string>
#include <vector>

struct HyperEdge {
    std::vector<int> targets;
    int edgeCost;
};

struct AONode {
    std::string name;
    int heuristic;
    bool terminal = false;
    bool solved = false;
    int bestAlt = -1;
    std::vector<HyperEdge> alternatives;
};

static int findUnsolvedTip(const std::vector<AONode>& g, int u) {
    if (g[u].solved || g[u].terminal) return -1;
    if (g[u].bestAlt == -1) return u;
    for (int v : g[u].alternatives[g[u].bestAlt].targets) {
        int tip = findUnsolvedTip(g, v);
        if (tip != -1) return tip;
    }
    return u;
}

static void updateNode(std::vector<AONode>& g, int u) {
    if (g[u].terminal || g[u].alternatives.empty()) return;
    int bestCost = std::numeric_limits<int>::max();
    int bestIdx = -1;
    for (int i = 0; i < static_cast<int>(g[u].alternatives.size()); ++i) {
        int cost = g[u].alternatives[i].edgeCost;
        for (int v : g[u].alternatives[i].targets) cost += g[v].heuristic;
        if (cost < bestCost) {
            bestCost = cost;
            bestIdx = i;
        }
    }
    if (bestIdx != -1) {
        g[u].heuristic = bestCost;
        g[u].bestAlt = bestIdx;
        g[u].solved = std::all_of(
            g[u].alternatives[bestIdx].targets.begin(),
            g[u].alternatives[bestIdx].targets.end(),
            [&](int v) { return g[v].solved; });
    }
}

static void printSolution(const std::vector<AONode>& g, int u, int depth) {
    std::cout << std::string(depth * 2, ' ') << "- " << g[u].name
              << " (cost=" << g[u].heuristic << (g[u].terminal ? ", TERMINAL" : "") << ")\n";
    if (g[u].bestAlt != -1) {
        for (int v : g[u].alternatives[g[u].bestAlt].targets) {
            printSolution(g, v, depth + 1);
        }
    }
}

int main() {
    std::vector<AONode> g = {
        {"A", 4, false, false, -1, {{{1}, 2}, {{2, 3}, 2}}},
        {"B", 2, false, false, -1, {{{4}, 6}}},
        {"C", 1, false, false, -1, {{{5}, 1}}},
        {"D", 2, false, false, -1, {{{6}, 2}}},
        {"E", 0, true,  true,  -1, {}},
        {"F", 0, true,  true,  -1, {}},
        {"G", 0, true,  true,  -1, {}}
    };

    std::vector<bool> expanded(g.size(), false);
    std::cout << "=== AO* Search (AND-OR Graph) ===\n";

    while (!g[0].solved) {
        int tip = findUnsolvedTip(g, 0);
        if (tip == -1 || expanded[tip]) break;
        expanded[tip] = true;
        std::cout << "Expanding " << g[tip].name << " (h=" << g[tip].heuristic << ")\n";
        for (size_t pass = 0; pass < g.size(); ++pass) {
            for (int u = static_cast<int>(g.size()) - 1; u >= 0; --u) {
                if (expanded[u]) updateNode(g, u);
            }
        }
    }

    std::cout << "\nOptimal Solved Graph (total cost = " << g[0].heuristic << "):\n";
    printSolution(g, 0, 0);
    return 0;
}
