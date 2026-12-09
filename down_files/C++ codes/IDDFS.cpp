/*
 * Iterative Deepening Depth-First Search (IDDFS) on the 12-Node City Map Graph in C++17
 */
#include <iostream>
#include <string>
#include <tuple>
#include <vector>

struct Edge { int to, cost; };

static bool dls(int u, int goal, int limit,
                const std::vector<std::vector<Edge>>& adj,
                std::vector<bool>& onPath, std::vector<int>& path) {
    path.push_back(u);
    onPath[u] = true;
    if (u == goal) return true;
    if (limit > 0) {
        for (const auto& e : adj[u]) {
            if (!onPath[e.to]) {
                if (dls(e.to, goal, limit - 1, adj, onPath, path)) return true;
            }
        }
    }
    onPath[u] = false;
    path.pop_back();
    return false;
}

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
    std::cout << "=== IDDFS (" << names[start] << " -> " << names[goal] << ") ===\n";

    for (int limit = 0; limit < N; ++limit) {
        std::vector<bool> onPath(N, false);
        std::vector<int> path;
        std::cout << "Trying depth limit " << limit << "...\n";
        if (dls(start, goal, limit, adj, onPath, path)) {
            int cost = 0;
            std::cout << "Found at limit " << limit << "! Path: ";
            for (size_t i = 0; i < path.size(); ++i) {
                std::cout << names[path[i]] << (i + 1 < path.size() ? " -> " : "\n");
                if (i + 1 < path.size()) {
                    for (const auto& e : adj[path[i]]) if (e.to == path[i + 1]) cost += e.cost;
                }
            }
            std::cout << "Road Cost: " << cost << "\n";
            break;
        }
    }
    return 0;
}
