/*
 * Steepest-Ascent Hill Climbing on the 12-Node City Map Graph in C++17
 */
#include <cmath>
#include <iostream>
#include <string>
#include <tuple>
#include <vector>

struct CityNode { std::string name; double x, y; };
struct Edge { int to, cost; };

int main() {
    const std::vector<CityNode> nodes = {
        {"N1", 90, 90},   {"N2", 255, 70},  {"N3", 450, 80},  {"N4", 655, 95},
        {"N5", 115, 230}, {"N6", 290, 210}, {"N7", 475, 225}, {"N8", 675, 240},
        {"N9", 135, 375}, {"N10", 320, 365},{"N11", 510, 380},{"N12", 680, 365}
    };
    const int N = static_cast<int>(nodes.size());
    std::vector<std::vector<Edge>> adj(N);
    const std::vector<std::tuple<int, int, int>> edges = {
        {0,1,4},{1,2,6},{2,3,5},{0,4,3},{1,5,5},{2,6,4},{3,7,6},
        {4,5,2},{5,6,7},{6,7,3},{4,8,6},{5,9,4},{6,10,5},{7,11,4},
        {8,9,3},{9,10,4},{10,11,2},{1,4,6},{5,10,8},{2,7,9}
    };
    for (auto [u, v, w] : edges) {
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }

    int cur = 0, goal = 11;
    auto h = [&](int u) {
        return std::hypot(nodes[u].x - nodes[goal].x, nodes[u].y - nodes[goal].y) / 110.0;
    };

    std::vector<bool> visited(N, false);
    std::vector<int> path;
    int totalCost = 0;

    std::cout << "=== Hill Climbing (" << nodes[cur].name << " -> " << nodes[goal].name << ") ===\n";
    while (true) {
        visited[cur] = true;
        path.push_back(cur);
        double curH = h(cur);
        std::cout << "At " << nodes[cur].name << " (h=" << curH << ")\n";
        if (cur == goal) break;

        int best = -1, bestEdgeCost = 0;
        double bestH = curH;
        for (const auto& e : adj[cur]) {
            if (!visited[e.to] && h(e.to) < bestH) {
                bestH = h(e.to);
                best = e.to;
                bestEdgeCost = e.cost;
            }
        }
        if (best == -1) {
            std::cout << "Halted at local minimum " << nodes[cur].name << "!\n";
            return 0;
        }
        totalCost += bestEdgeCost;
        cur = best;
    }

    std::cout << "Path Found: ";
    for (size_t i = 0; i < path.size(); ++i) {
        std::cout << nodes[path[i]].name << (i + 1 < path.size() ? " -> " : "\n");
    }
    std::cout << "Road Cost: " << totalCost << "\n";
    return 0;
}
