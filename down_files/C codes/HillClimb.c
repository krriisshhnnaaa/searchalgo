/*
 * Steepest-Ascent Hill Climbing on the 12-Node City Map Graph in C
 */
#include <math.h>
#include <stdbool.h>
#include <stdio.h>

#define N 12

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
    int cur = 0, goal = 11;
    bool visited[N] = {false};
    int path[N], len = 0, total_cost = 0;

    printf("=== Hill Climbing (%s -> %s) ===\n", NODES[cur].name, NODES[goal].name);

    while (true) {
        visited[cur] = true;
        path[len++] = cur;
        double cur_h = heuristic(cur, goal);
        printf("At %s (h=%.2f)\n", NODES[cur].name, cur_h);
        if (cur == goal) break;

        int best = -1;
        double best_h = cur_h;
        for (int v = 0; v < N; v++) {
            if (adj[cur][v] > 0 && !visited[v]) {
                double nh = heuristic(v, goal);
                if (nh < best_h) {
                    best_h = nh;
                    best = v;
                }
            }
        }
        if (best == -1) {
            printf("Halted at local minimum %s!\n", NODES[cur].name);
            return 0;
        }
        total_cost += adj[cur][best];
        cur = best;
    }

    printf("Path Found: ");
    for (int i = 0; i < len; i++) {
        printf("%s%s", NODES[path[i]].name, (i + 1 < len) ? " -> " : "\n");
    }
    printf("Road Cost: %d\n", total_cost);
    return 0;
}
