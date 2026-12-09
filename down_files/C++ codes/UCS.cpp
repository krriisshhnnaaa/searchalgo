/*
 * Uniform Cost Search (UCS) on the 12-Node City Map Graph in C++17
 */
#include <algorithm>
#include <iostream>
#include <limits>
#include <queue>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

struct Edge { int to, cost; };

int main() {
    const std::vector<std::string> names = {
        "N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"
    };
    const int N = static_cast<int>(names.size());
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
    using State = std::pair<int, int>;
    std::priority_queue<State, std::vector<State>, std::greater<State>> pq;
    std::vector<int> dist(N, std::numeric_limits<int>::max()), parent(N, -1);
    std::vector<bool> explored(N, false);

    dist[start] = 0;
    pq.push({0, start});

    std::cout << "=== Uniform Cost Search (" << names[start] << " -> " << names[goal] << ") ===\n";
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (explored[u]) continue;
        explored[u] = true;
        std::cout << "Expanding " << names[u] << " (g=" << d << ")\n";
        if (u == goal) break;
        for (const auto& e : adj[u]) {
            if (!explored[e.to] && d + e.cost < dist[e.to]) {
                dist[e.to] = d + e.cost;
                parent[e.to] = u;
                pq.push({dist[e.to], e.to});
            }
        }
    }

    std::vector<int> path;
    for (int c = goal; c != -1; c = parent[c]) path.push_back(c);
    std::reverse(path.begin(), path.end());
    std::cout << "Optimal Path: ";
    for (size_t i = 0; i < path.size(); ++i) {
        std::cout << names[path[i]] << (i + 1 < path.size() ? " -> " : "\n");
    }
    std::cout << "Total Cost: " << dist[goal] << "\n";
    return 0;
}
