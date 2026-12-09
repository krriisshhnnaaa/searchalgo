/*
 * Greedy Best-First Search on the 12-Node City Map Graph in C
 */
#include <math.h>
#include <stdbool.h>
#include <stdio.h>

#define N 12
#define INF 1e9

typedef struct {
    const char *name;
    double x, y;
} Node;

static const Node NODES[N] = {
    {"N1", 90, 90},   {"N2", 255, 70},  {"N3", 450, 80},  {"N4", 655, 95},
    {"N5", 115, 230}, {"N6", 290, 210}, {"N7", 475, 225}, {"N8", 675, 240},
    {"N9", 135, 375}, {"N10", 320, 365},{"N11", 510, 380},{"N12", 680, 365}
};
static int adj[N][N];

static void init_graph(void) {
    int edges[][3] = {
        {0,1,4}, {1,2,6}, {2,3,5},
        {0,4,3}, {1,5,5}, {2,6,4}, {3,7,6},
        {4,5,2}, {5,6,7}, {6,7,3},
        {4,8,6}, {5,9,4}, {6,10,5}, {7,11,4},
        {8,9,3}, {9,10,4}, {10,11,2},
        {1,4,6}, {5,10,8}, {2,7,9}
    };
    int m = (int)(sizeof(edges) / sizeof(edges[0]));
    for (int i = 0; i < m; i++) {
        adj[edges[i][0]][edges[i][1]] = edges[i][2];
        adj[edges[i][1]][edges[i][0]] = edges[i][2];
    }
}

static double heuristic(int u, int goal) {
    return hypot(NODES[u].x - NODES[goal].x, NODES[u].y - NODES[goal].y) / 110.0;
}

int main(void) {
    init_graph();
    int start = 0, goal = 11;
    bool open[N] = {false}, closed[N] = {false};
    int parent[N];
    for (int i = 0; i < N; i++) parent[i] = -1;
    open[start] = true;

    printf("=== Greedy Best-First Search (%s -> %s) ===\n", NODES[start].name, NODES[goal].name);

    while (true) {
        int u = -1;
        double best_h = INF;
        for (int i = 0; i < N; i++) {
            if (open[i] && !closed[i]) {
                double h = heuristic(i, goal);
                if (h < best_h) { best_h = h; u = i; }
            }
        }
        if (u == -1) break;
        open[u] = false;
        closed[u] = true;
        printf("Expanding %s (h=%.2f)\n", NODES[u].name, best_h);
        if (u == goal) break;

        for (int v = 0; v < N; v++) {
            if (adj[u][v] > 0 && !closed[v] && !open[v]) {
                open[v] = true;
                parent[v] = u;
            }
        }
    }

    int path[N], len = 0, cost = 0;
    for (int c = goal; c != -1; c = parent[c]) path[len++] = c;
    printf("Greedy Path: ");
    for (int i = len - 1; i >= 0; i--) {
        printf("%s%s", NODES[path[i]].name, i ? " -> " : "\n");
        if (i > 0) cost += adj[path[i]][path[i - 1]];
    }
    printf("Road Cost: %d\n", cost);
    return 0;
}
