/*
 * Iterative Deepening Depth-First Search (IDDFS) on the 12-Node City Map Graph in C
 */
#include <stdbool.h>
#include <stdio.h>

#define N 12

static const char *NAMES[N] = {
    "N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"
};
static int adj[N][N];
static int path[N];
static int path_len = 0;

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

static bool dls(int u, int goal, int limit, bool on_path[]) {
    path[path_len++] = u;
    on_path[u] = true;
    if (u == goal) return true;
    if (limit > 0) {
        for (int v = 0; v < N; v++) {
            if (adj[u][v] > 0 && !on_path[v]) {
                if (dls(v, goal, limit - 1, on_path)) return true;
            }
        }
    }
    on_path[u] = false;
    path_len--;
    return false;
}

int main(void) {
    init_graph();
    int start = 0, goal = 11;
    printf("=== IDDFS (%s -> %s) ===\n", NAMES[start], NAMES[goal]);

    for (int limit = 0; limit < N; limit++) {
        bool on_path[N] = {false};
        path_len = 0;
        printf("Trying depth limit %d...\n", limit);
        if (dls(start, goal, limit, on_path)) {
            int cost = 0;
            printf("Found at limit %d! Path: ", limit);
            for (int i = 0; i < path_len; i++) {
                printf("%s%s", NAMES[path[i]], (i + 1 < path_len) ? " -> " : "\n");
                if (i + 1 < path_len) cost += adj[path[i]][path[i + 1]];
            }
            printf("Road Cost: %d\n", cost);
            break;
        }
    }
    return 0;
}
