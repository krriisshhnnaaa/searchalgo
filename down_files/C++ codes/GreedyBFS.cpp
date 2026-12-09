/*
 * Greedy Best-First Search on the 12-Node City Map Graph in C++17
 */
#include <algorithm>
#include <cmath>
#include <iostream>
#include <queue>
#include <string>
#include <tuple>
#include <utility>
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

    int start = 0, goal = 11;
    auto h = [&](int u) {
        return std::hypot(nodes[u].x - nodes[goal].x, nodes[u].y - nodes[goal].y) / 110.0;
    };

    using State = std::pair<double, int>;
    std::priority_queue<State, std::vector<State>, std::greater<State>> pq;
    std::vector<bool> closed(N, false), queued(N, false);
    std::vector<int> parent(N, -1);

    pq.push({h(start), start});
    queued[start] = true;

    std::cout << "=== Greedy Best-First Search (" << nodes[start].name << " -> " << nodes[goal].name << ") ===\n";
    while (!pq.empty()) {
        auto [hv, u] = pq.top();
        pq.pop();
        if (closed[u]) continue;
        closed[u] = true;
        std::cout << "Expanding " << nodes[u].name << " (h=" << hv << ")\n";
        if (u == goal) break;
        for (const auto& e : adj[u]) {
            if (!closed[e.to] && !queued[e.to]) {
                queued[e.to] = true;
                parent[e.to] = u;
                pq.push({h(e.to), e.to});
            }
        }
    }

    std::vector<int> path;
    for (int c = goal; c != -1; c = parent[c]) path.push_back(c);
    std::reverse(path.begin(), path.end());
    int cost = 0;
    std::cout << "Greedy Path: ";
    for (size_t i = 0; i < path.size(); ++i) {
        std::cout << nodes[path[i]].name << (i + 1 < path.size() ? " -> " : "\n");
        if (i + 1 < path.size()) {
            for (const auto& e : adj[path[i]]) if (e.to == path[i + 1]) cost += e.cost;
        }
    }
    std::cout << "Road Cost: " << cost << "\n";
    return 0;
}
