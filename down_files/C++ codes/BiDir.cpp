/*
 * Bidirectional Search on the 12-Node City Map Graph in C++17
 */
#include <iostream>
#include <queue>
#include <string>
#include <tuple>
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
    std::queue<int> fq, bq;
    std::vector<bool> fvis(N, false), bvis(N, false);
    std::vector<int> fpar(N, -1), bpar(N, -1);

    fvis[start] = true; fq.push(start);
    bvis[goal] = true;  bq.push(goal);

    int meet = -1;
    std::cout << "=== Bidirectional Search (" << names[start] << " <-> " << names[goal] << ") ===\n";

    while (!fq.empty() && !bq.empty() && meet == -1) {
        int u = fq.front(); fq.pop();
        std::cout << "Forward visiting " << names[u] << "\n";
        for (const auto& e : adj[u]) {
            if (!fvis[e.to]) {
                fvis[e.to] = true;
                fpar[e.to] = u;
                fq.push(e.to);
                if (bvis[e.to]) { meet = e.to; break; }
            }
        }
        if (meet != -1) break;

        int w = bq.front(); bq.pop();
        std::cout << "Backward visiting " << names[w] << "\n";
        for (const auto& e : adj[w]) {
            if (!bvis[e.to]) {
                bvis[e.to] = true;
                bpar[e.to] = w;
                bq.push(e.to);
                if (fvis[e.to]) { meet = e.to; break; }
            }
        }
    }

    if (meet != -1) {
        std::vector<int> left, path;
        for (int c = meet; c != -1; c = fpar[c]) left.push_back(c);
        for (int i = static_cast<int>(left.size()) - 1; i >= 0; --i) path.push_back(left[i]);
        for (int c = bpar[meet]; c != -1; c = bpar[c]) path.push_back(c);

        int cost = 0;
        std::cout << "Frontiers met at " << names[meet] << "! Path: ";
        for (size_t i = 0; i < path.size(); ++i) {
            std::cout << names[path[i]] << (i + 1 < path.size() ? " -> " : "\n");
            if (i + 1 < path.size()) {
                for (const auto& e : adj[path[i]]) if (e.to == path[i + 1]) cost += e.cost;
            }
        }
        std::cout << "Road Cost: " << cost << "\n";
    }
    return 0;
}
